"""SRC 扫描器插件适配器。

将 src_scanner.py 中已有的检测函数包装为 BaseVulnDetector 插件，
使旧检测能力接入新的插件化调度体系，同时保留原有逻辑与测试兼容性。
"""

from __future__ import annotations

from typing import Any
from urllib.parse import parse_qs, parse_qsl, urlencode, urljoin, urlparse

import httpx

from app.plugins import (
    BaseVulnDetector,
    Evidence,
    Finding,
    FixSuggestion,
    ScanContext,
    VulnLocation,
)
from app.plugins._compat import old_finding_to_finding

_SSTI_PAYLOADS: list[tuple[str, str]] = [
    ("{{'vuln' ~ '-' ~ 'sentinel' ~ '-' ~ 'probe'}}", "vuln-sentinel-probe"),
    ("{{'vuln' + '-' + 'sentinel' + '-' + 'probe'}}", "vuln-sentinel-probe"),
    ("<%= 'vuln' + '-' + 'sentinel' + '-' + 'probe' %>", "vuln-sentinel-probe"),
    ("${7*7}", "49"),
]


def _extract_params(url: str, body: str = "") -> dict[str, list[str]]:
    params: dict[str, list[str]] = {}
    parsed = urlparse(url)
    for key, values in parse_qs(parsed.query, keep_blank_values=True).items():
        params.setdefault(key, []).extend(values)
    if body and "=" in body and not body.lstrip().startswith("{"):
        for key, values in parse_qs(body, keep_blank_values=True).items():
            params.setdefault(key, []).extend(values)
    return params


def _build_test_url(
    base_url: str,
    params: dict[str, list[str]],
    target_param: str,
    payload: str,
) -> str:
    merged = {key: (values[0] if values else "") for key, values in params.items()}
    merged[target_param] = payload
    return f"{base_url}?{urlencode(merged, safe='')}" if merged else base_url


class SSTIDetector(BaseVulnDetector):
    """模板注入检测插件。"""

    name = "ssti"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        params = _extract_params(context.url, context.body or "")
        if not params:
            return []

        findings: list[Finding] = []
        try:
            async with httpx.AsyncClient(
                timeout=8.0,
                follow_redirects=True,
                headers=context.headers or None,
            ) as client:
                baseline_body = ""
                try:
                    baseline_resp = await client.get(context.url)
                    baseline_body = baseline_resp.text.lower()
                except Exception:
                    pass

                for param in list(params)[:3]:
                    for payload, marker in _SSTI_PAYLOADS:
                        test_url = _build_test_url(context.url, params, param, payload)
                        try:
                            resp = await client.get(test_url)
                        except Exception:
                            continue
                        body = resp.text.lower()
                        if (
                            marker.lower() in body
                            and payload.lower() not in body
                            and body != baseline_body
                        ):
                            findings.append(
                                Finding(
                                    title="模板注入漏洞（SSTI）",
                                    type="ssti",
                                    severity="high",
                                    description=f"参数 '{param}' 的模板表达式被渲染，疑似存在模板注入。",
                                    url=test_url,
                                    location=VulnLocation(
                                        url=test_url,
                                        parameter=param,
                                        parameter_type="query",
                                        snippet="模板表达式渲染结果",
                                    ),
                                    evidence=Evidence(
                                        extra={
                                            "payload": payload,
                                            "rendered_marker": marker,
                                            "baseline_present": bool(baseline_body),
                                        },
                                        payload=payload,
                                        response_raw=body[:4000],
                                    ),
                                    fix_suggestion="不要将用户输入拼接进模板表达式；所有显示内容都应作为纯文本输出并启用默认转义。",
                                    confidence="high",
                                    owasp_category="A03 注入攻击",
                                    cwe_id="CWE-94",
                                    fix=FixSuggestion(
                                        generic="禁止将用户输入拼接进模板表达式，并对输出做默认转义。",
                                    ),
                                )
                            )
        except Exception:
            return findings
        return findings


class SQLiDetector(BaseVulnDetector):
    """SQL 注入检测插件。"""

    name = "sqli"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_sqli_src

        raw = await detect_sqli_src(context.url, context.headers)
        return [old_finding_to_finding(r) for r in raw]


class ReflectedXSSDetector(BaseVulnDetector):
    """反射型 XSS 检测插件。"""

    name = "reflected_xss"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_xss_src

        raw = await detect_xss_src(context.url, context.headers)
        return [old_finding_to_finding(r) for r in raw]


