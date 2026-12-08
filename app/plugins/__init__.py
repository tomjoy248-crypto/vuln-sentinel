"""插件化检测引擎。

提供基础接口和注册表，用于动态加载和管理漏洞检测插件。

使用方式:
    from app.plugins import DetectorRegistry, BaseVulnDetector

    # 注册自定义检测器
    class MyDetector(BaseVulnDetector):
        name = "my_custom"
        async def detect(self, context: ScanContext) -> list[Finding]:
            ...

    DetectorRegistry.register(MyDetector())

    # 运行所有检测器
    results = await DetectorRegistry.run_all(context)
"""

from __future__ import annotations

import asyncio
import builtins
import logging
import time
import uuid
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any

logger = logging.getLogger("vuln_sentinel.plugins")


@dataclass
class VulnLocation:
    """漏洞位置信息，支持精准定位。"""

    url: str = ""
    method: str = "GET"
    parameter: str = ""  # 参数名
    parameter_type: str = ""  # query / body / header / cookie / path
    code_location: str = ""  # 文件名:行号（白盒场景）
    snippet: str = ""  # 触发点上下文


@dataclass
class Evidence:
    """漏洞证据，包含请求/响应片段。"""

    request_raw: str = ""  # 原始请求文本
    response_raw: str = ""  # 原始响应文本
    matched_signature: str = ""  # 命中签名
    payload: str = ""  # 测试 payload
    notes: str = ""  # 备注
    screenshot: str | None = None  # 证据截图
    extra: dict[str, Any] = field(default_factory=dict)  # 扩展字段


@dataclass
class FixSuggestion:
    """修复建议，按平台组织。"""

    generic: str = ""  # 通用修复说明
    by_platform: dict[str, str] = field(
        default_factory=dict
    )  # nginx/apache/express/flask/spring_boot/cloudflare
    risk_note: str = ""  # 风险提示


class HeaderMap(dict):
    """大小写不敏感的响应头映射。

    HTTP 头名本身大小写不敏感（RFC 9110 §5.1），但扫描链路里两种写法并存：
    ``scan_service`` 构造上下文时把键统一转小写，而 ``main.py`` 的历史探测函数、
    以及部分检测器又按原始大小写取值（``headers.get("Strict-Transport-Security")``）。
    两者一叠加，就会出现「响应里明明有这个头，检测器却判定缺失」的系统性误报。

    这里把字典做成大小写不敏感：写入时保留首次写入的原始大小写（便于证据展示与
    报文还原），查询、包含判断、删除一律按小写匹配。这样无论下游用哪种写法都能
    取到值，不必逐处去改调用方。
    """

    def __init__(self, data: Any = None, **kwargs: Any) -> None:
        super().__init__()
        # 小写键 -> 实际使用的原始键
        self._lower: dict[str, Any] = {}
        if isinstance(data, dict):
            pairs: Any = data.items()
        elif data:
            pairs = data
        else:
            pairs = ()
        for key, value in pairs:
            self[key] = value
        for key, value in kwargs.items():
            self[key] = value

    def __setitem__(self, key: Any, value: Any) -> None:
        if not isinstance(key, str):
            dict.__setitem__(self, key, value)
            return
        lower = key.lower()
        previous = self._lower.get(lower)
        if previous is not None and previous != key:
            # 同一头以不同大小写重复写入：保留最新的写法，避免出现两个键
            dict.__delitem__(self, previous)
        dict.__setitem__(self, key, value)
        self._lower[lower] = key

    def __getitem__(self, key: Any) -> Any:
        if isinstance(key, str):
            actual = self._lower.get(key.lower())
            if actual is None:
                raise KeyError(key)
            return dict.__getitem__(self, actual)
        return dict.__getitem__(self, key)

    def __delitem__(self, key: Any) -> None:
        if isinstance(key, str):
            actual = self._lower.pop(key.lower(), None)
            if actual is None:
                raise KeyError(key)
            dict.__delitem__(self, actual)
            return
        dict.__delitem__(self, key)

    def __contains__(self, key: object) -> bool:
        if isinstance(key, str):
            return key.lower() in self._lower
        return dict.__contains__(self, key)

    def get(self, key: Any, default: Any = None) -> Any:  # type: ignore[override]
        try:
            return self[key]
        except KeyError:
            return default

    def pop(self, key: Any, *args: Any) -> Any:  # type: ignore[override]
        try:
            value = self[key]
        except KeyError:
            if args:
                return args[0]
            raise
        del self[key]
        return value

    def setdefault(self, key: Any, default: Any = None) -> Any:
        if key not in self:
            self[key] = default
        return self[key]

    def update(self, *args: Any, **kwargs: Any) -> None:  # type: ignore[override]
        other = args[0] if args else None
        if isinstance(other, dict):
            items: Any = other.items()
        elif other:
            items = other
        else:
            items = ()
        for key, value in items:
            self[key] = value
        for key, value in kwargs.items():
            self[key] = value

    def copy(self) -> HeaderMap:
        return HeaderMap(dict.items(self))

    def raw(self) -> dict:
        """转成保留原始大小写键的普通 dict（用于序列化/落库）。"""
        return dict(dict.items(self))


