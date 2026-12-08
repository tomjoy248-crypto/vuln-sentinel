"""真机验收：白屏 → 看门狗写标记 → 自动以 --no-sandbox 重启 → 界面渲染。

    python scripts/dev_verify_autorelaunch.py --cdp-port 9336

只用于本机开发验收，不进产品运行路径。判定全通过才返回 0：
  1. 默认模式下 WebView2 起不来（看门狗写 vs-webview-blocked.flag）
  2. 壳日志里出现「已用兼容模式重启自身」
  3. 新实例渲染出 tauri 页面（CDP 里 url 以 http://tauri.localhost 开头）
  4. 窗口截图不再是白屏，且后端 /api/version 与安装包版本一致
"""

from __future__ import annotations

import argparse
import base64
import ctypes
import json
import os
import subprocess
import sys
import time
import urllib.request
from ctypes import wintypes
from pathlib import Path

from dev_cdp_probe import MiniWS

user32 = ctypes.windll.user32
PROCESS_TERMINATE = 0x0001

DEFAULT_EXE = Path(os.environ["LOCALAPPDATA"]) / "Vuln Sentinel" / "vuln-sentinel-desktop.exe"


def opener():
    """绕过系统代理，本地探测不能走 127.0.0.1:7897。"""
    return urllib.request.build_opener(urllib.request.ProxyHandler({}))


def probe(url: str, timeout: float = 2.0) -> str:
    try:
        resp = opener().open(url, timeout=timeout)
        return f"{resp.status} {resp.read()[:200].decode('utf-8', 'replace')}"
    except Exception as exc:  # noqa: BLE001
        return f"ERR {type(exc).__name__}: {exc}"


def tasklist(name: str) -> list[int]:
    out = subprocess.run(
        ["tasklist", "/FI", f"IMAGENAME eq {name}", "/FO", "CSV", "/NH"],
        capture_output=True, text=True, errors="ignore", check=False,
    ).stdout
    pids: list[int] = []
    for line in out.splitlines():
        parts = line.strip().strip('"').split('","')
        if len(parts) > 1 and parts[1].strip().isdigit():
            pids.append(int(parts[1]))
    return pids


def kill_pids(pids: list[int]) -> None:
    kernel32 = ctypes.windll.kernel32
    for pid in pids:
        handle = kernel32.OpenProcess(PROCESS_TERMINATE, False, pid)
        if handle:
            kernel32.TerminateProcess(handle, 1)
            kernel32.CloseHandle(handle)


def visible_windows(pids: list[int]) -> list[tuple[int, str]]:
    found: list[tuple[int, str]] = []

    @ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    def cb(hwnd, _lparam):
        owner = wintypes.DWORD()
        user32.GetWindowThreadProcessId(hwnd, ctypes.byref(owner))
        if owner.value in pids and user32.IsWindowVisible(hwnd):
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buf = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buf, length + 1)
                found.append((hwnd, buf.value))
        return True

    user32.EnumWindows(cb, 0)
    return found


