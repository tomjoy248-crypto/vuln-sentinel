"""扫描服务：基于插件注册表的扫描调度与结果聚合。

集成完整的扫描后处理流水线：
  插件检测 → 误报控制 → Finding 去重与关联 → 交叉验证 → 质量评估
"""

from __future__ import annotations

import asyncio
import hashlib
import logging
import random
import time
from datetime import datetime, timezone
from typing import Any

import httpx

from app.dedup import FindingDeduplicator
from app.plugins import DetectorRegistry, EvidenceStore, ScanContext
from app.plugins._compat import findings_to_old_list
from app.plugins.builtin import register_builtin_detectors
from app.quality.fp_control import FalsePositiveControl
from app.quality.quality_assessment import assess_scan_quality
from app.services.discovery_crawler import DiscoveryCrawler
from app.services.fuzz_engine import FuzzEngine, fuzz_results_to_findings
from app.verification.cross_validator import CrossValidator

logger = logging.getLogger("vuln_sentinel.scan_service")

_CV_CACHE: dict[str, tuple[float, list[dict[str, Any]]]] = {}
_CV_CACHE_TTL = 600.0
_CV_CACHE_MAX = 256


def _cv_cache_key(findings: list[dict[str, Any]]) -> str:
    parts: list[str] = []
    for finding in findings:
        parts.append(
            "|".join(
                [
                    str(finding.get("name", "")),
                    str(finding.get("severity", "")),
                    str(finding.get("confidence", "")),
                    str(finding.get("url", "")),
                    str(finding.get("parameter", "")),
                    str(finding.get("location", "")),
                    str(finding.get("evidence", {}).get("matched_signature", "")),
                ]
            )
        )
    digest = hashlib.sha256("\n".join(sorted(parts)).encode("utf-8", errors="ignore")).hexdigest()
    return digest


def _get_cached_cv(findings: list[dict[str, Any]]) -> list[dict[str, Any]] | None:
    now = time.time()
    key = _cv_cache_key(findings)
    cached = _CV_CACHE.get(key)
    if not cached:
        return None
    created_at, payload = cached
    if now - created_at > _CV_CACHE_TTL:
        _CV_CACHE.pop(key, None)
        return None
    return payload


def _set_cached_cv(findings: list[dict[str, Any]], payload: list[dict[str, Any]]) -> None:
    key = _cv_cache_key(findings)
    if len(_CV_CACHE) >= _CV_CACHE_MAX:
        oldest_key = min(_CV_CACHE.items(), key=lambda item: item[1][0])[0]
        _CV_CACHE.pop(oldest_key, None)
    _CV_CACHE[key] = (time.time(), payload)


def _ensure_plugins_registered() -> None:
    """确保内置插件至少注册一次。"""
    if not DetectorRegistry.list():
        register_builtin_detectors()


def _calculate_score(findings: list[dict[str, Any]]) -> dict[str, Any]:
    """根据 findings 计算参考评分与汇总。

    评分偏保守：高置信度高危项影响更大，低置信度项影响更小，
    避免单条弱证据把结果拉得过低。"""
    score = 100
    summary = {"critical": 0, "high": 0, "medium": 0, "low": 0, "info": 0, "total": 0}
    severity_weights = {"critical": 25, "high": 15, "medium": 8, "low": 3, "info": 0}
    confidence_multipliers = {"critical": 1.0, "high": 1.0, "medium": 0.7, "low": 0.4, "info": 0.2}
    verification_multipliers = {"confirmed": 1.0, "probable": 0.85, "suspected": 0.6}
    for finding in findings:
        sev = str(finding.get("severity", "info")).lower()
        conf_value = finding.get("adjusted_confidence") or finding.get("confidence") or ""
        conf = str(conf_value).lower()
        summary[sev] = summary.get(sev, 0) + 1
        summary["total"] += 1
        weight = severity_weights.get(sev, 0)
        multiplier = confidence_multipliers.get(conf, 1.0)
        verification = str(finding.get("verification_status", "")).lower()
        multiplier *= verification_multipliers.get(verification, 1.0)
        if finding.get("is_likely_fp"):
            multiplier *= 0.5
        if conf == 'info':
            multiplier *= 0.6
        score -= int(round(weight * multiplier))
    if summary["total"] == 0:
        risk_level = "low"
    else:
        score = max(10, min(100, score))
        risk_level = (
            "critical"
            if score < 40
            else "high"
            if score < 60
            else "medium"
            if score < 80
            else "low"
        )
    return {"score": score, "risk_level": risk_level, "summary": summary}


