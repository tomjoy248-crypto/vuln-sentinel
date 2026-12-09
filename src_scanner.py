"""Legacy SRC scanner compatibility layer.

This project has moved to the plugin-based scan pipeline, but a number of
modules and tests still import `src_scanner` directly. This module keeps the
old entry points available so the application can start cleanly while the rest
of the code continues to use the modern pipeline.
"""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import parse_qs, urlparse

_evidence_store: Any = None


def set_evidence_store(store: Any) -> None:
    """Attach a shared evidence store used by legacy adapters."""
    global _evidence_store
    _evidence_store = store


def clear_evidence_store() -> None:
    """Detach the shared evidence store."""
    global _evidence_store
    _evidence_store = None


def get_evidence_store() -> Any:
    """Return the currently configured evidence store, if any."""
    return _evidence_store


def build_finding(**kwargs: Any) -> dict[str, Any]:
    """Build a legacy finding dictionary."""
    return dict(kwargs)


async def _empty(*_args: Any, **_kwargs: Any) -> list[dict[str, Any]]:
    return []


def _query_params(url: str) -> list[str]:
    """Return bounded query parameter names for legacy detector adapters."""
    return list(parse_qs(urlparse(url).query, keep_blank_values=True).keys())[:10]


async def detect_sqli_src(
    url: str,
    headers: dict[str, str] | None = None,
    *_args: Any,
    **_kwargs: Any,
) -> list[dict[str, Any]]:
    """Delegate SQLi detection to the maintained implementation.

    认证头要透传下去：需要登录的接口不带 Token 只会拿到 401。
    """
    from main import detect_sqli
    return await detect_sqli(url, _query_params(url), headers or None)


async def detect_xss_src(
    url: str,
    headers: dict[str, str] | None = None,
    *_args: Any,
    **_kwargs: Any,
) -> list[dict[str, Any]]:
    """Delegate reflected XSS detection to the maintained implementation."""
    from main import detect_reflected_xss
    return await detect_reflected_xss(url, _query_params(url), headers or None)


async def run_src_scan(url: str, headers: dict | None = None, is_https: bool = False, ssl_info: dict | None = None) -> list[dict[str, Any]]:
    """Compatibility entry point using the maintained safe probes."""
    findings: list[dict[str, Any]] = []
    findings.extend(await detect_sqli_src(url))
    findings.extend(await detect_xss_src(url))
    return findings


async def _fetch_page(url: str, headers: dict | None = None) -> str:
    """抓一次目标页面正文，失败返回空串。"""
    try:
        from main import get_httpx_client

        client = get_httpx_client()
        resp = await client.get(
            url, timeout=10.0, follow_redirects=True, headers=headers or None
        )
    except Exception:
        return ""
    if resp.status_code >= 400:
        return ""
    return (resp.text or "")[:512_000]


#: HTML 注释里出现这些东西才算泄露。普通版权声明、构建时间戳不算。
_COMMENT_LEAK_PATTERNS: tuple[tuple[str, str, str], ...] = (
    (
        r"\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b",
        "内网 IP 地址",
        "注释里写了内网主机地址",
    ),
    (
        r"(?i)\b(?:password|passwd|pwd|secret|token|api[_-]?key|access[_-]?key)\b"
        r"\s*[:=]\s*[^\s<>\"']{3,}",
        "明文口令或密钥",
        "注释里跟着明文凭据",
    ),
    (
        r"(?i)\b(?:jdbc|mongodb(?:\+srv)?|redis|mysql|postgres(?:ql)?)://[^\s<>\"']+",
        "数据库连接串",
        "注释里带完整连接串",
    ),
    (
        r"(?i)/(?:api|internal|private|intranet)/(?:v\d/)?[a-z0-9_\-/]{2,}",
        "内部接口路径",
        "注释里暴露内部接口",
    ),
    (
        r"(?i)\b(?:TODO|FIXME|HACK)\b[^<]{0,40}?(?:remove|delete|上线前|删掉|临时)",
        "上线前待清理标记",
        "注释里残留着本该删掉的调试待办",
    ),
    (
        r"(?i)\b[a-z0-9-]+\.(?:internal|intranet|corp|local)\b",
        "内部域名",
        "注释里写了内部域名",
    ),
)

