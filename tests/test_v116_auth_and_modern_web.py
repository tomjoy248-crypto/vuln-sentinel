"""v116 新增检测器测试：JWT 安全、GraphQL、Host 头注入、NoSQL 注入。

测试重点不是"跑通不报错"，而是验证判定逻辑本身：
弱密钥必须真的能重算出签名、alg=none 重放必须建立在"无令牌被拒"的前提上、
NoSQL 必须在基线失败且注入成功后成立，避免把公开页面误报成漏洞。
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import sys
from urllib.parse import unquote

import httpx
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.plugins import ScanContext  # noqa: E402
from app.plugins.detectors import auth_token, modern_web  # noqa: E402
from app.plugins.detectors.auth_token import (  # noqa: E402
    JWTSecurityDetector,
    extract_tokens,
    parse_jwt,
    static_issues,
    weak_secret_match,
)
from app.plugins.detectors.modern_web import (  # noqa: E402
    GraphQLSecurityDetector,
    HostHeaderInjectionDetector,
    NoSQLInjectionDetector,
    find_reflections,
    introspection_enabled,
    looks_bypassed,
    looks_failed,
    looks_like_graphql,
)


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def make_jwt(secret: str, claims: dict | None = None, header: dict | None = None) -> str:
    head = header or {"alg": "HS256", "typ": "JWT"}
    payload = claims or {"sub": "1", "exp": 4102444800}
    signing_input = f"{_b64(json.dumps(head).encode())}.{_b64(json.dumps(payload).encode())}"
    sig = hmac.new(secret.encode(), signing_input.encode(), hashlib.sha256).digest()
    return f"{signing_input}.{_b64(sig)}"


def _patch_client(monkeypatch, module, handler) -> httpx.AsyncClient:
    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    monkeypatch.setattr(module, "acquire_client", lambda ctx: (client, False))
    return client


# ---------------------------------------------------------------- JWT 单元


def test_parse_jwt_roundtrip_and_reject_garbage():
    token = make_jwt("s3cret", {"sub": "42", "role": "admin", "exp": 4102444800})
    header, payload = parse_jwt(token)
    assert header["alg"] == "HS256"
    assert payload["sub"] == "42"
    assert parse_jwt("not-a-jwt") is None
    assert parse_jwt("aaa.bbb") is None
    assert parse_jwt("....") is None


def test_weak_secret_detected_deterministically():
    token = make_jwt("secret")
    assert weak_secret_match(token) == "secret"


def test_strong_secret_not_flagged():
    token = make_jwt("x9F2kLm4Qp7Rt1Vb6Nz8Yc3Wd5Hs0Ja2")
    assert weak_secret_match(token) is None


def test_static_issues_cover_alg_none_and_missing_exp():
    none_token = make_jwt("secret", {"sub": "1"}, {"alg": "none", "typ": "JWT"})
    header, payload = parse_jwt(none_token)
    codes = {issue["code"] for issue in static_issues(header, payload)}
    assert "jwt_alg_none_declared" in codes
    assert "jwt_no_expiry" in codes


def test_static_issues_flags_external_key_source():
    header = {"alg": "RS256", "kid": "k1", "jku": "https://evil.test/jwks.json"}
    payload = {"sub": "1", "exp": 4102444800}
    codes = {issue["code"] for issue in static_issues(header, payload)}
    assert "jwt_key_source_external" in codes
    assert "jwt_kid_present" in codes


def test_extract_tokens_from_cookie_and_body():
    token = make_jwt("secret")
    text = f'Set-Cookie: session={token}; Path=/\n<script>var t="{token}"</script>'
    assert extract_tokens(text) == [token]
    assert extract_tokens("nothing here") == []


# ---------------------------------------------------------------- JWT 集成


@pytest.mark.asyncio
async def test_jwt_weak_secret_finding_from_page_cookie(monkeypatch):
    token = make_jwt("changeme")

    def handler(request):
        return httpx.Response(
            200, headers={"Set-Cookie": f"session={token}; Path=/; HttpOnly"}, text="ok"
        )

    client = _patch_client(monkeypatch, auth_token, handler)
    try:
        findings = await JWTSecurityDetector().detect(ScanContext(url="https://t.test/"))
    finally:
        await client.aclose()

    codes = {f.evidence.extra.get("issue_code") for f in findings}
    assert "jwt_weak_secret" in codes
    weak = next(f for f in findings if f.evidence.extra["issue_code"] == "jwt_weak_secret")
    assert weak.severity == "critical"
    assert weak.evidence.extra["matched_secret"] == "changeme"
    # 令牌不能整条落进报告
    assert "..." in weak.evidence.payload


@pytest.mark.asyncio
async def test_jwt_alg_none_replay_flags_unverified_signature(monkeypatch):
    token = make_jwt("x9F2kLm4Qp7Rt1Vb6Nz8Yc3Wd5Hs0Ja2")

    def handler(request):
        auth = request.headers.get("authorization", "")
        if not auth:
            return httpx.Response(401, text="unauthorized")
        raw = auth.split(" ", 1)[-1]
        head = json.loads(base64.urlsafe_b64decode(raw.split(".")[0] + "=="))
        if head.get("alg") == "none":
            return httpx.Response(200, json={"dashboard": True, "welcome": "admin"})
        return httpx.Response(200, json={"dashboard": True})

    client = _patch_client(monkeypatch, auth_token, handler)
    try:
        findings = await JWTSecurityDetector().detect(
            ScanContext(url="https://t.test/admin", headers={"Authorization": f"Bearer {token}"})
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    finding = findings[0]
    assert finding.evidence.extra["issue_code"] == "jwt_alg_none_accepted"
    assert finding.evidence.extra["baseline_status"] == 401
    assert finding.evidence.extra["replay_status"] == 200
    assert finding.severity == "critical"


@pytest.mark.asyncio
async def test_jwt_alg_none_not_reported_on_public_page(monkeypatch):
    """公开页面无令牌即可访问，重放成功不能作为"未验签"的证据。"""
    token = make_jwt("x9F2kLm4Qp7Rt1Vb6Nz8Yc3Wd5Hs0Ja2")

    def handler(request):
        return httpx.Response(200, text="public page")

    client = _patch_client(monkeypatch, auth_token, handler)
    try:
        findings = await JWTSecurityDetector().detect(
            ScanContext(url="https://t.test/", headers={"Authorization": f"Bearer {token}"})
        )
    finally:
        await client.aclose()

    assert [f for f in findings if f.evidence.extra.get("issue_code") == "jwt_alg_none_accepted"] == []


# ---------------------------------------------------------------- GraphQL


def test_graphql_detection_helpers():
    ok = '{"data":{"__typename":"Query"}}'
    assert looks_like_graphql(200, ok) is True
    assert looks_like_graphql(200, "<html>login</html>") is False
    assert looks_like_graphql(200, '{"error":"bad login"}') is False

    enabled, count, name = introspection_enabled(
        '{"data":{"__schema":{"queryType":{"name":"Query"},"types":[{"name":"A"},{"name":"B"}]}}}'
    )
    assert (enabled, count, name) == (True, 2, "Query")
    assert introspection_enabled('{"data":{}}') == (False, 0, "")

    assert modern_web.has_field_suggestion('{"errors":[{"message":"Did you mean \'user\'?"}]}')
    assert modern_web.is_batch_response('[{"data":1},{"data":2}]') is True
    assert modern_web.is_batch_response('{"data":1}') is False


@pytest.mark.asyncio
async def test_graphql_endpoint_three_findings(monkeypatch):
    def handler(request):
        raw = request.content.decode() or "{}"
        body = json.loads(raw)
        if isinstance(body, list):
            return httpx.Response(200, json=[{"data": {"__typename": "Query"}} for _ in body])
        query = str(body.get("query", ""))
        if "__schema" in query:
            return httpx.Response(
                200,
                json={
                    "data": {
                        "__schema": {
                            "queryType": {"name": "Query"},
                            "types": [{"name": "User"}, {"name": "Order"}, {"name": "Query"}],
                        }
                    }
                },
            )
        if "__typename" in query:
            return httpx.Response(200, json={"data": {"__typename": "Query"}})
        return httpx.Response(
            200, json={"errors": [{"message": "Cannot query field. Did you mean 'user'?"}]}
        )

    client = _patch_client(monkeypatch, modern_web, handler)
    modern_web._ENDPOINT_CACHE.clear()
    try:
        findings = await GraphQLSecurityDetector().detect(
            ScanContext(url="https://t.test/graphql")
        )
    finally:
        await client.aclose()

    codes = {f.evidence.extra["issue_code"] for f in findings}
    assert codes == {
        "graphql_introspection_enabled",
        "graphql_field_suggestion",
        "graphql_batching_allowed",
    }
    intro = next(f for f in findings if f.evidence.extra["issue_code"] == "graphql_introspection_enabled")
    assert intro.evidence.extra["type_count"] == 3


# ---------------------------------------------------------------- Host 头


def test_find_reflections_only_matches_unique_marker():
    marker = "vsprobeab12cd34.invalid"
    hits = find_reflections(
        f'<a href="https://{marker}/reset">go</a>', marker, {"location": ""}
    )
    assert "absolute_url" in hits
    assert find_reflections("<html>hello</html>", marker, {}) == []
    assert find_reflections("", marker, {"location": f"https://{marker}/"}) == ["Location"]


@pytest.mark.asyncio
async def test_host_header_reflection_reported(monkeypatch):
    def handler(request):
        for name in ("host", "x-forwarded-host"):
            value = request.headers.get(name, "")
            if "vsprobe" in value:
                return httpx.Response(
                    302, headers={"Location": f"https://{value}/reset?token=1"}, text=""
                )
        return httpx.Response(200, text="<html>ok</html>")

    client = _patch_client(monkeypatch, modern_web, handler)
    try:
        findings = await HostHeaderInjectionDetector().detect(
            ScanContext(url="https://t.test/account/reset")
        )
    finally:
        await client.aclose()

    assert findings, "Host 头被反射时必须报告"
    assert all(f.type == "host_header_injection" for f in findings)
    assert any(f.severity == "high" for f in findings)
    assert all("vsprobe" in str(f.evidence.extra) for f in findings)


@pytest.mark.asyncio
async def test_host_header_no_reflection_no_finding(monkeypatch):
    def handler(request):
        return httpx.Response(200, text="<html>ok</html>")

    client = _patch_client(monkeypatch, modern_web, handler)
    try:
        findings = await HostHeaderInjectionDetector().detect(
            ScanContext(url="https://t.test/")
        )
    finally:
        await client.aclose()
    assert findings == []


# ---------------------------------------------------------------- NoSQL


def test_nosql_verdict_requires_failed_baseline():
    assert looks_failed(401, "invalid credentials") is True
    assert looks_failed(200, "<html>ok</html>") is False

    assert looks_bypassed(200, '{"token":"abc"}', 401) is True
    assert looks_bypassed(401, '{"error":"invalid"}', 401) is False
    assert looks_bypassed(200, "invalid user", 401) is False


@pytest.mark.asyncio
async def test_nosql_login_bypass_detected(monkeypatch):
    def handler(request):
        query = unquote(request.url.query.decode() if isinstance(request.url.query, bytes) else request.url.query)
        if "%24ne" in request.url.query.decode() or "$ne" in query or "%7B" in query:
            return httpx.Response(200, json={"token": "abc123", "dashboard": True})
        return httpx.Response(401, json={"error": "invalid credentials"})

    client = _patch_client(monkeypatch, modern_web, handler)
    try:
        findings = await NoSQLInjectionDetector().detect(
            ScanContext(url="https://t.test/login?username=admin&password=123")
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    finding = findings[0]
    assert finding.type == "nosql_injection"
    assert finding.severity == "high"
    assert finding.evidence.extra["baseline_status"] == 401
    assert finding.evidence.extra["injected_status"] == 200


@pytest.mark.asyncio
async def test_nosql_skips_public_page(monkeypatch):
    """基线本来就成功，不能判定注入绕过。"""
    def handler(request):
        return httpx.Response(200, text="<html>搜索结果</html>")

    client = _patch_client(monkeypatch, modern_web, handler)
    try:
        findings = await NoSQLInjectionDetector().detect(
            ScanContext(url="https://t.test/search?q=abc")
        )
    finally:
        await client.aclose()
    assert findings == []
