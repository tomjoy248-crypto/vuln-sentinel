"""检测器共用的小工具：获取 HTTP 客户端。

优先复用宿主应用 main.get_httpx_client()，让插件共享统一的超时、代理、
TLS 校验和用户态；拿不到时退化成独立客户端，并由调用方负责关闭。
"""

from __future__ import annotations

import time
from collections import OrderedDict

import httpx

from app.plugins import ScanContext


class TTLCache:
    """有容量上限和过期时间的极简缓存。

    用途：同一次深扫里 crawl 出来的十几个端点往往共用一个 origin，
    GraphQL 探测、Host 头探测这类"按站点成立"的检查没必要重复打。
    """

    def __init__(self, maxsize: int = 256, ttl: float = 300.0) -> None:
        self._maxsize = maxsize
        self._ttl = ttl
        self._data: OrderedDict[str, tuple[float, object]] = OrderedDict()

    def get(self, key: str, default: object = None) -> object:
        item = self._data.get(key)
        if not item:
            return default
        expires_at, value = item
        if expires_at < time.time():
            self._data.pop(key, None)
            return default
        self._data.move_to_end(key)
        return value

    def set(self, key: str, value: object) -> None:
        self._data[key] = (time.time() + self._ttl, value)
        self._data.move_to_end(key)
        while len(self._data) > self._maxsize:
            self._data.popitem(last=False)

    def clear(self) -> None:
        self._data.clear()


def acquire_client(context: ScanContext) -> tuple[httpx.AsyncClient, bool]:
    """返回 (client, owned)。owned=True 表示调用方需要自行 aclose()。"""
    try:
        from main import get_httpx_client

        client = get_httpx_client()
        if isinstance(client, httpx.AsyncClient):
            return client, False
    except Exception:
        pass
    return (
        httpx.AsyncClient(
            timeout=8.0,
            follow_redirects=True,
            headers=context.headers or None,
        ),
        True,
    )
