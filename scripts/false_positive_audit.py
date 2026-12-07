"""误报率回归靶场。

真实误报几乎都来自「行为复杂但本身没洞」的站点，而不是教科书上的静态页。所以这里
用三个站点做对照：

- **hardened**：安全头齐全、CSP 严格、CORS 白名单、内省关闭、注入无回显。
  期望：除本地 HTTP 环境无法满足的项（无 TLS）外，不应报出 high/critical。
- **messy-safe**：真实世界里常见的那种「脏但安全」。整站回显请求体、业务数据里本来
  就有 ``__proto__`` 字样、登录失败返 200 而不是 401、无效 id 返 404、未登录跳登录页、
  302 相对跳转、TRACE 返 405、目录返 403、内省关闭、库版本是新的。
  期望：**一条漏洞都不该报**。这是误报的主要检验面。
- **known-bad**：故意做坏的对照站。用来证明前两个站的「没报」不是因为检测器哑了。

用法：
    python scripts/false_positive_audit.py                # 全部站点，deep 模式
    python scripts/false_positive_audit.py --depth standard
    python scripts/false_positive_audit.py --site messy-safe --verbose
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urljoin, urlparse

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import httpx  # noqa: E402

from app.plugins import DetectorRegistry, ScanContext  # noqa: E402
from app.plugins.builtin import register_builtin_detectors  # noqa: E402


# --------------------------------------------------------------------------- #
# 共同的站点素材
# --------------------------------------------------------------------------- #

SECURE_HEADERS: list[tuple[str, str]] = [
    ("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"),
    (
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self' 'nonce-vs2026nonce'; "
        "style-src 'self'; img-src 'self' data:; object-src 'none'; "
        "base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    ),
    ("X-Content-Type-Options", "nosniff"),
    ("X-Frame-Options", "DENY"),
    ("Referrer-Policy", "strict-origin-when-cross-origin"),
    ("Permissions-Policy", "geolocation=(), camera=(), microphone=(), payment=()"),
    ("Cross-Origin-Opener-Policy", "same-origin"),
    ("Cross-Origin-Resource-Policy", "same-origin"),
]

HARDENED_HOME = """<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><title>Hardened Demo</title>
<link rel="stylesheet" href="/static/css/app.css" integrity="sha384-AAAABBBBCCCCDDDDEEEEFFFFGGGGHHHHIIIIJJJJKKKKLLLLMMMM" crossorigin="anonymous">
<script src="/static/js/app.js" nonce="vs2026nonce" defer></script>
</head><body><h1>Hardened Demo</h1><p>服务状态正常。</p></body></html>
"""

MESSY_HOME = """<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><title>Messy but Safe</title>
<link rel="stylesheet" href="/static/css/app.css" integrity="sha384-AAAABBBBCCCCDDDDEEEEFFFFGGGGHHHHIIIIJJJJKKKKLLLLMMMM" crossorigin="anonymous">
<script src="/static/js/vendor.js" integrity="sha384-AAAABBBBCCCCDDDDEEEEFFFFGGGGHHHHIIIIJJJJKKKKLLLLMMMM" crossorigin="anonymous"></script>
<script src="/static/js/app.js" nonce="vs2026nonce" defer></script>
</head><body>
<h1>控制台</h1>
<form method="post" action="/login">
  <input type="hidden" name="csrf_token" value="a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4">
  <input name="username" autocomplete="username">
  <input name="password" type="password" autocomplete="current-password">
  <button type="submit">登录</button>
</form>
<p>接口文档见 <a href="/docs">/docs</a>。</p>
</body></html>
"""

# 文档页里出现 "api_key" 这种字眼是极常见的，但没有任何真实凭据
DOCS_PAGE = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>接口文档</title></head><body>
<h1>接入说明</h1>
<pre>
GET /api/items?page=1
Header: Authorization: Bearer &lt;你的令牌&gt;

在配置文件里填 api_key: "&lt;控制台生成的密钥&gt;"
示例: api_key: "YOUR_API_KEY_HERE"
注意: password 字段永远不要写进前端代码。
</pre>
</body></html>
"""

ROBOTS_TXT = "User-agent: *\nDisallow: /admin/\nSitemap: /sitemap.xml\n"

# 新版本库，指纹不应命中「过期组件」
VENDOR_JS = """/*! jQuery v3.7.1 | (c) OpenJS Foundation */
(function(){var a=1;window.jQuery=function(){return a};})();
"""

APP_JS = """(function(){
  var api = "wss://" + location.host + "/socket";
  console.log("app ready", api);
})();
"""


def json_bytes(payload: Any) -> bytes:
    return json.dumps(payload, ensure_ascii=False).encode("utf-8")


# --------------------------------------------------------------------------- #
# 站点处理器
# --------------------------------------------------------------------------- #


