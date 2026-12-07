"""OAST 端到端自检：从「注入」到「回连」到「产出 finding」全链路跑一遍。

为什么单靠单元测试不够
----------------------
单测用 fake provider 验证了归属和翻译逻辑，但没验证「真实 HTTP 回连能不能
被 OAST 服务记到、token 能不能对上」。这一段涉及三处独立实现（注入 URL 的
构造、自建服务的记录、token 解析），任何一处差一个点号都会静默失效。

这个脚本用一个**故意有 SSRF 的本地靶场**代替真实目标：

    /fetch?url=<任意地址>  →  靶场真的去请求那个地址

配上 `scripts/oast_server.py` 的 HTTP 记录端点，形成完整闭环：

    产品注入 http://<token>.oast.test/  →  靶场去请求它  →  落在 OAST 服务
    →  按 Host 头记录 token.oast.test  →  产品轮询到记录  →  产出 ssrf finding

不需要真实域名和 DNS——靶场把 Host 头带上打到本地端口，模拟泛解析的效果。

用法::

    python scripts/oast_e2e_check.py            # 默认
    python scripts/oast_e2e_check.py -v         # 打印每条回连
"""

from __future__ import annotations

import argparse
import asyncio
import os
import re
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

OAST_DOMAIN = "oast.test"

#: 探测用的回连域名一定是 ``<16 位十六进制 token>.oast.test``
_OAST_HOST_RE = re.compile(r"([a-z0-9]{16}\." + re.escape(OAST_DOMAIN) + r")", re.I)


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class OastHttpServer:
    """只跑 HTTP 部分的 OAST 服务（DNS 在本地无法模拟泛解析）。"""

    def __init__(self) -> None:
        import importlib

        self._mod = importlib.import_module("scripts.oast_server")
        self._mod._root_domain = OAST_DOMAIN
        self._mod._answer_ip = "127.0.0.1"
        self.port = _free_port()
        self._server = ThreadingHTTPServer(("127.0.0.1", self.port), self._mod._Handler)
        self._server.daemon_threads = True
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)

    def start(self) -> None:
        self._thread.start()

    def stop(self) -> None:
        self._server.shutdown()
        self._server.server_close()

    @property
    def records(self) -> list[dict]:
        with self._mod._lock:
            return list(self._mod._records)

    def clear(self) -> None:
        with self._mod._lock:
            self._mod._records.clear()
            self._mod._seen.clear()


class SsrfVictimHandler(BaseHTTPRequestHandler):
    """会真的去请求参数里那个地址的靶场——即 SSRF/盲 XXE/盲命令注入本身。"""

    oast_port = 0
    hits: list[str] = []
    verbose = False

    def log_message(self, fmt, *args):  # noqa: A003
        return

    # -- 工具 ------------------------------------------------------------- #

    def _callback(self, host: str, path: str) -> None:
        """模拟「服务器替我们发起了请求」：带上 Host 头打到 OAST 本地端口。"""
        try:
            import urllib.request

            req = urllib.request.Request(
                f"http://127.0.0.1:{self.oast_port}{path}",
                headers={"Host": host, "User-Agent": "victim-app/1.0"},
            )
            urllib.request.urlopen(req, timeout=3).read()
            type(self).hits.append(host)
            if self.verbose:
                print(f"    靶场发起了回连 → {host}{path}")
        except Exception as exc:
            if self.verbose:
                print(f"    靶场回连失败 {host}: {exc}")

    @staticmethod
    def _find_oast_host(text: str) -> str:
        """从任意文本里捞出回连域名。

        用正则而不是 ``urlparse``：XML 请求体里的 ``<!DOCTYPE [ ... ]>``
        会被 urlparse 当成 IPv6 字面量直接抛 ValueError。
        """
        match = _OAST_HOST_RE.search(text or "")
        return match.group(1).lower() if match else ""

    def _send(self, code: int, body: bytes, ctype: str) -> None:
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    # -- 路由 ------------------------------------------------------------- #

    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length).decode("utf-8", "replace")
        parsed = urlparse(self.path)
        if parsed.path == "/xml":
            # 盲 XXE：解析器读到外部参数实体就会去取 DTD
            host = self._find_oast_host(raw)
            if host:
                self._callback(host, "/xxe.dtd")
            self._send(200, b"<ok/>", "application/xml")
            return
        self._send(404, b"not found", "text/plain")

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        qs = parse_qs(parsed.query)

        if parsed.path == "/fetch":
            raw = (qs.get("url") or [""])[0]
            if not raw:
                self._send(400, b"missing url", "text/plain")
                return
            target = urlparse(raw if "//" in raw else f"http://{raw}")
            host = target.hostname or ""
            if host.endswith(OAST_DOMAIN):
                self._callback(host, "/ssrf-probe")
            self._send(200, b"<html>fetched</html>", "text/html")
            return

        if parsed.path == "/ping":
            # 盲命令注入：真实目标会执行 ``curl``/``nslookup``，
            # 这里直接模拟「命令被执行并打到了回连地址」。
            raw = (qs.get("cmd") or [""])[0]
            host = self._find_oast_host(raw)
            if host:
                self._callback(host, "/ci")
            self._send(200, b"<html>pong</html>", "text/html")
            return

        self._send(200, b"<html><body>home</body></html>", "text/html")