#: 调试 / 异常堆栈特征。命中即 high——这类输出会直接暴露路径、框架和内部逻辑。
_DEBUG_SIGNATURES: tuple[tuple[str, str], ...] = (
    ("Traceback (most recent call last)", "Python 异常堆栈"),
    ("Werkzeug Debugger", "Werkzeug 调试器"),
    ("Whoops!", "Laravel 错误页"),
    ("Whoops\\", "Laravel 错误页"),
    ("Fatal error:", "PHP Fatal error"),
    ("Server Error in '/' Application", "ASP.NET 错误黄页"),
    ("java.lang.NullPointerException", "Java 异常堆栈"),
    ("Exception in thread \"main\"", "Java 异常堆栈"),
    ("org.springframework.beans.factory", "Spring 异常堆栈"),
    ("at org.apache.", "Java 异常堆栈"),
    ("DEBUG = True", "调试开关开启"),
)

_COMMENT_BLOCK_RE = re.compile(r"<!--(.*?)-->", re.DOTALL)


def _info_leak_finding(
    url: str,
    title: str,
    severity: str,
    summary: str,
    evidence: dict[str, Any],
    fix: str,
) -> dict[str, Any]:
    level = {"high": "高风险", "medium": "中风险", "low": "低风险"}.get(severity, "中风险")
    return {
        "name": title,
        "severity": severity,
        "level": level,
        "level_zh": level,
        "owasp": "A05:2021 - Security Misconfiguration",
        "summary": summary,
        "fix": fix,
        "type": "info_leak",
        "evidence": {"url": url[:200], **evidence},
        "confidence_level": "高",
        "location": {
            "type": "page",
            "target": url[:200],
            "detail": evidence.get("location", "页面正文"),
        },
        "ai_advice": f"**漏洞**：{title}\n**优先级**：{level}\n**建议**：{fix}",
    }


async def detect_info_leak_src(
    url: str,
    headers: dict | None = None,
    body: str | None = None,
    offline: bool = False,
    **_kwargs: Any,
) -> list[dict[str, Any]]:
    """页面级信息泄露：HTML 注释里的内部痕迹 / 调试堆栈输出。

    这里原本是 ``detect_info_leak_src = _empty``，而 ``InfoLeakDetector`` 是注册进
    检测器列表的——所以界面上能看到这个检测器，它却永远返回空。属于长期静默失效。

    判据刻意收窄，避免把普通站点的版权注释、CI 时间戳当成泄露：
    - 注释必须命中「内网地址 / 明文凭据 / 连接串 / 内部接口 / 内部域名 / 待删调试标记」之一；
    - 调试特征只看真正的堆栈与调试器输出，不看泛化的 "debug" 字样。
    """
    html = body or ""
    if not html and not offline:
        html = await _fetch_page(url, headers)
    if not html:
        return []

    findings: list[dict[str, Any]] = []
    reported: set[str] = set()

    # 1) 调试 / 堆栈输出
    for marker, label in _DEBUG_SIGNATURES:
        if marker in html and label not in reported:
            reported.add(label)
            findings.append(
                _info_leak_finding(
                    url,
                    f"信息泄露（{label}）",
                    "high",
                    f"响应正文包含{label}，会暴露框架版本、内部文件路径与代码结构。",
                    {
                        "location": "响应正文",
                        "reason": label,
                        "marker": marker,
                        "snippet": html[max(0, html.find(marker) - 60): html.find(marker) + 120],
                    },
                    "关闭生产环境 debug 模式，用统一错误页替换异常堆栈。",
                )
            )
            break

    # 2) HTML 注释
    for comment in _COMMENT_BLOCK_RE.findall(html):
        text = comment.strip()
        if len(text) < 12:
            continue
        lowered = text.lower()
        # 条件注释、版权声明、构建信息都不算泄露
        if lowered.startswith(("[if", "[endif", "more", "(c)", "©")):
            continue
        if re.search(r"(?i)copyright|all rights reserved|build[:\s]|version[:\s]", text):
            continue
        for pattern, label, why in _COMMENT_LEAK_PATTERNS:
            if label in reported:
                continue
            m = re.search(pattern, text)
            if not m:
                continue
            reported.add(label)
            findings.append(
                _info_leak_finding(
                    url,
                    f"信息泄露（注释暴露{label}）",
                    "medium",
                    f"{why}，注释会随页面下发给任何访客，等于把内部信息交出去。",
                    {
                        "location": "HTML 注释",
                        "reason": label,
                        "matched": m.group(0)[:120],
                        "comment": text[:200],
                    },
                    "生产构建时移除调试注释，注意不要把内网地址、口令、内部接口写进源码注释。",
                )
            )
            break

    return findings


