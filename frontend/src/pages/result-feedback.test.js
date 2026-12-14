import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../api.js', () => ({
  exportSRCReport: vi.fn(),
  verifyReproduce: vi.fn(),
  verifyPoc: vi.fn(),
  findingFeedback: vi.fn(),
  createTicket: vi.fn(),
  isLoggedIn: () => true,
}));

vi.mock('../components/Toast.js', () => ({
  showToast: vi.fn(),
  showActionError: vi.fn(),
}));

import { findingFeedback } from '../api.js';
import { showToast } from '../components/Toast.js';
import { renderSRCResult } from './result.js';

const scan = {
  scan_id: 42,
  url: 'https://example.com/',
  score: 67,
  risk_level: 'medium',
  summary: { critical: 0, high: 0, medium: 1, low: 0, info: 0, total: 1 },
  findings: [
    {
      id: 'F-1',
      title: '缺少 CSP',
      type: 'header_missing',
      severity: 'medium',
      evidence: { request: 'GET /', response: 'ok' },
    },
  ],
};

describe('结果页反馈：未被保存就不能报「已记录」', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="result-content"></div>';
    window.navigateTo = vi.fn();
    showToast.mockClear();
    findingFeedback.mockReset();
  });

  it('feedback_id 为空（匿名/未持久化）时提示未保存', async () => {
    renderSRCResult(scan);
    const btn = document.querySelector('#result-content [data-action=fp]');
    expect(btn, '结果页没渲染出「标记复核」按钮').toBeTruthy();

    findingFeedback.mockResolvedValue({ success: true, feedback_id: null, note: '未登录反馈未持久化' });
    btn.click();
    await vi.waitFor(() => expect(showToast).toHaveBeenCalled());

    const text = showToast.mock.calls.map((c) => String(c[0])).join(' | ');
    expect(text).toContain('未保存');
    expect(text).not.toContain('误报，后续会用于优化检测');
  });

  it('feedback_id 有值时才报「已记录」', async () => {
    renderSRCResult(scan);
    const btn = document.querySelector('#result-content [data-action=confirm]');
    expect(btn, '结果页没渲染出「确认有效」按钮').toBeTruthy();

    findingFeedback.mockResolvedValue({ success: true, feedback_id: 7 });
    btn.click();
    await vi.waitFor(() => expect(showToast).toHaveBeenCalled());

    const text = showToast.mock.calls.map((c) => String(c[0])).join(' | ');
    expect(text).toContain('已记录到反馈闭环');
  });
});
