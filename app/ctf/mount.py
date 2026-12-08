"""把真实 HTTP 请求桥接到靶场虚拟服务。

靶场原本只能通过 ``/api/ctf/send`` 在页面里手填 method/path/body 来打，这让
Burp、curl、自动化扫描器全都用不上——对真正练手的人来说这是硬伤。

这里把 ``/lab/{challenge_id}`` 挂成普通 Web 端点：外部看到的是一个真的 HTTP
服务（真实状态码、真实响应头、真实 body），内部仍然是纯内存虚拟实现，不读
真实磁盘、不起子进程、不发对外请求。

桥接只做三件无聊的事：
    1. 剥掉 hop-by-hop 头（外面框架加的头塞进虚拟服务会干扰 handler 判断）
    2. body 按 UTF-8 解（靶场只处理文本）
    3. 虚拟响应转成 Starlette 响应，顺手剔掉 handler 自己写的 content-length
"""

from __future__ import annotations

from typing import Any

from app.ctf.http import Request, Response

# 这些头属于传输层，出现在虚拟请求里会让 handler 误判（比如把 gzip 当原始 body）
HOP_BY_HOP = frozenset(
    {
        "host",
        "connection",
        "keep-alive",
        "proxy-authenticate",
        "proxy-authorization",
        "te",
        "trailers",
        "transfer-encoding",
        "upgrade",
        "content-length",
        "accept-encoding",
    }
)

# 响应里同样不能带这两个，否则外部框架会和自己的计算打架
_DROP_RESPONSE = frozenset({"content-length", "transfer-encoding", "connection"})

# 靶场支持的方法。OPTIONS 也放进来，方便工具做能力探测
LAB_METHODS = ("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD")


def build_virtual_request(
    method: str,
    path: str,
    headers: dict[str, str] | Any,
    body_bytes: bytes,
) -> Request:
    """把 Starlette 侧的入参整理成靶场 ``Request``。

    ``path`` 要求已经带上 query string（``/login.php?next=/admin``），因为靶场
    自己会做 urlsplit。
    """
    clean: dict[str, str] = {}
    items = headers.items() if hasattr(headers, "items") else (headers or {}).items()
    for key, value in items:
        lowered = str(key).lower()
        if lowered in HOP_BY_HOP:
            continue
        clean[lowered] = str(value)

    # 靶场只认文本 body。二进制上传走 multipart 时也是文本 part（关卡不处理真文件）
    try:
        body = (body_bytes or b"").decode("utf-8")
    except UnicodeDecodeError:
        body = (body_bytes or b"").decode("utf-8", errors="replace")

    return Request(
        method=(method or "GET").upper(),
        path=path or "/",
        headers=clean,
        body=body,
    )


def response_headers(response: Response) -> dict[str, str]:
    """虚拟响应头 -> 可交给 Starlette 的响应头。"""
    out: dict[str, str] = {}
    for key, value in (response.headers or {}).items():
        if str(key).lower() in _DROP_RESPONSE:
            continue
        out[str(key)] = str(value)
    # 靶场输出是活的页面，别让浏览器/代理缓存住（改关后看不到新内容会以为坏了）
    out.setdefault("cache-control", "no-store")
    return out


def normalize_subpath(subpath: str) -> str:
    """URL 里的子路径 -> 虚拟请求 path。

    ``/lab/sqli-login/index.php`` 里 ``index.php`` 是子路径；直接访问关卡根
    （``/lab/sqli-login``）时给 ``/``，和页面里手填 path 的语义一致。
    """
    raw = (subpath or "").strip()
    if not raw:
        return "/"
    return raw if raw.startswith("/") else "/" + raw


def entry_url(base: str, challenge_id: str, starter: dict[str, Any] | None = None) -> str:
    """按关卡的起始请求拼一个可直接粘贴的完整 URL。"""
    starter = starter or {}
    path = str(starter.get("path") or "/").strip()
    if not path.startswith("/"):
        path = "/" + path
    root = f"{base.rstrip('/')}/lab/{challenge_id}"
    return root if path == "/" else f"{root}{path}"
