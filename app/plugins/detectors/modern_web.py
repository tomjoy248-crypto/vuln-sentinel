"""现代 Web 形态的漏洞检测插件。

补齐现有插件体系里完全没有覆盖的三类：

1. GraphQL 安全（`graphql_security`）——之前只在攻击面测绘里发现了 /graphql 路由，
   没有验证内省是否开启、字段建议是否泄露、批量查询是否受限；
2. Host 头注入（`host_header_injection`）——之前没有任何 Host / X-Forwarded-Host 探测，
   而这是缓存投毒和密码重置链接投毒的入口；
3. NoSQL 注入（`nosql_injection`）——之前只有 SQLi，MongoDB 风格的 `$ne` 绕过完全空缺。

判定原则：所有结论都要求"唯一随机标记"或"状态码跃迁"作为证据，不做纯关键字猜测。
"""

from __future__ import annotations

import json
import logging
import re
import secrets
from typing import Any
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

import httpx

from app.plugins import (
    BaseVulnDetector,
    Evidence,
    Finding,
    FixSuggestion,
    ScanContext,
    VulnLocation,
)
from app.plugins.detectors._client import TTLCache, acquire_client, with_headers

logger = logging.getLogger("vuln_sentinel.plugins.modern_web")

# GraphQL 端点判定按 origin 缓存：深扫时同一站点的十几个端点共用一份结论，
# 避免对每个端点重复发 5 次探测请求。Host 头注入按 URL 判定（不同路由可能行为不同），
# 只做 2 次请求，不缓存。
_ENDPOINT_CACHE = TTLCache(maxsize=128, ttl=300.0)

_GRAPHQL_PATHS = ("/graphql", "/api/graphql", "/v1/graphql", "/gql", "/query", "/graphiql")
_GRAPHQL_TYPENAME = {"query": "{ __typename }"}
_GRAPHQL_INTROSPECTION = {
    "query": "query VsIntrospect { __schema { queryType { name } types { name kind } } }"
}
_GRAPHQL_BAD_FIELD = {"query": "{ vs_sentinel_field_9f3c_not_exist }"}
_GRAPHQL_BATCH = [{"query": "{ __typename }"}, {"query": "{ __typename }"}]

_NOSQL_PAYLOADS: tuple[tuple[str, Any], ...] = (
    ('{"$ne":null}', '{"$ne":null}'),
    ('{"$gt":""}', '{"$gt":""}'),
    ('{"$regex":".*"}', '{"$regex":".*"}'),
    ('[$ne]=1', '[$ne]=1'),
)

_FAIL_MARKERS = (
    "invalid",
    "incorrect",
    "failed",
    "failure",
    "unauthorized",
    "forbidden",
    "denied",
    "not found",
    "密码错误",
    "用户名或密码",
    "登录失败",
    "认证失败",
    "无权限",
)
_SUCCESS_MARKERS = (
    "access_token",
    "accesstoken",
    "refresh_token",
    '"success":true',
    '"success": true',
    '"token"',
    "dashboard",
    "welcome",
    "登录成功",
    "认证成功",
)


# --------------------------------------------------------------------------
# GraphQL
# --------------------------------------------------------------------------


def looks_like_graphql(status: int, text: str) -> bool:
    """判断响应是否真的来自 GraphQL 端点。

    要求返回 JSON 且结构符合 GraphQL 规范（data.__typename 或 errors[].message），
    避免把普通登录接口误判成 GraphQL。
    """
    if not text:
        return False
    try:
        payload = json.loads(text)
    except Exception:
        return False
    if isinstance(payload, dict):
        if "__typename" in text:
            return True
        errors = payload.get("errors")
        if isinstance(errors, list):
            for item in errors:
                message = str(item.get("message", "")) if isinstance(item, dict) else str(item)
                if "graphql" in message.lower() or "syntax error" in message.lower():
                    return True
    if isinstance(payload, list):
        return any(isinstance(x, dict) and "data" in x for x in payload)
    return False


