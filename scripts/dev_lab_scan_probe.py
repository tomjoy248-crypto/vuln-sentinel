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

# 关卡 -> 入口路径（和 sites.py 里的起始请求一致）
ENTRIES = {
    "sqli-login": "/login",
    "sqli-union": "/product?id=1",
    "idor-order": "/api/orders/1001",
    "path-traversal": "/download?file=report.pdf",
    "cmd-injection": "/tools/ping",
    "xss-reflect": "/search?q=hello",
    "ssti-template": "/greet?name=world",
    "weak-password": "/admin/login",
    "source-leak": "/",
    "jwt-none": "/admin",
    "ssrf-internal": "/fetch?url=http://example.com/logo.png",
    "logic-price": "/checkout",
    "upload-bypass": "/upload",
    "xxe-import": "/import",
    "php-object-inject": "/preferences",
    "nosql-inject": "/api/v2/login",
    "mass-assignment": "/api/users/me",
    "reset-token": "/forgot-password?user=alice",
}


async def scan_one(base: str, token: str, cid: str, path: str, deep: bool = False) -> dict:
    """扫一关，返回检出摘要。"""
    from app.services.scan_service import run_plugin_scan

    url = f"{base}/lab/{cid}{path}"
    headers = {"Authorization": f"Bearer {token}"}
    try:
        payload = await run_plugin_scan(
            url=url,
            headers=headers,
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
    for cid, path in items:
        row = await scan_one(args.base, token, cid, path, deep=args.deep)
        rows.append(row)
        flag = "ERR" if row.get("error") else f"{row['count']} 条"
        print(f"{cid:<20} {flag:<8} {','.join(row.get('types') or [])}")

    print()
    print(json.dumps(rows, ensure_ascii=False, indent=2)[:2000])


if __name__ == "__main__":
    asyncio.run(main())
