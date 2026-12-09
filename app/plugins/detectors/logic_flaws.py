"""业务逻辑类缺陷：批量赋值、价格篡改、重置令牌可预测。

这三个和注入不一样——请求语法完全合法，发不出任何"触发报错"的 payload。
判据只能落在**服务端把不该接受的值收下了**这件事上：

- 批量赋值：请求体里塞 ``role=admin`` 这种特权字段，服务端本该按白名单丢弃；
  如果它照单全收，并且把结果回显回来，说明字段白名单根本没做。
- 价格篡改：单价由客户端提交，服务端只拿它乘数量、不做下限校验，于是 1 分钱
  也能把订单付掉。
- 重置令牌可预测：令牌回显在响应里；更糟的是能 base64 解出「用户名:固定盐」，
  那不用猜都能给自己伪造一个管理员的。

共同点：都得先发一次基线，再看改动后服务端是否照单全收。没有报错可看，
只能比对前后两次响应——所以这里的每一步都要求"响应里确实出现了我们注入的
那个值"，不靠关键词猜测。
"""

from __future__ import annotations

import base64
import json
import re
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse

import httpx

from app.plugins import (
    BaseVulnDetector,
    Evidence,
    Finding,
    FixSuggestion,
    ScanContext,
    VulnLocation,
)
from app.plugins.detectors._client import with_headers

_FORM_CT = "application/x-www-form-urlencoded"


# ---------------------------------------------------------------- 共用小工具


def _is_json_ct(headers: dict[str, str]) -> bool:
    return "application/json" in (headers.get("content-type") or "").lower()


def _is_form_ct(headers: dict[str, str]) -> bool:
    ct = (headers.get("content-type") or "").lower()
    return not ct or _FORM_CT in ct


def _parse_body(body: str, headers: dict[str, str]) -> tuple[str, Any]:
    """把请求体拆成 ``("json", dict)`` 或 ``("form", dict)``；拆不动返回 ``("", None)``。"""
    if not body:
        return "", None
    if _is_json_ct(headers):
        try:
            data = json.loads(body)
        except (ValueError, TypeError):
            return "", None
        return ("json", data) if isinstance(data, dict) and data else ("", None)
    if _is_form_ct(headers):
        pairs = parse_qsl(body, keep_blank_values=True)
        return ("form", dict(pairs)) if pairs else ("", None)
    return "", None


def _dump_body(kind: str, data: dict) -> tuple[bytes, dict[str, str]]:
    if kind == "json":
        return (
            json.dumps(data, ensure_ascii=False).encode("utf-8"),
            {"Content-Type": "application/json"},
        )
    return urlencode(data).encode("utf-8"), {"Content-Type": _FORM_CT}


def _json_of(resp: httpx.Response) -> Any:
    try:
        return resp.json()
    except Exception:
        return None


def _walk(obj: Any, depth: int = 0) -> Any:
    """深度优先遍历 JSON，产出 (key, value) 对。"""
    if depth > 6:
        return
    if isinstance(obj, dict):
        for key, value in obj.items():
            yield key, value
            yield from _walk(value, depth + 1)
    elif isinstance(obj, list):
        for item in obj[:20]:
            yield from _walk(item, depth + 1)


# ---------------------------------------------------------------- 批量赋值


