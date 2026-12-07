"""本地启动探针：拉起已安装的桌面壳，检查后端健康、阶段标记、WebView2 页面 URL。

仅用于本机排查（不进产品运行路径）。用法：
    python scripts/dev_launch_probe.py [--exe PATH] [--port 9333] [--wait 25]
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

DEFAULT_EXE = Path(os.environ["LOCALAPPDATA"]) / "Vuln Sentinel" / "vuln-sentinel-desktop.exe"


def fetch_json(url: str, timeout: float = 2.0):
    with urllib.request.urlopen(url, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", "replace"))


def probe_health(port: int = 8011) -> str:
    try:
        data = fetch_json(f"http://127.0.0.1:{port}/health/live")
        return f"OK {data}"
    except Exception as exc:  # noqa: BLE001
        return f"FAIL {type(exc).__name__}: {exc}"


def probe_version(port: int = 8011) -> str:
    for path in ("/api/version", "/version"):
        try:
            data = fetch_json(f"http://127.0.0.1:{port}{path}")
            return f"{path} -> {data}"
        except Exception:  # noqa: BLE001
            continue
    return "version endpoint unreachable"


def list_marks() -> list[str]:
    tmp = tempfile.gettempdir()
    out = []
    for pattern in ("vs-mark-*.txt", "vs-diag-*.txt", "vs-startup*.txt"):
        for hit in glob.glob(os.path.join(tmp, pattern)):
            try:
                body = Path(hit).read_text(encoding="utf-8", errors="replace").strip()
            except OSError:
                body = "<unreadable>"
            out.append(f"{Path(hit).name}: {body[:400]}")
    return out


def probe_cdp(port: int) -> list[str]:
    try:
        targets = fetch_json(f"http://127.0.0.1:{port}/json/list", timeout=3.0)
    except Exception as exc:  # noqa: BLE001
        return [f"CDP unreachable {type(exc).__name__}: {exc}"]
    lines = []
    for t in targets:
        lines.append(
            "type={} url={!r} title={!r} ws={}".format(
                t.get("type"), t.get("url"), t.get("title"), t.get("webSocketDebuggerUrl")
            )
        )
    return lines or ["CDP returned empty target list"]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--exe", default=str(DEFAULT_EXE))
    ap.add_argument("--cdp-port", type=int, default=9333)
    ap.add_argument("--wait", type=float, default=25.0)
    ap.add_argument("--keep", action="store_true", help="探测结束后不结束进程")
    args = ap.parse_args(argv)

    exe = Path(args.exe)
    if not exe.exists():
        print(f"EXE 不存在: {exe}")
        return 2

    env = dict(os.environ)
    env["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = f"--remote-debugging-port={args.cdp_port}"
    env.pop("VS_OAST_PROVIDER", None)

    print(f"launch: {exe}")
    proc = subprocess.Popen([str(exe)], cwd=str(exe.parent), env=env)

    deadline = time.time() + args.wait
    seen_health = None
    try:
        while time.time() < deadline:
            if proc.poll() is not None:
                print(f"进程已退出 code={proc.returncode}")
                break
            health = probe_health()
            if health.startswith("OK") and seen_health is None:
                seen_health = health
                print(f"[{time.time() - (deadline - args.wait):5.1f}s] health: {health}")
                print(f"           {probe_version()}")
                break
            time.sleep(0.5)
        if seen_health is None:
            print(f"health 未就绪，最后一次: {probe_health()}")

        time.sleep(3.0)
        print("--- 阶段标记 ---")
        marks = list_marks()
        print("\n".join(marks) if marks else "(TEMP 下无 vs-mark-*.txt)")

        print("--- WebView2 CDP ---")
        for line in probe_cdp(args.cdp_port):
            print(line)

        print(f"进程存活: {proc.poll() is None} pid={proc.pid}")
    finally:
        if not args.keep and proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
    return 0


if __name__ == "__main__":
    sys.exit(main())
