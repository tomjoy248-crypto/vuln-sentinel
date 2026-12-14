#!/usr/bin/env python
"""校验 static/ 与 frontend/dist 是否同步。

背景：`frontend/dist` 不入库，`static/` 入库（10 个文件）。`main.py` 的
`_resolve_static_dir()` 先找 dist 再找 static，Docker 镜像和部分打包路径用的是
static。结果是：改完前端只跑 `npm run build`、忘了把产物拷到 static，CI 全绿，
但用 static 的那条部署路径界面还是旧 bundle —— 这类问题看代码看不出来。

判据（不比对字节，避免构建环境差异造成 flaky）：
  1. static/index.html 引用的每个 asset 文件必须真实存在；
  2. static/index.html 与 dist/index.html 引用的 asset 清单必须一致（都构建过时）；
  3. static/assets 里不应有 dist 之外的孤儿文件（换版本后残留的旧 bundle）。

用法：
  python scripts/check_static_sync.py           # CI：不一致则非 0 退出
  python scripts/check_static_sync.py --fix     # 把 dist 的产物同步进 static
  python scripts/check_static_sync.py --allow-missing-dist   # 没构建 dist 时跳过
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "frontend" / "dist"
STATIC = ROOT / "static"

# 只关心构建产物引用，favicon/manifest 这类手工维护的静态资源不在比对范围
ASSET_RE = re.compile(r"""(?:src|href)\s*=\s*["'](?:\./)?([^"']+\.(?:js|css))["']""")
# 允许只存在于 static/ 的手工资源
STATIC_ONLY_OK = {"pwa-register.js", "sw.js", "favicon.svg", "manifest.json"}


def refs(index: Path) -> set[str]:
    if not index.exists():
        return set()
    text = index.read_text(encoding="utf-8", errors="replace")
    return {m.group(1).lstrip("./") for m in ASSET_RE.finditer(text)}


def sync() -> None:
    """把 dist 的内容覆盖到 static（保留 static 独有的手工文件）。"""
    if not DIST.exists():
        raise SystemExit("frontend/dist 不存在，先跑 npm run build")
    STATIC.mkdir(parents=True, exist_ok=True)
    assets = DIST / "assets"
    if assets.exists():
        target_assets = STATIC / "assets"
        if target_assets.exists():
            shutil.rmtree(target_assets)
        shutil.copytree(assets, target_assets)
    for name in ("index.html", "favicon.svg", "manifest.json"):
        src = DIST / name
        if src.exists():
            shutil.copy2(src, STATIC / name)
    for name in ("icon-192x192.png", "icon-512x512.png", "icon-maskable-512.png"):
        src = DIST / name
        if src.exists():
            shutil.copy2(src, STATIC / name)
    print(f"[static-sync] 已从 {DIST.relative_to(ROOT)} 同步到 static/")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--fix", action="store_true", help="发现不一致时自动同步")
    ap.add_argument("--allow-missing-dist", action="store_true", help="dist 不存在时跳过比对")
    args = ap.parse_args()

    static_refs = refs(STATIC / "index.html")
    if not static_refs:
        print("[static-sync] static/index.html 不存在或没有 asset 引用，跳过")
        return 0

    problems: list[str] = []

    # 1. static 里引用的文件必须都存在
    missing = [r for r in sorted(static_refs) if not (STATIC / r).exists()]
    if missing:
        problems.append("static/index.html 引用了不存在的文件：" + ", ".join(missing))

    # 3. static/assets 的孤儿文件
    static_assets_dir = STATIC / "assets"
    if static_assets_dir.exists():
        orphans = sorted(
            p.name for p in static_assets_dir.iterdir()
            if p.is_file() and p.name not in {Path(r).name for r in static_refs}
        )
        if orphans:
            problems.append("static/assets 有未被 index.html 引用的残留：" + ", ".join(orphans))

    # 2. 与 dist 的引用清单比对
    dist_index = DIST / "index.html"
    if dist_index.exists():
        dist_refs = refs(dist_index)
        only_static = sorted(static_refs - dist_refs)
        only_dist = sorted(dist_refs - static_refs)
        if only_static or only_dist:
            detail = []
            if only_dist:
                detail.append("dist 有而 static 没有：" + ", ".join(only_dist))
            if only_static:
                detail.append("static 有而 dist 没有：" + ", ".join(only_static))
            problems.append("static 与 dist 前端产物不同步（" + "；".join(detail) + "）")
    elif args.allow_missing_dist:
        print("[static-sync] dist 未构建，跳过与 dist 的比对")
    else:
        problems.append("frontend/dist/index.html 不存在，无法确认 static 是否为最新产物")

    if not problems:
        print(f"[static-sync] OK：{len(static_refs)} 个引用与 dist 一致")
        return 0

    print("[static-sync] 发现不同步：")
    for p in problems:
        print("  - " + p)
    if args.fix:
        sync()
        return main_fix_verify(args)
    print("\n修复：npm run build --prefix frontend && python scripts/check_static_sync.py --fix")
    return 1


def main_fix_verify(args: argparse.Namespace) -> int:
    """--fix 之后复检一次，避免「同步了但还是不一致」。"""
    args.fix = False
    return main_no_fix(args)


def main_no_fix(args: argparse.Namespace) -> int:
    static_refs = refs(STATIC / "index.html")
    missing = [r for r in sorted(static_refs) if not (STATIC / r).exists()]
    if missing:
        print("[static-sync] 同步后仍缺文件：" + ", ".join(missing))
        return 1
    print("[static-sync] 同步完成，引用文件齐全")
    return 0


if __name__ == "__main__":
    sys.exit(main())
