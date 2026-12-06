"""三个新检测器的真实网络冒烟测试。

起一个本地 HTTP 服务，模拟三种问题站点行为，然后直接跑检测器：
- `/ws`：对任意 Origin 无条件回 101（模拟不校验 Origin 的 WebSocket 端点）
- `/smuggle`：对 CL+TE 并存的请求照常 200（模拟不拒绝歧义帧）
- `/pp`：把 __proto__ 嵌套对象合并进响应，但不回显普通字段

用法：python scripts/smoke_protocol_detectors.py
"""

import asyncio
import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.plugins import ScanContext  # noqa: E402
from app.plugins.detectors.protocol import (  # noqa: E402
    PrototypePollutionDetector,
    RequestSmugglingDetector,
    WebSocketSecurityDetector,
)

HTML_PAGE = "<html><body><h1>demo</h1></body></html>"


class DemoHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"

    def log_message(self, *args):  # 静音
        pass

    def _write(self, code: int, body: bytes, ctype: str = "text/html; charset=utf-8") -> None:
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith("/ws"):
            # 不校验 Origin，直接同意升级
            self.send_response(101, "Switching Protocols")
            self.send_header("Upgrade", "websocket")
            self.send_header("Connection", "Upgrade")
            self.end_headers()
            return
        self._write(200, HTML_PAGE.encode())

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length > 0 else b""

        if self.path.startswith("/pp"):
            try:
                data = json.loads(raw or b"{}")
            except Exception:
                data = {}
            merged = {"ok": True}
            proto = data.get("__proto__")
            if proto is None and isinstance(data.get("constructor"), dict):
                proto = data["constructor"].get("prototype")
            if isinstance(proto, dict):
                merged.update(proto)  # 模拟"顺着原型链合并"
            self._write(200, json.dumps(merged).encode(), "application/json")
            return

        # /smuggle：不拒绝 CL+TE 并存，照常处理
        self._write(200, b"ok")


def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), DemoHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    print(f"本地靶机: http://127.0.0.1:{port}\n")

    async def run() -> int:
        failed = 0

        ws_ctx = ScanContext(url=f"http://127.0.0.1:{port}/", depth="deep")
        ws_findings = await WebSocketSecurityDetector().detect(ws_ctx)
        print(f"[websocket_security] {len(ws_findings)} 条")
        for f in ws_findings:
            print(f"   - {f.severity:8} {f.title} -> {f.url}")
        if not any(f.evidence.matched_signature == "ws_upgrade_with_foreign_origin" for f in ws_findings):
            print("   ❌ 未检出不校验 Origin 的握手")
            failed += 1

        smug_ctx = ScanContext(url=f"http://127.0.0.1:{port}/smuggle", depth="deep")
        smug_findings = await RequestSmugglingDetector().detect(smug_ctx)
        print(f"[request_smuggling] {len(smug_findings)} 条")
        for f in smug_findings:
            print(f"   - {f.severity:8} {f.title}")
        if len(smug_findings) != 1:
            print("   ❌ 未检出帧边界歧义")
            failed += 1

        pp_ctx = ScanContext(url=f"http://127.0.0.1:{port}/pp", depth="deep")
        pp_findings = await PrototypePollutionDetector().detect(pp_ctx)
        print(f"[prototype_pollution] {len(pp_findings)} 条")
        for f in pp_findings:
            print(f"   - {f.severity:8} {f.title}")
        if len(pp_findings) != 1:
            print("   ❌ 未检出原型链合并面")
            failed += 1

        # 反例：干净的静态页面不该产生任何 finding
        clean_ctx = ScanContext(url=f"http://127.0.0.1:{port}/clean", depth="deep")
        clean = await PrototypePollutionDetector().detect(clean_ctx)
        if clean:
            print("   ❌ 普通页面被误报为原型污染")
            failed += 1
        else:
            print("[反例] 普通静态页面：无误报 ✅")

        # 序列化检查：能进报告才算真的可用
        for f in (*ws_findings, *smug_findings, *pp_findings):
            try:
                f.to_dict()
            except Exception as exc:  # pragma: no cover
                print(f"   ❌ to_dict 失败: {exc}")
                failed += 1
        print(f"\n结果: {'全部通过 ✅' if failed == 0 else f'{failed} 项失败 ❌'}")
        return failed

    try:
        return asyncio.run(run())
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())
