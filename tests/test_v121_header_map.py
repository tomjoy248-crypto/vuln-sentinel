"""响应头映射的大小写不敏感行为。

背景：``scan_service`` 构造扫描上下文时把响应头键统一转小写，而 ``main.py`` 的历史
探测函数与部分检测器按原始大小写取值。两者叠加会让「响应里明明有这个头」被判定为
缺失，是影响面最大的一类误报。HeaderMap 负责把两种写法统一掉。
"""

import json

import pytest

from app.plugins import HeaderMap, ScanContext
from app.plugins.builtin import CookieSecurityDetector, HeaderSecurityDetector

SECURITY_HEADERS_LOWER = {
    "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
    "content-security-policy": "default-src 'self'; object-src 'none'",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
}


def test_lookup_is_case_insensitive_both_directions():
    """小写写入能按原始大小写取到，原始大小写写入也能按小写取到。"""
    lower = HeaderMap(SECURITY_HEADERS_LOWER)
    assert "Strict-Transport-Security" in lower
    assert lower.get("X-Frame-Options") == "DENY"
    assert lower.get("CONTENT-SECURITY-POLICY", "").startswith("default-src")

    mixed = HeaderMap({"Strict-Transport-Security": "max-age=1", "X-Frame-Options": "SAMEORIGIN"})
    assert "strict-transport-security" in mixed
    assert mixed["x-frame-options"] == "SAMEORIGIN"


def test_missing_header_still_missing():
    """大小写不敏感不等于「什么都能取到」，缺的头必须仍然取不到。"""
    headers = HeaderMap({"server": "nginx"})
    assert "X-Frame-Options" not in headers
    assert headers.get("X-Frame-Options") is None
    assert headers.get("X-Frame-Options", "fallback") == "fallback"
    with pytest.raises(KeyError):
        headers["Content-Security-Policy"]


def test_rewriting_same_header_keeps_single_entry():
    """同一头用不同大小写重复写入时只保留一份，不产生重复键。"""
    headers = HeaderMap({"set-cookie": "a=1"})
    headers["Set-Cookie"] = "b=2"
    assert len(headers) == 1
    assert headers["SET-COOKIE"] == "b=2"
    assert list(headers.items()) == [("Set-Cookie", "b=2")]


def test_mutation_helpers():
    headers = HeaderMap({"A": "1", "B": "2"})
    assert headers.setdefault("a", "9") == "1"  # 已存在，不改
    assert headers.setdefault("c", "3") == "3"
    assert headers.pop("A") == "1"
    assert headers.pop("nope", "dflt") == "dflt"
    del headers["b"]
    assert len(headers) == 1
    headers.update({"X-New": "v"})
    assert headers["x-new"] == "v"


def test_copy_and_raw_roundtrip():
    headers = HeaderMap({"Server": "nginx", "X-Frame-Options": "DENY"})
    clone = headers.copy()
    assert isinstance(clone, HeaderMap)
    assert "server" in clone
    clone["Server"] = "changed"
    assert headers["server"] == "nginx"  # 副本互不影响

    raw = headers.raw()
    assert type(raw) is dict  # 落库/序列化时是普通 dict
    assert raw["Server"] == "nginx"


def test_scan_context_normalizes_headers():
    """任何构造点传普通 dict，最终都会拿到 HeaderMap。"""
    ctx = ScanContext(url="https://t.test/", headers=SECURITY_HEADERS_LOWER)
    assert isinstance(ctx.headers, HeaderMap)
    assert "Strict-Transport-Security" in ctx.headers

    empty = ScanContext(url="https://t.test/")
    assert isinstance(empty.headers, HeaderMap)
    assert len(empty.headers) == 0

    already = HeaderMap({"a": "1"})
    assert ScanContext(url="u", headers=already).headers is already


def test_json_serialization_keeps_original_case():
    ctx = ScanContext(url="u", headers={"Server": "nginx"})
    assert json.loads(json.dumps(ctx.headers)) == {"Server": "nginx"}


@pytest.mark.asyncio
async def test_header_detector_no_false_positive_on_lowercased_headers():
    """核心回归：头齐全时，无论键是小写还是原始大小写，都不该报缺失。"""
    lowered = ScanContext(url="https://t.test/", headers=SECURITY_HEADERS_LOWER, is_https=True)
    assert await HeaderSecurityDetector().detect(lowered) == []

    original = ScanContext(
        url="https://t.test/",
        headers={
            "Strict-Transport-Security": "max-age=63072000",
            "Content-Security-Policy": "default-src 'self'",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
        },
        is_https=True,
    )
    assert await HeaderSecurityDetector().detect(original) == []


@pytest.mark.asyncio
async def test_header_detector_still_reports_truly_missing():
    """反向断言：假装修好不等于什么都报不出来。"""
    ctx = ScanContext(url="https://t.test/", headers={"server": "nginx"}, is_https=True)
    findings = await HeaderSecurityDetector().detect(ctx)
    missing = {f.location.parameter for f in findings}
    assert missing == {
        "Strict-Transport-Security",
        "Content-Security-Policy",
        "X-Content-Type-Options",
        "X-Frame-Options",
    }


@pytest.mark.asyncio
async def test_cookie_detector_reads_set_cookie_in_any_case():
    good = ScanContext(
        url="https://t.test/",
        headers={"Set-Cookie": "sid=abc; Secure; HttpOnly; SameSite=Lax"},
        is_https=True,
    )
    assert await CookieSecurityDetector().detect(good) == []

    bad = ScanContext(
        url="https://t.test/", headers={"set-cookie": "sid=abc"}, is_https=True
    )
    findings = await CookieSecurityDetector().detect(bad)
    assert findings and "HttpOnly" in findings[0].description
