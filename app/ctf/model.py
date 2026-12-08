"""关卡数据模型与 handler 共用的小工具。

单独拆出来是为了让 handler 与关卡定义互相解耦：handler 只依赖本模块，
关卡表只依赖 handler 名字。
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from app.ctf.http import Request, Response, escape_html, page
from app.ctf.site import Site
from app.ctf.sandbox import TemplateEngine, ToyShell, VirtualFS, XxeProcessor

HANDLER = Callable[[Request, "Lab"], Response]


@dataclass
class Lab:
    """一次打靶的运行时上下文：虚拟盘 + 该关的 flag。"""

    flag: str
    vfs: VirtualFS
    extra: dict[str, Any] = field(default_factory=dict)

    @property
    def shell(self) -> ToyShell:
        return ToyShell(self.vfs)

    @property
    def tpl(self) -> TemplateEngine:
        return TemplateEngine()

    @property
    def xxe(self) -> XxeProcessor:
        return XxeProcessor(self.vfs)


@dataclass(frozen=True)
class Challenge:
    id: str
    title: str
    category: str
    difficulty: str
    brief: str
    objective: str
    lesson: str
    hints: tuple[str, ...]
    starter: dict[str, Any]
    files: dict[str, str]
    handler: HANDLER
    # 站点外观：根路径渲染首页、接口 GET 时渲染表单。不填就退回纯 handler 行为
    site: Site | None = None

    @property
    def flag(self) -> str:
        return f"FLAG{{{self.id.replace('-', '_')}_2026}}"

    def public(self) -> dict[str, Any]:
        """给前端看的信息：不含 flag、不含 handler、不含答案路径。"""
        return {
            "id": self.id,
            "title": self.title,
            "category": self.category,
            "difficulty": self.difficulty,
            "brief": self.brief,
            "objective": self.objective,
            "hint_count": len(self.hints),
            "starter": self.starter,
            "flag_prefix": "FLAG{",
            # 前端「浏览到这一页」按钮直接用；含表单的接口也一并给出
            "entry_path": "/",
            "endpoints": self._endpoints(),
        }

    def _endpoints(self) -> list[dict[str, str]]:
        """该关可访问的路径清单（扫描器与前端都用得上）。"""
        if self.site is None:
            return [{"path": "/", "method": "GET", "label": self.title}]
        seen: dict[str, dict[str, str]] = {}
        for href, text in self.site.links:
            seen.setdefault(href, {"path": href, "method": "GET", "label": text})
        for form in self.site.forms:
            seen.setdefault(
                form.action,
                {
                    "path": form.action,
                    "method": form.method.upper(),
                    "label": form.title or form.action,
                },
            )
        return list(seen.values())


# ---------------------------------------------------------------- 响应构造


def html(status: int, title: str, body: str, **extra_headers: str) -> Response:
    headers = {"content-type": "text/html; charset=utf-8", **extra_headers}
    return Response(status, headers, page(title, body))


def as_json(status: int, payload: dict[str, Any]) -> Response:
    return Response(
        status,
        {"content-type": "application/json; charset=utf-8"},
        json.dumps(payload, ensure_ascii=False, indent=2),
    )


def not_found(path: str = "") -> Response:
    return html(404, "404 Not Found", f"<h1>404</h1><p>路径不存在：{escape_html(path)}</p>")


def bad_request(msg: str) -> Response:
    return html(400, "参数缺失", f"<h1>400 Bad Request</h1><p>{escape_html(msg)}</p>")


# ---------------------------------------------------------------- JWT 工具


def b64u(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def b64u_decode(text: str) -> bytes:
    pad = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + pad)


def hs256(payload: dict[str, Any], secret: str) -> str:
    header = b64u(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    body = b64u(json.dumps(payload, separators=(",", ":")).encode())
    sig = b64u(hmac.new(secret.encode(), f"{header}.{body}".encode(), hashlib.sha256).digest())
    return f"{header}.{body}.{sig}"


# 起始请求里给玩家的低权限 token，让他能看清三段结构
GUEST_JWT = hs256({"user": "guest", "role": "guest"}, "lab-hmac-secret")
