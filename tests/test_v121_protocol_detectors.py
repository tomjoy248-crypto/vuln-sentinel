"""v12.1.0 新增检测器测试：WebSocket / 请求走私 / 原型链污染。

判定逻辑全部按"能拿确定性证据就不猜"设计，因此每个检测器都配正例与反例：
公开页面、正常拒绝、普通回显接口都不能产生 finding，否则扫描结果就没有可信度。
"""

import json

import httpx
import pytest

from app.plugins import ScanContext
from app.plugins.detectors import protocol as P


# ---------------------------------------------------------------------------
# 工具：把 acquire_client 换成 MockTransport 客户端
# ---------------------------------------------------------------------------


def _patch_client(monkeypatch, handler):
    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    monkeypatch.setattr(P, "acquire_client", lambda context: (client, False))
    return client


@pytest.fixture(autouse=True)
def _clear_caches():
    P._WS_CACHE.clear()
    yield
    P._WS_CACHE.clear()


# ---------------------------------------------------------------------------
# 1) WebSocket
# ---------------------------------------------------------------------------


def test_ws_handshake_headers_use_hostile_origin():
    raw = P.build_ws_handshake("/ws", "example.com", P._HOSTILE_ORIGIN).decode()
    assert raw.startswith("GET /ws HTTP/1.1\r\n")
    assert "Upgrade: websocket" in raw
    assert "Sec-WebSocket-Version: 13" in raw
    assert f"Origin: {P._HOSTILE_ORIGIN}" in raw
    # key 必须每次不同，否则服务端可以按固定值识别扫描器
    key1 = P.build_ws_handshake("/ws", "a.test", "x").decode().split("Sec-WebSocket-Key: ")[1]
    key2 = P.build_ws_handshake("/ws", "a.test", "x").decode().split("Sec-WebSocket-Key: ")[1]
    assert key1 != key2


def test_find_plaintext_ws_only_on_https_pages():
    html = '<script>new WebSocket("ws://api.example.com/live")</script>'
    assert P.find_plaintext_ws(html, page_is_https=True) == ["ws://api.example.com/live"]
    # HTTP 页面用 ws:// 是正常行为，不算混合内容
    assert P.find_plaintext_ws(html, page_is_https=False) == []
    # wss 不该被命中
    assert P.find_plaintext_ws('"wss://api.example.com/live"', True) == []


@pytest.mark.asyncio
async def test_websocket_upgrade_with_foreign_origin_reports(monkeypatch):
    """返回 101 说明握手没校验 Origin，必须报。"""

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        if b"GET /ws HTTP/1.1" in payload:
            return b"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n\r\n"
        return b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    _patch_client(
        monkeypatch,
        lambda request: httpx.Response(200, text="<html>ok</html>", headers={"content-type": "text/html"}),
    )

    findings = await P.WebSocketSecurityDetector().detect(
        ScanContext(url="https://ws.test/", depth="deep")
    )
    assert len(findings) == 1
    finding = findings[0]
    assert finding.type == "websocket_security"
    assert finding.severity == "medium"
    assert finding.evidence.extra["hostile_origin"] == P._HOSTILE_ORIGIN
    assert "ws.test/ws" in finding.url


@pytest.mark.asyncio
async def test_websocket_rejected_handshake_does_not_report(monkeypatch):
    """服务端没给 101（403/404）就不能报，否则每个站点都会中招。"""

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        return b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\n\r\n"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    _patch_client(
        monkeypatch,
        lambda request: httpx.Response(200, text="<html>ok</html>", headers={"content-type": "text/html"}),
    )
    findings = await P.WebSocketSecurityDetector().detect(
        ScanContext(url="https://ws.test/", depth="deep")
    )
    assert findings == []


