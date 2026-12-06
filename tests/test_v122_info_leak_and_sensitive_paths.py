"""两个「注册了但永远返回空」的检测器：info_leak / sensitive_path。

- ``InfoLeakDetector`` 一直在检测器列表里，底层却是 ``detect_info_leak_src = _empty``，
  所以永远不报，属于长期静默失效。
- ``/api/finding/verify-reproduce`` 把 ``sensitive_path`` 映射到
  ``src_scanner.detect_sensitive_paths_src``，同样是空桩：真实存在的敏感配置文件
  在「复现验证」时会被判成「不可复现」。

同时锁住最容易被这类检测器误伤的一侧：前端路由站点的兜底页。
``/.env`` 在 SPA 上照样返回 200 + 首页 HTML，首页里本来就有 ``type="password"``，
不区分「配置文件」和「兜底页」就会批量误报。
"""

import httpx
import pytest

import src_scanner
from src_scanner import (
    SENSITIVE_PATHS,
    _looks_like_fallback_page,
    detect_info_leak_src,
    detect_sensitive_paths_src,
)

TARGET = "http://127.0.0.1:8080/"


# --------------------------------------------------------------------------- #
# HTML 注释 / 调试堆栈
# --------------------------------------------------------------------------- #


@pytest.mark.asyncio
async def test_internal_ip_in_comment_is_reported():
    html = "<html><body><!-- 测试库 10.12.7.8 db_admin 上线前删掉 --></body></html>"
    findings = await detect_info_leak_src(TARGET, {}, html)

    assert len(findings) == 1
    item = findings[0]
    assert item["type"] == "info_leak"
    assert item["severity"] == "medium"
    assert "内网 IP 地址" in item["name"]
    assert "10.12.7.8" in item["evidence"]["matched"]


@pytest.mark.asyncio
async def test_plaintext_credential_in_comment_is_reported():
    html = "<!-- staging 环境 password=Adm1n@2024 别外传 -->"
    findings = await detect_info_leak_src(TARGET, {}, f"<html><body>{html}</body></html>")

    assert len(findings) == 1
    assert "明文口令或密钥" in findings[0]["name"]


@pytest.mark.asyncio
async def test_traceback_is_high_severity():
    html = (
        "<html><body><pre>Traceback (most recent call last):\n"
        '  File "/opt/app/views/order.py", line 88, in checkout\n'
        "TypeError: unsupported operand type(s)\n</pre></body></html>"
    )
    findings = await detect_info_leak_src(TARGET, {}, html)

    assert len(findings) == 1
    assert findings[0]["severity"] == "high"
    assert "Python 异常堆栈" in findings[0]["name"]


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "html",
    [
        # 版权声明
        "<html><body><!-- Copyright (c) 2024 Example Inc. All rights reserved. --></body></html>",
        # 构建信息
        "<html><body><!-- Build: 2024-11-20 12:31, Version: 1.4.2 --></body></html>",
        # 条件注释
        "<html><head><!--[if lt IE 9]><script src='/html5shiv.js'></script><![endif]--></head></html>",
        # 普通业务注释
        "<html><body><!-- 商品列表区域 --></body></html>",
    ],
)
async def test_benign_comments_are_not_reported(html):
    assert await detect_info_leak_src(TARGET, {}, html) == []


@pytest.mark.asyncio
async def test_same_marker_twice_reports_once():
    html = "<!-- db 10.0.0.5 --><!-- cache 10.0.0.6 -->"
    findings = await detect_info_leak_src(TARGET, {}, html)

    assert len(findings) == 1


@pytest.mark.asyncio
async def test_fetches_page_when_body_missing(monkeypatch):
    async def fake_fetch(url, headers=None):
        return "<!-- 内网 192.168.1.20 -->"

    monkeypatch.setattr(src_scanner, "_fetch_page", fake_fetch)
    findings = await detect_info_leak_src(TARGET, {}, None)

    assert len(findings) == 1
    assert "内网 IP 地址" in findings[0]["name"]


@pytest.mark.asyncio
async def test_empty_page_returns_nothing(monkeypatch):
    async def fake_fetch(url, headers=None):
        return ""

    monkeypatch.setattr(src_scanner, "_fetch_page", fake_fetch)
    assert await detect_info_leak_src(TARGET, {}, None) == []


# --------------------------------------------------------------------------- #
# 敏感配置文件
# --------------------------------------------------------------------------- #


def _fake_client(monkeypatch, routes: dict[str, tuple[int, str, str]]):
    """把 httpx.AsyncClient 换成按 URL 返回固定响应的假客户端。"""

    class _Resp:
        def __init__(self, status: int, text: str, ctype: str):
            self.status_code = status
            self.text = text
            self.headers = {"content-type": ctype}

    class _Client:
        def __init__(self, **_kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_exc):
            return False

        async def get(self, url):
            if url in routes:
                status, text, ctype = routes[url]
                return _Resp(status, text, ctype)
            return _Resp(404, "", "text/plain")

    monkeypatch.setattr(httpx, "AsyncClient", _Client)


@pytest.mark.asyncio
async def test_env_file_exposure_is_high(monkeypatch):
    _fake_client(
        monkeypatch,
        {
            "http://127.0.0.1:8080/.env": (
                200,
                "APP_ENV=production\nDB_HOST=10.12.7.8\nDB_PASSWORD=Adm1n@2024\n",
                "text/plain; charset=utf-8",
            )
        },
    )
    findings = await detect_sensitive_paths_src(TARGET)

    assert len(findings) == 1
    item = findings[0]
    assert item["type"] == "sensitive_config_exposure"
    assert item["severity"] == "high"
    assert item["evidence"]["path"] == "/.env"
    assert item["evidence"]["matched_marker"]


@pytest.mark.asyncio
async def test_spa_fallback_page_is_not_config_exposure(monkeypatch):
    """前端路由站点：任何路径都 200 吐首页 HTML，那不是配置暴露。"""
    shell = (
        "<!DOCTYPE html><html><body><form>"
        "<input name='password' type='password'>"
        "</form></body></html>"
    )
    _fake_client(
        monkeypatch,
        {f"http://127.0.0.1:8080{p}": (200, shell, "text/html; charset=utf-8") for p in SENSITIVE_PATHS},
    )
    assert await detect_sensitive_paths_src(TARGET) == []


@pytest.mark.asyncio
async def test_missing_paths_report_nothing(monkeypatch):
    _fake_client(monkeypatch, {})
    assert await detect_sensitive_paths_src(TARGET) == []


def test_fallback_detection_rules():
    assert _looks_like_fallback_page("text/html", "<!DOCTYPE html><html></html>") is True
    assert _looks_like_fallback_page("text/html; charset=utf-8", "<html><body></body></html>") is True
    # 真正的配置文件是纯文本，不会被误判
    assert _looks_like_fallback_page("text/plain", "DB_PASSWORD=x") is False
    assert _looks_like_fallback_page("application/json", '{"a":1}') is False


def test_sensitive_paths_cover_dotfiles():
    assert "/.env" in SENSITIVE_PATHS
    assert "/.git/config" in SENSITIVE_PATHS
