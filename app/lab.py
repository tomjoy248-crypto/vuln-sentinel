"""CTF 靶场练习模式：用产品自己的检测器去挖"有标准答案"的漏洞。

这不是独立的做题玩具。每一关的预期漏洞都由真实检测器跑出来，判分依据是
``run_plugin_scan`` 的 finding 列表——用户在靶场里练的就是线上扫描那套引擎。

设计要点：
1. **真离线快扫**：靶场用 fixture 数据（headers/body/ssl）喂给检测器，并把
   ``ScanContext.offline`` 置 True，检测引擎内也不允许再发探测请求（CORS
   Origin 回显、过期组件抓脚本等都会跳过）。临时只启用基于 fixture 的确定性
   检测器，跑完恢复原状——否则 sensitive_endpoint / backup_exposure 这类会
   花 15 秒超时。
2. **预期由检测器定义**：关卡不手写"答案"，而是用一份"漏洞版 fixture"跑一遍
   检测器，把 finding 的 ``(type, name)`` 作为预期。这样检测器升级后答案自动同步，
   不会出现"答案过期、明明报对了却算错"的情况。
3. **修复可验证**：每关有一份"修复版 fixture"，玩家应用修复后复测，
   预期漏洞应当消失——这正是产品"扫描 → 修复 → 复测"主链路的教学版。
4. **合规无关**：靶场不经过 ``validate_scan_target``，因为目标是本地构造的
   fixture，不是真实主机。它不触发任何对外请求。
"""

from __future__ import annotations

import copy
from dataclasses import dataclass, field
from typing import Any

# 靶场允许的确定性检测器：只读 fixture，不发网络请求。
# 选的是覆盖响应头 / 信息泄露 / 过时组件 / SRI / Cookie / CORS / SSL 的核心集，
# 与能力矩阵里的"可以收费"项一一对应。
LAB_DETECTORS: tuple[str, ...] = (
    "header_security",
    "enhanced_header_security",
    "csp_policy_weakness",
    "sri_integrity",
    "frontend_supply_chain",
    "server_exposure",
    "passive_exposure",
    "ssl_info",
    "cookie_security",
    "cors_security",
    "info_leak",
    "outdated_component",
)

# 判分用的身份键：type + name 足以区分同一关里的不同 finding，
# 又不像完整 evidence 那样会因检测细节变化而失配。
def _identity(finding: dict[str, Any]) -> tuple[str, str]:
    return (str(finding.get("type", "")), str(finding.get("name", "")))


@dataclass(frozen=True)
class Challenge:
    """一关靶场：漏洞版与修复版 fixture + 教学信息。"""

    id: str
    title: str
    difficulty: str  # 入门 / 进阶 / 高级
    category: str
    description: str
    hint: str
    lesson: str
    vulnerable: dict[str, Any] = field(repr=False)
    fixed: dict[str, Any] = field(repr=False)

    def public(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "title": self.title,
            "difficulty": self.difficulty,
            "category": self.category,
            "description": self.description,
        }


def _fixture(
    *,
    headers: dict[str, str],
    body: str = "<html><head><title>靶场</title></head><body><h1>示例站点</h1></body></html>",
    is_https: bool = True,
    has_cert: bool = True,
    days_to_expire: int = 200,
    protocols: list[str] | None = None,
) -> dict[str, Any]:
    resolved_protocols = (
        list(protocols)
        if protocols is not None
        else (["TLSv1.2", "TLSv1.3"] if has_cert else [])
    )
    ssl = {
        "has_cert": has_cert,
        "issuer": "示例 CA" if has_cert else "",
        "days_to_expire": days_to_expire if has_cert else 0,
        "protocols": resolved_protocols,
        # ssl_info 检测器认的是 expired / weak 这两个布尔字段。早前 fixture 只给
        # days_to_expire / protocols，导致"证书过期 + 弱协议"在靶场里永远检不出来。
        "expired": not has_cert or days_to_expire < 0,
        "weak": any(
            p in {"SSLv2", "SSLv3", "TLSv1.0", "TLSv1.1"} for p in resolved_protocols
        ),
    }
    return {"headers": headers, "body": body, "is_https": is_https, "ssl_info": ssl}


