"""匿名判据不带登录态 + 登录接口永真查询绕过（12.6.2）。

两个都来自靶场实测：

1.「管理接口匿名可访问」在 18 关里关关都报一条 critical。原因不是判据错，而是
   探测时挂了扫描者的 ``Authorization``——打 ``/api/me`` 拿到的是扫描者自己的资料，
   于是「匿名可访问」永远成立。

2. NoSQL 登录接口（``/api/v2/login``）拿字符串口令打只会返回「用户名或密码错误」，
   把口令换成 ``{"$ne": null}`` 才放行。只测引号的那套注入判据对它完全无感。
"""

from __future__ import annotations

import asyncio

import httpx
import pytest

from app.plugins import ScanContext
from app.plugins.builtin import ProtectedRouteExposureDetector
from app.plugins.detectors.body_injection import BodyInjectionDetector
from app.plugins.probe_guard import ANON_HEADERS, anon_client, reset_fallback_cache


def _decode(content, json_body) -> str:
    """把请求体还原成明文，方便桩里做子串判断（表单会被 urlencode）。"""
    if isinstance(content, bytes):
        from urllib.parse import parse_qsl

        pairs = parse_qsl(content.decode("utf-8", "replace"), keep_blank_values=True)
        return "&".join(f"{k}={v}" for k, v in pairs)
    return str(json_body or "")


class _Resp:
    def __init__(self, text: str, status_code: int = 200) -> None:
        self.text = text
        self.content = text.encode()
        self.status_code = status_code
        self.headers: dict[str, str] = {"content-type": "application/json"}


def _universal_password_client():
    """错误口令 → 401；万能口令 → 200 且带 token。"""

    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def request(self, method, url, json=None, content=None, headers=None):
            raw = _decode(content, json)
            if "or '1'='1" in raw or "or 1=1" in raw or "admin'--" in raw:
                return _Resp('{"status":"ok","role":"admin","token":"t"}')
            return _Resp('{"error":"用户名或密码错误"}', 401)

    return _Client


def _always_401_client(sink: list[dict]):
    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            # 客户端级 headers 也要记下来：登录态就是从这里漏出去的那次
            sink.append(dict(kwargs.get("headers") or {}))

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def get(self, url, **kwargs):
            if kwargs.get("headers"):
                sink.append(dict(kwargs["headers"]))
            return _Resp('{"error":"请先登录"}', 401)

    return _Client


def _ctx(body: str = '{"username":"alice","password":"x"}', method: str = "POST"):
    return ScanContext(
        url="http://target.local/api/v2/login",
        headers={"content-type": "application/json", "authorization": "Bearer x"},
        body=body,
        method=method,
    )


def _form_ctx():
    return ScanContext(
        url="http://target.local/login",
        headers={"content-type": "application/x-www-form-urlencoded"},
        body="username=alice&password=x",
        method="POST",
    )


def test_anon_client_drops_authorization(monkeypatch):
    """匿名客户端必须把 Authorization / Cookie 摘干净。"""
    seen: list[dict] = []

    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            seen.append(dict(kwargs.get("headers") or {}))

    monkeypatch.setattr(httpx, "AsyncClient", _Client)
    anon_client(headers={"Authorization": "Bearer x", "Cookie": "vs_token=y"})
    assert seen
    assert "Authorization" not in seen[0]
    assert "Cookie" not in seen[0]
    assert seen[0]["User-Agent"] == ANON_HEADERS["User-Agent"]


def test_protected_route_probe_does_not_carry_session(monkeypatch):
    """「匿名可访问」探测不能带着登录态去打。"""
    reset_fallback_cache()
    captured: list[dict] = []
    monkeypatch.setattr(httpx, "AsyncClient", _always_401_client(captured))

    findings = asyncio.run(ProtectedRouteExposureDetector().detect(_ctx(method="GET")))
    assert findings == []
    assert captured
    for headers in captured:
        assert not any(k.lower() == "authorization" for k in headers)
        assert not any(k.lower() == "cookie" for k in headers)


def test_universal_password_bypass_detected(monkeypatch):
    monkeypatch.setattr(httpx, "AsyncClient", _universal_password_client())
    findings = asyncio.run(BodyInjectionDetector().detect(_form_ctx()))
    assert findings, "万能口令绕过登录应该被检出"
    assert findings[0].type == "logic_bypass"
    assert "or '1'='1" in str(findings[0].evidence.extra.get("payload", ""))


def test_working_starting_request_still_gets_a_bypass_probe(monkeypatch):
    """入口请求本身就是一次成功登录时，要自己造错误凭据基线再试。"""

    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def request(self, method, url, json=None, content=None, headers=None):
            raw = _decode(content, json)
            if "vs_no_such_user" in raw:
                return _Resp('{"error":"用户名或密码错误"}', 401)
            if "or '1'='1" in raw:
                return _Resp('{"status":"ok","token":"t"}')
            return _Resp('{"status":"ok","token":"t"}')  # 正确口令，基线是成功的

    monkeypatch.setattr(httpx, "AsyncClient", _Client)
    findings = asyncio.run(BodyInjectionDetector().detect(_form_ctx()))
    assert findings and findings[0].type == "logic_bypass"


def test_login_success_baseline_is_not_a_bypass(monkeypatch):
    """基线本身就登录成功（200）时不试绕过，也不能报。"""

    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def request(self, method, url, json=None, content=None, headers=None):
            return _Resp('{"status":"ok","token":"t"}')

    monkeypatch.setattr(httpx, "AsyncClient", _Client)
    assert asyncio.run(BodyInjectionDetector().detect(_ctx())) == []


def test_injection_still_rejected_is_not_a_bypass(monkeypatch):
    """注入后依旧 401 —— 后端扛住了，不能报绕过。"""

    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def request(self, method, url, json=None, content=None, headers=None):
            return _Resp('{"error":"用户名或密码错误"}', 401)

    monkeypatch.setattr(httpx, "AsyncClient", _Client)
    assert asyncio.run(BodyInjectionDetector().detect(_ctx())) == []


def test_traversal_probe_forwards_headers():
    """路径遍历必须把认证头带下去，否则靶场里能读 /etc/passwd 也检不出。"""
    from app.services import legacy_probes

    seen: list[dict] = []

    class _Client:
        async def get(self, url, **kwargs):
            seen.append(dict(kwargs.get("headers") or {}))
            return _Resp("root:x:0:0:root:/root:/bin/bash", 200)

    async def _run():
        return await legacy_probes.detect_directory_traversal(
            "http://target.local/download?file=report.pdf",
            ["file"],
            {"Authorization": "Bearer abc"},
        )

    original = legacy_probes.get_httpx_client
    legacy_probes.get_httpx_client = lambda: _Client()  # type: ignore[assignment]
    try:
        findings = asyncio.run(_run())
    finally:
        legacy_probes.get_httpx_client = original  # type: ignore[assignment]

    assert findings, "读到 /etc/passwd 特征应该报目录遍历"
    assert seen and seen[0].get("Authorization") == "Bearer abc"
