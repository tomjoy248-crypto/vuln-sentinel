/**
 * 首页空态：区分「没登录」和「真失败」。
 *
 * 踩过的坑：token 过期时 api 层会清掉 token（401 分支），趋势图的 catch
 * 却无条件写「加载趋势失败，请稍后重试」——把「没登录」讲成了「装坏了」。
 * 老用户升级后第一次打开必现（数据目录里残留旧 token），首屏一进来就是一行红字。
 *
 * 判据：401 之后 isLoggedIn() 已为 false，文案必须回到「登录后可查看」；
 * 而登录态下真正的网络/解析失败，仍要说「加载失败」，不能一起吞掉。
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import './home.js'; // 只为执行 window.loadTrendChart 的挂载
import { setConnectBudget } from '../api.js';

const trendText = () => document.getElementById('trend-chart').textContent;

beforeEach(() => {
  document.body.innerHTML = '<div id="trend-chart"></div><div id="trend-range-btns"></div>';
  localStorage.clear();
  setConnectBudget(50); // 别让连接重试预算把测试拖到 25 秒
});

afterEach(() => {
  vi.unstubAllGlobals();
  setConnectBudget(25000);
  localStorage.clear();
});

describe('首页风险趋势空态', () => {
  it('token 过期（401）时按未登录说「登录后可查看」，不说加载失败', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('{"detail":"unauthorized"}', {
          status: 401,
          headers: { 'content-type': 'application/json' }
        })
      )
    );

    window.loadTrendChart(30);

    await vi.waitFor(() => {
      expect(trendText()).toContain('登录后可查看');
    });
    expect(trendText()).not.toContain('加载趋势失败');
  });

  it('登录态下真失败仍说「加载失败」，不把故障说成没登录', async () => {
    localStorage.setItem('vs_token', 'present-but-server-broken');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('<html>gateway</html>', {
          status: 200,
          headers: { 'content-type': 'application/json' }
        })
      )
    );

    window.loadTrendChart(30);

    await vi.waitFor(() => {
      expect(trendText()).toContain('加载趋势失败');
    });
  });

  it('无数据（接口正常但没有任何扫描点）仍然是引导语，不是失败', async () => {
    localStorage.setItem('vs_token', 'valid');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true, data: { series: {} } }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        })
      )
    );

    window.loadTrendChart(30);

    await vi.waitFor(() => {
      expect(trendText()).toContain('扫描几个目标后');
    });
    expect(trendText()).not.toContain('加载趋势失败');
  });
});
