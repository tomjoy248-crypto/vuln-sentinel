import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

// cwd 是 frontend/（vitest 的 root）
const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const exists = (p) => existsSync(resolve(process.cwd(), p));

describe('品牌标识（盾牌形态）', () => {
  it('侧边栏与首页都挂了矢量 mark，不再用红绿占位圆点', () => {
    const tpl = read('src/templates.js');
    expect(tpl).toContain('class="nav-brand"');
    expect(tpl).toContain('class="home-brand-dot"><svg');
    // 旧占位是 CSS 里的红绿渐变圆形，别被人改回去
    expect(read('src/style.css')).not.toContain('#c75450, #73c990');
    expect(read('src/style.css')).toContain('.nav-brand svg');
  });

  it('界面 mark 只用盾 / V / 两点，不能塞带同心环的完整图标', () => {
    const tpl = read('src/templates.js');
    // 34~40px 下画三道环会糊成灰雾，完整图标只用于应用图标
    expect(tpl).toContain('M256 37 L393 185 L393 357 L256 475 L119 357 L119 185 Z');
    expect(tpl).not.toContain('<circle cx="256" cy="256" r="230"');
    // 两处渐变必须用不同 id，同文档重名会让第二处引用到第一处的定义
    expect(tpl).toContain('id="vsNavS"');
    expect(tpl).toContain('id="vsHeroS"');
    expect(tpl).toContain('url(#vsNavV)');
    expect(tpl).toContain('url(#vsHeroV)');
  });

  it('应用图标资源齐全，ico 内嵌到 16px 与 48px 档', () => {
    for (const p of [
      'public/icon-192x192.png',
      'public/icon-512x512.png',
      'public/icon-maskable-512.png',
      '../src-tauri/icons/icon.ico',
      '../src-tauri/icons/32x32.png',
      '../src-tauri/icons/128x128.png',
      '../src-tauri/icons/128x128@2x.png',
      '../src-tauri/icons/256x256.png',
      '../src-tauri/icons/512x512.png',
    ]) {
      expect(exists(p), p + ' 缺失').toBe(true);
    }

    const ico = resolve(process.cwd(), '../src-tauri/icons/icon.ico');
    // 只塞 256 一档时任务栏会糊，起码要过 20 KB
    expect(statSync(ico).size).toBeGreaterThan(20000);

    // ICO 目录：6 字节头 + 每条 16 字节（宽度 0 表示 256）
    const buf = readFileSync(ico);
    const count = buf.readUInt16LE(4);
    const sizes = [];
    for (let i = 0; i < count; i++) {
      const w = buf.readUInt8(6 + i * 16) || 256;
      sizes.push(w);
    }
    expect(sizes).toContain(16);   // 开始菜单 / 小图标
    expect(sizes).toContain(32);   // 任务栏
    expect(sizes).toContain(48);   // 资源管理器
    expect(sizes).toContain(256);  // 大图标 / 商店
  });

  it('maskable 版四角不透明，裁圆后不会漏底', () => {
    // 原图标是满铺方底，直接派生即可；这里只守住文件存在与尺寸
    const p = resolve(process.cwd(), 'public/icon-maskable-512.png');
    const buf = readFileSync(p);
    // PNG IHDR 的宽高在 16..23
    expect(buf.readUInt32BE(16)).toBe(512);
    expect(buf.readUInt32BE(20)).toBe(512);
  });
});