def introspection_enabled(text: str) -> tuple[bool, int, str]:
    """返回 (是否开启内省, 类型数量, queryType 名称)。"""
    try:
        payload = json.loads(text)
    except Exception:
        return False, 0, ""
    if not isinstance(payload, dict):
        return False, 0, ""
    schema = (payload.get("data") or {}).get("__schema")
    if not isinstance(schema, dict):
        return False, 0, ""
    types = schema.get("types") or []
    query_type = schema.get("queryType") or {}
    name = query_type.get("name") if isinstance(query_type, dict) else ""
    return True, len(types), str(name or "")


def has_field_suggestion(text: str) -> bool:
    lowered = (text or "").lower()
    return "did you mean" in lowered or '"suggestions"' in lowered


def is_batch_response(text: str) -> bool:
    try:
        payload = json.loads(text)
    except Exception:
        return False
    return isinstance(payload, list) and len(payload) >= 2


class GraphQLSecurityDetector(BaseVulnDetector):
    """GraphQL 端点安全检测。"""

    name = "graphql_security"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        client, owned = acquire_client(context)
        try:
            endpoint = await self._locate_endpoint(client, context)
            if not endpoint:
                return []
            findings: list[Finding] = []
            introspection = await self._check_introspection(client, endpoint, context)
            if introspection:
                findings.append(introspection)
            suggestion = await self._check_field_suggestion(client, endpoint, context)
            if suggestion:
                findings.append(suggestion)
            batching = await self._check_batching(client, endpoint, context)
            if batching:
                findings.append(batching)
            return findings
        except Exception as exc:
            logger.debug("graphql_security detector failed: %s", exc)
            return []
        finally:
            if owned:
                await client.aclose()

    async def _locate_endpoint(
        self, client: httpx.AsyncClient, context: ScanContext
    ) -> str:
        origin = _origin(context.url)
        cached = _ENDPOINT_CACHE.get(origin)
        if cached is not None:
            return str(cached)
        candidates: list[str] = []
        if "graphql" in context.url.lower() or context.url.lower().rstrip("/").endswith("/gql"):
            candidates.append(context.url)
        for path in _GRAPHQL_PATHS:
            candidate = f"{origin}{path}"
            if candidate not in candidates:
                candidates.append(candidate)
        for candidate in candidates[:5]:
            try:
                resp = await client.post(
                    candidate,
                    json=_GRAPHQL_TYPENAME,
                    timeout=8.0,
                    follow_redirects=True,
                )
            except Exception:
                continue
            if resp.status_code >= 400 and not resp.text:
                continue
            if looks_like_graphql(resp.status_code, resp.text):
                _ENDPOINT_CACHE.set(origin, candidate)
                return candidate
        _ENDPOINT_CACHE.set(origin, "")
        return ""

    async def _check_introspection(
        self, client: httpx.AsyncClient, endpoint: str, context: ScanContext
    ) -> Finding | None:
        try:
            resp = await client.post(
                endpoint, json=_GRAPHQL_INTROSPECTION, timeout=10.0, follow_redirects=True
            )
        except Exception:
            return None
        enabled, type_count, query_type = introspection_enabled(resp.text)
        if not enabled:
            return None
        return _graphql_finding(
            endpoint=endpoint,
            context=context,
            title="GraphQL 内省（Introspection）对外开启",
            severity="medium",
            description=(
                f"未鉴权即可拉取完整 schema：共 {type_count} 个类型，根查询类型 {query_type or '未知'}。"
                "攻击者据此可枚举全部字段与参数，直接缩小构造恶意查询的范围。"
            ),
            code="graphql_introspection_enabled",
            extra={"type_count": type_count, "query_type": query_type},
            fix_suggestion=(
                "生产环境关闭内省：Apollo Server 设 introspection: false；"
                "或按角色做查询白名单/持久化查询（APQ）。"
            ),
            response_raw=resp.text[:3000],
            cwe="CWE-200",
        )

    async def _check_field_suggestion(
        self, client: httpx.AsyncClient, endpoint: str, context: ScanContext
    ) -> Finding | None:
        try:
            resp = await client.post(
                endpoint, json=_GRAPHQL_BAD_FIELD, timeout=8.0, follow_redirects=True
            )
        except Exception:
            return None
        if not has_field_suggestion(resp.text):
            return None
        return _graphql_finding(
            endpoint=endpoint,
            context=context,
            title="GraphQL 字段建议泄露内部字段名",
            severity="low",
            description=(
                "传入不存在的字段时，服务端返回 'Did you mean …' 建议，"
                "即使关闭内省也能被用于逐字爆破真实字段名。"
            ),
            code="graphql_field_suggestion",
            extra={"hint": "响应包含 Did you mean / suggestions"},
            fix_suggestion="关闭字段建议（如 Apollo 的 includeStacktraceInErrorResponses 与 suggestion 配置），统一返回泛化错误。",
            response_raw=resp.text[:2000],
            cwe="CWE-209",
        )

    async def _check_batching(
        self, client: httpx.AsyncClient, endpoint: str, context: ScanContext
    ) -> Finding | None:
        try:
            resp = await client.post(
                endpoint, json=_GRAPHQL_BATCH, timeout=8.0, follow_redirects=True
            )
        except Exception:
            return None
        if not is_batch_response(resp.text):
            return None
        return _graphql_finding(
            endpoint=endpoint,
            context=context,
            title="GraphQL 允许数组批量查询（可绕过速率限制）",
            severity="low",
            description=(
                "一次 POST 提交 JSON 数组即被执行多条查询，"
                "可把暴力破解/枚举请求压缩进单个 HTTP 请求，绕过基于请求数的限流。"
            ),
            code="graphql_batching_allowed",
            extra={"batch_size": 2},
            fix_suggestion="禁用数组批量查询，或按实际执行次数计费限流。",
            response_raw=resp.text[:2000],
            cwe="CWE-770",
        )


