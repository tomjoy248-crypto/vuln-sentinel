"""传输层与语言特性相关的漏洞检测插件。

补上此前完全空缺的三类，都是"扫描器常见盲区、但真实站点普遍存在"的：

1. `websocket_security` —— 之前只做 HTTP。WebSocket 端点的握手阶段如果不校验
   `Origin`，任何站点都能在受害者浏览器里发起跨站 WebSocket 连接（CSWSH）并读到
   数据；页面上出现 `ws://` 明文地址则是可被中间人劫持的混合内容。
2. `request_smuggling` —— Content-Length 与 Transfer-Encoding 并存时的帧边界歧义。
   这是 CL.TE / TE.CL 走私的前置条件：前置代理与后端各按一个头解析，就会串请求。
3. `prototype_pollution` —— `__proto__` / `constructor.prototype` 键被服务端对象合并
   逻辑接受并回显。Node 侧的原型链污染几乎都是从这种"来者不拒的合并"开始的。

判定原则：能拿确定性证据的不靠猜。WS 必须是真实 101 升级（且用的是我们伪造的
Origin）；走私必须是服务端没有拒绝模糊帧；原型污染必须做"良性键 vs `__proto__`
键"的差分，只回显其中一个才算，避免把普通回显接口误判成合并。
"""

from __future__ import annotations

import asyncio
import json
import logging
import re
import secrets
import ssl
from typing import Any
from urllib.parse import urlparse

import httpx

from app.plugins import (
    BaseVulnDetector,
    Evidence,
    Finding,
    FixSuggestion,
    ScanContext,
    VulnLocation,
)
from app.plugins.detectors._client import TTLCache, acquire_client

logger = logging.getLogger("vuln_sentinel.plugins.protocol")

_UA = "Mozilla/5.0 (compatible; VulnSentinel/12)"
_HOSTILE_ORIGIN = "https://vs-sentinel-probe.invalid"

# 握手结论按 origin 缓存：深扫时同一站点十几个端点共用一份结果
_WS_CACHE = TTLCache(maxsize=128, ttl=300.0)

_WS_PATHS = (
    "/ws",
    "/websocket",
    "/socket.io/?EIO=4&transport=websocket",
    "/socket",
    "/cable",
    "/graphql-ws",
)

_WS_URL_RE = re.compile(r"""["'](ws://[^"'\s<>]{4,300})["']""", re.IGNORECASE)


# --------------------------------------------------------------------------
# 原始 socket 工具：httpx 无法处理 101 / 帧边界歧义这类场景
# --------------------------------------------------------------------------


def _tls_context() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    # 扫描器需要观察真实握手行为，不能被自签名证书挡住
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def _split_target(url: str) -> tuple[str, int, bool, str]:
    """返回 (host, port, use_tls, path)。"""
    parsed = urlparse(url)
    use_tls = parsed.scheme == "https"
    host = parsed.hostname or ""
    port = parsed.port or (443 if use_tls else 80)
    path = parsed.path or "/"
    if parsed.query:
        path = f"{path}?{parsed.query}"
    return host, port, use_tls, path


async def _raw_exchange(
    host: str,
    port: int,
    use_tls: bool,
    payload: bytes,
    timeout: float = 6.0,
    max_bytes: int = 65536,
) -> bytes:
    """建立一次原始 TCP/TLS 连接，写入 payload 并读回响应字节。"""
    reader = None
    writer = None
    try:
        reader, writer = await asyncio.wait_for(
            asyncio.open_connection(
                host,
                port,
                ssl=_tls_context() if use_tls else None,
                server_hostname=host if use_tls else None,
            ),
            timeout=timeout,
        )
        writer.write(payload)
        await asyncio.wait_for(writer.drain(), timeout=timeout)

        chunks: list[bytes] = []
        total = 0
        while total < max_bytes:
            try:
                chunk = await asyncio.wait_for(reader.read(4096), timeout=timeout)
            except asyncio.TimeoutError:
                break
            if not chunk:
                break
            chunks.append(chunk)
            total += len(chunk)
        return b"".join(chunks)
    except Exception:
        return b""
    finally:
        if writer is not None:
            try:
                writer.close()
                await asyncio.wait_for(writer.wait_closed(), timeout=2.0)
            except Exception:
                pass


def _status_line(raw: bytes) -> str:
    """取出响应首行（HTTP/1.1 101 Switching Protocols）。"""
    if not raw:
        return ""
    head = raw.split(b"\r\n", 1)[0]
    return head.decode("iso-8859-1", errors="ignore").strip()