class MassAssignmentDetector(BaseVulnDetector):
    """请求体里的特权字段被服务端原样收下。

    只测写入类请求（PATCH/PUT/POST）且请求体是对象的情况。判据要求响应里出现
    「同名键 + 同值」的回显：服务端说 updated、把 nickname 存下来了都很正常，
    只有它把 role 也存成 admin 才叫漏洞。
    """

    name = "mass_assignment"
    version = "1.0"
    description = "批量赋值：写入接口未对特权字段做白名单"
    supported_depths = ["standard", "deep"]

    # 字段名 → 用来试探的特权值。只放「语义上一看就不该由用户写」的字段。
    _PRIV_FIELDS: tuple[tuple[str, Any], ...] = (
        ("role", "admin"),
        ("is_admin", True),
        ("isAdmin", True),
        ("is_staff", True),
        ("is_superuser", True),
        ("verified", True),
        ("email_verified", True),
        ("permissions", ["admin"]),
        ("user_type", "admin"),
        ("level", 999),
    )

    _ESCALATION_HINTS = (
        "admin_console",
        "管理员控制台",
        "已获得管理员",
        "privilege escalation",
        "权限提升",
    )

    async def detect(self, context: ScanContext) -> list[Finding]:
        method = (context.method or "GET").upper()
        if method not in ("PATCH", "PUT", "POST"):
            return []
        kind, data = _parse_body(context.body or "", context.headers)
        if kind != "json" or not isinstance(data, dict):
            return []

        # 基线：确认这个接口本身能写成功。写不动的接口（401/404/405）不测，
        # 否则"改完仍失败"会被误当成"没漏洞"，而实际是根本没打进去。
        baseline = None
        json_headers = with_headers(context, {"Content-Type": "application/json"})
        findings: list[Finding] = []
        try:
            async with httpx.AsyncClient(follow_redirects=False) as client:
                try:
                    baseline = await client.request(
                        method,
                        context.url,
                        content=json.dumps(data, ensure_ascii=False).encode("utf-8"),
                        headers=json_headers,
                        timeout=8.0,
                    )
                except Exception:
                    return []
                if baseline.status_code not in (200, 201, 202):
                    return []
                base_json = _json_of(baseline) or {}

                for field, value in self._PRIV_FIELDS:
                    if field in data:
                        continue
                    # 基线里这个字段本来就是这个值（比如账号本身就是管理员），
                    # 再写一遍不算证据——拿"本来就有"当"被提权"是典型的假漏洞。
                    if self._echoed(base_json, field, value):
                        continue
                    mutated = dict(data)
                    mutated[field] = value
                    try:
                        resp = await client.request(
                            method,
                            context.url,
                            content=json.dumps(mutated, ensure_ascii=False).encode("utf-8"),
                            headers=json_headers,
                            timeout=8.0,
                        )
                    except Exception:
                        continue
                    if resp.status_code not in (200, 201, 202):
                        continue

                    echoed = _json_of(resp)
                    if not self._echoed(echoed, field, value):
                        continue

                    # 扫描器不该把目标改坏：立刻把字段写回基线值。
                    # 靶场这类内存态目标尤其明显——不改回来，下一次扫描的基线里
                    # role 已经是 admin，这一关就永远漏报了（实测踩到过）。
                    await self._restore(client, method, context.url, data, field, base_json, json_headers)

                    raw = resp.text or ""
                    escalated = any(h in raw for h in self._ESCALATION_HINTS)
                    findings.append(
                        Finding(
                            title="批量赋值：普通用户可自行写入特权字段",
                            type="mass_assignment",
                            severity="critical" if escalated else "high",
                            description=(
                                f"向 `{urlparse(context.url).path}` 提交资料更新时，请求体里追加了 "
                                f"`{field}={json.dumps(value, ensure_ascii=False)}`，服务端把它原样写进了用户记录"
                                "并回显在响应里。字段白名单缺失，用户可以自行提升权限。"
                            ),
                            url=context.url,
                            location=VulnLocation(
                                url=context.url,
                                parameter=field,
                                parameter_type="body",
                                snippet=f"{field}: {json.dumps(value, ensure_ascii=False)}",
                            ),
                            evidence=Evidence(
                                extra={
                                    "field": field,
                                    "injected_value": value,
                                    "baseline_status": baseline.status_code,
                                    "status_code": resp.status_code,
                                    "escalation_hint": escalated,
                                },
                                request_raw=f"{method} {context.url}\n{json.dumps(mutated, ensure_ascii=False)}",
                                response_raw=raw[:2000],
                            ),
                            fix_suggestion=(
                                "写入用户资料时用字段白名单（DTO / 序列化器只挑允许的字段），"
                                "不要直接把请求体合并进用户对象；角色、权限、认证状态这类字段"
                                "只能由服务端的管理流程改。"
                            ),
                            confidence="high",
                            owasp_category="A01 访问控制失效",
                            cwe_id="CWE-915",
                            fix=FixSuggestion(
                                generic="对写入接口启用字段白名单，特权字段不接受客户端输入。",
                                by_platform={
                                    "Python": "@dataclass/DTO 显式声明可写字段，role 只从会话取",
                                    "Java": "用 @JsonIgnore 或显式 DTO 过滤 role/isAdmin 等字段",
                                    "Node.js": "用白名单 pick(req.body, ['nickname','avatar'])",
                                },
                            ),
                        )
                    )
                    break  # 一个字段就够证明，不必把十个都试一遍
        except Exception:
            return findings
        return findings

    async def _restore(
        self,
        client: httpx.AsyncClient,
        method: str,
        url: str,
        original: dict,
        field: str,
        base_json: Any,
        headers: dict[str, str],
    ) -> None:
        """把被改动过的字段写回基线值。

        扫描器不能留下副作用。批量赋值这一项天然要真写一次数据，写完不还原的话：
        靶场这类内存态目标第二次扫描时 role 已经是 admin，基线检查会直接跳过，
        这一关从此永远漏报——实测踩到过，不是理论问题。
        """
        previous = None
        for key, value in _walk(base_json):
            if key == field:
                previous = value
                break
        payload = dict(original)
        payload[field] = previous
        try:
            await client.request(
                method,
                url,
                content=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                headers=headers,
                timeout=6.0,
            )
        except Exception:  # 还原失败不该影响结论，目标可能本来就不允许写回
            pass

    @staticmethod
    def _echoed(payload: Any, field: str, value: Any) -> bool:
        """响应里有没有出现「同名键 + 同值」——这是服务端确实存下的直接证据。"""
        if payload is None:
            return False
        for key, got in _walk(payload):
            if key != field:
                continue
            if got == value:
                return True
            if isinstance(value, bool) and str(got).lower() == str(value).lower():
                return True
            if isinstance(value, str) and isinstance(got, str) and got.lower() == value.lower():
                return True
        return False


