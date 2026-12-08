"""靶场用的请求/响应模型与解析工具。

刻意不引 Starlette 的 Request——靶场分发的是"玩家构造的请求"，需要能自由伪造
method / path / header / body，用真实框架的对象反而拧巴。
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from urllib.parse import parse_qsl, unquote, urlsplit


@dataclass
class Request:
    method: str = "GET"
    path: str = "/"
    headers: dict[str, str] = field(default_factory=dict)
    body: str = ""

    # 派生字段，__post_init__ 里填好
    raw_path: str = ""
    query: dict[str, str] = field(default_factory=dict)
    form: dict[str, str] = field(default_factory=dict)
    files: dict[str, str] = field(default_factory=dict)
    # 每个上传 part 的 filename / content-type——上传关要判这两项，缺一不可
    file_meta: dict[str, dict[str, str]] = field(default_factory=dict)
    cookies: dict[str, str] = field(default_factory=dict)

    def __post_init__(self) -> None:
        self.headers = {str(k).lower(): str(v) for k, v in (self.headers or {}).items()}
        raw = str(self.path or "/")
        if not raw.startswith("/"):
            raw = "/" + raw
        parts = urlsplit(raw)
        self.raw_path = raw
        self.path = parts.path or "/"
        self.query = dict(parse_qsl(parts.query, keep_blank_values=True))

        cookie = self.headers.get("cookie", "")
        if cookie:
            for piece in cookie.split(";"):
                if "=" in piece:
                    k, _, v = piece.partition("=")
                    self.cookies[k.strip()] = v.strip()

        ctype = self.headers.get("content-type", "").lower()
        if self.body:
            if "application/x-www-form-urlencoded" in ctype:
                self.form = dict(parse_qsl(self.body, keep_blank_values=True))
            elif "multipart/form-data" in ctype:
                self.files, self.form, self.file_meta = parse_multipart(
                    self.body, self.headers.get("content-type", "")
                )

    # 便捷取值：query 优先，其次 form
    def get(self, key: str, default: str = "") -> str:
        if key in self.query:
            return self.query[key]
        return self.form.get(key, default)


@dataclass
class Response:
    status: int = 200
    headers: dict[str, str] = field(default_factory=dict)
    body: str = ""

    def to_dict(self) -> dict:
        return {
            "status": self.status,
            "headers": dict(self.headers),
            "body": self.body,
            "length": len(self.body),
        }


def parse_multipart(
    body: str, content_type: str
) -> tuple[dict[str, str], dict[str, str], dict[str, dict[str, str]]]:
    """拆 multipart/form-data。

    只支持文本字段（含伪造 filename 的文本 part）——靶场的上传关就是要玩家
    伪造 filename 与 Content-Type，用文本模拟足够，也不会有二进制落盘。
    返回 ``(文件内容, 普通字段, 文件元信息)``。
    """
    match = re.search(r"boundary=([^;]+)", content_type)
    if not match:
        return {}, {}, {}
    boundary = match.group(1).strip().strip('"')
    files: dict[str, str] = {}
    fields: dict[str, str] = {}
    meta: dict[str, dict[str, str]] = {}
    for chunk in body.split("--" + boundary):
        chunk = chunk.strip()
        if not chunk or chunk == "--":
            continue
        head, _, payload = chunk.partition("\r\n\r\n")
        if not _:
            continue
        payload = payload.rstrip("\r\n").rstrip("-").rstrip("\r\n")
        name_m = re.search(r'name="([^"]*)"', head)
        if not name_m:
            continue
        name = name_m.group(1)
        fname_m = re.search(r'filename="([^"]*)"', head)
        if fname_m:
            files[name] = payload
            ctype_m = re.search(r"content-type:\s*([^\r\n]+)", head, re.I)
            meta[name] = {
                "filename": fname_m.group(1),
                "content_type": (ctype_m.group(1).strip() if ctype_m else ""),
            }
        else:
            fields[name] = payload
    return files, fields, meta


def parse_bearer(headers: dict[str, str]) -> str:
    auth = headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        return auth[7:].strip()
    return ""


def matches_flag(text: str, flag: str) -> bool:
    return flag in (text or "")


def escape_html(text: str) -> str:
    return (
        str(text)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def page(title: str, body: str) -> str:
    """靶场统一的 HTML 外壳，让响应看起来像个真站点。"""
    return (
        "<!DOCTYPE html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\">"
        f"<title>{escape_html(title)}</title></head>"
        f"<body>{body}</body></html>"
    )


def form_value(body: str, key: str) -> str:
    return dict(parse_qsl(body, keep_blank_values=True)).get(key, "")


def unquote_safe(text: str) -> str:
    try:
        return unquote(text)
    except Exception:
        return text