@dataclass
class ScanContext:
    """扫描上下文，传递给每个检测器。"""

    url: str
    headers: dict[str, str] = field(default_factory=dict)
    body: str = ""
    #: 待扫描请求的方法。端点发现会把表单接口（POST/PATCH）也交给检测器，
    #: 但这里早前没记录方法，所有端点一律按 GET 打，请求体白丢——请求体里的
    #: 注入点因此永远测不到。
    method: str = "GET"
    is_https: bool = False
    ssl_info: dict[str, Any] | None = None
    waf_list: list[dict[str, Any]] = field(default_factory=list)
    depth: str = "standard"
    # 证据链：检测器可从中获取最近的请求/响应片段
    evidence_store: EvidenceStore | None = None
    #: 目标页面的响应正文（HTML/JS/JSON）。
    #:
    #: 与 ``body`` 区分：``body`` 是「待扫描请求的请求体」，对 GET 首页恒为空字符串；
    #: 而 SRI、前端供应链、API 路径暴露、OAuth 面、云存储泄露、OIDC 配置、目录列举、
    #: 过期组件等检测器需要的是**页面正文**。早前这些检测器一律读 ``body``，等于
    #: 永远读到空串、永远不产出结果（实测 9 个检测器长期静默）。
    #: ``run_all`` 会在开跑前统一补齐，检测器直接读本字段即可。
    html: str = ""
    #: 离线模式：检测器只允许读上下文里已有的数据，不得再发任何 HTTP 请求。
    #: 靶场用本地 fixture 扫描时必须置 True——否则 CORS 探测、过期组件抓脚本
    #: 会以 ``lab.invalid`` 为起点向外发包，只是恰好解析失败才没造成后果。
    offline: bool = False

    def __post_init__(self) -> None:
        # 统一成大小写不敏感的映射，避免下游混用两种写法取值
        if not isinstance(self.headers, HeaderMap):
            self.headers = HeaderMap(self.headers or {})


@dataclass
class EvidenceStore:
    """轻量级证据存储，记录扫描过程中最近几次 HTTP 交互。"""

    max_entries: int = 20
    _entries: list[dict[str, Any]] = field(default_factory=list)

    def record(
        self,
        method: str,
        url: str,
        request_text: str,
        response_text: str,
        payload: str = "",
        meta: dict[str, Any] | None = None,
    ) -> None:
        """记录一次 HTTP 交互。"""
        self._entries.append(
            {
                "id": str(uuid.uuid4())[:8],
                "method": method,
                "url": url,
                "request_raw": request_text,
                "response_raw": response_text,
                "payload": payload,
                "meta": meta or {},
            }
        )
        if len(self._entries) > self.max_entries:
            self._entries.pop(0)

    def get_by_url(self, url: str) -> dict[str, Any] | None:
        """按 URL 查找最近的交互记录。"""
        for entry in reversed(self._entries):
            if entry["url"] == url:
                return entry
        return None

    def latest(self) -> dict[str, Any] | None:
        """返回最近一条记录。"""
        return self._entries[-1] if self._entries else None


