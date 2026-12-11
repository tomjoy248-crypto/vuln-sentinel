/** CTF 靶场：自己构造 HTTP 请求去打虚拟靶站，拿到 flag 才算通关。 */

import { apiGet, apiPost, getToken, isAuthExpired } from '../api.js';

let _inited = false;
let _challenges = [];
let _stats = { total: 0, by_category: {} };
let _current = null;
let _progress = {};
let _hintLevel = 0;
let _lastResp = null;
let _lastFlags = [];

const DIFFICULTY_CLASS = { 入门: 'easy', 进阶: 'medium', 高级: 'hard' };
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function $(id) {
  return document.getElementById(id);
}

function setStatus(text, tone) {
  const el = $('lab-status');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('ok', 'bad');
  if (tone) el.classList.add(tone);
}

// 打靶动作失败的统一文案：401 是登录过期，不能报成「请求失败」
function failText(e, label) {
  if (isAuthExpired(e)) return '登录已过期，请重新登录';
  return label + '：' + (e.message || '未知错误');
}

export function init() {
  if (_inited) return;
  if (!$('lab-list')) return;

  $('lab-refresh')?.addEventListener('click', () => {
    loadChallenges();
    loadProgress();
  });

  // 关卡列表用事件委托，避免内联事件里的引号问题
  $('lab-list')?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-id]');
    if (btn) selectChallenge(btn.dataset.id);
  });

  $('lab-send')?.addEventListener('click', sendRequest);
  $('lab-flag-submit')?.addEventListener('click', submitFlag);
  $('lab-hint-btn')?.addEventListener('click', nextHint);
  $('lab-reset')?.addEventListener('click', resetTarget);

  $('lab-b64-enc')?.addEventListener('click', () => runTool('b64-enc'));
  $('lab-b64-dec')?.addEventListener('click', () => runTool('b64-dec'));
  $('lab-url-enc')?.addEventListener('click', () => runTool('url-enc'));
  $('lab-url-dec')?.addEventListener('click', () => runTool('url-dec'));

  $('lab-path')?.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') sendRequest();
  });
  $('lab-flag-input')?.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') submitFlag();
  });

  $('lab-live-copy')?.addEventListener('click', async () => {
    const ok = await copyText($('lab-live-url')?.textContent || '');
    setStatus(ok ? '地址已复制，可直接粘进浏览器或 Burp。' : '复制失败，手动选中复制。', ok ? 'ok' : 'bad');
  });

  $('lab-live-open')?.addEventListener('click', () => {
    const url = $('lab-live-url')?.textContent;
    if (!url) return;
    // 新窗口带不了 Authorization 头，把登录态用 lab_token 传过去（服务端会
    // 顺手种 Cookie，后续页面内跳转就不会再掉登录）
    const sep = url.includes('?') ? '&' : '?';
    const token = encodeURIComponent(getToken() || '');
    window.open(`${url}${sep}lab_token=${token}`, '_blank', 'noopener');
  });

  $('lab-live-links')?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.lab-live-link');
    if (!btn) return;
    const path = btn.getAttribute('data-path') || '/';
    $('lab-path').value = path;
    $('lab-method').value = String(btn.querySelector('.lab-live-method')?.textContent || 'GET');
    setStatus(`已填入 ${path}，点「发送」。`);
  });

  $('lab-burp-copy')?.addEventListener('click', async () => {
    const ok = await copyText($('lab-burp-text')?.textContent || '');
    setStatus(ok ? '完整请求已复制，粘进 Repeater 即可。' : '复制失败，手动选中复制。', ok ? 'ok' : 'bad');
  });

  $('lab-burp-copy-hdr')?.addEventListener('click', async () => {
    const ok = await copyText(`Authorization: Bearer ${getToken() || ''}`);
    setStatus(ok ? '认证头已复制。' : '复制失败，手动选中复制。', ok ? 'ok' : 'bad');
  });

  _inited = true;
  loadChallenges();
  loadProgress();
}

// ---------------------------------------------------------------- 关卡列表

async function loadChallenges() {
  const list = $('lab-list');
  if (!list) return;
  list.textContent = '载入中…';
  try {
    const res = await apiGet('/api/ctf/challenges');
    if (!res || !res.success) throw new Error(res && res.error);
    _challenges = res.data.challenges || [];
    _stats = res.data.stats || _stats;
    renderChallenges();
    if (_challenges.length && !_current) selectChallenge(_challenges[0].id);
    else if (_current) selectChallenge(_current);
  } catch (e) {
    list.textContent = isAuthExpired(e) ? '登录后可进入靶场' : '加载失败：' + (e.message || '未知错误');
  }
}