async def detect_csrf_src(url: str, *_args: Any, **_kwargs: Any) -> list[dict[str, Any]]:
    """CSRF。原先也是空桩，委托给 main 的表单检查实现。"""
    from main import detect_csrf_forms

    return await detect_csrf_forms(url)


#: 敏感路径探测清单（配置 / 密钥 / 源码备份类），插件与复现接口共用同一份。
SENSITIVE_PATHS: tuple[str, ...] = (
    "/.env",
    "/.env.local",
    "/.env.production",
    "/.git/config",
    "/.svn/entries",
    "/config.php",
    "/wp-config.php",
    "/application.yml",
    "/application.yaml",
    "/docker-compose.yml",
    "/web.config",
    "/settings.py",
    "/.npmrc",
)

#: 命中这些后缀说明拿到的是配置文件本身，明文配置 = high
SENSITIVE_CONFIG_SUFFIXES: tuple[str, ...] = (
    ".env",
    ".env.local",
    ".env.production",
    ".git/config",
    ".svn/entries",
    ".php",
    ".yml",
    ".yaml",
    ".py",
    ".config",
    ".ini",
    ".json",
    ".toml",
    ".npmrc",
)

#: 配置文件里必然出现这些键名
SENSITIVE_CONTENT_MARKERS: tuple[str, ...] = (
    "secret",
    "password",
    "passwd",
    "token",
    "jwt",
    "api_key",
    "apikey",
    "credentials",
    "database",
    "db_",
    "mysql",
    "postgres",
    "redis",
    "private_key",
    "aws_",
)


def _looks_like_fallback_page(content_type: str, body: str) -> bool:
    """判断 200 响应是不是 SPA 的「任何路径都吐 index.html」兜底页。

    没有这道判断的话，前端路由站点（``/.env`` 也返回 200 + 首页 HTML，而首页里
    通常就有 ``type="password"`` 输入框）会被判成「敏感配置暴露」——一类大面积误报。
    配置文件不可能是 HTML 文档。
    """
    if "html" not in (content_type or "").lower():
        return False
    head = body[:2048].lower()
    return "<html" in head or "<!doctype html" in head


async def detect_sensitive_paths_src(
    url: str, headers: dict | None = None, *_args: Any, **_kwargs: Any
) -> list[dict[str, Any]]:
    """探测站点根目录下的敏感配置文件是否可直接下载。

    原先也是空桩：插件侧有独立实现，但 ``/api/finding/verify-reproduce`` 把这个名字
    映射到了 ``src_scanner``，于是「复现」敏感路径类漏洞时永远返回「不可复现」。
    """
    import httpx

    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    findings: list[dict[str, Any]] = []

    try:
        async with httpx.AsyncClient(
            follow_redirects=False, headers=headers or None, timeout=8.0
        ) as client:
            for rel_path in SENSITIVE_PATHS:
                target = origin + rel_path
                try:
                    resp = await client.get(target)
                except Exception:
                    continue
                if resp.status_code != 200:
                    continue
                body = resp.text or ""
                if not body.strip():
                    continue
                content_type = resp.headers.get("content-type", "")
                if _looks_like_fallback_page(content_type, body):
                    continue
                lowered = body.lower()
                hit = next(
                    (m for m in SENSITIVE_CONTENT_MARKERS if m in lowered), None
                )
                if not hit:
                    continue
                is_config = rel_path.lower().endswith(SENSITIVE_CONFIG_SUFFIXES)
                severity = "high" if is_config else "medium"
                level = "高风险" if is_config else "中风险"
                title = "敏感配置暴露" if is_config else "敏感路径暴露"
                findings.append(
                    {
                        "name": f"{title}：{rel_path}",
                        "severity": severity,
                        "level": level,
                        "level_zh": level,
                        "owasp": "A05:2021 - Security Misconfiguration",
                        "summary": (
                            f"{rel_path} 可直接匿名下载，内容含 {hit} 等配置项，"
                            "意味着数据库口令、密钥或内部配置已经对外公开。"
                        ),
                        "fix": (
                            "在 Web 服务器上拒绝访问点开头的文件与配置后缀，"
                            "把密钥移出代码仓库并轮换已泄露的凭据。"
                        ),
                        "type": "sensitive_config_exposure" if is_config else "sensitive_path",
                        "evidence": {
                            "url": target[:200],
                            "path": rel_path,
                            "status_code": resp.status_code,
                            "content_type": content_type,
                            "matched_marker": hit,
                            "snippet": body[:400],
                        },
                        "confidence_level": "高",
                        "location": {
                            "type": "path",
                            "target": target[:200],
                            "detail": f"{rel_path} 可匿名访问",
                        },
                        "ai_advice": (
                            f"**漏洞**：{title}（{rel_path}）\n**优先级**：立即处理\n"
                            "**建议**：封锁该路径并轮换其中出现的所有凭据。"
                        ),
                    }
                )
    except Exception:
        return findings
    return findings
