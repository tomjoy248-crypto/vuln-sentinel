"""认证令牌安全检测插件（JWT）。

现有检测体系里 JWT 只作为"泄露的字符串特征"出现，没有真正解析和验证令牌。
本插件补上这块，覆盖三类可复现的问题：

1. 弱 HMAC 密钥：用内置字典对签名重算 HMAC，命中就是确定结论，不存在误报；
2. 签名未校验：把 alg 改成 none 后重放，受保护资源仍返回 2xx 说明服务端根本没验签；
3. 令牌配置缺陷：alg=none 声明、缺少 exp、jku/x5u 指向外域、载荷里塞了敏感字段。

所有判定都基于"可重算 / 可重放"的证据，不做启发式猜测。
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import re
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
from app.plugins.detectors._client import acquire_client

logger = logging.getLogger("vuln_sentinel.plugins.jwt")

# 常见 JWT 前缀形态：header 与 payload 都以 {" 开头，base64url 后基本固定以 eyJ 起头
_JWT_RE = re.compile(r"eyJ[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]*")

# 弱密钥字典。只放真实项目里高频出现的默认值，宁可少不可滥：
# 命中任何一条都靠 HMAC 重算确认，不是"猜"。
WEAK_SECRETS: tuple[str, ...] = (
    "secret",
    "secretkey",
    "secret_key",
    "jwt",
    "jwtsecret",
    "jwt_secret",
    "jwt-secret",
    "jwtkey",
    "password",
    "passw0rd",
    "P@ssw0rd",
    "123456",
    "12345678",
    "1234567890",
    "admin",
    "administrator",
    "root",
    "test",
    "tests",
    "dev",
    "develop",
    "development",
    "prod",
    "production",
    "default",
    "changeme",
    "change_me",
    "changeit",
    "changethis",
    "s3cr3t",
    "topsecret",
    "supersecret",
    "mysecret",
    "my_secret",
    "your-256-bit-secret",
    "your_jwt_secret",
    "your-secret-key",
    "your_secret_key",
    "token",
    "tokenkey",
    "key",
    "apikey",
    "api_key",
    "app",
    "application",
    "auth",
    "qwerty",
    "letmein",
    "iloveyou",
    "1qaz2wsx",
    "abc123",
    "vulnsentinel",
)

# 载荷里不该出现的敏感字段（JWT 只做签名不加密，任何拿到令牌的人都可读）
SENSITIVE_CLAIMS: tuple[str, ...] = (
    "password",
    "passwd",
    "pwd",
    "secret",
    "token",
    "apikey",
    "api_key",
    "id_card",
    "idcard",
    "ssn",
    "credit_card",
    "creditcard",
    "phone",
    "mobile",
    "email",
    "address",
    "private_key",
)

_SUCCESS_MARKERS = (
    "accesstoken",
    "access_token",
    "refresh_token",
    "dashboard",
    "welcome",
    "\"success\":true",
    "\"success\": true",
    "登录成功",
    "authenticated",
)

_FAIL_MARKERS = (
    "invalid token",
    "token invalid",
    "unauthorized",
    "forbidden",
    "signature",
    "jwt expired",
    "not authenticated",
    "token 无效",
    "令牌无效",
    "未授权",
    "请先登录",
)


def _b64url_decode(segment: str) -> bytes:
    """base64url 解码，自动补齐 padding。"""
    padding = "=" * (-len(segment) % 4)
    return base64.urlsafe_b64decode(segment + padding)


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def parse_jwt(token: str) -> tuple[dict[str, Any], dict[str, Any]] | None:
    """解析 JWT 的 header 与 payload。

    解析不出来就返回 None——调用方据此跳过，避免把随机字符串当令牌。
    """
    parts = (token or "").split(".")
    if len(parts) != 3:
        return None
    try:
        header = json.loads(_b64url_decode(parts[0]).decode("utf-8", "replace"))
        payload = json.loads(_b64url_decode(parts[1]).decode("utf-8", "replace"))
    except Exception:
        return None
    if not isinstance(header, dict) or not isinstance(payload, dict):
        return None
    return header, payload


def weak_secret_match(
    token: str, wordlist: tuple[str, ...] | list[str] = WEAK_SECRETS
) -> str | None:
    """用字典对 HS256 签名做 HMAC 重算，命中则返回该密钥。

    这是确定性验证：签名能被某个密钥复现，说明服务端用的就是这个密钥。
    """
    parts = (token or "").split(".")
    if len(parts) != 3 or not parts[2]:
        return None
    try:
        signature = _b64url_decode(parts[2])
    except Exception:
        return None
    signing_input = f"{parts[0]}.{parts[1]}".encode("ascii")
    for candidate in wordlist:
        try:
            expected = hmac.new(
                candidate.encode("utf-8"), signing_input, hashlib.sha256
            ).digest()
        except Exception:
            continue
        if hmac.compare_digest(expected, signature):
            return candidate
    return None


def static_issues(
    header: dict[str, Any], payload: dict[str, Any]
) -> list[dict[str, str]]:
    """基于 header/payload 的静态缺陷判定。

    返回 issue 列表，每项含 code / severity / title / detail / cwe。
    """
    issues: list[dict[str, str]] = []
    alg = str(header.get("alg", "")).strip().lower()

    if alg == "none":
        issues.append(
            {
                "code": "jwt_alg_none_declared",
                "severity": "critical",
                "title": "JWT 使用 alg=none（签名形同虚设）",
                "detail": "令牌头部声明 alg=none，任何客户端都能改载荷后直接使用。",
                "cwe": "CWE-347",
            }
        )

    if "exp" not in payload:
        issues.append(
            {
                "code": "jwt_no_expiry",
                "severity": "medium",
                "title": "JWT 缺少过期时间（exp）",
                "detail": "载荷中没有 exp 字段，令牌一旦泄露即可长期有效，无法回收。",
                "cwe": "CWE-613",
            }
        )

    for claim_key in ("jku", "x5u"):
        value = header.get(claim_key)
        if isinstance(value, str) and value.lower().startswith(("http://", "https://")):
            issues.append(
                {
                    "code": "jwt_key_source_external",
                    "severity": "high",
                    "title": f"JWT 通过 {claim_key} 从外部地址获取验签密钥",
                    "detail": (
                        f"header.{claim_key} = {value}。若服务端跟随该地址取密钥，"
                        "攻击者可自建 JWKS 并伪造任意身份。"
                    ),
                    "cwe": "CWE-347",
                }
            )

    leaked = [
        key
        for key in payload
        if any(marker in str(key).lower() for marker in SENSITIVE_CLAIMS)
    ]
    if leaked:
        issues.append(
            {
                "code": "jwt_sensitive_claims",
                "severity": "medium",
                "title": "JWT 载荷包含敏感字段",
                "detail": f"载荷以明文存放了：{', '.join(sorted(leaked)[:8])}。JWT 只签名不加密，任何持有者都能解出。",
                "cwe": "CWE-200",
            }
        )

    if "kid" in header:
        issues.append(
            {
                "code": "jwt_kid_present",
                "severity": "low",
                "title": "JWT 使用 kid 头（需确认是否做了白名单校验）",
                "detail": (
                    f"header.kid = {header.get('kid')!r}。若 kid 直接拼进文件路径或 SQL 查询，"
                    "会形成路径遍历或注入；需确认取值受白名单约束。"
                ),
                "cwe": "CWE-20",
            }
        )

    return issues


def extract_tokens(*sources: str) -> list[str]:
    """从若干段文本里提取候选 JWT，去重保序。"""
    seen: dict[str, None] = {}
    for text in sources:
        if not text:
            continue
        for match in _JWT_RE.findall(text):
            if parse_jwt(match) and match not in seen:
                seen[match] = None
    return list(seen)


def _origin(url: str) -> str:
    parsed = urlparse(url)
    return f"{parsed.scheme}://{parsed.netloc}"


def _strip_token_headers(headers: dict[str, str]) -> dict[str, str]:
    return {
        key: value
        for key, value in headers.items()
        if key.lower() not in ("authorization", "cookie")
    }


def _forge_alg_none(token: str) -> str:
    """把令牌改成 alg=none 且签名留空；载荷原样保留（只刷新 iat 以避开时间窗）。"""
    header, payload = parse_jwt(token) or ({}, {})
    forged_header = {"alg": "none", "typ": header.get("typ", "JWT")}
    forged_payload = dict(payload)
    if "iat" in forged_payload:
        import time

        forged_payload["iat"] = int(time.time())
    header_seg = _b64url_encode(
        json.dumps(forged_header, separators=(",", ":")).encode("utf-8")
    )
    payload_seg = _b64url_encode(
        json.dumps(forged_payload, separators=(",", ":")).encode("utf-8")
    )
    return f"{header_seg}.{payload_seg}."


class JWTSecurityDetector(BaseVulnDetector):
    """JWT 令牌安全检测。"""

    name = "jwt_security"
    version = "1.0"
    supported_depths = ["quick", "standard", "deep"]

    def __init__(self, weak_secret_wordlist: tuple[str, ...] | None = None) -> None:
        self._wordlist = weak_secret_wordlist or WEAK_SECRETS

    async def detect(self, context: ScanContext) -> list[Finding]:
        tokens = extract_tokens(
            " ".join(context.headers.values()) if context.headers else "",
            context.body or "",
        )
        owned_client = False
        client: httpx.AsyncClient | None = None
        try:
            client, owned_client = acquire_client(context)
            if not tokens:
                tokens = await self._tokens_from_page(client, context)
            if not tokens:
                return []

            findings: list[Finding] = []
            for token in tokens[:3]:
                findings.extend(self._static_findings(token, context))
                weak = weak_secret_match(token, self._wordlist)
                if weak:
                    findings.append(self._weak_secret_finding(token, weak, context))
                live = await self._check_alg_none_acceptance(client, token, context)
                if live:
                    findings.append(live)
            return findings
        except Exception as exc:
            logger.debug("jwt_security detector failed: %s", exc)
            return []
        finally:
            if owned_client and client is not None:
                await client.aclose()

    # ---- 采集 ----

    async def _tokens_from_page(
        self, client: httpx.AsyncClient, context: ScanContext
    ) -> list[str]:
        try:
            resp = await client.get(
                context.url, timeout=8.0, follow_redirects=True, headers=context.headers or None
            )
        except Exception:
            return []
        cookie_text = " ".join(
            f"{k}={v}" for k, v in resp.headers.multi_items() if k.lower() == "set-cookie"
        )
        header_text = " ".join(f"{k}: {v}" for k, v in resp.headers.items())
        return extract_tokens(resp.text or "", cookie_text, header_text)

    # ---- 静态问题 ----

    def _static_findings(self, token: str, context: ScanContext) -> list[Finding]:
        parsed = parse_jwt(token)
        if not parsed:
            return []
        header, payload = parsed
        findings: list[Finding] = []
        for issue in static_issues(header, payload):
            findings.append(
                self._build(
                    context,
                    title=issue["title"],
                    severity=issue["severity"],
                    description=issue["detail"],
                    cwe_id=issue["cwe"],
                    code=issue["code"],
                    token=token,
                    header=header,
                    payload=payload,
                    fix_suggestion=_FIX_BY_CODE.get(issue["code"], _DEFAULT_FIX),
                )
            )
        return findings

    def _weak_secret_finding(
        self, token: str, secret: str, context: ScanContext
    ) -> Finding:
        parsed = parse_jwt(token) or ({}, {})
        return self._build(
            context,
            title="JWT 签名密钥可被猜解（弱密钥）",
            severity="critical",
            description=(
                f"用字典重算 HMAC-SHA256 签名命中密钥 {secret!r}。"
                "任何人拿到该密钥都能伪造任意用户身份的令牌，等同于认证体系完全失守。"
            ),
            cwe_id="CWE-798",
            code="jwt_weak_secret",
            token=token,
            header=parsed[0],
            payload=parsed[1],
            fix_suggestion=(
                "立即更换为 32 字节以上的高强度随机密钥（secrets.token_urlsafe(48)），"
                "并考虑改为 RS256/ES256 非对称签名。历史令牌全部作废。"
            ),
            extra={"matched_secret": secret},
            confidence="high",
            cvss=9.8,
        )

    # ---- 动态重放 ----

    async def _check_alg_none_acceptance(
        self, client: httpx.AsyncClient, token: str, context: ScanContext
    ) -> Finding | None:
        """alg=none 重放：只在"无令牌被拒"的前提下判定，避免公开页误报。"""
        headers = dict(context.headers or {})
        base_headers = _strip_token_headers(headers)
        try:
            baseline = await client.get(
                context.url, timeout=8.0, follow_redirects=False, headers=base_headers or None
            )
        except Exception:
            return None
        # 无令牌就能访问，说明这里不是受保护资源，重放结果没有判定意义
        if baseline.status_code < 400:
            return None

        forged = _forge_alg_none(token)
        forged_headers = dict(base_headers)
        forged_headers["Authorization"] = f"Bearer {forged}"
        if any(k.lower() == "cookie" for k in headers):
            forged_headers["Cookie"] = f"token={forged}"
        try:
            replay = await client.get(
                context.url,
                timeout=8.0,
                follow_redirects=False,
                headers=forged_headers,
            )
        except Exception:
            return None

        if replay.status_code >= 300:
            return None
        body = (replay.text or "").lower()
        if any(marker in body for marker in _FAIL_MARKERS):
            return None
        if not (any(marker in body for marker in _SUCCESS_MARKERS) or replay.status_code == 200):
            return None

        return self._build(
            context,
            title="JWT 未校验签名（alg=none 可绕过认证）",
            severity="critical",
            description=(
                f"不带令牌访问返回 {baseline.status_code}，把 alg 改为 none、签名留空后重放返回 "
                f"{replay.status_code}，说明服务端没有校验签名。攻击者可自造任意身份。"
            ),
            cwe_id="CWE-347",
            code="jwt_alg_none_accepted",
            token=token,
            header={"alg": "none", "typ": "JWT"},
            payload=parse_jwt(token)[1] if parse_jwt(token) else {},
            fix_suggestion=_FIX_BY_CODE["jwt_alg_none_accepted"],
            extra={
                "baseline_status": baseline.status_code,
                "replay_status": replay.status_code,
                "forged_token": forged,
            },
            confidence="high",
            cvss=9.1,
            response_raw=(replay.text or "")[:2000],
        )

    # ---- 构造 ----

    def _build(
        self,
        context: ScanContext,
        *,
        title: str,
        severity: str,
        description: str,
        cwe_id: str,
        code: str,
        token: str,
        header: dict[str, Any],
        payload: dict[str, Any],
        fix_suggestion: str,
        extra: dict[str, Any] | None = None,
        confidence: str = "high",
        cvss: float | None = None,
        response_raw: str = "",
    ) -> Finding:
        masked = f"{token[:18]}...{token[-6:]}" if len(token) > 30 else token
        evidence_extra = {
            "jwt_header": header,
            "jwt_payload": payload,
            "token_masked": masked,
            "issue_code": code,
        }
        evidence_extra.update(extra or {})
        return Finding(
            title=title,
            type="jwt_security",
            severity=severity,
            description=description,
            impact="令牌可被伪造或长期复用，直接导致身份认证绕过与越权访问。",
            url=context.url,
            location=VulnLocation(
                url=context.url,
                parameter="Authorization / Cookie",
                parameter_type="header",
                snippet=masked,
            ),
            evidence=Evidence(
                payload=masked,
                matched_signature=code,
                extra=evidence_extra,
                response_raw=response_raw,
                notes=f"issue={code}",
            ),
            fix_suggestion=fix_suggestion,
            confidence=confidence,
            cvss_score=cvss,
            cwe_id=cwe_id,
            owasp_category="A07 身份认证失败",
            fix=FixSuggestion(
                generic=fix_suggestion,
                by_platform={
                    "spring_boot": (
                        "JwtParser parser = Jwts.parserBuilder()\n"
                        "    .setSigningKey(Keys.hmacShaKeyFor(secret.getBytes()))\n"
                        "    .build();  // 拒绝 alg=none，显式限定允许的算法"
                    ),
                    "express": (
                        "jwt.verify(token, secret, { algorithms: ['HS256'] });"
                        "  // 必须显式指定 algorithms，否则历史版本接受 none"
                    ),
                    "fastapi": (
                        "jwt.decode(token, secret, algorithms=['HS256'],"
                        " options={'require': ['exp', 'iat']})"
                    ),
                },
            ),
            reproduce_steps=[
                f"取到目标令牌（{masked}）",
                "base64url 解码 header/payload，确认 alg 与 exp",
                f"命中的问题编码：{code}",
                "按证据里的 jwt_header / jwt_payload 复现",
            ],
            references=[
                "https://cwe.mitre.org/data/definitions/347.html",
                "https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/06-Session_Management_Testing/10-Testing_JSON_Web_Tokens",
            ],
        )


_FIX_BY_CODE: dict[str, str] = {
    "jwt_alg_none_declared": "服务端必须显式限定允许的签名算法（白名单），拒绝 alg=none。",
    "jwt_alg_none_accepted": (
        "验签时必须显式指定允许的算法白名单，禁止接受 none；"
        "升级 JWT 库到已修复算法混淆问题的版本。"
    ),
    "jwt_no_expiry": "为令牌设置合理的 exp（建议访问令牌 15–60 分钟），并实现 refresh token 轮换。",
    "jwt_key_source_external": "不要把密钥来源交给令牌自身声明；固定使用本地配置的公钥/JWKS。",
    "jwt_sensitive_claims": "令牌载荷只放 sub/role/exp 等最小必要声明，敏感数据留在服务端。",
    "jwt_kid_present": "对 kid 取值做白名单映射，禁止直接拼进文件路径或 SQL。",
}

_DEFAULT_FIX = "按 JWT 安全最佳实践修正令牌签发与校验逻辑。"
