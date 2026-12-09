"""拿靶场当扫描器的地面真值，量一下检测引擎到底能检出几关。

用法（需先起服务）::

    DB_DIR=/tmp/labhttp python -m uvicorn main:app --port 8099
    python scripts/dev_lab_scan_probe.py --base http://127.0.0.1:8099
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import sys

import httpx

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def _entries() -> dict[str, dict]:
    """关卡 -> 起始请求。

    直接用关卡自带的 ``starter``（method / path / headers / body），不再手抄一份路径：
    手抄的版本只有 GET，JSON 登录、PATCH 改资料这类「请求体里才有参数」的关卡
    等于没测——测出来的漏报是脚本的问题，不是引擎的问题。
    """
    from app.ctf.challenges import CHALLENGES

    out: dict[str, dict] = {}
    for challenge in CHALLENGES:
        starter = challenge.starter or {}
        out[challenge.id] = {
            "path": str(starter.get("path") or "/"),
            "method": str(starter.get("method") or "GET").upper(),
            "headers": dict(starter.get("headers") or {}),
            "body": str(starter.get("body") or ""),
        }
    return out


ENTRIES = _entries()


async def scan_one(base: str, token: str, cid: str, entry: dict, deep: bool = False) -> dict:
    """扫一关，返回检出摘要。"""
    from app.services.scan_service import run_plugin_scan

    url = f"{base}/lab/{cid}{entry['path']}"
    headers = {"Authorization": f"Bearer {token}"}
    headers.update(entry.get("headers") or {})
    try:
        payload = await run_plugin_scan(
            url=url,
            headers=headers,
            body=entry.get("body") or "",
            method=entry.get("method") or "GET",
            is_https=False,
            ssl_info={},
            deep=deep,
            target_depth="deep" if deep else "standard",
        )
    except Exception as exc:  # 扫描器自己炸了也要记下来
        return {"challenge": cid, "error": f"{type(exc).__name__}: {exc}"}

    findings = payload.get("findings") or []
    return {
        "challenge": cid,
        "url": url,
        "count": len(findings),
        "types": sorted({str(f.get("type")) for f in findings}),
        "titles": [str(f.get("title"))[:40] for f in findings][:6],
    }


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8099")
    ap.add_argument("--only", default="", help="只扫某一关")
    ap.add_argument("--deep", action="store_true", help="开启爬虫与参数 fuzz")
    args = ap.parse_args()

    token = httpx.post(
        f"{args.base}/api/login",
        json={"username": "labuser2026", "password": "Lab#2026pass"},
        timeout=15,
    ).json()["token"]

    items = [(k, v) for k, v in ENTRIES.items() if not args.only or k == args.only]
    rows = []
    for cid, entry in items:
        row = await scan_one(args.base, token, cid, entry, deep=args.deep)
        rows.append(row)
        flag = "ERR" if row.get("error") else f"{row['count']} 条"
        print(f"{cid:<20} {flag:<8} {','.join(row.get('types') or [])}")

    print()
    print(json.dumps(rows, ensure_ascii=False, indent=2)[:2000])


if __name__ == "__main__":
    asyncio.run(main())