async def detect_broken_access_control_src(url: str, *_args: Any, **_kwargs: Any) -> list[dict[str, Any]]:
    """越权/未授权访问。委托给 main 里的探测实现，不要留空桩。

    此前这里是 ``= _empty``，于是 ``broken_access_control`` 检测器虽然被正常注册、
    在检测器列表里也能看到，但永远返回空列表——一个长期静默失效的检测器。
    """
    from main import detect_unauthorized_access

    return await detect_unauthorized_access(url)


#: 已知存在公开漏洞的前端库：(库名, 版本正则, 最低安全版本, CWE, 说明)
_FRONTEND_LIB_RULES: tuple[tuple[str, str, tuple[int, int, int], str, str], ...] = (
    (
        "jQuery",
        r"jquery[ v/_.@-]*?v?(\d+)\.(\d+)\.(\d+)",
        (3, 5, 0),
        "CWE-79",
        "3.5.0 之前的 jQuery 在 htmlPrefilter / .html() 上有已知 XSS（CVE-2020-11022、CVE-2020-11023）。",
    ),
    (
        "Bootstrap",
        r"bootstrap[ v/_.@-]*?v?(\d+)\.(\d+)\.(\d+)",
        (3, 4, 1),
        "CWE-79",
        "3.4.1 之前的 Bootstrap 在 tooltip / data-target 等属性上存在 XSS（CVE-2019-8331）。",
    ),
    (
        "Lodash",
        r"lodash[ v/_.@-]*?v?(\d+)\.(\d+)\.(\d+)",
        (4, 17, 21),
        "CWE-1321",
        "4.17.21 之前的 lodash 存在原型污染与命令注入（CVE-2021-23337 等）。",
    ),
    (
        "Moment.js",
        r"moment[ v/_.@-]*?v?(\d+)\.(\d+)\.(\d+)",
        (2, 29, 4),
        "CWE-1333",
        "2.29.4 之前的 moment 存在 ReDoS（CVE-2022-31129）。",
    ),
    (
        "Vue 2",
        r"vue[ v/_.@-]*?v?(2)\.(\d+)\.(\d+)",
        (2, 7, 0),
        "CWE-79",
        "2.7.0 之前的 Vue 2 在模板编译路径上存在已知 XSS 修复缺口。",
    ),
)


