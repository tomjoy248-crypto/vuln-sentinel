# -*- coding: utf-8 -*-
"""从 brand/icon-master-512.png 派生全套应用图标（Tauri + PWA + maskable）。

改图标只换 `brand/icon-master-512.png`，然后跑这个脚本；不要手改 PNG/ICO。

为什么用 PNG 母版而不是矢量重绘：
  这张母版本身就是平涂风格，Lanczos 缩到 32px 时同心环会自然变淡，
  视觉重心正好留在盾牌上——这正是任务栏里想要的效果。反过来说，
  把环重绘成实线矢量、再缩到 32px，环会变成一圈灰雾抢掉盾牌。

为什么不只给 256 一档：
  16/24/32/40/48 分别对应开始菜单小图标、任务栏、资源管理器、Alt+Tab，
  系统在缺档时会拿大图临场缩，边缘发虚。ICO 里每一档单独给。
"""
from __future__ import annotations

import struct
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"
ICONS = ROOT / "src-tauri" / "icons"
PUBLIC = ROOT / "frontend" / "public"

MASTER = BRAND / "icon-master-512.png"

# Windows 各路径各取所需：16 开始菜单小图标、24 任务栏小、32 任务栏、
# 40 Alt+Tab、48 资源管理器、64 属性页、128/256 大图标。
ICO_SIZES = [16, 24, 32, 40, 48, 64, 128, 256]


def dib(im: Image.Image) -> bytes:
    """编码成 ICO 用的 BMP(DIB)：BITMAPINFOHEADER + BGRA 自下而上 + 1bpp AND mask。

    ICO 里内嵌 PNG 虽然 Windows Vista+ 支持，但 16~48px 走在老 shell 路径上
    有概率退化成默认图标，所以小档一律用 DIB。
    """
    w, h = im.size
    px = im.load()

    xor = bytearray()
    for y in range(h - 1, -1, -1):
        for x in range(w):
            r, g, b, a = px[x, y]
            xor += bytes((b, g, r, a))

    stride = ((w + 31) // 32) * 4
    mask = bytearray()
    for y in range(h - 1, -1, -1):
        bits = bytearray(stride)
        for x in range(w):
            if px[x, y][3] == 0:          # 全透明处标 1，不绘制
                bits[x // 8] |= 0x80 >> (x % 8)
        mask += bits

    header = struct.pack(
        "<IiiHHIIiiII",
        40, w, h * 2,                     # 高度 ×2：DIB 把 AND mask 算进高度
        1, 32, 0,
        len(xor) + len(mask), 0, 0, 0, 0,
    )
    return header + bytes(xor) + bytes(mask)


def tiers(master: Image.Image) -> dict[int, Image.Image]:
    """每一档单独缩，小档补一点锐化抵消缩放发灰。"""
    out = {}
    for s in ICO_SIZES:
        im = master.resize((s, s), Image.LANCZOS)
        if s <= 48:
            im = im.filter(ImageFilter.UnsharpMask(radius=0.6, percent=55, threshold=1))
        out[s] = im
    return out


def write_ico(images: dict[int, Image.Image], path: Path) -> None:
    order = sorted(images)
    blobs = [dib(images[s]) for s in order]
    buf = bytearray(struct.pack("<HHH", 0, 1, len(order)))
    offset = 6 + 16 * len(order)
    for s, blob in zip(order, blobs):
        dim = 0 if s >= 256 else s      # 256 在 ICO 目录里写 0
        buf += struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(blob), offset)
        offset += len(blob)
    for blob in blobs:
        buf += blob
    path.write_bytes(bytes(buf))


def main() -> int:
    if not MASTER.exists():
        print("缺母版：%s" % MASTER)
        return 2
    master = Image.open(MASTER).convert("RGBA")
    if master.size != (512, 512):
        print("母版必须是 512x512，当前 %s" % (master.size,))
        return 2

    imgs = tiers(master)
    write_ico(imgs, ICONS / "icon.ico")
    print("icon.ico %s B 档位 %s" % ((ICONS / "icon.ico").stat().st_size, sorted(imgs)))

    # Tauri 的 PNG 清单
    imgs[32].save(ICONS / "32x32.png")
    imgs[128].save(ICONS / "128x128.png")
    imgs[256].save(ICONS / "128x128@2x.png")
    imgs[256].save(ICONS / "256x256.png")
    master.save(ICONS / "512x512.png")
    print("tauri png: 32 / 128 / 256 / 256@2x / 512")

    # PWA：母版是满铺方底，四角 alpha=255，同图即可当 maskable
    master.resize((192, 192), Image.LANCZOS).save(PUBLIC / "icon-192x192.png")
    master.resize((512, 512), Image.LANCZOS).save(PUBLIC / "icon-512x512.png")
    master.save(PUBLIC / "icon-maskable-512.png")
    corners = [master.getpixel(p)[3] for p in ((0, 0), (511, 0), (0, 511), (511, 511))]
    if min(corners) != 255:
        print("警告：母版四角不是完全不透明 %s，maskable 裁圆会漏底" % corners)
    print("pwa: 192 / 512 / maskable-512（四角 alpha=%s）" % corners)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
