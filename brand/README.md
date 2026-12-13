# 品牌资源

正式 logo 的源文件与再生成方式。**改图标只改这里的 SVG，不要直接改 PNG/ICO。**

## 图形

「极简 V + 漏洞点」：`V` 是 Vuln Sentinel 首字母，右上端点的红点代表被捕获的那个漏洞。
红点不是描边贴上去的——用 `mask` 在 V 上挖掉一块再嵌进去，所以放在任何底色上都不会出现深色描边。

渐变从薄荷绿走到青蓝（风险 → 安全）。小尺寸刻意收窄了色相跨度，避免缩到 32px 时混成脏灰。

## 三个文件

| 文件 | 用途 | 要点 |
| --- | --- | --- |
| `logo-app.svg` | 应用图标源 | 圆角方形深底，透明四角。用于 exe / 安装包 / PWA `any` |
| `logo-mark.svg` | 界面品牌区 | 透明底，无方底。侧边栏与首页直接用它的内联副本 |
| `logo-maskable.svg` | Android/Edge 安装图标 | **满铺矩形底**，四角不透明。裁圆/裁水滴都不会漏角 |

`logo-app.svg` 不能当 maskable 用：它的四角是透明的，被裁成圆形就会漏出透明区域。
manifest 里 512 那条因此拆成了 `any` 和 `maskable` 两条，各指各的文件。

## 再生成

```bash
python scripts/build_brand_icons.py
```

脚本会：栅格化 `logo-app.svg` → 出 16/24/32/48/64/128/256/512 → 打包 `icon.ico`（内嵌 7 档）
→ 同步 `src-tauri/icons/`、`frontend/public/`，并刷新 PWA 的 192/512 与 favicon。

只塞 256 一档进 ico 是最常见的错：任务栏和资源管理器会各自去找自己那一档，缺了就回落到 256 再缩小，
边缘发糊。`frontend/src/brand-logo.test.js` 会挡一下（ico 必须大于 20 KB）。

小尺寸（16/24/32）在缩完之后额外过一道轻度 UnsharpMask，否则红点会糊进 V 的笔画里。

## 预览

`design-options.png` 是当初的三版对比（含 32/48px 真实缩小效果），保留作为选型记录。
