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


def looks_like_html_document(content_type: str, text: str) -> bool:
    """响应是不是一个 HTML 文档。

    备份包（.zip/.7z/.gz）、SQL 导出、YAML 配置都不可能是 HTML；返回 HTML 只说明
    服务器在兜底或者重定向到了错误页。
    """
    if "html" in (content_type or "").lower():
        return True
    head = (text or "")[:512].lstrip().lower()
    return head.startswith("<!doctype html") or head.startswith("<html")