class InfoLeakDetector(BaseVulnDetector):
    """敏感信息泄露检测插件。"""

    name = "info_leak"
    version = "1.0"
    supported_depths = ["quick", "standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_info_leak_src

        raw = await detect_info_leak_src(
            context.url,
            context.headers,
            context.html or context.body or None,
            offline=context.offline,
        )
        return [old_finding_to_finding(r) for r in raw]


class CSRFDetector(BaseVulnDetector):
    """CSRF 检测插件。"""

    name = "csrf"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from main import detect_csrf_forms

        raw = await detect_csrf_forms(context.url)
        return [old_finding_to_finding(r) for r in raw]


class SensitivePathDetectorPlugin(BaseVulnDetector):
    """敏感路径检测插件。"""

    name = "sensitive_path"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import (
            SENSITIVE_CONFIG_SUFFIXES,
            SENSITIVE_CONTENT_MARKERS,
            SENSITIVE_PATHS,
            _looks_like_fallback_page,
        )

        sensitive_paths = SENSITIVE_PATHS
        config_suffixes = SENSITIVE_CONFIG_SUFFIXES
        markers = SENSITIVE_CONTENT_MARKERS
        findings: list[Finding] = []
        origin = f"{urlparse(context.url).scheme}://{urlparse(context.url).netloc}"
        try:
            async with httpx.AsyncClient(follow_redirects=True, headers=context.headers or None) as client:
                for rel_path in sensitive_paths:
                    try:
                        resp = await client.get(urljoin(origin, rel_path), timeout=8.0)
                    except Exception:
                        continue
                    body = resp.text.lower()
                    if resp.status_code != 200 or not body:
                        continue
                    # SPA 路由兜底页：任何路径都 200 吐首页 HTML，那不是配置暴露
                    if _looks_like_fallback_page(
                        resp.headers.get("content-type", ""), resp.text or ""
                    ):
                        continue
                    if not any(marker in body for marker in markers):
                        continue
                    finding_type = "sensitive_config_exposure" if rel_path.lower().endswith(config_suffixes) else "sensitive_path"
                    title = "敏感配置暴露" if finding_type == "sensitive_config_exposure" else "敏感路径暴露"
                    severity = "high" if finding_type == "sensitive_config_exposure" else "medium"
                    findings.append(
                        Finding(
                            title=title,
                            type=finding_type,
                            severity=severity,
                            description=f"可直接访问敏感路径 {rel_path}，可能泄露配置、密钥或源码信息。",
                            url=urljoin(origin, rel_path),
                            location=VulnLocation(
                                url=urljoin(origin, rel_path),
                                parameter=rel_path,
                                parameter_type="path",
                                snippet=rel_path,
                            ),
                            evidence=Evidence(extra={"path": rel_path, "status_code": resp.status_code}, response_raw=body[:4000]),
                            fix_suggestion="限制这些文件的 Web 访问权限，并确保仓库中不包含明文密钥或配置。",
                            confidence="high",
                            owasp_category="A01 访问控制失效",
                            cwe_id="CWE-200",
                            fix=FixSuggestion(generic="不要让配置文件、密钥文件和源码备份暴露在 Web 根目录。"),
                        )
                    )
        except Exception:
            return findings
        return findings


class OutdatedComponentDetector(BaseVulnDetector):
    """过时组件检测插件。"""

    name = "outdated_component"
    version = "1.0"
    supported_depths = ["quick", "standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_outdated_components_src

        raw = await detect_outdated_components_src(
            context.url,
            context.headers,
            context.html or context.body or None,
            offline=context.offline,
        )
        return [old_finding_to_finding(r) for r in raw]


class BrokenAccessControlDetector(BaseVulnDetector):
    """越权访问检测插件。"""

    name = "broken_access_control"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_broken_access_control_src

        raw = await detect_broken_access_control_src(context.url)
        return [old_finding_to_finding(r) for r in raw]


class SSRFDetector(BaseVulnDetector):
    """SSRF 检测插件。"""

    name = "ssrf"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_ssrf_src

        raw = await detect_ssrf_src(context.url, context.headers)
        return [old_finding_to_finding(r) for r in raw]


class IDORDetector(BaseVulnDetector):
    """横向越权（IDOR）。

    旧实现有两处硬伤，靶场 6 关里这关一直报 0 条：

    1. 只认 query 里叫 ``id`` / ``uid`` 的参数。现实和靶场里大量接口把主键放在
       路径段上（``/api/orders/1001``），这类接口一个都扫不到。
    2. 请求不带认证头。需要登录的接口直接 401，检测器「跑过了」但什么都没测到。

    判据也换了。原来是「相邻 id 返回的页面相似度 ≥ 0.92 就算风险」——公开的商品
    列表、新闻详情、文档页全都满足这一条，等于给所有 REST 接口都报一条。现在只认
    一种证据：**响应里的归属字段发生了跨用户跳变**。也就是先记下基线里「这条数据
    属于谁」，换成相邻 id 后归来的人变了，而且新的归属值不等于我们请求的那个 id
    （否则只是回显），这才说明服务端没做对象级鉴权。
    """

    name = "idor"
    version = "2.0"
    supported_depths = ["standard", "deep"]

    # 归属字段：这些 key 的值代表「这条数据是谁的」。命中其中之一才谈得上越权。
    _OWNER_KEYS = (
        "owner_id",
        "ownerid",
        "owner",
        "user_id",
        "userid",
        "uid",
        "account_id",
        "author_id",
        "member_id",
        "customer_id",
        "tenant_id",
        "created_by",
        "owner_user_id",
    )

    async def detect(self, context: ScanContext) -> list[Finding]:
        from app.plugins.detectors._client import with_headers

        variants = self._id_variants(context.url)
        if not variants:
            return []

        headers = with_headers(context, {"Accept": "application/json, text/html;q=0.9, */*;q=0.8"})
        try:
            async with httpx.AsyncClient(follow_redirects=True, headers=headers) as client:
                try:
                    baseline = await client.get(context.url, timeout=8.0)
                except Exception:
                    return []
                if baseline.status_code != 200:
                    return []
                base_owners = self._owners(baseline)
                if not base_owners:
                    # 响应里没有归属字段：这个接口要么不返回数据，要么跟身份无关。
                    # 没有可判断的证据，宁可不报，也不拿"页面相似"去猜。
                    return []

                for alt_url, current_id in variants:
                    try:
                        resp = await client.get(alt_url, timeout=8.0)
                    except Exception:
                        continue
                    if resp.status_code != 200:
                        continue
                    owners = self._owners(resp)
                    # 归属值等于这次请求的主键时，很可能只是把 id 回显了一遍
                    # （/users/1002 返回 {"user_id":1002}），不能算越权证据。
                    foreign = [
                        value
                        for value in owners
                        if value not in base_owners and str(value) != str(current_id)
                    ]
                    if not foreign:
                        continue
                    return [
                        self._finding(context, alt_url, current_id, base_owners, foreign, resp)
                    ]
        except Exception:
            return []
        return []

    @staticmethod
    def _owners(resp: httpx.Response) -> set[Any]:
        """从 JSON 响应里挑出归属字段的值。非 JSON 一律视为无证据。"""
        try:
            payload = resp.json()
        except Exception:
            return set()
        found: set[Any] = set()
        stack: list[Any] = [payload]
        depth = 0
        while stack and depth < 200:
            depth += 1
            node = stack.pop()
            if isinstance(node, dict):
                for key, value in node.items():
                    if key.lower().replace("-", "_") in IDORDetector._OWNER_KEYS and isinstance(
                        value, (int, str)
                    ):
                        found.add(value)
                    elif isinstance(value, (dict, list)):
                        stack.append(value)
            elif isinstance(node, list):
                stack.extend(node[:20])
        return found

    @staticmethod
    def _id_variants(url: str) -> list[tuple[str, str]]:
        """把 URL 里的数字标识换成相邻值，返回 [(变体URL, 变体里用的那个 id)]。

        路径段优先：``/api/orders/1001`` 比 ``?id=1001`` 更常见，也更不容易误伤
        （query 里的数字可能是 page/limit 这类分页参数，改了只会翻页）。
        """
        parsed = urlparse(url)
        variants: list[tuple[str, str]] = []

        segments = parsed.path.split("/")
        for index, segment in enumerate(segments):
            if not segment.isdigit() or len(segment) > 12:
                continue
            # 只有 ID 段才值得换：前后都是纯数字、且不是版本号（v1/v2 通常带字母）
            base = int(segment)
            for offset in (1, 2, 3, 10):
                mutated = list(segments)
                mutated[index] = str(base + offset)
                variants.append(
                    (parsed._replace(path="/".join(mutated)).geturl(), str(base + offset))
                )
            if variants:
                return variants

        if parsed.query:
            pairs = parse_qsl(parsed.query, keep_blank_values=True)
            for index, (key, value) in enumerate(pairs):
                if not value.isdigit() or len(value) > 12:
                    continue
                if key.lower() not in (
                    "id",
                    "uid",
                    "user_id",
                    "order_id",
                    "item_id",
                    "doc_id",
                    "file_id",
                    "account_id",
                    "pid",
                ):
                    continue
                for offset in (1, 2, 3, 10):
                    mutated = list(pairs)
                    mutated[index] = (key, str(int(value) + offset))
                    variants.append(
                        (
                            parsed._replace(query=urlencode(mutated)).geturl(),
                            str(int(value) + offset),
                        )
                    )
                break
        return variants

    @staticmethod
    def _finding(
        context: ScanContext,
        alt_url: str,
        requested_id: str,
        base_owners: set[Any],
        foreign: list[Any],
        resp: httpx.Response,
    ) -> Finding:
        return Finding(
            title="水平越权：换个编号就读到了别人的数据",
            type="idor",
            severity="high",
            description=(
                f"`{urlparse(context.url).path}` 把资源主键直接暴露在地址里，服务端只校验"
                f"「登录了」、不校验「这条数据是不是你的」。把编号从 `{requested_id}` 换成"
                f"`{urlparse(alt_url).path.rsplit('/', 1)[-1]}` 后，响应里的归属字段从 "
                f"`{sorted(map(str, base_owners))}` 变成了 `{sorted(map(str, foreign))}`，"
                "而我们用的还是同一个身份。"
            ),
            url=alt_url,
            location=VulnLocation(
                url=alt_url,
                parameter="id",
                parameter_type="path",
                snippet=urlparse(alt_url).path,
            ),
            evidence=Evidence(
                extra={
                    "baseline_owner": sorted(map(str, base_owners)),
                    "foreign_owner": sorted(map(str, foreign)),
                    "original_id": requested_id,
                    "mutated_url": alt_url,
                    "status_code": resp.status_code,
                },
                response_raw=(resp.text or "")[:2000],
            ),
            fix_suggestion=(
                "查询时用会话里的用户身份拼条件（WHERE id = ? AND owner_id = 当前用户），"
                "不要只按主键取；对管理类接口再做一次角色校验。"
            ),
            confidence="high",
            owasp_category="A01 访问控制失效",
            cwe_id="CWE-639",
            fix=FixSuggestion(
                generic="所有按主键取单条记录的接口，都必须带上归属条件。",
                by_platform={
                    "Python": "Order.objects.get(id=oid, owner=request.user)",
                    "Java": "findByIdAndOwnerId(id, currentUserId)",
                    "Node.js": "Model.findOne({ _id: id, owner: req.user.id })",
                },
            ),
        )


class FileUploadDetector(BaseVulnDetector):
    """文件上传检测插件。"""

    name = "file_upload"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        upload_paths = ("/upload", "/file", "/attach", "/media", "/image", "/avatar")
        upload_indicators = ("type=\"file\"", "enctype=\"multipart/form-data\"", "fileupload", "upload")
        path_lower = urlparse(context.url).path.lower()
        findings: list[Finding] = []
        try:
            async with httpx.AsyncClient(follow_redirects=True, headers=context.headers or None) as client:
                try:
                    resp = await client.get(context.url, timeout=8.0)
                except Exception:
                    return findings
                body = resp.text.lower()
                evidence_bits = []
                if any(token in path_lower for token in upload_paths):
                    evidence_bits.append("url_path_looks_like_upload_endpoint")
                if any(ind in body for ind in upload_indicators):
                    evidence_bits.append("upload_form_detected")
                if any(
                    token in body
                    for token in (
                        "multipart/form-data",
                        'accept="image/',
                        'accept="video/',
                        'accept="audio/',
                    )
                ):
                    evidence_bits.append("upload_restriction_hint")
                if not evidence_bits:
                    return findings
                try:
                    post_resp = await client.post(
                        context.url,
                        files={"file": ("test.txt", b"test content", "text/plain")},
                        follow_redirects=False,
                        timeout=8.0,
                    )
                    if post_resp.status_code in (200, 201, 202):
                        evidence_bits.append("upload_accepted")
                except Exception:
                    pass
                findings.append(
                    Finding(
                        title="文件上传风险",
                        type="file_upload",
                        severity="medium" if "upload_accepted" not in evidence_bits else "high",
                        description="页面或路径显示存在文件上传入口，需检查文件类型、大小、存储位置和执行权限。",
                        url=context.url,
                        location=VulnLocation(url=context.url, parameter="file", parameter_type="body", snippet="上传表单或上传端点"),
                        evidence=Evidence(extra={"signals": evidence_bits, "status_code": resp.status_code, "path": path_lower}, response_raw=resp.text[:4000]),
                        fix_suggestion="限制可上传文件类型、重命名文件、隔离存储目录并禁止可执行文件访问。",
                        confidence="medium" if "upload_accepted" not in evidence_bits else "high",
                        owasp_category="A01 访问控制失效",
                        cwe_id="CWE-434",
                        fix=FixSuggestion(generic="对上传文件做类型白名单、重命名与隔离存储。"),
                    )
                )
        except Exception:
            return findings
        return findings


class LogicBypassDetector(BaseVulnDetector):
    """业务逻辑面提示插件。

    业务逻辑漏洞（优惠券叠加、限额绕过、角色越权）必须结合具体业务规则人工验证，
    自动化扫描没有可靠判据。这里只做「这个入口涉及业务逻辑，建议人工测」的提示，
    不再输出 medium/high 的漏洞结论。

    此前该检测器按「路径或页面里出现 admin / role / vip / limit 等词」直接报
    medium/high，命中词越多级别越高。这等于「首页写了 '管理员登录' 就是逻辑绕过」，
    属于纯关键词噪音，已在误报回归中确认必须改掉。
    """

    name = "logic_bypass"
    version = "1.1"
    supported_depths = ["standard", "deep"]

    _PATH_SIGNALS = (
        "admin",
        "role",
        "vip",
        "coupon",
        "discount",
        "unlock",
        "bypass",
        "limit",
        "permission",
        "privilege",
    )

    async def detect(self, context: ScanContext) -> list[Finding]:
        path_lower = urlparse(context.url).path.lower()
        matched = [token for token in self._PATH_SIGNALS if token in path_lower]
        if not matched:
            return []

        return [
            Finding(
                title="业务逻辑入口，建议人工验证服务端校验",
                type="logic_bypass",
                severity="info",
                description=(
                    f"URL 路径涉及 {', '.join(matched)} 等业务逻辑语义。"
                    "此类缺陷（越权、限额绕过、优惠叠加）取决于具体业务规则，"
                    "自动化扫描无法判定，建议人工针对该入口做越权与重放测试。"
                ),
                url=context.url,
                location=VulnLocation(
                    url=context.url,
                    parameter="",
                    parameter_type="path",
                    snippet=path_lower or "page",
                ),
                evidence=Evidence(extra={"signals": matched}),
                fix_suggestion="所有关键状态变更都必须在服务端重新校验权限与业务约束。",
                confidence="low",
                owasp_category="A04 不安全设计",
                cwe_id="CWE-840",
                fix=FixSuggestion(generic="把关键业务校验放在服务端，避免仅靠前端控制。"),
            )
        ]


class OpenRedirectDetector(BaseVulnDetector):
    """开放重定向检测插件。"""

    name = "open_redirect"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_open_redirect_src

        raw = await detect_open_redirect_src(context.url)
        return [old_finding_to_finding(r) for r in raw]


class XXEDetector(BaseVulnDetector):
    """XXE 检测插件。"""

    name = "xxe"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_xxe_src

        raw = await detect_xxe_src(context.url, context.headers, context.body or "")
        return [old_finding_to_finding(r) for r in raw]


class CommandInjectionDetector(BaseVulnDetector):
    """命令注入检测插件。"""

    name = "cmdi"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_command_injection_src

        raw = await detect_command_injection_src(context.url, context.headers)
        return [old_finding_to_finding(r) for r in raw]


class PathTraversalDetector(BaseVulnDetector):
    """路径遍历检测插件。"""

    name = "traversal"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from src_scanner import detect_path_traversal_src

        raw = await detect_path_traversal_src(context.url, context.headers)
        return [old_finding_to_finding(r) for r in raw]


class DeserializationDetector(BaseVulnDetector):
    """不安全反序列化检测插件。"""

    name = "deserialization"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        from main import detect_insecure_deserialization

        raw = await detect_insecure_deserialization(
            context.headers, context.url, (context.method or "GET").upper()
        )
        return [old_finding_to_finding(r) for r in raw]
