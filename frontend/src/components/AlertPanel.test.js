/**
 * 「全部已读」在 401 时要有反应。
 *
 * 12.6.16 的实现里，外层 apiLoadAlerts 只有 then 没有 catch：
 * token 过期时第一个 GET 就抛，整条链变成未处理的 Promise 拒绝，
 * 用户点按钮什么都不发生——比报错更让人困惑。
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  loadAlerts: vi.fn(),
  markAlertRead: vi.fn(),
  unreadCount: vi.fn(),
  isLoggedIn: vi.fn(() => true),
  isAuthExpired: vi.fn((e) => !!(e && e.authExpired)),
}));

vi.mock('../api.js', () => ({
  loadAlerts: mocks.loadAlerts,
  markAlertRead: mocks.markAlertRead,
  unreadAlertCount: mocks.unreadCount,
  isLoggedIn: mocks.isLoggedIn,
  isAuthExpired: mocks.isAuthExpired,
}));

vi.mock('../utils.js', () => ({ escapeHtml: (s) => String(s == null ? '' : s) }));

function lastText() {
  const all = [...document.querySelectorAll('#toast-container .toast')];
  return all.length ? all[all.length - 1].textContent : '';
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.isLoggedIn.mockReturnValue(true);
  vi.stubGlobal('requestAnimationFrame', (cb) => { cb(); return 1; });
  document.body.innerHTML = '<div id="toast-container"></div>';
});

describe('markAllAlertsRead', () => {
  it('401 时提示重新登录，而不是静默', async () => {
    const err = Object.assign(new Error('unauthorized'), { authExpired: true, status: 401 });
    mocks.loadAlerts.mockRejectedValue(err);
    const { markAllAlertsRead } = await import('./AlertPanel.js');

    markAllAlertsRead();
    await new Promise((r) => setTimeout(r, 20));

    expect(lastText()).toContain('登录已过期');
    expect(lastText()).not.toContain('标记已读失败');
  });

  it('真失败时照实报标记已读失败', async () => {
    mocks.loadAlerts.mockRejectedValue(new Error('服务器 500'));
    const { markAllAlertsRead } = await import('./AlertPanel.js');

    markAllAlertsRead();
    await new Promise((r) => setTimeout(r, 20));

    expect(lastText()).toContain('标记已读失败');
  });
});
