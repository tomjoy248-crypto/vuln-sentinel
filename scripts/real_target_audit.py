"""真实授权目标回归。

靶场（``false_positive_audit.py``）只能证明「不误报已知的坑」，证不了真实站点上的
误报率——真实站点有 WAF、有 CDN 兜底页、有灰度、有前端路由，这些都不在靶场里。

这个脚本走的是**产品自己的检测链路**：插件注册表 + 页面发现 + main.py 的遗留探测
函数，而不是另写一套。跑完把结果按检测器分组打印，同时落下原始响应头，方便人工
判断每一条到底是真命中、误报，还是环境限制。

用法：
    python scripts/real_target_audit.py https://example.com --out .audit/real.json
    python scripts/real_target_audit.py https://a.com https://b.com --passive
    python scripts/real_target_audit.py https://a.com --max-endpoints 6 --verbose

批量清单：
    python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets
    python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \\
        --write-reachable .audit/reachable.txt --write-unreachable .audit/broken.txt
    python scripts/real_target_audit.py --targets-file .audit/targets.txt --passive \\
        --out .audit/batch.json --report-md .audit/batch.md

先跑 ``--check-targets`` 摸一遍清单（不发 payload），把不可达的资产剔掉再扫，
能省掉一大批「连接失败」噪声。加 ``--write-reachable`` 会把可达目标另存成
可直接喂给 ``--targets-file`` 的清单，不用手改。

注意：``--passive`` 只跑插件检测器（不发注入类 payload），适合先摸一遍；
不加则额外跑页面发现 + SQLi/XSS/SSRF/开放重定向/目录穿越/SSTI 等主动探测。
"""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
import time
import unicodedata
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import httpx  # noqa: E402

from app.plugins import DetectorRegistry, ScanContext  # noqa: E402
from app.plugins.builtin import register_builtin_detectors  # noqa: E402

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

SEVERITY_ORDER = ("critical", "high", "medium", "low", "info")


def _sev_rank(sev: str) -> int:
    try:
        return SEVERITY_ORDER.index((sev or "info").lower())
    except ValueError:
        return len(SEVERITY_ORDER)


# --------------------------------------------------------------------------- #
# 归一化：插件返回 Finding 对象，main.py 遗留函数返回 dict，统一成一种记录
# --------------------------------------------------------------------------- #


def _clip(text: Any, limit: int = 160) -> str:
    s = str(text or "").replace("\n", " ").strip()
    return s[:limit] + ("…" if len(s) > limit else "")


def _norm_plugin(f: Any) -> dict[str, Any]:
    ev = getattr(f, "evidence", None)
    ev_text = ""
    if ev is not None:
        for attr in ("notes", "matched_signature", "request_raw", "response_raw"):
            val = getattr(ev, attr, None)
            if val:
                ev_text = _clip(val)
                break
    return {
        "source": "plugin",
        "type": getattr(f, "type", "") or "",
        "title": getattr(f, "title", "") or "",
        "severity": (getattr(f, "severity", "info") or "info").lower(),
        "confidence": str(getattr(f, "confidence", "") or ""),
        "url": getattr(f, "url", "") or "",
        "param": getattr(f, "parameter", "") or "",
        "evidence": ev_text or _clip(getattr(f, "description", "")),
        "cwe": str(getattr(f, "cwe_id", "") or ""),
    }


def _norm_legacy(d: dict[str, Any]) -> dict[str, Any]:
    ev = d.get("evidence")
    if isinstance(ev, dict):
        ev_text = _clip(ev.get("notes") or ev.get("matched_signature") or "")
    else:
        ev_text = _clip(ev)
    return {
        "source": "legacy",
        "type": str(d.get("type", "") or ""),
        "title": _clip(d.get("title") or d.get("name") or "", 120),
        "severity": str(d.get("severity", "info") or "info").lower(),
        "confidence": str(d.get("confidence_level") or d.get("confidence") or ""),
        "url": str(d.get("url") or d.get("target") or ""),
        "param": str(d.get("param") or d.get("parameter") or ""),
        "evidence": ev_text or _clip(d.get("description")),
        "cwe": str(d.get("cwe") or d.get("cwe_id") or ""),
    }