function renderChallenges() {
  const list = $('lab-list');
  if (!list) return;
  if (!_challenges.length) {
    list.innerHTML = '<p class="lab-empty">暂无关卡</p>';
    return;
  }
  // 按分类分组，同类关卡挨着放
  const groups = new Map();
  _challenges.forEach((c) => {
    if (!groups.has(c.category)) groups.set(c.category, []);
    groups.get(c.category).push(c);
  });

  list.innerHTML = [...groups.entries()]
    .map(([cat, items]) => {
      const rows = items
        .map((c) => {
          const solved = Number(_progress[c.id] || 0) >= 100;
          return `
          <button class="lab-challenge ${_current === c.id ? 'selected' : ''} ${
            solved ? 'solved' : ''
          }" data-id="${esc(c.id)}">
            <span class="lab-ch-mark">${solved ? '✓' : '○'}</span>
            <span class="lab-ch-body">
              <span class="lab-ch-title">${esc(c.title)}</span>
              <span class="lab-ch-cat">${esc(c.difficulty)}</span>
            </span>
          </button>`;
        })
        .join('');
      return `<div class="lab-group"><div class="lab-group-head">${esc(cat)}</div>${rows}</div>`;
    })
    .join('');
  renderOverview();
}

function renderOverview() {
  const total = _stats.total || _challenges.length;
  const solved = _challenges.filter((c) => Number(_progress[c.id] || 0) >= 100).length;
  const doneEl = $('lab-done');
  if (doneEl) doneEl.textContent = `${solved}/${total}`;
  const fill = $('lab-prog-fill');
  if (fill && total) {
    fill.style.width = Math.round((solved / total) * 100) + '%';
    fill.classList.toggle('full', solved >= total);
  }
  const cats = new Set(_challenges.filter((c) => Number(_progress[c.id] || 0) >= 100).map((c) => c.category));
  const catEl = $('lab-cats');
  if (catEl) catEl.textContent = String(cats.size);
}

// ---------------------------------------------------------------- 选关

function selectChallenge(id) {
  const c = _challenges.find((x) => x.id === id);
  if (!c) return;
  _current = id;
  _hintLevel = 0;
  _lastResp = null;
  _lastFlags = [];
  renderChallenges();

  $('lab-current-title').textContent = c.title;
  $('lab-current-cat').innerHTML = `<span class="lab-diff ${DIFFICULTY_CLASS[c.difficulty] || 'easy'}">${
    esc(c.difficulty)
  }</span><span class="lab-current-catname">${esc(c.category)}</span>`;
  $('lab-brief').textContent = c.brief || '';
  $('lab-objective').innerHTML = `<b>目标</b>${esc(c.objective || '')}`;

  const starter = c.starter || {};
  $('lab-method').value = String(starter.method || 'GET').toUpperCase();
  $('lab-path').value = starter.path || '/';
  $('lab-headers').value = Object.entries(starter.headers || {})
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  $('lab-body').value = starter.body || '';

  $('lab-flag-input').value = '';
  $('lab-resp-status').textContent = '未发送';
  $('lab-resp-status').className = '';
  $('lab-resp-body').textContent = '点「发送」看靶站怎么回你。';
  $('lab-resp-body').classList.add('placeholder');
  $('lab-hint-list').innerHTML = '';
  $('lab-hint-btn').textContent = c.hint_count ? `看提示（0/${c.hint_count}）` : '本关无提示';
  $('lab-hint-btn').disabled = !c.hint_count;
  $('lab-result').innerHTML = Number(_progress[id] || 0) >= 100
    ? '<p class="lab-empty ok">这关你已经通关了，想重打可以直接发请求。</p>'
    : '<p class="lab-empty">拿到 flag 后提交，才算通关。</p>';
  renderLive(c);
  setStatus('改好参数就点「发送」。');
}

// ---------------------------------------------------------------- 真实地址

// 桌面端页面跑在 WebView2 的虚拟域（tauri.localhost）上，这个地址只有当前进程
// 能解析，粘进 Burp 必然打不开。这里换成 sidecar 实际监听的本地地址，端口与
// src-tauri/src/main.rs 里的常量保持一致。
const BACKEND_LOCAL = 'http://127.0.0.1:8011';

function isDesktopShell(origin) {
  return /^(tauri|asset):/i.test(origin) || /tauri\.localhost|asset\.localhost/i.test(origin);
}

function labBase() {
  let origin = '';
  try {
    origin = window.location.origin || '';
  } catch (e) {
    origin = '';
  }
  if (!origin || isDesktopShell(origin)) return BACKEND_LOCAL;
  return origin;
}

