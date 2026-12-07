"""启动 + 抓窗口截图：本机排查白屏用。

    python scripts/dev_capture_window.py --out .audit/shot.png
"""

from __future__ import annotations

import argparse
import ctypes
import json
import os
import subprocess
import sys
import time
import urllib.request
from ctypes import wintypes
from pathlib import Path

user32 = ctypes.windll.user32

DEFAULT_EXE = Path(os.environ["LOCALAPPDATA"]) / "Vuln Sentinel" / "vuln-sentinel-desktop.exe"


def _no_proxy_opener():
    return urllib.request.build_opener(urllib.request.ProxyHandler({}))


def probe(url: str, timeout: float = 2.0) -> str:
    try:
        resp = _no_proxy_opener().open(url, timeout=timeout)
        return f"{resp.status} {resp.read()[:200].decode('utf-8', 'replace')}"
    except Exception as exc:  # noqa: BLE001
        return f"ERR {type(exc).__name__}: {exc}"


def find_hwnd(pid: int) -> int:
    found = []

    @ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    def cb(hwnd, _lparam):
        owner = wintypes.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(owner))
        if owner.value == pid and user32.IsWindowVisible(hwnd):
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buf = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buf, length + 1)
                found.append((hwnd, buf.value))
        return True

    user32.EnumWindows(cb, 0)
    return found


def window_rect(hwnd: int) -> tuple[int, int, int, int]:
    rect = wintypes.RECT()
    user32.GetWindowRect(hwnd, ctypes.byref(rect))
    return rect.left, rect.top, rect.right, rect.bottom


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--exe", default=str(DEFAULT_EXE))
    ap.add_argument("--out", default=".audit/window.png")
    ap.add_argument("--cdp-port", type=int, default=9333)
    ap.add_argument("--settle", type=float, default=14.0)
    args = ap.parse_args(argv)

    exe = Path(args.exe)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    env = dict(os.environ)
    env["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = f"--remote-debugging-port={args.cdp_port}"

    proc = subprocess.Popen([str(exe)], cwd=str(exe.parent), env=env)
    print(f"launch pid={proc.pid}")
    try:
        deadline = time.time() + args.settle
        health = ""
        while time.time() < deadline:
            health = probe("http://127.0.0.1:8011/health/live")
            if health.startswith("200"):
                break
            time.sleep(1.0)
        print("health/live:", health)
        print("api/version:", probe("http://127.0.0.1:8011/api/version"))

        windows = find_hwnd(proc.pid)
        print("windows:", [(hex(h), t) for h, t in windows])
        if not windows:
            print("未找到可见窗口")
            return 3
        hwnd, title = windows[0]
        left, top, right, bottom = window_rect(hwnd)
        print(f"rect=({left},{top},{right},{bottom}) title={title!r}")
        user32.SetForegroundWindow(hwnd)
        time.sleep(1.0)

        from PIL import ImageGrab

        img = ImageGrab.grab(bbox=(left, top, right, bottom), all_screens=True)
        img.save(out)
        # 统计颜色，纯白/纯黑占比高说明没渲染出界面
        small = img.convert("RGB").resize((160, 100))
        pixels = list(small.getdata())
        white = sum(1 for r, g, b in pixels if r > 245 and g > 245 and b > 245)
        dark = sum(1 for r, g, b in pixels if r < 20 and g < 20 and b < 20)
        total = len(pixels)
        print(f"shot={out} {img.size} white={white * 100 // total}% dark={dark * 100 // total}%")

        try:
            data = json.loads(_no_proxy_opener().open(
                f"http://127.0.0.1:{args.cdp_port}/json/list", timeout=3).read())
            for t in data:
                print("cdp url={!r} title={!r}".format(t.get("url"), t.get("title")))
        except Exception as exc:  # noqa: BLE001
            print("cdp ERR", type(exc).__name__, exc)
        return 0
    finally:
        time.sleep(0.5)
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    sys.exit(main())