@pytest.mark.asyncio
async def test_websocket_plaintext_page_url_reports(monkeypatch):
    """HTTPS 页面里出现 ws:// 明文地址要单独报一条（混合内容）。"""
    html = '<script>var s = new WebSocket("ws://ws.test/live");</script>'

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        return b"HTTP/1.1 404 Not Found\r\n\r\n"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    _patch_client(monkeypatch, lambda request: httpx.Response(200, text=html, headers={"content-type": "text/html"}))

    findings = await P.WebSocketSecurityDetector().detect(
        ScanContext(url="https://ws.test/", depth="deep")
    )
    assert len(findings) == 1
    assert findings[0].evidence.matched_signature == "plaintext_ws_url"
    assert findings[0].severity == "medium"


@pytest.mark.asyncio
async def test_websocket_result_is_cached_per_origin(monkeypatch):
    """同一 origin 的多个端点只探一次，深扫不该把请求数乘上端点数。"""
    calls = {"n": 0}

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        calls["n"] += 1
        return b"HTTP/1.1 101 Switching Protocols\r\n\r\n"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    _patch_client(
        monkeypatch,
        lambda request: httpx.Response(200, text="<html>ok</html>", headers={"content-type": "text/html"}),
    )
    ctx1 = ScanContext(url="https://ws.test/a", depth="deep")
    ctx2 = ScanContext(url="https://ws.test/b", depth="deep")
    await P.WebSocketSecurityDetector().detect(ctx1)
    first = calls["n"]
    await P.WebSocketSecurityDetector().detect(ctx2)
    assert calls["n"] == first  # 没有新增握手


# ---------------------------------------------------------------------------
# 2) 请求走私
# ---------------------------------------------------------------------------


def test_target_split_handles_default_ports():
    assert P._split_target("https://a.test/x?y=1") == ("a.test", 443, True, "/x?y=1")
    assert P._split_target("http://a.test:8080/") == ("a.test", 8080, False, "/")


def test_is_framing_rejected():
    assert P.is_framing_rejected(400, "") is True
    assert P.is_framing_rejected(501, "") is True
    # 页面里出现 content-length 字样不代表拒绝，只看错误语义
    assert P.is_framing_rejected(200, "<html>ok</html>") is False
    assert P.is_framing_rejected(200, "Both Content-Length and Transfer-Encoding not allowed") is True


@pytest.mark.asyncio
async def test_smuggling_reports_when_framing_not_rejected(monkeypatch):
    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        assert b"Content-Length: 5" in payload
        assert b"Transfer-Encoding: chunked" in payload
        return b"HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    findings = await P.RequestSmugglingDetector().detect(
        ScanContext(url="https://smug.test/", depth="deep")
    )
    assert len(findings) == 1
    assert findings[0].type == "request_smuggling"
    assert findings[0].evidence.extra["status_code"] == 200
    assert findings[0].confidence == "medium"


@pytest.mark.asyncio
async def test_smuggling_silent_on_400(monkeypatch):
    """加固过的服务器直接 400，不能报。"""

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        return b"HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\n\r\n"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    findings = await P.RequestSmugglingDetector().detect(
        ScanContext(url="https://smug.test/", depth="deep")
    )
    assert findings == []


@pytest.mark.asyncio
async def test_smuggling_silent_when_connection_drops(monkeypatch):
    """连不上/直接断连时不能因为没有响应就当成漏洞。"""

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        return b""

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    findings = await P.RequestSmugglingDetector().detect(
        ScanContext(url="https://smug.test/", depth="deep")
    )
    assert findings == []


# ---------------------------------------------------------------------------
# 3) 原型链污染
# ---------------------------------------------------------------------------


def test_build_probe_bodies_uses_one_token_and_three_styles():
    bodies = P.build_probe_bodies("TOK")
    labels = [label for label, _ in bodies]
    assert labels[0] == "control"
    assert "__proto__" in labels and "constructor.prototype" in labels
    assert bodies[1][1]["__proto__"]["vs_polluted"] == "TOK"
    assert bodies[2][1]["constructor"]["prototype"]["vs_polluted"] == "TOK"
    # 对照组必须是随机键，不能和真实字段撞名
    control_key = next(iter(bodies[0][1]))
    assert control_key.startswith("vs_rnd_")


