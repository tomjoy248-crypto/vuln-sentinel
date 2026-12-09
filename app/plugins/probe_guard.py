"""路径探测守卫。

「请求某个路径返回 200」不等于「那个文件真的存在」。前端路由站点、反向代理的
兜底页、企业网关的统一跳转，都会对任意路径返回 200 + 首页 HTML。实际测试中，
只要站点是这个形态，`backup_exposure` / `sensitive_config_exposure` /
`sensitive_endpoint` 会各报十几条 high——全是同一个首页。

这里用一条通用判据解决：先请求一个几乎不可能存在的随机路径，把它的响应
（状态码 + 正文摘要 + 长度 + 前缀）记成该站点的「兜底指纹」。之后任何候选路径
如果返回同样的东西，就说明它并不存在，只是站点在兜底。
"""

from __future__ import annotations

import hashlib
import re
import secrets
from typing import Any

#: 每个 origin 的兜底指纹；None 表示探测失败（连不上时不做兜底判断）
_FALLBACK_CACHE: dict[str, tuple[int, str, int, str] | None] = {}
_CACHE_LIMIT = 512

Fingerprint = tuple[int, str, int, str]


def reset_fallback_cache() -> None:
    """清空缓存（测试用，也用于跨扫描批次复位）。"""
    _FALLBACK_CACHE.clear()


def _fingerprint(status: int, text: str) -> Fingerprint:
    digest = hashlib.sha256(text.encode("utf-8", "replace")).hexdigest()
    return status, digest, len(text), text[:512]


async def catch_all_fingerprint(client: Any, origin: str) -> Fingerprint | None:
    """取该站点的兜底响应指纹，每个 origin 只探一次。"""
    if origin in _FALLBACK_CACHE:
        return _FALLBACK_CACHE[origin]

    if len(_FALLBACK_CACHE) >= _CACHE_LIMIT:
        _FALLBACK_CACHE.clear()

    probe = f"{origin}/.vs-missing-{secrets.token_hex(8)}"
    try:
        resp = await client.get(probe, timeout=8.0)
    except Exception:
        _FALLBACK_CACHE[origin] = None
        return None

    fp = _fingerprint(resp.status_code, resp.text or "")
    _FALLBACK_CACHE[origin] = fp
    return fp


def is_catch_all(fingerprint: Fingerprint | None, status: int, text: str) -> bool:
    """该响应是否与「不存在的路径」完全一致 —— 一致就说明路径并不存在。"""
    if fingerprint is None:
        return False
    f_status, f_digest, f_length, f_prefix = fingerprint
    if status != f_status:
        return False

    body = text or ""
    if hashlib.sha256(body.encode("utf-8", "replace")).hexdigest() == f_digest:
        return True

    # 兜底页里可能嵌了随机 nonce / 时间戳：长度接近且开头一致也算兜底
    if abs(len(body) - f_length) <= max(64, f_length // 20):
        return body[:256] == f_prefix[:256]
    return False


async def is_generic_fallback(client: Any, origin: str, status: int, text: str) -> bool:
    """便捷封装：一次调用完成「取指纹 + 比对」。"""
    if status != 200:
        return False
    fp = await catch_all_fingerprint(client, origin)
    return is_catch_all(fp, status, text)


#: 匿名探测用的请求头：有 UA 免得被 403，但绝不带扫描者的登录态
ANON_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; VulnSentinel)",
    "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
}


def anon_client(**kwargs: Any) -> Any:
    """返回一个匿名 httpx 客户端。

    「暴露」「匿名可访问」这类判据的前提就是没登录。之前这些检测器沿用了
    扫描者的 ``context.headers``，于是打 ``/api/me`` 拿到的是扫描者自己的资料，
    判成「管理接口匿名可访问」——每个带登录态的扫描都会稳定误报。
    凡是判据为「匿名能不能进」的地方，都必须走这个客户端。
    """
    import httpx

    kwargs.pop("headers", None)
    kwargs["headers"] = dict(ANON_HEADERS)
    return httpx.AsyncClient(**kwargs)


#: 明确表示「未认证 / 无权访问」的状态码
PROTECTED_STATUS = frozenset({401, 403, 407})

#: 正文里出现这些词，说明资源是被拦下来的，而不是被放行的
_PROTECTED_TEXT_HINTS = (
    "认证失败",
    "认证不通过",
    "未认证",
    "未登录",
    "请先登录",
    "请登录后",
    "登录已过期",
    "登录失效",
    "无权访问",
    "无权限",
    "没有权限",
    "权限不足",
    "访问被拒绝",
    "unauthorized",
    "unauthenticated",
    "forbidden",
    "access denied",
    "login required",
    "not logged in",
    "invalid token",
)

#: 业务码字段名，很多后端把 401 包在 200 的响应体里
_CODE_FIELD_RE = re.compile(
    r'"(?:code|status|statuscode|status_code|errno|errorcode|error_code|err_code)"'
    r'\s*:\s*"?(\d{3})"?',
    re.IGNORECASE,
)

#: 只有「短正文」才按关键词判，避免把真实后台页面里的「退出登录」当成拦截
_TEXT_HINT_MAX_LEN = 2000


def looks_like_protected_response(status: int, text: str) -> bool:
    """这个响应是不是「被认证拦下来的」，而不是「匿名就能拿到内容」。

    实际测试中最常见的坑：后端把 401 包在 HTTP 200 里下发，
    正文是 ``{"msg":"...认证失败，无法访问系统资源","code":401}``。
    只看状态码的检测器会把这种响应判成「匿名可访问」，直接报 critical。
    """
    if status in PROTECTED_STATUS:
        return True

    body = (text or "")[:4000]
    if not body:
        return False

    match = _CODE_FIELD_RE.search(body)
    if match and int(match.group(1)) in PROTECTED_STATUS:
        return True

    if len(body) <= _TEXT_HINT_MAX_LEN:
        lowered = body.lower()
        if any(hint in lowered for hint in _PROTECTED_TEXT_HINTS):
            return True
    return False


def looks_like_html_document(content_type: str, text: str) -> bool:
    """响应是不是一个 HTML 文档。

    备份包（.zip/.7z/.gz）、SQL 导出、YAML 配置都不可能是 HTML；返回 HTML 只说明
    服务器在兜底或者重定向到了错误页。
    """
    if "html" in (content_type or "").lower():
        return True
    head = (text or "")[:512].lstrip().lower()
    return head.startswith("<!doctype html") or head.startswith("<html")