def start_victim(oast_port: int, verbose: bool) -> tuple[ThreadingHTTPServer, int]:
    SsrfVictimHandler.oast_port = oast_port
    SsrfVictimHandler.hits = []
    SsrfVictimHandler.verbose = verbose
    port = _free_port()
    server = ThreadingHTTPServer(("127.0.0.1", port), SsrfVictimHandler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


async def _check_one(
    label: str,
    kind: str,
    victim_url: str,
    params: list[str],
    detector,
    oast_srv: OastHttpServer,
    verbose: bool,
) -> bool:
    """跑一种探测类型的完整闭环：注入 → 回连 → 归位 → finding。"""
    from app.plugins import oast
    from app.services import scan_service

    oast_srv.clear()
    session = oast.reset_oast_session()
    print(f"\n[{label}] 注入 {victim_url}")

    started = time.time()
    inline = await detector(victim_url, params)
    print(
        f"    注入完成 {time.time() - started:.1f}s；"
        f"登记 {len(session.probes)} 个探测，回显型判据产出 {len(inline)} 条"
    )
    if not session.probes:
        print("    ✗ 没有登记任何探测")
        return False

    findings = await scan_service._collect_oast_findings()
    hits = oast_srv.records
    print(f"    OAST 记录 {len(hits)} 条回连，产品侧产出 {len(findings)} 条 finding")
    if verbose:
        for r in hits:
            print(f"      {r['type']:<5} {r['name']:<46} from {r['remote']} {r['path']}")

    ok = True
    if not hits:
        print("    ✗ 靶场没有产生回连，注入链路断了")
        ok = False
    if not findings:
        print("    ✗ 回连存在但没有翻译成 finding")
        ok = False
    for f in findings:
        extra = f.evidence.extra
        matched = any(extra.get("oast_host", "") in str(r.get("name")) for r in hits)
        print(
            f"    {f.severity:<8} {f.type:<6} conf={f.confidence:<5} "
            f"回连 {extra.get('callback_count')} 次 host={extra.get('oast_host')}"
        )
        if not matched:
            print("    ✗ finding 里的回连域名在服务记录里找不到（token 串了）")
            ok = False
        if f.type != kind:
            print(f"    ✗ 期望 {kind}，实际 {f.type}")
            ok = False
    return ok


async def run_check(verbose: bool = False, wait_seconds: float = 5.0) -> int:
    from app.plugins import oast
    from main import detect_command_injection, detect_ssrf_enhanced, detect_xxe

    oast_srv = OastHttpServer()
    oast_srv.start()
    victim_srv, victim_port = start_victim(oast_srv.port, verbose)
    base = f"http://127.0.0.1:{victim_port}"

    os.environ["VS_OAST_PROVIDER"] = "httpjson"
    os.environ["VS_OAST_API"] = f"http://127.0.0.1:{oast_srv.port}"
    os.environ["VS_OAST_DOMAIN"] = OAST_DOMAIN
    os.environ["VS_OAST_WAIT"] = str(wait_seconds)

    exit_code = 1
    try:
        session = oast.reset_oast_session()
        print(f"OAST provider = {session.provider.name}，根域名 = {OAST_DOMAIN}")
        print(f"靶场 = {base}/fetch | /xml | /ping")
        if not session.enabled:
            print("✗ OAST 会话未启用，检查 VS_OAST_* 环境变量")
            return 1

        results = {
            "SSRF": await _check_one(
                "SSRF",
                "ssrf",
                f"{base}/fetch?url=http://example.com",
                ["url"],
                detect_ssrf_enhanced,
                oast_srv,
                verbose,
            ),
            "盲 XXE": await _check_one(
                "盲 XXE",
                "xxe",
                f"{base}/xml",
                ["xml"],
                detect_xxe,
                oast_srv,
                verbose,
            ),
            "盲命令注入": await _check_one(
                "盲命令注入",
                "cmdi",
                f"{base}/ping?cmd=1",
                ["cmd"],
                detect_command_injection,
                oast_srv,
                verbose,
            ),
        }

        print("\n" + "=" * 56)
        for name, ok in results.items():
            print(f"  {name:<10} {'✓ 通过' if ok else '✗ 未通过'}")
        exit_code = 0 if all(results.values()) else 1
        print("=" * 56)
        if exit_code == 0:
            print("✓ 端到端通过：注入 → 回连 → 归位 → finding 全部打通")
        else:
            print("✗ 端到端未通过")
    finally:
        try:
            await oast.get_oast_session().close()
        except Exception:
            pass
        victim_srv.shutdown()
        victim_srv.server_close()
        oast_srv.stop()
        for key in ("VS_OAST_PROVIDER", "VS_OAST_API", "VS_OAST_DOMAIN", "VS_OAST_WAIT"):
            os.environ.pop(key, None)

    return exit_code


def main() -> int:
    parser = argparse.ArgumentParser(description="OAST 端到端自检")
    parser.add_argument("-v", "--verbose", action="store_true", help="打印每条回连")
    parser.add_argument(
        "--wait", type=float, default=5.0, help="回连等待窗口（秒），默认 5"
    )
    args = parser.parse_args()
    return asyncio.run(run_check(args.verbose, args.wait))


if __name__ == "__main__":
    raise SystemExit(main())
