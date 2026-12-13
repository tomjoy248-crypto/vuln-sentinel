# -*- coding: utf-8 -*-
"""从 brand/logo-app.svg 生成全套应用图标（Tauri + PWA + favicon）。

改图标只改 `brand/*.svg`，然后跑这个脚本；不要手改 PNG/ICO。

为什么不直接用一个 512 缩到所有尺寸：
  16/24/32px 是任务栏、开始菜单、文件列表真正用到的档位，直接 LANCZOS 缩下来
  红点会糊进 V 的笔画里，所以要单独过一道轻度 UnsharpMask；
  ICO 也必须把 7 档都塞进去，只给 256 会让系统拿大图缩，边缘发虚。
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"
ICONS = ROOT / "src-tauri" / "icons"
PUBLIC = ROOT / "frontend" / "public"
TMP = ROOT / "build" / "brand-icons"

SIZES = [16, 24, 32, 48, 64, 128, 256, 512]
# Windows 各自去找自己那一档：任务栏 32、Alt+Tab 与属性页 48/64、大图标 256
ICO_SIZES = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]

CHROME_CANDIDATES = [
    os.environ.get("CHROME_PATH"),
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


def find_browser() -> str:
    for c in CHROME_CANDIDATES:
        if c and Path(c).exists():
            return c
    raise SystemExit("找不到 Chrome/Edge，请设 CHROME_PATH 环境变量")


def rasterize(svg_path: Path, out_png: Path, px: int = 1024) -> Image.Image:
    """把 SVG 按 px 方形栅格化，保留透明通道。"""
    svg = svg_path.read_text(encoding="utf-8")
    svg_big = svg.replace('width="512" height="512"', 'width="%d" height="%d"' % (px, px))
    html = (
        '<!doctype html><meta charset="utf-8"><style>'
        'html,body{margin:0;padding:0;background:transparent;overflow:hidden}'
        'svg{display:block}</style>' + svg_big
    )
    page = TMP / (out_png.stem + ".html")
    page.write_text(html, encoding="utf-8")
    if out_png.exists():
        out_png.unlink()
    subprocess.run([
        find_browser(), "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--force-device-scale-factor=1", "--window-size=%d,%d" % (px, px),
        "--default-background-color=00000000",
        "--screenshot=%s" % out_png, "file:///%s" % page.as_posix(),
    ], capture_output=True, timeout=180)
    if not out_png.exists():
        raise SystemExit("栅格化失败: %s" % svg_path)
    return Image.open(out_png).convert("RGBA")


def main() -> int:
    TMP.mkdir(parents=True, exist_ok=True)
    ICONS.mkdir(parents=True, exist_ok=True)

    base = rasterize(BRAND / "logo-app.svg", TMP / "app_1024.png")
    print("栅格化 logo-app.svg ->", base.size)

    made = {}
    for s in SIZES:
        img = base.resize((s, s), Image.LANCZOS)
        if s <= 32:
            # 小尺寸单独锐化，不然红点糊在笔画里
            img = img.filter(ImageFilter.UnsharpMask(radius=0.6, percent=55, threshold=2))
        img.save(TMP / ("app_%d.png" % s))
        made[s] = img

    # ---- Tauri：exe / 安装包 / 窗口图标 ----
    mapping = {
        "32x32.png": made[32],
        "128x128.png": made[128],
        "128x128@2x.png": made[256],
        "256x256.png": made[256],
        "512x512.png": made[512],
    }
    for name, img in mapping.items():
        img.save(ICONS / name)
    made[256].save(ICONS / "icon.ico", format="ICO", sizes=ICO_SIZES)
    print("写入 src-tauri/icons:", ", ".join(list(mapping) + ["icon.ico"]))

    # ---- PWA ----
    base.resize((192, 192), Image.LANCZOS).save(PUBLIC / "icon-192x192.png")
    made[512].save(PUBLIC / "icon-512x512.png")

    # maskable 必须满铺：四角不透明，裁圆/裁水滴都不漏角
    maskable = rasterize(BRAND / "logo-maskable.svg", TMP / "maskable_1024.png")
    for xy in [(0, 0), (maskable.width - 1, 0), (0, maskable.height - 1), (maskable.width - 1, maskable.height - 1)]:
        if maskable.getpixel(xy)[3] != 255:
            raise SystemExit("logo-maskable.svg 的 %s 角是透明的，会被裁出缺口" % (xy,))
    maskable.resize((512, 512), Image.LANCZOS).save(PUBLIC / "icon-maskable-512.png")
    print("写入 frontend/public: icon-192x192 / icon-512x512 / icon-maskable-512 / favicon.svg")

    # 标签页图标用带底版本，深色浅色标签栏都亮得起来
    (PUBLIC / "favicon.svg").write_text((BRAND / "logo-app.svg").read_text(encoding="utf-8"),
                                        encoding="utf-8")
    print("完成。记得把 static/ 同步一遍：npm run build --prefix frontend，再镜像 dist 到 static")
    return 0


if __name__ == "__main__":
    sys.exit(main())