def _graphql_finding(
    *,
    endpoint: str,
    context: ScanContext,
    title: str,
    severity: str,
    description: str,
    code: str,
    extra: dict[str, Any],
    fix_suggestion: str,
    response_raw: str,
    cwe: str,
) -> Finding:
    return Finding(
        title=title,
        type="graphql_security",
        severity=severity,
        description=description,
        url=endpoint,
        location=VulnLocation(
            url=endpoint, parameter="query", parameter_type="body", snippet=code
        ),
        evidence=Evidence(
            matched_signature=code,
            payload=str(extra),
            extra={"issue_code": code, "endpoint": endpoint, **extra},
            response_raw=response_raw,
        ),
        fix_suggestion=fix_suggestion,
        confidence="high",
        cwe_id=cwe,
        owasp_category="A01 访问控制失效",
        fix=FixSuggestion(generic=fix_suggestion),
        reproduce_steps=[
            f"POST {endpoint}，Content-Type: application/json",
            f"请求体与判定依据见证据字段（issue={code}）",
        ],
    )


# --------------------------------------------------------------------------
# Host 头注入
# --------------------------------------------------------------------------


def find_reflections(
    body: str, host: str, headers: dict[str, str]
) -> list[str]:
    """在响应里找探测用随机主机名的出现位置。

    只认带随机前缀的完整主机名，普通页面回显不会命中。
    """
    hits: list[str] = []
    only = {k.lower(): v for k, v in (headers or {}).items()}
    location = only.get("location", "")
    if location and host in location:
        hits.append("Location")
    text = body or ""
    if f"http://{host}" in text or f"https://{host}" in text:
        hits.append("absolute_url")
    elif re.search(r"(?<!:)//" + re.escape(host), text):
        # 协议相对 URL（//host/path）单独记，避免和 https://host 重复命中
        hits.append("protocol_relative_url")
    if not hits and host in text:
        hits.append("body_raw")
    return hits