async def _run_cross_validation(findings: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """对 findings 执行交叉验证，失败时返回原始结果不阻塞主流程。"""
    cached = _get_cached_cv(findings)
    if cached is not None:
        logger.info("Cross-validation cache hit for %d findings", len(findings))
        return cached
    validator = CrossValidator()
    try:
        enriched = await validator.validate_finding_batch(findings)
        verified_count = sum(
            1 for f in enriched if f.get("verification_status") == "confirmed"
        )
        probable_count = sum(
            1 for f in enriched if f.get("verification_status") == "probable"
        )
        suspected_count = sum(
            1 for f in enriched if f.get("verification_status") == "suspected"
        )
        logger.info(
            "Cross-validation: %d confirmed, %d probable, %d suspected (total %d)",
            verified_count,
            probable_count,
            suspected_count,
            len(enriched),
        )
        _set_cached_cv(findings, enriched)
        return enriched
    except Exception as exc:
        logger.warning("Cross-validation failed, returning original findings: %s", exc)
        return findings


#: OAST 命中后按探测类型生成的结论。``confidence`` 一律 high——回连记录是
#: 目标服务器自己发起的请求，不存在「可能是误报」的余地。
_OAST_TEMPLATES: dict[str, dict[str, Any]] = {
    "ssrf": {
        "title": "SSRF 漏洞（带外回连已确认）",
        "severity": "critical",
        "owasp": "A10:2021 - Server-Side Request Forgery",
        "cwe": "CWE-918",
        "what": "参数被当作后端请求目标，服务器替攻击者访问了外部地址",
        "impact": "可探测内网拓扑、访问云元数据获取临时凭据、绕过边界防火墙",
        "fix": (
            "禁止用户输入直接作为后端请求目标；对目标做 DNS 解析后校验 IP 段，"
            "并只放行协议与端口白名单。重定向要逐跳校验，不能只在入口校验一次。"
        ),
    },
    "xxe": {
        "title": "盲 XXE 漏洞（带外回连已确认）",
        "severity": "high",
        "owasp": "A05:2021 - Security Misconfiguration",
        "cwe": "CWE-611",
        "what": "XML 解析器加载了外部实体，解析阶段就去请求了攻击者指定的 DTD",
        "impact": "可读取服务器本地文件、探测内网服务，个别环境下可造成 SSRF 或拒绝服务",
        "fix": (
            "禁用 DTD 与外部实体。Java: factory.setFeature("
            "\"http://apache.org/xml/features/disallow-doctype-decl\", true)；"
            "Python: defusedxml 替换标准库 ElementTree；PHP: libxml_disable_entity_loader(true)。"
        ),
    },
    "cmdi": {
        "title": "命令注入漏洞（带外回连已确认）",
        "severity": "critical",
        "owasp": "A03:2021 - Injection",
        "cwe": "CWE-78",
        "what": "参数被拼进系统命令，服务器执行了注入的 curl / nslookup",
        "impact": "可直接在服务器上执行任意命令，通常意味着主机完全沦陷",
        "fix": (
            "不要拼接命令字符串。Python 用 subprocess.run([...], shell=False)；"
            "Node.js 用 execFile 传参数数组；Java 用 ProcessBuilder 传 List。"
            "无法避免拼接时用白名单校验参数取值。"
        ),
    },
}


def _oast_finding(probe: Any, hits: list[Any]) -> Any:
    """把一条回连记录翻译成 finding。"""
    from app.plugins import Evidence, Finding, FixSuggestion, VulnLocation

    tpl = _OAST_TEMPLATES.get(probe.kind)
    if tpl is None:  # 未知类型不猜结论
        return None

    param = str(probe.meta.get("param") or "")
    evidence_lines = [hit.describe() for hit in hits[:5]]
    return Finding(
        title=tpl["title"],
        type=probe.kind,
        severity=tpl["severity"],
        description=(
            f"参数 '{param}' 处注入的回连地址被目标服务器实际访问："
            + "；".join(evidence_lines)
            + f"。目标发起了对 {probe.host} 的请求，说明{tpl['what']}。"
        ),
        url=probe.target or "",
        location=VulnLocation(
            url=probe.target or "",
            parameter=param,
            parameter_type="url_parameter" if param else "path",
            snippet=probe.host,
        ),
        evidence=Evidence(
            extra={
                "oast_host": probe.host,
                "oast_kind": probe.kind,
                "callback_count": len(hits),
                "callbacks": evidence_lines,
                "remote": [hit.remote for hit in hits[:5]],
                "protocols": sorted({hit.protocol for hit in hits}),
            }
        ),
        fix_suggestion=tpl["fix"],
        confidence="high",
        owasp_category=tpl["owasp"],
        cwe_id=tpl["cwe"],
        fix=FixSuggestion(generic=tpl["fix"]),
    )


async def _collect_oast_findings() -> list[Any]:
    """等本轮带外回连，把命中翻译成 finding。

    OAST 未配置时 ``session.enabled`` 为 False，这里直接返回空——扫描行为与
    升级前完全一致，不会因为没开通带外通道而少报或变慢。
    """
    from app.plugins import oast

    session = oast.get_oast_session()
    if not session.enabled or not session.probes:
        return []

    try:
        hits_by_token = await session.collect()
    except Exception as exc:
        logger.warning("OAST 收网失败: %s", exc)
        return []
    finally:
        await session.close()

    if not hits_by_token:
        logger.info("OAST：%d 个探测均无回连", len(session.probes))
        return []

    findings: list[Any] = []
    for probe in session.probes:
        hits = hits_by_token.get(probe.token) or []
        if not hits:
            continue
        finding = _oast_finding(probe, hits)
        if finding is not None:
            findings.append(finding)
    return findings


async def run_plugin_scan(
    url: str,
    headers: dict[str, str],
    is_https: bool,
    ssl_info: dict[str, Any],
    waf: str | None = None,
    deep: bool = False,
    body: str = "",
    method: str = "",
    enable_verification: bool = True,
    target_depth: str = "",
    offline: bool = False,
) -> dict[str, Any]:
    """使用插件化检测引擎执行扫描。

    返回结构与 src_scanner.run_src_scan 保持一致，确保前端与测试兼容。

    后处理流水线：
      1. 插件检测器并行执行
      1.9 带外通道收网（OAST）：等待本轮注入的回连记录
      2. 误报控制：启发式分析并标记潜在误报
      3. Finding 去重与关联：合并重复 finding，标注关联组
      4. 交叉验证：对关键漏洞类型进行多技术验证（可配置）
      5. 质量评估：生成扫描质量评分

    ``target_depth`` 只用于决定要不要开 OAST：quick 档承诺 1-2 秒出结果，
    等一个 12 秒的回连窗口会把预算撑爆。不传时按 standard 处理。

    ``offline=True`` 给靶场等本地 fixture 场景用：检测器只读上下文，不再发
    探测请求（CORS Origin 回显、过期组件抓脚本等）。
    """
    import src_scanner

    _ensure_plugins_registered()
    start_ts = time.time()
    phase_timings: dict[str, float] = {}  # phase_name -> elapsed_ms

    # 每轮扫描都要干净的带外会话：上一轮的 probe 与命中不能带过来，
    # 否则会把 A 站的回连算到 B 站头上。
    from app.plugins import oast as _oast

    _oast.reset_oast_session(enabled=(target_depth or "standard") != "quick")

    store = EvidenceStore(max_entries=50)
    src_scanner.set_evidence_store(store)
    context = ScanContext(
        url=url,
        headers={k.lower(): v for k, v in (headers or {}).items()},
        body=body or "",
        method=(method or "GET").upper(),
        is_https=is_https,
        ssl_info=ssl_info or {},
        waf_list=[{"name": waf}] if waf else [],
        depth="deep" if deep else "standard",
        evidence_store=store,
        offline=offline,
    )

    # 1. 插件检测器并行执行（首页上下文）
    _phase_start = time.time()
    results = await DetectorRegistry.run_all(context)
    plugin_findings: list[Any] = []
    for detector_findings in results.values():
        plugin_findings.extend(detector_findings)
    phase_timings["plugin_detection"] = (time.time() - _phase_start) * 1000

    # 1.5 端点发现：扩大覆盖面（仅在 deep 模式下开启，避免 standard 超时）
    endpoints: list[Any] = []
    if deep:
        _phase_start = time.time()
        try:
            crawler = DiscoveryCrawler(
                max_pages=15 if deep else 8,
                request_timeout=4.0,
                total_timeout=15.0 if deep else 8.0,
                max_forms=10 if deep else 5,
            )
            endpoints = await crawler.discover(url, headers=context.headers)
            logger.info("Running detectors on %d discovered endpoints", len(endpoints))

            async def _run_on_endpoint(ep: Any) -> list[Any]:
                sub_ctx = ScanContext(
                    url=ep.url,
                    headers=context.headers,
                    body=ep.body or "",
                    method=(ep.method or "GET").upper(),
                    is_https=is_https,
                    ssl_info=ssl_info or {},
                    waf_list=context.waf_list,
                    depth="deep" if deep else "standard",
                    evidence_store=store,
                    offline=context.offline,
                )
                sub_results = await DetectorRegistry.run_all(sub_ctx)
                collected: list[Any] = []
                for detector_findings in sub_results.values():
                    for finding in detector_findings:
                        # 记录发现来源，方便后续定位
                        finding.url = ep.url
                        finding.location.url = ep.url
                        if ep.method != "GET":
                            finding.location.method = ep.method
                        collected.append(finding)
                return collected

            if endpoints:
                endpoint_tasks = [_run_on_endpoint(ep) for ep in endpoints]
                endpoint_results = await asyncio.gather(
                    *endpoint_tasks, return_exceptions=True
                )
                for res in endpoint_results:
                    if isinstance(res, list):
                        plugin_findings.extend(res)
                    elif isinstance(res, Exception):
                        logger.warning("Endpoint detection error: %s", res)
        except Exception as exc:
            logger.warning("Endpoint discovery disabled or failed: %s", exc)
        phase_timings["endpoint_discovery"] = (time.time() - _phase_start) * 1000

    # 1.6 表单注入快速通道（standard 档）
    #
    # 登录框、下单、数据导入这类接口，注入点全在请求体里，query 上什么都没有。
    # 只测 URL 参数的话这些接口永远检不出来。这里在 standard 档做一次「就近
    # 解析表单 + 只跑请求体注入检测器」，不站内爬行，成本控制在几个请求内。
    if not deep and (target_depth or "standard") != "quick":
        _phase_start = time.time()
        try:
            form_crawler = DiscoveryCrawler(
                max_pages=1,
                request_timeout=4.0,
                total_timeout=6.0,
                max_forms=5,
            )
            form_endpoints = [
                ep
                for ep in await form_crawler.discover(url, headers=context.headers)
                if ep.method.upper() not in ("GET", "HEAD") and ep.body
            ]
            if form_endpoints:
                from app.plugins.detectors.body_injection import BodyInjectionDetector

                body_detector = BodyInjectionDetector()
                for ep in form_endpoints[:5]:
                    sub_ctx = ScanContext(
                        url=ep.url,
                        headers=context.headers,
                        body=ep.body,
                        method=ep.method.upper(),
                        is_https=is_https,
                        ssl_info=ssl_info or {},
                        waf_list=context.waf_list,
                        depth="standard",
                        evidence_store=store,
                        offline=context.offline,
                    )
                    plugin_findings.extend(await body_detector.detect(sub_ctx))
        except Exception as exc:
            logger.warning("Form injection quick pass failed: %s", exc)
        phase_timings["form_injection"] = (time.time() - _phase_start) * 1000

    # 2. 参数 fuzz：对发现的端点执行定向注入测试（deep 模式启用）
    if deep:
        _phase_start = time.time()
        try:
            fuzzer = FuzzEngine(
                techniques=[
                    "sqli",
                    "xss",
                    "ssti",
                    "cmdi",
                    "traversal",
                    "ssrf",
                    "open_redirect",
                    "xxe",
                    "crlf",
                ],
                request_timeout=6.0,
                max_params=12,
            )
            fuzz_targets = [url]
            fuzz_payloads: list[tuple[str, str, str]] = []
            if endpoints:
                for ep in endpoints:
                    if not ep.url:
                        continue
                    if "?" in ep.url:
                        fuzz_targets.append(ep.url)
                    if getattr(ep, "body", "") and getattr(ep, "parameter_names", None):
                        fuzz_payloads.append((ep.url, ep.body or "", getattr(ep, "method", "GET")))
            fuzz_targets = list(dict.fromkeys(fuzz_targets))[:20]  # 去重并限制数量

            fuzz_results_map = await fuzzer.fuzz_multiple(
                urls=fuzz_targets,
                headers=context.headers,
                max_concurrency=3,
            )
            fuzz_count = 0
            for target_url, fuzz_results in fuzz_results_map.items():
                if fuzz_results:
                    converted = fuzz_results_to_findings(fuzz_results, target_url)
                    plugin_findings.extend(converted)
                    fuzz_count += len(converted)

            if fuzz_payloads:
                async with httpx.AsyncClient(
                    timeout=fuzzer.request_timeout + 2,
                    follow_redirects=fuzzer.follow_redirects,
                    headers=context.headers,
                ) as fuzz_client:
                    for target_url, body, method in fuzz_payloads[:10]:
                        if method.upper() != "POST":
                            continue
                        try:
                            extra_results = await fuzzer.fuzz_url(
                                fuzz_client,
                                target_url,
                                headers=context.headers,
                                body=body,
                                content_type="application/x-www-form-urlencoded",
                                method=method,
                            )
                        except Exception as exc:
                            logger.debug("Form fuzz failed for %s: %s", target_url, exc)
                            continue
                        if extra_results:
                            converted = fuzz_results_to_findings(extra_results, target_url)
                            plugin_findings.extend(converted)
                            fuzz_count += len(converted)
            if fuzz_count > 0:
                logger.info("Fuzzing found %d potential injection issues", fuzz_count)
        except Exception as exc:
            logger.warning("Fuzzing engine failed: %s", exc)
        phase_timings["fuzzing"] = (time.time() - _phase_start) * 1000

    # 1.9 带外通道收网：这一轮所有 OAST 注入只在这里等一次
    _phase_start = time.time()
    oast_findings = await _collect_oast_findings()
    if oast_findings:
        plugin_findings.extend(oast_findings)
        logger.info("OAST 确认 %d 条带外证据", len(oast_findings))
    phase_timings["oast"] = (time.time() - _phase_start) * 1000

    findings = findings_to_old_list(plugin_findings)

    # 2. 误报控制
    _phase_start = time.time()
    fp_controller = FalsePositiveControl(threshold=0.35)
    findings = fp_controller.analyze_batch(findings)
    fp_marked = sum(1 for f in findings if f.get("is_likely_fp"))
    if fp_marked:
        logger.info("False-positive control marked %d findings", fp_marked)
    phase_timings["fp_control"] = (time.time() - _phase_start) * 1000

    # 3. Finding 去重与关联
    _phase_start = time.time()
    deduper = FindingDeduplicator()
    findings, dedup_stats = deduper.deduplicate(findings)
    phase_timings["dedup"] = (time.time() - _phase_start) * 1000

    # 4. 交叉验证（standard/deep 默认开启，quick 可关闭）
    _phase_start = time.time()
    verification_stats = {
        "enabled": bool(enable_verification),
        "confirmed": 0,
        "probable": 0,
        "suspected": 0,
    }
    if enable_verification and findings:
        findings = await _run_cross_validation(findings)
        verification_stats["confirmed"] = sum(
            1 for f in findings if f.get("verification_status") == "confirmed"
        )
        verification_stats["probable"] = sum(
            1 for f in findings if f.get("verification_status") == "probable"
        )
        verification_stats["suspected"] = sum(
            1 for f in findings if f.get("verification_status") == "suspected"
        )
    phase_timings["cross_validation"] = (time.time() - _phase_start) * 1000

    # 5. 质量评估
    _phase_start = time.time()
    duration_ms = int((time.time() - start_ts) * 1000)
    quality = assess_scan_quality(
        findings=findings,
        scan_duration_ms=duration_ms,
        depth="deep" if deep else "standard",
        target_url=url,
    )
    phase_timings["quality_assessment"] = (time.time() - _phase_start) * 1000

    stats = _calculate_score(findings)

    # 生成与 run_src_scan 兼容的 report_share_id
    report_id = (
        f"RPT-{''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', k=12))}"
    )

    src_scanner.clear_evidence_store()

    # 最终汇总日志：各阶段耗时 breakdown（始终打印）
    _total_ms = time.time() - start_ts
    _breakdown = " ".join(
        f"{k}={v:.0f}ms" for k, v in sorted(phase_timings.items(), key=lambda x: -x[1])
    )
    logger.info(
        "Scan complete: url=%s depth=%s total=%.0fms findings=%d score=%d risk=%s | %s",
        url,
        "deep" if deep else "standard",
        _total_ms * 1000,
        len(findings),
        stats["score"],
        stats["risk_level"],
        _breakdown,
    )
    # 超过 3 秒的阶段单独告警
    for _pname, _pms in phase_timings.items():
        if _pms > 3000:
            logger.warning(
                "Slow phase '%s': %.0fms for url=%s",
                _pname,
                _pms,
                url,
            )

    return {
        "success": True,
        "scan_id": int(time.time()),
        "url": url,
        "score": stats["score"],
        "risk_level": stats["risk_level"],
        "summary": stats["summary"],
        "findings": findings,
        "headers": headers,
        "waf": waf,
        "ssl": ssl_info,
        "duration_ms": duration_ms,
        "report_share_id": report_id,
        "discovered_at": datetime.now(timezone.utc).isoformat(),
        "scan_engine": "plugin",
        "quality": quality.to_dict(),
        "dedup_stats": dedup_stats.to_dict(),
        "verification_stats": verification_stats,
        "phase_timings_ms": phase_timings,
    }
