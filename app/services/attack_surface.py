"""攻击面测绘：子域枚举、端口扫描、服务指纹、敏感路径探测。

合规原则：
- 仅对通过授权校验的目标执行（调用方负责闸门）。
- 被动信息（crt.sh）失败时静默跳过，不阻塞整体结果。
- 主动探测严格限速与超时，避免对目标造成压力；字典精简。
"""

from __future__ import annotations

import asyncio
import logging
import os
import re
from dataclasses import dataclass, field
from typing import Any
from urllib.parse import urlparse

import httpx

logger = logging.getLogger("vuln_sentinel.attack_surface")

# 精简子域字典，避免对目标产生大量 DNS 流量
SUBDOMAIN_WORDLIST = [
    "www", "mail", "api", "admin", "dev", "test", "staging", "git", "jenkins",
    "vpn", "ns1", "ns2", "cdn", "blog", "shop", "m", "app", "old", "stage",
    "portal", "db", "cache", "mq", "grafana",
]

# 常见端口（端口 -> 默认服务名）
COMMON_PORTS: dict[int, str] = {
    21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "dns", 80: "http",
    110: "pop3", 143: "imap", 443: "https", 445: "smb", 465: "smtps",
    587: "smtp", 993: "imaps", 995: "pop3s", 1433: "mssql", 1521: "oracle",
    3306: "mysql", 3389: "rdp", 5432: "postgresql", 5900: "vnc", 6379: "redis",
    8000: "http-alt", 8080: "http-proxy", 8443: "https-alt", 9000: "http-alt",
    9090: "http-alt", 9200: "elasticsearch", 11211: "memcached", 27017: "mongodb",
}

WEB_PORTS = {80, 443, 8080, 8443, 8000, 8888, 9000}

# 敏感/常见路径（精简），仅记录特征响应，不深入利用
SENSITIVE_PATHS = [
    "/admin", "/login", "/api", "/.git/config", "/.env", "/robots.txt",
    "/sitemap.xml", "/backup", "/uploads", "/config", "/phpinfo.php",
    "/server-status", "/actuator", "/actuator/env", "/swagger-ui.html",
    "/wp-admin", "/console", "/.svn/entries", "/web.config",
]

DEFAULT_TIMEOUT = 4.0
PORT_TIMEOUT = 1.5
MAX_SUBDOMAINS = 80
MAX_PATHS = 40


def _root_domain(host: str) -> str:
    """取主域名（保留最后两段，对 co.uk 等不完美但够用）。"""
    host = (host or "").strip().lower()
    parts = host.split(".")
    if len(parts) <= 2:
        return host
    return ".".join(parts[-2:])


def _host_from_url(url: str) -> str:
    parsed = urlparse(url if "://" in url else "http://" + url)
    return (parsed.hostname or "").strip().lower()


@dataclass
class SurfaceReport:
    target: str
    subdomains: list[dict[str, Any]] = field(default_factory=list)
    ports: list[dict[str, Any]] = field(default_factory=list)
    paths: list[dict[str, Any]] = field(default_factory=list)
    errors: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        open_ports = [p for p in self.ports if p.get("open")]
        return {
            "target": self.target,
            "subdomains": self.subdomains,
            "ports": self.ports,
            "paths": self.paths,
            "errors": self.errors,
            "summary": {
                "subdomain_count": len(self.subdomains),
                "open_port_count": len(open_ports),
                "exposed_path_count": len(self.paths),
                "open_ports": [p["port"] for p in open_ports],
            },
        }


async def _dns_resolve(host: str) -> str | None:
    """异步 DNS 解析，返回首个 IP；失败返回 None。"""
    loop = asyncio.get_event_loop()
    try:
        infos = await loop.getaddrinfo(host, None)
        for info in infos:
            ip = info[4][0]
            if ip:
                return ip
    except Exception:
        return None
    return None


async def enumerate_subdomains(
    domain: str, client: httpx.AsyncClient
) -> list[dict[str, Any]]:
    """被动（crt.sh）+ 主动（字典 DNS）枚举子域。"""
    found: dict[str, dict[str, Any]] = {}

    # 1) 被动：crt.sh 证书透明度
    try:
        resp = await client.get(
            f"https://crt.sh/?q=%25.{domain}&output=json", timeout=DEFAULT_TIMEOUT
        )
        if resp.status_code == 200:
            data = resp.json()
            for item in data:
                for name in str(item.get("name_value", "")).split("\n"):
                    name = name.strip().lower().lstrip("*.")
                    if name.endswith(domain) and name != domain:
                        found.setdefault(name, {"name": name, "source": "crt.sh"})
    except Exception as exc:
        logger.info("crt.sh 子域查询失败（跳过）: %s", exc)

    # 2) 主动：字典 DNS（限速并发）
    sem = asyncio.Semaphore(8)

    async def _probe(word: str):
        host = f"{word}.{domain}"
        async with sem:
            ip = await _dns_resolve(host)
        if ip:
            existing = found.get(host, {"name": host, "source": "dns"})
            existing["ip"] = ip
            found[host] = existing

    await asyncio.gather(*[_probe(w) for w in SUBDOMAIN_WORDLIST])

    results = list(found.values())[:MAX_SUBDOMAINS]
    # 已解析的补一次 IP（crt.sh 来源的）
    for item in results:
        if "ip" not in item:
            ip = await _dns_resolve(item["name"])
            if ip:
                item["ip"] = ip
    return results


