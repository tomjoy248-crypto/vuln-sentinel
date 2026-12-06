"""路径探测守卫：区分「文件真的存在」和「站点对任何路径都返 200」。

背景：靶场把 `messy-safe` 改成一个前端路由站点（未知路径也 200 吐 app shell）之后，
`backup_exposure` / `sensitive_config_exposure` / `sensitive_endpoint` 一次性刷出
33 条 high——全都是同一个首页 HTML。这不是靶场的问题，是探测器缺少一条判据：
200 不等于存在。
"""

import httpx
import pytest

from app.plugins.probe_guard import (
    catch_all_fingerprint,
    is_catch_all,
    is_generic_fallback,
    looks_like_html_document,
    reset_fallback_cache,
)

ORIGIN = "https://example.com"

SHELL = (
    "<!DOCTYPE html><html><head><title>App</title></head>"
    "<body><form action='/login'><input name='password' type='password'></form></body></html>"
)


@pytest.fixture(autouse=True)
def _clear_cache():
    reset_fallback_cache()
    yield
    reset_fallback_cache()


def _client(handler):
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


@pytest.mark.asyncio
async def test_catch_all_site_is_detected():
    """任何路径都返回同一个首页 → 候选路径不算存在。"""

    async def handler(request):
        return httpx.Response(200, text=SHELL, headers={"content-type": "text/html"})

    async with _client(handler) as client:
        fp = await catch_all_fingerprint(client, ORIGIN)
        assert fp is not None
        assert await is_generic_fallback(client, ORIGIN, 200, SHELL) is True


@pytest.mark.asyncio
async def test_real_404_site_keeps_candidates():
    """正常站点：随机路径 404，候选路径 200 —— 不能误杀。"""

    async def handler(request):
        if ".vs-missing-" in str(request.url):
            return httpx.Response(404, text='{"error":"not_found"}')
        return httpx.Response(200, text="DB_PASSWORD=x", headers={"content-type": "text/plain"})

    async with _client(handler) as client:
        assert await is_generic_fallback(client, ORIGIN, 200, "DB_PASSWORD=x") is False


@pytest.mark.asyncio
async def test_probe_failure_does_not_suppress_findings():
    """兜底探测本身失败（连不上）时不抑制结论，避免把真漏洞判没。"""

    async def handler(request):
        raise httpx.ConnectError("boom")

    async with _client(handler) as client:
        assert await is_generic_fallback(client, ORIGIN, 200, "anything") is False


@pytest.mark.asyncio
async def test_fingerprint_is_cached_per_origin():
    calls = []

    async def handler(request):
        calls.append(str(request.url))
        return httpx.Response(200, text=SHELL)

    async with _client(handler) as client:
        await catch_all_fingerprint(client, ORIGIN)
        await catch_all_fingerprint(client, ORIGIN)
        await catch_all_fingerprint(client, ORIGIN)

    assert len(calls) == 1


def test_is_catch_all_rules():
    fp = (200, "digest", 40, "<html>hello")
    # 状态码不同 → 不是兜底
    assert is_catch_all(fp, 404, "<html>hello") is False
    # 无指纹（探测失败）→ 不判定
    assert is_catch_all(None, 200, "<html>hello") is False


def test_html_document_rules():
    assert looks_like_html_document("text/html; charset=utf-8", "") is True
    assert looks_like_html_document("", "<!DOCTYPE html><html></html>") is True
    assert looks_like_html_document("", "<html><body>x</body></html>") is True
    # 真正的配置 / 备份内容
    assert looks_like_html_document("text/plain", "DB_PASSWORD=Adm1n") is False
    assert looks_like_html_document("application/zip", "PK\x03\x04") is False
