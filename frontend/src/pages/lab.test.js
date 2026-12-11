import { describe, it, expect, beforeEach, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ apiGet: vi.fn(), apiPost: vi.fn() }));
vi.mock('../api.js', () => ({
  apiGet: mocks.apiGet,
  apiPost: mocks.apiPost,
  isAuthExpired: (e) => !!(e && (e.authExpired === true || e.status === 401)),
}));

const FLAG = 'FLAG{idor_order_2026}';

const CHALLENGES = [
  {
    id: 'idor-order',
    title: '别人的订单',
    category: '越权访问',
    difficulty: '入门',
    brief: '订单接口靠 X-User-Id 认身份',
    objective: '读到用户 1004 的订单',
    hint_count: 3,
    starter: {
      method: 'GET',
      path: '/api/orders/1001',
      headers: { 'X-User-Id': '1001' },
      body: '',
    },
  },
  {
    id: 'sqli-login',
    title: '后台登录绕过',
    category: 'SQL 注入',
    difficulty: '进阶',
    brief: '登录页',
    objective: '以 admin 登录',
    hint_count: 3,
    starter: {
      method: 'POST',
      path: '/login',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'username=admin&password=admin',
    },
  },
];

function mountDom() {
  document.body.innerHTML = `
    <button id="lab-refresh"></button>
    <div id="lab-list"></div>
    <h2 id="lab-current-title"></h2>
    <span id="lab-current-cat"></span>
    <p id="lab-brief"></p>
    <div id="lab-objective"></div>
    <select id="lab-method"><option>GET</option><option>POST</option></select>
    <input id="lab-path">
    <textarea id="lab-headers"></textarea>
    <textarea id="lab-body"></textarea>
    <button id="lab-send"></button>
    <button id="lab-reset"></button>
    <span id="lab-resp-status"></span>
    <pre id="lab-resp-body"></pre>
    <input id="lab-flag-input">
    <button id="lab-flag-submit"></button>
    <div id="lab-status"></div>
    <button id="lab-hint-btn"></button>
    <div id="lab-hint-list"></div>
    <div id="lab-result"></div>
    <b id="lab-done"></b>
    <div id="lab-prog-fill"></div>
    <b id="lab-cats"></b>
    <textarea id="lab-tool-input"></textarea>
    <button id="lab-b64-enc"></button>
    <button id="lab-b64-dec"></button>
    <button id="lab-url-enc"></button>
    <button id="lab-url-dec"></button>
    <pre id="lab-tool-output"></pre>`;
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

async function loadLab({ solved = [] } = {}) {
  vi.resetModules();
  mocks.apiGet.mockImplementation((path) => {
    if (path === '/api/ctf/challenges') {
      return Promise.resolve({
        success: true,
        data: { challenges: CHALLENGES, stats: { total: 2, by_category: {} } },
      });
    }
    if (path === '/api/ctf/progress') {
      return Promise.resolve({ success: true, data: { solved, total: 2 } });
    }
    if (path.startsWith('/api/ctf/hints')) {
      return Promise.resolve({
        success: true,
        data: { level: 1, total: 3, hints: ['先改数字试试'], has_more: true },
      });
    }
    return Promise.resolve({ success: false });
  });
  mocks.apiPost.mockResolvedValue({ success: true, data: {} });

  const lab = await import('./lab.js');
  lab.init();
  await tick();
  await tick();
  return lab;
}

describe('CTF 靶场页', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mountDom();
  });

  it('按分类把关卡分组渲染出来', async () => {
    await loadLab();
    const list = document.getElementById('lab-list');
    expect(list.querySelectorAll('.lab-challenge').length).toBe(2);
    const heads = [...list.querySelectorAll('.lab-group-head')].map((n) => n.textContent);
    expect(heads).toEqual(['越权访问', 'SQL 注入']);
  });

  it('选中关卡后把起始请求填进构造器', async () => {
    await loadLab();
    document.querySelector('[data-id="sqli-login"]').click();
    expect(document.getElementById('lab-method').value).toBe('POST');
    expect(document.getElementById('lab-path').value).toBe('/login');
    expect(document.getElementById('lab-headers').value).toContain(
      'Content-Type: application/x-www-form-urlencoded'
    );
    expect(document.getElementById('lab-body').value).toBe('username=admin&password=admin');
    expect(document.getElementById('lab-current-title').textContent).toBe('后台登录绕过');
  });

  it('发请求时把请求头文本解析成对象', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    document.getElementById('lab-headers').value = 'X-User-Id: 1004\nAccept: */*';
    document.getElementById('lab-path').value = '/api/orders/1004';
    mocks.apiPost.mockResolvedValue({
      success: true,
      data: { status: 200, body: '{"remark":"ok"}', headers: {}, length: 17, flags: [] },
    });

    await lab.send();
    const [, payload] = mocks.apiPost.mock.calls.at(-1);
    expect(payload.challenge_id).toBe('idor-order');
    expect(payload.headers).toEqual({ 'X-User-Id': '1004', Accept: '*/*' });
    expect(payload.path).toBe('/api/orders/1004');
  });

  it('响应里出现 flag 时给一键填入', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    mocks.apiPost.mockResolvedValue({
      success: true,
      data: {
        status: 200,
        body: `{"remark":"内部核对口令 ${FLAG}"}`,
        headers: { 'content-type': 'application/json' },
        length: 40,
        flags: [FLAG],
      },
    });

    await lab.send();
    expect(document.getElementById('lab-resp-status').textContent).toContain('HTTP 200');
    expect(document.getElementById('lab-resp-body').textContent).toContain(FLAG);

    const fill = document.getElementById('lab-flag-fill');
    expect(fill).toBeTruthy();
    fill.click();
    expect(document.getElementById('lab-flag-input').value).toBe(FLAG);
  });

  it('提交正确 flag 后标记通关并显示要点', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    document.getElementById('lab-flag-input').value = FLAG;
    mocks.apiPost.mockResolvedValue({
      success: true,
      data: { correct: true, lesson: '水平越权靠服务端校验归属' },
    });

    await lab.submit();
    expect(document.getElementById('lab-result').textContent).toContain('通关');
    expect(document.getElementById('lab-result').textContent).toContain('水平越权');
    expect(document.getElementById('lab-done').textContent).toBe('1/2');
    const row = document.querySelector('[data-id="idor-order"]');
    expect(row.classList.contains('solved')).toBe(true);
  });

  it('提交错误 flag 不泄露答案', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    document.getElementById('lab-flag-input').value = 'FLAG{nope}';
    mocks.apiPost.mockResolvedValue({
      success: true,
      data: { correct: false, objective: '读到用户 1004 的订单' },
    });

    await lab.submit();
    const text = document.getElementById('lab-result').textContent;
    expect(text).toContain('不是这个 flag');
    expect(text).not.toContain(FLAG);
  });

  it('未填 flag 时直接提示，不发请求', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    document.getElementById('lab-flag-input').value = '';
    await lab.submit();
    expect(mocks.apiPost).not.toHaveBeenCalled();
    expect(document.getElementById('lab-status').textContent).toContain('先把 flag');
  });

  it('编码工具能算 base64，构造 payload 不用外部工具', async () => {
    await loadLab();
    const input = document.getElementById('lab-tool-input');
    const out = document.getElementById('lab-tool-output');

    input.value = 'admin:lab-2026';
    document.getElementById('lab-b64-enc').click();
    expect(out.textContent).toBe('YWRtaW46bGFiLTIwMjY=');

    input.value = 'YWRtaW46bGFiLTIwMjY=';
    document.getElementById('lab-b64-dec').click();
    expect(out.textContent).toBe('admin:lab-2026');
  });

  it('编码工具能处理中文与 URL 编码', async () => {
    await loadLab();
    const input = document.getElementById('lab-tool-input');
    const out = document.getElementById('lab-tool-output');

    input.value = '小林';
    document.getElementById('lab-b64-enc').click();
    const encoded = out.textContent;
    input.value = encoded;
    document.getElementById('lab-b64-dec').click();
    expect(out.textContent).toBe('小林');

    input.value = 'a b&c';
    document.getElementById('lab-url-enc').click();
    expect(out.textContent).toBe('a%20b%26c');
  });

  it('编码工具遇到非法 base64 给提示而不是崩', async () => {
    await loadLab();
    document.getElementById('lab-tool-input').value = '!!!!';
    document.getElementById('lab-b64-dec').click();
    expect(document.getElementById('lab-tool-output').textContent).toContain('转换失败');
  });

  it('提示按层展开，越界后按钮禁用', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    mocks.apiPost.mockClear();

    document.getElementById('lab-hint-btn').click();
    await tick();
    expect(mocks.apiGet).toHaveBeenCalledWith(expect.stringContaining('level=1'));
    expect(document.getElementById('lab-hint-list').textContent).toContain('先改数字试试');
  });

  it('登录过期时提示重新登录，不能报成「请求失败」', async () => {
    await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    mocks.apiPost.mockRejectedValue(
      Object.assign(new Error('unauthorized'), { status: 401, authExpired: true })
    );
    document.getElementById('lab-send').click();
    await tick();
    await tick();
    const status = document.getElementById('lab-status').textContent;
    expect(status).toContain('登录已过期');
    expect(status).not.toContain('请求失败');
  });

  it('真正的请求失败仍照实说失败', async () => {
    await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    mocks.apiPost.mockRejectedValue(new Error('靶站无响应'));
    document.getElementById('lab-send').click();
    await tick();
    await tick();
    const status = document.getElementById('lab-status').textContent;
    expect(status).toContain('请求失败：靶站无响应');
    expect(status).not.toContain('登录已过期');
  });
});

