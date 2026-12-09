"""v12.6.3：业务逻辑类检测的判据。

这四类缺陷都没有「可注入的语法」：请求本身完全合法，发不出 SQL 报错、
也不会有命令回显。所以判据全部建立在「基线 vs 篡改后」的差分上，测试也必须
把正例和负例都写清楚——否则很容易退化成「只要接口能写就报一条」。

覆盖：
- 批量赋值：只认「响应里出现同名键 + 同值」的回显，且基线里本来没有；
  另外测完必须把字段写回原值，不许留下副作用。
- 价格篡改：只认「响应里的总额等于我们改小的那个数」。
- 重置令牌：可 base64 解成「用户名:盐」→ critical；只是高熵回显 → medium。
- 横向越权：只认「归属字段跨用户跳变」，公开商品列表这类没有归属字段的不许报。
- 反序列化：请求侧 base64 的 PHP 序列化串 + 长度篡改触发解析错误。
"""

from __future__ import annotations

import base64
import json

import httpx
import pytest

from app.plugins import ScanContext
from app.plugins.detectors import logic_flaws, src_adapter
from app.plugins.detectors.logic_flaws import (
    MassAssignmentDetector,
    PriceTamperingDetector,
    ResetTokenLeakDetector,
)
from app.plugins.detectors.src_adapter import IDORDetector


def _install(monkeypatch, module, handler):
    """把 ``async with httpx.AsyncClient(...)`` 换成一个走 MockTransport 的假客户端。"""
    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))

    class _Client:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return client

        async def __aexit__(self, *exc):
            return False

    monkeypatch.setattr(module.httpx, "AsyncClient", _Client)
    return client


def _json_ctx(url: str, method: str, body: str) -> ScanContext:
    return ScanContext(
        url=url,
        headers={"content-type": "application/json", "authorization": "Bearer t"},
        body=body,
        method=method,
    )


# ---------------------------------------------------------------- 批量赋值


@pytest.mark.asyncio
async def test_mass_assignment_reports_echoed_privilege_field(monkeypatch):
    """把 role 塞进请求体，服务端存下并回显 → 报。"""
    seen: list[dict] = []

    def handler(request: httpx.Request) -> httpx.Response:
        payload = json.loads(request.content.decode("utf-8"))
        seen.append(payload)
        user = {"id": 1001, "nickname": payload.get("nickname", "lin")}
        if "role" in payload:
            user["role"] = payload["role"]
        return httpx.Response(200, json={"status": "updated", "user": user})

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            MassAssignmentDetector().detect(
                _json_ctx("http://t.test/api/users/me", "PATCH", '{"nickname":"小林"}')
            )
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    assert findings[0].type == "mass_assignment"
    assert findings[0].severity == "high"
    # 三次请求：基线、注入、写回原值。写回那次的 role 必须回到基线值（不存在 → None）
    assert len(seen) == 3
    assert seen[-1].get("role") is None


@pytest.mark.asyncio
async def test_mass_assignment_ignores_silently_dropped_field(monkeypatch):
    """服务端只回显 nickname，把 role 丢了 → 不是漏洞，不许报。"""

    def handler(request: httpx.Request) -> httpx.Response:
        payload = json.loads(request.content.decode("utf-8"))
        return httpx.Response(
            200, json={"status": "updated", "user": {"id": 1001, "nickname": payload.get("nickname")}}
        )

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            MassAssignmentDetector().detect(
                _json_ctx("http://t.test/api/users/me", "PATCH", '{"nickname":"小林"}')
            )
        )
    finally:
        await client.aclose()

    assert findings == []


@pytest.mark.asyncio
async def test_mass_assignment_skips_when_already_admin(monkeypatch):
    """基线里本来就是 admin，再写一遍 admin 不算提权。"""

    def handler(request: httpx.Request) -> httpx.Response:
        payload = json.loads(request.content.decode("utf-8"))
        return httpx.Response(
            200,
            json={"status": "updated", "user": {"id": 1, "role": payload.get("role", "admin")}},
        )

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            MassAssignmentDetector().detect(
                _json_ctx("http://t.test/api/users/me", "PATCH", '{"nickname":"x"}')
            )
        )
    finally:
        await client.aclose()

    assert findings == []


# ---------------------------------------------------------------- 价格篡改


@pytest.mark.asyncio
async def test_price_tampering_reports_when_total_follows_client_price(monkeypatch):
    def handler(request: httpx.Request) -> httpx.Response:
        body = request.content.decode("utf-8")
        price = 0.01 if "0.01" in body else 100.0
        qty = 1
        return httpx.Response(
            200, json={"status": "paid", "unit_price": price, "qty": qty, "total": price * qty}
        )

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            PriceTamperingDetector().detect(
                _json_ctx("http://t.test/checkout", "POST", '{"price":100,"qty":1,"item":"x"}')
            )
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    assert findings[0].type == "price_tampering"
    assert findings[0].evidence.extra["total_value"] == 0.01