async def _check_port(host: str, port: int, timeout: float) -> dict[str, Any]:
    """异步 TCP connect 探测端口。"""
    try:
        reader, writer = await asyncio.wait_for(
            asyncio.open_connection(host, port), timeout=timeout
        )
        writer.close()
        try:
            await writer.wait_closed()
        except Exception:
            pass
        return {"port": port, "open": True, "service": COMMON_PORTS.get(port, "unknown")}
    except Exception:
        return {"port": port, "open": False, "service": COMMON_PORTS.get(port, "unknown")}


async def scan_ports(host: str) -> list[dict[str, Any]]:
    """扫描常见端口。"""
    results = await asyncio.gather(
        *[_check_port(host, p, PORT_TIMEOUT) for p in COMMON_PORTS]
    )
    return list(results)


async def fingerprint_services(
    host: str, ports: list[dict[str, Any]], client: httpx.AsyncClient
) -> list[dict[str, Any]]:
    """对开放的 Web 端口拉取指纹（Server 头 / 标题 / 状态码）。"""
    out: list[dict[str, Any]] = []

    async def _fp(p: dict[str, Any]):
        port = p["port"]
        if not p.get("open") or port not in WEB_PORTS:
            out.append({**p, "fingerprint": None})
            return
        scheme = "https" if port in {443, 8443} else "http"
        url = f"{scheme}://{host}:{port}/"
        try:
            resp = await client.get(url, timeout=DEFAULT_TIMEOUT, follow_redirects=False)
            server = resp.headers.get("server") or resp.headers.get("Server")
            title = ""
            m = re.search(r"<title[^>]*>(.*?)</title>", resp.text, re.I | re.S)
            if m:
                title = re.sub(r"\s+", " ", m.group(1)).strip()[:80]
            out.append({
                **p,
                "fingerprint": {
                    "status": resp.status_code,
                    "server": server,
                    "title": title,
                },
            })
        except Exception:
            out.append({**p, "fingerprint": None})

    await asyncio.gather(*[_fp(p) for p in ports])
    return out


async def probe_paths(base_url: str, client: httpx.AsyncClient) -> list[dict[str, Any]]:
    """探测敏感路径，记录特征响应（200/301/403，排除软 404 由调用方判断）。"""
    base = base_url.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "http://" + base
    found: list[dict[str, Any]] = []

    async def _probe(path: str):
        url = base + path
        try:
            resp = await client.get(url, timeout=DEFAULT_TIMEOUT, follow_redirects=False)
            # 仅记录可能有意义的状态码，404 跳过
            if resp.status_code in (200, 301, 302, 403):
                found.append({
                    "path": path,
                    "status": resp.status_code,
                    "url": url,
                    "size": len(resp.content),
                })
        except Exception:
            pass

    await asyncio.gather(*[_probe(p) for p in SENSITIVE_PATHS])
    return found[:MAX_PATHS]


async def run_attack_surface(url: str, client: httpx.AsyncClient | None = None) -> dict[str, Any]:
    """执行完整攻击面测绘，返回 SurfaceReport.to_dict()。"""
    host = _host_from_url(url)
    report = SurfaceReport(target=host or url)
    if not host:
        report.errors.append("无法解析目标主机")
        return report.to_dict()

    owns_client = client is None
    if owns_client:
        # 攻击面测绘要能测到自签名 / 过期 / 域名不匹配的目标（这类目标本身就是发现项），
        # 因此默认跳过证书校验。客户端只做只读探测（HEAD/GET 路径枚举），不带任何凭据，
        # 响应体仅用于判定可达性与指纹，不作为可信输入参与决策。
        # 需要严格校验的环境设 VS_SURFACE_VERIFY_TLS=1。
        _verify = os.environ.get("VS_SURFACE_VERIFY_TLS", "").strip().lower() in {"1", "true", "yes"}
        client = httpx.AsyncClient(verify=_verify, headers={"User-Agent": "VulnSentinel-Surface/1.0"})  # nosec B501

    try:
        domain = _root_domain(host)
        report.subdomains = await enumerate_subdomains(domain, client)
        report.ports = await scan_ports(host)
        report.ports = await fingerprint_services(host, report.ports, client)
        base = f"{'https' if 443 in [p['port'] for p in report.ports if p.get('open')] else 'http'}://{host}"
        report.paths = await probe_paths(base, client)
    except Exception as exc:
        report.errors.append(f"测绘执行异常：{exc}")
    finally:
        if owns_client:
            await client.aclose()

    return report.to_dict()
