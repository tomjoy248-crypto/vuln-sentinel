"""按整页高度截一张长图（走 CDP，可指定页面）。

    python scripts/dev_page_shot.py --port 9444 --page result --out .audit/x/result.png
    python scripts/dev_page_shot.py --port 9444 --page home --width 1220 --out .audit/x/home.png

为什么需要：默认 viewport 只有窗口那么高，报告页动辄两千像素，直接截会被截断，
看不出「页面下半部分是不是一片空白」。这里先量出 scrollHeight，再用
Emulation.setDeviceMetricsOverride 把视口撑到整页高度再截。
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dev_cdp_probe import MiniWS, http_json  # noqa: E402


def pick(port: int) -> dict:
    pages = [t for t in http_json(f"http://127.0.0.1:{port}/json/list") if t.get("type") == "page"]
    if not pages:
        raise SystemExit("没有可用的页面 target")
    return pages[0]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=9444)
    ap.add_argument("--page", default="", help="要切换到的页面（走 window.navigateTo）")
    ap.add_argument("--width", type=int, default=1220)
    ap.add_argument("--out", required=True)
    ap.add_argument("--wait", type=float, default=1.2)
    args = ap.parse_args()

    page = pick(args.port)
    ws = MiniWS(page["webSocketDebuggerUrl"])
    try:
        ws.call("Page.enable", {}, timeout=8)
        ws.call("Runtime.enable", {}, timeout=8)

        def ev(expr: str, timeout: float = 25):
            res = ws.call(
                "Runtime.evaluate",
                {"expression": expr, "returnByValue": True, "awaitPromise": True},
                timeout=timeout,
            )
            return res.get("result", {}).get("result", {}).get("value")

        if args.page:
            ev(f"window.navigateTo && window.navigateTo({json.dumps(args.page)})")
            time.sleep(args.wait)

        height = ev("Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)") or 900
        height = int(min(max(height, 600), 8000))
        ws.call(
            "Emulation.setDeviceMetricsOverride",
            {"width": args.width, "height": height, "deviceScaleFactor": 1, "mobile": False},
            timeout=10,
        )
        time.sleep(0.6)
        res = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True}, timeout=30)
        raw = (res.get("result") or {}).get("data")
        if not raw:
            print("截图失败:", json.dumps(res, ensure_ascii=False)[:200])
            return 1
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        with open(args.out, "wb") as fh:
            fh.write(base64.b64decode(raw))
        print(f"saved {args.out} ({args.width}x{height})")
        ws.call("Emulation.clearDeviceMetricsOverride", {}, timeout=10)
        return 0
    finally:
        ws.close()


if __name__ == "__main__":
    raise SystemExit(main())
