"""请求体注入检测的单元测试（不发真实请求）。

重点守两件事：
1. 表单和 JSON 两种编码都能拆出参数——拆不出参数，注入检测等于没开。
2. 判据必须做基线差分：站点本来就报错时不能算注入，否则满屏误报。
"""

from __future__ import annotations

import os
import sys
from urllib.parse import parse_qsl

os.environ.setdefault("DB_DIR", "/tmp/body-injection-test")
os.environ.setdefault("DB_NAME", "test.db")
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import httpx  # noqa: E402

from app.plugins import ScanContext  # noqa: E402
from app.plugins.detectors.body_injection import (  # noqa: E402
    BodyInjectionDetector,
    _body_params,
)


class _Resp:
    def __init__(self, text: str) -> None:
        self.text = text
        self.status_code = 200
        self.headers: dict[str, str] = {}


def _make_client(inject_errors: bool, baseline_errors: bool):
    """按「请求体里有没有引号」决定返回什么。

    有引号 = 注入请求：按 ``inject_errors`` 决定是否吐报错
    没引号 = 基线请求：按 ``baseline_errors`` 决定是否本来就在报错
    """

    class _Client:
        def __init__(self, *args, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *exc):
            return False

        async def request(self, method, url, json=None, content=None, headers=None):
            data = dict(json or {})
            if content:
                data = dict(parse_qsl(content.decode() if isinstance(content, bytes) else content))
            raw = " ".join(str(v) for v in data.values())
            injected = "'" in raw or '"' in raw
            if injected:
                return _Resp(
                    "数据库错误：near '" + raw[-6:] + "': syntax error"
                    if inject_errors
                    else "查询正常"
                )
            return _Resp(
                "Warning: sqlite3 版本过旧，请升级"
                if baseline_errors
                else "欢迎登录"
            )

    return _Client


def test_body_params_reads_form():
    params, kind = _body_params("username=admin&password=x", "application/x-www-form-urlencoded")
    assert kind == "form"
    assert params == {"username": "admin", "password": "x"}


def test_body_params_reads_json():
    params, kind = _body_params('{"username":"alice","password":"x"}', "application/json")
    assert kind == "json"
    assert params["username"] == "alice"


def test_body_params_ignores_unusable_bodies():
    assert _body_params("", "application/json") == ({}, "")
    assert _body_params("不是键值对", "text/plain") == ({}, "")
    assert _body_params("[1,2,3]", "application/json") == ({}, "")


def test_detects_form_sqli(monkeypatch):
    monkeypatch.setattr(httpx, "AsyncClient", _make_client(inject_errors=True, baseline_errors=False))
    ctx = ScanContext(
        url="http://target.local/login",
        headers={"content-type": "application/x-www-form-urlencoded"},
        body="username=admin&password=x",
        method="POST",
    )
    findings = __import__("asyncio").run(BodyInjectionDetector().detect(ctx))
    assert findings, "表单注入应该被检出"
    assert findings[0].type == "sqli"
    assert findings[0].location.parameter == "username"


def test_baseline_error_does_not_count_as_injection(monkeypatch):
    """站点本来就在报 sqlite3 的错时，不能算成注入。"""
    monkeypatch.setattr(httpx, "AsyncClient", _make_client(inject_errors=False, baseline_errors=True))
    ctx = ScanContext(
        url="http://target.local/login",
        headers={"content-type": "application/x-www-form-urlencoded"},
        body="username=admin&password=x",
        method="POST",
    )
    findings = __import__("asyncio").run(BodyInjectionDetector().detect(ctx))
    assert findings == []


def test_get_context_without_body_is_skipped():
    """GET 首页没有请求体，检测器应当直接返回，不浪费请求。"""
    ctx = ScanContext(url="http://target.local/", method="GET")
    assert __import__("asyncio").run(BodyInjectionDetector().detect(ctx)) == []