function liveUrlFor(c) {
  const starter = c.starter || {};
  const path = String(starter.path || '/');
  const suffix = path.startsWith('/') ? path : '/' + path;
  return `${labBase()}/lab/${c.id}${suffix === '/' ? '/' : suffix}`;
}

function burpText(c) {
  const starter = c.starter || {};
  const method = String(starter.method || 'GET').toUpperCase();
  const path = String(starter.path || '/');
  let host = '127.0.0.1:8011';
  try {
    host = new URL(labBase()).host || host;
  } catch (e) {
    /* 用默认值 */
  }
  const token = getToken() || '<token>';
  const lines = [`${method} /lab/${c.id}${path === '/' ? '/' : path} HTTP/1.1`, `Host: ${host}`];
  lines.push(`Authorization: Bearer ${token}`);
  Object.entries(starter.headers || {}).forEach(([k, v]) => lines.push(`${k}: ${v}`));
  lines.push('Accept: */*');
  const body = starter.body || '';
  return body ? `${lines.join('\n')}\n\n${body}` : `${lines.join('\n')}\n`;
}

function renderLive(c) {
  const urlEl = $('lab-live-url');
  if (urlEl) urlEl.textContent = liveUrlFor(c);

  const links = $('lab-live-links');
  if (links) {
    const entries = c.endpoints || [];
    links.innerHTML = entries.length
      ? entries
          .map(
            (e) =>
              `<button class="lab-live-link" data-path="${esc(e.path)}" title="填到下面的路径框">${
                esc(e.label || e.path)
              }<span class="lab-live-method">${esc(e.method || 'GET')}</span></button>`
          )
          .join('')
      : '<span class="lab-live-none">这一关只有一个入口</span>';
  }

  const burp = $('lab-burp-text');
  if (burp) burp.textContent = burpText(c);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return false;
  }
}

// ---------------------------------------------------------------- 发请求

function parseHeaders(text) {
  const out = {};
  String(text || '')
    .split('\n')
    .forEach((line) => {
      const idx = line.indexOf(':');
      if (idx <= 0) return;
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      if (key) out[key] = val;
    });
  return out;
}

/**
 * multipart 的分段靠 CRLF，而 textarea 会把 \r\n 规范成 \n（HTML 规范要求），
 * 所以界面里的 multipart 请求体永远是纯 LF。直接发出去服务端只会回
 * 「缺少 file 文件字段」——上传关在界面上根本打不通。
 * 这里在发送前把 LF 补成 CRLF；已经带 CRLF 的原样发。
 */
export function normalizeBody(headers, body) {
  const text = String(body || '');
  const entries = Object.entries(headers || {});
  const ctEntry = entries.find(([k]) => k.toLowerCase() === 'content-type');
  const contentType = String((ctEntry && ctEntry[1]) || '');
  if (!/multipart\/form-data/i.test(contentType)) return text;
  if (text.includes('\r\n')) return text;
  return text.replace(/\r?\n/g, '\r\n');
}