def _status_code(raw: bytes) -> int:
    line = _status_line(raw)
    parts = line.split()
    if len(parts) >= 2 and parts[1].isdigit():
        return int(parts[1])
    return 0


def build_ws_handshake(path: str, host: str, origin: str) -> bytes:
    """构造一个 WebSocket 握手请求（Origin 可被替换成任意域）。"""
    return (
        f"GET {path} HTTP/1.1\r\n"
        f"Host: {host}\r\n"
        f"Upgrade: websocket\r\n"
        f"Connection: Upgrade\r\n"
        f"Sec-WebSocket-Key: {secrets.token_urlsafe(16)}\r\n"
        f"Sec-WebSocket-Version: 13\r\n"
        f"Origin: {origin}\r\n"
        f"User-Agent: {_UA}\r\n"
        "\r\n"
    ).encode()


def build_ambiguous_framing_request(path: str, host: str, body: bytes) -> bytes:
    """构造同时带 Content-Length 与 Transfer-Encoding: chunked 的请求。

    两个头并存本身就是 RFC 7230 3.3.3 明确要求拒绝的歧义帧。加固过的服务器
    （nginx、主流 WAF）会直接 400；没有拒绝的服务器说明它静默挑了一个头，
    这正是 CL.TE / TE.CL 走私的前置条件。
    """
    head = (
        f"POST {path} HTTP/1.1\r\n"
        f"Host: {host}\r\n"
        f"User-Agent: {_UA}\r\n"
        f"Content-Type: application/x-www-form-urlencoded\r\n"
        f"Content-Length: {len(body)}\r\n"
        f"Transfer-Encoding: chunked\r\n"
        f"Connection: close\r\n"
        "\r\n"
    ).encode()
    return head + body


def find_plaintext_ws(html: str, page_is_https: bool) -> list[str]:
    """在 HTTPS 页面里找 ws:// 明文地址（混合内容）。"""
    if not page_is_https or not html:
        return []
    seen: list[str] = []
    for match in _WS_URL_RE.finditer(html):
        url = match.group(1)
        if url not in seen:
            seen.append(url)
    return seen[:5]


# --------------------------------------------------------------------------
# 1) WebSocket
# --------------------------------------------------------------------------


