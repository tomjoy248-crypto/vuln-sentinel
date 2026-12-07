"""自建 OAST 回连服务：一个进程同时收 DNS 与 HTTP 回连。

用途
----
配合 ``app/plugins/oast.py`` 的 ``HttpJsonProvider``。目标服务器只要能访问
公网，就会通过两种方式碰到这个服务：

- **DNS**：解析 ``<token>.oast.example.com``，本服务回一条 A 记录并记账。
- **HTTP**：直接 ``GET http://<token>.oast.example.com/xxx``，本服务回 200 并记账。

产品侧通过 ``GET /records?domain=oast.example.com`` 拉取记录。

部署（在你自己的服务器上）
--------------------------
1. 域名加两条解析（以 ``huimincloud.com`` 为例，服务器 IP ``1.2.3.4``）::

       A     oast.huimincloud.com        1.2.3.4
       A  *  *.oast.huimincloud.com      1.2.3.4

   泛解析是关键——每个探测用的子域名都是随机生成的，不可能逐条配置。

2. 跑起来::

       sudo python scripts/oast_server.py --domain oast.huimincloud.com \\
            --ip 1.2.3.4 --http-port 8080 --dns-port 53

   UDP 53 需要 root，HTTP 8080 不需要。

3. 产品侧配置::

       VS_OAST_PROVIDER=httpjson
       VS_OAST_DOMAIN=oast.huimincloud.com
       VS_OAST_API=http://1.2.3.4:8080

注意
----
- 这个服务只用于授权的安全测试。它能证明「某台机器向我们发起了请求」，
  不提供任何攻击能力，也不记录请求正文以外的业务数据。
- 记录只放在内存里，进程重启即清空。有条数上限，避免被扫爆内存。
"""

from __future__ import annotations

import argparse
import asyncio
import json
import logging
import re
import socket
import threading
import time
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s"
)
logger = logging.getLogger("oast-server")

MAX_RECORDS = 5000
_records: deque[dict[str, Any]] = deque(maxlen=MAX_RECORDS)
_seen: set[tuple[str, str, str]] = set()
_lock = threading.Lock()

#: 只接受自己根域名下的查询，避免被人当成开放解析器
_root_domain = ""
#: DNS 应答里返回的地址
_answer_ip = ""


def _record(name: str, kind: str, remote: str, detail: str = "") -> None:
    name = (name or "").strip().lower().rstrip(".")
    if not name:
        return
    if _root_domain and not (name == _root_domain or name.endswith("." + _root_domain)):
        return
    key = (name, kind, remote)
    with _lock:
        if key in _seen:
            return
        _seen.add(key)
        _records.append(
            {
                "name": name,
                "type": kind,
                "remote": remote,
                "path": detail,
                "ts": time.time(),
            }
        )
    logger.info("回连 %-8s %-45s from %s %s", kind.upper(), name, remote, detail)


class _Handler(BaseHTTPRequestHandler):
    server_version = "OAST/1.0"

    def log_message(self, fmt: str, *args: Any) -> None:  # 静音默认访问日志
        return

    def do_GET(self) -> None:  # noqa: N802 - http.server 约定
        parsed = urlparse(self.path)
        remote = self.client_address[0]

        if parsed.path.rstrip("/") in ("", "/records"):
            qs = parse_qs(parsed.query)
            want = (qs.get("domain") or [""])[0].strip().lower().rstrip(".")
            with _lock:
                items = [r for r in _records if not want or r["name"].endswith(want)]
            body = json.dumps({"records": items}, ensure_ascii=False).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
            return

        # 其余任何路径都算一次 HTTP 回连。
        # Host 头优先于 URL 里的主机：反向代理、端口映射、内网转发等场景下，
        # 真正标识「哪一次探测」的是 Host，而不是请求实际落到哪个 IP。
        _record(
            _host_header(self) or parsed.hostname or "",
            "http",
            remote,
            parsed.path[:200],
        )
        body = b"ok"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def _host_header(handler: BaseHTTPRequestHandler) -> str:
    raw = handler.headers.get("Host") or ""
    return raw.split(":")[0]


