#!/usr/bin/env python
"""mypy 棘轮门槛：错误只准减少，不准新增。

mypy 里存量错误一次性清零不现实（app/ 有 200+ 条，且大半在 main.py 的
return-value 上）。过去 CI 用 `|| true` 让它永远绿，等于没有类型检查。

这个脚本把「当前存量」钉成基线（.github/mypy-baseline.txt），之后每次 CI 只比较
新增量：新增一条就失败，修掉几十条不会有人管，但任何人想「顺手」引入新的类型错误
会被立刻挡住。基线要降的时候跑 --update 重写即可，diff 里能看清收了多少。

签名去掉行号，只留「文件 + 错误码 + 消息」，避免改几行无关代码就让基线整体失效。

用法：
  python scripts/mypy_gate.py             # CI 用：有新增就非 0 退出
  python scripts/mypy_gate.py --update    # 收完债后重写基线
  python scripts/mypy_gate.py --show      # 顺带打印全部存量错误
"""
from __future__ import annotations

import argparse
import collections
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASELINE = Path(os.environ.get("VS_MYPY_BASELINE") or (ROOT / ".github" / "mypy-baseline.txt"))

LINE_RE = re.compile(
    r"^(?P<file>.+?):(?P<line>\d+):\s*error:\s*(?P<msg>.+?)(?:\s+\[(?P<code>[a-z-]+)\])?$"
)

# 有些错误消息里自带行号（"already defined on line 3393"）。不归一化的话，
# 只要上面多删一行，签名就变了，棘轮会把「同样的错误」当成新增而误报。
MSG_LINE_NO_RE = re.compile(r"\bline \d+\b")


def rel(path: str) -> str:
    p = Path(path)
    try:
        return p.resolve().relative_to(ROOT).as_posix()
    except ValueError:
        return p.as_posix()


def collect() -> tuple[collections.Counter[str], str]:
    """跑 mypy，返回（签名计数, 原始输出）。"""
    cmd = [
        sys.executable,
        "-m",
        "mypy",
        "app/",
        "--ignore-missing-imports",
        "--no-error-summary",
        "--no-color-output",
        "--show-error-codes",
    ]
    proc = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True)
    out = (proc.stdout or "") + (proc.stderr or "")
    sigs: collections.Counter[str] = collections.Counter()
    for raw in out.splitlines():
        line = raw.strip()
        if not line or " error: " not in line:
            continue
        m = LINE_RE.match(line)
        if not m:
            continue
        code = m.group("code") or "unknown"
        message = MSG_LINE_NO_RE.sub("line N", m.group("msg").strip())
        sigs[f"{rel(m.group('file'))}|{code}|{message}"] += 1
    return sigs, out


def load_baseline() -> collections.Counter[str]:
    if not BASELINE.exists():
        return collections.Counter()
    counter: collections.Counter[str] = collections.Counter()
    for line in BASELINE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            counter[line] += 1
    return counter


def write_baseline(sigs: collections.Counter[str]) -> None:
    BASELINE.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "# mypy 存量错误基线（由 scripts/mypy_gate.py --update 生成）",
        "# 每行一条：文件|错误码|消息。行号刻意不入库，避免无关改动冲掉基线。",
        f"# 共 {sum(sigs.values())} 条",
    ]
    for sig in sorted(sigs):
        lines.extend([sig] * sigs[sig])
    BASELINE.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--update", action="store_true", help="用当前结果重写基线")
    ap.add_argument("--show", action="store_true", help="打印全部存量错误")
    args = ap.parse_args()

    current, raw = collect()
    if not current and "error:" not in raw:
        # mypy 自己没跑起来（未安装 / 崩溃）也要失败，别静默当成「零错误」
        if "No module named mypy" in raw or "Traceback" in raw:
            print("[mypy-gate] mypy 无法执行，视为失败：\n" + raw[:2000])
            return 2

    if args.update:
        write_baseline(current)
        print(f"[mypy-gate] 基线已更新：{sum(current.values())} 条 → {rel(str(BASELINE))}")
        return 0

    baseline = load_baseline()
    added = current - baseline
    fixed = baseline - current

    if args.show:
        for sig in sorted(current):
            print(f"{sig}  x{current[sig]}")

    print(f"[mypy-gate] 当前 {sum(current.values())} 条，基线 {sum(baseline.values())} 条")

    if added:
        print(f"\n[mypy-gate] 新增 {sum(added.values())} 条类型错误（不允许）：")
        for sig in sorted(added):
            path, code, msg = sig.split("|", 2)
            print(f"  + {path} [{code}] {msg}" + (f"  x{added[sig]}" if added[sig] > 1 else ""))
        print("\n修掉它，或（确认无害时）跑 python scripts/mypy_gate.py --update 更新基线。")
        return 1

    if fixed:
        print(f"[mypy-gate] 比基线少了 {sum(fixed.values())} 条，可以跑 --update 把基线收紧。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
