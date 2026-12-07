"""最小 CDP 客户端：验证 WebView2 是否真的导航到了 Tauri 页面。

不依赖第三方库，手写 WebSocket 握手与帧解析（仅处理服务端发来的文本帧）。

    python scripts/dev_cdp_probe.py --port 9333 --navigate
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import socket
import struct
import sys
import time
import urllib.request


def http_json(url: str, timeout: float = 3.0):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    with opener.open(url, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", "replace"))


class MiniWS:
    def __init__(self, url: str, timeout: float = 10.0):
        assert url.startswith("ws://")
        host_port, path = url[5:].split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=timeout)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\nHost: {host_port}\r\nUpgrade: websocket\r\n"
            f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\n"
            "Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError("握手期间连接被关闭")
            buf += chunk
        head, _, rest = buf.partition(b"\r\n\r\n")
        if b"101" not in head.split(b"\r\n")[0]:
            raise RuntimeError(f"握手失败: {head[:120]!r}")
        self._buf = rest
        self._id = 0

    def _recv_exact(self, n: int) -> bytes:
        while len(self._buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise RuntimeError("连接已关闭")
            self._buf += chunk
        out, self._buf = self._buf[:n], self._buf[n:]
        return out

    def send(self, text: str) -> None:
        payload = text.encode()
        header = bytearray([0x81])
        length = len(payload)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header += struct.pack(">H", length)
        else:
            header.append(0x80 | 127)
            header += struct.pack(">Q", length)
        mask = os.urandom(4)
        header += mask
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
        self.sock.sendall(bytes(header) + masked)

    def recv(self) -> str:
        while True:
            b1, b2 = self._recv_exact(2)
            opcode = b1 & 0x0F
            masked = b2 & 0x80
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack(">H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack(">Q", self._recv_exact(8))[0]
            mask = self._recv_exact(4) if masked else b""
            data = self._recv_exact(length)
            if masked:
                data = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
            if opcode == 0x9:  # ping
                continue
            if opcode in (0x8,):
                raise RuntimeError("服务端关闭了连接")
            if opcode in (0x1, 0x2):
                return data.decode("utf-8", "replace")

    def call(self, method: str, params: dict | None = None, timeout: float = 8.0) -> dict:
        self._id += 1
        msg_id = self._id
        self.send(json.dumps({"id": msg_id, "method": method, "params": params or {}}))
        self.sock.settimeout(timeout)
        deadline = time.time() + timeout
        while time.time() < deadline:
            msg = json.loads(self.recv())
            if msg.get("id") == msg_id:
                return msg
        raise TimeoutError(f"{method} 超时")

    def close(self):
        try:
            self.sock.close()
        except OSError:
            pass


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=9333)
    ap.add_argument("--navigate", action="store_true", help="主动导航到 tauri://localhost/index.html")
    ap.add_argument("--shot", default=".audit/cdp-shot.png")
    args = ap.parse_args(argv)

    targets = http_json(f"http://127.0.0.1:{args.port}/json/list")
    for t in targets:
        print(f"target type={t.get('type')} url={t.get('url')!r} title={t.get('title')!r}")
    page = next((t for t in targets if t.get("type") == "page"), None)
    if not page:
        print("没有 page 目标")
        return 3

    ws = MiniWS(page["webSocketDebuggerUrl"])
    try:
        for expr in ("location.href", "document.readyState", "document.body ? document.body.innerHTML.length : -1"):
            try:
                res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True}, timeout=6)
                val = res.get("result", {}).get("result", {}).get("value", res.get("error"))
                print(f"eval {expr} -> {val}")
            except Exception as exc:  # noqa: BLE001
                print(f"eval {expr} 失败: {type(exc).__name__}: {exc}")

        if args.navigate:
            print("尝试导航到 tauri://localhost/index.html")
            print(ws.call("Page.navigate", {"url": "tauri://localhost/index.html"}, timeout=10))
            time.sleep(3)
            res = ws.call("Runtime.evaluate", {"expression": "location.href + ' | ' + document.body.innerHTML.length"}, timeout=8)
            print("导航后:", res.get("result", {}).get("result", {}).get("value", res.get("error")))

        try:
            shot = ws.call("Page.captureScreenshot", {"format": "png"}, timeout=15)
            data = shot.get("result", {}).get("data")
            if data:
                out = os.path.abspath(args.shot)
                os.makedirs(os.path.dirname(out), exist_ok=True)
                with open(out, "wb") as fh:
                    fh.write(base64.b64decode(data))
                print(f"截图已保存 {out}")
        except Exception as exc:  # noqa: BLE001
            print(f"截图失败: {type(exc).__name__}: {exc}")
    finally:
        ws.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