def _dedupe(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """同一 (type, url, param) 只留最严重的一条。"""
    best: dict[tuple[str, str, str], dict[str, Any]] = {}
    for r in records:
        key = (r["type"], r["url"], r["param"])
        cur = best.get(key)
        if cur is None or _sev_rank(r["severity"]) < _sev_rank(cur["severity"]):
            best[key] = r
    return sorted(
        best.values(),
        key=lambda r: (_sev_rank(r["severity"]), r["type"], r["url"]),
    )


# --------------------------------------------------------------------------- #
# 单目标扫描
# --------------------------------------------------------------------------- #


async def _fetch(client: httpx.AsyncClient, url: str) -> dict[str, Any]:
    t0 = time.time()
    resp = await client.get(url)
    try:
        body = resp.text or ""
    except Exception:
        body = ""
    return {
        "status": resp.status_code,
        "final_url": str(resp.url),
        "headers": {k: v for k, v in resp.headers.items()},
        "body_len": len(body),
        "body": body,
        "elapsed_ms": int((time.time() - t0) * 1000),
    }


async def _run_legacy_active(
    base_url: str, endpoints: list[Any], verbose: bool
) -> list[dict[str, Any]]:
    """main.py 里的主动探测函数。需要参数入口，没有参数就没法测。"""
    try:
        import main  # noqa: PLC0415  —— 导入很重，放到必要时
    except Exception as exc:  # pragma: no cover
        print(f"  ! 无法导入 main.py，主动探测跳过：{exc}")
        return []

    findings: list[dict[str, Any]] = []
    param_targets = [e for e in endpoints if e.parameter_names][:3]
    if not param_targets:
        print("  · 未发现带参数的入口，跳过参数型主动探测")
    for ep in param_targets:
        params = list(ep.parameter_names)[:4]
        if verbose:
            print(f"  · 主动探测 {ep.url}  参数={params}")
        for name, fn in (
            ("sqli", getattr(main, "detect_sqli", None)),
            ("xss", getattr(main, "detect_reflected_xss", None)),
            ("ssrf", getattr(main, "detect_ssrf_enhanced", None)),
            ("redirect", getattr(main, "detect_open_redirect", None)),
            ("traversal", getattr(main, "detect_directory_traversal", None)),
            ("ssti", getattr(main, "detect_ssti", None)),
        ):
            if fn is None:
                continue
            try:
                out = await fn(ep.url, params)
            except Exception as exc:
                if verbose:
                    print(f"    - {name} 异常：{type(exc).__name__}: {exc}")
                continue
            if out:
                findings.extend(_norm_legacy(d) for d in out if isinstance(d, dict))
            await asyncio.sleep(0.3)  # 别把目标打太急

    # 站点级（不需要参数）
    for name, fn in (
        ("auth_weakness", getattr(main, "detect_auth_weaknesses", None)),
        ("unauthorized_access", getattr(main, "detect_unauthorized_access", None)),
        ("api_auth_missing", getattr(main, "detect_api_auth_missing", None)),
        ("csrf_forms", getattr(main, "detect_csrf_forms", None)),
    ):
        if fn is None:
            continue
        try:
            out = await fn(base_url)
        except Exception as exc:
            if verbose:
                print(f"  - {name} 异常：{type(exc).__name__}: {exc}")
            continue
        if out:
            findings.extend(_norm_legacy(d) for d in out if isinstance(d, dict))
        await asyncio.sleep(0.3)

    return findings


async def scan_target(
    url: str, *, passive: bool, max_endpoints: int, verbose: bool
) -> dict[str, Any]:
    # 注册只做一次：这个函数是逐目标调用的，之前写在这里，N 个目标就注册 N 遍。
    # 注册表虽然已改成按名替换，但每次重新实例化检测器仍是浪费。
    if not DetectorRegistry.list():
        register_builtin_detectors()
    print(f"\n=== {url} ===")
    records: list[dict[str, Any]] = []

    async with httpx.AsyncClient(
        follow_redirects=True,
        timeout=25.0,
        headers={"User-Agent": UA, "Accept": "*/*"},
    ) as client:
        try:
            page = await _fetch(client, url)
        except Exception as exc:
            print(f"  取页面失败：{type(exc).__name__}: {exc}")
            return {"url": url, "error": str(exc), "findings": []}

        print(
            f"  状态 {page['status']} → {page['final_url']}  "
            f"{page['body_len']}B  {page['elapsed_ms']}ms  响应头 {len(page['headers'])} 个"
        )

        context = ScanContext(
            url=page["final_url"],
            headers=dict(page["headers"]),
            body="",
            html=page["body"],
            is_https=page["final_url"].startswith("https://"),
            depth="deep" if not passive else "standard",
        )
        plugin_results = await DetectorRegistry.run_all(context)
        for findings_list in plugin_results.values():
            records.extend(_norm_plugin(f) for f in findings_list)

        endpoints: list[Any] = []
        if not passive:
            try:
                from app.services.discovery_crawler import DiscoveryCrawler  # noqa: PLC0415

                crawler = DiscoveryCrawler(
                    max_pages=min(10, max_endpoints + 2),
                    request_timeout=6.0,
                    total_timeout=20.0,
                    max_forms=6,
                )
                endpoints = await crawler.discover(page["final_url"], headers={"User-Agent": UA})
                print(f"  发现入口 {len(endpoints)} 个（其中带参数 {sum(1 for e in endpoints if e.parameter_names)} 个）")
            except Exception as exc:
                print(f"  页面发现失败：{type(exc).__name__}: {exc}")

            records.extend(await _run_legacy_active(page["final_url"], endpoints, verbose))

    records = _dedupe(records)
    return {
        "url": url,
        "final_url": page["final_url"],
        "status": page["status"],
        "headers": page["headers"],
        "body_len": page["body_len"],
        "endpoints": [getattr(e, "url", "") for e in endpoints][:30],
        "findings": records,
    }


# --------------------------------------------------------------------------- #
# 输出
# --------------------------------------------------------------------------- #


def report(result: dict[str, Any], verbose: bool) -> None:
    if result.get("error"):
        print(f"  ✗ {result['url']}: {result['error']}")
        return
    findings = result["findings"]
    by_sev: dict[str, int] = {}
    for f in findings:
        by_sev[f["severity"]] = by_sev.get(f["severity"], 0) + 1
    summary = "  ".join(
        f"{sev} {by_sev[sev]}" for sev in SEVERITY_ORDER if sev in by_sev
    )
    print(f"  共 {len(findings)} 条  {summary or '（无）'}")

    # 按检测器分组
    groups: dict[str, list[dict[str, Any]]] = {}
    for f in findings:
        groups.setdefault(f["type"] or "(未命名)", []).append(f)
    for dtype in sorted(groups, key=lambda t: (_sev_rank(groups[t][0]["severity"]), t)):
        items = groups[dtype]
        sev = max((i["severity"] for i in items), key=_sev_rank)
        print(f"    {sev:<8} {dtype:<28} x{len(items)}")
        if verbose:
            for it in items[:4]:
                loc = it["url"][:70] + (f" ?{it['param']}" if it["param"] else "")
                print(f"             └ {it['title'][:60]}")
                print(f"               {loc}")
                if it["evidence"]:
                    print(f"               {it['evidence'][:120]}")


def load_targets(cli_urls: list[str], targets_file: str) -> list[str]:
    """合并命令行与清单文件里的目标，归一化并去重。

    清单文件一行一个，``#`` 开头为注释。不带 scheme 的按 https 补全——
    资产清单里经常只写域名。
    """
    raw: list[str] = list(cli_urls or [])
    if targets_file:
        path = Path(targets_file)
        if not path.exists():
            raise SystemExit(f"清单文件不存在：{path}")
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            # 行内注释：两个空格 + #。``--write-unreachable`` 落盘的就是这种格式，
            # 人工确认后去掉行首的 # 即可恢复扫描，行尾原因不用删。
            if "  #" in line:
                line = line.split("  #", 1)[0].strip()
            if not line:
                continue
            raw.append(line)

    seen: set[str] = set()
    out: list[str] = []
    for item in raw:
        url = item.strip()
        if not url:
            continue
        if not url.startswith(("http://", "https://")):
            url = "https://" + url
        if url in seen:
            continue
        seen.add(url)
        out.append(url)
    return out


def _display_width(text: str) -> int:
    """按终端显示宽度算：中文/全角占 2 列。

    Python 的 ``:<10`` 是按字符数补空格，中英混排时列会歪。
    """
    return sum(2 if unicodedata.east_asian_width(ch) in ("W", "F") else 1 for ch in text)


def _pad(text: str, width: int) -> str:
    return text + " " * max(0, width - _display_width(text))


@asynccontextmanager
async def _audit_client(client: httpx.AsyncClient | None, timeout: float):
    """复用外部传入的 client（测试用），否则自建一个宽松的。

    清单校验不追求严格性：证书过期、跳转、自签都要能看，所以关掉 verify、
    打开 follow_redirects，用和扫描一致的 UA。
    """
    if client is not None:
        yield client
        return
    async with httpx.AsyncClient(
        timeout=timeout, follow_redirects=True, verify=False, headers={"User-Agent": UA}
    ) as new_client:
        yield new_client


async def check_targets(
    targets: list[str],
    timeout: float = 10.0,
    client: httpx.AsyncClient | None = None,
    reachable_out: Path | None = None,
    unreachable_out: Path | None = None,
) -> int:
    """只校验清单可用性，不发任何 payload。

    批量清单最容易出问题的地方不是扫描逻辑，而是清单本身：域名写重了、
    只写了域名没写协议、资产已经下线、http 能通但 https 挂掉、证书过期……
    这些在真跑扫描时表现为一堆「连接失败」，混在 finding 里很难分辨。
    先把清单摸一遍，把不可达的剔出去，扫描结果的噪声会少一大截。

    ``reachable_out`` / ``unreachable_out`` 给路径就顺手落盘，格式与输入清单一致
    （可直接喂给 ``--targets-file``），省掉手改清单这一步。
    """
    print(f"校验 {len(targets)} 个目标（只发 GET，不跑检测器）\n")
    print(_pad("状态", 10) + _pad("码", 5) + _pad("耗时", 8) + "目标")
    print("-" * 78)

    reachable: list[str] = []
    problems: list[tuple[str, str]] = []  # (url, 原因)
    async with _audit_client(client, timeout) as client:
        for url in targets:
            t0 = time.monotonic()
            try:
                resp = await client.get(url)
                cost = time.monotonic() - t0
                code = resp.status_code
                ok = 200 <= code < 400
                redirect = ""
                if resp.url and str(resp.url).rstrip("/") != url.rstrip("/"):
                    redirect = f"  → {resp.url}"
                if ok:
                    reachable.append(url)
                else:
                    problems.append((url, f"HTTP {code}"))
                print(_pad("OK" if ok else "非2xx", 10) + _pad(str(code), 5) + _pad(f"{cost:.2f}s", 8) + url + redirect)
            except httpx.ConnectTimeout:
                print(_pad("超时", 10) + _pad("-", 5) + _pad(f"{timeout:.1f}s", 8) + url)
                problems.append((url, "连接超时"))
            except httpx.ConnectError as exc:
                msg = str(exc)
                kind = "DNS失败" if "Name or service" in msg or "resolve" in msg.lower() else "连接失败"
                print(_pad(kind, 10) + _pad("-", 5) + _pad("", 8) + url)
                problems.append((url, kind))
            except Exception as exc:  # noqa: BLE001 - 校验阶段不区分异常类型，如实打印
                print(_pad("异常", 10) + _pad("-", 5) + _pad("", 8) + f"{url} :: {type(exc).__name__}")
                problems.append((url, type(exc).__name__))

    print("-" * 78)
    print(f"可访问 {len(reachable)} / {len(targets)}")
    if problems:
        print("\n需要人工确认的目标：")
        for url, reason in problems:
            print(f"  - {url}（{reason}）")
        print("\n注意：360/腾讯云这类带 WAF 的站点，HEAD/GET 可能被拦成 403 或空 200，")
        print("      403 不代表资产不可用，只说明裸请求被挡——这种情况照常纳入扫描范围即可。")
    with_https = sum(1 for u in targets if u.startswith("https://"))
    if with_https != len(targets):
        print(f"\n有 {len(targets) - with_https} 个目标不是 https，已按清单原样保留。")

    stamp = time.strftime("%Y-%m-%d %H:%M:%S")
    if reachable_out is not None:
        _write_target_list(
            reachable_out,
            reachable,
            [
                f"# 校验通过的资产清单（{stamp} 生成）",
                f"# 来源目标数 {len(targets)}，可访问 {len(reachable)}",
                "# 可直接作为 --targets-file 使用",
            ],
        )
        print(f"\n可达清单已写入 {reachable_out}（{len(reachable)} 条）")
    if unreachable_out is not None:
        _write_target_list(
            unreachable_out,
            [f"# {u}  # {r}" for u, r in problems],
            [
                f"# 校验未通过的资产清单（{stamp} 生成）",
                "# 每行末尾是失败原因；人工确认后去掉行首的 # 即可恢复扫描",
            ],
        )
        print(f"未通过清单已写入 {unreachable_out}（{len(problems)} 条）")
    return 0 if reachable else 1


def _write_target_list(path: Path, items: list[str], header: list[str]) -> None:
    """按 --targets-file 的格式落盘，输出能原样喂回去。"""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join([*header, "", *items, ""]), encoding="utf-8")


