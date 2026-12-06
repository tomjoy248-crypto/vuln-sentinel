"""真实目标回归暴露的一类误报：把「被认证拦住」当成「匿名可访问」。

在受测站点上实测到的形态（腾讯云 WAF 后面的 Spring 风格后端）：

    GET /api/admin  ->  HTTP/1.1 200
                        {"msg":"请求访问：/admin，认证失败，无法访问系统资源","code":401}

HTTP 状态码是 200，业务码是 401，正文写得很清楚「认证失败」。只看状态码的检测器
把它判成 `admin_api_exposure` / critical；对 `/admin` 这类页面路径，前端路由站点又
一律返回同一个 app shell，于是 `admin_page_exposure` 再报四条 high。两个检测器、
同一个原因：**200 不等于放行**。
"""

from __future__ import annotations

import asyncio

import httpx
import pytest

from app.plugins import ScanContext
from app.plugins.builtin import ProtectedRouteExposureDetector, SensitiveEndpointDetector
from app.plugins.probe_guard import looks_like_protected_response, reset_fallback_cache

ORIGIN = "https://example.com"

# 受测站点真实返回的正文
AUTH_FAIL_JSON = '{"msg":"请求访问：/admin，认证失败，无法访问系统资源","code":401}'

# 前端路由站点的 app shell：任意未知路径都返回这一份
SPA_SHELL = (
    "<!DOCTYPE html><html><head><meta charset='utf-8'>"
    "<title>供应商管理平台</title></head>"
    "<body><div id='root'></div><script src='/umi.js'></script></body></html>"
)

# 真正敞开的后台页：有具体的功能菜单和退出入口，不是兜底页
REAL_ADMIN_PAGE = (
    "<!DOCTYPE html><html><head><title>后台管理</title></head><body>"
    "<nav>用户管理 | 角色权限 | 审计日志 | 退出登录</nav>"
    "<table><tr><td>admin@example.com</td><td>超级管理员</td></tr></table>"
    "</body></html>"
)


@pytest.fixture(autouse=True)
def _clear_cache():
    reset_fallback_cache()


def _mock_client(monkeypatch, handler):
    real_client = httpx.AsyncClient

    def factory(*args, **kwargs):
        kwargs.pop("follow_redirects", None)
        kwargs["transport"] = httpx.MockTransport(handler)
        return real_client(*args, **kwargs)

    monkeypatch.setattr(httpx, "AsyncClient", factory)


# --------------------------------------------------------------------------- #
# 判据本身
# --------------------------------------------------------------------------- #


def test_protected_response_rules():
    # 显式状态码
    assert looks_like_protected_response(401, "") is True
    assert looks_like_protected_response(403, "") is True
    # 200 里套 401 业务码
    assert looks_like_protected_response(200, AUTH_FAIL_JSON) is True
    assert looks_like_protected_response(200, '{"status": 403}') is True
    assert looks_like_protected_response(200, '{"errorCode":"401"}') is True
    # 正文写明认证失败
    assert looks_like_protected_response(200, "认证失败，无法访问系统资源") is True
    assert looks_like_protected_response(200, "Unauthorized：请先登录") is True
    # 正常内容不能被误判
    assert looks_like_protected_response(200, REAL_ADMIN_PAGE) is False
    assert looks_like_protected_response(200, "") is False
    assert looks_like_protected_response(200, '{"code":0,"data":{"list":[]}}') is False


def test_protected_response_ignores_login_button_on_real_page():
    """真实后台页里出现「退出登录」不等于被拦截 —— 长页面不按关键词判。"""
    page = "<html><body>" + ("菜单项 " * 400) + "退出登录</body></html>"
    assert looks_like_protected_response(200, page) is False


# --------------------------------------------------------------------------- #
# 检测器：三种站点形态
# --------------------------------------------------------------------------- #


def test_admin_api_returns_401_in_200_body_is_not_exposure(monkeypatch):
    """业务码 401 的接口不是「匿名可访问」。"""

    def handler(request):
        if request.url.path.startswith("/api/"):
            return httpx.Response(
                200,
                headers={"content-type": "application/json"},
                text=AUTH_FAIL_JSON,
            )
        return httpx.Response(200, headers={"content-type": "text/html"}, text=SPA_SHELL)

    _mock_client(monkeypatch, handler)
    context = ScanContext(url=f"{ORIGIN}/", headers={}, body="")

    findings = asyncio.run(ProtectedRouteExposureDetector().detect(context))

    assert findings == []


def test_catch_all_spa_shell_is_not_admin_page_exposure(monkeypatch):
    """任意路径都返同一份 app shell 时，/admin 并没有被打开。"""

    def handler(request):
        return httpx.Response(200, headers={"content-type": "text/html"}, text=SPA_SHELL)

    _mock_client(monkeypatch, handler)
    context = ScanContext(url=f"{ORIGIN}/", headers={}, body="")

    findings = asyncio.run(ProtectedRouteExposureDetector().detect(context))

    assert findings == []


def test_real_open_admin_page_still_reported(monkeypatch):
    """真正敞开的后台页必须照报，别把结论一起改没了。"""

    def handler(request):
        path = request.url.path
        if path.startswith("/.vs-missing-"):
            return httpx.Response(404, text="not found")
        if path in ("/admin", "/admin/users", "/management"):
            return httpx.Response(200, headers={"content-type": "text/html"}, text=REAL_ADMIN_PAGE)
        return httpx.Response(404, text="not found")

    _mock_client(monkeypatch, handler)
    context = ScanContext(url=f"{ORIGIN}/", headers={}, body="")

    findings = asyncio.run(ProtectedRouteExposureDetector().detect(context))

    assert findings, "真正敞开的后台页不应该被判掉"
    assert {f.type for f in findings} == {"admin_page_exposure"}
    assert all(f.severity == "high" for f in findings)


def test_exposed_endpoint_ignores_auth_failure_body(monkeypatch):
    """错误页把路径回显在「认证失败」里，不能当成 Jenkins / K8s 面板暴露。"""

    def handler(request):
        path = request.url.path
        if path.startswith("/.vs-missing-"):
            return httpx.Response(404, text="not found")
        return httpx.Response(
            200,
            headers={"content-type": "application/json;charset=utf-8"},
            text=f'{{"msg":"请求访问：{path}，认证失败，无法访问系统资源","code":401}}',
        )

    _mock_client(monkeypatch, handler)
    context = ScanContext(url=f"{ORIGIN}/", headers={}, body="")

    findings = asyncio.run(SensitiveEndpointDetector().detect(context))

    assert findings == []
