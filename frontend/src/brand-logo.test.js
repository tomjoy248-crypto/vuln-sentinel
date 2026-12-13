import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

// cwd 是 frontend/（vitest 的 root）
const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const exists = (p) => existsSync(resolve(process.cwd(), p));

describe('品牌标识（12.6.19 起的正式 logo）', () => {
  it('侧边栏与首页都挂了矢量 mark，不再用红绿占位圆点', () => {
    const tpl = read('src/templates.js');
    expect(tpl).toContain('class="nav-brand"');
    expect(tpl).toContain('class="home-brand-dot"><svg');
    // 旧占位是 CSS 里的红绿渐变圆形，别被人改回去
    expect(read('src/style.css')).not.toContain('#c75450, #73c990');
    expect(read('src/style.css')).toContain('.nav-brand svg');
  });

  it('mark 靠 mask 挖空红点，透明底放到任何背景上都不出深色描边', () => {
    const tpl = read('src/templates.js');
    expect(tpl).toContain('mask="url(#vsNavMask)"');
    expect(tpl).toContain('mask="url(#vsHeroMask)"');
    // 两处渐变/遮罩必须用不同 id，同文档重名会让第二处引用到第一处的定义
    expect(tpl).toContain('id="vsNavGrad"');
    expect(tpl).toContain('id="vsHeroGrad"');
  });

  it('应用图标资源齐全，且 ico 里含小尺寸档位', () => {
    for (const p of [
      'public/icon-192x192.png',
      'public/icon-512x512.png',
      '../src-tauri/icons/icon.ico',
      '../src-tauri/icons/32x32.png',
      '../src-tauri/icons/128x128.png',
      '../src-tauri/icons/128x128@2x.png',
    ]) {
      expect(exists(p), p + ' 缺失').toBe(true);
    }
    // 换图标时最容易出的错是 ico 只塞了 256 一档，任务栏会糊
    expect(statSync(resolve(process.cwd(), '../src-tauri/icons/icon.ico')).size).toBeGreaterThan(20000);
  });
});
