"""在真实安装包上验证「点击类操作 401 → 提示重新登录」的新口径。

12.6.13 的冒烟只覆盖了页面自动加载；这次要覆盖用户点按钮触发的动作。
登录态用过期 token 伪造（老用户升级后的真实处境）。每条用例都做双向断言：
出现「登录已过期」且**不出现**「操作失败 / 审计失败 / 请求失败」。
"""
from __future__ import annotations

import ctypes
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from dev_cdp_probe import MiniWS  # noqa: E402

# 旧流程用它装指定包；一键验收（verify_release.py）走 --local / release 下载，不读这个常量
SETUP = ROOT / ".audit" / "Vuln-Sentinel-12.6.15-win64-setup.exe"
EXE = Path(os.environ["LOCALAPPDATA"]) / "Vuln Sentinel" / "vuln-sentinel-desktop.exe"
PORT = 9337
EXPIRED = "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiZGVtbyIsImV4cCI6MTAwMDAwMDAwMH0.stale"

opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
k32 = ctypes.windll.kernel32
results: list[tuple[str, bool, str]] = []


def log(msg: str) -> None:
    print(msg, flush=True)


def kill_all() -> None:
    out = subprocess.run(["tasklist", "/FO", "CSV", "/NH"], capture_output=True,
                         text=True, errors="ignore", check=False).stdout
    for line in out.splitlines():
        parts = line.strip().strip('"').split('","')
        if len(parts) < 2 or not parts[1].strip().isdigit():
            continue
        if parts[0].lower() in ("vuln-sentinel-desktop.exe", "vuln-sentinel-backend.exe"):
            h = k32.OpenProcess(0x0001, False, int(parts[1]))
            if h:
                k32.TerminateProcess(h, 1)
                k32.CloseHandle(h)
                log(f"killed {parts[0]} {parts[1]}")


def targets() -> list[dict]:
    try:
        return list(json.loads(opener.open(f"http://127.0.0.1:{PORT}/json/list", timeout=3).read()))
    except Exception:
        return []


def app_page() -> dict | None:
    for t in targets():
        if t.get("type") == "page" and str(t.get("url", "")).startswith("http://tauri.localhost"):
            return t
    return None


def connect() -> MiniWS:
    for _ in range(120):
        page = app_page()
        if page:
            try:
                return MiniWS(page["webSocketDebuggerUrl"])
            except Exception:
                pass
        time.sleep(1)
    raise SystemExit("CDP 连不上")


def js(ws: MiniWS, expr: str):
    r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True,
                                     "awaitPromise": True})
    res = r.get("result", {})
    if res.get("exceptionDetails"):
        return {"__error": res["exceptionDetails"].get("text", "exception")}
    return res.get("result", {}).get("value")


def set_expired(ws: MiniWS) -> None:
    js(ws, "localStorage.setItem('vs_token'," + json.dumps(EXPIRED) + ");"
           "localStorage.setItem('vs_username','demo_video_20261208');"
           "localStorage.setItem('vs_role','user');"
           "location.reload();'ok'")
    time.sleep(6)


BASE = "http://127.0.0.1:8011"
DEMO_USER, DEMO_PW = "demo_video_20261208", "DemoPass123!"


def post(path: str, body: dict) -> dict:
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    return json.loads(opener.open(req, timeout=20).read())


def demo_token() -> str:
    try:
        post("/api/register", {"username": DEMO_USER, "password": DEMO_PW,
                               "email": DEMO_USER + "@example.invalid"})
    except Exception:
        pass
    return post("/api/login", {"username": DEMO_USER, "password": DEMO_PW}).get("token", "")


TOAST = "document.getElementById('toast-container').textContent"


def check(name: str, cond: bool, detail: str) -> None:
    results.append((name, cond, detail))
    log(("[OK]  " if cond else "[FAIL]") + " " + name + "  <- " + detail)


def run_case(ws: MiniWS, name: str, setup_js: str, status_id: str, forbidden: tuple[str, ...]) -> None:
    js(ws, setup_js)
    time.sleep(3)
    status = js(ws, f"(document.getElementById('{status_id}')||{{}}).textContent||''") or ""
    toast = js(ws, TOAST) or ""
    blob = status + " || " + toast
    check(name + " → 提示重新登录", "登录已过期" in blob, blob[:160])
    bad = [w for w in forbidden if w in blob]
    check(name + " → 不再报操作失败", not bad, "命中 " + ",".join(bad) if bad else blob[:120])