def test_pollution_verdict_requires_differential():
    assert P.pollution_verdict(control_reflected=False, proto_reflected=True) == "proto_key_merged"
    # 普通回显接口（提交什么都回显）不下结论
    assert P.pollution_verdict(control_reflected=True, proto_reflected=True) is None
    assert P.pollution_verdict(control_reflected=False, proto_reflected=False) is None


def _pollution_handler(echo_control: bool):
    def handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode() or "{}")
        out: dict = {"ok": True}
        if echo_control:
            for key, value in body.items():
                if key != "__proto__":
                    out[key] = value
        proto = body.get("__proto__")
        if proto is None and isinstance(body.get("constructor"), dict):
            proto = body["constructor"].get("prototype")
        if isinstance(proto, dict):
            out.update(proto)
        return httpx.Response(200, json=out)

    return handler


@pytest.mark.asyncio
async def test_prototype_pollution_reports_on_merge(monkeypatch):
    """未知顶层键不回显、原型链键回显 → 存在对象合并面。"""
    _patch_client(monkeypatch, _pollution_handler(echo_control=False))
    findings = await P.PrototypePollutionDetector().detect(
        ScanContext(url="https://pp.test/api/profile", depth="deep")
    )
    assert len(findings) == 1
    finding = findings[0]
    assert finding.type == "prototype_pollution"
    assert finding.evidence.extra["payload_style"] == "__proto__"
    assert finding.evidence.extra["control_reflected"] is False
    assert finding.cwe_id == "CWE-1321"


@pytest.mark.asyncio
async def test_prototype_pollution_silent_on_plain_echo(monkeypatch):
    """提交什么都回显的接口 —— 只是回显，不是合并，不能报。"""
    _patch_client(monkeypatch, _pollution_handler(echo_control=True))
    findings = await P.PrototypePollutionDetector().detect(
        ScanContext(url="https://pp.test/api/profile", depth="deep")
    )
    assert findings == []


@pytest.mark.asyncio
async def test_prototype_pollution_silent_when_endpoint_ignores_body(monkeypatch):
    _patch_client(
        monkeypatch,
        lambda request: httpx.Response(200, json={"ok": True}),
    )
    findings = await P.PrototypePollutionDetector().detect(
        ScanContext(url="https://pp.test/api/profile", depth="deep")
    )
    assert findings == []


@pytest.mark.asyncio
async def test_prototype_pollution_silent_on_405(monkeypatch):
    _patch_client(monkeypatch, lambda request: httpx.Response(405, json={"error": "method not allowed"}))
    findings = await P.PrototypePollutionDetector().detect(
        ScanContext(url="https://pp.test/api/profile", depth="deep")
    )
    assert findings == []


@pytest.mark.asyncio
async def test_new_detectors_serialize_to_dict(monkeypatch):
    """finding 必须能进报告（此前 YAML 规则就因为 evidence 类型不匹配在这里丢过）。"""

    async def fake_exchange(host, port, use_tls, payload, timeout=6.0, max_bytes=65536):
        return b"HTTP/1.1 101 Switching Protocols\r\n\r\n"

    monkeypatch.setattr(P, "_raw_exchange", fake_exchange)
    _patch_client(
        monkeypatch,
        lambda request: httpx.Response(200, text="<html>ok</html>", headers={"content-type": "text/html"}),
    )
    findings = await P.WebSocketSecurityDetector().detect(
        ScanContext(url="https://ws.test/", depth="deep")
    )
    payload = findings[0].to_dict()
    assert payload["type"] == "websocket_security"
    assert payload["evidence"]["matched_signature"] == "ws_upgrade_with_foreign_origin"
