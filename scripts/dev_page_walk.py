"""桌面端全页面走查：逐页截图 + 文本快照 + JS 异常收集。

依赖 scripts/dev_cdp_probe.py 的 MiniWS，不需要第三方库。

用法（先手动启动桌面端并带 --remote-debugging-port=9339）：

    python scripts/dev_page_walk.py --port 9339 --token <jwt> --out .audit/walk

桌面端启动方式：
    set WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9339
    "C:/Users/lenovo/AppData/Local/Vuln Sentinel/vuln-sentinel-desktop.exe"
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

PAGES = [
    ("home", "首页"),
    ("scan", "扫描"),
    ("surface", "资产面"),
    ("lab", "靶场"),
    ("wb", "白帽任务"),
    ("fixer", "修复"),
    ("audit", "审计"),
    ("billing", "计费"),
    ("tickets", "工单"),
    ("profile", "我的"),
]

# 空态/占位符雷达：这些文本出现在成品页面上通常是没接数据
SMELLS = ["--", "—", "暂无", "NaN", "undefined", "null", "加载中"]


def pick_page(port: int) -> dict:
    targets = http_json(f"http://127.0.0.1:{port}/json/list")
    page = next((t for t in targets if t.get("type") == "page"), None)
    if not page:
        raise RuntimeError("没有 page 目标")
    return page


class Walker:
    def __init__(self, ws: MiniWS):
        self.ws = ws
        self.events: list[dict] = []

    def drain(self, wait: float = 0.35) -> None:
        self.ws.sock.settimeout(0.3)
        deadline = time.time() + wait
        while time.time() < deadline:
            try:
                msg = json.loads(self.ws.recv())
            except Exception:  # noqa: BLE001
                continue
            meth = msg.get("method")
            if meth == "Log.entryAdded":
                e = msg["params"]["entry"]
                if e.get("level") in ("error", "warning"):
                    self.events.append(f"LOG[{e.get('level')}] {(e.get('text') or '')[:110]}")
            elif meth == "Runtime.exceptionThrown":
                d = msg["params"]["exceptionDetails"]
                desc = ((d.get("exception") or {}).get("description") or d.get("text") or "")[:140]
                self.events.append(f"EXC {desc.splitlines()[0] if desc else ''}")
            elif meth == "Network.responseReceived":
                r = msg["params"]["response"]
                if r["status"] >= 400:
                    self.events.append(f"HTTP {r['status']} {r['url'][:100]}")

    def eval(self, expr: str, timeout: float = 10.0):
        res = self.ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True}, timeout=timeout)
        if "error" in res:
            raise RuntimeError(f"eval 失败: {res['error']}")
        return res.get("result", {}).get("result", {}).get("value")

    def shot(self, path: str) -> bool:
        try:
            res = self.ws.call("Page.captureScreenshot", {"format": "png"}, timeout=20)
            data = res.get("result", {}).get("data")
            if not data:
                return False
            with open(path, "wb") as fh:
                fh.write(base64.b64decode(data))
            return True
        except Exception:  # noqa: BLE001
            return False


# 走应用自己的 /api/login，把 token / role / system_role / username 全部写进 localStorage，
# 只注入 vs_token 会让个人中心显示成「用户」、角色显示成「已登录」，看到的不是真实登录态。
LOGIN_JS = r"""
(async () => {
  const base = window.location.hostname === 'tauri.localhost'
    ? ((window.__CONFIG__ && window.__CONFIG__.api_base_url) || 'http://127.0.0.1:8011')
    : '';
  const user = __USER__, pwd = __PWD__;
  try {
    const r = await fetch(base + '/api/login', {method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({username: user, password: pwd})});
    const d = await r.json();
    const tok = d.token || (d.data && d.data.token);
    if (!tok) return 'login failed ' + r.status + ' ' + JSON.stringify(d).slice(0, 120);
    localStorage.setItem('vs_token', tok);
    localStorage.setItem('vs_role', d.role || (d.data && d.data.role) || 'member');
    localStorage.setItem('vs_system_role', d.system_role || (d.data && d.data.system_role) || 'user');
    localStorage.setItem('vs_username', d.username || (d.data && d.data.username) || user);
    return 'ok ' + (d.username || user);
  } catch (e) { return 'error ' + e; }
})()
"""

DIAG_JS = r"""(() => {
  const text = document.body ? document.body.innerText : "";
  const visible = el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  // 只统计当前可见页面容器里的元素
  const root = document.querySelector('.page.active') || document.querySelector('main') || document.body;
  const empties = [];
  root.querySelectorAll('*').forEach(el => {
    if (el.children.length) return;
    if (!visible(el)) return;
    const t = (el.textContent || '').trim();
    if (!t) return;
    if (t === '--' || t === '—' || t === 'NaN' || t === 'undefined') {
      const id = el.id ? '#' + el.id : '';
      const cls = el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').slice(0,2).join('.') : '';
      empties.push(el.tagName.toLowerCase() + id + cls + ' => ' + t);
    }
  });
  return {len: text.length, text: text.slice(0, 1600), empties: empties.slice(0, 40)};
})()
"""


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=9339)
    ap.add_argument("--token", default="", help="直接注入 JWT；配合 --login 时可省略")
    ap.add_argument("--login", default="", help="用户名:密码，走应用内 /api/login 并写入全部登录态键")
    ap.add_argument("--out", default=".audit/walk")
    ap.add_argument("--only", default="")
    args = ap.parse_args(argv)
    if not args.token and not args.login:
        ap.error("--token 与 --login 至少给一个")

    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)

    page = pick_page(args.port)
    print(f"target url={page.get('url')!r}")
    ws = MiniWS(page["webSocketDebuggerUrl"])
    w = Walker(ws)
    try:
        ws.call("Page.enable", {}, timeout=8)
        ws.call("Runtime.enable", {}, timeout=8)
        ws.call("Log.enable", {}, timeout=5)
        ws.call("Network.enable", {}, timeout=8)

        if args.login:
            user, _, pwd = args.login.partition(":")
            res = w.eval(LOGIN_JS.replace("__USER__", json.dumps(user)).replace("__PWD__", json.dumps(pwd)))
            print("login:", res)
        if args.token:
            ws.call("Runtime.evaluate", {"expression": "localStorage.setItem('vs_token', " + json.dumps(args.token) + ")"}, timeout=8)
        ws.call("Page.reload", {"ignoreCache": True}, timeout=10)
        for _ in range(40):
            time.sleep(0.4)
            try:
                if w.eval("!!document.querySelector('.nav-item')"):
                    break
            except Exception:  # noqa: BLE001
                continue
        time.sleep(1.2)

        wanted = [p for p in PAGES if not args.only or p[0] in args.only.split(",")]
        report = []
        for key, label in wanted:
            w.events.clear()
            try:
                w.eval(f"window.navigateTo('{key}'); 'ok'")
            except Exception as exc:  # noqa: BLE001
                print(f"[{key}] navigateTo 失败: {exc}")
                continue
            time.sleep(2.4)
            w.drain(0.6)
            diag = w.eval(DIAG_JS) or {}
            png = os.path.join(out, f"{key}.png")
            ok = w.shot(png)
            entry = {
                "page": key,
                "label": label,
                "screenshot": os.path.basename(png) if ok else None,
                "text": (diag.get("text") or "").replace("\n", " | ")[:900],
                "empties": diag.get("empties") or [],
                "errors": list(dict.fromkeys(w.events))[:12],
            }
            report.append(entry)
            flag = "!" if entry["empties"] or entry["errors"] else " "
            print(f"{flag} [{key}] {label} chrome={diag.get('len')} empties={len(entry['empties'])} events={len(entry['errors'])}")

        with open(os.path.join(out, "report.json"), "w", encoding="utf-8") as fh:
            json.dump(report, fh, ensure_ascii=False, indent=2)
        print(f"报告: {os.path.join(out, 'report.json')}")

        for entry in report:
            if entry["empties"] or entry["errors"]:
                print(f"\n=== {entry['page']} ===")
                for e in entry["empties"][:12]:
                    print("  占位:", e)
                for e in entry["errors"][:6]:
                    print("  事件:", e)
    finally:
        ws.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
