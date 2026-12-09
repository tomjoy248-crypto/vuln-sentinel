"""静态审计前端 DOM 契约：重复 id、JS 引用缺模板、模板 id 从未被写、class 无样式。

用法:
    python scripts/dev_dom_audit.py            # 人类可读报告
    python scripts/dev_dom_audit.py --json     # 机器可读

之所以要这个脚本：这个项目反复出现同一类 bug —— 同一个数据有两套 DOM/两套实现，
其中一套没人赋值。纯靠看截图很难发现（往往只是某个数字一直显示占位符）。
"""
from __future__ import annotations

import argparse
import json
import os
import re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "frontend", "src")

ID_RE = re.compile(r'id="([^"]+)"')
CLASS_RE = re.compile(r'class="([^"]*)"')
GETID_RE = re.compile(r"""getElementById\(\s*['"]([^'"]+)['"]""")
DOLLAR_RE = re.compile(r"""\$\(\s*['"]([^'"]+)['"]\s*\)""")
SELID_RE = re.compile(r"""querySelector(?:All)?\(\s*['"]#([^'"]+)['"]""")
SAFE_SET_RE = re.compile(r"""safeSet(?:Text|Display|Value)\(\s*['"]([^'"]+)['"]""")
ASSIGN_RES = [
    re.compile(r"""getElementById\(\s*['"]([^'"]+)['"]\s*\)"""),
    re.compile(r"""['"]([a-z0-9-]+)['"]\s*:\s*document"""),
]
CSS_CLASS_RE = re.compile(r"\.([A-Za-z_][-A-Za-z0-9_]*)")


def read(path: str) -> str:
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def iter_js():
    for base, _dirs, files in os.walk(SRC):
        for name in files:
            if name.endswith(".js") and not name.endswith(".test.js"):
                yield os.path.join(base, name)


def iter_css():
    for base, _dirs, files in os.walk(SRC):
        for name in files:
            if name.endswith(".css"):
                yield os.path.join(base, name)


def collect():
    tpl_path = os.path.join(SRC, "templates.js")
    tpl = read(tpl_path)
    inline_style = ""
    for block in re.findall(r"<style[^>]*>(.*?)</style>", tpl, re.S):
        inline_style += block + "\n"

    tpl_ids = ID_RE.findall(tpl)
    tpl_id_count = Counter(tpl_ids)
    dup_ids = {k: v for k, v in tpl_id_count.items() if v > 1}

    tpl_classes = set()
    for group in CLASS_RE.findall(tpl):
        for cls in group.split():
            if cls:
                tpl_classes.add(cls)

    js_id_refs = defaultdict(set)
    for path in iter_js():
        text = read(path)
        rel = os.path.relpath(path, SRC).replace("\\", "/")
        for pat in (GETID_RE, DOLLAR_RE, SELID_RE, SAFE_SET_RE):
            for hit in pat.findall(text):
                js_id_refs[hit].add(rel)

    # 谁被真正写过：出现 "getElementById('x')" 后紧跟赋值，或 safeSet*，或模板占位处有 innerHTML 注入
    js_assigned = set()
    for path in iter_js():
        text = read(path)
        for name in GETID_RE.findall(text) + DOLLAR_RE.findall(text) + SAFE_SET_RE.findall(text):
            js_assigned.add(name)
        for m in re.finditer(r"(?:keys|ids|els)\s*=\s*\[([^\]]+)\]", text):
            for name in re.findall(r"['\"]([^'\"]+)['\"]", m.group(1)):
                js_assigned.add(name)

    css = ""
    for path in iter_css():
        css += read(path)
    css += inline_style
    css_classes = set(CSS_CLASS_RE.findall(css))

    # 动态拼接的 id（含 ${...}）跳过
    dynamic = {i for i in tpl_ids if "${" in i or "+" in i}

    # JS 侧在字符串里自己拼出 id="x" 的，说明是运行时注入，不算缺模板
    js_created = set()
    for path in iter_js():
        js_created.update(re.findall(r'id=[\\"\'`]([A-Za-z][-A-Za-z0-9_]*)', read(path)))

    def _is_complete_id(name: str) -> bool:
        # 'page-' + key / '#a .b' / 'x[onclick=' 这类都不是一个完整 id
        return bool(re.fullmatch(r"[A-Za-z][-A-Za-z0-9_]*", name))

    missing_in_tpl = sorted(
        k
        for k in js_id_refs
        if k not in tpl_id_count
        and k not in dynamic
        and k not in js_created
        and _is_complete_id(k)
    )
    never_written = sorted(
        k
        for k in tpl_id_count
        if k not in js_assigned and k not in dynamic and not k.startswith(("page-", "tab-"))
    )
    no_style = sorted(c for c in tpl_classes if c not in css_classes)

    return {
        "dup_ids": dup_ids,
        "missing_in_tpl": {k: sorted(v) for k, v in ((k, js_id_refs[k]) for k in missing_in_tpl)},
        "never_written": never_written,
        "no_style": no_style,
        "counts": {
            "tpl_ids": len(tpl_id_count),
            "js_refs": len(js_id_refs),
            "tpl_classes": len(tpl_classes),
        },
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    rep = collect()
    if args.json:
        print(json.dumps(rep, ensure_ascii=False, indent=2))
        return 0

    print("模板 id 总数 %d，JS 引用 id 数 %d，模板 class 数 %d"
          % (rep["counts"]["tpl_ids"], rep["counts"]["js_refs"], rep["counts"]["tpl_classes"]))

    print("\n[1] 重复 id（同一模板里出现两次以上）= 两套实现的高危信号")
    if rep["dup_ids"]:
        for k, v in sorted(rep["dup_ids"].items(), key=lambda x: -x[1]):
            print("   %-34s x%d" % (k, v))
    else:
        print("   无")

    print("\n[2] JS 引用了但模板里没有的 id（改了名字忘了改另一边）")
    if rep["missing_in_tpl"]:
        for k, files in rep["missing_in_tpl"].items():
            print("   %-34s <- %s" % (k, ", ".join(files)))
    else:
        print("   无")

    print("\n[3] 模板里有、但 JS 从不赋值的 id（永远是占位符）")
    if rep["never_written"]:
        for k in rep["never_written"]:
            print("   " + k)
    else:
        print("   无")

    print("\n[4] 模板 class 在样式表里没有定义")
    if rep["no_style"]:
        print("   " + ", ".join(rep["no_style"]))
    else:
        print("   无")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
