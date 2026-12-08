"""请求体注入检测：表单与 JSON 接口。

现有注入检测（``SQLiDetector`` / ``ReflectedXSSDetector``）只会把 payload 塞进
URL 的 query 里，请求体中的参数完全测不到。可登录框、下单、数据导入、改资料
这类接口，参数全在 body 里，query 上什么都没有——于是这些接口长期检不出来。

拿 18 关靶场实测：8 关属于这种形态（登录注入、命令注入、价格篡改、XML 导入、
JSON 登录、PATCH 改资料……），扫描器一关都没检出。

这里补上这一段：按 content-type 拆出 body 参数，逐个替换成触发语法错误的
payload，用「基线里没有、注入后出现」的数据库报错做判据。只认错误回显这种
强证据，不做时间盲注——盲注每测一次要等好几秒，放到全站扫描里代价太大。
"""

from __future__ import annotations

import json
from typing import Any
from urllib.parse import parse_qsl, urlencode

import httpx

from app.plugins import (
    BaseVulnDetector,
    Evidence,
    Finding,
    FixSuggestion,
    ScanContext,
    VulnLocation,
)

# 三个都是「让拼接出来的 SQL 不合法」的最小扰动。引号优先，因为它同时能暴露
# 未转义和转义不完整两种写法。
_PAYLOADS = ("'", '"', "')")

_FORM_CT = "application/x-www-form-urlencoded"

# 命令注入：在原值后面接一段命令。分号、与、管道三种串法，覆盖不同的拼接写法
_CMDI_TAILS = (";id", "&&id", "|id")

# 只认这几条强特征。``CMD_EXEC_SIGNATURES`` 里的 "root:" 太泛（页面正文经常有），
# 放进来自找误报。
_CMDI_MARKS = ("uid=", "gid=", "www-data", "vuln_sentinel_cmdi")


def _sql_error_patterns() -> tuple[str, ...]:
    from constants import SQLI_ERROR_PATTERNS

    return tuple(SQLI_ERROR_PATTERNS)


def _body_params(body: str, content_type: str) -> tuple[dict[str, str], str]:
    """从请求体里拆出可替换的参数。

    返回 ``(参数表, 编码方式)``，编码方式是 ``"form"`` / ``"json"`` / ``""``。
    只取顶层字符串值：嵌套结构改了也不是同一个参数，反而会把请求体改坏。
    """
    text = (body or "").strip()
    if not text:
        return {}, ""

    ctype = (content_type or "").lower()
    if "json" in ctype:
        try:
            data = json.loads(text)
        except Exception:
            return {}, ""
        if not isinstance(data, dict):
            return {}, ""
        params = {
            str(k): v for k, v in data.items() if isinstance(v, (str, int, float))
        }
        return {k: str(v) for k, v in params.items()}, "json"

    if _FORM_CT in ctype or ("=" in text and not text.startswith("{")):
        pairs = parse_qsl(text, keep_blank_values=True)
        if not pairs:
            return {}, ""
        return dict(pairs), "form"

    return {}, ""


async def _send(
    client: httpx.AsyncClient,
    method: str,
    url: str,
    data: dict[str, str],
    kind: str,
) -> httpx.Response:
    """按原始编码方式重放一次请求。"""
    if kind == "json":
        return await client.request(method, url, json=data)
    return await client.request(
        method,
        url,
        content=urlencode(data).encode(),
        headers={"content-type": _FORM_CT},
    )