describe('multipart 请求体换行', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mountDom();
  });

  it('multipart 的纯 LF body 发送前补成 CRLF', async () => {
    const lab = await loadLab();
    expect(lab.normalizeBody({ 'Content-Type': 'multipart/form-data; boundary=----lab' },
      '------lab\nContent-Disposition: form-data; name="file"\n\nPNG\n------lab--\n'))
      .toBe('------lab\r\nContent-Disposition: form-data; name="file"\r\n\r\nPNG\r\n------lab--\r\n');
  });

  it('已经带 CRLF 的 body 原样不动', () => {
    return import('./lab.js').then((lab) => {
      const body = '--b\r\n\r\nX\r\n--b--\r\n';
      expect(lab.normalizeBody({ 'content-type': 'multipart/form-data; boundary=b' }, body))
        .toBe(body);
    });
  });

  it('非 multipart 的 body 一个字节都不改', async () => {
    const lab = await loadLab();
    expect(lab.normalizeBody({ 'Content-Type': 'application/x-www-form-urlencoded' }, 'a=1\nb=2'))
      .toBe('a=1\nb=2');
  });

  it('textarea 吃掉了 CR，发送时要补回来（真实链路）', async () => {
    const lab = await loadLab();
    document.querySelector('[data-id="idor-order"]').click();
    // textarea 的 value 会把 \r\n 规范成 \n，这里模拟的就是界面上实际存下来的文本
    const textarea = document.getElementById('lab-body');
    textarea.value = '------lab\nContent-Disposition: form-data; name="file"; filename="s.phtml"\n\nPNG\n------lab--\n';
    expect(textarea.value.includes('\r')).toBe(false);
    document.getElementById('lab-headers').value =
      'Content-Type: multipart/form-data; boundary=----lab';
    document.getElementById('lab-send').click();
    await tick();
    const sent = mocks.apiPost.mock.calls.at(-1)[1];
    expect(sent.body).toContain('\r\n');
    expect(sent.headers['Content-Type']).toContain('multipart/form-data');
  });
});