@dataclass
class Finding:
    """插件检测结果。

    字段说明：
    - id: 唯一标识
    - title: 漏洞标题
    - type: 漏洞类型
    - severity: 严重度 critical/high/medium/low/info
    - confidence: 置信度 high/medium/low
    - cvss_score: CVSS v3.1 分数（可选）
    - cwe_id: CWE 编号
    - owasp_category: OWASP 分类
    - description: 漏洞描述
    - url: 漏洞 URL（兼容旧字段）
    - parameter: 漏洞参数（兼容旧字段）
    - location: 精准位置信息
    - evidence: 证据对象
    - raw_evidence: 原始证据字典（兼容旧数据）
    - fix_suggestion: 修复建议文本（兼容旧字段）
    - fix: 结构化修复建议
    - status: 状态 open/confirmed/false_positive/fixed
    """

    # 基础信息
    title: str
    type: str
    severity: str  # critical / high / medium / low / info
    id: str = field(default_factory=lambda: f"VS-{str(uuid.uuid4())[:8].upper()}")

    # 分类与评分
    confidence: str = "high"
    cvss_score: float | None = None
    severity_score: int | None = None
    cvss_vector: str = ""
    cwe_id: str = ""
    owasp_category: str = ""

    # 描述与影响
    description: str = ""
    impact: str = ""

    # 位置（兼容旧字段 + 新结构化字段）
    url: str = ""
    parameter: str = ""
    location: VulnLocation = field(default_factory=VulnLocation)

    # 证据
    evidence: Evidence = field(default_factory=Evidence)
    raw_evidence: dict[str, Any] = field(default_factory=dict)

    # 修复建议
    fix_suggestion: str = ""
    fix: FixSuggestion = field(default_factory=FixSuggestion)
    fix_code: dict[str, str] = field(default_factory=dict)

    # 复现与参考
    reproduce_steps: list[str] = field(default_factory=list)
    references: list[str] = field(default_factory=list)

    # 元信息
    discovered_at: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )

    # 状态
    status: str = "open"

    def to_dict(self) -> dict[str, Any]:
        """转换为兼容旧系统的字典格式。"""
        evidence = {
            "request": self.evidence.request_raw,
            "response": self.evidence.response_raw,
            "request_raw": self.evidence.request_raw,
            "response_raw": self.evidence.response_raw,
            "matched_signature": self.evidence.matched_signature,
            "payload": self.evidence.payload,
            "notes": self.evidence.notes,
            "screenshot": self.evidence.screenshot,
            **self.raw_evidence,
            **self.evidence.extra,
        }
        # 保持旧版 key 的别名兼容
        if self.evidence.request_raw and "request" not in self.raw_evidence:
            evidence["request"] = self.evidence.request_raw
        if self.evidence.response_raw and "response" not in self.raw_evidence:
            evidence["response"] = self.evidence.response_raw

        result = {
            "id": self.id,
            "name": self.title,
            "title": self.title,
            "type": self.type,
            "severity": self.severity,
            "severity_score": self.severity_score,
            "level": {
                "critical": "严重",
                "high": "高风险",
                "medium": "中风险",
                "low": "低风险",
                "info": "信息",
            }.get(self.severity, "中风险"),
            "level_zh": {
                "critical": "严重",
                "high": "高风险",
                "medium": "中风险",
                "low": "低风险",
                "info": "信息",
            }.get(self.severity, "中风险"),
            "confidence_level": self.confidence,
            "confidence": self.confidence,
            "cvss_score": self.cvss_score,
            "cvss_vector": self.cvss_vector,
            "cwe_id": self.cwe_id,
            "owasp": self.owasp_category,
            "owasp_category": self.owasp_category,
            "summary": self.description,
            "description": self.description,
            "impact": self.impact or self.description,
            "url": self.url or self.location.url,
            "parameter": self.parameter or self.location.parameter,
            "location": self.location.snippet
            or self.location.parameter
            or self.location.code_location
            or self.location.url
            or "",
            "location_detail": {
                "url": self.location.url or self.url,
                "method": self.location.method,
                "parameter": self.location.parameter or self.parameter,
                "parameter_type": self.location.parameter_type,
                "code_location": self.location.code_location,
                "snippet": self.location.snippet,
            },
            "evidence": evidence,
            "reproduce_steps": self.reproduce_steps,
            "references": self.references,
            "fix": self.fix_suggestion or self.fix.generic,
            "fix_suggestion": self.fix_suggestion or self.fix.generic,
            "fix_code": self.fix_code or self.fix.by_platform,
            "fixes_by_platform": self.fix.by_platform or self.fix_code,
            "risk_note": self.fix.risk_note,
            "status": self.status,
            "discovered_at": self.discovered_at,
            "ai_advice": f"**漏洞**：{self.title}\n**影响**：{self.impact or self.description}\n**修复**：{self.fix_suggestion or self.fix.generic}",
        }
        return result