class BodyInjectionDetector(BaseVulnDetector):
    """请求体参数注入检测（错误回显型 SQL 注入）。"""

    name = "body_injection"
    version = "1.0"
    supported_depths = ["standard", "deep"]

    async def detect(self, context: ScanContext) -> list[Finding]:
        content_type = str(context.headers.get("content-type") or "")
        params, kind = _body_params(context.body or "", content_type)
        if not params:
            return []

        method = (context.method or "POST").upper()
        if method in ("GET", "HEAD"):
            method = "POST"

        errors = _sql_error_patterns()
        findings: list[Finding] = []

        try:
            async with httpx.AsyncClient(
                timeout=8.0,
                follow_redirects=True,
                headers={str(k): str(v) for k, v in dict(context.headers).items()}
                or None,
            ) as client:
                # 基线：原样参数发一次。站点本来就报错的话，后面所有命中都不算数
                try:
                    baseline = await _send(client, method, context.url, params, kind)
                    base_text = (baseline.text or "").lower()
                except Exception:
                    return []
                base_hits = {p for p in errors if p in base_text}

                for param in list(params)[:6]:
                    hit = await self._probe_param(
                        client, method, context.url, params, param, kind, errors, base_hits
                    )
                    if hit is None:
                        continue
                    payload, pattern, snippet = hit
                    findings.append(
                        Finding(
                            title="SQL注入漏洞（请求体参数）",
                            type="sqli",
                            severity="critical",
                            description=(
                                f"请求体参数 '{param}' 被直接拼进数据库查询，"
                                f"注入 {payload!r} 后响应里出现了数据库报错。"
                            ),
                            url=context.url,
                            location=VulnLocation(
                                url=context.url,
                                parameter=param,
                                parameter_type="body",
                                snippet=snippet,
                            ),
                            evidence=Evidence(
                                extra={
                                    "param": param,
                                    "payload": payload,
                                    "pattern": pattern,
                                    "encoding": kind,
                                    "method": method,
                                },
                                payload=payload,
                                response_raw=snippet[:2000],
                            ),
                            fix_suggestion=(
                                "改用参数化查询（预编译占位符），不要把用户输入拼进 SQL 字符串；"
                                "同时关掉生产环境的数据库报错回显。"
                            ),
                            confidence="high",
                            owasp_category="A03 注入攻击",
                            cwe_id="CWE-89",
                            fix=FixSuggestion(
                                generic="参数化查询 + 关闭错误回显。",
                            ),
                        )
                    )

                # 命令注入走同一套「参数替换」流程，只是特征不同
                for param in list(params)[:6]:
                    hit = await self._probe_command(
                        client, method, context.url, params, param, kind, base_text
                    )
                    if hit is None:
                        continue
                    payload, mark, snippet = hit
                    findings.append(
                        Finding(
                            title="命令注入漏洞（请求体参数）",
                            type="command_injection",
                            severity="critical",
                            description=(
                                f"请求体参数 '{param}' 被拼进系统命令，"
                                f"注入 {payload!r} 后命令被执行（响应里出现 {mark}）。"
                            ),
                            url=context.url,
                            location=VulnLocation(
                                url=context.url,
                                parameter=param,
                                parameter_type="body",
                                snippet=snippet,
                            ),
                            evidence=Evidence(
                                extra={
                                    "param": param,
                                    "payload": payload,
                                    "marker": mark,
                                    "encoding": kind,
                                    "method": method,
                                },
                                payload=payload,
                                response_raw=snippet[:2000],
                            ),
                            fix_suggestion=(
                                "不要用字符串拼接拼系统命令；改用参数数组形式交给执行函数，"
                                "并对可执行程序做白名单限制。"
                            ),
                            confidence="high",
                            owasp_category="A03 注入攻击",
                            cwe_id="CWE-78",
                            fix=FixSuggestion(generic="避免 shell 拼接，用参数数组 + 白名单。"),
                        )
                    )
        except Exception:
            return findings
        return findings

    async def _probe_param(
        self,
        client: httpx.AsyncClient,
        method: str,
        url: str,
        params: dict[str, str],
        param: str,
        kind: str,
        errors: tuple[str, ...],
        base_hits: set[str],
    ) -> tuple[str, str, str] | None:
        """对单个参数试 payload，命中就返回证据。

        只用强判据：注入后出现的报错特征必须是基线里没有的。站点本来就有
        一条 warning 的情况很常见，不做这个差分就会误报。
        """
        for payload in _PAYLOADS:
            mutated = dict(params)
            mutated[param] = payload
            try:
                resp = await _send(client, method, url, mutated, kind)
            except Exception:
                continue
            text = (resp.text or "").lower()
            for pattern in errors:
                if pattern in text and pattern not in base_hits:
                    idx = text.find(pattern)
                    snippet = (resp.text or "")[max(0, idx - 80) : idx + 200]
                    return payload, pattern, snippet
        return None

    async def _probe_command(
        self,
        client: httpx.AsyncClient,
        method: str,
        url: str,
        params: dict[str, str],
        param: str,
        kind: str,
        base_text: str,
    ) -> tuple[str, str, str] | None:
        """在原值后面续一段 ``;id``，看命令是否被执行。

        判据同样要求「基线里没有」：有些站点页面本来就写着 uid=，不差分就误报。
        """
        original = params.get(param, "")
        for tail in _CMDI_TAILS:
            mutated = dict(params)
            mutated[param] = f"{original}{tail}"
            try:
                resp = await _send(client, method, url, mutated, kind)
            except Exception:
                continue
            text = (resp.text or "").lower()
            for mark in _CMDI_MARKS:
                if mark in text and mark not in base_text:
                    idx = text.find(mark)
                    snippet = (resp.text or "")[max(0, idx - 100) : idx + 200]
                    return mutated[param], mark, snippet
        return None