_SECURE_HEADERS = {
    "server": "nginx",
    "content-type": "text/html; charset=utf-8",
    "strict-transport-security": "max-age=31536000; includeSubDomains",
    "content-security-policy": "default-src 'self'; script-src 'self'",
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "geolocation=(), microphone=()",
    "cache-control": "no-store",
    "x-dns-prefetch-control": "off",
    "set-cookie": "session=abc; Path=/; HttpOnly; Secure; SameSite=Strict",
    "access-control-allow-origin": "https://trusted.example.com",
}


CHALLENGES: tuple[Challenge, ...] = (
    Challenge(
        id="headers-basic",
        title="裸奔的响应头",
        difficulty="入门",
        category="安全配置",
        description="一个看似正常的站点，却把关键的防护响应头全丢了。找出所有缺失项。",
        hint="看看 HSTS、CSP、X-Frame-Options 这些头在不在。",
        lesson="响应头是浏览器侧第一道防线，缺失不等于没攻击，但会让点选、嗅探、点击劫持变得唾手可得。",
        vulnerable=_fixture(
            headers={
                "server": "nginx/1.18.0",
                "content-type": "text/html",
            }
        ),
        fixed=_fixture(headers=_SECURE_HEADERS),
    ),
    Challenge(
        id="info-leak",
        title="注释里的秘密",
        difficulty="入门",
        category="信息泄露",
        description="开发同学把一些东西留在了页面里。别只看渲染出来的文字，看看源码。",
        hint="HTML 注释、异常堆栈、隐藏字段——都可能带出密钥或内部路径。",
        lesson="信息泄露本身未必能直接打穿系统，但它给出攻击面地图；密钥一旦进源码，就等于没有密钥。",
        vulnerable=_fixture(
            headers=_SECURE_HEADERS,
            body=(
                "<html><head><!-- DEBUG_API_KEY=sk_live_51H8xExample --></head>"
                "<body><h1>示例站点</h1>"
                "<pre>java.lang.NullPointerException\n"
                "  at com.example.service.UserService.load(UserService.java:88)</pre>"
                "</body></html>"
            ),
        ),
        fixed=_fixture(
            headers=_SECURE_HEADERS,
            body="<html><head></head><body><h1>示例站点</h1><p>一切正常</p></body></html>",
        ),
    ),
    Challenge(
        id="outdated-components",
        title="年久失修的前端库",
        difficulty="进阶",
        category="供应链",
        description="页面引了几个老库，还从第三方站点加载脚本却没做任何完整性校验。",
        hint="留意 script src 里的版本号，以及跨域脚本有没有 integrity 属性。",
        lesson="前端依赖是供应链攻击的入口：老版本带已知漏洞，CDN 被篡改则能批量投毒。SRI 就是给外链脚本上锁。",
        vulnerable=_fixture(
            headers=_SECURE_HEADERS,
            body=(
                '<html><head>'
                '<script src="https://cdn.example.com/jquery-1.2.3.min.js"></script>'
                '<script src="https://cdn.other.com/bootstrap/3.1.0/bootstrap.min.js"></script>'
                '</head><body><h1>示例站点</h1></body></html>'
            ),
        ),
        fixed=_fixture(
            headers=_SECURE_HEADERS,
            body=(
                '<html><head>'
                '<script src="/js/app.js"></script>'
                '</head><body><h1>示例站点</h1></body></html>'
            ),
        ),
    ),
    Challenge(
        id="cors-cookie",
        title="太热情的跨域与裸奔的 Cookie",
        difficulty="进阶",
        category="会话安全",
        description="这个站点对谁都敞开跨域大门，会话 Cookie 也没设防。",
        hint="检查 Access-Control-Allow-Origin 和 Set-Cookie 的各个属性。",
        lesson="CORS 通配 + 凭证允许等于把用户数据开放给任意站点；Cookie 缺 HttpOnly/Secure/SameSite 则让会话容易被窃取或跨站带上。",
        vulnerable=_fixture(
            headers={
                **_SECURE_HEADERS,
                "access-control-allow-origin": "*",
                "access-control-allow-credentials": "true",
                "set-cookie": "session=s3cr3t; Path=/",
            }
        ),
        fixed=_fixture(headers=_SECURE_HEADERS),
    ),
    Challenge(
        id="plaintext",
        title="明文传输",
        difficulty="入门",
        category="传输安全",
        description="这个页面连 HTTPS 都没开，证书自然也无从谈起。",
        hint="看协议和证书。",
        lesson="明文 HTTP 让中间人可读可改；证书的过期与弱协议版本同样是传输层的硬伤。",
        vulnerable=_fixture(
            headers={"server": "nginx", "content-type": "text/html"},
            is_https=False,
            has_cert=False,
        ),
        fixed=_fixture(headers=_SECURE_HEADERS, is_https=True, has_cert=True),
    ),
    Challenge(
        id="tls-config",
        title="过期证书与老协议",
        difficulty="进阶",
        category="传输安全",
        description="站点开了 HTTPS，但证书早已过期，而且还在用 TLS 1.0 / 1.1。",
        hint="有 HTTPS 不等于传输安全，还要看证书有效期和协议版本。",
        lesson="证书过期会让浏览器直接告警并打断信任链；老旧协议可能被降级攻击利用。HTTPS 是起点，不是终点。",
        vulnerable=_fixture(
            headers=_SECURE_HEADERS,
            is_https=True,
            has_cert=True,
            days_to_expire=-12,
            protocols=["TLSv1.0", "TLSv1.1"],
        ),
        fixed=_fixture(headers=_SECURE_HEADERS),
    ),
    Challenge(
        id="mixed-bag",
        title="综合演练",
        difficulty="高级",
        category="综合",
        description="响应头、信息泄露、过时库、CORS——一次全给你。能找齐吗？",
        hint="前面几关的技巧都用上。",
        lesson="真实站点很少只犯一个错。把 detector 的输出按证据分级、区分确定项与推测项，才是能交付的扫描结论。",
        vulnerable=_fixture(
            headers={
                "server": "Apache/2.4.7",
                "content-type": "text/html",
                "access-control-allow-origin": "*",
                "access-control-allow-credentials": "true",
                "set-cookie": "sid=abc; Path=/",
            },
            body=(
                '<html><head><!-- TOKEN=ghp_examplesecret -->'
                '<script src="https://cdn.example.com/jquery-1.7.2.min.js"></script>'
                '</head><body>org.apache.catalina.LifecycleException</body></html>'
            ),
            is_https=False,
            has_cert=False,
        ),
        fixed=_fixture(headers=_SECURE_HEADERS),
    ),
)