# ---------------------------------------------------------------- 价格篡改


class PriceTamperingDetector(BaseVulnDetector):
    """订单金额由客户端提交、服务端只乘数量不做下限校验。

    判据只有一条：改价之后响应里回显的**总额**等于我们提交的金额。服务端自己
    算价的站点不会命中——它返回的总额和 0.01 差着几个数量级。
    """

    name = "price_tampering"
    version = "1.0"
    description = "业务逻辑：订单单价信任客户端提交值"
    supported_depths = ["standard", "deep"]

    _PRICE_KEYS = ("price", "unit_price", "amount", "cost", "fee", "单价", "price_cents")
    _TOTAL_KEYS = ("total", "total_price", "order_total", "payable", "pay_amount", "amount_total", "应付", "总额")

    async def detect(self, context: ScanContext) -> list[Finding]:
        method = (context.method or "GET").upper()
        if method not in ("POST", "PUT", "PATCH"):
            return []
        kind, data = _parse_body(context.body or "", context.headers)
        if kind not in ("json", "form") or not isinstance(data, dict) or not data:
            return []

        price_fields = [k for k in data if k.lower() in self._PRICE_KEYS]
        if not price_fields:
            return []

        field = price_fields[0]
        tampered_value: Any = 0.01 if kind == "json" else "0.01"
        mutated = dict(data)
        mutated[field] = tampered_value

        content, extra_headers = _dump_body(kind, mutated)
        try:
            async with httpx.AsyncClient(follow_redirects=True) as client:
                resp = await client.request(
                    method,
                    context.url,
                    content=content,
                    headers=with_headers(context, extra_headers),
                    timeout=8.0,
                )
        except Exception:
            return []
        if resp.status_code not in (200, 201, 202):
            return []

        payload = _json_of(resp)
        if payload is None:
            return []

        # 找响应里的总额，看它是不是被我们改小的那个数。
        hit_total = None
        for key, got in _walk(payload):
            if key.lower() not in self._TOTAL_KEYS:
                continue
            number = self._as_number(got)
            if number is None:
                continue
            if number <= 0.02:
                hit_total = (key, number)
                break
        if hit_total is None:
            return []

        return [
            Finding(
                title="订单金额可被客户端篡改",
                type="price_tampering",
                severity="high",
                description=(
                    f"向 `{urlparse(context.url).path}` 提交订单时把 `{field}` 改成 "
                    f"`{tampered_value}`，服务端按这个单价计算总额，响应里的 "
                    f"`{hit_total[0]}` 为 `{hit_total[1]}`——一分钱就能成交。"
                    "金额校验只在前端做，服务端直接信任了提交上来的价格。"
                ),
                url=context.url,
                location=VulnLocation(
                    url=context.url,
                    parameter=field,
                    parameter_type="body",
                    snippet=f"{field}={tampered_value}",
                ),
                evidence=Evidence(
                    extra={
                        "field": field,
                        "tampered_value": tampered_value,
                        "total_field": hit_total[0],
                        "total_value": hit_total[1],
                        "status_code": resp.status_code,
                        "response_snippet": (resp.text or "")[:300],
                    },
                    request_raw=f"{method} {context.url}\n{content.decode('utf-8', 'replace')}",
                    response_raw=(resp.text or "")[:2000],
                ),
                fix_suggestion=(
                    "单价、折扣、总额一律由服务端按商品 ID 查库计算，客户端只能提交商品 ID "
                    "和数量；下单前校验金额下限与是否存在，且金额用整数分存储避免浮点误差。"
                ),
                confidence="high",
                owasp_category="A04 不安全设计",
                cwe_id="CWE-472",
                fix=FixSuggestion(
                    generic="服务端按商品库重新计算金额，忽略客户端提交的价格。",
                    by_platform={
                        "Python": "total = db.item_price(item_id) * qty；不读 request.json['price']",
                        "Java": "BigDecimal 服务端计算，金额用 long 分表示",
                        "Node.js": "从数据库取单价，禁止把 req.body.price 参与计算",
                    },
                ),
            )
        ]

    @staticmethod
    def _as_number(value: Any) -> float | None:
        if isinstance(value, bool):
            return None
        if isinstance(value, (int, float)):
            return float(value)
        if isinstance(value, str):
            try:
                return float(value.strip())
            except ValueError:
                return None
        return None


