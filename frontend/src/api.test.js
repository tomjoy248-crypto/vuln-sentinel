import { beforeEach, describe, expect, it, vi } from 'vitest';
import { API_BASE, authFetch, parseJsonResponse, setConnectBudget } from './api.js';

describe('API_BASE', () => {
  it('should be an empty string for relative paths', () => {
    expect(API_BASE).toBe('');
  });
});

beforeEach(() => {
  vi.restoreAllMocks();
  // 生产环境会为 sidecar 冷启动重试 25 秒，测试里没必要真等
  setConnectBudget(400);
});

describe('authFetch', () => {
  it('retries network errors before failing', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('network down'));
    vi.stubGlobal('fetch', fetchMock);
    await expect(authFetch('/api/login', { method: 'POST', body: '{}' })).rejects.toThrow('无法连接扫描服务');
    expect(fetchMock.mock.calls.length).toBeGreaterThan(1);
  });

  it('skips a base that answers with a static HTML page', async () => {
    // 静态服务器把 /api/xxx 兜成 index.html 是最常见的假成功：
    // 200 + text/html，不能当成后端响应直接返回。
    const html = () => new Response('<!DOCTYPE html><html></html>', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
    const json = () => new Response(JSON.stringify({ version: '9.9.9' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
    const seen = [];
    const fetchMock = vi.fn((url) => {
      seen.push(String(url));
      return Promise.resolve(String(url).startsWith('http://127.0.0.1:8011') ? json() : html());
    });
    vi.stubGlobal('fetch', fetchMock);

    const resp = await authFetch('/api/version');
    const body = await resp.json();
    expect(body.version).toBe('9.9.9');
    expect(seen.some((u) => u.startsWith('http://127.0.0.1:8011'))).toBe(true);
  });

  it('skips a base that returns 5xx for a GET', async () => {
    const fail = () => new Response('', { status: 500 });
    const json = () => new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
    const fetchMock = vi.fn((url) =>
      Promise.resolve(String(url).startsWith('http://127.0.0.1:8011') ? json() : fail())
    );
    vi.stubGlobal('fetch', fetchMock);

    const resp = await authFetch('/api/version');
    expect(await resp.json()).toEqual({ ok: true });
  });
});

describe('parseJsonResponse', () => {
  it('turns an HTML fallback into an actionable local-service error', async () => {
    const response = new Response('<!DOCTYPE html><html><body>app</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });

    await expect(parseJsonResponse(response)).rejects.toThrow(
      '本地后端没有正确响应，请确认安装包内本地服务已启动后重试',
    );
  });

  it('parses valid JSON responses', async () => {
    const response = new Response(JSON.stringify({ token: 'test-token' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });

    await expect(parseJsonResponse(response)).resolves.toEqual({ token: 'test-token' });
  });
});

describe('apiPost 的 401', () => {
  const unauthorized = () =>
    new Response(JSON.stringify({ success: false, error: '请先登录（UNAUTHORIZED）' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });

  it('默认抛 authExpired，而不是把 401 当普通响应体返回', async () => {
    // 这是「点按钮 → 401 → 报操作失败」的根因：POST 曾经 skipAuthExpiry，
    // 401 变成 {success:false} 落到各页的 else 分支，catch 里的分流根本走不到。
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(unauthorized()));
    localStorage.setItem('vs_token', 'stale');
    const { apiPost, isAuthExpired } = await import('./api.js');
    const err = await apiPost('/api/scan', { url: 'https://example.com' }).catch((e) => e);
    expect(isAuthExpired(err)).toBe(true);
    expect(err.status).toBe(401);
    expect(localStorage.getItem('vs_token')).toBeNull();
  });

  it('登录接口仍返回 401 响应体，好让表单显示「密码错误」', async () => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: false, error: '用户名或密码错误' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    ));
    const { login } = await import('./api.js');
    const data = await login({ username: 'u', password: 'wrong' });
    expect(data.success).toBe(false);
    expect(data.error).toContain('密码错误');
    expect(data._status).toBe(401);
    // 登录失败不该被当成「登录过期」把界面切成未登录态
    expect(localStorage.getItem('vs_token')).toBeNull();
  });
});
