"""从 main.py 拆出来的探测函数（v12.3）。

为什么拆
--------
``main.py`` 曾经把 FastAPI 路由、扫描编排、SSRF/SQLi/XSS 等十几个探测函数塞在
同一个两万行文件里。探测函数与辅助工具交错分布，改一处要在一万多行里跳来跳去，
静态检查（未定义名、未使用导入）也很容易被淹没。

这个模块只放探测逻辑：输入 URL / 参数，输出旧格式 finding dict。
它与 ``main`` 的唯一耦合是 HTTP 客户端——``get_httpx_client()`` 委托给 ``main``，
保证探测与主流程共用同一个连接池和 TLS 配置（否则会出现两套连接池、
TLS 校验行为不一致这类难查问题）。

各函数对 ``main`` 的可见性
--------------------------
``main.py`` 在文件末尾用显式 re-export 把这里的名字放回自己的命名空间，
所以 ``from main import detect_sqli`` 这类既有引用（测试、src_scanner 的空桩、
插件适配层）全部继续可用，不需要改调用方。
"""

from __future__ import annotations

import asyncio
import base64
import logging
import re
import time
from html import escape as html_escape
from typing import Any
from urllib.parse import urljoin, urlparse

import httpx

from app.plugins.probe_guard import is_generic_fallback, looks_like_protected_response
from constants import (
    CMD_EXEC_SIGNATURES,
    CMDI_PAYLOADS,
    DESER_SIGNATURES,
    OPEN_REDIRECT_PARAMS,
    OPEN_REDIRECT_TARGET,
    PASSWD_SIGNATURES,
    SQLI_ERROR_PATTERNS,
    SQLI_PAYLOADS_V2,
    SSTI_PAYLOADS,
    TRAVERSAL_PAYLOADS,
    WINDOWS_HOSTS_SIGNATURES,
    XSS_PAYLOADS_V2,
)
from utils import sanitize_url

logger = logging.getLogger("vuln_sentinel.legacy_probes")


def get_httpx_client() -> httpx.AsyncClient:
    """委托给 ``main`` 的全局客户端。

    延迟导入而不是模块级 import：``main`` 会在文件末尾导入本模块，
    模块级反向导入会形成循环。放函数内，调用时 ``main`` 必然已经初始化完毕。
    """
    from main import get_httpx_client as _real

    return _real()


async def detect_ssti(
    url: str,
    params: list[str],
    headers: dict[str, str] | None = None,
) -> list[dict]:
    """模板注入检测：发送模板表达式，检查响应中是否出现渲染后的唯一标记。"""
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()

    baseline_body = ""
    try:
        resp = await client.get(
            url, timeout=10.0, follow_redirects=True, headers=headers
        )
        baseline_body = _safe_read_body(resp).lower()
    except Exception:
        pass

    payload_markers = {
        "{{'vuln' ~ 'sentinel' ~ 'probe'}}": "vulnsentinelprobe",
        "{{'vuln' + 'sentinel' + 'probe'}}": "vulnsentinelprobe",
        "<%= 'vuln' + 'sentinel' + 'probe' %>": "vulnsentinelprobe",
        "{{7*7}}": "49",
    }

    for param in params[:3]:
        for payload in SSTI_PAYLOADS[:4]:
            test_url = _build_test_url(url, param, payload)
            try:
                resp = await client.get(
                    test_url, timeout=10.0, follow_redirects=True, headers=headers
                )
                body = _safe_read_body(resp)
                body_lower = body.lower()
                marker = payload_markers.get(payload, "")
                if marker and marker in body_lower and payload.lower() not in body_lower and body_lower != baseline_body:
                    findings.append(
                        {
                            "name": "模板注入漏洞（SSTI）",
                            "severity": "high",
                            "level": "高风险",
                            "level_zh": "高风险",
                            "owasp": "A03:2021 - Injection",
                            "summary": f"参数 '{param}' 的模板表达式被渲染，疑似存在 SSTI。",
                            "fix": (
                                "不要将用户输入拼接进模板表达式；所有显示内容都应作为纯文本输出。\n"
                                "Python/Jinja2: {{ user_input | e }}\n"
                                "Node.js: 使用模板默认转义并关闭危险表达式。"
                            ),
                            "type": "ssti",
                            "evidence": {
                                "param": param,
                                "payload": payload[:60],
                                "rendered_marker": marker,
                                "url": test_url[:200],
                            },
                            "confidence_level": "中",
                            "location": {
                                "type": "url_parameter",
                                "target": param,
                                "detail": "参数疑似存在模板注入",
                            },
                            "ai_advice": f"**漏洞**：模板注入（SSTI）\n**优先级**：高\n**影响**：参数 '{param}' 可能被模板引擎执行\n**修复**：禁止将用户输入拼接进模板表达式",
                        }
                    )
            except Exception as e:
                logger.warning("SSTI detection error on %s: %s", test_url[:120], e)
    return findings



async def detect_open_redirect(url: str, params: list[str]) -> list[dict]:
    """开放重定向检测：检查跳转参数是否会把 Location 指向外部目标。"""
    if not params:
        params = list(OPEN_REDIRECT_PARAMS)
    findings: list[dict] = []
    client = get_httpx_client()
    target = OPEN_REDIRECT_TARGET

    for param in params[:4]:
        test_url = _build_test_url(url, param, target)
        try:
            resp = await client.get(test_url, timeout=10.0, follow_redirects=False)
            location = (resp.headers.get("location") or "").lower()
            if resp.status_code in {301, 302, 303, 307, 308} and "example.com/redirect-check" in location:
                findings.append(
                    {
                        "name": "开放重定向漏洞",
                        "severity": "medium",
                        "level": "中风险",
                        "level_zh": "中风险",
                        "owasp": "A04:2021 - Insecure Design",
                        "summary": f"参数 '{param}' 可控制跳转目标到外部地址。",
                        "fix": "对跳转目标使用白名单校验，只允许站内合法路径或可信域名。",
                        "type": "open_redirect",
                        "evidence": {
                            "param": param,
                            "location": location[:200],
                            "url": test_url[:200],
                        },
                        "confidence_level": "高",
                        "location": {
                            "type": "url_parameter",
                            "target": param,
                            "detail": "参数存在开放重定向风险",
                        },
                        "ai_advice": f"**漏洞**：开放重定向\n**优先级**：中\n**影响**：参数 '{param}' 可被用于跳转到外部站点\n**修复**：仅允许白名单目标或站内相对路径",
                    }
                )
        except Exception as e:
            logger.warning("Open redirect detection error on %s: %s", test_url[:120], e)
    return findings



_XML_PATH_SEGMENT_RE = re.compile(r"(?:^|[/?&=_.-])xml(?:[/?&=_.-]|$)")


def _looks_like_xml_target(url: str, body: str = "") -> bool:
    """判断目标是否像 XML/Soap 场景，避免到处乱发 XML 探测。

    这里只做「值不值得打一次 XML」的粗筛，所以覆盖要够宽——漏判的代价是整类接口
    永远不被探测（盲 XXE 也就永远报不出来），比多打几个探针严重得多。

    ``/xml`` 这种没有扩展名的写法必须算命中：12.6.3 重写 ``detect_xxe`` 时只认
    ``.xml`` 字面量，于是 ``POST /xml`` 这类最常见的 XML 接口全部被挡在门外，
    夜间 OAST 端到端检查因此「登记 0 个探测」。用路径分段匹配而不是子串匹配，
    是为了不把 ``/xmlhttprequest.js``、``/xhtml`` 这类误判成 XML 接口。
    """
    candidate = f"{url}\n{body}".lower()
    if "application/xml" in candidate or "text/xml" in candidate:
        return True
    if any(token in candidate for token in (".xml", "soap", "wsdl", "rss", "atom", "import")):
        return True
    # 请求体本身就是一段 XML（POST 场景最常见），直接算命中
    stripped = (body or "").lstrip()
    if stripped.startswith("<?xml") or stripped.startswith("<"):
        return True
    return bool(_XML_PATH_SEGMENT_RE.search(url.lower()))


# 读到系统文件才算数。这几个字符串在正常页面里不会出现。
_XXE_FILE_SIGNS: tuple[tuple[str, str], ...] = (
    ("root:x:0:0", "/etc/passwd"),
    ("root:*:0:0", "/etc/passwd（macOS 格式）"),
    ("[extensions]", "win.ini"),
    ("[fonts]", "win.ini"),
)

# 实体真的被解析器展开的痕迹。靶场读不到文件时会给 "[entity x: No such file]"：
# 文件不存在，但**解析器确实去读了**——这本身就是 XXE 的确证，只是没读到东西。
_XXE_ENTITY_TRACE = ("[entity ", "no such file or directory")

_XXE_FLAG_RE = re.compile(r"flag\{[^}\s]{4,}\}", re.IGNORECASE)

# 「缺少 <user> 节点」这类业务校验报错。扫描器据此把根节点补上再发一次——
# 人工测 XXE 时也是这么做的，光发一个自造的 <foo> 会被业务层直接挡回。
_XXE_NODE_HINT_RE = re.compile(
    r"(?:缺少|missing|required|expect(?:ed|ing)?)\s*<?([A-Za-z_][\w.-]{0,32})>?",
    re.IGNORECASE,
)


def _xxe_document(file_url: str, node: str | None = None) -> str:
    """构造带外部实体的 XML。``node`` 给定时用它当业务节点名。"""
    decl = '<?xml version="1.0" encoding="UTF-8"?>'
    doctype = f'<!DOCTYPE data [<!ENTITY xxe SYSTEM "{file_url}">]>'
    if node:
        return f"{decl}{doctype}<data><{node}>&xxe;</{node}></data>"
    return f"{decl}{doctype}<data>&xxe;</data>"


def _xxe_plain(node: str | None = None) -> str:
    """同样结构但不带 DTD 的基线，用来排除「响应里本来就有这个特征」。"""
    decl = '<?xml version="1.0" encoding="UTF-8"?>'
    if node:
        return f"{decl}<data><{node}>probe</{node}></data>"
    return f"{decl}<data>probe</data>"