def write_markdown(results: list[dict[str, Any]], path: Path, args: Any) -> None:
    """输出可 triage 的 markdown 报告：按检测器分组，逐条列出证据。"""
    total = sum(len(r.get("findings") or []) for r in results)
    sev_total: dict[str, int] = {}
    for r in results:
        for f in r.get("findings") or []:
            sev_total[f["severity"]] = sev_total.get(f["severity"], 0) + 1

    lines: list[str] = [
        "# 真实目标准确率回归报告",
        "",
        f"- 生成时间：{time.strftime('%Y-%m-%d %H:%M:%S')}",
        f"- 目标数：{len(results)}",
        f"- 模式：{'被动（不发注入 payload）' if args.passive else '全量检测器'}",
        f"- finding 总数：{total}",
        "",
        "## 总览",
        "",
        "| 目标 | 状态 | 入口 | finding | 分级 |",
        "| --- | --- | --- | --- | --- |",
    ]
    for r in results:
        if r.get("error"):
            lines.append(f"| {r['url']} | ✗ {r['error'][:40]} | - | - | - |")
            continue
        by_sev: dict[str, int] = {}
        for f in r["findings"]:
            by_sev[f["severity"]] = by_sev.get(f["severity"], 0) + 1
        sev_txt = " ".join(f"{s} {by_sev[s]}" for s in SEVERITY_ORDER if s in by_sev) or "-"
        lines.append(
            f"| {r['url']} | {r.get('status')} | "
            f"{len(r.get('endpoints') or [])} | {len(r['findings'])} | {sev_txt} |"
        )

    # 按检测器汇总：一眼看出哪一类结论最多，通常是误报高发区
    all_groups: dict[str, list[tuple[str, dict[str, Any]]]] = {}
    for r in results:
        for f in r.get("findings") or []:
            all_groups.setdefault(f["type"] or "(未命名)", []).append((r["url"], f))
    if all_groups:
        lines += ["", "## 按检测器汇总", "", "| 检测器 | 条数 | 最高级别 | 覆盖目标数 |", "| --- | --- | --- | --- |"]
        for dtype in sorted(all_groups, key=lambda t: (-len(all_groups[t]), t)):
            items = all_groups[dtype]
            top = max((f["severity"] for _, f in items), key=_sev_rank)
            hosts = len({u for u, _ in items})
            lines.append(f"| {dtype} | {len(items)} | {top} | {hosts} |")

    lines += ["", "## 明细", ""]
    for r in results:
        if r.get("error"):
            continue
        groups: dict[str, list[dict[str, Any]]] = {}
        for f in r["findings"]:
            groups.setdefault(f["type"] or "(未命名)", []).append(f)
        lines.append(f"### {r['url']}")
        lines.append("")
        if not groups:
            lines += ["（无 finding）", ""]
            continue
        for dtype in sorted(groups, key=lambda t: (_sev_rank(groups[t][0]["severity"]), t)):
            items = groups[dtype]
            sev = max((i["severity"] for i in items), key=_sev_rank)
            lines.append(f"- **{sev}** `{dtype}` × {len(items)}")
            for it in items[:20]:
                loc = it["url"] + (f" ?{it['param']}" if it["param"] else "")
                lines.append(f"  - {it['title']}")
                lines.append(f"    - 位置：`{loc}`")
                if it["evidence"]:
                    lines.append(f"    - 证据：{it['evidence'][:200]}")
        lines.append("")

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nmarkdown 报告已写入 {path}")


