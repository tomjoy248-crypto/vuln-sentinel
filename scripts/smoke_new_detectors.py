"""本地真实服务端到端冒烟：验证四个新检测器在真实 socket 上能命中。

不依赖任何外网目标，全部打 127.0.0.1 上临时起的 HTTP 服务。
"""

from __future__ import annotations

import asyncio
import base64
import hashlib
import hmac
import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, ".")

from app.plugins import ScanContext
from app.plugins.detectors.auth_token import JWTSecurityDetector
from app.plugins.detectors.modern_web import (
    GraphQLSecurityDetector,
    HostHeaderInjectionDetector,
    NoSQLInjectionDetector,
)


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _jwt(secret: str, claims: dict[str, Any]) -> str:
    head = {"alg": "HS256", "typ": "JWT"}
    si = f"{_b64(json.dumps(head).encode())}.{_b64(json.dumps(claims).encode())}"
    sig = hmac.new(secret.encode(), si.encode(), hashlib.sha256).digest()
    return f"{si}.{_b64(sig)}"


TOKEN = _jwt("changeme", {"sub": "1", "user": "admin", "exp": 4102444800})


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):  # 静音
        pass

    def _send(self, status: int, body: str = "", headers: dict[str, str] | None = None):
        raw = body.encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        for key, value in (headers or {}).items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        parsed = urlparse(self.path)
        # 1) Host 头注入：把请求头里的域名拼进 Location
        for name in ("Host", "X-Forwarded-Host"):
            value = self.headers.get(name, "")
            if "vsprobe" in value:
                self._send(302, "", {"Location": f"https://{value}/reset?token=1"})
                return
        # 2) NoSQL 注入登录：正常失败，操作符注入后成功
        if parsed.path == "/login":
            params = parse_qs(parsed.query, keep_blank_values=True)
            pwd = (params.get("password") or [""])[0]
            if "$ne" in pwd or "$gt" in pwd or "$regex" in pwd:
                self._send(200, json.dumps({"token": "abc123", "dashboard": True}))
            else:
                self._send(401, json.dumps({"error": "invalid credentials"}))
            return
        # 3) JWT：页面下发弱密钥令牌
        if parsed.path == "/":
            self._send(
                200,
                json.dumps({"ok": True}),
                {"Set-Cookie": f"session={TOKEN}; Path=/; HttpOnly"},
            )
            return
        self._send(404, "{}")

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) or b"{}"
        if urlparse(self.path).path != "/graphql":
            self._send(404, "{}")
            return
        try:
            payload = json.loads(raw)
        except Exception:
            self._send(400, "{}")
            return
        if isinstance(payload, list):
            self._send(200, json.dumps([{"data": {"__typename": "Query"}} for _ in payload]))
            return
        query = str(payload.get("query", ""))
        if "__schema" in query:
            self._send(
                200,
                json.dumps(
                    {
                        "data": {
                            "__schema": {
                                "queryType": {"name": "Query"},
                                "types": [{"name": n} for n in ("User", "Order", "Product", "Query")],
                            }
                        }
                    }
                ),
            )
        elif "__typename" in query:
            self._send(200, json.dumps({"data": {"__typename": "Query"}}))
        else:
            self._send(
                200,
                json.dumps({"errors": [{"message": "Cannot query field. Did you mean 'users'?"}]}),
            )


async def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    port = server.server_address[1]
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    print(f"本地靶机: {base}\n")

    cases = [
        ("JWT 弱密钥", JWTSecurityDetector(), f"{base}/"),
        ("GraphQL 安全", GraphQLSecurityDetector(), f"{base}/graphql"),
        ("Host 头注入", HostHeaderInjectionDetector(), f"{base}/account/reset"),
        ("NoSQL 注入", NoSQLInjectionDetector(), f"{base}/login?username=admin&password=123"),
    ]
    ok = 0
    for label, detector, url in cases:
        findings = await detector.detect(ScanContext(url=url, depth="deep"))
        print(f"[{label}] {url}")
        if not findings:
            print("  ❌ 未命中")
            continue
        ok += 1
        for f in findings:
            code = f.evidence.extra.get("issue_code", "-")
            print(f"  ✅ {f.severity:<8} {f.title}  ({code})")
        # 报告序列化必须不崩
        dicts = [f.to_dict() for f in findings]
        print(f"     可序列化: {len(dicts)} 条，首条 type={dicts[0]['type']}")
    server.shutdown()
    print(f"\n{ok}/4 类检测在真实 HTTP 上命中")
    return 0 if ok == 4 else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