# ---------------------------------------------------------------- 重置令牌


_B64_LIKE = re.compile(r"^[A-Za-z0-9+/=_-]{8,}$")
_TOKEN_KEYS = ("token", "debug_token", "reset_token", "resetToken", "code", "verify_code", "secret", "key")


class ResetTokenLeakDetector(BaseVulnDetector):
    """重置令牌在响应里回显，且可能是可预测的。

    两档判据：
    - 令牌能 base64 解出 ``用户名:盐`` 这种结构 → 高。这不是"泄露"了，是
      "任何人都能给自己签发一个"。靶场里 ``YWxpY2U6bGFiLTIwMjY=`` 解出来是
      ``alice:lab-2026``，把 alice 换成 admin 就能重置管理员口令。
    - 只是把一大串随机令牌回显在响应里 → 中。生产环境关闭调试输出即可。
    """

    name = "reset_token"
    version = "1.0"
    description = "密码重置令牌回显/可预测"
    supported_depths = ["standard", "deep"]

    _PATH_HINTS = ("forgot", "reset", "recover", "password", "找回", "重置")

    async def detect(self, context: ScanContext) -> list[Finding]:
        method = (context.method or "GET").upper()
        if method != "GET":
            return []

        parsed = urlparse(context.url)
        path_lower = parsed.path.lower()
        query_lower = (parsed.query or "").lower()
        if not any(h in path_lower for h in self._PATH_HINTS) and not any(
            h in query_lower for h in ("user=", "email=", "account=", "username=")
        ):
            return []

        try:
            async with httpx.AsyncClient(follow_redirects=True) as client:
                resp = await client.get(
                    context.url, headers=with_headers(context), timeout=8.0
                )
        except Exception:
            return []
        if resp.status_code != 200:
            return []

        payload = _json_of(resp)
        if payload is None:
            return []

        token_keys = {k.lower() for k in _TOKEN_KEYS}
        for key, value in _walk(payload):
            if not isinstance(value, str) or key.lower() not in token_keys:
                continue
            if not _B64_LIKE.match(value):
                continue

            decoded = self._try_b64(value)
            predictable = decoded is not None and self._looks_like_user_salt(decoded)
            if not predictable and len(value) < 16:
                continue

            return [
                Finding(
                    title=(
                        "密码重置令牌可预测，可直接伪造"
                        if predictable
                        else "密码重置令牌在响应中回显"
                    ),
                    type="reset_token",
                    severity="critical" if predictable else "medium",
                    description=(
                        (
                            f"`{urlparse(context.url).path}` 的响应字段 `{key}` 为 "
                            f"`{value}`，base64 解码后是 `{decoded}`——令牌就是「用户名:固定盐」，"
                            "不含随机数。任何人把用户名换成 admin 重新编码，就能伪造重置令牌"
                            "接管管理员账号。"
                        )
                        if predictable
                        else (
                            f"`{urlparse(context.url).path}` 的响应字段 `{key}` 直接把重置令牌"
                            f"（`{value[:24]}…`）回显给了发起请求的人。若不是调试模式误开，"
                            "说明令牌生成/下发流程有信息泄露。"
                        )
                    ),
                    url=context.url,
                    location=VulnLocation(
                        url=context.url,
                        parameter=key,
                        parameter_type="body",
                        snippet=f"{key}={value[:40]}",
                    ),
                    evidence=Evidence(
                        extra={
                            "field": key,
                            "token": value[:80],
                            "decoded": decoded,
                            "predictable": predictable,
                            "status_code": resp.status_code,
                        },
                        response_raw=(resp.text or "")[:2000],
                    ),
                    fix_suggestion=(
                        "重置令牌必须是服务端生成的密码学随机值（secrets.token_urlsafe(32) / "
                        "SecureRandom），只存哈希、一次性使用、15 分钟过期，并且只能通过邮件"
                        "发送，绝不能出现在响应体里。"
                    ),
                    confidence="high" if predictable else "medium",
                    owasp_category="A02 加密机制失效",
                    cwe_id="CWE-330" if predictable else "CWE-200",
                    fix=FixSuggestion(
                        generic="用密码学随机令牌，服务端只存哈希，禁止在响应里回显。",
                        by_platform={
                            "Python": "secrets.token_urlsafe(32)，库里存 sha256(token)",
                            "Java": "SecureRandom + Base64，令牌与用户绑定并设过期",
                            "Node.js": "crypto.randomBytes(32).toString('hex')",
                        },
                    ),
                )
            ]
        return []

    @staticmethod
    def _try_b64(value: str) -> str | None:
        try:
            raw = base64.b64decode(value.strip() + "=" * (-len(value.strip()) % 4), validate=True)
            text = raw.decode("utf-8")
        except Exception:
            return None
        return text if text.isprintable() and len(text) >= 3 else None

    @staticmethod
    def _looks_like_user_salt(decoded: str) -> bool:
        """``alice:lab-2026`` / ``1001|v1``——用户名加一段固定串，就是可预测。"""
        if not re.match(r"^[A-Za-z0-9_.@-]{2,32}[:|].{2,40}$", decoded):
            return False
        # 纯随机串解出来不会长得像「标识符 + 分隔符 + 有意义的尾巴」
        head, _, tail = decoded.replace("|", ":", 1).partition(":")
        return bool(re.match(r"^[A-Za-z0-9_.@-]+$", head)) and bool(re.search(r"[A-Za-z0-9]", tail))
