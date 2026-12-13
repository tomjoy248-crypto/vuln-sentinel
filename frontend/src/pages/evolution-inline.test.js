/**
 * 进化中心卡片的点击入口必须在生产构建里也活着。
 *
 * 曾经的写法是把闭包 toString 塞进 onclick：
 *   onclick="(() => showEvolutionDetail('team'))()"
 * 开发环境能跑，打包后压缩器把 showEvolutionDetail 改名成 Kt，
 * 而 Kt 是模块内符号、不在全局，内联处理器求值时直接 ReferenceError——
 * 用户点「智能学习 / 主动监控 / 安全顾问 / 团队协作」四张卡片全都没反应。
 *
 * 这里做源码级守卫：只允许用全局函数名 + 参数，不允许再字符串化闭包。
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// cwd 是 frontend/，直接按项目根找源文件（jsdom 里 import.meta.url 不是 file: 协议）
const source = readFileSync(resolve(process.cwd(), 'src/main.js'), 'utf8');

describe('进化中心卡片的内联入口', () => {
  it('不再把闭包 toString 塞进 onclick', () => {
    expect(source).not.toMatch(/onClick\.toString\(\)/);
    expect(source).not.toMatch(/onclick="\(' \+/);
  });

  it('改用全局函数名调用，并且函数确实挂到了 window', () => {
    expect(source).toMatch(/onclick="showEvolutionDetail\(/);
    expect(source).toMatch(/window\.showEvolutionDetail = showEvolutionDetail/);
  });
});