class HostHeaderInjectionDetector(BaseVulnDetector):
    """Host 头 / X-Forwarded-Host 注入检测。"""

    name = "host_header_injection"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        marker = f"vsprobe{secrets.token_hex(4)}.invalid"
        client, owned = acquire_client(context)
        try:
            findings: list[Finding] = []
            for header_name, issue_code in (
                ("Host", "host_header_injection"),
                ("X-Forwarded-Host", "xfh_header_injection"),
            ):
                finding = await self._probe(client, context, header_name, marker, issue_code)
                if finding:
                    findings.append(finding)
            return findings
        except Exception as exc:
            logger.debug("host_header_injection detector failed: %s", exc)
            return []
        finally:
            if owned:
                await client.aclose()

    async def _probe(
        self,
        client: httpx.AsyncClient,
        context: ScanContext,
        header_name: str,
        marker: str,
        issue_code: str,
    ) -> Finding | None:
        headers = dict(context.headers or {})
        headers[header_name] = marker
        try:
            resp = await client.get(
                context.url, timeout=8.0, follow_redirects=False, headers=headers
            )
        except Exception:
            return None
        hits = find_reflections(resp.text or "", marker, dict(resp.headers))
        if not hits:
            return None
        # 服务端直接拒绝异常 Host（4xx）说明有校验，不算可利用
        if resp.status_code >= 400 and "Location" not in hits:
            return None

        redirect = "Location" in hits
        severity = "high" if redirect else "medium"
        vector_zh = "Host" if header_name == "Host" else "X-Forwarded-Host"
        return Finding(
            title=(
                f"{vector_zh} 头被反射到响应（可导致缓存投毒/重置链接投毒）"
                if redirect
                else f"{vector_zh} 头被回显到页面"
            ),
            type="host_header_injection",
            severity=severity,
            description=(
                f"把 {vector_zh} 改为随机域名 {marker} 后，服务端在 "
                f"{'、'.join(hits)} 中原样使用了该值（HTTP {resp.status_code}）。"
                "若前置缓存或密码重置逻辑依赖请求头生成链接，攻击者可污染缓存、"
                "或把重置链接指向自己的域名窃取令牌。"
            ),
            url=context.url,
            location=VulnLocation(
                url=context.url,
                parameter=header_name,
                parameter_type="header",
                snippet=f"{header_name}: {marker}",
            ),
            evidence=Evidence(
                payload=f"{header_name}: {marker}",
                matched_signature=",".join(hits),
                request_raw=f"GET {context.url}\n{header_name}: {marker}",
                response_raw=(resp.text or "")[:2000],
                extra={
                    "issue_code": issue_code,
                    "reflected_in": hits,
                    "status_code": resp.status_code,
                    "location": resp.headers.get("location", ""),
                },
            ),
            fix_suggestion=(
                "用服务端配置的固定域名生成所有绝对链接和重定向，不要读取请求头；"
                "在入口层只接受白名单 Host，并让缓存键包含 Host。"
            ),
            confidence="high",
            cwe_id="CWE-644",
            owasp_category="A05 安全配置错误",
            fix=FixSuggestion(
                generic="固定对外域名，禁止用 Host/X-Forwarded-Host 生成链接与重定向目标。",
                by_platform={
                    "nginx": (
                        "server {\n"
                        "    server_name example.com;\n"
                        "    if ($host !~ ^(example\\.com|www\\.example\\.com)$) { return 444; }\n"
                        "}"
                    ),
                    "express": "app.set('trust proxy', false);  // 或严格配置 trust proxy 白名单",
                },
            ),
            reproduce_steps=[
                f"curl -H '{header_name}: {marker}' {context.url}",
                f"观察响应 {', '.join(hits)} 中是否出现 {marker}",
            ],
            references=[
                "https://portswigger.net/web-security/host-header",
                "https://cwe.mitre.org/data/definitions/644.html",
            ],
        )


# --------------------------------------------------------------------------
# NoSQL 注入
# --------------------------------------------------------------------------


