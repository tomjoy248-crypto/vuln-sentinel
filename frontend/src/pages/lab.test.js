import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
vi.mock('../api.js', () => ({ apiGet: mocks.apiGet, apiPost: mocks.apiPost }));

const TRICKY_NAME = "Cookie 'sid' 安全属性不足: 缺 SameSite";

const CHALLENGES = [
  { id: 'mixed-bag', title: '综合靶站', difficulty: '高级', category: '综合', description: '综合关' },
];

const FINDINGS = [
  { type: 'header_missing', name: '缺少 HSTS', severity: 'medium' },
  { type: 'cookie_security', name: TRICKY_NAME, severity: 'low' },
];

function mountDom() {
  document.body.innerHTML = `
    <button id="lab-refresh"></button>
    <div id="lab-list"></div>
    <p id="lab-desc"></p>
    <button id="lab-scan-btn"></button>
    <button id="lab-submit-btn" disabled></button>
    <button id="lab-fix-btn"></button>
    <div id="lab-status"></div>
    <div id="lab-findings"></div>
    <div id="lab-result"></div>
    <div id="lab-progress"></div>`;
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

async function loadLab() {
  vi.resetModules();
  mocks.apiGet.mockImplementation((path) => {
    if (path === '/api/lab/challenges') {
      return Promise.resolve({ success: true, data: { challenges: CHALLENGES } });
    }
    if (path === '/api/lab/progress') {
      return Promise.resolve({ success: true, data: { completed: 0, average_score: 0 } });
    }
    return Promise.resolve({ success: true, data: {} });
  });
  mocks.apiPost.mockImplementation((path, body) => {
    if (path === '/api/lab/scan' && !body.fixed) {
      const player = body.guesses
        ? {
            score: 100,
            correct: body.guesses.length,
            total: FINDINGS.length,
            missed: FINDINGS.length - body.guesses.length,
            wrong: 0,
            correct_items: body.guesses,
          }
        : undefined;
      return Promise.resolve({
        success: true,
        data: {
          findings: FINDINGS,
          hit: FINDINGS.length,
          total: FINDINGS.length,
          miss: 0,
          false_positive: 0,
          passed: false,
          lesson: '要点',
          player,
        },
      });
    }
    if (path === '/api/lab/progress') {
      return Promise.resolve({ success: true, data: {} });
    }
    return Promise.resolve({ success: true, data: { passed: true, hit: 0, miss: 2, total: 2 } });
  });
  const lab = await import('./lab.js');
  return lab;
}

beforeEach(() => {
  mocks.apiGet.mockReset();
  mocks.apiPost.mockReset();
  mountDom();
});

describe('lab page checkbox wiring', () => {
  it('renders findings without inline onchange handlers', async () => {
    const lab = await loadLab();
    lab.init();
    await tick();
    await lab.scan();
    await tick();

    const inputs = document.querySelectorAll('#lab-findings input[type=checkbox]');
    expect(inputs).toHaveLength(2);
    // 回归点：任何依赖内联事件+字符串拼接的写法都会在这里露出来
    inputs.forEach((input) => {
      expect(input.getAttribute('onchange')).toBeNull();
      expect(input.dataset.idx).not.toBeUndefined();
    });
  });

  it('toggles a finding whose name contains a single quote', async () => {
    const lab = await loadLab();
    lab.init();
    await tick();
    await lab.scan();
    await tick();

    const tricky = [...document.querySelectorAll('#lab-findings input[type=checkbox]')].find(
      (input) => input.closest('.lab-finding').textContent.includes("Cookie 'sid'")
    );
    expect(tricky).toBeTruthy();

    tricky.checked = true;
    tricky.dispatchEvent(new Event('change', { bubbles: true }));

    expect(tricky.checked).toBe(true);
    expect(tricky.closest('.lab-finding').classList.contains('checked')).toBe(true);

    // 再点一次要能取消
    tricky.checked = false;
    tricky.dispatchEvent(new Event('change', { bubbles: true }));
    expect(tricky.closest('.lab-finding').classList.contains('checked')).toBe(false);
  });

  it('submits the exact name including its single quote', async () => {
    const lab = await loadLab();
    lab.init();
    await tick();
    await lab.scan();
    await tick();

    document.querySelectorAll('#lab-findings input[type=checkbox]').forEach((input) => {
      input.checked = true;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await lab.submit();
    await tick();

    const gradeCall = mocks.apiPost.mock.calls.find(([, body]) => body && body.guesses);
    expect(gradeCall).toBeTruthy();
    const guesses = gradeCall[1].guesses;
    expect(guesses).toHaveLength(2);
    expect(guesses.map((g) => g.name)).toContain(TRICKY_NAME);
    expect(guesses).toContainEqual({ type: 'cookie_security', name: TRICKY_NAME });
    // 满分渲染出来
    expect(document.querySelector('#lab-result .lab-score').textContent).toContain('100');
  });

  it('clears selections when a new scan starts', async () => {
    const lab = await loadLab();
    lab.init();
    await tick();
    await lab.scan();
    await tick();

    const first = document.querySelector('#lab-findings input[type=checkbox]');
    first.checked = true;
    first.dispatchEvent(new Event('change', { bubbles: true }));
    expect(first.closest('.lab-finding').classList.contains('checked')).toBe(true);

    await lab.scan();
    await tick();
    const after = document.querySelector('#lab-findings input[type=checkbox]');
    expect(after.closest('.lab-finding').classList.contains('checked')).toBe(false);
  });
});