async function sendRequest() {
  if (!_current) return;
  const btn = $('lab-send');
  if (btn) btn.disabled = true;
  setStatus('发送中…');
  try {
    const headers = parseHeaders($('lab-headers').value);
    const res = await apiPost('/api/ctf/send', {
      challenge_id: _current,
      method: $('lab-method').value,
      path: $('lab-path').value,
      headers: headers,
      body: normalizeBody(headers, $('lab-body').value),
    });
    if (!res || !res.success) throw new Error(res && res.error);
    renderResponse(res.data);
  } catch (e) {
    setStatus(failText(e, '请求失败'), 'bad');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderResponse(data) {
  _lastResp = data;
  _lastFlags = data.flags || [];
  const status = $('lab-resp-status');
  const body = $('lab-resp-body');
  status.textContent = `HTTP ${data.status} · ${data.length} 字节`;
  status.className = data.status < 300 ? 'ok' : data.status < 500 ? 'warn' : 'bad';

  const headerText = Object.entries(data.headers || {})
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  body.classList.remove('placeholder');
  body.textContent = (headerText ? headerText + '\n\n' : '') + (data.body || '');

  if (_lastFlags.length) {
    setStatus(`响应里出现了 flag，复制它填到下面提交（也可以点一键填入）。`, 'ok');
    const box = $('lab-result');
    box.innerHTML = `<div class="lab-flag-found">发现 flag：<code>${esc(
      _lastFlags[0]
    )}</code><button class="lab-btn" id="lab-flag-fill">填入</button></div>`;
    $('lab-flag-fill')?.addEventListener('click', () => {
      $('lab-flag-input').value = _lastFlags[0];
      $('lab-flag-input').focus();
    });
  } else {
    setStatus('看看响应内容，flag 还没出来。');
  }
}

// ---------------------------------------------------------------- 编码工具

function utf8ToB64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function b64ToUtf8(text) {
  const bin = atob(String(text).replace(/\s+/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const TOOL_OPS = {
  'b64-enc': (text) => utf8ToB64(text),
  'b64-dec': (text) => b64ToUtf8(text),
  'url-enc': (text) => encodeURIComponent(text),
  'url-dec': (text) => decodeURIComponent(text),
};

function runTool(kind) {
  const out = $('lab-tool-output');
  const input = $('lab-tool-input');
  if (!out || !input) return;
  const text = input.value || '';
  if (!text.trim()) {
    out.classList.add('placeholder');
    out.textContent = '先把内容贴到上面的输入框。';
    return;
  }
  try {
    const result = TOOL_OPS[kind](text);
    out.classList.remove('placeholder');
    out.textContent = result;
    setStatus('转换好了，直接复制结果用。', 'ok');
  } catch (e) {
    out.classList.remove('placeholder');
    out.textContent = '转换失败：' + (e.message || '输入格式不对');
    setStatus('转换失败，检查一下输入。', 'bad');
  }
}

// ---------------------------------------------------------------- 提交 flag

async function submitFlag() {
  if (!_current) return;
  const flag = ($('lab-flag-input').value || '').trim();
  if (!flag) {
    setStatus('先把 flag 填进来。', 'bad');
    return;
  }
  setStatus('校验中…');
  try {
    const res = await apiPost('/api/ctf/submit', { challenge_id: _current, flag });
    if (!res || !res.success) throw new Error(res && res.error);
    const d = res.data;
    if (d.correct) {
      setStatus('flag 正确，这一关通了。', 'ok');
      _progress[_current] = 100;
      renderChallenges();
      $('lab-result').innerHTML = `
        <div class="lab-passed">✓ 通关</div>
        <div class="lab-lesson"><strong>要点</strong><p>${esc(d.lesson || '')}</p></div>`;
    } else {
      setStatus('flag 不对，再回去看看响应。', 'bad');
      $('lab-result').innerHTML =
        '<div class="lab-failed">✗ 不是这个 flag</div>' +
        `<div class="lab-lesson"><strong>目标</strong><p>${esc(d.objective || '')}</p></div>`;
    }
  } catch (e) {
    setStatus(failText(e, '提交失败'), 'bad');
  }
}

// ---------------------------------------------------------------- 提示

async function nextHint() {
  if (!_current) return;
  _hintLevel += 1;
  try {
    const res = await apiGet(
      `/api/ctf/hints?challenge_id=${encodeURIComponent(_current)}&level=${_hintLevel}`
    );
    if (!res || !res.success) throw new Error(res && res.error);
    const d = res.data;
    _hintLevel = d.level;
    $('lab-hint-list').innerHTML = (d.hints || [])
      .map(
        (h, i) =>
          `<div class="lab-hint-item"><span class="lab-hint-idx">${i + 1}</span><span>${esc(h)}</span></div>`
      )
      .join('');
    $('lab-hint-btn').textContent = d.has_more
      ? `再看一层（${d.level}/${d.total}）`
      : `提示已全部展开（${d.level}/${d.total}）`;
    $('lab-hint-btn').disabled = !d.has_more;
  } catch (e) {
    setStatus(failText(e, '提示加载失败'), 'bad');
  }
}

// ---------------------------------------------------------------- 重置

async function resetTarget() {
  if (!_current) return;
  try {
    await apiPost('/api/ctf/reset', { challenge_id: _current });
    selectChallenge(_current);
    setStatus('靶站已重置，可以重新打。');
  } catch (e) {
    setStatus(failText(e, '重置失败'), 'bad');
  }
}

// ---------------------------------------------------------------- 进度

async function loadProgress() {
  try {
    const res = await apiGet('/api/ctf/progress');
    if (!res || !res.success) return;
    _progress = {};
    (res.data.solved || []).forEach((id) => {
      _progress[id] = 100;
    });
    renderChallenges();
  } catch {
    // 进度读不到不影响打靶
  }
}

export function select(id) {
  selectChallenge(id);
}

export function send() {
  return sendRequest();
}

export function submit() {
  return submitFlag();
}

// 页面模板里的内联事件仍走这里，保持与其它页面一致
if (typeof window !== 'undefined') {
  window.labSelect = (id) => selectChallenge(id);
  window.labSend = () => sendRequest();
  window.labSubmitFlag = () => submitFlag();
  window.labHint = () => nextHint();
  window.labReset = () => resetTarget();
  window.labRefresh = () => {
    loadChallenges();
    loadProgress();
  };
}

export { METHODS };
