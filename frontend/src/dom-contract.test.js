/**
 * DOM 契约测试：拦住「模板里的标识符和 JS / CSS 对不上」这一类静默故障。
 *
 * 项目里反复踩过同一个坑——全站把 "token" 批量换成「令牌」，换到了 id 和 class 上：
 * 模板成了 id="api-令牌-input"、class="令牌-box"，JS 找的是 api-token-input，
 * CSS 写的是 .token-box。结果是「接口令牌」框永远显示占位文案、域名归属验证的
 * 令牌框连样式都没了，控制台一条报错都没有，只能靠人工看页面才能发现。
 *
 * 这里只校验能被静态看准的两条：标识符不许带中文；几个关键 id / class 必须存在。
 * 不做「JS 引用的 id 必须全部存在」的全量比对——很多节点是运行时注入的，
 * 全量比对会长期一片红，反而没人看。
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_TEMPLATE } from './templates.js';

const here = path.dirname(fileURLToPath(import.meta.url));

function jsFiles(dir = here) {
  const out = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (entry) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...jsFiles(full));
    else if (entry.name.endsWith('.js') && !entry.name.endsWith('.test.js')) out.push(full);
  });
  return out;
}

describe('模板标识符', () => {
  it('id / class 里没有中文', () => {
    const offenders = [];
    const re = /\b(id|class)="([^"]*)"/g;
    let m;
    while ((m = re.exec(APP_TEMPLATE)) !== null) {
      if (/[\u4e00-\u9fff]/.test(m[2])) offenders.push(m[1] + '="' + m[2] + '"');
    }
    expect(offenders).toEqual([]);
  });

  it('JS 里按 id / 选择器找元素时没有中文', () => {
    const offenders = [];
    jsFiles().forEach(function (file) {
      const src = fs.readFileSync(file, 'utf8');
      const res = [
        /getElementById\(\s*['"]([^'"]+)['"]/g,
        /querySelector(?:All)?\(\s*['"]#([^'"]+)['"]/g,
      ];
      res.forEach(function (re) {
        let m;
        while ((m = re.exec(src)) !== null) {
          if (/[\u4e00-\u9fff]/.test(m[1])) {
            offenders.push(path.relative(here, file) + ' -> ' + m[1]);
          }
        }
      });
    });
    expect(offenders).toEqual([]);
  });

  it('模板里没有重复 id（同 id 两份 = 一套没人赋值）', () => {
    // 12.6.5 之前的首页统计卡有两组同 id，一组写死不更新、一组由脚本更新，
    // 结果页面上永远看到写死的那组。重复 id 是「两套实现」最直接的信号。
    const seen = new Map();
    const dups = [];
    const re = /\bid="([^"]+)"/g;
    let m;
    while ((m = re.exec(APP_TEMPLATE)) !== null) {
      seen.set(m[1], (seen.get(m[1]) || 0) + 1);
      if (seen.get(m[1]) === 2) dups.push(m[1]);
    }
    expect(dups).toEqual([]);
  });

  it('请求路径里没有中文（会把接口打成 404）', () => {
    // /api/public-演示-scan 这种：后端路由是 public-demo-scan，前端 404，
    // 界面上表现为「样例报告」按钮点了没反应，控制台只有一条 404。
    const offenders = [];
    jsFiles().forEach(function (file) {
      const src = fs.readFileSync(file, 'utf8');
      const re = /['"`](\/[A-Za-z0-9/._-]*[\u4e00-\u9fff][^'"`]*)['"`]/g;
      let m;
      while ((m = re.exec(src)) !== null) {
        offenders.push(path.relative(here, file) + ' -> ' + m[1]);
      }
    });
    expect(offenders).toEqual([]);
  });

  it('报告页有默认空态，不是空容器', () => {
    expect(APP_TEMPLATE).toContain('id="result-empty"');
    const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
    expect(css).toContain('.result-empty-title');
    expect(css).toContain('.result-clean');
  });

  it('接口令牌框和归属验证令牌框用的是 ASCII 标识符', () => {
    expect(APP_TEMPLATE).toContain('id="api-token-input"');
    expect(APP_TEMPLATE).toContain('id="verify-token"');
    expect(APP_TEMPLATE).toContain('class="token-box"');
    expect(APP_TEMPLATE).toContain('class="token-copy-btn"');
  });

  it('模板里的 class 在样式表里有着落', () => {
    // 有些页面把样式内嵌在模板自己的 <style> 里（sf-*、wb-* 这些），
    // 所以要连模板内联样式一起算，不能只看 style.css。
    const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8') +
      (APP_TEMPLATE.match(/<style[\s\S]*?<\/style>/g) || []).join('\n');
    // 这些是纯语义钩子或运行时状态类，样式由脚本按需加，不要求出现在样式表里；
    // 后半段是「只当选择器用、外观都靠行内样式」的老节点，样式表里本来就没有规则。
    const skip = new Set([
      'fade-in-up', 'page', 'active', 'show', 'hidden', 'is-empty', 'no-anim',
      'auth-form-hint', 'lang-tab', 'profile-tab', 'public-report-card',
      'scan-depth-opt', 'user-credits',
    ]);
    const offenders = new Set();
    const re = /class="([^"]*)"/g;
    let m;
    while ((m = re.exec(APP_TEMPLATE)) !== null) {
      m[1].split(/\s+/).forEach(function (cls) {
        if (!cls || skip.has(cls)) return;
        if (css.indexOf('.' + cls) === -1) offenders.add(cls);
      });
    }
    expect([...offenders].sort()).toEqual([]);
  });
});
