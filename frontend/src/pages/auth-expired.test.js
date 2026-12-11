/**
 * 401 之后不能说「加载失败」。
 *
 * 踩过的坑：老用户升级后本地还留着过期 token，页面开头那道
 * `if (!isLoggedIn()) return` 挡不住它——请求带上旧 token → 401 →
 * api 层才清 token 并抛错。于是所有加载函数一起把「没登录」讲成
 * 「加载失败 / 请检查网络」，首屏看起来像装坏了。
 *
 * 修法是给 401 错误打 authExpired 标记，catch 里按标记分流：
 * 未登录给引导语，真失败才说失败。这一组用例锁住分流的两个方向。
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { isAuthExpired, setConnectBudget } from '../api.js';
import { renderScanHistory } from './home.js';
import { loadTickets } from './tickets.js';
import { loadCreditsUsage } from './profile.js';

const historyText = () => document.getElementById('scan-history-list').textContent;

beforeEach(() => {
  document.body.innerHTML = [
    '<div id="scan-history-list"></div>',
    '<div id="history-pagination"></div>',
    '<div id="history-trend-wrap"></div>',
    '<div id="ticket-workbench"></div>',
    '<div id="ticket-empty"></div>',
    '<div id="ticket-batch-bar"></div>',
    '<div id="credits-usage-list"></div>',
    '<div id="credits-pagination"></div>',
    '<div id="archive-log-list"></div>'
  ].join('');
  localStorage.clear();
  setConnectBudget(50); // 别让连接重试预算把用例拖到 25 秒
});

afterEach(() => {
  vi.unstubAllGlobals();
  setConnectBudget(25000);
  localStorage.clear();
});

describe('isAuthExpired 判定', () => {
  it('带 authExpired 标记的错误算登录过期', () => {
    const err = Object.assign(new Error('登录状态已过期'), { authExpired: true });
    expect(isAuthExpired(err)).toBe(true);
  });

  it('401 且本地 token 已被清掉也算登录过期', () => {
    const err = Object.assign(new Error('unauthorized'), { status: 401 });
    expect(isAuthExpired(err)).toBe(true);
  });

  it('普通网络错误不算登录过期', () => {
    expect(isAuthExpired(new Error('无法连接扫描服务'))).toBe(false);
    expect(isAuthExpired(null)).toBe(false);
    expect(isAuthExpired(undefined)).toBe(false);
  });

  it('仍是登录态时的 401 不当作过期（避免把权限不足讲成登录掉了）', () => {
    localStorage.setItem('vs_token', 'still-here');
    const err = Object.assign(new Error('forbidden'), { status: 401 });
    expect(isAuthExpired(err)).toBe(false);
  });
});

describe('扫描历史空态', () => {
  it('残留过期 token 导致 401 时说「登录后可查看扫描历史」', async () => {
    localStorage.setItem('vs_token', 'stale');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('{"detail":"unauthorized"}', {
          status: 401,
          headers: { 'content-type': 'application/json' }
        })
      )
    );

    renderScanHistory(1);

    await vi.waitFor(() => {
      expect(historyText()).toContain('登录后可查看扫描历史');
    });
    expect(historyText()).not.toContain('加载失败');
  });

  it('登录态下 500 仍说「加载失败，请检查网络」', async () => {
    localStorage.setItem('vs_token', 'fine-token');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('{"detail":"boom"}', {
          status: 500,
          headers: { 'content-type': 'application/json' }
        })
      )
    );

    renderScanHistory(1);

    await vi.waitFor(() => {
      expect(historyText()).toContain('加载失败');
    });
    expect(historyText()).not.toContain('登录后可查看');
  });
});

describe('工单空态', () => {
  it('残留过期 token 导致 401 时切回「请先登录查看工单」，不弹加载失败', async () => {
    localStorage.setItem('vs_token', 'stale');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('{"detail":"请先登录"}', {
          status: 401,
          headers: { 'content-type': 'application/json' }
        })
      )
    );

    await loadTickets();

    expect(document.getElementById('ticket-empty').textContent).toContain('请先登录查看工单');
    expect(document.getElementById('ticket-workbench').style.display).toBe('none');
  });
});

describe('额度明细空态', () => {
  it('没登录时直接给引导语，不发请求', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    loadCreditsUsage(1);

    expect(document.getElementById('credits-usage-list').textContent).toContain('登录后可查看额度明细');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