def looks_failed(status: int, body: str) -> bool:
    """基线请求是否明显"被拒绝"。只有被拒绝的场景才谈得上绕过。"""
    if status in (400, 401, 403):
        return True
    lowered = (body or "").lower()
    return any(marker in lowered for marker in _FAIL_MARKERS)


def looks_bypassed(status: int, body: str, baseline_status: int) -> bool:
    """注入后是否出现"认证通过 / 数据返回"的跃迁。"""
    if status >= 400:
        return False
    lowered = (body or "").lower()
    if any(marker in lowered for marker in _FAIL_MARKERS):
        return False
    if any(marker in lowered for marker in _SUCCESS_MARKERS):
        return True
    # 状态码从 4xx 跃迁到 2xx，且响应体明显变长，也视为绕过
    if baseline_status in (400, 401, 403) and status == 200 and len(body or "") > 200:
        return True
    return False


class NoSQLInjectionDetector(BaseVulnDetector):
    """NoSQL（MongoDB 风格操作符）注入检测。"""

    name = "nosql_injection"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        client, owned = acquire_client(context)
        try:
            findings: list[Finding] = []
            findings.extend(await self._scan_query_params(client, context))
            if not findings:
                findings.extend(await self._scan_json_body(client, context))
            return findings
        except Exception as exc:
            logger.debug("nosql_injection detector failed: %s", exc)
            return []
        finally:
            if owned:
                await client.aclose()

    async def _scan_query_params(
        self, client: httpx.AsyncClient, context: ScanContext
    ) -> list[Finding]:
        parsed = urlparse(context.url)
        if not parsed.query:
            return []
        params = parse_qs(parsed.query, keep_blank_values=True)
        if not params:
            return []
        try:
            baseline = await client.get(context.url, timeout=8.0, headers=with_headers(context))
        except Exception:
            return []
        if not looks_failed(baseline.status_code, baseline.text):
            return []

        findings: list[Finding] = []
        for param in list(params)[:3]:
            for payload_text, payload_value in _NOSQL_PAYLOADS:
                mutated = {k: (v[0] if v else "") for k, v in params.items()}
                mutated[param] = payload_value
                test_url = urlunparse(parsed._replace(query=urlencode(mutated, safe='')))
                try:
                    resp = await client.get(test_url, timeout=8.0, headers=with_headers(context))
                except Exception:
                    continue
                if not looks_bypassed(resp.status_code, resp.text, baseline.status_code):
                    continue
                # 同一端点确认一次即可：多参数都能注入属于同一个缺陷，
                # 逐个出一堆 finding 只会在报告里刷屏。
                findings.append(
                    _nosql_finding(
                        context,
                        test_url=test_url,
                        param=param,
                        payload=payload_text,
                        baseline_status=baseline.status_code,
                        status=resp.status_code,
                        param_type="query",
                        response_raw=resp.text[:2000],
                    )
                )
                return findings
        return findings

    async def _scan_json_body(
        self, client: httpx.AsyncClient, context: ScanContext
    ) -> list[Finding]:
        raw = (context.body or "").strip()
        if not raw.startswith("{"):
            return []
        try:
            body = json.loads(raw)
        except Exception:
            return []
        if not isinstance(body, dict) or not body:
            return []
        # 起始请求可能是 PATCH / PUT（改资料的接口几乎都不是 POST）。硬写 post 会把
        # 方法改掉，服务端直接 405，「参数被当查询条件」这件事就测不到了。
        method = (context.method or "POST").upper()
        if method in ("GET", "HEAD"):
            method = "POST"
        try:
            baseline = await client.request(
                method, context.url, json=body, timeout=8.0, headers=with_headers(context)
            )
        except Exception:
            return []
        baseline_status = baseline.status_code
        if not looks_failed(baseline_status, baseline.text):
            # 起始请求本来就能成功（比如入口给的是正确口令），那它当不了基线。
            # 自己造一个错误凭据基线：接口必须对它说「不」，后续的放行才有意义。
            junk = {key: f"vs_no_such_{secrets.token_hex(4)}" for key in body}
            try:
                negative = await client.request(
                    method, context.url, json=junk, timeout=8.0, headers=with_headers(context)
                )
            except Exception:
                return []
            if not looks_failed(negative.status_code, negative.text):
                return []
            baseline_status = negative.status_code

        for key in list(body)[:3]:
            for payload_text, payload_value in _NOSQL_PAYLOADS[:2]:
                mutated = dict(body)
                mutated[key] = json.loads(payload_value)
                try:
                    resp = await client.request(
                        method, context.url, json=mutated, timeout=8.0, headers=with_headers(context)
                    )
                except Exception:
                    continue
                if not looks_bypassed(resp.status_code, resp.text, baseline_status):
                    continue
                return [
                    _nosql_finding(
                        context,
                        test_url=context.url,
                        param=key,
                        payload=json.dumps({key: mutated[key]}),
                        baseline_status=baseline_status,
                        status=resp.status_code,
                        param_type="body",
                        response_raw=resp.text[:2000],
                    )
                ]
        return []