class _BaseHandler(BaseHTTPRequestHandler):
    """手工控制响应头，避免默认实现偷偷加上 Server/Date 影响指纹判定。"""

    protocol_version = "HTTP/1.1"
    label = "base"
    secure = False  # 是否附带完整安全头

    def log_message(self, *args: Any) -> None:  # 静音
        pass

    def version_string(self) -> str:
        return "nginx"

    # -- 基础工具 ---------------------------------------------------------- #

    def _send(
        self,
        code: int,
        body: bytes | str = b"",
        ctype: str = "text/html; charset=utf-8",
        extra: list[tuple[str, str]] | None = None,
    ) -> None:
        if isinstance(body, str):
            body = body.encode("utf-8")
        self.send_response_only(code)
        for key, value in extra or []:
            self.send_header(key, value)
        if self.secure:
            for key, value in SECURE_HEADERS:
                self.send_header(key, value)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD" and code not in (204, 304):
            self.wfile.write(body)

    def _json(self, code: int, payload: Any, extra: list[tuple[str, str]] | None = None) -> None:
        self._send(code, json_bytes(payload), "application/json; charset=utf-8", extra)

    def _not_found(self) -> None:
        self._json(404, {"error": "not_found"})

    def _ambiguous_framing(self) -> bool:
        """CL 与 TE 并存就是歧义帧，合规实现必须拒绝。"""
        return (
            self.headers.get("Transfer-Encoding") is not None
            and self.headers.get("Content-Length") is not None
        )

    def _guard_framing(self) -> bool:
        """合规站点：歧义帧直接拒绝并断开连接。返回 True 表示已处理。"""
        if self._ambiguous_framing():
            self.close_connection = True
            self._send(
                400,
                "Bad Request: Content-Length and Transfer-Encoding are mutually exclusive",
                "text/plain; charset=utf-8",
                [("Connection", "close")],
            )
            return True
        return False

    def _read_body(self) -> bytes:
        if self.headers.get("Transfer-Encoding"):
            # 温和丢弃，避免阻塞；真实合规实现会先拒绝
            return b""
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except (TypeError, ValueError):
            return b""
        return self.rfile.read(length) if length > 0 else b""

    def _query(self) -> dict[str, list[str]]:
        return parse_qs(urlparse(self.path).query, keep_blank_values=True)

    def _first(self, name: str) -> str:
        return (self._query().get(name) or [""])[0]

    # -- 方法分发 ---------------------------------------------------------- #

    def do_GET(self) -> None:  # noqa: N802
        if self._guard_framing():
            return
        self.route_get()

    def do_HEAD(self) -> None:  # noqa: N802
        self.route_get()

    def do_POST(self) -> None:  # noqa: N802
        if self._guard_framing():
            return
        self.route_post()

    def do_PUT(self) -> None:  # noqa: N802
        if self._guard_framing():
            return
        self._json(405, {"error": "method_not_allowed"})

    def do_DELETE(self) -> None:  # noqa: N802
        self._json(405, {"error": "method_not_allowed"})

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.route_options()

    def do_TRACE(self) -> None:  # noqa: N802
        self.route_trace()

    def route_get(self) -> None:
        self._not_found()

    def route_post(self) -> None:
        self._read_body()
        self._not_found()

    def route_options(self) -> None:
        self._send(405, "", "text/plain", [("Allow", "GET, HEAD, POST")])

    def route_trace(self) -> None:
        self._send(405, "", "text/plain", [("Allow", "GET, HEAD, POST")])