def cdp_targets(port: int) -> list[dict]:
    try:
        data = opener().open(f"http://127.0.0.1:{port}/json/list", timeout=2).read()
        return list(json.loads(data))
    except Exception:  # noqa: BLE001
        return []


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--exe", default=str(DEFAULT_EXE))
    ap.add_argument("--cdp-port", type=int, default=9336)
    ap.add_argument("--watch-seconds", type=int, default=70)
    ap.add_argument("--shot", default=".audit/autorelaunch.png")
    args = ap.parse_args(argv)

    exe = Path(args.exe)
    temp = Path(os.environ["TEMP"])
    flag = temp / "vs-webview-blocked.flag"
    shell_log = temp / "vuln-sentinel-shell.log"
    backend_log = temp / "vuln-sentinel-backend-startup.log"

    kill_pids(tasklist("vuln-sentinel-desktop.exe") + tasklist("vuln-sentinel-backend.exe"))
    time.sleep(1)
    for marker in [flag, *temp.glob("vs-mark-*.txt")]:
        marker.unlink(missing_ok=True)
    log_offset = shell_log.stat().st_size if shell_log.exists() else 0
    backend_offset = backend_log.stat().st_size if backend_log.exists() else 0

    env = dict(os.environ)
    env["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = f"--remote-debugging-port={args.cdp_port}"
    env["VS_SILENT_PROMPT"] = "1"  # 无人值守，弹窗会挂住验证
    env.pop("VS_COMPAT_RELAUNCH", None)
    env.pop("VS_DISABLE_RELAUNCH", None)
    proc = subprocess.Popen([str(exe)], cwd=str(exe.parent), env=env)
    print(f"launch pid={proc.pid}; watching {args.watch_seconds}s", flush=True)

    flag_at = 0.0
    relaunch_at = 0.0
    started = time.monotonic()
    try:
        while time.monotonic() - started < args.watch_seconds:
            elapsed = time.monotonic() - started
            if flag.exists() and not flag_at:
                flag_at = elapsed
                print(f"[{elapsed:5.1f}s] 看门狗写入标记", flush=True)
            text = shell_log.read_text(encoding="utf-8", errors="replace") if shell_log.exists() else ""
            if "已用兼容模式重启自身" in text[log_offset:] and not relaunch_at:
                relaunch_at = elapsed
                print(f"[{elapsed:5.1f}s] 壳日志确认自动重启", flush=True)
            if flag_at and relaunch_at:
                break
            time.sleep(1)

        if not flag_at:
            print("FAIL: 看门狗没有写标记（本机 WebView2 可能没被拦，无法验证兼容路径）")
            return 2
        if not relaunch_at:
            print("FAIL: 标记已写但没有自动重启")
            return 3

        # 兼容实例带 2 秒延迟，再给它时间渲染
        deadline = time.monotonic() + 30
        rendered = None
        while time.monotonic() < deadline:
            for target in cdp_targets(args.cdp_port):
                if target.get("type") == "page" and str(target.get("url", "")).startswith("http://tauri.localhost"):
                    rendered = target
                    break
            if rendered:
                break
            time.sleep(1)
        if not rendered:
            print(f"FAIL: 兼容模式未渲染；CDP={cdp_targets(args.cdp_port)}")
            return 4
        print(f"CDP page: url={rendered.get('url')} title={rendered.get('title')}")

        # 页面刚导航到时还停在骨架屏，得等首页真的渲染出来再截图
        ws = MiniWS(rendered["webSocketDebuggerUrl"])
        try:
            body_text = ""
            for _ in range(20):
                res = ws.call(
                    "Runtime.evaluate",
                    {
                        "expression": "document.body ? document.body.innerText.slice(0, 4000) : ''",
                        "returnByValue": True,
                    },
                    timeout=6,
                )
                body_text = str(res.get("result", {}).get("result", {}).get("value", ""))
                if "安全体检" in body_text or "开始扫描" in body_text:
                    break
                time.sleep(1)
            print("首页文本:", body_text[:160].replace("\n", " | "))
            # 必须从 CDP 抓页面本身：屏幕截图会被别的窗口盖住，不能当渲染证据
            result = ws.call("Page.captureScreenshot", {"format": "png"}, timeout=15)
        finally:
            ws.close()
        shot = Path(args.shot)
        shot.parent.mkdir(parents=True, exist_ok=True)
        data = result.get("result", {}).get("data")
        if not data:
            print(f"FAIL: CDP 截图失败 {result}")
            return 5
        shot.write_bytes(base64.b64decode(data))
        from PIL import Image

        img = Image.open(shot)
        small = img.convert("RGB").resize((160, 100))
        pixels = list(small.getdata())
        white = sum(1 for r, g, b in pixels if r > 245 and g > 245 and b > 245)
        ratio = white * 100 // len(pixels)
        print(f"shot={shot} {img.size} white={ratio}% title={rendered.get('title')!r}")
        print("health/live:", probe("http://127.0.0.1:8011/health/live"))
        print("api/version:", probe("http://127.0.0.1:8011/api/version"))

        backend_text = ""
        if backend_log.exists():
            with backend_log.open(encoding="utf-8", errors="replace") as fh:
                fh.seek(backend_offset)
                backend_text = fh.read()
        api_hit = "/api/config" in backend_text
        print("backend saw GET /api/config:", api_hit)

        version_file = Path(__file__).resolve().parents[1] / "app" / "core" / "version.py"
        expected_version = next(
            line.split('"')[1]
            for line in version_file.read_text(encoding="utf-8").splitlines()
            if line.startswith("VERSION = ")
        )
        ok = (
            ratio < 30
            and expected_version in str(rendered.get("title"))
            and api_hit
            and ("安全体检" in body_text or "开始扫描" in body_text)
        )
        print("PASS" if ok else "FAIL: 截图仍是白屏 / 标题版本不对 / 前端没请求后端")
        return 0 if ok else 6
    finally:
        kill_pids(tasklist("vuln-sentinel-desktop.exe") + tasklist("vuln-sentinel-backend.exe"))
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            pass


if __name__ == "__main__":
    sys.exit(main())
