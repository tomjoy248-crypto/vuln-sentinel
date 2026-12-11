/**
 * 动作类失败的提示口径。
 *
 * 点一个按钮 → 401，弹「批量更新失败」等于把「登录过期了」讲成「你操作有问题」，
 * 用户会反复重试同一个按钮。showActionError 负责把这两个方向分开：
 * 401 一律提示重新登录，真失败才照实报失败。
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { showActionError } from './Toast.js';

function toasts() {
  return [...document.querySelectorAll('#toast-container .toast')];
}

function lastText() {
  const all = toasts();
  return all.length ? all[all.length - 1].textContent : '';
}

beforeEach(() => {
  // 队列里还有正在展示的 toast 时新内容会排队等 2.5 秒，用例里直接同步执行
  vi.stubGlobal('requestAnimationFrame', (cb) => {
    cb();
    return 1;
  });
  document.body.innerHTML = '<div id="toast-container"></div>';
});

describe('showActionError', () => {
  it('登录过期时只说重新登录，不提「操作失败」', () => {
    showActionError(Object.assign(new Error('unauthorized'), { status: 401 }), '批量更新失败: unauthorized');
    expect(lastText()).toContain('登录已过期');
    expect(lastText()).not.toContain('批量更新失败');
    expect(lastText()).toContain('重新登录后再操作');
  });

  it('真失败时照实报原来的文案', () => {
    showActionError(new Error('服务器 500'), '批量更新失败: 服务器 500');
    expect(lastText()).toContain('批量更新失败: 服务器 500');
    expect(lastText()).not.toContain('登录已过期');
  });

  it('没有错误的空 catch 也不会把 undefined 弹给用户', () => {
    showActionError(undefined, '导出失败');
    expect(lastText()).toContain('导出失败');
    expect(lastText()).not.toContain('undefined');
  });
});