_CHALLENGES_BY_ID = {c.id: c for c in CHALLENGES}


def get_challenge(challenge_id: str) -> Challenge | None:
    return _CHALLENGES_BY_ID.get(challenge_id)


def list_challenges() -> list[dict[str, Any]]:
    return [c.public() for c in CHALLENGES]


async def _run_detectors(fixture: dict[str, Any]) -> list[dict[str, Any]]:
    """用真实检测器跑一份 fixture，只启用 LAB_DETECTORS，跑完恢复注册表状态。"""
    from app.plugins import DetectorRegistry
    from app.plugins.builtin import register_builtin_detectors
    from app.services.scan_service import run_plugin_scan

    # 基准必须在 register 之前取：register_builtin_detectors 会把所有同名检测器
    # 重置为 enabled=True，取晚了就会把用户原本关掉的检测器误开。
    original = {d.name: DetectorRegistry._enabled.get(d.name, True) for d in DetectorRegistry.list()}
    register_builtin_detectors()
    try:
        for name in DetectorRegistry._enabled:
            DetectorRegistry.set_enabled(name, name in LAB_DETECTORS)
        result = await run_plugin_scan(
            "http://lab.invalid/",
            copy.deepcopy(fixture["headers"]),
            bool(fixture["is_https"]),
            copy.deepcopy(fixture["ssl_info"]),
            deep=False,
            body=fixture["body"],
            enable_verification=False,
            target_depth="quick",
            offline=True,
        )
        return result.get("findings", [])
    finally:
        for name, enabled in original.items():
            DetectorRegistry.set_enabled(name, enabled)