def _nosql_finding(
    context: ScanContext,
    *,
    test_url: str,
    param: str,
    payload: str,
    baseline_status: int,
    status: int,
    param_type: str,
    response_raw: str,
) -> Finding:
    return Finding(
        title="NoSQL 注入（操作符注入绕过校验）",
        type="nosql_injection",
        severity="high",
        description=(
            f"参数 {param} 注入 {payload} 后，响应从 HTTP {baseline_status} 变为 "
            f"HTTP {status} 并返回正常业务内容，说明查询条件被操作符接管。"
            "典型后果是登录绕过与全量数据读取。"
        ),
        url=test_url,
        location=VulnLocation(
            url=test_url,
            parameter=param,
            parameter_type=param_type,
            snippet=f"{param}={payload}",
        ),
        evidence=Evidence(
            payload=payload,
            matched_signature=f"{baseline_status}->{status}",
            request_raw=f"GET/POST {test_url}",
            response_raw=response_raw,
            extra={
                "issue_code": "nosql_operator_injection",
                "baseline_status": baseline_status,
                "injected_status": status,
            },
        ),
        fix_suggestion=(
            "对进入查询的输入做类型强校验：只接受字符串/数字，显式拒绝对象与以 $ 开头的键；"
            "使用 ODM 的 schema 校验（如 mongoose 严格模式）并禁用未过滤的 req.body/req.query 直传。"
        ),
        confidence="high",
        cwe_id="CWE-943",
        owasp_category="A03 注入攻击",
        fix=FixSuggestion(
            generic="拒绝对象型参数，过滤 $ 开头的操作符键，禁止把请求参数直接当查询条件。",
            by_platform={
                "express": (
                    "// 禁止原型/操作符注入\n"
                    "app.use((req, res, next) => {\n"
                    "  if (req.body && typeof req.body === 'object') {\n"
                    "    for (const k of Object.keys(req.body)) {\n"
                    "      if (k.startsWith('$') || k.includes('.')) return res.status(400).end();\n"
                    "    }\n"
                    "  }\n"
                    "  next();\n"
                    "});"
                ),
                "fastapi": (
                    "class LoginIn(BaseModel):\n"
                    "    username: str\n"
                    "    password: str  # 显式类型，Pydantic 会自动拒绝 dict/list"
                ),
            },
        ),
        reproduce_steps=[
            f"基线：原样请求 {test_url}，得到 HTTP {baseline_status}",
            f"注入：把 {param} 换成 {payload}",
            f"观察：返回 HTTP {status} 且响应体正常，判定注入成功",
        ],
        references=[
            "https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/07-Input_Validation_Testing/05-Testing_for_NoSQL_Injection",
            "https://cwe.mitre.org/data/definitions/943.html",
        ],
    )


def _origin(url: str) -> str:
    parsed = urlparse(url)
    return f"{parsed.scheme}://{parsed.netloc}"
