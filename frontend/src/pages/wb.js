// AI 安全工作台：多会话 + 流式聊天 + 工具编排（前端）
import { apiGet, apiPost, apiDelete, authHeaders, isLoggedIn, isAuthExpired, API_BASE } from '../api.js';
import { escapeHtml } from '../utils.js';

let currentSessionId = null;
let sending = false;

function wbRenderMd(text) {
  // 轻量 Markdown：**粗体**、`行内代码`、```代码块```
  let html = escapeHtml(text || '');
  html = html.replace(/```([\s\S]*?)```/g, (_, c) => `<pre><code>${c}</code></pre>`);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return html;
}

function chatEl() { return document.getElementById('wb-chat'); }
function listEl() { return document.getElementById('wb-session-list'); }

function renderEmptyState() {
  const c = chatEl();
  if (!c) return;
  c.innerHTML =
    '<div class="wb-empty">' +
    '<h3>让安全体检，从对话开始</h3>' +
    '<p>描述你想检测的目标，AI 会调用扫描器完成体检、解读结果、给出修复建议。</p>' +
    '<p style="font-size:12px;color:#64748b;margin-top:10px">试试：「帮我扫描 example.com」「查一下 SCAN-xxx 的进度」「我最近的扫描」</p>' +
    '</div>';
}

function appendMessage(role, text) {
  const c = chatEl();
  if (!c) return '';
  const wrap = document.createElement('div');
  wrap.className = 'wb-msg ' + (role === 'user' ? 'user' : '');
  wrap.innerHTML =
    '<div class="wb-avatar">' + (role === 'user' ? '我' : 'AI') + '</div>' +
    '<div class="wb-bubble"></div>';
  c.appendChild(wrap);
  const bubble = wrap.querySelector('.wb-bubble');
  bubble.innerHTML = wbRenderMd(text);
  c.scrollTop = c.scrollHeight;
  return bubble;
}

function appendToolCard(tool, args, result) {
  const c = chatEl();
  if (!c) return;
  // 工具卡片作为独立消息块（AI 侧）
  const wrap = document.createElement('div');
  wrap.className = 'wb-msg';
  wrap.innerHTML = '<div class="wb-avatar">AI</div><div class="wb-bubble"></div>';
  c.appendChild(wrap);
  const bubble = wrap.querySelector('.wb-bubble');
  let label = { start_scan: '发起扫描', check_scan: '查询进度', list_scans: '读取历史', get_findings: '获取发现' }[tool] || tool;
  let summary = '';
  if (result) {
    if (result.ok === false) summary = '❌ ' + escapeHtml(result.error || '失败');
    else if (tool === 'start_scan') summary = '✅ 已提交任务 <code>' + escapeHtml(result.task_id) + '</code> → ' + escapeHtml(result.url);
    else if (tool === 'check_scan') {
      const r = result.result;
      summary = r ? ('✅ 完成：' + (r.score != null ? r.score + '分 / ' : '') + escapeHtml(r.risk_level || '') + '，' + (r.findings_count || 0) + ' 项发现') : ('⏳ ' + escapeHtml(result.status || '') + ' ' + (result.progress || 0) + '%');
    } else if (tool === 'list_scans') summary = '📋 ' + (result.total || 0) + ' 条扫描记录';
    else if (tool === 'get_findings') summary = '🔍 ' + (result.findings ? result.findings.length : 0) + ' 项发现';
    else summary = escapeHtml(JSON.stringify(result).slice(0, 120));
  }
  bubble.innerHTML = '<div class="wb-tool-card"><span class="wb-tool-name">🔧 ' + escapeHtml(label) + '</span>' + (args && Object.keys(args).length ? ' <code>' + escapeHtml(JSON.stringify(args)) + '</code>' : '') + '<div style="margin-top:4px">' + summary + '</div></div>';
  c.scrollTop = c.scrollHeight;
}

async function loadSessions() {
  const list = listEl();
  if (!list) return;
  try {
    const data = await apiGet('/api/wb/sessions');
    if (!data || !data.success) { list.innerHTML = '<div style="padding:10px;color:#64748b;font-size:12px">登录后使用</div>'; return; }
    const sessions = data.sessions || [];
    if (!sessions.length) {
      list.innerHTML = '<div style="padding:10px;color:#64748b;font-size:12px">暂无对话</div>';
      return;
    }
    list.innerHTML = '';
    sessions.forEach(s => {
      const item = document.createElement('div');
      item.className = 'wb-session-item' + (s.id === currentSessionId ? ' active' : '');
      const title = escapeHtml(s.title || '新对话');
      const titleRaw = (s.title || '新对话').trim();
      const lastRaw = (s.last_msg || '').trim();
      // 会话标题取首条消息，last_msg 往往也是它——重复显示等于白占一行
      const last = lastRaw && lastRaw !== titleRaw ? escapeHtml(lastRaw.slice(0, 22)) : '';
      item.innerHTML = '<div class="wb-sess-title" title="' + title + '">' + title + '</div><div class="wb-sess-meta"><span>' + last + '</span><span class="wb-sess-del" data-id="' + s.id + '" title="删除">✕</span></div>';
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('wb-sess-del')) {
          e.stopPropagation();
          deleteSession(s.id);
          return;
        }
        selectSession(s.id);
      });
      list.appendChild(item);
    });
  } catch (e) {
    list.innerHTML = '<div style="padding:10px;color:#64748b;font-size:12px">'
      + (isAuthExpired(e) ? '登录后使用' : '加载失败')
      + '</div>';
  }
}

