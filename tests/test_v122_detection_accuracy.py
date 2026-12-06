"""误报回归靶场暴露的「拿错证据下结论」类缺陷。

这三个检测器的共同问题是：用了一个技术上无法支撑结论的信号。

- SSRF：参数改成内网地址后返回 200 就报 high。任何忽略未知参数的站点都中招。
- SQLi：注入后响应长度变化超过 30% 就报布尔盲注。参数校验失败、错误页、回显
  都会让长度变化。
- logic_bypass：路径或页面出现 admin / role 等词就报 medium，命中词越多级别越高。

这里同时锁住「不误报」和「真有问题时仍然报得出来」两侧。
"""

import asyncio
from urllib.parse import parse_qsl, urlparse

import httpx
import pytest

import main
from app.plugins import ScanContext
from app.plugins.detectors.src_adapter import LogicBypassDetector


def _patch_client(monkeypatch, handler):
    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    monkeypatch.setattr(main, "get_httpx_client", lambda: client)
    return client


# --------------------------------------------------------------------------- #
# SQLi 布尔盲注
# --------------------------------------------------------------------------- #


def _blind_handler(request: httpx.Request) -> httpx.Response:
    value = dict(parse_qsl(urlparse(str(request.url)).query)).get("id", "")
    if "AND 1=2" in value:
        return httpx.Response(200, text="<html><p>没有找到结果</p></html>")
    # 基线与 1=1 都返回同样规模的结果集
    return httpx.Response(200, text="<html>" + "结果条目" * 200 + "</html>")


def _echo_handler(request: httpx.Request) -> httpx.Response:
    value = dict(parse_qsl(urlparse(str(request.url)).query)).get("q", "")
    # 只是把输入回显：1=1 与 1=2 的差异完全来自回显内容
    return httpx.Response(200, text=f"<html><body><p>关键词：{value}</p></body></html>")


def _reject_handler(request: httpx.Request) -> httpx.Response:
    value = dict(parse_qsl(urlparse(str(request.url)).query)).get("id", "")
    if "AND" in value.upper():
        # 参数校验拒绝：走的是校验分支，不是数据库
        return httpx.Response(404, text='{"error":"invalid_id"}')
    return httpx.Response(200, text="<html>" + "条目" * 300 + "</html>")


@pytest.mark.asyncio
async def test_boolean_blind_reported_when_results_actually_differ(monkeypatch):
    client = _patch_client(monkeypatch, _blind_handler)
    try:
        findings = await main.detect_sqli("http://t.test/item?id=1", ["id"])
    finally:
        await client.aclose()

    blind = [f for f in findings if "布尔盲注" in f["name"]]
    assert blind, findings
    assert blind[0]["evidence"]["confirmed_by"] == "boolean_diff_1eq1_vs_1eq2"


@pytest.mark.asyncio
async def test_echoing_page_is_not_boolean_blind(monkeypatch):
    """回显输入导致的长度变化不是盲注证据。"""
    client = _patch_client(monkeypatch, _echo_handler)
    try:
        findings = await main.detect_sqli("http://t.test/search?q=test", ["q"])
    finally:
        await client.aclose()

    assert [f for f in findings if "布尔盲注" in f["name"]] == []


@pytest.mark.asyncio
async def test_parameter_validation_is_not_boolean_blind(monkeypatch):
    """payload 被 404 拒绝，说明参数走了校验而不是进了查询。"""
    client = _patch_client(monkeypatch, _reject_handler)
    try:
        findings = await main.detect_sqli("http://t.test/item?id=1", ["id"])
    finally:
        await client.aclose()

    assert [f for f in findings if "布尔盲注" in f["name"]] == []


def test_strip_echo_normalizes_common_escapes():
    payload = "1 AND 1=1"
    body = "关键词：1 AND 1=1 结束"
    assert "AND 1=1" not in main._strip_echo(body, payload)


def test_boolean_blind_needs_baseline_reproduction():
    """1=1 没能复现基线响应时，差异来自别的东西，不能下结论。"""
    baseline = "A" * 100
    true_body = "B" * 500  # 与基线规模差太多
    false_body = "C" * 50
    assert not main._boolean_blind_confirmed(
        baseline, 200, true_body, false_body, "1 AND 1=1", "1 AND 1=2"
    )


# --------------------------------------------------------------------------- #
# SSRF
# --------------------------------------------------------------------------- #


def _plain_page(request: httpx.Request) -> httpx.Response:
    # 忽略一切参数，正常返回首页
    return httpx.Response(200, text="<html><h1>欢迎</h1></html>")


def _metadata_handler(request: httpx.Request) -> httpx.Response:
    if "169.254.169.254" in str(request.url):
        return httpx.Response(
            200,
            text='{"instance-id":"i-0abc123","ami-id":"ami-xyz","local-ipv4":"10.1.2.3"}',
        )
    return httpx.Response(200, text="<html>ok</html>")


@pytest.mark.asyncio
async def test_http_200_alone_is_not_ssrf(monkeypatch):
    """旧逻辑在这里会报 high —— 参数被忽略并正常返回 200，不代表服务端发了内网请求。"""
    client = _patch_client(monkeypatch, _plain_page)
    try:
        findings = await main.detect_ssrf_enhanced("http://t.test/search?q=test", ["q"])
    finally:
        await client.aclose()

    assert findings == []


@pytest.mark.asyncio
async def test_cloud_metadata_evidence_is_still_reported(monkeypatch):
    """反向断言：真读到了元数据仍然要报 critical。"""
    client = _patch_client(monkeypatch, _metadata_handler)
    try:
        findings = await main.detect_ssrf_enhanced("http://t.test/fetch?url=x", ["url"])
    finally:
        await client.aclose()

    critical = [f for f in findings if f["severity"] == "critical"]
    assert critical, findings
    assert "云元数据" in critical[0]["name"]


# --------------------------------------------------------------------------- #
# logic_bypass
# --------------------------------------------------------------------------- #


@pytest.mark.asyncio
async def test_logic_bypass_is_info_only(monkeypatch):
    detector = LogicBypassDetector()
    findings = await detector.detect(ScanContext(url="https://t.test/admin/users"))
    assert findings
    assert all(f.severity == "info" for f in findings)
    assert all(f.confidence == "low" for f in findings)


@pytest.mark.asyncio
async def test_logic_bypass_ignores_page_copy():
    """页面正文里出现 admin / role 这类词不是证据，只有路径语义才算线索。"""
    detector = LogicBypassDetector()
    ctx = ScanContext(
        url="https://t.test/about",
        body="<p>管理员 admin 的 role 与 permission 说明，limit 与 vip 规则。</p>",
    )
    assert await detector.detect(ctx) == []


@pytest.mark.asyncio
async def test_logic_bypass_never_claims_high_regardless_of_hit_count():
    """命中词多不等于严重度高——旧实现按词数升级到 high。"""
    detector = LogicBypassDetector()
    findings = await detector.detect(
        ScanContext(url="https://t.test/admin/role/vip/coupon/discount")
    )
    assert findings
    assert max(f.severity for f in findings) == "info"