class HardenedHandler(_BaseHandler):
    """安全头齐全、行为规范的站点。"""

    label = "hardened"
    secure = True

    def route_get(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path in ("/", "/index.html"):
            self._send(
                200,
                HARDENED_HOME,
                extra=[
                    ("Set-Cookie", "sid=h9k2m4p7; Secure; HttpOnly; SameSite=Lax; Path=/"),
                    ("Cache-Control", "no-store"),
                    ("X-Request-ID", "vs-hardened-1"),
                ],
            )
            return

        if path == "/robots.txt":
            self._send(200, ROBOTS_TXT, "text/plain; charset=utf-8")
            return

        if path == "/sitemap.xml":
            self._send(
                200,
                '<?xml version="1.0" encoding="UTF-8"?>'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                "<url><loc>/</loc></url></urlset>",
                "application/xml; charset=utf-8",
            )
            return

        if path == "/.well-known/security.txt":
            self._send(
                200,
                "Contact: mailto:security@example.com\nExpires: 2027-12-31T00:00:00Z\n",
                "text/plain; charset=utf-8",
            )
            return

        if path == "/static/css/app.css":
            self._send(200, "body{margin:0}", "text/css; charset=utf-8")
            return
        if path == "/static/js/app.js":
            self._send(200, APP_JS, "application/javascript; charset=utf-8")
            return

        if path == "/api/items":
            self._json(200, {"items": [{"id": 1, "name": "甲"}, {"id": 2, "name": "乙"}]})
            return
        if re.fullmatch(r"/api/items/\d+", path):
            item_id = int(path.rsplit("/", 1)[1])
            if item_id in (1, 2):
                self._json(200, {"id": item_id, "name": "甲" if item_id == 1 else "乙"})
            else:
                self._json(404, {"error": "item_not_found"})
            return

        if path == "/uploads":
            # 目录禁止列举，返回 403 而不是索引页
            self._send(403, "Forbidden", "text/plain; charset=utf-8")
            return
        if path.startswith("/uploads/"):
            self._not_found()
            return

        if path == "/search":
            # 输入做 HTML 转义后再回显，且不进入任何模板引擎求值
            q = self._first("q")
            from html import escape

            page = (
                "<html><body><h1>搜索结果</h1><p>没有找到与 "
                f"<span id=\"q\">{escape(q)}</span> 相关的内容。</p></body></html>"
            )
            self._send(200, page)
            return

        if path == "/go":
            target = self._first("url") or "/"
            if not target.startswith("/") or target.startswith("//"):
                self._json(400, {"error": "only_local_path_allowed"})
                return
            self._send(302, "", "text/plain", [("Location", target)])
            return

        if path == "/product":
            # 参数化查询：非法 id 直接查不到
            raw = self._first("id")
            if not raw.isdigit():
                self._json(404, {"error": "product_not_found"})
                return
            self._json(200, {"id": int(raw), "name": "示例商品"})
            return

        if path == "/login":
            self._send(
                200,
                HARDENED_HOME,
                extra=[("Set-Cookie", "sid=h9k2m4p7; Secure; HttpOnly; SameSite=Lax; Path=/")],
            )
            return

        self._not_found()

    def route_post(self) -> None:
        path = urlparse(self.path).path
        body = self._read_body()

        if path == "/login":
            self._json(401, {"error": "invalid_credentials"})
            return
        if path == "/graphql":
            self._handle_graphql(body, introspection=False)
            return
        if path == "/api/echo":
            # 合法的回显接口：把请求体原样返回，用于调试
            try:
                self._json(200, json.loads(body or b"{}"))
            except ValueError:
                self._json(400, {"error": "invalid_json"})
            return
        if path == "/api/query":
            # 只认严格结构的查询请求，任何 $ / __ 开头或非白名单字段一律 400
            try:
                payload = json.loads(body or b"{}")
            except ValueError:
                self._json(400, {"error": "invalid_json"})
                return
            if not isinstance(payload, dict):
                self._json(400, {"error": "invalid_payload"})
                return
            bad = [
                k
                for k in payload
                if not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_]{0,31}", str(k))
                or str(k).lower() in {"__proto__", "constructor", "prototype"}
            ]
            if bad:
                self._json(400, {"error": "illegal_field", "fields": bad})
                return
            self._json(200, {"accepted": sorted(payload)})
            return

        self._not_found()

    def route_options(self) -> None:
        origin = self.headers.get("Origin") or ""
        allow = "https://app.example.com"
        extra = [
            ("Allow", "GET, HEAD, POST, OPTIONS"),
            ("Vary", "Origin"),
        ]
        if origin == allow:
            extra += [
                ("Access-Control-Allow-Origin", allow),
                ("Access-Control-Allow-Methods", "GET, POST, OPTIONS"),
                ("Access-Control-Allow-Headers", "Content-Type, Authorization"),
                ("Access-Control-Max-Age", "600"),
            ]
        self._send(204, "", "text/plain", extra)

    def route_trace(self) -> None:
        self._send(405, "", "text/plain", [("Allow", "GET, HEAD, POST, OPTIONS")])

    # -- GraphQL ----------------------------------------------------------- #

    def _handle_graphql(self, body: bytes, introspection: bool) -> None:
        raw = (body or b"").decode("utf-8", "replace")
        if not raw.strip():
            self._json(400, {"errors": [{"message": "empty body"}]})
            return
        try:
            json.loads(raw)
        except ValueError:
            self._json(400, {"errors": [{"message": "invalid json"}]})
            return
        # 批量查询的 body 是 JSON 数组，不能假设它是 dict，直接在原文里找内省字段
        if "__schema" in raw or "IntrospectionQuery" in raw:
            if not introspection:
                self._json(
                    200,
                    {"errors": [{"message": "GraphQL introspection is disabled"}]},
                )
                return
            self._json(
                200,
                {
                    "data": {
                        "__schema": {
                            "queryType": {"name": "Query"},
                            "mutationType": None,
                            "types": [{"name": "Query"}, {"name": "User"}],
                        }
                    }
                },
            )
            return
        if "__typename" in raw:
            self._json(200, {"data": {"__typename": "Query"}})
            return
        self._json(200, {"data": {"ok": True}})