class WebSocketSecurityDetector(BaseVulnDetector):
    """WebSocket 握手 Origin 校验与明文 ws:// 混合内容。"""

    name = "websocket_security"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        findings: list[Finding] = []
        client, owned = acquire_client(context)
        try:
            html = await self._fetch_page(client, context)
            if html:
                findings.extend(self._check_plaintext_ws(context, html))

            origin_key = _origin(context.url)
            cached = _WS_CACHE.get(origin_key)
            if cached is None:
                cached = await self._probe_handshakes(context, html)
                _WS_CACHE.set(origin_key, cached)
            for item in cached:  # type: ignore[union-attr]
                findings.append(self._handshake_finding(context, **item))
        finally:
            if owned:
                await client.aclose()
        return findings

    async def _fetch_page(self, client: httpx.AsyncClient, context: ScanContext) -> str:
        try:
            resp = await client.get(context.url, timeout=8.0, follow_redirects=True)
        except Exception:
            return ""
        if resp.status_code >= 400:
            return ""
        ctype = resp.headers.get("content-type", "")
        if "html" not in ctype.lower():
            return ""
        return resp.text[:200_000]

    def _check_plaintext_ws(self, context: ScanContext, html: str) -> list[Finding]:
        page_is_https = context.url.lower().startswith("https://")
        urls = find_plaintext_ws(html, page_is_https)
        if not urls:
            return []
        return [
            Finding(
                title="HTTPS 页面加载明文 WebSocket（ws://）",
                type="websocket_security",
                severity="medium",
                description=(
                    "页面在 HTTPS 下引用了 ws:// 明文地址，连接不加密也不做服务端身份校验，"
                    "同一网络内的攻击者可以读取或篡改 WebSocket 消息（混合内容 + 中间人）。"
                ),
                url=context.url,
                location=VulnLocation(
                    url=context.url,
                    parameter="ws_endpoint",
                    parameter_type="body",
                    snippet=urls[0][:200],
                ),
                evidence=Evidence(
                    matched_signature="plaintext_ws_url",
                    payload="; ".join(urls),
                    extra={"issue_code": "plaintext_ws_url", "ws_urls": urls},
                ),
                fix_suggestion="改用 wss://，并在服务端配置有效的 TLS 证书。",
                confidence="high",
                cwe_id="CWE-319",
                owasp_category="A02 加密机制失效",
                fix=FixSuggestion(generic="把页面内所有 ws:// 地址改为 wss:// 并启用 TLS。"),
                reproduce_steps=[
                    f"GET {context.url} 并查看源码",
                    f"源码中出现明文地址：{urls[0][:120]}",
                ],
            )
        ]

    async def _probe_handshakes(
        self, context: ScanContext, html: str
    ) -> list[dict[str, Any]]:
        """对候选路径做真实握手，只保留 101 的结果。"""
        host, port, use_tls, page_path = _split_target(context.url)
        if not host:
            return []

        candidates: list[str] = []
        for ws_url in find_plaintext_ws(html, page_is_https=True):
            path = urlparse(ws_url).path or "/"
            if path not in candidates:
                candidates.append(path)
        for path in _WS_PATHS:
            if path not in candidates:
                candidates.append(path)
        if page_path != "/" and page_path not in candidates:
            candidates.insert(0, page_path)

        confirmed: list[dict[str, Any]] = []
        empty_streak = 0
        # 预算：最多 6 个候选，每个一次握手
        for path in candidates[:6]:
            raw = await _raw_exchange(
                host,
                port,
                use_tls,
                build_ws_handshake(path, host, _HOSTILE_ORIGIN),
                timeout=5.0,
                max_bytes=8192,
            )
            if not raw:
                # 连续两次拿不到任何字节（拒绝连接 / 超时 / 非 WS 服务直接断开），
                # 说明这台主机上没有可用的 WS 端点，继续试只是白等 5 秒 × N。
                empty_streak += 1
                if empty_streak >= 2:
                    break
                continue
            empty_streak = 0
            code = _status_code(raw)
            if code != 101:
                continue
            confirmed.append(
                {
                    "origin_url": context.url,
                    "host": host,
                    "path": path,
                    "scheme": "wss" if use_tls else "ws",
                    "status_line": _status_line(raw),
                }
            )
            break  # 一个 origin 报一次就够，避免同一站点刷屏
        return confirmed

    def _handshake_finding(
        self,
        context: ScanContext,
        origin_url: str,
        host: str,
        path: str,
        scheme: str,
        status_line: str,
    ) -> Finding:
        endpoint = f"{scheme}://{host}{path}"
        return Finding(
            title="WebSocket 握手未校验 Origin（可跨站劫持）",
            type="websocket_security",
            severity="medium",
            description=(
                f"使用伪造的 Origin（{_HOSTILE_ORIGIN}）发起握手，服务端直接返回 101 完成升级。"
                "浏览器不会允许页面读取别的站点的普通 HTTP 响应，但 WebSocket 不受同源策略"
                "限制——只要握手不校验 Origin，任意站点都能借用受害者浏览器里的会话"
                "（Cookie 随握手一起发送）建立连接并读取推送数据，即 CSWSH。"
                "若消息层还有独立的 token 校验，实际风险可降级。"
            ),
            url=endpoint,
            location=VulnLocation(
                url=endpoint, parameter="Origin", parameter_type="header", snippet=status_line
            ),
            evidence=Evidence(
                matched_signature="ws_upgrade_with_foreign_origin",
                payload=f"Origin: {_HOSTILE_ORIGIN}",
                extra={
                    "issue_code": "ws_upgrade_with_foreign_origin",
                    "endpoint": endpoint,
                    "hostile_origin": _HOSTILE_ORIGIN,
                    "response_status_line": status_line,
                },
                response_raw=status_line,
            ),
            fix_suggestion=(
                "握手时校验 Origin 是否在白名单内，不匹配直接返回 403；"
                "同时要求携带一次性的、与用户绑定的 ticket（不要只依赖 Cookie）。"
            ),
            confidence="high",
            cwe_id="CWE-346",
            owasp_category="A01 访问控制失效",
            fix=FixSuggestion(
                generic="在 WebSocket 握手阶段校验 Origin 白名单，并引入一次性 ticket 鉴权。"
            ),
            reproduce_steps=[
                f"对 {endpoint} 发起握手，Header 带 Origin: {_HOSTILE_ORIGIN}",
                "服务端返回 101 Switching Protocols，说明未拒绝跨站来源",
            ],
        )


