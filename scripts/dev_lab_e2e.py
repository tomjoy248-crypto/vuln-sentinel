"""靶场 UI 端到端验证：在真实浏览器里打开页面、真正打一关、截图。

不依赖第三方库，复用 dev_cdp_probe 里的 MiniWS 手写 CDP 客户端。

    python scripts/dev_lab_e2e.py --base http://127.0.0.1:8099 --out .audit/lab.png
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from dev_cdp_probe import MiniWS, http_json  # noqa: E402

EDGE_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
]


def _opener():
    return urllib.request.build_opener(urllib.request.ProxyHandler({}))


def api(base: str, path: str, payload: dict | None = None, token: str | None = None):
    data = json.dumps(payload).encode() if payload is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(base + path, data=data, headers=headers,
                                method="POST" if data else "GET")
    try:
        with _opener().open(req, timeout=15) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read() or b"{}")


def ensure_user(base: str) -> tuple[str, int]:
    creds = {"username": "uilab", "password": "uilabpass123"}
    api(base, "/api/register", {**creds, "email": "uilab@example.com"})
    status, body = api(base, "/api/login", creds)
    assert status == 200, body
    token = body.get("token") or body.get("data", {}).get("token")
    assert token, body
    user_id = body.get("user_id") or body.get("data", {}).get("user_id") or 0
    return token, user_id


def find_browser() -> str:
    for path in EDGE_CANDIDATES:
        if os.path.exists(path):
            return path
    raise SystemExit("找不到 Edge/Chrome 可执行文件")


def launch(port: int, profile: str) -> subprocess.Popen:
    return subprocess.Popen(
        [
            find_browser(),
            f"--remote-debugging-port={port}",
            f"--user-data-dir={profile}",
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            "--window-size=1440,1200",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def wait_target(port: int, timeout: float = 25.0) -> str:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            targets = http_json(f"http://127.0.0.1:{port}/json/list")
            for t in targets:
                if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                    return t["webSocketDebuggerUrl"]
        except Exception:
            pass
        time.sleep(0.4)
    raise SystemExit("等不到 DevTools 目标")


def evaluate(ws: MiniWS, expr: str):
    resp = ws.call(
        "Runtime.evaluate",
        {"expression": expr, "returnByValue": True, "awaitPromise": True},
    )
    result = resp.get("result", {}).get("result", {})
    if resp.get("result", {}).get("exceptionDetails"):
        return None
    return result.get("value")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8099")
    ap.add_argument("--port", type=int, default=9334)
    ap.add_argument("--out", default=".audit/lab-e2e.png")
    ap.add_argument("--keep-open", action="store_true")
    args = ap.parse_args(argv)

    base = args.base.rstrip("/")
    token, user_id = ensure_user(base)
    print("login ok, token len", len(token))

    profile = tempfile.mkdtemp(prefix="lab-e2e-")
    proc = launch(args.port, profile)
    ws = None
    failures: list[str] = []
    try:
        ws = MiniWS(wait_target(args.port))
        ws.call("Page.enable")
        ws.call("Runtime.enable")

        # 先落到同源页面，才能写 localStorage
        ws.call("Page.navigate", {"url": base + "/"})
        time.sleep(2.0)
        evaluate(ws, f"localStorage.setItem('vs_token', {json.dumps(token)});"
                     f"localStorage.setItem('vs_username', 'uilab');"
                     f"localStorage.setItem('vs_user_id', '{user_id}'); 1")
        ws.call("Page.navigate", {"url": base + "/"})
        time.sleep(3.0)

        nav = evaluate(ws, "typeof navigateTo === 'function'")
        if not nav:
            failures.append("navigateTo 未定义，前端可能没加载完")
        evaluate(ws, "navigateTo('lab'); 1")
        time.sleep(2.5)

        total = evaluate(ws, "document.querySelectorAll('#lab-list .lab-challenge').length")
        groups = evaluate(
            ws,
            "[...document.querySelectorAll('#lab-list .lab-group-head')].map(n=>n.textContent)",
        )
        print("关卡数:", total, "分组:", groups)
        if not total:
            failures.append("关卡列表是空的")
        if total and total != 18:
            failures.append(f"关卡数应为 18，实际 {total}")

        # 真实地址栏 / 入口按钮 / Burp 请求块（v12.6.0 新增）
        live_url = evaluate(ws, "document.getElementById('lab-live-url').textContent")
        links = evaluate(
            ws, "document.querySelectorAll('#lab-live-links .lab-live-link').length"
        )
        burp = evaluate(ws, "document.getElementById('lab-burp-text').textContent")
        print("真实地址:", live_url)
        print("站点入口数:", links)
        if "/lab/" not in (live_url or ""):
            failures.append(f"真实地址没带 /lab/ 前缀：{live_url}")
        if not links:
            failures.append("站点入口按钮是空的")
        if "Authorization: Bearer" not in (burp or ""):
            failures.append("Burp 请求块缺认证头")
        if " /lab/" not in (burp or ""):
            failures.append("Burp 请求行没指向挂载端点")

        # 点一个站点入口，路径框应被填上
        if links:
            evaluate(ws, "document.querySelector('#lab-live-links .lab-live-link').click(); 1")
            time.sleep(0.3)
            filled = evaluate(ws, "document.getElementById('lab-path').value")
            print("入口按钮填入的路径:", filled)
            if not filled:
                failures.append("点入口按钮没有回填路径")

        # 真正打一关：IDOR → 改 id → 发送 → 一键填入 → 提交
        evaluate(ws, "document.querySelector('[data-id=\"idor-order\"]').click(); 1")
        time.sleep(0.6)
        evaluate(
            ws,
            "document.getElementById('lab-method').value='GET';"
            "document.getElementById('lab-path').value='/api/orders/1004';"
            "document.getElementById('lab-headers').value='X-User-Id: 1001'; 1",
        )
        evaluate(ws, "document.getElementById('lab-send').click(); 1")
        time.sleep(2.0)

        resp = evaluate(ws, "document.getElementById('lab-resp-body').textContent")
        status = evaluate(ws, "document.getElementById('lab-resp-status').textContent")
        print("响应状态:", status)
        if not resp or "FLAG{" not in (resp or ""):
            failures.append("响应里没有 flag：" + str(resp)[:120])

        has_fill = evaluate(ws, "!!document.getElementById('lab-flag-fill')")
        if has_fill:
            evaluate(ws, "document.getElementById('lab-flag-fill').click(); 1")
        evaluate(ws, "document.getElementById('lab-flag-submit').click(); 1")
        time.sleep(2.0)
        outcome = evaluate(ws, "document.getElementById('lab-result').textContent")
        done = evaluate(ws, "document.getElementById('lab-done').textContent")
        print("提交结果:", (outcome or "").strip()[:60], "| 进度:", done)
        if "通关" not in (outcome or ""):
            failures.append("提交后没有显示通关：" + str(outcome)[:120])

        # 用页面自带的编码工具打反序列化关：贴 payload → base64 编码 → 当 Cookie 发
        evaluate(ws, "document.querySelector('[data-id=\"php-object-inject\"]').click(); 1")
        time.sleep(0.6)
        payload = 'O:4:"Diag":1:{s:3:"cmd";s:19:"cat secret/flag.txt";}'
        evaluate(
            ws,
            "document.getElementById('lab-tool-input').value = " + json.dumps(payload) + " ; 1",
        )
        evaluate(ws, "document.getElementById('lab-b64-enc').click(); 1")
        time.sleep(0.5)
        encoded = evaluate(ws, "document.getElementById('lab-tool-output').textContent")
        print("工具算出的 base64:", encoded)
        if not encoded or "Tzo0" not in (encoded or ""):
            failures.append("编码工具没算出预期结果：" + str(encoded)[:60])

        evaluate(
            ws,
            "document.getElementById('lab-path').value='/preferences';"
            "document.getElementById('lab-headers').value=" + json.dumps("Cookie: profile=" + (encoded or "")) + "; 1",
        )
        evaluate(ws, "document.getElementById('lab-send').click(); 1")
        time.sleep(2.0)
        deser_resp = evaluate(ws, "document.getElementById('lab-resp-body').textContent")
        print("反序列化响应片段:", (deser_resp or "")[-90:].replace("\n", " "))
        if "FLAG{" not in (deser_resp or ""):
            failures.append("反序列化关没读到 flag：" + str(deser_resp)[:120])

        if evaluate(ws, "!!document.getElementById('lab-flag-fill')"):
            evaluate(ws, "document.getElementById('lab-flag-fill').click(); 1")
            evaluate(ws, "document.getElementById('lab-flag-submit').click(); 1")
            time.sleep(2.0)
            outcome2 = evaluate(ws, "document.getElementById('lab-result').textContent")
            if "通关" not in (outcome2 or ""):
                failures.append("反序列化关提交后没显示通关：" + str(outcome2)[:120])
            print("反序列化关进度:", evaluate(ws, "document.getElementById('lab-done').textContent"))

        # 提示按钮
        evaluate(ws, "document.getElementById('lab-hint-btn').click(); 1")
        time.sleep(1.2)
        hint = evaluate(ws, "document.getElementById('lab-hint-list').textContent")
        if not hint:
            failures.append("提示没渲染出来")

        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True})
        data = shot.get("result", {}).get("data")
        if data:
            out = Path(args.out)
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(base64.b64decode(data))
            print("截图:", out.resolve())
        else:
            failures.append("截图为空")
    finally:
        if ws:
            ws.close()
        if not args.keep_open:
            proc.terminate()

    if failures:
        print("\n❌ 失败项:")
        for f in failures:
            print("  -", f)
        return 1
    print("\n✅ UI 端到端验证通过")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