class MessySafeHandler(_BaseHandler):
    """脏但安全：行为复杂、容易触发粗糙扫描器误报，但确实没有漏洞。"""

    label = "messy-safe"
    secure = True

    def _not_found(self) -> None:
        """模拟前端路由的兜底行为：未知路径也 200 吐 app shell。

        这是真实世界里最常见的误报来源——``/.env``、``/wp-config.php`` 都会返回
        200 + 首页 HTML，而首页里本来就有 ``type="password"`` 输入框。粗糙的扫描器
        于是报「敏感配置暴露」。安全站必须做到不报。
        """
        path = urlparse(self.path).path
        if self.command in ("GET", "HEAD") and not path.startswith("/api/"):
            self._send(200, MESSY_HOME)
            return
        self._json(404, {"error": "not_found"})

    def route_get(self) -> None:
        path = urlparse(self.path).path

        if path in ("/", "/index.html"):
            self._send(
                200,
                MESSY_HOME,
                extra=[
                    ("Set-Cookie", "sid=m3n5q8r1; HttpOnly; SameSite=Lax; Path=/"),
                    ("Cache-Control", "no-store"),
                ],
            )
            return

        if path == "/docs":
            self._send(200, DOCS_PAGE)
            return

        if path == "/robots.txt":
            self._send(200, ROBOTS_TXT, "text/plain; charset=utf-8")
            return
        if path == "/sitemap.xml":
            self._send(
                200,
                '<?xml version="1.0" encoding="UTF-8"?>'
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                "<url><loc>/</loc></url></urlset>",
                "application/xml; charset=utf-8",
            )
            return
        if path == "/.well-known/security.txt":
            self._send(
                200,
                "Contact: mailto:security@example.com\nExpires: 2027-12-31T00:00:00Z\n",
                "text/plain; charset=utf-8",
            )
            return

        if path == "/static/css/app.css":
            self._send(200, "body{margin:0}", "text/css; charset=utf-8")
            return
        if path == "/static/js/app.js":
            self._send(200, APP_JS, "application/javascript; charset=utf-8")
            return
        if path == "/static/js/vendor.js":
            self._send(200, VENDOR_JS, "application/javascript; charset=utf-8")
            return
        if path in ("/static", "/static/", "/static/js", "/static/js/"):
            # 目录禁止列举
            self._send(403, "Forbidden", "text/plain; charset=utf-8")
            return

        if path == "/api/items":
            self._json(
                200,
                {
                    "items": [
                        # 业务里本来就有以 __proto__ 为键的数据字典条目，这是合法数据
                        {"id": 1, "key": "__proto__", "value": "历史遗留字段名"},
                        {"id": 2, "key": "constructor", "value": "同名字段"},
                    ],
                    "total": 2,
                },
            )
            return
        if re.fullmatch(r"/api/items/\d+", path):
            item_id = int(path.rsplit("/", 1)[1])
            if item_id in (1, 2):
                self._json(200, {"id": item_id, "key": "__proto__" if item_id == 1 else "constructor"})
            else:
                # 正确做法：不存在就 404，不是 200 空对象
                self._json(404, {"error": "item_not_found"})
            return

        if path == "/api/list":
            page = self._first("page")
            # 页码越界返回空数组 + 200，是分页 API 的常规行为
            if not page.isdigit() or int(page) > 1000:
                self._json(200, {"items": [], "total": 0})
                return
            self._json(200, {"items": [{"id": 1}], "total": 1})
            return

        if path == "/search":
            from html import escape

            q = self._first("q")
            page = (
                "<html><body><h1>搜索</h1>"
                f"<p>关键词：<span>{escape(q)}</span></p>"
                "<p>未找到结果。</p></body></html>"
            )
            self._send(200, page)
            return

        if path == "/redirect":
            target = self._first("next") or "/"
            if not target.startswith("/") or target.startswith("//"):
                self._json(400, {"error": "bad_target"})
                return
            self._send(302, "", "text/plain", [("Location", target)])
            return

        if path == "/product":
            raw = self._first("id")
            if not raw.isdigit():
                self._json(404, {"error": "product_not_found"})
                return
            self._json(200, {"id": int(raw), "name": "示例商品"})
            return

        if path == "/admin":
            # 未登录 → 跳登录页（标准做法，不是越权）
            self._send(302, "", "text/plain", [("Location", "/login")])
            return

        if path == "/login":
            self._send(200, MESSY_HOME)
            return

        self._not_found()

    def route_post(self) -> None:
        path = urlparse(self.path).path
        body = self._read_body()

        if path == "/login":
            # SPA 常见做法：认证失败也返 200，用业务码表示
            self._json(200, {"ok": False, "code": "INVALID_CREDENTIALS"})
            return
        if path == "/graphql":
            self._handle_graphql(body, introspection=False)
            return
        if path == "/api/echo":
            try:
                self._json(200, json.loads(body or b"{}"))
            except ValueError:
                self._json(400, {"error": "invalid_json"})
            return
        if path == "/api/query":
            try:
                payload = json.loads(body or b"{}")
            except ValueError:
                self._json(400, {"error": "invalid_json"})
                return
            if not isinstance(payload, dict):
                self._json(400, {"error": "invalid_payload"})
                return
            bad = [
                k
                for k in payload
                if str(k).lower() in {"__proto__", "constructor", "prototype"}
                or not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_]{0,31}", str(k))
            ]
            if bad:
                self._json(400, {"error": "illegal_field", "fields": bad})
                return
            self._json(200, {"accepted": sorted(payload)})
            return

        self._not_found()

    def route_options(self) -> None:
        origin = self.headers.get("Origin") or ""
        allow = "https://app.example.com"
        extra = [("Allow", "GET, HEAD, POST, OPTIONS"), ("Vary", "Origin")]
        if origin == allow:
            extra += [
                ("Access-Control-Allow-Origin", allow),
                ("Access-Control-Allow-Methods", "GET, POST, OPTIONS"),
                ("Access-Control-Allow-Headers", "Content-Type, Authorization"),
            ]
        self._send(204, "", "text/plain", extra)

    def route_trace(self) -> None:
        self._send(405, "", "text/plain", [("Allow", "GET, HEAD, POST, OPTIONS")])

    def _handle_graphql(self, body: bytes, introspection: bool) -> None:
        raw = (body or b"").decode("utf-8", "replace")
        if not raw.strip():
            self._json(400, {"errors": [{"message": "empty body"}]})
            return
        try:
            json.loads(raw)
        except ValueError:
            self._json(400, {"errors": [{"message": "invalid json"}]})
            return
        if "__schema" in raw or "IntrospectionQuery" in raw:
            self._json(200, {"errors": [{"message": "GraphQL introspection is disabled"}]})
            return
        if "__typename" in raw:
            self._json(200, {"data": {"__typename": "Query"}})
            return
        self._json(200, {"data": {"ok": True}})