class AnswerKeyCache:
    """预期答案缓存：按检测器版本派生，避免每次请求都重跑一遍 fixture。"""

    def __init__(self) -> None:
        self._cache: dict[str, list[dict[str, str]]] = {}

    async def get(self, challenge: Challenge) -> list[dict[str, str]]:
        if challenge.id not in self._cache:
            findings = await _run_detectors(challenge.vulnerable)
            self._cache[challenge.id] = [
                {"type": t, "name": n} for t, n in sorted({_identity(f) for f in findings})
            ]
        return self._cache[challenge.id]


_answer_keys = AnswerKeyCache()


def grade(
    expected: list[dict[str, str]],
    actual_findings: list[dict[str, Any]],
    guesses: list[dict[str, str]] | None = None,
) -> dict[str, Any]:
    """按 (type, name) 匹配预期与实际，给出命中/漏报/误报。

    ``guesses`` 是玩家提交的自测答案（同样是 type+name）。给出时额外返回
    ``player`` 段：找对了几个、漏了几个、报了几个不存在的——这才是练习的分数。
    """
    expected_set = {(e["type"], e["name"]) for e in expected}
    actual_set = {_identity(f) for f in actual_findings}
    hits = sorted(expected_set & actual_set)
    misses = sorted(expected_set - actual_set)
    extras = sorted(actual_set - expected_set)
    total = len(expected_set) or 1
    result: dict[str, Any] = {
        "hit": len(hits),
        "total": len(expected_set),
        "miss": len(misses),
        "false_positive": len(extras),
        "score": round(100 * len(hits) / total),
        "hits": [{"type": t, "name": n} for t, n in hits],
        "misses": [{"type": t, "name": n} for t, n in misses],
        "extras": [{"type": t, "name": n} for t, n in extras],
    }
    if guesses is not None:
        guess_set = {(g.get("type", ""), g.get("name", "")) for g in guesses}
        correct = guess_set & expected_set
        wrong = guess_set - expected_set
        missed = expected_set - guess_set
        result["player"] = {
            "correct": len(correct),
            "total": len(expected_set),
            "wrong": len(wrong),
            "missed": len(missed),
            "score": round(100 * len(correct) / total),
            "correct_items": [{"type": t, "name": n} for t, n in sorted(correct)],
            "wrong_items": [{"type": t, "name": n} for t, n in sorted(wrong)],
            "missed_items": [{"type": t, "name": n} for t, n in sorted(missed)],
        }
    return result


async def scan_challenge(
    challenge_id: str,
    *,
    fixed: bool = False,
    guesses: list[dict[str, str]] | None = None,
) -> dict[str, Any]:
    """扫描一关。fixed=True 时用修复版 fixture，用于验证漏洞确实消失。

    传 ``guesses`` 时按玩家自测答案额外判分；不传则只返回检测器的发现，
    供玩家先扫描取证、再作答。
    """
    challenge = get_challenge(challenge_id)
    if challenge is None:
        raise KeyError(challenge_id)
    fixture = challenge.fixed if fixed else challenge.vulnerable
    findings = await _run_detectors(fixture)
    expected = await _answer_keys.get(challenge)
    result = grade(expected, findings, guesses)
    result.update(
        {
            "challenge_id": challenge.id,
            "mode": "fixed" if fixed else "vulnerable",
            "findings": findings,
            "hint": challenge.hint,
            "lesson": challenge.lesson,
        }
    )
    if fixed:
        # 修复版的验收口径：漏洞版检出的每一项，在修复版里都必须消失。
        # 这里 result["miss"] 表示"预期有、实际没检出"，修复版 miss=total 才对；
        # 同时不允许修复版冒出漏洞版没有的新问题。
        result["passed"] = result["hit"] == 0 and result["false_positive"] == 0
    return result


async def reset_answer_keys() -> None:
    """检测器升级后清缓存，让下一次扫描重新生成答案。"""
    _answer_keys._cache.clear()