class BaseVulnDetector(ABC):
    """漏洞检测器基类。

    所有检测插件必须继承此类并实现 detect 方法。
    """

    # 检测器名称标识
    name: str = ""
    # 检测器版本
    version: str = "1.0"
    # 支持的扫描深度（quick / standard / deep）
    # 这里必须用普通字面量，不能用 field(default_factory=...)：本类不是 dataclass，
    # field() 返回的 Field 对象会成为类属性本身，任何没覆盖它的子类一进
    # is_applicable 就会 `argument of type 'Field' is not iterable`。
    supported_depths: list[str] = ["standard", "deep"]

    @abstractmethod
    async def detect(self, context: ScanContext) -> list[Finding]:
        """执行检测。

        Args:
            context: 扫描上下文

        Returns:
            发现的问题列表（空列表表示未发现）
        """
        ...

    async def is_applicable(self, context: ScanContext) -> bool:
        """判断当前扫描场景是否适用本检测器。

        子类可覆盖此方法实现条件检测。
        """
        return context.depth in self.supported_depths


class DetectorRegistry:
    """检测器注册表。

    管理所有已注册的检测器，提供批量运行能力。
    单例模式，模块级全局实例。
    """

    _detectors: builtins.list[BaseVulnDetector] = []
    _enabled: dict[str, bool] = {}  # name -> enabled

    @classmethod
    def register(cls, detector: BaseVulnDetector) -> None:
        """注册检测器。同名重复注册时替换旧实例，而不是追加。

        幂等性是刚需：注册入口不止一处（应用启动、run_plugin_scan、
        离线回归脚本），只要有一个调用方没做守卫，检测器就会被追加两遍，
        整个扫描的请求数、耗时、finding 数全部翻倍——而且发现不了，
        因为结果看起来「只是慢了一点、报得多了一点」。

        替换而不是忽略，是为了让热重载/改配置后重新注册能生效。
        """
        if not detector.name:
            raise ValueError("Detector must have a name")
        for index, existing in enumerate(cls._detectors):
            if existing.name == detector.name:
                cls._detectors[index] = detector
                cls._enabled[detector.name] = True
                logger.debug("Detector replaced: %s v%s", detector.name, detector.version)
                return
        cls._detectors.append(detector)
        cls._enabled[detector.name] = True
        logger.info("Detector registered: %s v%s", detector.name, detector.version)

    @classmethod
    def unregister(cls, name: str) -> bool:
        """注销检测器。"""
        for i, d in enumerate(cls._detectors):
            if d.name == name:
                cls._detectors.pop(i)
                cls._enabled.pop(name, None)
                logger.info("Detector unregistered: %s", name)
                return True
        return False

    @classmethod
    def get(cls, name: str) -> BaseVulnDetector | None:
        """按名称获取检测器。"""
        for d in cls._detectors:
            if d.name == name:
                return d
        return None

    @classmethod
    def list(cls) -> builtins.list[BaseVulnDetector]:
        """列出所有已注册检测器。"""
        return cls._detectors.copy()

    @classmethod
    def set_enabled(cls, name: str, enabled: bool) -> None:
        """启用/禁用检测器。"""
        cls._enabled[name] = enabled

    @classmethod
    def is_enabled(cls, name: str) -> bool:
        """检测器是否启用。"""
        return cls._enabled.get(name, True)

    # 插件耗时阈值（毫秒）：超过此值才打印详细日志
    _SLOW_PLUGIN_THRESHOLD_MS = 2000.0
    # 单个检测器的执行预算。超时只隔离该检测器，避免慢目标拖垮整次扫描。
    _DETECTOR_TIMEOUT_SECONDS = {
        "quick": 8.0,
        "standard": 15.0,
        "deep": 30.0,
    }

    @classmethod
    async def ensure_page_html(cls, context: ScanContext) -> None:
        """补齐目标页面正文，供需要分析 HTML 的检测器使用。

        很多人以为 ``context.body`` 就是页面 HTML，于是九个检测器（SRI、前端供应链、
        API 路径暴露、OAuth 面、云存储泄露、OIDC 配置、目录列举、过期组件、被动信息
        暴露）全都读它。但 ``body`` 的语义是「待扫描请求的请求体」，GET 首页时恒为空，
        这些检测器因此永远读到空串、永远不产出结果。

        这里统一请求一次并写入 ``context.html``：既避免每个检测器各发一遍请求，
        也让「页面正文」有一个语义明确的存放位置。
        """
        if context.html:
            return
        if context.offline:
            # 靶场等离线场景：调用方传进来的 body 就是页面正文，绝不能为了让
            # 检测器读到 html 而发一个请求——那正是"靶场完全离线"承诺的漏洞。
            context.html = context.body or ""
            return
        try:
            import httpx

            async with httpx.AsyncClient(follow_redirects=True, timeout=10.0) as client:
                resp = await client.get(
                    context.url,
                    headers={
                        "User-Agent": "Mozilla/5.0 (compatible; VulnSentinel)",
                        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
                    },
                )
            if resp.status_code < 400:
                context.html = (resp.text or "")[: 512 * 1024]
        except Exception as exc:  # 取不到正文不影响其它检测器
            logger.debug("ensure_page_html failed on %s: %s", context.url, exc)

    @classmethod
    async def run_all(cls, context: ScanContext) -> dict[str, builtins.list[Finding]]:
        """并行运行所有启用的检测器。

        仅在插件出错或耗时超过阈值时打印详细日志，
        批次结束后始终打印汇总信息。每个检测器都有独立执行预算，
        超时的检测器会被隔离，其他检测结果仍会正常返回。

        Args:
            context: 扫描上下文

        Returns:
            字典：检测器名称 -> 发现的问题列表
        """
        # 先补齐页面正文：依赖 HTML 的检测器都从这里读，缺了会静默不报
        await cls.ensure_page_html(context)

        # 收集适用的检测器
        applicable: builtins.list[BaseVulnDetector] = []
        for detector in cls._detectors:
            if not cls.is_enabled(detector.name):
                continue
            if not await detector.is_applicable(context):
                continue
            applicable.append(detector)

        if not applicable:
            return {}

        batch_start = time.time()
        timings: dict[str, float] = {}  # name -> elapsed_ms
        counts: dict[str, int] = {}  # name -> finding_count
        timeout_seconds = cls._DETECTOR_TIMEOUT_SECONDS.get(context.depth, 15.0)

        async def _timed(name: str, coro: Any) -> builtins.list[Finding]:
            """Run one detector within its budget and isolate slow failures."""
            t0 = time.time()
            try:
                result = await asyncio.wait_for(coro, timeout=timeout_seconds)
                elapsed = (time.time() - t0) * 1000
                timings[name] = elapsed
                count = len(result) if result else 0
                counts[name] = count
                # 仅超过阈值时打印详细日志
                if elapsed > cls._SLOW_PLUGIN_THRESHOLD_MS:
                    logger.warning(
                        "Plugin '%s' SLOW: %d finding(s) in %.1fms (threshold %.0fms)",
                        name,
                        count,
                        elapsed,
                        cls._SLOW_PLUGIN_THRESHOLD_MS,
                    )
                return result
            except asyncio.TimeoutError:
                elapsed = (time.time() - t0) * 1000
                timings[name] = elapsed
                counts[name] = 0
                logger.warning(
                    "Plugin '%s' timed out after %.1fs; continuing with other detectors",
                    name,
                    timeout_seconds,
                )
                return []
            except Exception as exc:
                elapsed = (time.time() - t0) * 1000
                timings[name] = elapsed
                counts[name] = 0
                logger.warning(
                    "Plugin '%s' failed after %.1fms: %s: %s",
                    name,
                    elapsed,
                    type(exc).__name__,
                    exc,
                )
                raise

        # 创建带计时的协程
        tasks = [_timed(d.name, d.detect(context)) for d in applicable]
        names = [d.name for d in applicable]

        results = await asyncio.gather(*tasks, return_exceptions=True)

        total_elapsed = (time.time() - batch_start) * 1000
        findings_map: dict[str, list[Finding]] = {}
        total_findings = 0
        for name, result in zip(names, results):
            if isinstance(result, Exception):
                findings_map[name] = []
            else:
                findings_map[name] = result
                total_findings += len(result) if result else 0

        # 汇总日志：检测器数量、总发现数、总耗时、最慢的插件（始终打印）
        slowest_name = max(timings, key=timings.get) if timings else "N/A"
        slowest_ms = timings.get(slowest_name, 0.0)
        logger.info(
            "Plugin batch complete: %d detector(s), %d finding(s), "
            "total %.1fms, slowest: %s (%.1fms)",
            len(applicable),
            total_findings,
            total_elapsed,
            slowest_name,
            slowest_ms,
        )

        return findings_map

    @classmethod
    def reset(cls) -> None:
        """清空所有注册（主要用于测试）。"""
        cls._detectors.clear()
        cls._enabled.clear()