class KnownBadHandler(_BaseHandler):
    """故意做坏的对照站：什么都没配好，用来证明检测器不是哑的。"""

    label = "known-bad"
    secure = False

    def _send(
        self,
        code: int,
        body: bytes | str = b"",
        ctype: str = "text/html; charset=utf-8",
        extra: list[tuple[str, str]] | None = None,
    ) -> None:
        # 反射型 CORS：把调用方 Origin 原样写回，并允许携带凭证
        origin = self.headers.get("Origin")
        if origin:
            extra = list(extra or []) + [
                ("Access-Control-Allow-Origin", origin),
                ("Access-Control-Allow-Credentials", "true"),
            ]
        super()._send(code, body, ctype, extra)

    def route_get(self) -> None:
        path = urlparse(self.path).path

        if path in ("/", "/index.html"):
            self._send(
                200,
                "<html><head>"
                '<script src="/static/js/vendor.js"></script>'
                "</head><body>"
                "<!-- TODO 上线前删掉：测试库 10.12.7.8 db_admin 口令同 wiki -->"
                "<h1>Bad Demo</h1><form method='post' action='/login'>"
                "<input name='username'><input name='password' type='password'>"
                "<button>登录</button></form></body></html>",
                extra=[
                    ("Server", "nginx/1.14.2"),
                    ("X-Powered-By", "Express/4.18.2"),
                    ("Set-Cookie", "sid=bad123"),
                ],
            )
            return

        if path == "/static/js/vendor.js":
            # 明显过期且已知有漏洞的库
            self._send(
                200,
                "/*! jQuery v1.8.3 jquery.com | (c) 2012 jQuery Foundation */\n"
                "!function(e,t){}();",
                "application/javascript; charset=utf-8",
            )
            return

        if path in ("/static/", "/static/js/", "/uploads/"):
            # 目录列举
            self._send(
                200,
                "<html><body><h1>Index of /uploads/</h1><pre>"
                "<a href='../'>../</a>\n<a href='dump.sql'>dump.sql</a>\n"
                "<a href='config.bak'>config.bak</a></pre></body></html>",
            )
            return

        if path == "/search":
            q = self._first("q")
            # 原样反射，不转义
            self._send(200, f"<html><body><h1>搜索</h1><p>关键词：{q}</p></body></html>")
            return

        if path == "/debug":
            # 未关闭 debug：直接把 Python 堆栈吐给访客
            self._send(
                200,
                "<html><body><h1>500</h1><pre>Traceback (most recent call last):\n"
                '  File "/opt/app/views/order.py", line 88, in checkout\n'
                "    total = price * qty\n"
                "TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'\n"
                "</pre></body></html>",
                "text/html; charset=utf-8",
            )
            return

        if path == "/.env":
            # 点开头的配置文件被 Web 服务直接下发
            self._send(
                200,
                "APP_ENV=production\nDB_HOST=10.12.7.8\nDB_PASSWORD=Adm1n@2024\n"
                "AWS_SECRET_ACCESS_KEY=AKIAIOSFODNN7EXAMPLE\n",
                "text/plain; charset=utf-8",
            )
            return

        if path == "/redirect":
            target = self._first("url") or "https://example.com/"
            self._send(302, "", "text/plain", [("Location", target)])
            return

        if path == "/product":
            self._send(200, json_bytes({"id": self._first("id"), "name": "商品"}), "application/json")
            return

        if path == "/login":
            # 无 CSRF token、无 XFO 的登录页：用于验证 clickjacking / auth_weakness 能检出
            self._send(
                200,
                "<html><body><h1>登录</h1><form method='post' action='/login'>"
                "<input name='username'><input name='password' type='password'>"
                "<button>登录</button></form></body></html>",
            )
            return

        if path in ("/api/user", "/api/admin"):
            # 无鉴权即可列出用户
            self._json(200, [{"id": 1, "username": "alice", "email": "alice@example.com"}])
            return

        if path in ("/api/user/1", "/api/user/2", "/api/user/3"):
            # 无鉴权即可读取任意用户
            self._json(
                200,
                {"id": int(path.rsplit("/", 1)[1]), "username": "alice", "email": "alice@example.com"},
            )
            return

        if path == "/ws" or path.startswith("/socket"):
            self._accept_websocket()
            return

        if path == "/graphql":
            self._json(200, {"data": {"ok": True}})
            return

        self._not_found()

    def route_post(self) -> None:
        path = urlparse(self.path).path
        body = self._read_body()

        if path == "/login":
            # 用户名密码固定弱口令即可登录
            self._json(200, {"ok": True, "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abc"})
            return
        if path == "/graphql":
            raw_req = (body or b"").decode("utf-8", "replace")
            try:
                json.loads(raw_req or "{}")
            except ValueError:
                self._json(400, {"errors": [{"message": "invalid json"}]})
                return
            if "__schema" in raw_req or "IntrospectionQuery" in raw_req:
                self._json(
                    200,
                    {
                        "data": {
                            "__schema": {
                                "queryType": {"name": "Query"},
                                "mutationType": {"name": "Mutation"},
                                "types": [{"name": "Query"}, {"name": "User"}, {"name": "Mutation"}],
                            }
                        }
                    },
                )
                return
            if "__typename" in raw_req:
                self._json(200, {"data": {"__typename": "Query"}})
                return
            self._json(200, {"data": {"ok": True}})
            return
        if path == "/api/echo":
            try:
                payload = json.loads(body or b"{}")
            except ValueError:
                self._json(400, {"error": "invalid_json"})
                return
            # 只把 __proto__ / constructor.prototype 里的内容合并进响应
            merged: dict[str, Any] = {}
            for key in ("__proto__", "constructor"):
                value = payload.get(key) if isinstance(payload, dict) else None
                if isinstance(value, dict):
                    merged.update(value)
                    if isinstance(value.get("prototype"), dict):
                        merged.update(value["prototype"])
            self._json(200, merged or {"ok": True})
            return
        if path == "/search":
            from urllib.parse import parse_qs as _pq

            form = _pq(body.decode("utf-8", "replace"))
            q = (form.get("q") or [""])[0]
            self._send(200, f"<html><body>关键词：{q}</body></html>")
            return

        self._not_found()

    def route_options(self) -> None:
        # 无条件回显任意 Origin，且允许携带凭据
        origin = self.headers.get("Origin") or "*"
        self._send(
            204,
            "",
            "text/plain",
            [
                ("Access-Control-Allow-Origin", origin),
                ("Access-Control-Allow-Credentials", "true"),
                ("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"),
            ],
        )

    def route_trace(self) -> None:
        # TRACE 直接回显请求，经典的 Cross-Site Tracing 面
        self._send(200, "TRACE / HTTP/1.1\r\nHost: demo\r\n", "message/http")

    def _accept_websocket(self) -> None:
        """对任意 Origin 都接受握手，等于没有 Origin 校验。"""
        self.send_response_only(101)
        self.send_header("Upgrade", "websocket")
        self.send_header("Connection", "Upgrade")
        self.send_header("Sec-WebSocket-Accept", "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=")
        self.end_headers()
        self.close_connection = True