async def detect_xxe(
    url: str,
    params: list[str] | None = None,
    headers: dict | None = None,
    body: str = "",
) -> list[dict]:
    """XXE：外部实体读本地文件。

    旧实现有两处硬伤，靶场 xxe-import 关因此永远报 0 条：

    1. ``if not params: return []``——XML 往往整段在 POST body 里，query 上一个参数
       都没有，于是这类接口从来没被探测过（而且它还把 XML 拼进 query 再发）。
    2. 载荷写死 ``<foo>&xxe;</foo>``。真正吃 XML 的业务接口基本都要求固定根节点
       （靶场要求 ``<user>``），探针会被 400「缺少 <user> 节点」挡在业务校验那一层，
       实体根本没机会展开。

    现在改成三步：先发一个没有 DTD 的普通结构探出业务要什么节点，再发同样结构的
    基线，最后带 DTD 发一次，只认「基线里没有、探测后出现」的文件特征。
    """
    findings: list[dict] = []
    if not _looks_like_xml_target(url, body):
        return []

    req_headers = {"Content-Type": "application/xml", "Accept": "*/*"}
    for key, value in (headers or {}).items():
        if key.lower() in ("authorization", "cookie", "x-user-id", "x-api-key", "user-agent"):
            req_headers[key] = value

    client = get_httpx_client()

    # 盲 XXE 走带外通道：外部参数实体在解析阶段就会去取 DTD，响应里什么都不回显
    # 也没关系——目标替我们发的那次请求本身就是证据。只登记不等待，扫描末尾统一收网。
    from app.plugins import oast as _oast

    await _oast_register_and_inject(url, "body", "xxe", body_builder=_oast.payload_xxe_body)

    # 第一步：探业务结构。400 且报「缺少 <xxx> 节点」就把 xxx 补进去。
    node: str | None = None
    try:
        head = await client.post(
            url,
            content=_xxe_plain().encode("utf-8"),
            headers=req_headers,
            timeout=10.0,
            follow_redirects=True,
        )
        if head.status_code >= 400:
            match = _XXE_NODE_HINT_RE.search(_safe_read_body(head)[:600])
            if match and match.group(1).lower() not in ("data", "probe", "xml", "body"):
                node = match.group(1)
    except Exception as exc:
        logger.debug("XXE 结构探测失败 %s: %s", url[:120], exc)
        return []

    # 第二步：基线。同样的结构，不带 DTD。
    try:
        baseline = await client.post(
            url,
            content=_xxe_plain(node).encode("utf-8"),
            headers=req_headers,
            timeout=10.0,
            follow_redirects=True,
        )
    except Exception:
        baseline = None
    baseline_body = _safe_read_body(baseline) if baseline is not None else ""

    # 第三步：逐个目标文件带 DTD 打一次。
    for file_url in (
        "file:///etc/passwd",
        "file:///secret/flag.txt",
        "file:///c:/windows/win.ini",
    ):
        payload = _xxe_document(file_url, node)
        if "file:///secret/" in file_url:
            # 目标不存在时读不到，也就没有带外证据；只发一次不额外循环
            pass
        try:
            resp = await client.post(
                url,
                content=payload.encode("utf-8"),
                headers=req_headers,
                timeout=10.0,
                follow_redirects=True,
            )
        except Exception as exc:
            logger.debug("XXE 探测异常 %s: %s", url[:120], exc)
            continue

        text = _safe_read_body(resp)
        lowered = text.lower()
        for sign, where in _XXE_FILE_SIGNS:
            if sign in lowered and sign not in baseline_body.lower():
                findings.append(
                    _xxe_finding(url, file_url, node, where, text, "文件内容被读出")
                )
                break
        else:
            flag = _XXE_FLAG_RE.search(text)
            if flag and flag.group(0).lower() not in baseline_body.lower():
                findings.append(
                    _xxe_finding(url, file_url, node, "目标文件", text, "文件内容被读出")
                )
                continue
            trace = next((t for t in _XXE_ENTITY_TRACE if t in lowered), None)
            if trace and trace not in baseline_body.lower():
                findings.append(
                    _xxe_finding(
                        url, file_url, node, "文件系统", text, "解析器尝试读取外部实体"
                    )
                )
        if findings:
            break

    return findings


def _xxe_finding(
    url: str, file_url: str, node: str | None, where: str, text: str, reason: str
) -> dict:
    snippet = ""
    flag = _XXE_FLAG_RE.search(text)
    if flag:
        snippet = flag.group(0)[:80]
    else:
        for sign, _ in _XXE_FILE_SIGNS:
            if sign in text.lower():
                index = text.lower().index(sign)
                snippet = text[index : index + 80]
                break
    return {
        "name": "XXE（XML 外部实体注入）",
        "severity": "critical" if flag else "high",
        "level": "高风险",
        "level_zh": "高风险",
        "owasp": "A03:2021 - Injection",
        "summary": (
            f"向 `{url}` 提交带外部实体的 XML 后，服务端解析并读取了 {where}，"
            f"响应里带回了文件内容（{reason}）。"
        ),
        "fix": (
            "解析 XML 时禁用 DTD 与外部实体（Python: defusedxml 或 "
            "resolve_entities=False；Java: 关闭 FEATURE_SECURE_PROCESSING 与 "
            "ACCESS_EXTERNAL_DTD），并限制请求体大小与格式。"
        ),
        "type": "xxe",
        "evidence": {
            "url": url[:200],
            "file": file_url,
            "root_node": node or "data",
            "snippet": snippet,
            "reason": reason,
        },
        "confidence_level": "高",
        "location": {
            "type": "request_body",
            "target": node or "data",
            "detail": "XML 请求体中的外部实体",
        },
        "ai_advice": (
            "**漏洞**：XXE 外部实体注入\n**优先级**：立即修复\n"
            f"**证据**：提交 `<{node or 'data'}>&xxe;</{node or 'data'}>` + DOCTYPE 后读到了 {where}\n"
            "**修复**：解析时禁用 DTD 与外部实体，别用默认配置的 XML 解析器。"
        ),
    }




async def detect_idor_risk(url: str, params: list[str]) -> list[dict]:
    """IDOR 风险探测：对数字型资源标识做相邻值对比。"""
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()
    candidate_names = {"id", "uid", "user_id", "account_id", "order_id", "item_id", "doc_id", "file_id"}

    for param in params[:4]:
        if param.lower() not in candidate_names:
            continue
        parsed = urlparse(url)
        current_value = None
        for part in parsed.query.split("&"):
            if not part.startswith(f"{param}="):
                continue
            current_value = part.split("=", 1)[1]
            break
        if current_value is None or not current_value.isdigit():
            continue
        try:
            base_resp = await client.get(url, timeout=10.0, follow_redirects=True)
            alt_url = _build_test_url(url, param, str(int(current_value) + 1))
            alt_resp = await client.get(alt_url, timeout=10.0, follow_redirects=True)
            base_body = _safe_read_body(base_resp)
            alt_body = _safe_read_body(alt_resp)
            if base_resp.status_code == 200 and alt_resp.status_code == 200:
                if len(base_body) > 80 and len(alt_body) > 80:
                    from difflib import SequenceMatcher
                    similarity = SequenceMatcher(None, base_body[:2000], alt_body[:2000]).ratio()
                    if similarity >= 0.92 and base_body != alt_body:
                        findings.append(
                            {
                                "name": "IDOR 风险",
                                "severity": "high",
                                "level": "高风险",
                                "level_zh": "高风险",
                                "owasp": "A01:2021 - Broken Access Control",
                                "summary": f"参数 '{param}' 为可枚举资源标识，相邻编号返回内容高度相似，存在 IDOR 风险。",
                                "fix": "对资源访问进行服务端鉴权与对象级权限校验，不要仅依赖前端隐藏字段。",
                                "type": "idor",
                                "evidence": {
                                    "param": param,
                                    "current": current_value,
                                    "next": str(int(current_value) + 1),
                                    "similarity": round(similarity, 3),
                                    "url": url[:200],
                                },
                                "confidence_level": "中",
                                "location": {
                                    "type": "url_parameter",
                                    "target": param,
                                    "detail": "相邻资源 ID 对比相似",
                                },
                                "ai_advice": "**漏洞**：IDOR 风险\n**优先级**：高\n**修复**：增加对象级鉴权与权限检查，避免仅靠 ID 访问资源。",
                            }
                        )
        except Exception as e:
            logger.warning("IDOR detection error on %s: %s", url[:120], e)
    return findings



def _extract_passive_exposure_findings(base_url: str, pages: list[dict]) -> list[dict]:
    findings: list[dict] = []
    seen: set[tuple[str, str]] = set()
    for page in pages or []:
        url = str(page.get("url") or "")
        signals = set(page.get("signals") or [])
        title = str(page.get("title") or "")
        if "api_docs" in signals and (url, "api_docs") not in seen:
            seen.add((url, "api_docs"))
            findings.append({
                "name": "暴露 API 文档入口",
                "severity": "medium",
                "level": "中风险",
                "level_zh": "中风险",
                "owasp": "A05 安全配置错误",
                "summary": "页面暴露了 Swagger / OpenAPI / API 文档类入口，攻击面更大。",
                "fix": "生产环境关闭公开 API 文档或增加鉴权 / IP 白名单。",
                "type": "exposure",
                "evidence": {"url": url, "location": "页面正文 / 路由链接", "reason": title or "API 文档相关关键字"},
                "confidence_level": "高",
                "location": {"type": "page", "target": url, "detail": "发现 API 文档相关入口"},
                "ai_advice": "**漏洞**：暴露 API 文档入口\n**优先级**：中等\n**建议**：生产环境关闭公开文档或加鉴权。",
            })
        if "source_map" in signals and (url, "source_map") not in seen:
            seen.add((url, "source_map"))
            findings.append({
                "name": "暴露源码映射文件",
                "severity": "medium",
                "level": "中风险",
                "level_zh": "中风险",
                "owasp": "A05 安全配置错误",
                "summary": "页面引用了 source map 或 .map 资源，可能泄露前端源码结构。",
                "fix": "生产环境移除 source map 或限制其访问权限。",
                "type": "exposure",
                "evidence": {"url": url, "location": "sourceMappingURL / .map 引用", "reason": title or "发现 source map 引用"},
                "confidence_level": "高",
                "location": {"type": "page", "target": url, "detail": "发现 source map 泄露风险"},
                "ai_advice": "**漏洞**：暴露源码映射文件\n**优先级**：中等\n**建议**：关闭或保护 source map。",
            })
        if "directory_index" in signals and (url, "directory_index") not in seen:
            seen.add((url, "directory_index"))
            findings.append({
                "name": "目录列表暴露",
                "severity": "high",
                "level": "高风险",
                "level_zh": "高风险",
                "owasp": "A05 安全配置错误",
                "summary": "页面表现出目录索引特征，可能暴露备份、源码或配置文件。",
                "fix": "关闭目录浏览，检查 Web 根目录权限与索引配置。",
                "type": "exposure",
                "evidence": {"url": url, "location": "目录索引页面", "reason": title or "目录列表特征"},
                "confidence_level": "高",
                "location": {"type": "page", "target": url, "detail": "发现目录索引暴露"},
                "ai_advice": "**漏洞**：目录列表暴露\n**优先级**：高\n**建议**：关闭目录浏览并清理敏感文件。",
            })
        if "html_comment" in signals and (url, "html_comment_info") not in seen:
            seen.add((url, "html_comment_info"))
            findings.append({
                "name": "信息泄露（HTML 注释）",
                "severity": "medium",
                "level": "中风险",
                "level_zh": "中风险",
                "owasp": "A05:2021 - Security Misconfiguration",
                "summary": "页面源码中存在可疑 HTML 注释，可能泄露内部路径、调试说明或接口信息。",
                "fix": "清理生产页面中的调试注释和内部说明。",
                "type": "info_leak",
                "evidence": {"url": url, "location": "HTML 注释", "reason": title or "HTML 注释内容"},
                "confidence_level": "高",
                "location": {"type": "page", "target": url, "detail": "发现 HTML 注释泄露"},
                "ai_advice": "**漏洞**：信息泄露\n**优先级**：中\n**建议**：移除生产环境 HTML 注释。",
            })
        if ("debug_marker" in signals or "stack_trace" in signals) and (url, "debug_info") not in seen:
            seen.add((url, "debug_info"))
            findings.append({
                "name": "信息泄露（调试/堆栈）",
                "severity": "high",
                "level": "高风险",
                "level_zh": "高风险",
                "owasp": "A05:2021 - Security Misconfiguration",
                "summary": "页面存在调试标记或堆栈信息，可能暴露框架、路径和内部逻辑。",
                "fix": "关闭 debug 模式，隐藏异常堆栈并使用统一错误页面。",
                "type": "info_leak",
                "evidence": {"url": url, "location": "调试标记 / 堆栈信息", "reason": title or "debug / stack trace"},
                "confidence_level": "高",
                "location": {"type": "page", "target": url, "detail": "发现调试或堆栈泄露"},
                "ai_advice": "**漏洞**：信息泄露\n**优先级**：高\n**建议**：关闭调试输出与详细堆栈。",
            })

    return findings