def main() -> None:
    kill_all()
    time.sleep(2)
    log(f"installer {SETUP.stat().st_size} bytes")
    r = subprocess.run([str(SETUP), "/S"], capture_output=True, text=True, timeout=300)
    log(f"installer rc {r.returncode}")
    time.sleep(3)
    log(f"exe exists {EXE.exists()} mtime {time.ctime(EXE.stat().st_mtime) if EXE.exists() else '-'}")

    env = dict(os.environ)
    env["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = f"--no-sandbox --remote-debugging-port={PORT}"
    env["VS_SILENT_PROMPT"] = "1"
    proc = subprocess.Popen([str(EXE)], cwd=str(EXE.parent), env=env,
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    log(f"pid {proc.pid}")

    ws = connect()
    for _ in range(60):
        if (js(ws, "document.querySelectorAll('.nav-item').length") or 0) >= 8:
            break
        time.sleep(1)
    log("version " + str(js(ws, "(document.querySelector('meta[name=application-version]')||{}).content")))

    # 第一次：伪造过期登录态（模拟老用户升级后本地留着旧 token）
    set_expired(ws)

    # 审计工作台：点「开始审计」
    # 审计页的按钮初始是 disabled，靠 checkbox 的 onchange 解锁；
    # 脚本改 checked 不触发 onchange，得手动放开，否则点了个寂寞。
    log("audit 控件: " + str(js(
        ws,
        "['audit-url','audit-auth-check','audit-run-btn']"
        ".map(function(i){return i+'='+!!document.getElementById(i)}).join(' ')"
    )))
    run_case(
        ws,
        "审计工作台",
        "navigateTo('audit');"
        "var u=document.getElementById('audit-url'); if(u) u.value='https://example.com';"
        "var c=document.getElementById('audit-auth-check'); if(c) c.checked=true;"
        "var b=document.getElementById('audit-run-btn'); if(b) b.disabled=false;"
        "if(b) b.click();'ok'",
        "audit-status",
        ("审计失败", "操作失败"),
    )

    # 攻击面测绘：点「开始测绘」
    run_case(
        ws,
        "攻击面测绘",
        "navigateTo('surface');"
        "document.getElementById('sf-url').value='https://example.com';"
        "document.getElementById('sf-auth').checked=true;"
        "document.getElementById('sf-run').click();'ok'",
        "sf-status",
        ("请求失败", "操作失败"),
    )

    # 资产「添加」：真实场景是页面已经渲染好、token 中途过期；
    # 这时表单还在，点「添加」必须弹 toast 说重新登录，而不是把红字写在表单里。
    token = demo_token()
    log("demo token " + ("ok" if token else "MISSING"))
    js(ws, "localStorage.setItem('vs_token'," + json.dumps(token) + ");"
           "localStorage.setItem('vs_username'," + json.dumps(DEMO_USER) + ");"
           "location.reload();'ok'")
    time.sleep(7)
    js(ws, "navigateTo('assets');'ok'")
    time.sleep(3)
    log("assets 控件: " + str(js(
        ws,
        "['asset-domain','asset-form-error'].map(function(i){"
        "return i+'='+!!document.getElementById(i)}).join(' ')+"
        "' addbtn='+!!document.querySelector('[data-action=add-asset]')"
    )))
    # 只换 token，不 reload：模拟用着用着过期
    js(ws, "localStorage.setItem('vs_token'," + json.dumps(EXPIRED) + ");'ok'")
    js(ws, "var d=document.getElementById('asset-domain');"
           "if(d) d.value='smoke-401.example.com';"
           "var b=document.querySelector('[data-action=add-asset]');"
           "if(b) b.click();'ok'")
    # toast 只活 2.5 秒：睡 4 秒再读必然读到空，这是上一版误判 FAIL 的原因
    time.sleep(1.2)
    toast = js(ws, TOAST) or ""
    form_err = js(ws, "(document.getElementById('asset-form-error')||{}).textContent||''") or ""
    check("资产添加 → 提示重新登录", "登录已过期" in toast, toast[:160])
    check("资产添加 → 表单内不再写添加失败", "添加失败" not in form_err, form_err[:160])

    # 复验一次首页加载（12.6.13 已修，别被这轮改回去）
    js(ws, "navigateTo('home');'ok'")
    time.sleep(3)
    home_toast = js(ws, TOAST) or ""
    check("首页加载 → 仍不报加载失败", "加载失败" not in home_toast and "请检查网络" not in home_toast, home_toast[:120])

    errs = js(ws, "window.__pageErrors ? window.__pageErrors.length : 0")
    check("无 JS 异常", errs in (0, None), f"pageErrors={errs}")

    ws.close()
    proc.terminate()
    ok = sum(1 for _, c, _ in results if c)
    log(f"\n== {ok}/{len(results)} 通过 ==")
    if ok != len(results):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