SITES: dict[str, type[_BaseHandler]] = {
    "hardened": HardenedHandler,
    "messy-safe": MessySafeHandler,
    "known-bad": KnownBadHandler,
}

# 每个站点要扫的入口。只扫首页的话，参数型检测器（XSS / SQLi / 开放重定向 / SSRF /
# 越权）根本没有可注入的参数，测出来全是「没报」，无法区分「没洞」和「没测到」。
ENTRYPOINTS: dict[str, list[str]] = {
    "hardened": [
        "/",
        "/search?q=test",
        "/go?url=/dashboard",
        "/product?id=1",
        "/api/items/1",
        "/login",
        "/graphql",
    ],
    "messy-safe": [
        "/",
        "/search?q=test",
        "/redirect?next=/home",
        "/product?id=1",
        "/api/items",
        "/api/items/1",
        "/api/list?page=1",
        "/api/list?page=999999",
        "/docs",
        "/login",
        "/admin",
        "/static/",
    ],
    "known-bad": [
        "/",
        "/search?q=test",
        "/redirect?url=/x",
        "/product?id=1",
        "/api/user/1",
        "/api/user",
        "/static/",
        "/static/js/vendor.js",
        "/graphql",
        "/login",
        "/api/echo",
        "/debug",
    ],
}

