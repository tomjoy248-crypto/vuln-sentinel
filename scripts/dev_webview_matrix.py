"""CDP 路径矩阵：不同浏览器参数下，WebView2 是否真正导航到 tauri 页面。

    python scripts/dev_webview_matrix.py
"""

from __future__ import annotations

import json
import os
import subprocess
import time
import urllib.request
from pathlib import Path

EXE = Path(os.environ["LOCALAPPDATA"]) / "Vuln Sentinel" / "vuln-sentinel-desktop.exe"

CASES = [
    ("baseline", []),
    ("no-sandbox", ["--no-sandbox"]),
    ("disable-gpu", ["--disable-gpu"]),
    ("single-process", ["--single-process"]),
    ("disable-features", ["--disable-features=RendererCodeIntegrity"]),
]


def cdp_targets(port: int):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        data = json.loads(opener.open(f"http://127.0.0.1:{port}/json/list", timeout=2).read())
        return [(t.get("type"), t.get("url"), t.get("title")) for t in data]
    except Exception as exc:  # noqa: BLE001
        return f"ERR {type(exc).__name__}"


def run_case(name: str, extra: list[str], port: int) -> None:
    env = dict(os.environ)
    env["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = " ".join([f"--remote-debugging-port={port}"] + extra)
    env["WEBVIEW2_USER_DATA_FOLDER"] = str(Path(os.environ["TEMP"]) / f"vs-wv-{name}")
    proc = subprocess.Popen([str(EXE)], cwd=str(EXE.parent), env=env)
    best = None
    try:
        for _ in range(12):
            time.sleep(1.0)
            targets = cdp_targets(port)
            if isinstance(targets, str):
                continue
            best = targets
            urls = [u for _, u, _ in targets if u and u not in ("about:blank", "")]
            if urls:
                break
        print(f"[{name}] -> {best}")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=6)
        except subprocess.TimeoutExpired:
            proc.kill()
        time.sleep(1.5)


def main() -> int:
    if not EXE.exists():
        print("未找到桌面壳", EXE)
        return 2
    port = 9411
    for name, extra in CASES:
        run_case(name, extra, port)
        port += 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