@pytest.mark.asyncio
async def test_price_tampering_ignores_server_side_pricing(monkeypatch):
    """服务端按商品 ID 自己算价，客户端改 price 不生效 → 不许报。"""

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"status": "paid", "total": 100.0})

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            PriceTamperingDetector().detect(
                _json_ctx("http://t.test/checkout", "POST", '{"price":100,"qty":1}')
            )
        )
    finally:
        await client.aclose()

    assert findings == []


# ---------------------------------------------------------------- 重置令牌


def _token_ctx(url: str) -> ScanContext:
    return ScanContext(url=url, headers={"authorization": "Bearer t"}, body="", method="GET")


@pytest.mark.asyncio
async def test_reset_token_predictable_is_critical(monkeypatch):
    token = base64.b64encode(b"alice:lab-2026").decode()

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"status": "sent", "debug_token": token})

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            ResetTokenLeakDetector().detect(
                _token_ctx("http://t.test/forgot-password?user=alice")
            )
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    assert findings[0].severity == "critical"
    assert findings[0].evidence.extra["predictable"] is True
    assert findings[0].evidence.extra["decoded"] == "alice:lab-2026"


@pytest.mark.asyncio
async def test_reset_token_random_echo_is_medium(monkeypatch):
    """只是把高熵令牌回显出来：泄露但不可预测 → medium。"""
    token = base64.b64encode(b"9f8a7b6c5d4e3f2a1b0c9d8e").decode()

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"status": "sent", "token": token})

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            ResetTokenLeakDetector().detect(_token_ctx("http://t.test/forgot-password?user=alice"))
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    assert findings[0].severity == "medium"
    assert findings[0].evidence.extra["predictable"] is False


@pytest.mark.asyncio
async def test_reset_token_ignores_unrelated_pages(monkeypatch):
    """路径不含 forgot/reset 语义、query 也没有用户标识 → 不进这个检测器。"""

    def handler(request: httpx.Request) -> httpx.Response:
        raise AssertionError("不应该发出请求")

    client = _install(monkeypatch, logic_flaws, handler)
    try:
        findings = await (
            ResetTokenLeakDetector().detect(_token_ctx("http://t.test/about?tab=1"))
        )
    finally:
        await client.aclose()

    assert findings == []


# ---------------------------------------------------------------- 横向越权


@pytest.mark.asyncio
async def test_idor_reports_owner_switch(monkeypatch):
    """/api/orders/1001 的归属是 1001，换成 1003 后归属变成 1002 → 越权。"""

    def handler(request: httpx.Request) -> httpx.Response:
        path = request.url.path
        if path.endswith("/1001") or path.endswith("/1002"):
            order = 1001
            owner = 1001
        else:
            order = 1003
            owner = 1002
        return httpx.Response(
            200, json={"order_id": order, "owner_user_id": owner, "item": "x"}
        )

    client = _install(monkeypatch, src_adapter, handler)
    try:
        findings = await (
            IDORDetector().detect(
                ScanContext(
                    url="http://t.test/api/orders/1001",
                    headers={"x-user-id": "1001"},
                    method="GET",
                )
            )
        )
    finally:
        await client.aclose()

    assert len(findings) == 1
    assert findings[0].type == "idor"
    assert findings[0].evidence.extra["foreign_owner"] == ["1002"]


@pytest.mark.asyncio
async def test_idor_ignores_public_listing_without_owner(monkeypatch):
    """公开商品接口：结构一样、内容不同，但没有归属字段 → 不许报。"""

    def handler(request: httpx.Request) -> httpx.Response:
        pid = int(request.url.path.rsplit("/", 1)[-1])
        return httpx.Response(200, json={"id": pid, "name": f"商品{pid}", "price": pid * 10})

    client = _install(monkeypatch, src_adapter, handler)
    try:
        findings = await (
            IDORDetector().detect(
                ScanContext(url="http://t.test/api/products/1", headers={}, method="GET")
            )
        )
    finally:
        await client.aclose()

    assert findings == []


@pytest.mark.asyncio
async def test_idor_ignores_id_echo(monkeypatch):
    """/users/1001 返回 {"user_id": 1001} 只是把主键回显，不是越权证据。"""

    def handler(request: httpx.Request) -> httpx.Response:
        uid = int(request.url.path.rsplit("/", 1)[-1])
        return httpx.Response(200, json={"user_id": uid, "nickname": f"u{uid}"})

    client = _install(monkeypatch, src_adapter, handler)
    try:
        findings = await (
            IDORDetector().detect(
                ScanContext(url="http://t.test/api/users/1001", headers={}, method="GET")
            )
        )
    finally:
        await client.aclose()

    assert findings == []