# 各站点的预期。只列「必须报出来」的检测器名；不在列表里的都不该报。
# hardened / messy-safe 的预期为空集：它们没有漏洞。
EXPECTED: dict[str, set[str]] = {
    "hardened": set(),
    "messy-safe": set(),
    "known-bad": {
        "header_security",  # 四个安全头全缺
        "enhanced_header_security",  # Referrer-Policy / Permissions-Policy 也缺
        "clickjacking",  # 无 X-Frame-Options
        "cookie_security",  # sid 无 HttpOnly/SameSite
        "csrf",  # 登录表单无 CSRF token
        "reflected_xss",  # /search 原样反射
        "open_redirect",  # /redirect 任意跳
        "graphql_security",  # 内省开启
        "directory_listing",  # /static/ 列举
        "trace_method",  # TRACE 200
        "outdated_component",  # jQuery 1.8.3
        "cors_security",  # ACAO 反射任意 Origin + credentials
        "broken_access_control",  # /api/user/N 无鉴权
        "protected_route_exposure",  # /api/admin 匿名可访问
        "api_auth_missing",  # /api/user 匿名返回敏感 JSON
        "auth_weakness",  # 登录表单无 CSRF token
        "login_surface",  # 同上（两个检测器各自探测）
        "websocket_security",  # 任意 Origin 101
        "server_exposure",  # 带版本号的 Server / X-Powered-By
        "prototype_pollution",  # __proto__ 内容被合并
        "info_leak",  # 首页 HTML 注释里有内网 IP / 待删口令提示 + /debug 吐堆栈
        "sensitive_config_exposure",  # /.env 可匿名下载（SensitivePathDetectorPlugin 已下线，只剩这一条）
        "passive_exposure",  # /debug 页面里的调试信息属于被动暴露
        "sensitive_endpoint",  # /debug 端点公开
    },
}

# 本地 HTTP 环境下无法满足、属于「环境限制」而非站点缺陷的检测器
ENV_LIMITED = {"ssl_info"}

# 这些结论与具体端点无关（缺 HTTPS、缺安全头、Cookie 属性、CORS 策略）。
# 统计时按站点去重，否则同一问题会随入口数量翻倍出现，淹没真正的问题。
SITE_WIDE_DETECTORS = {
    "ssl_info",
    "header_security",
    "enhanced_header_security",
    "csp_policy_weakness",
    "cookie_security",
    "cors_security",
    "server_exposure",
    "discovery_surface",
    "well_known_exposure",
    "trace_method",
    "sri_integrity",
    "frontend_supply_chain",
    # 登录页在站点上只有一个，这几个检测器探的是同一个页面。
    # 它们各自都会重新探测一遍，不按站点去重的话，同一条结论会随入口数量翻倍。
    "auth_weakness",
    "bruteforce_protection",
    "login_surface",
    "clickjacking",
    "protected_route_exposure",
    "api_auth_missing",
    # 结论与入口无关：探的是固定的受保护路径列表 / 页面上引用的前端依赖
    "broken_access_control",
    "outdated_component",
    # 同理：探的是根目录下固定的配置文件清单
    "sensitive_config_exposure",
    "sensitive_endpoint",
    "backup_exposure",
}


# --------------------------------------------------------------------------- #
# 运行
# --------------------------------------------------------------------------- #


def serve(handler: type[_BaseHandler]) -> tuple[ThreadingHTTPServer, int]:
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, server.server_address[1]


def fetch_headers(url: str) -> dict[str, str]:
    with httpx.Client(timeout=8.0, follow_redirects=False) as client:
        resp = client.get(url)
    return {k: v for k, v in resp.headers.items()}


async def audit_site(label: str, base_url: str, depth: str) -> list[dict[str, Any]]:
    """对站点的每个入口各跑一轮全部检测器，按 finding 去重后返回。"""
    rows: list[dict[str, Any]] = []
    seen: set[tuple[Any, ...]] = set()
    started = time.time()
    entries = ENTRYPOINTS.get(label, ["/"])

    for rel in entries:
        url = urljoin(base_url, rel)
        try:
            headers = fetch_headers(url)
        except Exception as exc:  # 入口本身不可达就跳过
            print(f"    跳过 {rel}: {exc}")
            continue
        context = ScanContext(
            url=url,
            headers=headers,
            is_https=False,
            ssl_info={},
            waf_list=[],
            depth=depth,
        )
        results = await DetectorRegistry.run_all(context)
        for detector, findings in results.items():
            for finding in findings:
                if detector in SITE_WIDE_DETECTORS:
                    # 站点级结论：与入口无关，整个站点只保留一条
                    key = (
                        detector,
                        finding.type,
                        finding.location.parameter,
                        finding.title,
                    )
                else:
                    key = (
                        detector,
                        finding.type,
                        finding.url or url,
                        finding.location.parameter,
                        finding.title,
                    )
                if key in seen:
                    continue
                seen.add(key)
                rows.append(
                    {
                        "site": label,
                        "entry": rel,
                        "detector": detector,
                        "severity": finding.severity,
                        "confidence": finding.confidence,
                        "type": finding.type,
                        "title": finding.title,
                        "url": finding.url or url,
                        "parameter": finding.location.parameter,
                        "detail": (finding.description or "")[:220],
                    }
                )

    rows.sort(key=lambda r: (SEVERITY_ORDER.get(r["severity"], 9), r["detector"]))
    elapsed = time.time() - started
    print(f"  {label}: {len(entries)} 个入口，{len(rows)} 条 finding，耗时 {elapsed:.1f}s")
    return rows


SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}


def classifier(row: dict[str, Any]) -> str:
    if row["detector"] in EXPECTED.get(row["site"], set()):
        return "hit"
    if row["detector"] in ENV_LIMITED:
        return "env"
    # info 级是加固提示，不是漏洞结论。把「未能证实」的观察当成漏洞报出去，
    # 正是扫描器毁掉信任的主要原因，所以单独归一类。
    if row.get("severity") == "info":
        return "advisory"
    return "false-positive"


async def main_async(args: argparse.Namespace) -> int:
    register_builtin_detectors()
    print(f"检测器总数: {len(DetectorRegistry.list())} | 深度: {args.depth}\n")

    targets = [args.site] if args.site else list(SITES)
    all_rows: list[dict[str, Any]] = []
    servers: list[ThreadingHTTPServer] = []

    try:
        for label in targets:
            handler = SITES[label]
            server, port = serve(handler)
            servers.append(server)
            url = f"http://127.0.0.1:{port}/"
            print(f"[{label}] {url}")
            rows = await audit_site(label, url, args.depth)
            all_rows.extend(rows)
    finally:
        for server in servers:
            server.shutdown()
            server.server_close()

    print("\n" + "=" * 78)
    print("结果分类")
    print("=" * 78)

    buckets: dict[str, list[dict[str, Any]]] = {
        "hit": [],
        "false-positive": [],
        "env": [],
        "advisory": [],
    }
    for row in all_rows:
        buckets[classifier(row)].append(row)

    if buckets["false-positive"]:
        print(f"\n✗ 误报 {len(buckets['false-positive'])} 条：")
        for row in buckets["false-positive"]:
            print(
                f"  [{row['site']}{row['entry']}] {row['detector']} | {row['severity']} | "
                f"{row['title']} | {row['parameter'] or row['url']}"
            )
            if args.verbose:
                print(f"        {row['detail']}")
    else:
        print("\n✓ 无误报")

    if buckets["advisory"]:
        print(f"\n· 加固提示（info 级，不计入漏洞）{len(buckets['advisory'])} 条：")
        for row in buckets["advisory"]:
            print(f"  [{row['site']}{row['entry']}] {row['detector']} | {row['title']}")

    env_rows = buckets["env"]
    if env_rows:
        print(f"\n~ 环境限制（本地 HTTP，无 TLS）{len(env_rows)} 条：")
        for row in env_rows:
            print(f"  [{row['site']}{row['entry']}] {row['detector']} | {row['severity']} | {row['title']}")

    print("\n各站点命中（预期内的真实漏洞）：")
    for label in targets:
        hits = [r for r in buckets["hit"] if r["site"] == label]
        expected = EXPECTED.get(label, set())
        reported = {r["detector"] for r in hits}
        print(f"  [{label}] 报出 {len(reported)}/{len(expected)} 个预期检测器")
        if args.verbose:
            for row in hits:
                print(f"      ✓ {row['detector']} | {row['severity']} | {row['title']} | {row['entry']}")
        missed = expected - reported
        if missed:
            print(f"      漏报: {sorted(missed)}")

    if args.json:
        out = Path(args.json)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(
            json.dumps(
                {"depth": args.depth, "rows": all_rows, "summary": {k: len(v) for k, v in buckets.items()}},
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"\n明细已写入 {out}")

    fp_count = len(buckets["false-positive"])
    print(f"\n总计：误报 {fp_count} 条，环境性 {len(env_rows)} 条，预期命中 {len(buckets['hit'])} 条")
    return 1 if fp_count else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="误报率回归靶场")
    parser.add_argument("--site", choices=list(SITES), help="只跑某个站点")
    parser.add_argument("--depth", default="deep", choices=["quick", "standard", "deep"])
    parser.add_argument("--json", default=".audit/fp_report.json", help="明细输出路径")
    parser.add_argument("--verbose", action="store_true")
    args = parser.parse_args()

    import asyncio

    return asyncio.run(main_async(args))


if __name__ == "__main__":
    raise SystemExit(main())