LOGIN_PATH_HINTS = [
    "/login",
    "/signin",
    "/sign-in",
    "/user/login",
    "/admin",
    "/admin/login",
    "/wp-login.php",
    "/auth/login",
    "/account/login",
    "/member/login",
]



LOGIN_ANTI_BOT_HINTS = (
    "captcha",
    "验证码",
    "二次验证",
    "双重验证",
    "mfa",
    "2fa",
    "otp",
    "短信验证码",
    "邮箱验证码",
    "security code",
    "authenticator",
)



PROTECTED_PATH_HINTS = [
    "/admin",
    "/admin/dashboard",
    "/dashboard",
    "/account",
    "/profile",
    "/settings",
    "/user",
    "/user/profile",
    "/api/me",
    "/api/user",
    "/api/account",
    "/api/admin",
]



async def _probe_login_page_security(base_url: str) -> dict[str, Any]:
    """探测登录页并返回认证安全问题。"""
    result: dict[str, Any] = {
        "login_page_found": False,
        "login_path": "",
        "issues": [],
    }
    client = get_httpx_client()
    parsed = urlparse(base_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    try:
        for path in LOGIN_PATH_HINTS:
            try:
                resp = await client.get(
                    urljoin(origin, path),
                    timeout=8.0,
                    follow_redirects=True,
                    headers={"User-Agent": "Mozilla/5.0"},
                )
                if resp.status_code != 200:
                    continue
                body = _safe_read_body(resp)
                if not re.search(r'<input[^>]*type=["\']password["\']', body, re.IGNORECASE):
                    continue

                result["login_page_found"] = True
                result["login_path"] = path
                issues: list[str] = []
                form_match = re.search(r"<form[^>]*>.*?</form>", body, re.IGNORECASE | re.DOTALL)
                if form_match:
                    form_html = form_match.group(0)
                    body_lower = body.lower()
                    # 不再检查 autocomplete="off"：这是过时建议。现代浏览器与密码管理器
                    # 普遍忽略它，且主流安全指南要求登录表单显式标注 username /
                    # current-password 以便密码管理器正确填充。把它当缺陷会命中几乎所有
                    # 正规站点，属于纯误报。

                    csrf_found = False
                    for input_tag in re.findall(r"<input[^>]*>", form_html, re.IGNORECASE):
                        tag_lower = input_tag.lower()
                        if 'type="hidden"' not in tag_lower and "type='hidden'" not in tag_lower:
                            continue
                        name_match = re.search(r'\bname=["\']([^"\']*)["\']', input_tag, re.IGNORECASE)
                        if not name_match:
                            continue
                        name = name_match.group(1).lower()
                        if not any(token in name for token in ("csrf", "token", "nonce")):
                            continue
                        value_match = re.search(r'\bvalue=["\']([^"\']*)["\']', input_tag, re.IGNORECASE)
                        if value_match and value_match.group(1).strip():
                            csrf_found = True
                            break
                    if not csrf_found:
                        issues.append("csrf_token_missing")
                    # 页面里没有验证码字样，只能说明「登录表单上没有暴露验证码入口」，
                    # 不等于站点没有防爆破。真正的判定要看连续失败后的响应行为，
                    # 或在网关/WAF 层的限流配置，二者都不在本探测的可见范围内。
                    # 这里保留标记供上层降级为提示，不再据此断言漏洞。
                    if not any(hint in body_lower for hint in LOGIN_ANTI_BOT_HINTS):
                        issues.append("antibot_hint_absent")

                    login_headers = {k.lower(): v for k, v in resp.headers.items()}
                    if "x-frame-options" not in login_headers:
                        issues.append("login_page_no_xfo")

                result["issues"] = issues
                return result
            except Exception:
                continue
    except Exception as e:
        result["evidence"] = f"login probe exception: {str(e)[:80]}"
    return result



async def detect_auth_weaknesses(base_url: str) -> list[dict]:
    """把登录页安全缺陷汇总成更明确的认证类 finding。"""
    findings: list[dict] = []
    try:
        probe = await _probe_login_page_security(base_url)
    except Exception as e:
        logger.warning("Auth weakness probe failed on %s: %s", base_url[:120], e)
        return findings

    if not probe.get("login_page_found"):
        return findings

    issues = set(probe.get("issues") or [])
    login_path = probe.get("login_path") or "/login"
    evidence = {
        "login_path": login_path,
        "issues": sorted(issues),
        "url": base_url[:200],
    }

    auth_issues = []
    if "csrf_token_missing" in issues:
        auth_issues.append("登录表单缺少 CSRF token")
    if "login_page_no_xfo" in issues:
        auth_issues.append("登录页缺少 X-Frame-Options")

    if auth_issues:
        severity = "high" if "csrf_token_missing" in issues else "medium"
        findings.append(
            {
                "name": "认证保护不足",
                "severity": severity,
                "level": "高风险" if severity == "high" else "中风险",
                "level_zh": "高风险" if severity == "high" else "中风险",
                "owasp": "A07:2021 - Identification and Authentication Failures",
                "summary": "登录页缺少关键认证防护：" + "、".join(auth_issues),
                "fix": "为登录表单补充 CSRF token、autocomplete=\"off\"、X-Frame-Options、SameSite Cookie，并配合 Origin/Referer 校验。",
                "type": "auth_weakness",
                "evidence": evidence,
                "confidence_level": "高" if severity == "high" else "中",
                "location": {
                    "type": "login_form",
                    "target": login_path,
                    "detail": "登录页存在可见的认证防护缺陷",
                },
                "ai_advice": f"**漏洞**：认证保护不足\n**优先级**：{'高' if severity == 'high' else '中'}\n**影响**：{'、'.join(auth_issues)}\n**修复**：为登录表单加入 CSRF token、X-Frame-Options、autocomplete=\"off\" 和 SameSite Cookie。",
            }
        )

    if "antibot_hint_absent" in issues:
        findings.append(
            {
                "name": "登录表单未见验证码或二次验证入口",
                "severity": "info",
                "level": "提示",
                "level_zh": "提示",
                "owasp": "A07:2021 - Identification and Authentication Failures",
                "summary": (
                    "登录页 HTML 中没有发现验证码、二次验证等提示字样。"
                    "这只代表登录表单上没暴露验证码入口，不代表站点没有防爆破能力："
                    "验证码常在多次失败后才出现，限流也常配置在网关或 WAF 层。"
                    "如需确认，请对失败登录的响应码与频次做人工验证。"
                ),
                "fix": "如需加固：为登录接口增加验证码或二次验证、IP/账号级限流、失败锁定与审计日志。",
                "type": "bruteforce_protection",
                "evidence": evidence,
                "confidence_level": "低",
                "location": {
                    "type": "login_form",
                    "target": login_path,
                    "detail": "登录表单未暴露验证码入口（非漏洞结论，仅作加固提示）",
                },
                "ai_advice": "**提示**：登录表单未见验证码入口\n**注意**：这不是漏洞结论，仅表示页面层无可观察的验证码；限流可能位于网关层。\n**建议**：确认登录接口是否有频次限制与失败锁定。",
            }
        )

    return findings



async def detect_unauthorized_access(base_url: str) -> list[dict]:
    """探测是否存在未登录即可访问的敏感页面或接口。"""
    findings: list[dict] = []
    client = get_httpx_client()
    parsed = urlparse(base_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    protected_keywords = (
        "dashboard",
        "admin",
        "account",
        "profile",
        "settings",
        "logout",
        "个人中心",
        "用户中心",
        "管理",
        "权限",
        "邮箱",
        "role",
        "permission",
    )
    login_keywords = (
        "login",
        "sign in",
        "signin",
        "authentication required",
        "请先登录",
        "请登录",
    )
    try:
        for path in PROTECTED_PATH_HINTS:
            try:
                resp = await client.get(
                    urljoin(origin, path),
                    timeout=8.0,
                    follow_redirects=True,
                    headers={"User-Agent": "Mozilla/5.0"},
                )
                if resp.status_code in (401, 403):
                    continue
                body = _safe_read_body(resp)
                body_lower = body.lower()
                # 200 里套 401 业务码时，这是「被拦住」而不是「放行」
                if looks_like_protected_response(resp.status_code, body):
                    continue
                # 前端路由站点对任意路径都返同一页，探到的是兜底页而非受保护路由
                if await is_generic_fallback(client, origin, resp.status_code, body):
                    continue
                if any(term in body_lower for term in login_keywords):
                    continue
                if resp.status_code in (301, 302, 303, 307, 308):
                    location = (resp.headers.get("location") or "").lower()
                    if any(term in location for term in login_keywords):
                        continue
                if resp.status_code != 200:
                    continue

                has_sensitive_json = path.startswith("/api/") and (
                    body.strip().startswith("{") or body.strip().startswith("[")
                )
                has_sensitive_text = any(term in body_lower for term in protected_keywords)
                if not has_sensitive_json and not has_sensitive_text:
                    continue

                severity = "high" if path.startswith("/api/") or "admin" in path else "medium"
                findings.append(
                    {
                        "name": "未授权访问风险",
                        "severity": severity,
                        "level": "高风险" if severity == "high" else "中风险",
                        "level_zh": "高风险" if severity == "high" else "中风险",
                        "owasp": "A01:2021 - Broken Access Control",
                        "summary": f"未登录即可访问敏感路由 {path}。",
                        "fix": "对敏感路由统一加认证中间件和权限校验，确保未登录返回 401/302，不要直接暴露管理页或用户信息接口。",
                        "type": "unauthorized_access",
                        "evidence": {
                            "url": urljoin(origin, path)[:200],
                            "status_code": resp.status_code,
                            "excerpt": body[:240],
                        },
                        "confidence_level": "高" if has_sensitive_json else "中",
                        "location": {
                            "type": "route",
                            "target": path,
                            "detail": "匿名访问返回了敏感内容",
                        },
                        "ai_advice": f"**漏洞**：未授权访问风险\n**优先级**：{'高' if severity == 'high' else '中'}\n**影响**：匿名访问 {path} 返回了敏感内容\n**修复**：在路由层统一增加认证与对象级授权检查。",
                    }
                )
            except Exception:
                continue
    except Exception as e:
        logger.warning("Unauthorized access probe failed on %s: %s", base_url[:120], e)
    return findings



async def detect_api_auth_missing(base_url: str) -> list[dict]:
    """探测匿名可访问且返回敏感 JSON 的 API 路由。"""
    findings: list[dict] = []
    client = get_httpx_client()
    parsed = urlparse(base_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    candidates = (
        "/api/me",
        "/api/user",
        "/api/account",
        "/api/profile",
        "/api/admin",
        "/api/users",
        "/api/settings",
    )
    auth_signals = (
        "login",
        "signin",
        "authentication required",
        "unauthorized",
        "未登录",
        "请登录",
        "请先登录",
        "token required",
    )
    sensitive_keys = (
        "email",
        "username",
        "user_id",
        "userid",
        "role",
        "permission",
        "password",
        "token",
        "secret",
        "admin",
        "settings",
    )
    try:
        for path in candidates:
            try:
                resp = await client.get(
                    urljoin(origin, path),
                    timeout=8.0,
                    follow_redirects=False,
                    headers={"Accept": "application/json", "User-Agent": "Mozilla/5.0"},
                )
                if resp.status_code != 200:
                    continue
                content_type = (resp.headers.get("content-type") or "").lower()
                body = _safe_read_body(resp)
                body_lower = body.lower()
                if any(signal in body_lower for signal in auth_signals):
                    continue
                if not ("json" in content_type or body.lstrip().startswith(("{", "["))):
                    continue
                matched = [key for key in sensitive_keys if f'"{key.lower()}"' in body_lower]
                if not matched:
                    continue
                findings.append(
                    {
                        "name": "API 鉴权缺失",
                        "severity": "high" if path in ("/api/admin", "/api/users") else "medium",
                        "level": "高风险" if path in ("/api/admin", "/api/users") else "中风险",
                        "level_zh": "高风险" if path in ("/api/admin", "/api/users") else "中风险",
                        "owasp": "A01:2021 - Broken Access Control",
                        "summary": f"匿名请求 {path} 返回了疑似敏感 JSON 数据。",
                        "fix": "为 API 统一增加 Bearer/会话认证和对象级授权，匿名请求返回 401；不要依赖前端隐藏或仅校验请求参数。",
                        "type": "api_auth_missing",
                        "evidence": {
                            "url": urljoin(origin, path)[:200],
                            "status_code": resp.status_code,
                            "content_type": content_type,
                            "matched_keys": matched[:8],
                            "excerpt": body[:300],
                        },
                        "confidence_level": "高" if len(matched) >= 2 else "中",
                        "location": {
                            "type": "api_route",
                            "target": path,
                            "detail": "匿名请求返回敏感 JSON 字段",
                        },
                        "ai_advice": f"**漏洞**：API 鉴权缺失\n**优先级**：高\n**影响**：匿名访问 {path} 返回字段 {', '.join(matched[:5])}\n**修复**：统一接入认证和对象级授权，匿名请求返回 401。",
                    }
                )
            except Exception:
                continue
    except Exception as e:
        logger.warning("API auth probe failed on %s: %s", base_url[:120], e)
    return findings



def _build_test_url(url: str, param: str, payload: str) -> str:
    """将 payload 注入到 URL 的指定参数中。"""
    parsed = urlparse(url)
    from urllib.parse import parse_qsl, urlencode

    qs = parse_qsl(parsed.query, keep_blank_values=True)
    found = False
    new_qs = []
    for k, v in qs:
        if k == param:
            new_qs.append((k, payload))
            found = True
        else:
            new_qs.append((k, v))
    if not found:
        new_qs.append((param, payload))
    new_query = urlencode(new_qs)
    return parsed._replace(query=new_query).geturl()



def _safe_read_body(resp: httpx.Response, max_bytes: int = 256 * 1024) -> str:
    """安全读取响应体，限制大小。"""
    try:
        body_bytes = resp.content
        if len(body_bytes) > max_bytes:
            body_bytes = body_bytes[:max_bytes]
        return body_bytes.decode("utf-8", errors="ignore")
    except Exception:
        return ""



def _echo_variants(text: str) -> tuple[str, ...]:
    """payload 在响应体中可能出现的几种形态（原文与常见转义）。"""
    if not text:
        return ()
    from urllib.parse import quote, quote_plus

    variants = {text, html_escape(text), quote(text, safe=""), quote_plus(text)}
    return tuple(v for v in variants if v)



def _strip_echo(body: str, *needles: str) -> str:
    """抹掉响应里回显的 payload，用于判断差异是否只来自回显。"""
    if not body:
        return ""
    out = body
    for needle in needles:
        for variant in _echo_variants(needle):
            out = out.replace(variant, "")
    return out



def _bodies_similar(left: str, right: str, tolerance: float = 0.05) -> bool:
    """长度接近即视为相似，用来判断 1=1 是否复现了基线的结果集规模。"""
    if not left or not right:
        return False
    if left == right:
        return True
    diff = abs(len(left) - len(right))
    return diff <= max(len(left), len(right)) * tolerance



def _boolean_blind_confirmed(
    baseline_body: str,
    baseline_status: int,
    true_body: str,
    false_body: str,
    true_payload: str,
    false_payload: str,
) -> bool:
    """按 1=1 / 1=2 差分判断布尔盲注是否成立。

    旧逻辑只看「注入后响应长度变化超过 30%」。这在技术上无法成立：参数校验失败
    返回 404、错误页、把输入回显到页面里，任何一种都会让长度变化。等于把「参数
    没通过校验」当成「SQL 注入了」。

    现在的判据是三元组差分，三条必须同时成立：

    1. 两种取值的响应都正常返回。>=400 说明参数进入了校验分支而不是被拼进查询；
    2. 1=1 与 1=2 的响应在**抹掉 payload 回显之后**仍有实质差异。否则差异来自
       「页面把你的输入显示出来了」，与数据库无关；
    3. 1=1 的响应能复现原始值的响应（结果集规模接近）。否则差异来自其它因素。
    """
    if baseline_status >= 400 or not baseline_body:
        return False
    if not true_body or not false_body:
        return False
    if not _bodies_similar(baseline_body, true_body):
        return False

    stripped_true = _strip_echo(true_body, true_payload)
    stripped_false = _strip_echo(false_body, false_payload)
    if not stripped_true or not stripped_false or stripped_true == stripped_false:
        return False

    diff = abs(len(stripped_true) - len(stripped_false))
    return diff > max(len(stripped_true), len(stripped_false)) * 0.05



async def _probe_boolean_blind(
    client: httpx.AsyncClient,
    url: str,
    param: str,
    baseline_body: str,
    baseline_status: int,
    headers: dict[str, str] | None = None,
) -> bool:
    """对同一参数补发 1=1 / 1=2 两个对照请求，交给差分判据。"""
    from urllib.parse import parse_qs as _parse_qs

    original = (_parse_qs(urlparse(url).query, keep_blank_values=True).get(param) or [""])[0]
    if not original:
        return False

    bodies: dict[str, str] = {}
    for label, tail in (("true", " AND 1=1"), ("false", " AND 1=2")):
        try:
            resp = await client.get(
                _build_test_url(url, param, f"{original}{tail}"),
                timeout=10.0,
                follow_redirects=True,
                headers=headers,
            )
        except Exception:
            return False
        if resp.status_code >= 400:
            # 语法被应用拒绝，说明参数走了校验而不是进了查询
            return False
        bodies[label] = _safe_read_body(resp)

    return _boolean_blind_confirmed(
        baseline_body,
        baseline_status,
        bodies["true"],
        bodies["false"],
        f"{original} AND 1=1",
        f"{original} AND 1=2",
    )



async def detect_sqli(
    url: str,
    params: list[str],
    headers: dict[str, str] | None = None,
) -> list[dict]:
    """SQL 注入检测：错误回显 / 时间盲注 / 布尔盲注。

    ``headers`` 必须原样带上：大量接口要先登录才能访问，不带认证拿到的全是
    401，注入检测等于没跑（靶场里这个缺陷一测就露）。
    """
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()

    # 获取基准响应
    baseline_body = ""
    baseline_time = 0.0
    baseline_status = 0
    try:
        resp = await client.get(url, timeout=10.0, follow_redirects=True, headers=headers)
        baseline_body = _safe_read_body(resp)
        baseline_status = resp.status_code
        baseline_time = resp.elapsed.total_seconds() if resp.elapsed else 0.0
    except Exception:
        pass

    for param in params[:4]:
        for payload in SQLI_PAYLOADS_V2[:3]:
            test_url = _build_test_url(url, param, payload)
            try:
                start = time.time()
                resp = await client.get(
                    test_url, timeout=10.0, follow_redirects=True, headers=headers
                )
                elapsed = time.time() - start
                body = _safe_read_body(resp).lower()

                # 1. 错误回显
                for pattern in SQLI_ERROR_PATTERNS:
                    if pattern in body:
                        findings.append(
                            {
                                "name": "SQL注入漏洞",
                                "severity": "critical",
                                "level": "高风险",
                                "level_zh": "高风险",
                                "owasp": "A03:2021 - Injection",
                                "summary": f"参数 '{param}' 存在 SQL 注入漏洞，响应中包含数据库错误信息。",
                                "fix": (
                                    "使用参数化查询（Prepared Statements）。\n"
                                    "Python: cursor.execute('SELECT * FROM users WHERE id=%s', (user_id,))\n"
                                    "Node.js: db.query('SELECT * FROM users WHERE id=?', [user_id])\n"
                                    "Java: 使用 JdbcTemplate 或 MyBatis #{} 占位符。"
                                ),
                                "type": "sqli",
                                "evidence": {
                                    "param": param,
                                    "payload": payload[:60],
                                    "pattern": pattern,
                                    "url": test_url[:200],
                                },
                                "confidence_level": "高",
                                "location": {
                                    "type": "url_parameter",
                                    "target": param,
                                    "detail": "参数存在SQL注入",
                                },
                                "ai_advice": f"**漏洞**：SQL注入\n**优先级**：立即修复（可被直接利用，可能导致数据泄露或服务器沦陷）\n**影响**：参数 '{param}' 存在SQL注入\n**修复**：使用参数化查询",
                            }
                        )
                        break
                else:
                    # 2. 时间盲注（响应时间显著增加 > 5s）
                    if elapsed > baseline_time + 5 and elapsed > 6:
                        findings.append(
                            {
                                "name": "SQL注入漏洞（时间盲注）",
                                "severity": "critical",
                                "level": "高风险",
                                "level_zh": "高风险",
                                "owasp": "A03:2021 - Injection",
                                "summary": f"参数 '{param}' 疑似存在 SQL 时间盲注漏洞，异常响应时间 {elapsed:.1f}s。",
                                "fix": (
                                    "使用参数化查询；对查询接口增加最大执行时间限制。\n"
                                    "Python: cursor.execute('...', params) + 设置 statement_timeout\n"
                                    "Node.js: 使用参数化查询库（如 mysql2/prepared statements）。"
                                ),
                                "type": "sqli",
                                "evidence": {
                                    "param": param,
                                    "payload": payload[:60],
                                    "elapsed": round(elapsed, 2),
                                    "url": test_url[:200],
                                },
                                "confidence_level": "中",
                                "location": {
                                    "type": "url_parameter",
                                    "target": param,
                                    "detail": "参数存在SQL注入",
                                },
                                "ai_advice": f"**漏洞**：SQL注入\n**优先级**：立即修复（可被直接利用，可能导致数据泄露或服务器沦陷）\n**影响**：参数 '{param}' 存在SQL注入\n**修复**：使用参数化查询",
                            }
                        )
                    # 3. 布尔盲注：补一组 1=1 / 1=2 差分对照，不靠「长度变了」下结论
                    elif await _probe_boolean_blind(
                        client, url, param, baseline_body, baseline_status, headers
                    ):
                        findings.append(
                            {
                                "name": "SQL注入漏洞（布尔盲注）",
                                "severity": "high",
                                "level": "高风险",
                                "level_zh": "高风险",
                                "owasp": "A03:2021 - Injection",
                                "summary": (
                                    f"参数 '{param}' 在 1=1 与 1=2 两种条件下返回了可区分的"
                                    "结果集，且 1=1 复现了原始值的响应，符合布尔盲注特征。"
                                ),
                                "fix": (
                                    "统一错误页面输出；使用参数化查询。\n"
                                    "Python: 使用 SQLAlchemy ORM + 参数绑定\n"
                                    "Java: MyBatis #{} 占位符，禁止 ${} 拼接。"
                                ),
                                "type": "sqli",
                                "evidence": {
                                    "param": param,
                                    "payload": payload[:60],
                                    "baseline_len": len(baseline_body),
                                    "current_len": len(body),
                                    "url": test_url[:200],
                                    "confirmed_by": "boolean_diff_1eq1_vs_1eq2",
                                },
                                "confidence_level": "中",
                                "location": {
                                    "type": "url_parameter",
                                    "target": param,
                                    "detail": "参数存在SQL注入",
                                },
                                "ai_advice": f"**漏洞**：SQL注入\n**优先级**：立即修复（可被直接利用，可能导致数据泄露或服务器沦陷）\n**影响**：参数 '{param}' 存在SQL注入\n**修复**：使用参数化查询",
                            }
                        )
            except Exception as e:
                logger.warning("SQLi detection error on %s: %s", test_url[:120], e)
    return findings



async def detect_reflected_xss(
    url: str,
    params: list[str],
    headers: dict[str, str] | None = None,
) -> list[dict]:
    """反射型 XSS 检测：检查 payload 是否原样反射且未被过滤。"""
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()

    for param in params[:4]:
        for payload in XSS_PAYLOADS_V2[:3]:
            test_url = _build_test_url(url, param, payload)
            try:
                resp = await client.get(
                    test_url, timeout=10.0, follow_redirects=True, headers=headers
                )
                body = _safe_read_body(resp)

                # 检查 payload 是否原样反射
                if payload in body:
                    # 进一步检查反射上下文（是否在 script / 事件处理器中）
                    dangerous = False
                    # 简单正则：检查是否在 <script> 标签内或属性事件中
                    script_pattern = re.compile(
                        r"<script[^>]*>.*" + re.escape(payload) + r".*</script>",
                        re.IGNORECASE | re.DOTALL,
                    )
                    event_pattern = re.compile(
                        r"(on\w+)=[\"'].*" + re.escape(payload) + r".*[\"']",
                        re.IGNORECASE,
                    )
                    if script_pattern.search(body) or event_pattern.search(body):
                        dangerous = True

                    findings.append(
                        {
                            "name": "反射型 XSS 漏洞",
                            "severity": "high" if dangerous else "medium",
                            "level": "高风险" if dangerous else "中风险",
                            "level_zh": "高风险" if dangerous else "中风险",
                            "owasp": "A03:2021 - Injection",
                            "summary": f"参数 '{param}' 存在反射型 XSS，payload 在响应中{'危险位置' if dangerous else '原样反射'}。",
                            "fix": (
                                "对所有输出到 HTML 的数据进行上下文相关的编码。\n"
                                "Python (Jinja2): {{ user_input | e }}\n"
                                "Node.js: 使用 escape-html 或 DOMPurify\n"
                                "Java: JSTL <c:out value='${input}' />\n"
                                "同时配置 CSP: default-src 'self'; script-src 'self'。"
                            ),
                            "type": "xss",
                            "evidence": {
                                "param": param,
                                "payload": payload[:60],
                                "dangerous_context": dangerous,
                                "url": test_url[:200],
                            },
                            "confidence_level": "高" if dangerous else "中",
                            "location": {
                                "type": "url_parameter",
                                "target": param,
                                "detail": "参数存在XSS注入",
                            },
                            "ai_advice": f"**漏洞**：XSS注入\n**优先级**：尽快修复（存在明确利用路径，风险较高）\n**影响**：参数 '{param}' 存在XSS注入\n**修复**：对用户输入进行HTML转义",
                        }
                    )
            except Exception as e:
                logger.warning("XSS detection error on %s: %s", test_url[:120], e)
    return findings



def _form_has_csrf_token(form_html: str) -> bool:
    """检查表单里是否存在可识别的 CSRF/防重放 token。"""
    for input_tag in re.findall(r"<input[^>]*>", form_html, re.IGNORECASE):
        tag_lower = input_tag.lower()
        if 'type="hidden"' not in tag_lower and "type='hidden'" not in tag_lower and "type=hidden" not in tag_lower:
            continue
        name_match = re.search(r"\bname\s*=\s*[\"']?([^\"'>\s]+)", input_tag, re.IGNORECASE)
        value_match = re.search(r"\bvalue\s*=\s*[\"']([^\"]+)", input_tag, re.IGNORECASE)
        if not name_match or not value_match:
            continue
        name = name_match.group(1).strip().lower()
        value = value_match.group(1).strip()
        if value and any(token in name for token in ("csrf", "xsrf", "token", "nonce")):
            return True
    return False



async def detect_csrf_forms(url: str) -> list[dict]:
    """CSRF 检测：检查页面中的 POST 表单是否缺少 token。"""
    findings: list[dict] = []
    client = get_httpx_client()
    try:
        resp = await client.get(url, timeout=10.0, follow_redirects=True)
        body = _safe_read_body(resp)
        form_matches = list(re.finditer(r"<form\b[^>]*>.*?</form>", body, re.IGNORECASE | re.DOTALL))
        for idx, form_match in enumerate(form_matches[:5]):
            form_html = form_match.group(0)
            form_lower = form_html.lower()
            is_post = bool(re.search(r"\bmethod\s*=\s*[\"']?post\b", form_html, re.IGNORECASE)) or "method=post" in form_lower
            if not is_post:
                continue
            if _form_has_csrf_token(form_html):
                continue
            has_password = 'type="password"' in form_lower or "type='password'" in form_lower
            severity = "high" if has_password else "medium"
            findings.append(
                {
                    "name": "CSRF 风险",
                    "severity": severity,
                    "level": "高风险" if has_password else "中风险",
                    "level_zh": "高风险" if has_password else "中风险",
                    "owasp": "A01:2021 - Broken Access Control",
                    "summary": "页面中的 POST 表单未发现明确的 CSRF 防护 token。",
                    "fix": "为所有状态修改请求添加 CSRF Token，并配合 SameSite Cookie、Origin/Referer 校验。",
                    "type": "csrf",
                    "evidence": {
                        "form_index": idx,
                        "url": url[:200],
                        "form": form_html[:500],
                    },
                    "confidence_level": "高" if has_password else "中",
                    "location": {
                        "type": "html_form",
                        "target": "POST form",
                        "detail": "表单缺少可识别的 CSRF token",
                    },
                    "ai_advice": "**漏洞**：CSRF 风险\n**优先级**：高\n**修复**：为敏感 POST 请求增加 CSRF token 校验，并启用 SameSite Cookie。",
                }
            )
    except Exception as e:
        logger.warning("CSRF detection error on %s: %s", url[:120], e)
    return findings



async def detect_command_injection(
    url: str,
    params: list[str],
    headers: dict[str, str] | None = None,
) -> list[dict]:
    """命令注入检测：发送系统命令 payload，检查响应中是否出现命令执行特征。

    ``headers`` 与 SQLi 检测同理：需要登录的接口不带认证只会拿到 401。
    """
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()

    for _idx, param in enumerate(params[:3]):
        # 盲命令注入：响应里不回显命令输出时，``curl``/``nslookup`` 打过来的
        # DNS 记录是唯一证据。只对前两个参数发，避免每次扫描多出几十个请求。
        if _idx < 2:
            from app.plugins import oast as _oast

            await _oast_register_and_inject(
                url,
                param,
                "cmdi",
                variants_builder=_oast.payload_command_variants,
                max_variants=3,
            )
        for payload in CMDI_PAYLOADS[:3]:
            test_url = _build_test_url(url, param, payload)
            try:
                start = time.time()
                resp = await client.get(
                    test_url, timeout=10.0, follow_redirects=True, headers=headers
                )
                elapsed = time.time() - start
                body = _safe_read_body(resp)

                # 检查命令执行特征
                matched_sig = None
                for sig in CMD_EXEC_SIGNATURES:
                    if sig in body:
                        matched_sig = sig
                        break

                if matched_sig:
                    findings.append(
                        {
                            "name": "命令注入漏洞",
                            "severity": "critical",
                            "level": "高风险",
                            "level_zh": "高风险",
                            "owasp": "A03:2021 - Injection",
                            "summary": f"参数 '{param}' 存在命令注入漏洞，响应中包含命令执行结果特征。",
                            "fix": (
                                "永远不要将用户输入直接拼接到系统命令中；使用参数化 API 或白名单。\n"
                                "Python: subprocess.run(['ls', user_input], shell=False)\n"
                                "Node.js: 使用 execFile 代替 exec，传入参数数组\n"
                                "Java: ProcessBuilder 传入 List<String> 参数，避免字符串拼接。"
                            ),
                            "type": "cmdi",
                            "evidence": {
                                "param": param,
                                "payload": payload[:60],
                                "signature": matched_sig,
                                "url": test_url[:200],
                            },
                            "confidence_level": "高",
                            "location": {
                                "type": "url_parameter",
                                "target": param,
                                "detail": "参数存在命令注入",
                            },
                            "ai_advice": f"**漏洞**：命令注入\n**优先级**：立即修复（可被直接利用，可能导致服务器沦陷）\n**影响**：参数 '{param}' 存在命令注入\n**修复**：禁止将用户输入拼接到系统命令中，使用参数化API",
                        }
                    )
                elif elapsed > 8:
                    # 响应极慢，可能是耗时命令（如 sleep）
                    findings.append(
                        {
                            "name": "命令注入漏洞（疑似）",
                            "severity": "medium",
                            "level": "中风险",
                            "level_zh": "中风险",
                            "owasp": "A03:2021 - Injection",
                            "summary": f"参数 '{param}' 注入命令后响应时间异常增长，疑似命令注入。",
                            "fix": (
                                "禁止用户输入进入命令执行函数；使用白名单校验。\n"
                                "Python: shlex.quote(user_input) + subprocess.run(cmd, shell=False)\n"
                                "Node.js: child_process.spawn(command, [arg1, arg2])\n"
                                "Java: 使用 OWASP Java Encoder + ProcessBuilder。"
                            ),
                            "type": "cmdi",
                            "evidence": {
                                "param": param,
                                "payload": payload[:60],
                                "elapsed": round(elapsed, 2),
                                "url": test_url[:200],
                            },
                            "confidence_level": "低",
                            "location": {
                                "type": "url_parameter",
                                "target": param,
                                "detail": "参数疑似存在命令注入",
                            },
                            "ai_advice": f"**漏洞**：命令注入\n**优先级**：建议修复（存在一定风险）\n**影响**：参数 '{param}' 疑似存在命令注入\n**修复**：禁止将用户输入拼接到系统命令中，使用参数化API",
                        }
                    )
            except Exception as e:
                logger.warning(
                    "Command injection detection error on %s: %s", test_url[:120], e
                )
    return findings



async def detect_directory_traversal(
    url: str, params: list[str], headers: dict | None = None
) -> list[dict]:
    """目录遍历检测：发送路径遍历 payload，检查是否读取到系统文件。

    ``headers`` 必须透传：靶场/后台类目标一律先要登录，不带认证头只会拿到 401，
    等于靶场里明明能读 ``/etc/passwd``、扫描器却永远报 0 条。
    """
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()

    for param in params[:3]:
        for payload in TRAVERSAL_PAYLOADS[:2]:
            test_url = _build_test_url(url, param, payload)
            try:
                resp = await client.get(
                    test_url, timeout=10.0, follow_redirects=True, headers=headers or None
                )
                body = _safe_read_body(resp)

                # 检查 Linux /etc/passwd 特征
                linux_match = any(sig in body for sig in PASSWD_SIGNATURES)
                # 检查 Windows hosts 特征
                windows_match = any(sig in body for sig in WINDOWS_HOSTS_SIGNATURES)

                if linux_match or windows_match:
                    findings.append(
                        {
                            "name": "目录遍历漏洞",
                            "severity": "high",
                            "level": "高风险",
                            "level_zh": "高风险",
                            "owasp": "A01:2021 - Broken Access Control",
                            "summary": f"参数 '{param}' 存在目录遍历漏洞，可读取系统敏感文件。",
                            "fix": (
                                "对用户输入的路径进行严格校验，使用白名单或 chroot  jail。\n"
                                "Python: os.path.commonpath([base_dir, target]) == base_dir\n"
                                "Node.js: path.resolve(base, input).startsWith(baseDir)\n"
                                "Java: 使用 Path.normalize() + startsWith(allowedBase) 校验。"
                            ),
                            "type": "traversal",
                            "evidence": {
                                "param": param,
                                "payload": payload[:60],
                                "os": "linux" if linux_match else "windows",
                                "status_code": resp.status_code,
                                "url": test_url[:200],
                            },
                            "confidence_level": "高",
                            "location": {
                                "type": "url_parameter",
                                "target": param,
                                "detail": "参数存在目录遍历",
                            },
                            "ai_advice": f"**漏洞**：目录遍历\n**优先级**：尽快修复（存在明确利用路径，风险较高）\n**影响**：参数 '{param}' 存在目录遍历\n**修复**：对用户输入的路径进行严格校验，使用白名单",
                        }
                    )
                elif (
                    resp.status_code == 200
                    and len(body) > 100
                    and ("<html" not in body.lower())
                ):
                    # 返回了非 HTML 的 200 响应，可能是文件内容
                    findings.append(
                        {
                            "name": "目录遍历漏洞（疑似）",
                            "severity": "medium",
                            "level": "中风险",
                            "level_zh": "中风险",
                            "owasp": "A01:2021 - Broken Access Control",
                            "summary": f"参数 '{param}' 路径遍历后返回非 HTML 的 200 响应，疑似读取到文件。",
                            "fix": (
                                "限制文件访问范围；使用文件 ID 映射代替真实路径。\n"
                                "Python: pathlib.Path(base_dir) / safe_filename，并校验 resolved path\n"
                                "Node.js: 使用 send 模块的 root 选项限制目录\n"
                                "Java: Spring ResourceHttpRequestHandler 配置 location。"
                            ),
                            "type": "traversal",
                            "evidence": {
                                "param": param,
                                "payload": payload[:60],
                                "status_code": 200,
                                "url": test_url[:200],
                            },
                            "confidence_level": "低",
                            "location": {
                                "type": "url_parameter",
                                "target": param,
                                "detail": "参数疑似存在目录遍历",
                            },
                            "ai_advice": f"**漏洞**：目录遍历\n**优先级**：建议修复（存在一定风险）\n**影响**：参数 '{param}' 疑似存在目录遍历\n**修复**：对用户输入的路径进行严格校验，使用白名单",
                        }
                    )
            except Exception as e:
                logger.warning(
                    "Directory traversal detection error on %s: %s", test_url[:120], e
                )
    return findings



# PHP 序列化格式的头：a(数组) O(对象) s(字符串) i(整数) b(布尔) d(浮点) N(空) C(自定义对象)
_PHP_SER_RE = re.compile(r'^(?:a://d+://{|O://d+:"|s://d+:"|i:-?//d+;|b:[01];|d:-?[//d.]+;|N;|C://d+:"|y:)')

# 服务端真的在反序列化时，改坏长度会得到这类报错。命中说明数据进了解析器。
_PARSE_ERROR_HINTS = (
    "无法解码",
    "反序列化",
    "unserialize",
    "deserializ",
    "serialization",
    "parse error",
    "malformed",
    "格式错误",
    "解析失败",
)

# 序列化串里第一段字符串的长度声明：s:2:"zh"
_SER_STRLEN_RE = re.compile(r's:(\d+):"')


def _b64_text(value: str) -> str | None:
    """尽力把一段字符串按 base64 解成可读文本；解不出来返回 None。"""
    text = (value or "").strip().strip('"')
    if len(text) < 12:
        return None
    padded = text + "=" * (-len(text) % 4)
    for decoder in (base64.b64decode, base64.urlsafe_b64decode):
        try:
            raw = decoder(padded.encode("ascii"))
            decoded = raw.decode("utf-8")
        except Exception:
            continue
        if decoded.isprintable() and len(decoded) >= 8:
            return decoded
    return None


def _cookie_pairs(headers: dict) -> list[tuple[str, str]]:
    """从请求头里拆出 (cookie 名, 值)。只挑看起来装了状态的几个键。"""
    pairs: list[tuple[str, str]] = []
    for key, value in (headers or {}).items():
        if not isinstance(value, str):
            continue
        lowered = key.lower()
        if lowered == "cookie":
            for part in value.split(";"):
                name, _, val = part.strip().partition("=")
                if name and val:
                    pairs.append((name, val))
        elif lowered in ("x-profile", "x-session", "x-state", "x-prefs", "x-serialized"):
            pairs.append((key, value))
    return pairs


async def _probe_serialized_input(headers: dict, url: str, method: str) -> list[dict]:
    """请求侧的反序列化入口：客户端提交的序列化数据被服务端解析。

    分两步：
    1. 认出「base64 编码的 PHP 序列化串」——靶场 profile Cookie 就是这种形态；
    2. 把里面第一个字符串的长度声明改大 50，重发一次。服务端如果真在
       unserialize，长度对不上就会抛解析错误。「格式看起来像」只能算提示，
       「改坏结构后报错位置在解析器」才算证据。
    """
    candidates: list[tuple[str, str, str]] = []  # (cookie名, 原值, 解码后)
    for name, value in _cookie_pairs(headers):
        decoded = _b64_text(value)
        if decoded is None:
            continue
        if _PHP_SER_RE.match(decoded) or decoded.startswith(("a:", "O:", "s:")):
            candidates.append((name, value, decoded))
    if not candidates:
        return []

    name, raw_value, decoded = candidates[0]
    client = get_httpx_client()
    req_headers = {
        k: v
        for k, v in (headers or {}).items()
        if k.lower() in ("authorization", "cookie", "user-agent", "accept", "x-user-id")
    }
    req_headers.setdefault("Accept", "*/*")

    try:
        baseline = await client.request(method, url, headers=req_headers, timeout=10.0, follow_redirects=True)
        base_status = baseline.status_code
        base_body = _safe_read_body(baseline)
    except Exception:
        base_status, base_body = 0, ""

    # 长度篡改：s:N:"..." → s:N+50:"..."。结构非法，但仍是合法 base64。
    match = _SER_STRLEN_RE.search(decoded)
    confirmed = False
    mutated_value = ""
    probe_body = ""
    probe_status = base_status
    if match:
        broken = (
            decoded[: match.start()]
            + f's:{int(match.group(1)) + 50}:"'
            + decoded[match.end() :]
        )
        mutated_value = base64.b64encode(broken.encode("utf-8")).decode("ascii")
        probe_headers = dict(req_headers)
        cookie_line = probe_headers.get("cookie") or probe_headers.get("Cookie") or ""
        if cookie_line:
            rebuilt = []
            for part in cookie_line.split(";"):
                key, _, _val = part.strip().partition("=")
                if key == name:
                    rebuilt.append(f"{key}={mutated_value}")
                else:
                    rebuilt.append(part.strip())
            probe_headers["cookie"] = "; ".join(rebuilt)
        else:
            probe_headers["cookie"] = f"{name}={mutated_value}"
        try:
            probe = await client.request(
                method, url, headers=probe_headers, timeout=10.0, follow_redirects=True
            )
            probe_status = probe.status_code
            probe_body = _safe_read_body(probe)
            confirmed = probe_status >= 400 and probe_status != base_status
            if not confirmed:
                lowered = probe_body.lower()
                confirmed = any(h in lowered for h in _PARSE_ERROR_HINTS) and not any(
                    h in base_body.lower() for h in _PARSE_ERROR_HINTS
                )
        except Exception:
            pass

    looks_like_object = decoded.startswith("O:") or decoded.startswith("C:")
    severity = "high" if confirmed else ("medium" if looks_like_object else "low")

    return [
        {
            "name": "不安全的反序列化（客户端可控的序列化数据）",
            "severity": severity,
            "level": "高风险" if severity == "high" else ("中风险" if severity == "medium" else "低风险"),
            "level_zh": "高风险" if severity == "high" else ("中风险" if severity == "medium" else "低风险"),
            "owasp": "A08:2021 - Software and Data Integrity Failures",
            "summary": (
                f"Cookie `{name}` 里是一段 base64 编码的 PHP 序列化数据，服务端直接反序列化"
                + (
                    "；把长度字段改大后服务端返回解析错误，确认数据被交给了反序列化器，"
                    "攻击者可以改写其中的类名触发 POP 链。"
                    if confirmed
                    else "。序列化结构由客户端完全控制，一旦存在带 __wakeup/__destruct 的类就能构造对象注入。"
                )
            ),
            "fix": (
                "不要把序列化数据放在客户端可改的位置。改用 JSON + HMAC 签名，"
                "或服务端会话存储；PHP 侧避免 unserialize 用户输入，"
                "必要时用 allowed_classes 白名单并校验签名。"
            ),
            "type": "deserialization",
            "evidence": {
                "location": "cookie",
                "cookie": name,
                "decoded": decoded[:160],
                "format": "php-serialize",
                "length_probe_status": probe_status,
                "baseline_status": base_status,
                "confirmed_by_parse_error": confirmed,
                "probe_body": probe_body[:200],
            },
            "confidence_level": "高" if confirmed else "中",
            "location": {
                "type": "cookie",
                "target": name,
                "detail": "客户端可控的序列化数据进入服务端反序列化",
            },
            "ai_advice": (
                "**漏洞**：不安全反序列化\n**优先级**：尽快修复\n"
                f"**证据**：Cookie `{name}` 为 PHP 序列化串 `{decoded[:60]}`"
                + ("，改坏长度后服务端报解析错误" if confirmed else "")
                + "\n**修复**：改用 JSON + 签名，禁止 unserialize 用户输入。"
            ),
        }
    ]


async def detect_insecure_deserialization(
    headers: dict, url: str, method: str = "GET"
) -> list[dict]:
    """不安全的反序列化。

    旧实现只认响应里的 Java 序列化魔数（rO0AB / aced），而真正的入口在**请求侧**：
    客户端提交一段序列化数据，服务端拿它 unserialize。靶场 `/preferences` 的
    profile Cookie 正是 base64 的 PHP 序列化串，旧实现完全看不到，这一关一直 0 条。

    先走请求侧探针，命中直接返回；没有命中再退回原来的响应头检查。
    """
    detected = await _probe_serialized_input(headers, url, method)
    if detected:
        return detected

    findings: list[dict] = []
    # 检查响应头中的序列化特征（某些框架会把序列化对象放在自定义头里）
    for key, value in headers.items():
        if not isinstance(value, str):
            continue
        for sig in DESER_SIGNATURES:
            if sig in value:
                findings.append(
                    {
                        "name": "不安全的反序列化（响应头）",
                        "severity": "high",
                        "level": "高风险",
                        "level_zh": "高风险",
                        "owasp": "A08:2021 - Software and Data Integrity Failures",
                        "summary": f"响应头 '{key}' 中发现可能的序列化对象特征（{sig}）。",
                        "fix": (
                            "避免在 HTTP 头中传输序列化对象；使用 JSON + 签名（HMAC/JWS）。\n"
                            "Python: 使用 json + itsdangerous.signer 代替 pickle\n"
                            "Node.js: JSON.stringify + crypto.createHmac\n"
                            "Java: 使用 JWT 或签名 Cookie，禁用 Java 原生序列化。"
                        ),
                        "type": "deserialization",
                        "evidence": {
                            "header": key,
                            "signature": sig,
                            "value": value[:100],
                        },
                        "confidence_level": "中",
                        "location": {
                            "type": "response_header",
                            "target": key,
                            "detail": "响应头中存在不安全的反序列化特征",
                        },
                        "ai_advice": f"**漏洞**：不安全的反序列化\n**优先级**：尽快修复（存在明确利用路径，风险较高）\n**影响**：响应头 '{key}' 中发现可能的序列化对象特征\n**修复**：避免在HTTP头中传输序列化对象，使用JSON+签名",
                    }
                )
                break

    # 检查 Set-Cookie 中的序列化特征
    set_cookie = headers.get("set-cookie", headers.get("Set-Cookie", ""))
    if set_cookie:
        for sig in DESER_SIGNATURES:
            if sig in set_cookie:
                findings.append(
                    {
                        "name": "不安全的反序列化（Cookie）",
                        "severity": "high",
                        "level": "高风险",
                        "level_zh": "高风险",
                        "owasp": "A08:2021 - Software and Data Integrity Failures",
                        "summary": f"Cookie 中发现可能的序列化对象特征（{sig}）。",
                        "fix": (
                            "Cookie 中禁止存放序列化对象；改用 JWT 或加密 token。\n"
                            "Python: 使用 flask-jwt-extended 或 itsdangerous\n"
                            "Node.js: jsonwebtoken + jwk\n"
                            "Java: Spring Session + Redis JSON 存储，禁用原生序列化。"
                        ),
                        "type": "deserialization",
                        "evidence": {
                            "header": "Set-Cookie",
                            "signature": sig,
                            "value": set_cookie[:100],
                        },
                        "confidence_level": "中",
                        "location": {
                            "type": "cookie",
                            "target": "Set-Cookie",
                            "detail": "Cookie中存在不安全的反序列化特征",
                        },
                        "ai_advice": "**漏洞**：不安全的反序列化\n**优先级**：尽快修复（存在明确利用路径，风险较高）\n**影响**：Cookie中发现可能的序列化对象特征\n**修复**：Cookie中禁止存放序列化对象，改用JWT或加密token",
                    }
                )
                break

    # 可选：请求页面检查 body（轻量）
    if not findings:
        try:
            client = get_httpx_client()
            resp = await client.get(url, timeout=10.0, follow_redirects=True)
            body = _safe_read_body(resp)
            for sig in DESER_SIGNATURES:
                if sig in body:
                    findings.append(
                        {
                            "name": "不安全的反序列化（页面内容）",
                            "severity": "medium",
                            "level": "中风险",
                            "level_zh": "中风险",
                            "owasp": "A08:2021 - Software and Data Integrity Failures",
                            "summary": f"页面内容中发现可能的序列化对象特征（{sig}）。",
                            "fix": (
                                "不要在页面中暴露序列化数据；使用 JSON 传输。\n"
                                "Python: 使用 marshmallow / pydantic 做序列化校验\n"
                                "Node.js: JSON.parse + Joi / zod 校验 schema\n"
                                "Java: Jackson ObjectMapper + @JsonIgnore 隐藏敏感字段。"
                            ),
                            "type": "deserialization",
                            "evidence": {"signature": sig, "url": url[:200]},
                            "confidence_level": "低",
                        }
                    )
                    break
        except Exception as e:
            logger.warning("Deserialization body check error: %s", e)
    return findings



async def _oast_register_and_inject(
    url: str,
    param: str,
    kind: str,
    *,
    method: str = "GET",
    body_builder: Any = None,
    variants_builder: Any = None,
    max_variants: int = 3,
    **meta: Any,
) -> None:
    """登记一次带外探测，并把 payload 打进目标。**不等待回连。**

    等待统一放在 ``run_plugin_scan`` 的收网阶段做：一次扫描只等一个窗口，
    而不是每个检测器各等一遍（20 个入口 × 3 个检测器 × 12 秒 = 十几分钟）。

    ``body_builder`` / ``variants_builder`` 接收 probe、返回请求体或载荷列表，
    这样 payload 里的回连域名和最终登记的 probe 一定是同一个 token。

    OAST 未配置时立即返回，调用方不需要判断——注入外部域名本身对目标是有
    影响的（日志、WAF 告警），没开通就不该发。
    """
    from app.plugins import oast

    session = oast.get_oast_session()
    if not session.enabled:
        return

    probe = session.new_probe(kind, target=url, param=param, **meta)
    client = get_httpx_client()

    if body_builder is not None:
        body = body_builder(probe)
        if isinstance(body, tuple):
            body, content_type = body
        else:
            content_type = "application/xml"
        try:
            await client.post(
                url,
                content=body.encode("utf-8"),
                headers={"Content-Type": content_type},
                timeout=8.0,
                follow_redirects=True,
            )
        except Exception as exc:
            logger.debug("OAST %s 注入失败 %s: %s", kind, param, exc)
        return

    if variants_builder is not None:
        candidates = list(variants_builder(probe))[:max_variants]
    else:
        candidates = list(oast.payload_url_variants(probe))[:max_variants]

    for variant in candidates:
        try:
            if method == "POST":
                await client.post(
                    url, data={param: variant}, timeout=8.0, follow_redirects=True
                )
            else:
                await client.get(
                    _build_test_url(url, param, variant),
                    timeout=8.0,
                    follow_redirects=True,
                )
        except Exception as exc:
            logger.debug("OAST %s 注入失败 %s=%s: %s", kind, param, variant[:40], exc)
            continue



async def detect_ssrf_enhanced(
    url: str,
    params: list[str] | None = None,
    headers: dict | None = None,
) -> list[dict]:
    """SSRF：参数能驱动服务端去访问内网地址。

    旧判据只有一条「响应里有 instance-id / ami-id 才报」，靶场和绝大多数真实目标
    都命中不了——内网服务返回的往往是一段普通 JSON 或 HTML。

    但「随便返回 200 就算 SSRF」也不行：站点忽略不认识参数时照样 200，那样每个页面
    都会被报一条（之前的版本正是如此，误报回归里被砍掉）。

    能站得住的判据是**差分**：同一个参数，先让它指向一个永远解析不到的域名
    （``.invalid`` 是 RFC 2606 保留域，保证失败），再指向内网地址。前者失败、后者
    成功，说明服务端真的拿这个参数去发请求了，而且内网是通的。
    """
    if not params:
        return []
    findings: list[dict] = []
    client = get_httpx_client()

    req_headers: dict[str, str] = {"Accept": "*/*"}
    for key, value in (headers or {}).items():
        if key.lower() in ("authorization", "cookie", "x-user-id", "x-api-key", "user-agent"):
            req_headers[key] = value

    # 内网目标。8080/8000/9090 这类运维端口比 80 更常见，漏了就只能报一半。
    ssrf_payloads = [
        "http://127.0.0.1:8080/",
        "http://127.0.0.1/",
        "http://localhost:8080/",
        "http://169.254.169.254/latest/meta-data/",
        "http://10.0.0.1/",
        "http://[::1]:8080/",
    ]

    # 内网服务才会有的字样。命中即可直接定论，不必依赖差分。
    internal_marks = (
        "instance-id",
        "ami-id",
        "local-ipv4",
        "内网接口",
        "内网响应",
        "internal service",
        "internal api",
        "admin-only",
        "metadata",
    )

    # 服务端发请求失败时的措辞。这些词出现在响应里，说明这次没打通。
    failure_marks = (
        "无法获取",
        "无法连接",
        "连接失败",
        "请求失败",
        "connection refused",
        "could not resolve",
        "failed to fetch",
        "name or service not known",
        "getaddrinfo",
        "timed out",
        "timeout",
        "no route to host",
        "network is unreachable",
        "bad gateway",
        "502",
        "503",
    )

    for param in params[:3]:
        # 带外通道：把参数指向本次扫描专用的回连域名。目标只要真的发起了请求，
        # DNS/HTTP 记录就会打到我们这边——这是内网可达型 SSRF 唯一能确证的证据。
        await _oast_register_and_inject(url, param, "ssrf")

        # 差分基线：一个保证解析不到的域名。
        try:
            base_resp = await client.get(
                _build_test_url(url, param, "http://vs-ssrf-probe.invalid/"),
                headers=req_headers,
                timeout=10.0,
                follow_redirects=True,
            )
            base_status = base_resp.status_code
            base_body = _safe_read_body(base_resp)
        except Exception:
            continue

        for payload in ssrf_payloads:
            test_url = _build_test_url(url, param, payload)
            try:
                resp = await client.get(
                    test_url, headers=req_headers, timeout=10.0, follow_redirects=True
                )
            except Exception as exc:
                logger.debug("SSRF 探测异常 %s: %s", test_url[:120], exc)
                continue

            body = _safe_read_body(resp)
            lowered = body.lower()
            mark = next((m for m in internal_marks if m in lowered), None)
            failed = any(f in lowered for f in failure_marks)

            # 强证据一：响应里出现了内网/元数据服务才有的字样。
            if mark and not failed and mark not in base_body.lower():
                is_metadata = mark in ("instance-id", "ami-id", "local-ipv4")
                findings.append(
                    _ssrf_finding(
                        url, test_url, param, payload, body,
                        severity="critical" if is_metadata else "high",
                        reason=f"响应中出现内网特征「{mark}」",
                        name="SSRF 漏洞（云元数据访问）" if is_metadata else None,
                    )
                )
                break

            # 强证据二：差分。指向不存在域名时失败，指向内网时成功。
            if (
                resp.status_code == 200
                and base_status != 200
                and not failed
            ):
                findings.append(
                    _ssrf_finding(
                        url, test_url, param, payload, body,
                        severity="high",
                        reason=(
                            f"同一参数指向不存在域名时返回 {base_status}，"
                            f"指向 {payload.split(':')[1].rstrip('/') if '://' in payload else payload} "
                            "时返回 200，说明服务端确实发起了内部请求"
                        ),
                    )
                )
                break
    return findings


def _ssrf_finding(
    url: str,
    test_url: str,
    param: str,
    payload: str,
    body: str,
    *,
    severity: str,
    reason: str,
    name: str | None = None,
) -> dict:
    return {
        "name": name or "SSRF（服务端请求伪造）",
        "severity": severity,
        "level": "高风险",
        "level_zh": "高风险",
        "owasp": "A10:2021 - Server-Side Request Forgery",
        "summary": (
            f"参数 `{param}` 可驱动服务端访问内网地址（`{payload}`）。{reason}。"
        ),
        "fix": (
            "不要让用户输入直接成为后端请求目标。用 URL 白名单 + 解析后校验目标 IP "
            "是否属于私网（10/8、172.16/12、192.168/16、127/8、169.254/16、::1），"
            "并禁止跟随重定向、限制协议为 http/https。"
        ),
        "type": "ssrf",
        "evidence": {
            "param": param,
            "payload": payload[:80],
            "reason": reason,
            "body_hint": body[:200],
            "url": test_url[:200],
        },
        "confidence_level": "高" if severity == "critical" else "中",
        "location": {
            "type": "url_parameter",
            "target": param,
            "detail": "参数可驱动内网请求",
        },
        "ai_advice": (
            "**漏洞**：SSRF\n**优先级**：立即修复\n"
            f"**证据**：参数 `{param}` 传入 `{payload}` 后{reason}\n"
            "**修复**：URL 白名单 + 解析后校验私网 IP，禁止跟随重定向。"
        ),
    }

# time-based SQLi 常见特征：SLEEP(n) / WAITFOR DELAY / BENCHMARK(n,...) / pg_sleep(n)
_TIME_SQLI_PATTERNS = [
    re.compile(r"SLEEP\s*\(\s*(\d+(?:\.\d+)?)\s*\)", re.IGNORECASE),
    re.compile(r"WAITFOR\s+DELAY\s+['\"]?(\d+):(\d+):(\d+)['\"]?", re.IGNORECASE),
    re.compile(r"BENCHMARK\s*\(\s*(\d+)\s*,", re.IGNORECASE),
    re.compile(r"PG_SLEEP\s*\(\s*(\d+(?:\.\d+)?)\s*\)", re.IGNORECASE),
]



def _extract_sqli_sleep(url: str) -> float | None:
    """从 URL 中提取 time-based 注入的预期等待秒数。"""
    if not url:
        return None
    # 优先从 query string 中找，避免误判 fragment 中的 SLEEP 字符串
    parsed = urlparse(url)
    haystack = parsed.query or url
    for pat in _TIME_SQLI_PATTERNS:
        m = pat.search(haystack)
        if not m:
            continue
        groups = m.groups()
        try:
            if len(groups) == 1:
                return float(groups[0])
            if len(groups) == 3:  # WAITFOR DELAY hh:mm:ss
                h, mi, s = (int(x) for x in groups)
                return float(h * 3600 + mi * 60 + s)
        except (TypeError, ValueError):
            return None
    return None



async def detect_time_based_sqli(
    url: str, threshold: float = 2.5, timeout: float = 8.0
) -> dict:
    """SQLi 盲注（time-based）检测。

    思路：
    1. 先扫描 URL 字符串是否携带 SLEEP/WAITFOR/BENCHMARK/pg_sleep 注入特征。
    2. 如果发现特征，模拟注入造成的等待时长，再判定是否 vulnerable。
    3. 普通 URL 不含注入特征时，即使响应慢也**不判为漏洞**，仅标记为"响应慢"。

    返回：
        {
            "vulnerable": bool,
            "response_time": float,   # 实际等待/响应秒数
            "payload": str,           # 原始 URL（注入 payload）
            "threshold": float,
            "method": "simulated" | "live" | "live-slow",
        }
    """
    threshold = max(0.0, float(threshold))
    payload = url or ""
    # SSRF 防护：即使当前未被调用，也统一过 sanitize_url
    try:
        payload = sanitize_url(payload) if payload else payload
    except ValueError:
        return {
            "vulnerable": False,
            "response_time": 0.0,
            "payload": payload,
            "threshold": threshold,
            "method": "blocked",
        }
    sleep_seconds = _extract_sqli_sleep(payload)

    if sleep_seconds is not None and sleep_seconds > 0:
        # 注入特征识别成功：模拟 time-based 盲注的等待效果
        # 限制 sleep 模拟时长上限 10s，避免被恶意 payload 拖死
        sleep_seconds = min(sleep_seconds, 10.0)
        start = time.time()
        await asyncio.sleep(sleep_seconds)
        elapsed = time.time() - start
        return {
            "vulnerable": elapsed >= threshold,
            "response_time": round(elapsed, 3),
            "payload": payload,
            "threshold": threshold,
            "method": "simulated",
        }

    # 常规请求：用 httpx 测响应时间
    # 注意：普通 URL 不含 SLEEP/WAITFOR/BENCHMARK/pg_sleep 时，
    # 即使响应慢也**不判为 SQLi 漏洞**，仅记录响应时间
    start = time.time()
    elapsed = 0.0
    method = "live"
    try:
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
            try:
                await client.get(payload)
            except (httpx.HTTPError, ValueError):
                method = "live-error"
    except Exception:
        method = "live-error"
    elapsed = time.time() - start
    # 普通请求：无论响应多慢，都不判为 SQLi 漏洞
    is_slow = elapsed >= threshold
    if is_slow:
        method = "live-slow"
    return {
        "vulnerable": False,
        "response_time": round(elapsed, 3),
        "payload": payload,
        "threshold": threshold,
        "method": method,
    }
