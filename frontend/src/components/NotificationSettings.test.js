/**
 * 通知设置读取失败的两种口径。
 *
 * 401（登录过期）要明确说「登录后可查看通知设置」；
 * 真正的读取失败才说「读取通知设置失败」。
 * 12.6.15 的写法是 `if (isAuthExpired(e)) return;` 后面再写三元，
 * 那条 return 让 401 分支永远走不到——用户点开设置页什么都不显示。
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  notifications: vi.fn(),
  saveNotifications: vi.fn(),
  isLoggedIn: vi.fn(() => true),
  isAuthExpired: vi.fn((e) => !!(e && e.authExpired)),
}));

vi.mock('../api.js', () => ({
  notifications: mocks.notifications,
  saveNotifications: mocks.saveNotifications,
  isLoggedIn: mocks.isLoggedIn,
  isAuthExpired: mocks.isAuthExpired,
}));

function toasts() {
  return [...document.querySelectorAll('#toast-container .toast')];
}

function lastText() {
  const all = toasts();
  return all.length ? all[all.length - 1].textContent : '';
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.isLoggedIn.mockReturnValue(true);
  vi.stubGlobal('requestAnimationFrame', (cb) => {
    cb();
    return 1;
  });
  document.body.innerHTML =
    '<div id="toast-container"></div>'
    + '<input id="notify-email-input"><input id="notify-webhook-input">'
    + '<select id="notify-threshold-select"><option value="high">high</option></select>';
});

describe('loadNotificationSettings 的失败提示', () => {
  it('401 时明确提示登录后可查看，而不是静默', async () => {
    const err = Object.assign(new Error('unauthorized'), { authExpired: true, status: 401 });
    mocks.notifications.mockRejectedValue(err);
    const { loadNotificationSettings } = await import('./NotificationSettings.js');

    loadNotificationSettings();
    await new Promise((r) => setTimeout(r, 20));

    expect(lastText()).toContain('登录后可查看通知设置');
    expect(lastText()).not.toContain('读取通知设置失败');
  });

  it('真失败时照实说读取失败', async () => {
    mocks.notifications.mockRejectedValue(new Error('服务器 500'));
    const { loadNotificationSettings } = await import('./NotificationSettings.js');

    loadNotificationSettings();
    await new Promise((r) => setTimeout(r, 20));

    expect(lastText()).toContain('读取通知设置失败');
    expect(lastText()).toContain('服务器 500');
  });
});