async function selectSession(id) {
  currentSessionId = id;
  await loadSessions();
  const c = chatEl();
  if (c) c.innerHTML = '';
  try {
    const data = await apiGet('/api/wb/sessions/' + id + '/messages');
    const msgs = (data && data.messages) || [];
    if (!msgs.length) { renderEmptyState(); return; }
    msgs.forEach(m => appendMessage(m.role, m.content));
  } catch (e) {
    appendMessage('assistant', isAuthExpired(e) ? '登录已过期，请重新登录后继续。' : '加载历史失败：' + e.message);
  }
}

async function deleteSession(id) {
  if (!confirm('删除这个对话？')) return;
  await apiDelete('/api/wb/sessions/' + id);
  if (currentSessionId === id) { currentSessionId = null; const c = chatEl(); if (c) c.innerHTML = ''; renderEmptyState(); }
  await loadSessions();
}

async function newSession() {
  currentSessionId = null;
  const c = chatEl();
  if (c) c.innerHTML = '';
  renderEmptyState();
  await loadSessions();
  const input = document.getElementById('wb-input');
  if (input) input.focus();
}

async function refreshStatus() {
  const el = document.getElementById('wb-status');
  if (!el) return;
  try {
    const d = await apiGet('/api/ai/status');
    if (d && d.llm_enabled && d.api_key_configured) {
      el.textContent = '已连接 LLM · ' + (d.provider || '') + ' / ' + (d.model || '');
      el.style.color = '#4ade80';
    } else {
      el.textContent = '本地规则模式（未配置 LLM Key，仍可扫描）';
      el.style.color = '#fbbf24';
    }
  } catch { el.textContent = '状态未知'; }
}

async function sendMessage() {
  if (sending) return;
  const input = document.getElementById('wb-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  if (!isLoggedIn()) {
    appendMessage('assistant', '请先登录后使用 AI 工作台。');
    return;
  }
  sending = true;
  const sendBtn = document.getElementById('wb-send');
  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '生成中…'; }
  input.value = '';

  appendMessage('user', text);

  let bubble = null;
  let accText = '';
  try {
    const resp = await fetch(API_BASE + '/api/wb/chat', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ session_id: currentSessionId, message: text }),
    });
    if (resp.status === 401) {
      // 流式接口走裸 fetch（要读 body stream），拿不到 api.js 的 401 收尾，
      // 所以这里自己说清楚：不是「请求失败」，是登录没了。
      appendMessage('assistant', '登录已过期，请重新登录后再继续。');
      throw new Error('unauthorized');
    }
    if (!resp.ok || !resp.body) {
      appendMessage('assistant', '请求失败（' + resp.status + '）');
      throw new Error('status ' + resp.status);
    }
    const reader = resp.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n\n')) >= 0) {
        const raw = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        const line = raw.split('\n').find(l => l.startsWith('data:'));
        if (!line) continue;
        let evt;
        try { evt = JSON.parse(line.slice(5).trim()); } catch { continue; }
        if (evt.type === 'session' && !currentSessionId) {
          currentSessionId = evt.session_id;
          loadSessions();
        } else if (evt.type === 'tool') {
          if (evt.result) appendToolCard(evt.tool, evt.args, evt.result);
        } else if (evt.type === 'delta') {
          if (!bubble) bubble = appendMessage('assistant', '');
          accText += evt.text;
          bubble.innerHTML = wbRenderMd(accText);
          const c = chatEl(); if (c) c.scrollTop = c.scrollHeight;
        } else if (evt.type === 'error') {
          if (!bubble) bubble = appendMessage('assistant', '');
          accText += '\n⚠️ ' + (evt.message || '');
          bubble.innerHTML = wbRenderMd(accText);
        }
      }
    }
  } catch (e) {
    if (!bubble && e.message !== 'unauthorized') appendMessage('assistant', '请求失败：' + e.message);
  } finally {
    sending = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = '发送'; }
    loadSessions();
  }
}

export function init() {
  const input = document.getElementById('wb-input');
  const sendBtn = document.getElementById('wb-send');
  const newBtn = document.getElementById('wb-new-session');
  if (input && sendBtn && newBtn) {
    // 避免重复绑定
    if (!input._wbBound) {
      input._wbBound = true;
      sendBtn.addEventListener('click', sendMessage);
      newBtn.addEventListener('click', newSession);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
      });
    }
  }
  if (!currentSessionId) renderEmptyState();
  loadSessions();
  refreshStatus();
  if (input) input.focus();
}