class _DnsProtocol(asyncio.DatagramProtocol):
    def connection_made(self, transport: Any) -> None:
        self.transport = transport

    def datagram_received(self, data: bytes, addr: tuple[str, int]) -> None:
        try:
            import dns.message
            import dns.rdatatype
            import dns.rrset
        except Exception:  # dnspython 缺失时只做记账，不回包
            return

        try:
            query = dns.message.from_wire(data)
        except Exception:
            return
        if not query.question:
            return

        question = query.question[0]
        name = question.name.to_text(omit_final_dot=True).lower()
        if question.rdtype != dns.rdatatype.A:
            return

        _record(name, "dns", addr[0])

        if not _answer_ip:
            return
        try:
            response = dns.message.make_response(query)
            response.answer.append(
                dns.rrset.from_text(question.name, 30, "IN", "A", _answer_ip)
            )
            self.transport.sendto(response.to_wire(), addr)
        except Exception:
            return


async def _run_dns(host: str, port: int) -> None:
    loop = asyncio.get_running_loop()
    await loop.create_datagram_endpoint(
        _DnsProtocol, local_addr=(host, port), allow_broadcast=False
    )
    logger.info("DNS 监听 udp://%s:%s（应答 A %s）", host, port, _answer_ip or "无")
    while True:
        await asyncio.sleep(3600)


def _serve_http(host: str, port: int) -> None:
    server = ThreadingHTTPServer((host, port), _Handler)
    server.daemon_threads = True
    logger.info("HTTP 监听 http://%s:%s/records", host, port)
    server.serve_forever()


def _local_ip_hint() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def main() -> int:
    global _root_domain, _answer_ip

    parser = argparse.ArgumentParser(
        description="自建 OAST 回连服务（DNS + HTTP），配合 vuln-sentinel 的带外检测"
    )
    parser.add_argument("--domain", required=True, help="回连根域名，如 oast.example.com")
    parser.add_argument(
        "--ip", default="", help="DNS 应答的 A 记录地址，默认取本机出口 IP"
    )
    parser.add_argument("--http-host", default="0.0.0.0")
    parser.add_argument("--http-port", type=int, default=8080)
    parser.add_argument("--dns-host", default="0.0.0.0")
    parser.add_argument("--dns-port", type=int, default=53)
    parser.add_argument("--no-dns", action="store_true", help="只跑 HTTP，不起 DNS")
    parser.add_argument("--check", action="store_true", help="自检后退出，不监听端口")
    args = parser.parse_args()

    if not re.fullmatch(r"[a-z0-9.-]+", args.domain.lower()):
        logger.error("域名格式不对: %s", args.domain)
        return 2

    _root_domain = args.domain.strip().lower().rstrip(".")
    _answer_ip = args.ip or _local_ip_hint()

    if args.check:
        logger.info(
            "自检通过：根域名=%s 应答IP=%s HTTP=%s:%s DNS=%s",
            _root_domain,
            _answer_ip,
            args.http_host,
            args.http_port,
            "关闭" if args.no_dns else f"{args.dns_host}:{args.dns_port}",
        )
        return 0

    threading.Thread(
        target=_serve_http, args=(args.http_host, args.http_port), daemon=True
    ).start()

    if args.no_dns:
        logger.info("已跳过 DNS（--no-dns），只收 HTTP 回连")
        while True:
            time.sleep(3600)

    try:
        asyncio.run(_run_dns(args.dns_host, args.dns_port))
    except PermissionError:
        logger.error("绑定 UDP %s 失败：需要 root/管理员权限，或用 --no-dns 跳过", args.dns_port)
        return 1
    except KeyboardInterrupt:
        logger.info("退出")
        return 0
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