async def detect_outdated_components_src(
    url: str,
    headers: dict | None = None,
    body: str | None = None,
    offline: bool = False,
    **_kwargs: Any,
) -> list[dict[str, Any]]:
    """检测页面引用的、存在已知漏洞的前端库版本。

    这里原本也是 ``= _empty``，导致 ``outdated_component`` 检测器同样长期静默。
    版本号通常不在 HTML 里，而是写在被引用脚本的文件头注释中，因此除了页面本身，
    还会抓取最多 5 个同源脚本再匹配。
    """
    from urllib.parse import urljoin

    html = body or ""
    if not html:
        if offline:
            return []
        try:
            from main import get_httpx_client

            client = get_httpx_client()
            resp = await client.get(url, timeout=10.0, follow_redirects=True)
            html = resp.text or ""
        except Exception:
            return []

    sources: list[str] = [html]
    # 离线模式只判页面本身出现的库版本，不再抓外链脚本（靶场 fixture 场景）。
    assets = (
        []
        if offline
        else re.findall(r"""<script[^>]+src=["']([^"']+)["']""", html, re.IGNORECASE)
    )
    if assets:
        try:
            from main import get_httpx_client

            client = get_httpx_client()
            for asset in assets[:5]:
                try:
                    asset_resp = await client.get(
                        urljoin(url, asset), timeout=8.0, follow_redirects=True
                    )
                except Exception:
                    continue
                if asset_resp.status_code == 200:
                    sources.append((asset_resp.text or "")[:200_000])
        except Exception:
            pass

    findings: list[dict[str, Any]] = []
    reported: set[str] = set()

    for lib_name, pattern, safe_version, cwe, note in _FRONTEND_LIB_RULES:
        regex = re.compile(pattern, re.IGNORECASE)
        for text in sources:
            matched_here = False
            for m in regex.finditer(text):
                try:
                    version = tuple(int(part) for part in m.groups()[:3])
                except (TypeError, ValueError):
                    continue
                if version >= safe_version:
                    continue
                if lib_name in reported:
                    break
                reported.add(lib_name)
                found = ".".join(str(x) for x in version)
                findings.append(
                    {
                        "name": f"前端库版本过旧：{lib_name} {found}",
                        "severity": "medium",
                        "level": "中风险",
                        "level_zh": "中风险",
                        "owasp": "A06:2021 - Vulnerable and Outdated Components",
                        "summary": (
                            f"页面引用了 {lib_name} {found}，低于官方修复版本 "
                            f"{'.'.join(str(x) for x in safe_version)}。{note}"
                        ),
                        "fix": (
                            f"升级 {lib_name} 到 "
                            f"{'.'.join(str(x) for x in safe_version)} 或更高版本，"
                            "并锁定依赖版本、纳入依赖成分分析（SCA）流程。"
                        ),
                        "type": "outdated_component",
                        "evidence": {
                            "library": lib_name,
                            "version": found,
                            "safe_version": ".".join(str(x) for x in safe_version),
                            "url": url[:200],
                        },
                        "confidence_level": "高",
                        "location": {
                            "type": "frontend_dependency",
                            "target": lib_name,
                            "detail": f"引用版本 {found} 低于安全版本",
                        },
                        "ai_advice": (
                            f"**漏洞**：前端库版本过旧（{lib_name} {found}）\n"
                            f"**优先级**：尽快修复\n**影响**：{note}\n"
                            f"**修复**：升级到 {'.'.join(str(x) for x in safe_version)} 以上。"
                        ),
                    }
                )
                matched_here = True
                break
            if matched_here:
                break

    return findings
async def detect_ssrf_src(
    url: str, headers: dict | None = None, *_args: Any, **_kwargs: Any
) -> list[dict[str, Any]]:
    from main import detect_ssrf_enhanced
    return await detect_ssrf_enhanced(url, _query_params(url), headers or None)


async def detect_idor_src(url: str, *_args: Any, **_kwargs: Any) -> list[dict[str, Any]]:
    from main import detect_idor_risk
    return await detect_idor_risk(url, _query_params(url))
detect_file_upload_src = _empty
detect_logic_bypass_src = _empty
async def detect_open_redirect_src(url: str, *_args: Any, **_kwargs: Any) -> list[dict[str, Any]]:
    from main import detect_open_redirect
    return await detect_open_redirect(url, _query_params(url))


async def detect_xxe_src(url: str, headers: dict | None = None, body: str = "", **_kwargs: Any) -> list[dict[str, Any]]:
    from main import detect_xxe
    return await detect_xxe(url, _query_params(url), headers or None, body or "")


async def detect_command_injection_src(
    url: str,
    headers: dict[str, str] | None = None,
    *_args: Any,
    **_kwargs: Any,
) -> list[dict[str, Any]]:
    from main import detect_command_injection
    return await detect_command_injection(url, _query_params(url), headers or None)
async def detect_path_traversal_src(
    url: str,
    headers: dict[str, str] | None = None,
    *_args: Any,
    **_kwargs: Any,
) -> list[dict[str, Any]]:
    """路径遍历。同样不能再留空桩，否则 traversal 检测器永远不报。"""
    from main import detect_directory_traversal

    return await detect_directory_traversal(url, _query_params(url), headers or None)


detect_rce_src = _empty
detect_clickjacking_src = _empty
detect_cors_src = _empty
detect_rate_limit_src = _empty
detect_security_headers_src = _empty
detect_deserialization_src = _empty