async def main_async(args: argparse.Namespace) -> int:
    targets = load_targets(args.urls, args.targets_file)
    if not targets:
        print("没有可扫描的目标")
        return 2
    if args.check_targets:
        return await check_targets(
            targets,
            timeout=args.check_timeout,
            reachable_out=Path(args.write_reachable) if args.write_reachable else None,
            unreachable_out=Path(args.write_unreachable) if args.write_unreachable else None,
        )
    print(f"目标 {len(targets)} 个，模式={'被动' if args.passive else '全量'}")
    print("仅限你已获授权的资产。\n")

    results = []
    for url in targets:
        results.append(
            await scan_target(
                url,
                passive=args.passive,
                max_endpoints=args.max_endpoints,
                verbose=args.verbose,
            )
        )

    print("\n" + "=" * 70)
    print("汇总")
    print("=" * 70)
    for r in results:
        report(r, args.verbose)

    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(
            json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"\n原始结果已写入 {out_path}")

    if args.report_md:
        write_markdown(results, Path(args.report_md), args)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="真实授权目标准确率回归")
    parser.add_argument("urls", nargs="*", help="目标 URL（必须是你已获授权的资产）")
    parser.add_argument(
        "--targets-file",
        default="",
        help="资产清单文件，一行一个 URL，# 开头为注释；与位置参数合并去重",
    )
    parser.add_argument("--passive", action="store_true", help="只跑插件检测器，不发主动 payload")
    parser.add_argument(
        "--check-targets",
        action="store_true",
        help="只校验清单（去重/补协议/存活探测），一条 payload 都不发",
    )
    parser.add_argument(
        "--check-timeout",
        type=float,
        default=10.0,
        help="--check-targets 的单目标超时秒数，默认 10",
    )
    parser.add_argument(
        "--write-reachable",
        default="",
        help="--check-targets 把可达目标另存为清单文件（格式同 --targets-file）",
    )
    parser.add_argument(
        "--write-unreachable",
        default="",
        help="--check-targets 把未通过的目标另存，行尾带失败原因",
    )
    parser.add_argument("--max-endpoints", type=int, default=4, help="页面发现的最大页数")
    parser.add_argument("--out", default="", help="结果 JSON 落盘路径")
    parser.add_argument(
        "--report-md",
        default="",
        help="输出 markdown 逐条 triage 报告（推荐配合 --out 一起用）",
    )
    parser.add_argument("--verbose", "-v", action="store_true", help="打印每条 finding 的证据摘要")
    args = parser.parse_args()
    if not args.urls and not args.targets_file:
        parser.error("至少给一个 URL 或用 --targets-file 指定清单")
    if (args.write_reachable or args.write_unreachable) and not args.check_targets:
        parser.error("--write-reachable / --write-unreachable 只配合 --check-targets 使用")
    return asyncio.run(main_async(args))


if __name__ == "__main__":
    raise SystemExit(main())