# --------------------------------------------------------------------------
# 2) 请求走私（帧边界歧义）
# --------------------------------------------------------------------------


def is_framing_rejected(status: int, text: str) -> bool:
    """判断服务端是否明确拒绝了 CL+TE 并存的歧义帧。

    只看错误语义，不看头字段名——正常响应里本来就会回显 Content-Length 头，
    把头字段名当标记会把"正常处理"误判成"已拒绝"，直接漏报。
    """
    if status in (400, 501):
        return True
    if status >= 400:
        return False
    lowered = (text or "").lower()
    markers = (
        "bad request",
        "invalid request",
        "not allowed",
        "smuggl",
        "conflicting",
        "不能同时",
        "非法请求",
    )
    return any(m in lowered for m in markers)


class RequestSmugglingDetector(BaseVulnDetector):
    """CL/TE 帧边界歧义探测。"""

    name = "request_smuggling"
    version = "1.0"
    supported_depths = ["deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        host, port, use_tls, _ = _split_target(context.url)
        if not host:
            return []

        # 4 字节分块体：合法的 chunked 终止符，长度明确，不带任何副作用
        body = b"0\r\n\r\n"
        path = urlparse(context.url).path or "/"

        raw = await _raw_exchange(
            host,
            port,
            use_tls,
            build_ambiguous_framing_request(path, host, body),
            timeout=6.0,
            max_bytes=16384,
        )
        status = _status_code(raw)
        if status == 0:
            return []  # 连不上 / 直接断连，不下结论
        text = raw.decode("iso-8859-1", errors="ignore")

        if is_framing_rejected(status, text):
            return []

        # 只要不是明确拒绝，就说明服务端对着两个互斥的头静默选了一个
        if status >= 400 and status not in (401, 403):
            return []

        return [
            Finding(
                title="请求同时接受 Content-Length 与 Transfer-Encoding（走私前置条件）",
                type="request_smuggling",
                severity="medium",
                description=(
                    "请求同时携带 Content-Length 与 Transfer-Encoding: chunked 时，"
                    "服务端没有按 RFC 7230 拒绝，而是静默按其中一种解析。"
                    "这类站点一旦被放在按另一个头解析的反向代理之后，就会形成 CL.TE / TE.CL "
                    "帧边界歧义：攻击者能把一段请求夹带进下一个用户的连接里，"
                    "造成越权请求、缓存投毒或绕过访问控制。"
                    "本条只证明服务端没有拒绝该歧义帧，是否可实际利用取决于前置代理的实现，需人工复核。"
                ),
                url=context.url,
                location=VulnLocation(
                    url=context.url,
                    parameter="Content-Length / Transfer-Encoding",
                    parameter_type="header",
                    snippet=_status_line(raw),
                ),
                evidence=Evidence(
                    matched_signature="ambiguous_framing_accepted",
                    payload="Content-Length: 5\r\nTransfer-Encoding: chunked",
                    extra={
                        "issue_code": "ambiguous_framing_accepted",
                        "status_code": status,
                        "response_status_line": _status_line(raw),
                    },
                    response_raw=text[:2000],
                ),
                fix_suggestion=(
                    "在反向代理层直接拒绝同时带 Content-Length 与 Transfer-Encoding 的请求"
                    "（nginx 的 `proxy_http_version 1.1` 之外再加 `if` 判定，或升级到已修复版本），"
                    "并让前后端统一使用同一种帧解析方式。"
                ),
                confidence="medium",
                cwe_id="CWE-444",
                owasp_category="A05 安全配置错误",
                fix=FixSuggestion(generic="拒绝 CL+TE 并存的请求，前后端统一帧解析规则。"),
                reproduce_steps=[
                    f"用原始 socket 向 {context.url} 发送同时带 Content-Length 与 "
                    "Transfer-Encoding: chunked 的 POST",
                    f"服务端返回 {status}，未按 RFC 7230 拒绝该歧义帧",
                ],
            )
        ]


# --------------------------------------------------------------------------
# 3) 原型链污染
# --------------------------------------------------------------------------

_MARKER_KEY = "vs_polluted"


def random_probe_key() -> str:
    """每次探测用不同的随机顶层键，避免与服务端已有字段撞名。"""
    return f"vs_rnd_{secrets.token_hex(4)}"


def build_probe_bodies(token: str) -> list[tuple[str, dict[str, Any]]]:
    """构造差分探测体。

    返回 [(标签, body)]，第一条是对照组：
    - ``control``：随机未知顶层键，用来判断服务端是不是"提交什么就回显什么"；
    - ``__proto__`` / ``constructor.prototype``：把标记值塞进原型链的两种写法。

    三个 body 用同一个 token，才能做"同一个值放在不同位置"的差分。
    """
    return [
        ("control", {random_probe_key(): token}),
        ("__proto__", {"__proto__": {_MARKER_KEY: token}}),
        (
            "constructor.prototype",
            {"constructor": {"prototype": {_MARKER_KEY: token}}},
        ),
    ]


def pollution_verdict(control_reflected: bool, proto_reflected: bool) -> str | None:
    """根据差分结果给结论。

    - 对照组回显 → 服务端对任意未知键都原样写回，说明不了合并行为，不下结论；
    - 对照组不回显、原型链键回显 → 服务端顺着原型链把键合并进了对象；
    - 两者都不回显 → 无证据。
    """
    if proto_reflected and not control_reflected:
        return "proto_key_merged"
    return None


class PrototypePollutionDetector(BaseVulnDetector):
    """服务端对象合并是否接受原型链键。"""

    name = "prototype_pollution"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        client, owned = acquire_client(context)
        try:
            finding = await self._probe(client, context)
        finally:
            if owned:
                await client.aclose()
        return [finding] if finding else []

    async def _probe(
        self, client: httpx.AsyncClient, context: ScanContext
    ) -> Finding | None:
        token = f"vs{secrets.token_hex(6)}"
        bodies = build_probe_bodies(token)
        control_body = bodies[0][1]

        try:
            control = await client.post(
                context.url, json=control_body, timeout=8.0, follow_redirects=True
            )
        except Exception:
            return None
        if control.status_code in (401, 403, 404, 405, 501):
            return None
        control_reflected = token in control.text

        hit_label = ""
        hit_raw = ""
        for label, body in bodies[1:]:
            try:
                resp = await client.post(
                    context.url, json=body, timeout=8.0, follow_redirects=True
                )
            except Exception:
                continue
            if resp.status_code in (401, 403, 404, 405, 501):
                continue
            if token in resp.text:
                hit_label, hit_raw = label, resp.text[:1500]
                break

        if not pollution_verdict(control_reflected, bool(hit_label)):
            return None

        payload_text = json.dumps(bodies[1][1], ensure_ascii=False)
        description = (
            f"提交带 __proto__ 嵌套键的 JSON（写法 {hit_label}）后，响应里出现了标记值 {token}；"
            "以随机未知顶层键做对照时不回显同一个值，说明服务端是顺着原型链合并请求体，"
            "而不是逐字段取值。这类合并逻辑在 Node/JS 侧可以直接改写 Object.prototype，"
            "进而影响鉴权判断、模板渲染和下游任意对象的默认值。"
            "本条证明的是对象合并面存在，是否真的污染到全局原型需结合具体依赖复核。"
        )
        return Finding(
            title="服务端对象合并接受 __proto__ / constructor.prototype 键",
            type="prototype_pollution",
            severity="medium",
            description=description,
            url=context.url,
            location=VulnLocation(
                url=context.url,
                parameter="__proto__",
                parameter_type="body",
                snippet=hit_label,
            ),
            evidence=Evidence(
                matched_signature="proto_key_merged",
                payload=payload_text,
                extra={
                    "issue_code": "proto_key_merged",
                    "payload_style": hit_label,
                    "marker": token,
                    "control_reflected": control_reflected,
                },
                response_raw=hit_raw,
            ),
            fix_suggestion=(
                "对象合并前剔除 __proto__ / constructor / prototype 键（或改用 "
                "Object.create(null) 作为接收容器、升级到有原型污染防护的库版本），"
                "并避免把请求体直接深合并进全局配置或默认对象。"
            ),
            confidence="medium",
            cwe_id="CWE-1321",
            owasp_category="A03 注入",
            fix=FixSuggestion(generic="合并前过滤原型链键，使用无原型对象作为接收容器。"),
            reproduce_steps=[
                f"POST {context.url}，JSON body 为 {payload_text}",
                "响应中出现标记值，而随机未知键的对照组不回显（存在对象合并面）",
            ],
        )


def _origin(url: str) -> str:
    parsed = urlparse(url)
    return f"{parsed.scheme}://{parsed.netloc}"
