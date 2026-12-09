/**
 * 首页「公开报告示例」卡片的渲染。
 *
 * 这里踩过一个只在这个卡片上才暴露的坑：后端 `waf` 字段是字符串
 * （"cloudflare"），前端按数组 `waf.map(...)` 用，抛出
 * "waf.map is not a function"，整张卡片永远停在「扫描中…」。
 * 没有前端报错面板的话，看起来就是「点了刷新没反应」。
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { renderDemoReport } from './home.js';

const base = {
  url: 'https://example.com',
  final_url: 'https://example.com',
  is_https: true,
  score: 67,
  risk_level: 'medium',
  summary: { critical: 0, high: 1, medium: 2, low: 3, info: 0, total: 6 },
  findings: [],
  raw_headers: { server: 'cloudflare', 'content-type': 'text/html' },
  sensitive_paths: [],
  scan_id: 158,
};

beforeEach(() => {
  document.body.innerHTML = '<div id="public-report-content"></div>';
});

describe('公开报告示例', () => {
  it('waf 是字符串时也能渲染，不会卡在「扫描中…」', () => {
    renderDemoReport({ ...base, waf: 'cloudflare' });
    const text = document.getElementById('public-report-content').textContent;
    expect(text).toContain('cloudflare');
    expect(text).not.toContain('扫描中');
  });

  it('waf 是数组时取名字拼起来', () => {
    renderDemoReport({ ...base, waf: [{ name: 'cloudflare' }, { name: 'ModSecurity' }] });
    expect(document.getElementById('public-report-content').textContent).toContain('ModSecurity');
  });

  it('没有 waf 时说未检测到，不留空', () => {
    renderDemoReport({ ...base, waf: null });
    expect(document.getElementById('public-report-content').textContent).toContain('未检测到 WAF');
  });

  it('风险等级用中文，不把 medium 这种枚举露给用户', () => {
    renderDemoReport({ ...base, waf: 'cloudflare', risk_level: 'medium', risk_level_zh: '中风险' });
    const text = document.getElementById('public-report-content').textContent;
    expect(text).toContain('中风险');
    expect(text).not.toContain('medium');
  });

  it('没有敏感路径时说明扫过多少条，而不是留空', () => {
    renderDemoReport({ ...base, waf: 'cloudflare', sensitive_paths: [], sensitive_checked: 12 });
    expect(document.getElementById('public-report-content').textContent).toContain('12');
  });
});
