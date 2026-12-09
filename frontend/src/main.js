import { APP_TEMPLATE } from './templates.js';
import './style.css';
import { isSRCFormat, renderSRCResult, init as initResultPage } from './pages/result.js';
import { init as initScanPage } from './pages/scan.js';
import { lastScanResult } from './pages/home.js';
import { initTicketsPage, loadTickets } from './pages/tickets.js';
import { addAsset } from './pages/assets.js';
import { updateUserCredits, loadCreditsUsage } from './pages/profile.js';
import { init as initBillingPage, loadBillingPage } from './pages/billing.js';
import { init as initWb } from './pages/wb.js';
import { init as initSurface } from './pages/surface.js';
import { init as initLab } from './pages/lab.js';
import { API_BASE, parseJsonResponse, publicConfig, setRole } from './api.js';

let lastFixerResult = null;

// Lightweight bilingual UI layer. The preference is shared by web and Tauri builds.
const UI_TRANSLATIONS = {
  'en-US': { scanSettings: 'Scan settings', language: '界面语言 / Language', autoSave: 'Automatically save scan results', darkMode: 'Dark mode', scanNotify: 'Scan completion notifications' },
  'zh-CN': { scanSettings: '扫描设置', language: '界面语言 / Language', autoSave: '自动保存扫描结果', darkMode: '深色模式', scanNotify: '扫描完成提醒' }
};
function applyUILanguage(locale) {
  const dict = UI_TRANSLATIONS[locale] || UI_TRANSLATIONS['zh-CN'];
  document.documentElement.lang = locale;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  const select = document.getElementById('ui-language-select');
  if (select) select.value = locale;
  try { localStorage.setItem('vs_locale', locale); } catch (_) {}
}
function setUILanguage(locale) { applyUILanguage(locale); }
window.setUILanguage = setUILanguage;

// ===== 全局错误兜底：防止 JS 异常导致白屏 =====
(function installGlobalErrorHandlers() {
  var _hasShownError = false;
  function showGlobalError(msg) {
    if (_hasShownError) return;
    _hasShownError = true;
    try {
      let overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);color:#fff;z-index:99999;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif';
      overlay.innerHTML = '<div style="max-width:500px;padding:30px;background:#1e293b;border-radius:2px;text-align:center;border:1px solid #c75450"><div style="font-size:48px;margin-bottom:12px">!</div><h2 style="margin:0 0 8px;color:#c75450">页面遇到错误</h2><p style="color:#94a3b8;font-size:14px;margin:0 0 16px;line-height:1.6">页面运行过程中出现了未预期的错误，可以刷新页面试试。</p><p style="color:#64748b;font-size:12px;margin:0 0 16px;font-family:monospace;word-break:break-all">' + (msg || '未知错误').substring(0, 200) + '</p><button onclick="location.reload()" style="background:#4b6eaf;color:#fff;border:none;padding:10px 24px;border-radius:2px;cursor:pointer;font-size:14px;font-weight:600">刷新页面</button></div>';
      document.body.appendChild(overlay);
    } catch (e) {
      console.error('Global error handler failed:', e);
    }
  }
  window.addEventListener('error', function(e) {
    console.error('Global error:', e.error || e.message);
    // 忽略资源加载错误（如图片、CSS）
    if (e.target && e.target !== window && (e.target.tagName === 'IMG' || e.target.tagName === 'LINK' || e.target.tagName === 'SCRIPT')) return;
    showGlobalError(e.message || String(e.error));
  }, true);
  window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    // Promise 拒绝不展示全局错误页，避免误报
  });
})();

// ===== Utility: Safe DOM Access =====
function safeGetElement(id) { let el = document.getElementById(id); return el || null; }
function safeSetText(id, text) { let el = safeGetElement(id); if (el) el.textContent = text; }
function safeSetHtml(id, html) { let el = safeGetElement(id); if (el) el.innerHTML = html; }
function safeSetValue(id, value) { let el = safeGetElement(id); if (el) el.value = value; }
function safeSetDisplay(id, display) { let el = safeGetElement(id); if (el) el.style.display = display; }

function runWhenDomReady(fn) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn, { once: true });
  } else {
    setTimeout(fn, 0);
  }
}

// ===== 授权复选框联动按钮状态 =====
// 11-S fix: 原来在 DOMContentLoaded 时绑定，但此时 APP_TEMPLATE 尚未渲染到 DOM，
// 导致 getElementById 返回 null，绑定静默失败，按钮永远 disabled。
// 现改为导出函数，在模板渲染完成后调用。
function bindCheckboxToButton(checkboxId, buttonId) {
  let cb = document.getElementById(checkboxId);
  let btn = document.getElementById(buttonId);
  if (!cb || !btn) return;
  cb.addEventListener('change', function() {
    if (typeof window.updateScanStartState === 'function') {
      window.updateScanStartState();
    }
  });
}

function initAuthCheckboxBinding() {
  bindCheckboxToButton('auth-check-step1', 'scan-btn-step1');
  bindCheckboxToButton('auth-check', 'scan-btn');
  // 11-S: 自动恢复授权勾选状态 + checkbox 联动
  try { restoreAuthCheckbox(); } catch(e) { console.warn('restoreAuthCheckbox error:', e); }
}

// 11-S: 授权 checkbox 联动 + 持久化
var _updatingAuthCheckbox = false;
function restoreAuthCheckbox() {
  // 从 localStorage 恢复勾选状态
  let saved = false;
  try { saved = localStorage.getItem('vs_auth_checked') === 'true'; } catch(e) {}
  let c1 = document.getElementById('auth-check-step1');
  let c2 = document.getElementById('auth-check');
  let c3 = document.getElementById('batch-auth-check');
  if (saved) {
    _updatingAuthCheckbox = true;
    if (c1) { c1.checked = true; }
    if (c2) { c2.checked = true; }
    if (c3) { c3.checked = true; }
    _updatingAuthCheckbox = false;
    // 11-S fix: 直接启用对应按钮，不依赖 change 事件（避免事件绑定时序问题）
    let b1 = document.getElementById('scan-btn-step1');
    let b2 = document.getElementById('scan-btn');
    let b3 = document.getElementById('batch-go-btn');
    if (b1) b1.disabled = false;
    if (b2) b2.disabled = false;
    if (b3) b3.disabled = false;
  }
  // 绑定联动：勾一个，全部自动勾（使用标志位防止循环）
  function linkCheckboxes(source, targets) {
    if (!source) return;
    source.addEventListener('change', function() {
      if (_updatingAuthCheckbox) return;
      let checked = source.checked;
      _updatingAuthCheckbox = true;
      targets.forEach(function(t) { if (t) { t.checked = checked; } });
      _updatingAuthCheckbox = false;
      // 仅记录授权状态，按钮是否可点由页面的输入校验统一控制
      let b1 = document.getElementById('scan-btn-step1');
      let b2 = document.getElementById('scan-btn');
      let b3 = document.getElementById('batch-go-btn');
      if (b1) b1.disabled = !checked;
      if (b2) b2.disabled = !checked;
      if (b3) b3.disabled = !checked;
      try { localStorage.setItem('vs_auth_checked', checked ? 'true' : 'false'); } catch(e) {}
    });
  }
  linkCheckboxes(c1, [c2, c3]);
  linkCheckboxes(c2, [c1, c3]);
  linkCheckboxes(c3, [c1, c2]);
}

// ===== Utility: XSS-safe escapeHtml =====
function escapeHtml(str) {
  if (str == null) return '';
  let div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str)));
  return div.innerHTML;
}

function escapeAttr(str) {
  return String(str == null ? '' : str).replace(/'/g, "&#39;").replace(/"/g, "&quot;");
}

// ============== evidence 通用渲染器 ==============
// 完整的 evidence 渲染器，支持所有字段（含注入类/敏感路径/过时组件/Cookie/SSL 等定位信息）
// 渲染规则：
//  1. 遍历 evidence 对象的所有 key，对每个 key 用中文标签展示
//  2. payload 字段用红色高亮（攻击向量）
//  3. path/url 字段用代码字体显示
//  4. cve 字段如包含 CVE-ID，显示为醒目红色标签
//  5. missing_flags 是数组，用逗号分隔展示
//  6. evidence 为空时返回空字符串（由调用方提示“无额外技术细节”）
var EVIDENCE_LABELS = {
  header:           '相关响应头',
  detected:         '检测结果',
  reason:           '判断依据',
  impact:           '影响说明',
  value:            '当前值',
  check_scope:      '检测范围',
  limitation:       '检测局限',
  param:            '问题参数',
  payload:          '测试 Payload',
  url:              '问题 URL',
  path:             '暴露路径',
  status:           '响应状态',
  snippet:          '内容片段',
  library:          '组件名称',
  version:          '当前版本',
  detected_version: '当前版本',
  min_safe_version: '安全版本',
  cve:              '关联 CVE',
  missing_flags:    '缺失安全标志',
  redirect_to:      '重定向目标',
  os:               '操作系统',
  body_hint:        '响应特征',
  days_left:        '证书剩余天数',
  method:           '检测方法'
};
// 字段渲染顺序（命中字段按此顺序展示，未列出的字段追加到末尾，保证可读性）
var EVIDENCE_ORDER = [
  'detected', 'header', 'reason', 'impact', 'value', 'check_scope', 'limitation',
  'param', 'payload', 'url', 'path', 'status', 'snippet',
  'library', 'version', 'detected_version', 'min_safe_version', 'cve',
  'missing_flags', 'redirect_to', 'os', 'body_hint', 'days_left', 'method'
];
function renderEvidence(evi) {
  if (!evi || typeof evi !== 'object') return '';
  let keys = Object.keys(evi).filter(function(k) { return evi[k] !== undefined && evi[k] !== null && evi[k] !== ''; });
  if (keys.length === 0) return '';
  // 按 EVIDENCE_ORDER 排序，未列出的字段保留原顺序追加在后面
  let ordered = [];
  EVIDENCE_ORDER.forEach(function(k) { if (keys.indexOf(k) >= 0) ordered.push(k); });
  keys.forEach(function(k) { if (ordered.indexOf(k) < 0) ordered.push(k); });

  let rows = ordered.map(function(k) {
    let label = EVIDENCE_LABELS[k] || k;
    let raw = evi[k];
    let valHtml = '';

    if (k === 'detected') {
      // 布尔值：检测结果以颜色文本展示
      let detColor = raw ? '#c75450' : '#73c990';
      let detText = raw ? '已检测到' : '未检测到';
      valHtml = '<span style="color:' + detColor + ';font-weight:600;font-size:12px">' + detText + '</span>';
    } else if (k === 'payload') {
      // payload 攻击向量：红色高亮 + 深色代码块
      valHtml = '<code style="background:#3b0d0d;color:#fecaca;padding:2px 8px;border-radius:2px;font-size:12px;word-break:break-all;border:1px solid rgba(199,84,80,0.35)">' + escapeHtml(raw) + '</code>';
    } else if (k === 'url' || k === 'path') {
      // path/url 用代码字体显示
      valHtml = '<code style="background:#2b2b2b;padding:2px 8px;border-radius:2px;font-size:12px;word-break:break-all">' + escapeHtml(raw) + '</code>';
    } else if (k === 'cve') {
      // cve 字段：包含 CVE-ID 显示为醒目红色标签
      let cveText = String(raw);
      let cveMatches = cveText.match(/CVE-\d{4}-\d{4,7}/gi) || [];
      if (cveMatches.length > 0) {
        valHtml = cveMatches.map(function(id) {
          return '<span style="display:inline-block;background:#c75450;color:#fff;padding:2px 8px;border-radius:2px;font-size:11px;font-weight:700;letter-spacing:0.3px">' + escapeHtml(id) + '</span>';
        }).join(' ');
        // 若原文除 CVE-ID 外还有其他内容，附加显示
        let extra = cveText.replace(/CVE-\d{4}-\d{4,7}/gi, '').replace(/[,\s、，；;]+/g, ' ').trim();
        if (extra) valHtml += ' <span style="font-size:12px;color:var(--text-secondary)">' + escapeHtml(extra) + '</span>';
      } else {
        // 未匹配到标准 CVE-ID，按普通文本渲染但仍用红色标签样式突出
        valHtml = '<span style="display:inline-block;background:#c75450;color:#fff;padding:2px 8px;border-radius:2px;font-size:11px;font-weight:700">' + escapeHtml(cveText) + '</span>';
      }
    } else if (k === 'missing_flags') {
      // 数组：用逗号分隔展示
      let arr = Array.isArray(raw) ? raw : [raw];
      valHtml = arr.map(function(item) {
        return '<code style="background:rgba(240,167,50,0.1);color:#f0a732;padding:2px 8px;border-radius:2px;font-size:12px">' + escapeHtml(item) + '</code>';
      }).join(' ');
    } else if (k === 'status' || k === 'days_left') {
      // 数值/状态：突出显示
      valHtml = '<span style="font-weight:600;color:var(--text-primary);font-size:12px">' + escapeHtml(raw) + '</span>';
    } else if (k === 'snippet') {
      // 内容片段：代码块深色背景
      valHtml = '<code style="background:#1e293b;color:#e2e8f0;padding:6px 8px;border-radius:2px;font-size:11px;word-break:break-all;display:block;white-space:pre-wrap;max-height:160px;overflow:auto">' + escapeHtml(raw) + '</code>';
    } else if (k === 'limitation') {
      // 检测局限：黄色警示
      valHtml = '<span style="color:#f0a732;font-size:12px">' + escapeHtml(raw) + '</span>';
    } else {
      // 默认：纯文本展示
      valHtml = '<span style="font-size:12px;color:var(--text-primary)">' + escapeHtml(raw) + '</span>';
    }
    return '<div style="display:flex;gap:8px;padding:4px 0;align-items:flex-start">' +
           '<span style="color:var(--text-secondary);min-width:78px;flex-shrink:0;font-size:12px">' + label + '</span>' +
           '<span style="flex:1;min-width:0">' + valHtml + '</span>' +
           '</div>';
  });
  return rows.join('');
}

// ============== 雷达图 ==============

// ============== 攻击模拟展示 ==============



// ============== 修复前后动画 ==============

// 通用错误信息提取：兼容 Pydantic 422 数组格式和普通字符串格式
function extractError(data) {
  if (!data) return '未知错误';
  if (typeof data.error === 'string' && data.error) return data.error;
  if (typeof data.detail === 'string' && data.detail) return data.detail;
  if (typeof data.message === 'string' && data.message) return data.message;
  // Pydantic 422: detail 是数组 [{type, loc, msg, input}]
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    let msgs = data.detail.map(function(item) {
      if (item && typeof item.msg === 'string') return item.msg;
      if (item && typeof item === 'string') return item;
      return '';
    }).filter(Boolean);
    if (msgs.length > 0) return msgs.join('；');
  }
  return '未知错误';
}

// ===== Utility: Button 加载 State =====
function setButtonLoading(btnId, loading) {
  let btn = safeGetElement(btnId);
  if (!btn) return;
  if (loading) {
    btn.disabled = true;
    btn.dataset.originalText = btn.dataset.originalText || btn.textContent;
    btn.innerHTML = '<span class="spinner" style="width:16px;height:16px;margin-right:6px;border-color:rgba(255,255,255,0.3);border-top-color:#fff"></span>' + escapeHtml(btn.dataset.originalText);
  } else {
    btn.disabled = false;
    if (btn.dataset.originalText) btn.textContent = btn.dataset.originalText;
  }
}

// ===== Utility: Pagination =====
function renderPagination(containerId, currentPage, totalPages, onPageChange) {
  let container = safeGetElement(containerId);
  if (!container) return;
  if (totalPages <= 1) { container.style.display = 'none'; return; }
  container.style.display = 'flex';
  let html = '';
  html += '<button class="pagination-btn" ' + (currentPage <= 1 ? 'disabled' : '') + ' onclick="' + onPageChange + '(' + (currentPage - 1) + ')" aria-label="上一页">&lt;</button>';
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);
  if (endPage - startPage < 4) startPage = Math.max(1, endPage - 4);
  for (let i = startPage; i <= endPage; i++) {
    html += '<button class="pagination-btn ' + (i === currentPage ? 'active' : '') + '" onclick="' + onPageChange + '(' + i + ')" aria-label="第 ' + i + ' 页" ' + (i === currentPage ? 'aria-current="true"' : '') + '>' + i + '</button>';
  }
  html += '<button class="pagination-btn" ' + (currentPage >= totalPages ? 'disabled' : '') + ' onclick="' + onPageChange + '(' + (currentPage + 1) + ')" aria-label="下一页">&gt;</button>';
  html += '<span class="pagination-info">' + currentPage + ' / ' + totalPages + '</span>';
  container.innerHTML = html;
}

// ===== Auth & 令牌 with safe localStorage =====
var _authFetchIn退出登录 = false;
function getToken() { try { return localStorage.getItem('vs_token'); } catch(e) { return null; } }
function setToken(t) { try { localStorage.setItem('vs_token', t); } catch(e) {} }
function removeToken() { try { localStorage.removeItem('vs_token'); } catch(e) {} }
function isLoggedIn() { return !!getToken(); }
function getUsername() { try { return localStorage.getItem('vs_username') || ''; } catch(e) { return ''; } }

// ===== Scan State =====



// ========== Auth & 令牌 Management ==========

// authFetch: 自动附加 Authorization header 的 fetch 封装
function authHeaders() {
  let token = getToken();
  return token ? { 'Authorization': 'Bearer ' + token } : {};
}

// 首页 hero 区的版本号：模板里不再写死，改读后端 /api/version。
// 写死过的后果是界面显示 12.0.1、安装包是 12.3.1，给人「装错了」的错觉。
function syncHeroVersion(attempt) {
  let tries = attempt || 0;
  let el = safeGetElement('home-hero-version');
  if (!el) return;
  fetch(API_BASE + '/api/version')
    .then(function(resp) { return resp.ok ? resp.json() : null; })
    .then(function(data) {
      let version = data && (data.version || data.data && data.data.version);
      if (version) {
        el.textContent = 'Version ' + version;
        return;
      }
      throw new Error('no version in response');
    })
    .catch(function() {
      // 桌面端 sidecar 比窗口慢启动，只试一次会永远停在 “Version —”
      if (tries < 6) setTimeout(function() { syncHeroVersion(tries + 1); }, 1200);
    });
}

function authFetch(url, options) {
  options = options || {};
  options.headers = options.headers || {};
  let skipAuthExpiry = !!options.skipAuthExpiry;
  let token = getToken();
  if (token) options.headers['Authorization'] = 'Bearer ' + token;
  if (!options.headers['Content-Type'] && options.body) options.headers['Content-Type'] = 'application/json';
  // 线上模式：自动补全 base URL（防 file:// 被混用）
  let fullUrl = (url.indexOf('http') === 0) ? url : (API_BASE + url);
  return fetch(fullUrl, options).then(function(resp) {
    if (resp.status === 404 && url.indexOf('/api/') === 0 && url.indexOf('/api/v1/') !== 0) {
      let fallbackUrl = (url.indexOf('http') === 0) ? url : (API_BASE + '/api/v1' + url.slice('/api'.length));
      return fetch(fallbackUrl, options);
    }
    if (resp.status === 401 && !skipAuthExpiry) {
      // 温和处理 401：仅清除过期 token 并更新 UI，不强制跳转或弹窗
      // 避免页面加载时的探测请求导致用户被意外登出
      removeToken();
      try { localStorage.removeItem('vs_username'); } catch(e) {}
      if (typeof updateAuthUI === 'function') updateAuthUI();
      throw new Error('登录已过期，请重新登录');
    }
    return resp;
  }).catch(function(err) {
    if (err.message && err.message.indexOf('请求失败') >= 0) {
      throw new Error('网络请求失败。请确认本地后端是否已启动。');
    }
    throw err;
  });
}




// ========== Auth UI ==========
async function loadAuthChallenge() {
  let qEl = document.getElementById('auth-challenge-question');
  let qElReg = document.getElementById('auth-challenge-question-reg');
  let tokenEl = document.getElementById('auth-challenge-token');
  let tokenElReg = document.getElementById('auth-challenge-token-reg');
  let answerEl = document.getElementById('login-challenge-answer');
  let answerElReg = document.getElementById('reg-challenge-answer');
  try {
    let resp = await authFetch('/api/auth/challenge', { skipAuthExpiry: true });
    let data = await parseJsonResponse(resp);
    if (data && data.data) data = data.data;
    if (qEl) qEl.textContent = '验证码：' + (data.question || '请先刷新验证码');
    if (qElReg) qElReg.textContent = '验证码：' + (data.question || '请先刷新验证码');
    if (tokenEl) tokenEl.value = data.token || '';
    if (tokenElReg) tokenElReg.value = data.token || '';
    if (answerEl) answerEl.value = '';
    if (answerElReg) answerElReg.value = '';
  } catch (e) {
    if (qEl) qEl.textContent = '验证码加载失败，请刷新页面';
  }
}

function refreshAuthChallenge() {
  loadAuthChallenge();
}

function toggleAuthForm(mode) {
  let guest = document.getElementById('auth-guest');
  let reg = document.getElementById('auth-register');
  let reset = document.getElementById('auth-reset');
  let logged = document.getElementById('auth-logged');
  if (mode === 'register') {
    if (guest) guest.style.display = 'none';
    if (reg) reg.style.display = 'block';
    if (reset) reset.style.display = 'none';
    if (logged) logged.style.display = 'none';
    loadAuthChallenge();
  } else if (mode === 'login') {
    loadAuthChallenge();
    if (guest) guest.style.display = 'block';
    if (reg) reg.style.display = 'none';
    if (reset) reset.style.display = 'none';
    if (logged) logged.style.display = 'none';
  } else if (mode === 'reset') {
    if (guest) guest.style.display = 'none';
    if (reg) reg.style.display = 'none';
    if (reset) reset.style.display = 'block';
    if (logged) logged.style.display = 'none';
  }
}

function updateAuthUI() {
  let guest = document.getElementById('auth-guest');
  let reg = document.getElementById('auth-register');
  let reset = document.getElementById('auth-reset');
  let logged = document.getElementById('auth-logged');
  let scanLoginTip = document.getElementById('scan-login-tip');
  let tokenInput = document.getElementById('api-token-input');
  if (isLoggedIn()) {
    if (guest) guest.style.display = 'none';
    if (reg) reg.style.display = 'none';
    if (reset) reset.style.display = 'none';
    if (logged) logged.style.display = 'block';
    if (scanLoginTip) scanLoginTip.style.display = 'none';
    let name = getUsername();
    let displayName = document.getElementById('auth-display-name');
    if (displayName) displayName.textContent = name || '用户';
    // 显示真实的 JWT token，不再生成假 token
    if (tokenInput) {
      let real令牌 = getToken();
      tokenInput.value = real令牌 || '令牌 不可用';
    }
  } else {
    if (guest) guest.style.display = 'block';
    if (reg) reg.style.display = 'none';
    if (reset) reset.style.display = 'none';
    if (logged) logged.style.display = 'none';
    if (scanLoginTip) scanLoginTip.style.display = 'block';
    if (tokenInput) tokenInput.value = '登录后显示 令牌';
  }
  if (typeof window.updateScanStartState === 'function') {
    window.updateScanStartState();
  }
  if (typeof window.refreshScanStartStateSoon === 'function') {
    window.refreshScanStartStateSoon();
  }
}

function copyApiToken() {
  if (!isLoggedIn()) { showToast('请先登录', 'error'); return; }
  let el = document.getElementById('api-token-input');
  if (!el || !el.value || el.value.indexOf('登录') !== -1 || el.value === '令牌 不可用') {
    showToast('令牌 不可用，请重新登录', 'error');
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(el.value).then(function() {
      showToast('令牌 已复制', 'success');
    }).catch(function() {
      showToast('复制失败', 'error');
    });
  } else {
    showToast('浏览器不支持自动复制，请手动选择文本复制', 'error');
  }
}

function doResetPassword() {
  if (!isLoggedIn()) { showToast('请先登录后再修改密码'); toggleAuthForm('login'); return; }
  let pw1El = document.getElementById('reset-new-password');
  let pw2El = document.getElementById('reset-new-password2');
  let errEl = document.getElementById('reset-error');
  if (!pw1El || !pw2El) { showToast('密码重置表单加载失败'); return; }
  let pw1 = pw1El.value;
  let pw2 = pw2El.value;
  if (errEl) errEl.textContent = '';
  if (!pw1 || pw1.length < 6) { if (errEl) errEl.textContent = '新密码至少 6 个字符'; return; }
  if (pw1 !== pw2) { if (errEl) errEl.textContent = '两次密码不一致'; return; }
  authFetch('/api/reset-password', {
    method: 'POST',
    body: JSON.stringify({ new_password: pw1 })
  }).then(parseJsonResponse).then(function(data) {
    if (data.success) {
      showToast('密码已修改，请用新密码登录');
      doLogout();
    } else {
      errEl.textContent = extractError(data) || '修改失败';
    }
  }).catch(function(e) {
    if (errEl) errEl.textContent = '修改失败: ' + e.message;
  });
}

function doLogin() {
  let usernameEl = document.getElementById('login-username');
  let passwordEl = document.getElementById('login-password');
  let challengeTokenEl = document.getElementById('auth-challenge-token');
  let challengeAnswerEl = document.getElementById('login-challenge-answer');
  let errEl = document.getElementById('login-error');
  if (!usernameEl || !passwordEl) { showToast('登录表单加载失败'); return; }
  let username = usernameEl.value.trim();
  let password = passwordEl.value.trim();
  if (errEl) errEl.textContent = '';
  if (!username || !password) { if (errEl) errEl.textContent = '请输入用户名和密码'; return; }

  authFetch('/api/login', {
    skipAuthExpiry: true,
    method: 'POST',
    body: JSON.stringify({ username: username, password: password })
  }).then(parseJsonResponse).then(function(data) {
    let token = data.token || (data.data && data.data.token);
    let resolvedUsername = data.username || (data.data && data.data.username) || username;
    if (token) {
      setToken(token);
      setRole(data.role || (data.data && data.data.role) || 'member');
      try { localStorage.setItem('vs_system_role', data.system_role || (data.data && data.data.system_role) || 'user'); } catch(e) {}
      try { localStorage.setItem('vs_username', resolvedUsername); } catch(e) {}
      updateAuthUI();
      updateAlertBadge();
      updateUserCredits();
      if (typeof window.updateScanCreditsHint === 'function') window.updateScanCreditsHint();
      if (typeof window.refreshScanStartStateSoon === 'function') window.refreshScanStartStateSoon();
      showToast('登录成功，欢迎 ' + resolvedUsername);
      navigateTo('scan');
      setTimeout(function() {
        if (typeof window.refreshScanStartStateSoon === 'function') window.refreshScanStartStateSoon();
      }, 0);
    } else {
      if (errEl) errEl.textContent = extractError(data) || '登录失败';
    }
  }).catch(function(e) {
    if (errEl) errEl.textContent = '登录失败: ' + e.message;
  });
}

function doRegister() {
  let usernameEl = document.getElementById('reg-username');
  let emailEl = document.getElementById('reg-email');
  let phoneEl = document.getElementById('reg-phone');
  let passwordEl = document.getElementById('reg-password');
  let password2El = document.getElementById('reg-password2');
  let errEl = document.getElementById('register-error');
  if (!usernameEl || !passwordEl || !password2El) { showToast('注册表单加载失败'); return; }
  let username = usernameEl.value.trim();
  let email = emailEl ? emailEl.value.trim() : '';
  let phone = phoneEl ? phoneEl.value.trim() : '';
  let password = passwordEl.value.trim();
  let password2 = password2El.value.trim();
  let challengeTokenEl = document.getElementById('auth-challenge-token-reg') || document.getElementById('auth-challenge-token');
  let challengeAnswerEl = document.getElementById('reg-challenge-answer');
  if (errEl) errEl.textContent = '';
  if (!username || !password) { if (errEl) errEl.textContent = '请输入用户名和密码'; return; }
  if (password !== password2) { if (errEl) errEl.textContent = '两次密码不一致'; return; }
  if (password.length < 6) { if (errEl) errEl.textContent = '密码至少 6 个字符'; return; }

  let payload = { username: username, password: password, challenge_token: challengeTokenEl ? challengeTokenEl.value : '', challenge_answer: challengeAnswerEl ? challengeAnswerEl.value.trim() : '' };
  if (email) { payload.email = email; }
  if (phone) { payload.phone = phone; }

  authFetch('/api/register', {
    skipAuthExpiry: true,
    method: 'POST',
    body: JSON.stringify(payload)
  }).then(parseJsonResponse).then(function(data) {
    let token = data.token || (data.data && data.data.token);
    let resolvedUsername = data.username || (data.data && data.data.username) || username;
    if (token) {
      setToken(token);
      setRole(data.role || (data.data && data.data.role) || 'member');
      try { localStorage.setItem('vs_system_role', data.system_role || (data.data && data.data.system_role) || 'user'); } catch(e) {}
      try { localStorage.setItem('vs_username', resolvedUsername); } catch(e) {}
      updateAuthUI();
      updateAlertBadge();
      updateUserCredits();
      if (typeof window.updateScanCreditsHint === 'function') window.updateScanCreditsHint();
      if (typeof window.refreshScanStartStateSoon === 'function') window.refreshScanStartStateSoon();
      showToast('注册成功，欢迎 ' + resolvedUsername);
      navigateTo('scan');
      setTimeout(function() {
        if (typeof window.refreshScanStartStateSoon === 'function') window.refreshScanStartStateSoon();
      }, 0);
    } else {
      if (errEl) errEl.textContent = extractError(data) || '注册失败';
    }
  }).catch(function(e) {
    if (errEl) errEl.textContent = '注册失败: ' + friendlyError(e);
  });
}

function doLogout() {
  removeToken();
  try { localStorage.removeItem('vs_username'); localStorage.removeItem('vs_role'); localStorage.removeItem('vs_system_role'); } catch(e) {}
  updateAuthUI();
  let badge = document.getElementById('nav-alert-badge');
  if (badge) badge.style.display = 'none';
  showToast('已退出登录');
  navigateTo('home');
}

// ========== Monitor Targets ==========





// ========== 报告 Download (PDF + HTML) ==========

// 兼容旧函数名

// 报告下载下拉菜单

// Navigation
function navigateTo(page) {
  try {
  // scan 没有独立页面，滚动到首页扫描区域
  if (page === 'scan') {
    let home = document.getElementById('page-home');
    if (home) home.classList.add('active');
    document.querySelectorAll('.page').forEach(function(p) { if (p.id !== 'page-home') p.classList.remove('active'); });
    let navItem = document.querySelector('.nav-item[data-page="scan"]');
    if (navItem) navItem.classList.add('active');
    document.querySelectorAll('.nav-item').forEach(function(n) { if (n.getAttribute('data-page') !== 'scan') n.classList.remove('active'); });
    let scanSection = document.querySelector('.scan-section');
    if (scanSection) scanSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (typeof window.loadDashboard === 'function') window.loadDashboard();
    return;
  }
  let target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  document.querySelectorAll('.page').forEach(function(p) { if (p.id !== 'page-' + page) p.classList.remove('active'); });
  // 11-S fix: result 页面没有对应导航项，高亮"扫描"按钮
  let navPage = (page === 'result') ? 'scan' : page;
  let navItem = document.querySelector('.nav-item[data-page="' + navPage + '"]');
  if (navItem) navItem.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(function(n) { if (n.getAttribute('data-page') !== navPage) n.classList.remove('active'); });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'tickets') { initTicketsPage(); loadTickets(); }
  if (page === 'assets') loadAssets();
  if (page === 'evolution') loadEvolution();
  if (page === 'billing') loadBillingPage();
  if (page === 'wb') initWb();
  if (page === 'surface') initSurface();
  if (page === 'lab') initLab();
  // 首页统计此前只在点「扫描」时刷新，切回首页永远是初始的 “-”
  if (page === 'home' && typeof window.loadDashboard === 'function') window.loadDashboard();
  // 统计与额度是活的（扫描/修复/购买后会变），每次进「我的」都重新拉一遍
  if (page === 'profile') {
    if (typeof window.updateProfileStats === 'function') window.updateProfileStats();
    if (typeof updateUserCredits === 'function') updateUserCredits();
  }
  if (page === 'audit' && typeof window.fillAuditTargetFromScan === 'function') window.fillAuditTargetFromScan();
  } catch (e) {
    console.error('navigateTo error:', e);
  }
}

// Toast 队列（最多堆叠 3 条，每条显示 2.5 秒，新消息从底部滑入）
let _toastQueue = [];
let _toastActive = 0;
let _TOAST_MAX = 3;
let _TOAST_DURATION = 2500;

function showToast(msg, type) {
  _toastQueue.push({ msg: msg, type: type });
  _processToastQueue();
}

function _processToastQueue() {
  if (_toastActive >= _TOAST_MAX || _toastQueue.length === 0) return;
  let item = _toastQueue.shift();
  _toastActive++;

  let container = document.getElementById('toast-container');
  if (!container) { _toastActive--; return; }
  let t = document.createElement('div');
  t.className = 'toast';

  let icon = 'ℹ️';
  if (item.type === 'error') icon = '[错误]';
  else if (item.type === 'success') icon = '[成功]';
  else if (item.type === 'warn') icon = '[警告]';
  let iconSpan = document.createElement('span');
  iconSpan.textContent = icon + ' ';
  iconSpan.style.marginRight = '6px';
  t.appendChild(iconSpan);
  t.appendChild(document.createTextNode(item.msg));

  if (item.type === 'error') t.classList.add('error');
  else if (item.type === 'success') t.classList.add('success');

  container.appendChild(t);

  // 触发重排后添加 show 类，实现滑入动画
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      t.classList.add('show');
    });
  });

  setTimeout(function() {
    t.classList.add('hiding');
    t.classList.remove('show');
    setTimeout(function() {
      if (t.parentNode) t.parentNode.removeChild(t);
      _toastActive--;
      _processToastQueue();
    }, 300);
  }, _TOAST_DURATION);
}

// ========== 11-S+ finding 误报反馈 ==========
function submitFindingFeedback(btn, findingName, scanId, isFalsePositive) {
  if (!findingName) { showToast('finding 名称缺失', 'error'); return; }
  if (!isLoggedIn()) {
    showToast('请先登录后再标记误报', 'error');
    return;
  }
  // 防止重复点击
  if (btn.disabled) return;
  btn.disabled = true;
  let originalText = btn.innerHTML;
  btn.innerHTML = '提交中...';

  let fetchFn = (typeof authFetch === 'function') ? authFetch : fetch;
  let url = '/api/finding/feedback';
  let body = JSON.stringify({
    scan_id: scanId || 0,
    finding_name: findingName,
    is_false_positive: !!isFalsePositive,
    is_confirmed: !isFalsePositive,
  });
  let promise = fetchFn(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body,
  });
  Promise.resolve(promise)
    .then(function(r) { return r.json().then(function(d) { return { ok: r.ok, d: d }; }); })
    .then(function(res) {
      if (res.ok && res.d && res.d.success) {
        // 找到该 finding 详情面板，更新 UI
        let card = btn.closest('.finding-detail');
        if (card) {
          if (isFalsePositive) {
            card.classList.add('fp-marked');
            card.classList.remove('confirmed');
            // 在标题区追加"已被标记为误报"
            let header = card.querySelector('.finding-detail-header');
            if (header && !header.querySelector('.fp-badge')) {
              let badge = document.createElement('span');
              badge.className = 'fp-badge';
              badge.textContent = '已被标记为误报';
              header.appendChild(badge);
            }
            // 在反馈行追加说明
            let row = card.querySelector('.finding-feedback-row');
            if (row && !row.querySelector('.fp-reason-text')) {
              let note = document.createElement('span');
              note.className = 'fp-reason-text';
              note.textContent = '已标记为误报，将用于优化未来检测';
              row.appendChild(note);
            }
          } else {
            card.classList.add('confirmed');
            card.classList.remove('fp-marked');
            let header2 = card.querySelector('.finding-detail-header');
            if (header2 && !header2.querySelector('.confirmed-badge')) {
              let badge2 = document.createElement('span');
              badge2.className = 'confirmed-badge';
              badge2.textContent = '已确认';
              header2.appendChild(badge2);
            }
            let row2 = card.querySelector('.finding-feedback-row');
            if (row2 && !row2.querySelector('.fp-reason-text')) {
              let note2 = document.createElement('span');
              note2.className = 'fp-reason-text';
              note2.style.color = '#73c990';
              note2.textContent = '已确认为真实漏洞，感谢您的反馈';
              row2.appendChild(note2);
            }
          }
        }
        // 禁用两个按钮
        let btns = (card || document).querySelectorAll('.finding-feedback-row .finding-feedback-btn');
        btns.forEach(function(b) { b.disabled = true; b.textContent = b.classList.contains('btn-confirm') ? '准确' : '误报'; });
        showToast(isFalsePositive ? '已记录为误报，感谢反馈！' : '已确认为真实漏洞，感谢反馈！', 'success');
      } else {
        btn.disabled = false;
        btn.innerHTML = originalText;
        showToast('提交失败: ' + ((res.d && (res.d.error || res.d.detail)) || '未知错误'), 'error');
      }
    })
    .catch(function(e) {
      btn.disabled = false;
      btn.innerHTML = originalText;
      showToast('提交失败: ' + e.message, 'error');
    });
}

function loadFindingFeedbackForScan(scanId) {
  if (!scanId) return;
  if (!isLoggedIn()) return;
  let fetchFn = (typeof authFetch === 'function') ? authFetch : fetch;
  Promise.resolve(fetchFn('/api/finding/feedback?scan_id=' + encodeURIComponent(scanId), { method: 'GET' }))
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (d && d.success && d.feedbacks && d.feedbacks.length) {
        d.feedbacks.forEach(function(fb) {
          let card = document.querySelector('.finding-detail[data-finding-name="' + cssEscape(fb.finding_name) + '"]');
          if (!card) return;
          if (fb.is_false_positive) {
            card.classList.add('fp-marked');
          } else if (fb.is_confirmed) {
            card.classList.add('confirmed');
          }
        });
      }
    })
    .catch(function() {});
}

function cssEscape(s) {
  if (window.CSS && window.CSS.escape) return window.CSS.escape(s);
  return String(s).replace(/[^a-zA-Z0-9_-]/g, function(c) { return '\\' + c; });
}

// ========== Assets ==========
let allAssets = [];

function loadAssets() {
  if (!isLoggedIn()) {
    safeSetHtml('asset-list', '');
    safeSetDisplay('asset-empty', 'block');
    let empty = document.getElementById('asset-empty');
    if (empty) empty.innerHTML = '<div class="ticket-empty-icon"></div><p>请先登录查看资产</p><p class="ticket-empty-hint">登录后管理您的域名资产</p>';
    return;
  }
  authFetch('/api/assets').then(function(r) { return r.json(); }).then(function(data) {
    if (data && data.assets) {
      allAssets = data.assets;
      renderAssets(allAssets);
    } else {
      allAssets = [];
      renderAssets(allAssets);
    }
  }).catch(function(e) {
    showToast('加载资产失败: ' + e.message, 'error');
    allAssets = [];
    renderAssets(allAssets);
  });
}

function renderAssets(assets) {
  let list = document.getElementById('asset-list');
  let empty = document.getElementById('asset-empty');
  if (!list) return;
  if (!assets || assets.length === 0) {
    list.innerHTML = '';
    if (empty) {
      empty.style.display = 'block';
      empty.innerHTML = '<div class="ticket-empty-icon"></div><p>暂无资产</p><p class="ticket-empty-hint">添加您的第一个域名资产，开始安全扫描</p>';
    }
    return;
  }
  if (empty) empty.style.display = 'none';

  let html = '<div class="asset-table-wrap"><table class="asset-table">';
  html += '<thead><tr><th>域名</th><th>负责人</th><th>验证状态</th><th>评分</th><th>操作</th></tr></thead><tbody>';
  assets.forEach(function(a) {
    let verified = a.verified || false;
    let badgeClass = verified ? 'verified' : 'pending';
    let badgeText = verified ? '已验证' : '待人工复核';
    let score = a.score;
    let scoreClass = 'high';
    if (score === null || score === undefined) {
      score = '-';
      scoreClass = '';
    } else if (score < 50) {
      scoreClass = 'low';
    } else if (score < 75) {
      scoreClass = 'medium';
    }
    html += '<tr>';
    html += '<td data-label="域名"><div class="asset-domain">' + escapeHtml(a.domain || '') + '</div><div class="asset-meta">' + escapeHtml(a.description || '') + '</div></td>';
    html += '<td data-label="负责人">' + escapeHtml(a.owner || '-') + '</td>';
    html += '<td data-label="验证状态"><span class="asset-badge ' + badgeClass + '">' + badgeText + '</span></td>';
    html += '<td data-label="评分"><div class="asset-score ' + scoreClass + '">' + score + '</div></td>';
    html += '<td data-label="操作"><div class="asset-actions">';
    html += '<button class="asset-btn primary" onclick="scanAsset(' + a.id + ', \'' + escapeAttr(a.domain || '') + '\')">扫描</button>';
    html += '<button class="asset-btn secondary" onclick="editAsset(' + a.id + ')">编辑</button>';
    html += '<button class="asset-btn danger" onclick="deleteAsset(' + a.id + ')">删除</button>';
    html += '</div></td>';
    html += '</tr>';
  });
  html += '</tbody></table></div>';
  list.innerHTML = html;
}

function loadEvolution() {
  if (!isLoggedIn()) {
    let c = document.getElementById('evolution-content');
    if (c) c.innerHTML = '<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>请先登录</p><p class="ticket-empty-hint">登录后使用智能学习、主动监控、团队协作与安全顾问</p></div>';
    return;
  }
  let c = document.getElementById('evolution-content');
  if (c) c.innerHTML = '<div class="loading">正在读取进化中心数据...</div>';
  authFetch('/api/evolution/dashboard').then(function(r) { return r.json(); }).then(function(data) {
    if (data && data.success) {
      renderEvolution(data);
    } else {
      if (c) c.innerHTML = '<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>暂未登录或无数据</p></div>';
    }
  }).catch(function(e) {
    if (c) c.innerHTML = '<div class="ticket-empty"><div class="ticket-empty-icon"></div><p>加载失败: ' + escapeHtml(e.message) + '</p></div>';
  });
}

function renderEvolution(d) {
  let c = document.getElementById('evolution-content');
  if (!c) return;
  let score = Math.round(d.evolution_score || 0);
  let learning = d.learning || {};
  let monitoring = d.monitoring || {};
  let team = d.team || {};
  let trend = learning.trend || [];
  let persistent = learning.persistent_issues || [];
  let recs = learning.recommendations || [];
  let predicted = learning.predicted_next_score;

  let scoreColor = score >= 80 ? '#73c990' : (score >= 50 ? '#f0a732' : '#c75450');
  let html = '';

  // 顶部进化分数
  html += '<div class="evo-score-card">';
  html += '  <div class="evo-score-label">进化指数</div>';
  html += '  <div class="evo-score-value" style="color:' + scoreColor + '">' + score + '</div>';
  html += '  <div class="evo-score-bar"><div class="evo-score-fill" style="width:' + score + '%;background:' + scoreColor + '"></div></div>';
  html += '  <div class="evo-score-hint">基于历史扫描、监控告警与团队协作综合计算</div>';
  html += '</div>';

  // 4 个模块卡片
  html += '<div class="evo-grid">';
  html += evoCard('智能学习', '', '#4b6eaf', [
    { k: '总扫描次数', v: learning.total_scans || 0 },
    { k: '平均分', v: learning.avg_score || '-' },
    { k: '最高分', v: learning.best_score || '-' },
    { k: '预测下次', v: predicted || '-' }
  ], () => showEvolutionDetail('learning'));
  html += evoCard('主动监控', '', '#c75450', [
    { k: '监控项', v: monitoring.monitors_count || 0 },
    { k: '未读告警', v: monitoring.unread_alerts || 0 },
    { k: '状态', v: monitoring.monitors_count ? '运行中' : '未启用' }
  ], () => showEvolutionDetail('monitoring'));
  html += evoCard('安全顾问', '', '#4b6eaf', [
    { k: '会话记忆', v: '已启用' },
    { k: '建议数', v: recs.length },
    { k: '响应', v: '实时' }
  ], () => showEvolutionDetail('ai'));
  html += evoCard('团队协作', '', '#73c990', [
    { k: '加入团队', v: team.teams_count || 0 },
    { k: '评论', v: '可发起' },
    { k: '状态', v: team.teams_count ? '已加入' : '未加入' }
  ], () => showEvolutionDetail('team'));
  html += '</div>';

  // 趋势 + 持续问题 + 建议
  html += '<div class="evo-row">';
  html += '  <div class="evo-panel">';
  html += '    <div class="evo-panel-title">评分趋势</div>';
  if (trend.length === 0) {
    html += '    <div class="evo-empty">暂无历史评分，先做一次扫描</div>';
  } else {
    html += '    <div class="evo-trend">';
    trend.forEach(function(t) {
      html += '<div class="evo-trend-item"><div class="evo-trend-score">' + t.score + '</div><div class="evo-trend-date">' + escapeHtml(t.date || '') + '</div></div>';
    });
    html += '    </div>';
  }
  html += '  </div>';

  html += '  <div class="evo-panel">';
  html += '    <div class="evo-panel-title">持续问题</div>';
  if (persistent.length === 0) {
    html += '    <div class="evo-empty">暂无持续性问题</div>';
  } else {
    html += '    <ul class="evo-list">';
    persistent.forEach(function(p) {
      if (typeof p === 'string') {
        html += '<li>' + escapeHtml(p) + '</li>';
      } else if (p && typeof p === 'object') {
        let label = p.name || p.title || p.issue || JSON.stringify(p);
        let times = p.times ? ' <span class="evo-empty">×' + p.times + '</span>' : '';
        let sev = p.severity ? ' <span class="evo-alert-time">[' + escapeHtml(p.severity) + ']</span>' : '';
        html += '<li>' + escapeHtml(label) + times + sev + '</li>';
      } else {
        html += '<li>' + escapeHtml(String(p)) + '</li>';
      }
    });
    html += '    </ul>';
  }
  html += '  </div>';
  html += '</div>';

  html += '<div class="evo-panel">';
  html += '  <div class="evo-panel-title">个性化建议</div>';
  if (recs.length === 0) {
    html += '  <div class="evo-empty">完成更多扫描后，系统会给出更精准的建议</div>';
  } else {
    html += '  <ul class="evo-recs">';
    recs.forEach(function(r) { html += '<li>' + escapeHtml(r) + '</li>'; });
    html += '  </ul>';
  }
  html += '</div>';

  // 监控告警列表
  if (monitoring.alerts && monitoring.alerts.length > 0) {
    html += '<div class="evo-panel">';
    html += '  <div class="evo-panel-title">最新告警</div>';
    html += '  <ul class="evo-alerts">';
    monitoring.alerts.slice(0, 5).forEach(function(a) {
      html += '<li><span class="evo-alert-time">' + escapeHtml(a.created_at || '') + '</span> - ' + escapeHtml(a.message || '') + '</li>';
    });
    html += '  </ul>';
    html += '</div>';
  }

  c.innerHTML = html;
}

function evoCard(title, icon, color, items, onClick) {
  let html = '<div class="evo-card" style="border-top:2px solid ' + color + '" onclick="(' + onClick.toString() + ')()">';
  html += '  <div class="evo-card-head"><span class="evo-card-icon" style="background:#313335;color:' + color + '">' + icon + '</span><span class="evo-card-title">' + title + '</span></div>';
  html += '  <div class="evo-card-items">';
  items.forEach(function(it) {
    html += '<div class="evo-card-item"><div class="evo-card-k">' + escapeHtml(it.k) + '</div><div class="evo-card-v">' + escapeHtml(String(it.v)) + '</div></div>';
  });
  html += '  </div>';
  html += '</div>';
  return html;
}

function showEvolutionDetail(name) {
  let html = '';
  if (name === 'monitoring') {
    html = '<div class="evo-detail">';
    html += '  <div class="evo-detail-title">添加监控</div>';
    html += '  <div class="evo-detail-form">';
    html += '    <input id="mon-url" class="evo-input" placeholder="https://示例.com" />';
    html += '    <input id="mon-freq" class="evo-input" type="number" min="60" value="3600" placeholder="检查频率（秒）" />';
    html += '    <button class="evo-btn" onclick="createMonitor()">创建监控</button>';
    html += '  </div>';
    html += '  <div id="evo-mon-list"></div>';
    html += '</div>';
    showToast('提示:在弹窗中可创建监控', 'info');
  } else if (name === 'ai') {
    html = '<div class="ai-chat-wrap">';
    // 顶部状态条：显示是否真 LLM
    html += '  <div class="ai-status-bar" id="ai-status-bar"><span class="ai-status-dot pending"></span><span class="ai-status-text">检测中...</span></div>';
    // 快捷问题
    html += '  <div class="ai-quick">';
    html += '    <button class="ai-quick-btn" onclick="aiSend(\'我的网站最近有什么风险?\')">我的风险</button>';
    html += '    <button class="ai-quick-btn" onclick="aiSend(\'怎么修 HSTS 缺失?\')">修 HSTS</button>';
    html += '    <button class="ai-quick-btn" onclick="aiSend(\'我应该先修哪个问题?\')">优先级</button>';
    html += '    <button class="ai-quick-btn" onclick="aiSend(\'解释一下 CSP 是什么\')">CSP 解释</button>';
    html += '  </div>';
    // 消息列表
    html += '  <div id="evo-ai-msgs" class="ai-msgs">';
    html += '    <div class="ai-msg bot">';
    html += '      <div class="ai-msg-avatar">顾问</div>';
    html += '      <div class="ai-msg-body">';
    html += '        <div class="ai-msg-name">安全顾问</div>';
    html += '        <div class="ai-msg-content">你好！我是Vuln Sentinel的安全顾问。<br><br>我可以帮你：<br>• 分析扫描报告与漏洞优先级<br>• 给出可执行的安全修复步骤<br>• 解释安全概念与配置示例<br>• 基于你的历史给出个性化建议<br><br>试试上方的快捷问题，或直接输入想了解的安全问题。</div>';
    html += '      </div>';
    html += '    </div>';
    html += '  </div>';
    // 输入区
    html += '  <div class="ai-input-bar">';
    html += '    <textarea id="evo-ai-q" class="ai-input" rows="1" placeholder="想问什么…（Shift+Enter 换行）"></textarea>';
    html += '    <button class="ai-send-btn" id="ai-send-btn" onclick="aiAsk()">发送</button>';
    html += '  </div>';
    html += '</div>';
    // 加载状态 + 绑定 Enter 发送
    setTimeout(function(){
      loadAiStatus();
      let ta = document.getElementById('evo-ai-q');
      if (ta) {
        ta.addEventListener('keydown', function(e) {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            aiAsk();
          }
        });
        // 自动撑高
        ta.addEventListener('input', function() {
          this.style.height = 'auto';
          this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });
      }
    }, 100);
  } else if (name === 'team') {
    html = '<div class="evo-detail">';
    html += '  <div class="evo-detail-title">团队协作</div>';
    html += '  <div class="evo-detail-form">';
    html += '    <input id="team-name" class="evo-input" placeholder="团队名称" />';
    html += '    <button class="evo-btn" onclick="createTeam()">创建团队</button>';
    html += '  </div>';
    html += '  <div id="evo-team-list"></div>';
    html += '</div>';
  } else if (name === 'learning') {
    html = '<div class="evo-detail">';
    html += '  <div class="evo-detail-title">智能学习洞察</div>';
    html += '  <div class="evo-empty">系统会基于您的历史扫描自动归纳模式、预测风险与生成建议</div>';
    html += '</div>';
  }
  let c = document.getElementById('evolution-content');
  let detail = document.createElement('div');
  detail.className = 'evo-modal-bg';
  detail.innerHTML = '<div class="evo-modal"><div class="evo-modal-close" onclick="this.parentNode.parentNode.remove()">&times;</div>' + html + '</div>';
  c.appendChild(detail);
}

function createMonitor() {
  let url = document.getElementById('mon-url').value.trim();
  let freq = parseInt(document.getElementById('mon-freq').value) || 3600;
  if (!url) { showToast('请输入 URL', 'error'); return; }
  authFetch('/api/monitors', { method: 'POST', body: JSON.stringify({ url: url, frequency: freq }) })
    .then(function(r) { return r.json(); }).then(function(data) {
      if (data.id || data.monitor_id) { showToast('监控已创建', 'success'); loadEvolution(); }
      else { showToast('创建失败', 'error'); }
    }).catch(function(e) { showToast('创建失败: ' + e.message, 'error'); });
}

function aiAsk() {
  let input = document.getElementById('evo-ai-q');
  if (!input) return;
  let q = input.value.trim();
  if (!q) return;
  aiSend(q);
}

let _aiSending = false;
function aiSend(q) {
  if (_aiSending) return;
  let input = document.getElementById('evo-ai-q');
  let msgs = document.getElementById('evo-ai-msgs');
  let sendBtn = document.getElementById('ai-send-btn');
  if (!msgs) return;
  _aiSending = true;

  // 用户消息
  msgs.innerHTML +=
    '<div class="ai-msg user">' +
    '  <div class="ai-msg-avatar user">我</div>' +
    '  <div class="ai-msg-body">' +
    '    <div class="ai-msg-content">' + escapeHtml(q) + '</div>' +
    '  </div>' +
    '</div>';
  if (input) input.value = '';
  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '思考中…'; }

  // "正在输入" 提示
  let typingId = 'typing-' + Date.now();
  msgs.innerHTML +=
    '<div class="ai-msg bot" id="' + typingId + '">' +
    '  <div class="ai-msg-avatar">顾问</div>' +
    '  <div class="ai-msg-body"><div class="ai-msg-content"><span class="ai-typing">...</span></div></div>' +
    '</div>';
  msgs.scrollTop = msgs.scrollHeight;

  authFetch('/api/ai/chat', { method: 'POST', body: JSON.stringify({ message: q }) })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      let typing = document.getElementById(typingId);
      if (typing) typing.remove();
      let ans = (data && data.response) || (data && data.reply) || (data && data.message) || JSON.stringify(data);
      let providerBadge = '';
      if (data && data.llm_used) {
        let prov = (data.llm_provider || 'LLM').toUpperCase();
        providerBadge = '<span class="ai-tag real">真 ' + escapeHtml(prov) + '</span>';
      } else {
        providerBadge = '<span class="ai-tag local">本地规则</span>';
      }
      msgs.innerHTML +=
        '<div class="ai-msg bot">' +
        '  <div class="ai-msg-avatar">顾问</div>' +
        '  <div class="ai-msg-body">' +
        '    <div class="ai-msg-name">安全顾问 ' + providerBadge + '</div>' +
        '    <div class="ai-msg-content">' + renderAiMarkdown(ans) + '</div>' +
        '  </div>' +
        '</div>';
      msgs.scrollTop = msgs.scrollHeight;
    })
    .catch(function(e) {
      let typing = document.getElementById(typingId);
      if (typing) typing.remove();
      msgs.innerHTML +=
        '<div class="ai-msg bot">' +
        '  <div class="ai-msg-avatar">顾问</div>' +
        '  <div class="ai-msg-body"><div class="ai-msg-content">请求失败: ' + escapeHtml(e.message) + '</div></div>' +
        '</div>';
    })
    .finally(function() {
      _aiSending = false;
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = '发送'; }
    });
}

function loadAiStatus() {
  let bar = document.getElementById('ai-status-bar');
  if (!bar) return;
  fetch('/api/ai/status').then(function(r) { return r.json(); }).then(function(d) {
    if (!d || !d.success) return;
    if (d.llm_enabled && d.api_key_configured) {
      bar.innerHTML = '<span class="ai-status-dot ok"></span><span class="ai-status-text">已连接真实 LLM · ' +
        escapeHtml(d.provider) + ' / ' + escapeHtml(d.model) + '</span>';
    } else {
      bar.innerHTML = '<span class="ai-status-dot local"></span><span class="ai-status-text">本地规则模式（未配置 LLM Key）</span>';
    }
  }).catch(function() {
    bar.innerHTML = '<span class="ai-status-dot err"></span><span class="ai-status-text">无法获取安全顾问状态</span>';
  });
}

// 极简 Markdown 渲染：换行/代码块/行内代码/加粗
function renderAiMarkdown(s) {
  if (!s) return '';
  let parts = String(s).split(/```/);
  let out = [];
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      // 代码块
      out.push('<pre class="ai-code"><code>' + escapeHtml(parts[i]) + '</code></pre>');
    } else {
      let t = escapeHtml(parts[i]);
      // 行内代码 `xx`
      t = t.replace(/`([^`\n]+)`/g, '<code class="ai-code-inline">$1</code>');
      // 加粗 **xx**
      t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // 按空行分段，段内把单换行合并为空格（解决短句竖排问题）
      let paras = t.split(/\n\n+/);
      paras.forEach(function(para) {
        let line = para.replace(/\n/g, ' ').trim();
        if (line) out.push('<p>' + line + '</p>');
      });
    }
  }
  return out.join('');
}

function createTeam() {
  let name = document.getElementById('team-name').value.trim();
  if (!name) { showToast('请输入团队名', 'error'); return; }
  authFetch('/api/teams', { method: 'POST', body: JSON.stringify({ name: name }) })
    .then(function(r) { return r.json(); }).then(function(data) {
      if (data.id || data.team_id) { showToast('团队已创建', 'success'); loadEvolution(); }
      else { showToast('创建失败: ' + JSON.stringify(data), 'error'); }
    }).catch(function(e) { showToast('创建失败: ' + e.message, 'error'); });
}

function editAsset(assetId) {
  let asset = allAssets.find(function(a) { return a.id === assetId; });
  if (!asset) return;
  let newDomain = prompt('修改域名:', asset.domain || '');
  if (newDomain === null) return;
  let newOwner = prompt('修改负责人:', asset.owner || '');
  if (newOwner === null) return;
  let newDesc = prompt('修改描述:', asset.description || '');
  if (newDesc === null) return;
  authFetch('/api/assets/' + assetId, {
    method: 'PATCH',
    body: JSON.stringify({ domain: newDomain.trim(), owner: newOwner.trim(), description: newDesc.trim() })
  }).then(function(r) { return r.json(); }).then(function(data) {
    if (data.id || data.success) {
      showToast('资产更新成功', 'success');
      loadAssets();
    } else {
      showToast(extractError(data) || '更新失败', 'error');
    }
  }).catch(function(e) {
    showToast('更新失败: ' + e.message, 'error');
  });
}

function deleteAsset(assetId) {
  if (!confirm('确定要删除此资产吗？')) return;
  authFetch('/api/assets/' + assetId, { method: 'DELETE' }).then(function(r) {
    if (r.ok || r.status === 204) {
      showToast('资产已删除', 'success');
      loadAssets();
    } else {
      return r.json().then(function(data) { throw new Error(extractError(data) || '删除失败'); });
    }
  }).catch(function(e) {
    showToast('删除失败: ' + e.message, 'error');
  });
}

function scanAsset(assetId, domain) {
  if (!domain) return;
  let url = domain;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  document.getElementById('scan-url').value = url;
  navigateTo('scan');
  if (typeof window.startScanDirect === 'function') window.startScanDirect();
}

// 概览

// 11-S: 安全趋势面板

function toggleAIChat() {
  let chat = document.getElementById('ai-chat');
  if (!chat) return;
  let badge = document.getElementById('ai-fab-badge');
  if (chat.classList.contains('show')) {
    chat.classList.remove('show');
    chat.style.display = '';
  } else {
    chat.classList.add('show');
    chat.style.display = '';
    resetAIBadge();
    setTimeout(function() {
      let inp = document.getElementById('ai-input');
      if (inp) inp.focus();
    }, 300);
  }
}

function appendAIMsg(text, who) {
  let body = document.getElementById('ai-chat-body');
  if (!body) return null;
  let div = document.createElement('div');
  div.className = 'ai-msg ' + (who || 'bot');
  
  // 增强版 Markdown 渲染
  let html = renderAIMarkdown(text || '');
  div.innerHTML = html;
  
  // 绑定代码块复制按钮
  let pres = div.querySelectorAll('pre');
  for (let i = 0; i < pres.length; i++) {
    (function(pre) {
      let wrap = document.createElement('div');
      wrap.className = 'ai-code-block';
      let btn = document.createElement('button');
      btn.className = 'ai-code-copy';
      btn.textContent = '复制';
      btn.onclick = function() {
        let code = pre.textContent;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(code).then(function() {
            btn.textContent = '已复制';
            setTimeout(function() { btn.textContent = '复制'; }, 1500);
          });
        } else {
          let ta = document.createElement('textarea');
          ta.value = code;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          btn.textContent = '已复制';
          setTimeout(function() { btn.textContent = '复制'; }, 1500);
        }
      };
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(btn);
      wrap.appendChild(pre);
    })(pres[i]);
  }
  
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
  // bot 消息且聊天窗口未打开时，更新徽章未读数
  if (who === 'bot') {
    let chat = document.getElementById('ai-chat');
    if (!chat.classList.contains('show')) {
      incrementAIBadge();
    }
  }
  return div;
}

// AI 消息 Markdown 渲染器
function renderAIMarkdown(text) {
  if (!text) return '';
  // 1. HTML 转义
  let t = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  
  // 2. 代码块 ```...```
  let codeBlocks = [];
  t = t.replace(/```([\s\S]*?)```/g, function(m, code) {
    // 去掉第一行的语言标记（如果有）
    let lines = code.replace(/^\n+|\n+$/g, '').split('\n');
    let lang = '';
    if (lines.length > 0 && /^(nginx|apache|javascript|python|bash|sql|html|css|json|java|php|ruby|go|rust)$/i.test(lines[0].trim())) {
      lang = lines[0].trim();
      lines = lines.slice(1);
    }
    let cleanCode = lines.join('\n');
    let idx = codeBlocks.length;
    codeBlocks.push({ code: cleanCode, lang: lang });
    return '__CODE_BLOCK_' + idx + '__';
  });
  
  // 3. 行内代码 `code`
  t = t.replace(/`([^`\n]+)`/g, '<code class="ai-inline-code">$1</code>');
  
  // 4. 加粗 **text**
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  
  // 5. 分隔线 ---
  t = t.replace(/^---\s*$/gm, '<hr class="ai-divider">');
  
  // 6. 无序列表（- 或 * 开头）
  t = t.replace(/(^|\n)((?:\s*[-*]\s+[^\n]+\n?)+)/g, function(m, prefix, listBlock) {
    let items = listBlock.trim().split('\n').filter(function(l) { return l.trim(); });
    let lis = items.map(function(item) {
      return '<li>' + item.replace(/^\s*[-*]\s+/, '') + '</li>';
    }).join('');
    return prefix + '<ul class="ai-list">' + lis + '</ul>';
  });
  
  // 7. 有序列表（数字开头）
  t = t.replace(/(^|\n)((?:\s*\d+\.\s+[^\n]+\n?)+)/g, function(m, prefix, listBlock) {
    let items = listBlock.trim().split('\n').filter(function(l) { return l.trim(); });
    let lis = items.map(function(item) {
      return '<li>' + item.replace(/^\s*\d+\.\s+/, '') + '</li>';
    }).join('');
    return prefix + '<ol class="ai-list ol">' + lis + '</ol>';
  });
  
  // 8. 还原代码块
  t = t.replace(/__CODE_BLOCK_(\d+)__/g, function(m, idx) {
    let block = codeBlocks[parseInt(idx)];
    let langTag = block.lang ? '<span class="ai-code-lang">' + block.lang + '</span>' : '';
    return '<div class="ai-code-wrap">' + langTag + '<pre><code>' + block.code + '</code></pre></div>';
  });
  
  // 9. 换行
  t = t.replace(/\n/g, '<br>');
  
  return t;
}

let _aiUnreadCount = 0;
function incrementAIBadge() {
  _aiUnreadCount++;
  let badge = document.getElementById('ai-fab-badge');
  if (badge) {
    badge.textContent = _aiUnreadCount > 99 ? '99+' : String(_aiUnreadCount);
    badge.style.display = '';
  }
}
function resetAIBadge() {
  _aiUnreadCount = 0;
  let badge = document.getElementById('ai-fab-badge');
  if (badge) {
    badge.style.display = 'none';
    badge.textContent = '0';
  }
}

function appendAITyping() {
  let body = document.getElementById('ai-chat-body');
  if (!body) return null;
  let div = document.createElement('div');
  div.className = 'ai-msg bot ai-typing-wrap';
  div.innerHTML = '<span class="ai-typing"><span></span><span></span><span></span></span>';
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
  return div;
}

let _aiChatSending = false;
async function sendAIMessage() {
  if (_aiChatSending) return;
  let inp = document.getElementById('ai-input');
  let msg = (inp.value || '').trim();
  if (!msg) return;
  _aiChatSending = true;
  appendAIMsg(msg, 'user');
  inp.value = '';
  if (!isLoggedIn()) {
    appendAIMsg('请先登录后再使用安全顾问。登录后我还能根据你的扫描历史给出个性化建议。', 'bot');
    _aiChatSending = false;
    return;
  }
  let typing = appendAITyping();
  try {
    let aiCfg = getAIConfig();
    let body = { message: msg };
    if (aiCfg.api_key) {
      body.api_key = aiCfg.api_key;
      body.provider = aiCfg.provider;
      body.model = aiCfg.model;
      body.use_llm = aiCfg.use_llm !== false;
    }
    let r = await authFetch('/api/ai-advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    let data = await r.json();
    if (typing && typing.parentNode) typing.remove();
    if (r.ok) {
      appendAIMsg(data.reply || '（无回复）', 'bot');
    } else if (r.status === 429) {
      appendAIMsg('你问得太快啦，让我歇一会儿～ 1 分钟后再试试吧！', 'bot');
    } else if (r.status === 401 || r.status === 403) {
      appendAIMsg('登录状态好像过期了，刷新一下页面重新登录试试？', 'bot');
    } else {
      appendAIMsg('抱歉，我刚才处理出现了问题。你再说一遍刚才的问题好吗？\n\n（错误：' + escapeHtml(extractError(data)) + '）', 'bot');
    }
  } catch (e) {
    if (typing && typing.parentNode) typing.remove();
    appendAIMsg('网络连接出现问题，检查一下网络连接再试试？\n\n如果问题一直出现，可以刷新页面试试。', 'bot');
  } finally {
    _aiChatSending = false;
  }
}

// ===== 公开测试扫描 =====





// ============== 11-S 自动修复对话框 ==============



function askAIQuick(q) {
  let inp = document.getElementById('ai-input');
  if (inp) inp.value = q;
  sendAIMessage();
}

function askAI(msg) {
    let input = document.getElementById('ai-input');
    if (input) { input.value = msg; }
    sendAIMessage();
}

// ===== Batch Scan =====

// Utility
function getHost(url) {
  try {
    if (!/^https?:\/\//i.test(url)) url = 'http://' + url;
    let u = new URL(url);
    return u.hostname;
  } catch(e) {
    return url.replace(/^https?:\/\//i, '').split('/')[0];
  }
}

function getScoreColor(score) {
  score = parseInt(score, 10);
  if (isNaN(score)) score = 0;
  if (score >= 75) return '#73c990';
  if (score >= 50) return '#f0a732';
  return '#c75450';
}

function getScoreGradient(score) {
  score = parseInt(score, 10);
  if (isNaN(score)) score = 0;
  score = Math.max(0, Math.min(100, score));
  if (score >= 75) return 'conic-gradient(#73c990 0% ' + score + '%, #334155 ' + score + '% 100%)';
  if (score >= 50) return 'conic-gradient(#f0a732 0% ' + score + '%, #334155 ' + score + '% 100%)';
  return 'conic-gradient(#c75450 0% ' + score + '%, #334155 ' + score + '% 100%)';
}

function getRiskClass(level) {
  if (level === '严重' || level === 'critical' || level === '高风险' || level === 'high') return 'high';
  if (level === '中风险' || level === 'medium') return 'medium';
  return 'low';
}


// ============== 复制修复代码 ==============

// ============== 快速扫描入口 ==============

// 友好错误提示工具
function friendlyError(err) {
  let msg = (err && (err.message || err.error || err.detail)) || String(err) || '未知错误';
  if (/timeout|timed out/i.test(msg)) {
    return '网络连接超时，请检查 URL 是否可访问';
  }
  if (/dns|getaddrinfo|Name or service not known/i.test(msg)) {
    return '域名解析失败，请检查域名是否正确';
  }
  if (/403|forbidden/i.test(msg)) {
    return '目标站点拒绝访问，可能需要授权或绕过 WAF';
  }
  if (/404|not found/i.test(msg)) {
    return '目标页面不存在，请检查 URL 路径';
  }
  if (/ssl|certificate|handshake/i.test(msg)) {
    return 'SSL/TLS 握手失败，证书可能无效或过期';
  }
  if (/refused|connect/i.test(msg)) {
    return '连接被拒绝，目标站点可能不可达';
  }
  if (/failed to fetch|networkerror|网络请求失败|无法连接扫描服务/i.test(msg)) {
    return '无法连接本地扫描服务，请重新打开安装包，或先运行 start.bat';
  }
  if (/authorized|授权/i.test(msg)) {
    return '请先勾选「我已获得授权扫描此目标」';
  }
  if (/rate|limit|频率/i.test(msg)) {
    return '扫描频率超限，请稍后再试';
  }
  // 默认截断过长的错误
  return msg.length > 60 ? msg.substring(0, 60) + '...' : msg;
}
window.friendlyError = friendlyError;



// 页面加载时刷新告警红点
runWhenDomReady(function() {
  updateAlertBadge();
  // 页面首次打开先加载登录/注册验证码，避免表单为空
  try { loadAuthChallenge(); } catch (e) { console.warn('loadAuthChallenge error:', e); }
  // 每 60 秒刷新一次未读告警红点
  setInterval(updateAlertBadge, 60000);
  // 初始化扫描页模块
  try { initScanPage(); } catch (e) { console.warn('initScanPage error:', e); }
});




function getRiskColor(level) {
  if (!level) return 'var(--text-secondary)';
  if (level.indexOf('严重') >= 0 || level.indexOf('高') >= 0 || level.indexOf('critical') >= 0) return '#c75450';
  if (level.indexOf('中') >= 0 || level.indexOf('medium') >= 0) return '#f0a732';
  if (level.indexOf('低') >= 0 || level.indexOf('low') >= 0) return '#16a34a';
  return 'var(--text-secondary)';
}











// Render Scan 错误 (site unreachable / fake URL)

// 用指定 URL 重试扫描



// 更新单个阶段状态

// 依次激活每个阶段（带 700ms 间隔，阶段动画展示）

// 11-S: 扫描进度动画（百分比 + 实时检测项文字）




// Render Result




// PDF 下载提示（含报告内容说明）




// Generate Fix from Result











// 一键导出所有平台修复配置包


// 修复器 Page

function loadSampleConfig() {
  try {
  let sample = 'server {\n    listen 80;\n    server_name example.com www.example.com;\n    root /var/www/html;\n    index index.html index.php;\n\n    location / {\n        try_files $uri $uri/ =404;\n    }\n\n    location ~ \\.php$ {\n        fastcgi_pass unix:/run/php/php-fpm.sock;\n        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;\n        include fastcgi_params;\n    }\n\n    access_log /var/log/nginx/access.log;\n    error_log /var/log/nginx/error.log;\n}';
  let inp = document.getElementById('fixer-input');
  if (inp) inp.value = sample;
  showToast('已载入示例服务器配置');
  } catch (e) {
    console.error('loadSampleConfig error:', e);
    showToast('加载示例配置失败: ' + (e.message || String(e)), 'error');
  }
}

function clearFixer() {
  try {
  if (!confirm("确定要清空当前配置内容吗？")) return;
  let inp = document.getElementById('fixer-input');
  let res = document.getElementById('fixer-result');
  if (inp) inp.value = '';
  if (res) res.innerHTML = '';
  showToast('已清空');
  } catch (e) {
    console.error('clearFixer error:', e);
    showToast('清空失败: ' + (e.message || String(e)), 'error');
  }
}

function analyzeFixer() {
  setButtonLoading("fixer-analyze-btn", true);
  setTimeout(function(){ setButtonLoading("fixer-analyze-btn", false); }, 600);
  let inputEl = document.getElementById('fixer-input');
  if (!inputEl) return;
  let config = inputEl.value.trim();
  if (!config) {
    showToast('请先输入或粘贴服务器配置');
    return;
  }
  try {
    let result = analyzeNginxConfig(config);
    lastFixerResult = result;
    renderFixerResult(result, config);
  } catch (e) {
    console.error('analyzeFixer error:', e);
    let fr = document.getElementById('fixer-result');
    if (fr) fr.innerHTML = '<div class="card"><p style="color:var(--danger)">分析失败: ' + escapeHtml(e.message || String(e)) + '</p></div>';
  }
}

function analyzeNginxConfig(config) {
  let issues = [];
  let lines = config.split('\n');

  // 1. HSTS
  if (!/Strict-Transport-Security/i.test(config)) {
    issues.push({
      name: 'HSTS 未配置',
      severity: 'high',
      reason: '未设置 Strict-Transport-Security 头，浏览器不会强制使用 HTTPS，可能导致降级攻击。',
      fix: 'add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;'
    });
  }

  // 2. CSP
  if (!/Content-Security-Policy/i.test(config)) {
    issues.push({
      name: 'CSP 未配置',
      severity: 'high',
      reason: '未设置 Content-Security-Policy 头，网站容易受到 XSS 攻击和数据注入。',
      fix: 'add_header Content-Security-Policy "default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; font-src \'self\'; connect-src \'self\'; frame-ancestors \'none\'" always;'
    });
  }

  // 3. X-Frame-Options
  if (!/X-Frame-Options/i.test(config)) {
    issues.push({
      name: 'X-Frame-Options 未配置',
      severity: 'medium',
      reason: '未设置 X-Frame-Options 头，网站可能被嵌入到恶意页面的 iframe 中进行点击劫持攻击。',
      fix: 'add_header X-Frame-Options "DENY" always;'
    });
  }

  // 4. X-Content-Type-Options
  if (!/X-Content-Type-Options/i.test(config)) {
    issues.push({
      name: 'X-Content-Type-Options 未配置',
      severity: 'medium',
      reason: '未设置 X-Content-Type-Options 头，浏览器可能进行 MIME 类型嗅探，导致安全问题。',
      fix: 'add_header X-Content-Type-Options "nosniff" always;'
    });
  }

  // 5. Referrer-Policy
  if (!/Referrer-Policy/i.test(config)) {
    issues.push({
      name: 'Referrer-Policy 未配置',
      severity: 'low',
      reason: '未设置 Referrer-Policy 头，可能泄露敏感 URL 信息给第三方网站。',
      fix: 'add_header Referrer-Policy "strict-origin-when-cross-origin" always;'
    });
  }

  // 6. Permissions-Policy
  if (!/Permissions-Policy/i.test(config)) {
    issues.push({
      name: 'Permissions-Policy 未配置',
      severity: 'low',
      reason: '未设置 Permissions-Policy 头，浏览器可能允许不必要的权限访问（摄像头、麦克风等）。',
      fix: 'add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;'
    });
  }

  // 7. HTTP -> HTTPS redirect
  let hasSSL = /listen\s+443/i.test(config);
  let hasRedirect = /return\s+301\s+https/i.test(config) || /rewrite.*https/i.test(config);
  if (!hasSSL && !hasRedirect && /listen\s+80/i.test(config)) {
    issues.push({
      name: 'HTTP 到 HTTPS 跳转未配置',
      severity: 'high',
      reason: '仅监听 HTTP 80 端口且未配置 HTTPS 跳转，所有通信为明文传输。',
      fix: 'server {\n    listen 80;\n    server_name _;\n    return 301 https://$host$request_uri;\n}'
    });
  }

  // 8. Sensitive files
  if (!/\.env|deny\s+all|location.*\.(env|git|sql|zip|bak)/i.test(config)) {
    issues.push({
      name: '敏感文件拦截未配置',
      severity: 'high',
      reason: '未配置敏感文件访问拦截规则，.env、.git、.sql 等文件可能被直接访问。',
      fix: 'location ~ /(\.env|\.git|\.gitignore|.*\.sql|.*\.zip|.*\.tar\.gz|.*\.bak|.*\.log|wp-config\.php) {\n    deny all;\n    return 403;\n}'
    });
  }

  // Generate fixed config
  let fixed = config;
  let securityHeaders = [];
  let securityRules = [];

  issues.forEach(function(issue) {
    if (issue.name === '敏感文件拦截未配置') {
      securityRules.push(issue.fix);
    } else if (issue.name !== 'HTTP 到 HTTPS 跳转未配置') {
      securityHeaders.push(issue.fix);
    }
  });

  if (securityHeaders.length > 0 || securityRules.length > 0) {
    let lastBrace = fixed.lastIndexOf('}');
    if (lastBrace > 0) {
      let before = fixed.substring(0, lastBrace);
      let after = fixed.substring(lastBrace);
      if (securityHeaders.length > 0) {
        securityHeaders.forEach(function(h) {
          before += '    ' + h + '\n';
        });
      }
      if (securityRules.length > 0) {
        securityRules.forEach(function(r) {
          let rlines = r.split('\n');
          rlines.forEach(function(rl) {
            if (rl.trim()) before += '    ' + rl.trim() + '\n';
          });
        });
      }
      fixed = before + after;
    }
  }

  // Generate diff
  let diff = generateDiff(config, fixed);

  return {
    issues: issues,
    fixed: fixed,
    diff: diff
  };
}

function generateDiff(original, fixed) {
  let origLines = original.split('\n');
  let fixedLines = fixed.split('\n');
  let diffLines = [];
  let added = false;

  for (let i = 0; i < fixedLines.length; i++) {
    if (i < origLines.length) {
      if (origLines[i] !== fixedLines[i]) {
        if (!added) {
          diffLines.push({ type: 'context', text: '...' });
          added = true;
        }
        diffLines.push({ type: 'add', text: '+ ' + fixedLines[i] });
      } else {
        if (added && i > 0) {
          diffLines.push({ type: 'context', text: '...' });
          added = false;
        }
        diffLines.push({ type: 'context', text: '  ' + fixedLines[i] });
      }
    } else {
      diffLines.push({ type: 'add', text: '+ ' + fixedLines[i] });
    }
  }

  return diffLines;
}

function renderFixerResult(result, original) {
  try {
  result = result || { issues: [], fixed: '', diff: [] };
  result.issues = result.issues || [];
  result.diff = result.diff || [];
  let html = '';

  // Issues count
  let highCount = 0, medCount = 0, lowCount = 0;
  result.issues.forEach(function(iss) {
    if (iss.severity === 'high') highCount++;
    else if (iss.severity === 'medium') medCount++;
    else lowCount++;
  });

  html += '<div class="card fade-in-up">';
  html += '<div class="card-title">检测结果</div>';
  html += '<div class="risk-stats" style="margin-bottom:0">';
  html += '<div class="risk-stat high"><div class="num">' + highCount + '</div><div class="label">高严重</div></div>';
  html += '<div class="risk-stat medium"><div class="num">' + medCount + '</div><div class="label">中严重</div></div>';
  html += '<div class="risk-stat low"><div class="num">' + lowCount + '</div><div class="label">低严重</div></div>';
  html += '</div></div>';

  html += '<div class="card fade-in-up" style="animation-delay:0.1s">';
  html += '<div class="card-title">修复点清单</div>';
  result.issues.forEach(function(iss) {
    html += '<div class="issue-item">';
    html += '<span class="issue-severity ' + iss.severity + '">' + (iss.severity === 'high' ? '高' : iss.severity === 'medium' ? '中' : '低') + '</span>';
    html += '<div>';
    html += '<strong>' + escapeHtml(iss.name) + '</strong>';
    html += '<p class="issue-reason">' + escapeHtml(iss.reason) + '</p>';
    html += '</div></div>';
  });
  html += '</div>';

  // 对比
  html += '<div class="card fade-in-up" style="animation-delay:0.2s">';
  html += '<div class="card-title">修复前后对比</div>';
  html += '<div class="compare-grid">';
  html += '<div class="compare-col"><h4><span class="dot red"></span>修复前</h4>';
  html += '<textarea class="compare-textarea" readonly>' + escapeHtml(original) + '</textarea></div>';
  html += '<div class="compare-col"><h4><span class="dot green"></span>修复后 <button class="copy-btn-sm" onclick="copyFixedConfig(this)" data-state="idle" aria-label="复制修复后配置">复制</button></h4>';
  html += '<textarea class="compare-textarea fixed-textarea" readonly>' + escapeHtml(result.fixed) + '</textarea></div>';
  html += '</div></div>';

  // Diff
  html += '<div class="card fade-in-up" style="animation-delay:0.3s">';
  html += '<div class="card-title">Diff 展示</div>';
  html += '<div class="diff-container">';
  result.diff.forEach(function(d) {
    html += '<div class="diff-line ' + d.type + '">' + escapeHtml(d.text) + '</div>';
  });
  html += '</div></div>';

  html += '<div class="card fade-in-up" style="animation-delay:0.4s">';
  html += '<div class="card-title">操作</div>';
  html += '<div class="fixer-btns">';
  html += '<button class="fixer-btn success" onclick="copyFixerResult()">复制修复后配置</button>';
  html += '<button class="fixer-btn primary" onclick="downloadNginxConf()">下载服务器配置文件</button>';
  html += '<button class="fixer-btn success" onclick="downloadRepairReport()">下载修复报告包</button>';
  html += '</div></div>';

  let fr = document.getElementById('fixer-result');
  if (fr) fr.innerHTML = html;
  } catch (e) {
    console.error('renderFixerResult error:', e);
    let fr2 = document.getElementById('fixer-result');
    if (fr2) fr2.innerHTML = '<div class="card"><p style="color:var(--danger)">渲染失败: ' + escapeHtml(e.message || String(e)) + '</p></div>';
  }
}

function copyFixerResult() {
  let textarea = document.querySelector('#fixer-result .compare-col:last-child textarea');
  if (textarea) {
    copyToClipboard(textarea.value);
    showToast('已复制修复后配置到剪贴板');
  }
}

function copyFixedConfig(btn) {
  let textarea = btn && btn.closest('.compare-col')
    ? btn.closest('.compare-col').querySelector('textarea')
    : document.querySelector('#fixer-result .compare-col:last-child textarea');
  if (!textarea) return;
  copyToClipboard(textarea.value);
  if (btn) {
    let orig = btn.innerHTML;
    btn.innerHTML = '已复制';
    btn.disabled = true;
    setTimeout(function() { btn.innerHTML = orig; btn.disabled = false; }, 1500);
  }
  showToast('已复制修复后配置到剪贴板');
}

function downloadNginxConf() {
  let textarea = document.querySelector('#fixer-result .compare-col:last-child textarea');
  if (!textarea) return;
  let content = textarea.value;
  let blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  let url = URL.createObjectURL(blob);
  let a = document.createElement('a');
  a.href = url;
  a.download = 'Nginx 配置文件';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('服务器配置文件已下载');
}

function downloadRepairReport() {
  if (!lastFixerResult) { showToast('请先分析配置'); return; }
  let r = lastFixerResult;
  let report = '=== 漏洞哨兵修复报告 ===\n';
  report += '生成时间：' + new Date().toLocaleString('zh-CN') + '\n\n';
  report += '--- 原始风险 ---\n';
  r.issues.forEach(function(issue, i) {
    report += (i + 1) + '. [' + issue.severity.toUpperCase() + '] ' + issue.name + '\n';
    report += '   原因：' + issue.reason + '\n';
  });
  report += '\n--- 修复项 ---\n';
  r.issues.forEach(function(issue, i) {
    report += (i + 1) + '. ' + issue.name + '：已修复\n';
  });
  report += '\n--- 修复后配置 ---\n';
  report += r.fixed + '\n';
  report += '\n--- 复测建议 ---\n';
  report += '1. 使用 curl -I 检查响应头是否包含安全头\n';
  report += '2. 访问 /.env 等敏感路径应返回 403\n';
  report += '3. 使用 SSL Labs 检测 HTTPS 配置\n';
  report += '4. 检查 Content-Security-Policy 是否生效\n';

  let blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  let url = URL.createObjectURL(blob);
  let a = document.createElement('a');
  a.href = url;
  a.download = 'repair-report.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('修复报告已下载');
}

function copyText(btn, b64) {
  if (!b64) return;
  try {
    let text = decodeURIComponent(atob(b64));
    copyToClipboard(text);
    showToast('已复制到剪贴板');
  } catch(e) {
    showToast('复制失败');
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text);
  } else {
    let ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
}

// Scan 历史













// 账号 Tab Navigation
function showProfileTab(tab) {
  document.querySelectorAll('.profile-tab').forEach(function(el) { el.style.display = 'none'; });
  let target = document.getElementById('profile-tab-' + tab);
  if (target) {
    target.style.display = 'block';
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (tab === 'history') renderScanHistory();
  if (tab === 'monitor') renderMonitorTargets();
  if (tab === 'ai-config') renderAIConfig();
  if (tab === 'alerts') loadAlerts();
  if (tab === 'notifications') loadNotificationSettings();
  if (tab === 'credits') loadCreditsUsage();
}

function toggleSetting(el, key) {
  let span = document.getElementById('setting-' + key);
  if (!span) return;
  let isOn = span.dataset.enabled === 'true';
  span.dataset.enabled = isOn ? 'false' : 'true';
  span.classList.toggle('on', !isOn);
  let newState = !isOn;
  // Real dark mode toggle
  if (key === 'darkMode') {
    if (newState) {
      document.documentElement.setAttribute('data-theme', 'dark');
      (function(){try{localStorage.setItem('vs_dark','1');}catch(e){}})();
    } else {
      document.documentElement.removeAttribute('data-theme');
      (function(){try{localStorage.removeItem('vs_dark');}catch(e){}})();
    }
    updateThemeIcon(newState);
  }
  // Real auto-save toggle
  if (key === 'auto-save') {
    (function(){try{localStorage.setItem('vs_autosave',newState?'1':'0');}catch(e){}})();
  }
  // Real notify toggle: persist to localStorage
  if (key === 'notify') {
    (function(){try{localStorage.setItem('vs_notify',newState?'1':'0');}catch(e){}})();
  }
  showToast('设置已更新');
}

function getAIConfig() {
  try {
    let raw = localStorage.getItem('vs_ai_config');
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { api_key: '', provider: 'openai', model: '', use_llm: true };
}

function saveAIConfig() {
  let apiKey = document.getElementById('ai-config-apikey').value.trim();
  let provider = document.getElementById('ai-config-provider').value;
  let model = document.getElementById('ai-config-model').value.trim();
  let useLLM = document.getElementById('setting-useLLM').dataset.enabled === 'true';
  let config = { api_key: apiKey, provider: provider, model: model, use_llm: useLLM };
  try {
    localStorage.setItem('vs_ai_config', JSON.stringify(config));
    showToast('安全顾问配置已保存');
  } catch (e) {
    showToast('保存失败：' + (e.message || '浏览器存储受限'), 'error');
  }
}

function clearAIConfig() {
  try {
    localStorage.removeItem('vs_ai_config');
    document.getElementById('ai-config-apikey').value = '';
    document.getElementById('ai-config-provider').value = 'openai';
    document.getElementById('ai-config-model').value = '';
    let span = document.getElementById('setting-useLLM');
    if (span) { span.dataset.enabled = 'true'; span.textContent = '已开启'; span.style.color = 'var(--success)'; }
    showToast('安全顾问配置已清除');
  } catch (e) {}
}

function toggleAISetting(key) {
  let span = document.getElementById('setting-' + (key === 'useLLM' ? 'useLLM' : key));
  if (!span) return;
  let isOn = span.dataset.enabled === 'true';
  span.dataset.enabled = isOn ? 'false' : 'true';
  span.classList.toggle('on', !isOn);
}

// ===== Notification / 告警 Functions =====
function loadAlerts(page) {
  page = page || 1;
  let listEl = document.getElementById('alerts-list');
  if (!listEl) return;
  listEl.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取告警...</div>';
  fetch('/api/alerts?limit=20&unread_only=false', { headers: authHeaders() })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      let alerts = data.alerts || [];
      if (alerts.length === 0) {
        listEl.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary)">暂无告警记录</div>';
        document.getElementById('alerts-pagination').style.display = 'none';
        return;
      }
      let html = '';
      alerts.forEach(function(a) {
        let isRead = a.is_read ? true : false;
        let badge = '';
        if (a.alert_type === 'high_risk_found' || a.alert_type === 'monitor_down') badge = '<span style="background:var(--danger);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">高危</span>';
        else if (a.alert_type === 'score_drop') badge = '<span style="background:var(--warning);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">评分下降</span>';
        else if (a.alert_type === 'scan_complete') badge = '<span style="background:var(--success);color:#fff;font-size:11px;padding:2px 6px;border-radius:2px;margin-left:6px">完成</span>';
        html += '<div class="menu-item" style="margin-bottom:8px;opacity:' + (isRead ? '0.7' : '1') + '">';
        html += '<div style="flex:1">';
        html += '<div style="font-weight:600;font-size:14px">' + escapeHtml(a.title || a.message || '告警') + badge + '</div>';
        html += '<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">' + escapeHtml(a.created_at || '') + '</div>';
        html += '<div style="font-size:13px;color:var(--text);margin-top:4px">' + escapeHtml(a.message || '') + '</div>';
        html += '</div>';
        if (!isRead) {
          html += '<button class="fixer-btn secondary" style="height:32px;padding:0 12px;font-size:12px;margin-left:8px;white-space:nowrap" onclick="markAlertRead(' + a.id + ', event)">标记已读</button>';
        }
        html += '</div>';
      });
      listEl.innerHTML = html;
      document.getElementById('alerts-pagination').style.display = 'none';
      updateAlertBadge();
    })
    .catch(function(e) {
      listEl.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary)">读取失败</div>';
    });
}

function markAlertRead(alertId, ev) {
  if (ev) ev.stopPropagation();
  fetch('/api/alerts/' + alertId + '/read', { method: 'POST', headers: authHeaders() })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.success) { loadAlerts(); updateAlertBadge(); }
    });
}

function markAllAlertsRead() {
  fetch('/api/alerts?limit=100', { headers: authHeaders() })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      let alerts = data.alerts || [];
      let unread = alerts.filter(function(a) { return !a.is_read; });
      if (unread.length === 0) { showToast('没有未读告警'); return; }
      let done = 0;
      unread.forEach(function(a) {
        fetch('/api/alerts/' + a.id + '/read', { method: 'POST', headers: authHeaders() })
          .then(function() { done++; if (done >= unread.length) { loadAlerts(); updateAlertBadge(); showToast('已全部标记为已读'); } });
      });
    });
}

function updateAlertBadge() {
  if (!isLoggedIn()) {
    let badge = document.getElementById('nav-alert-badge');
    if (badge) badge.style.display = 'none';
    return;
  }
  fetch('/api/alerts/unread-count', { headers: authHeaders() })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      let badge = document.getElementById('nav-alert-badge');
      if (!badge) return;
      let count = data.unread_count || 0;
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    });
}

function loadNotificationSettings() {
  fetch('/api/me/notifications', { headers: authHeaders() })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.success) {
        let emailEl = document.getElementById('notify-email-input');
        let webhookEl = document.getElementById('notify-webhook-input');
        let thresholdEl = document.getElementById('notify-threshold-select');
        if (emailEl) emailEl.value = data.email || '';
        if (webhookEl) webhookEl.value = data.webhook || '';
        if (thresholdEl) thresholdEl.value = data.threshold || 'high';
      }
    });
}

function saveNotificationSettings() {
  let email = document.getElementById('notify-email-input').value.trim();
  let webhook = document.getElementById('notify-webhook-input').value.trim();
  let threshold = document.getElementById('notify-threshold-select').value;
  fetch('/api/me/notifications', {
    method: 'POST',
    headers: Object.assign({'Content-Type': 'application/json'}, authHeaders()),
    body: JSON.stringify({ email: email, webhook: webhook, threshold: threshold }),
  })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.success) { showToast('通知设置已保存', 'success'); }
      else { showToast(data.error || '保存失败', 'error'); }
    });
}

function toggleApiKeyVisibility() {
  let input = document.getElementById('ai-config-apikey');
  let btn = document.getElementById('ai-config-eye');
  if (!input || !btn) return;
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '隐藏';
  } else {
    input.type = 'password';
    btn.textContent = '显示';
  }
}

function renderAIConfig() {
  let config = getAIConfig();
  let apiKeyEl = document.getElementById('ai-config-apikey');
  let providerEl = document.getElementById('ai-config-provider');
  let modelEl = document.getElementById('ai-config-model');
  let useLLMEl = document.getElementById('setting-useLLM');
  if (apiKeyEl) apiKeyEl.value = config.api_key || '';
  if (providerEl) providerEl.value = config.provider || 'openai';
  if (modelEl) modelEl.value = config.model || '';
  if (useLLMEl) {
    let on = config.use_llm !== false;
    useLLMEl.dataset.enabled = on ? 'true' : 'false';
    useLLMEl.classList.toggle('on', on);
  }
}

let _deferred安装提示 = null;

function initInstallBanner() {
  try { if (window.__TAURI__ || window.__TAURI_INTERNALS__) return; } catch (e) {}
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return;
  if (document.getElementById('pwa-install-banner')) return;
  let banner = document.createElement('div');
  banner.id = 'pwa-install-banner';
  banner.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9998;background:#1e293b;color:#fff;border:1px solid rgba(115,201,144,0.35);border-radius:12px;padding:12px 14px;box-shadow:0 14px 32px rgba(0,0,0,0.28);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  banner.innerHTML = '<div style=\"min-width:220px;flex:1\"><div style=\"font-size:13px;font-weight:700;margin-bottom:2px\">安装为桌面应用</div><div style=\"font-size:12px;color:#cbd5e1;line-height:1.5\">把漏洞哨兵加入桌面或开始菜单，像 App 一样直接打开。</div></div><div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button id=\"pwa-install-btn\" style=\"background:#73c990;color:#0f172a;border:none;padding:8px 14px;border-radius:8px;font-weight:700;cursor:pointer\">立即安装</button><button id=\"pwa-install-close\" style=\"background:transparent;color:#cbd5e1;border:1px solid rgba(203,213,225,0.28);padding:8px 14px;border-radius:8px;cursor:pointer\">稍后</button></div>';
  document.body.appendChild(banner);
  var closeBtn = document.getElementById('pwa-install-close');
  var installBtn = document.getElementById('pwa-install-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', function() {
      banner.remove();
      try { localStorage.setItem('vs_pwa_banner_hidden', 'true'); } catch (e) {}
    });
  }
  if (installBtn) {
    installBtn.addEventListener('click', async function() {
      if (_deferred安装提示) {
        _deferred安装提示.prompt();
        await _deferred安装提示.userChoice;
        _deferred安装提示 = null;
      } else {
        showToast('当前不支持浏览器安装提示。', 'info');
      }
      banner.remove();
      try { localStorage.setItem('vs_pwa_banner_hidden', 'true'); } catch (e) {}
    });
  }
}

window.addEventListener('beforeinstallprompt', function(event) {
  event.preventDefault();
  _deferred安装提示 = event;
  try {
    if (localStorage.getItem('vs_pwa_banner_hidden') === 'true') return;
  } catch (e) {}
  initInstallBanner();
});

window.addEventListener('appinstalled', function() {
  _deferred安装提示 = null;
  const banner = document.getElementById('pwa-install-banner');
  if (banner) banner.remove();
});

// Initialize
runWhenDomReady(function() {
  // Mount full application template into the root container
  let app = safeGetElement('app');
  if (app && APP_TEMPLATE) {
    app.innerHTML = APP_TEMPLATE;
    try { applyUILanguage(localStorage.getItem('vs_locale') || 'zh-CN'); } catch (_) { applyUILanguage('zh-CN'); }
  }

  // 11-S fix: 模板渲染完成后，立即绑定复选框与按钮联动
  // 原来在另一个 DOMContentLoaded 监听器中绑定，但那个监听器先于此处执行，
  // 导致元素尚未渲染，绑定静默失败，扫描按钮永远 disabled
  try { initAuthCheckboxBinding(); } catch(e) { console.warn('initAuthCheckboxBinding error:', e); }

  // 加载公开运行时配置（Stripe 公钥等）
  try {
    if (_deferred安装提示 && localStorage.getItem('vs_pwa_banner_hidden') !== 'true') {
      initInstallBanner();
    }
  } catch (e) {}
  publicConfig().then(function(cfg) {
    let data = (cfg && cfg.data) || cfg || {};
    if (data.stripe_publishable_key) {
      window.__STRIPE_PUBLISHABLE_KEY__ = data.stripe_publishable_key;
    }
    if (data.public_base_url) {
      window.__PUBLIC_BASE_URL__ = data.public_base_url;
    }
  }).catch(function() { /* 静默失败，保留本地默认配置 */ });

  // Remove skeleton screen
  let skeleton = safeGetElement('skeleton-screen');
  if (skeleton) skeleton.classList.add('hidden');
  setTimeout(function() { if (skeleton) skeleton.style.display = 'none'; }, 350);

  // 首页版本号取后端真实版本，避免模板里写死的版本号和安装包对不上
  try { syncHeroVersion(); } catch (e) {}

  // 扫描深度档位切换 — 通过 .scan-depth-opt 的 click 事件绑定（兼容 iOS + 触屏）
  let depthHints = { quick: '约 1-2 秒 · 仅响应头', standard: '约 3-5 秒 · 推荐', deep: '约 10+ 秒 · 含攻击测试' };
  document.querySelectorAll('.scan-depth-opt').forEach(function(label) {
    label.addEventListener('click', function(e) {
      e.preventDefault();
      let value = this.getAttribute('data-value');
      // 同步 radio
      let radio = this.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
      // 视觉高亮切换
      document.querySelectorAll('.scan-depth-opt').forEach(function(l) {
        l.classList.remove('active');
        l.style.background = 'var(--bg)';
        l.style.color = 'var(--text)';
      });
      this.classList.add('active');
      this.style.background = 'var(--primary)';
      this.style.color = '#fff';
      // 更新 hint
      let hint = document.getElementById('depth-hint');
      if (hint) hint.textContent = depthHints[value] || '约 3-5 秒 · 推荐';
    });
  });

  try { updateProfileStats(); } catch(e) { console.warn('updateProfileStats error:', e); }
  try { updateAuthUI(); } catch(e) { console.warn('updateAuthUI error:', e); }
  // 启动就拉一次首页数据，别让统计卡停在占位符
  try { if (typeof window.loadDashboard === 'function') window.loadDashboard(); } catch(e) { console.warn('loadDashboard error:', e); }
  try { renderAIConfig(); } catch(e) { console.warn('renderAIConfig error:', e); }
  // 恢复 notify 开关状态
  try {
    let notifyEl = document.getElementById('setting-notify');
    if (notifyEl) {
      let notifyOn = localStorage.getItem('vs_notify') !== '0';
      notifyEl.dataset.enabled = notifyOn ? 'true' : 'false';
      notifyEl.classList.toggle('on', notifyOn);
    }
  } catch(e) {}
  // 11-S：默认不自动跑真实扫描，避免与 step1 步骤冲突
  // 用户点"重新扫描"或 combobox 变化时再触发
  if (isLoggedIn() && typeof window.loadTrendChart === 'function') window.loadTrendChart(30);
  // 验证已保存的 token 是否仍有效（后端 secret 可能已变）
  if (isLoggedIn()) {
    authFetch('/api/history?limit=1').then(function(r) {
      if (r.status === 401) {
        // authFetch 内部已清除 token 并更新 UI
        if (typeof showToast === 'function') showToast('登录已过期，请重新登录');
      }
    }).catch(function() { /* 静默处理 */ });
  }
  // Restore dark mode preference
  try {
    if (localStorage.getItem('vs_dark') === '1') {
      document.documentElement.setAttribute('data-theme', 'dark');
      let dm = safeGetElement('setting-darkMode');
      if (dm) { dm.dataset.enabled = 'true'; dm.textContent = '已开启'; dm.style.color = 'var(--success)'; }
      updateThemeIcon(true);
    }
  } catch(e) {}

  function toggleThemeQuick() {
    let isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      try { localStorage.removeItem('vs_dark'); } catch(e) {}
      let dm = safeGetElement('setting-darkMode');
      if (dm) { dm.dataset.enabled = 'false'; dm.textContent = '未开启'; dm.style.color = 'var(--text-lighter)'; }
      showToast('已切换至亮色模式');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('vs_dark', '1'); } catch(e) {}
      let dm = safeGetElement('setting-darkMode');
      if (dm) { dm.dataset.enabled = 'true'; dm.textContent = '已开启'; dm.style.color = 'var(--success)'; }
      showToast('已切换至暗色模式');
    }
    updateThemeIcon(!isDark);
  }
  window.toggleThemeQuick = toggleThemeQuick;

  function updateThemeIcon(isDark) {
    let icon = safeGetElement('theme-icon');
    if (!icon) return;
    if (isDark) {
      icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    } else {
      icon.innerHTML = '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>';
    }
  }
  window.updateThemeIcon = updateThemeIcon;

  // Enter key handlers for forms
  let loginPass = safeGetElement('login-password');
  if (loginPass) { loginPass.addEventListener('keydown', function(e) { if (e.key === 'Enter') doLogin(); }); }
  let regEmail = safeGetElement('reg-email');
  let regPass = safeGetElement('reg-password');
  let regConfirm = safeGetElement('reg-password2');
  if (regEmail) { regEmail.addEventListener('keydown', function(e) { if (e.key === 'Enter') doRegister(); }); }
  if (regPass) { regPass.addEventListener('keydown', function(e) { if (e.key === 'Enter') doRegister(); }); }
  if (regConfirm) { regConfirm.addEventListener('keydown', function(e) { if (e.key === 'Enter') doRegister(); }); }
  let scanUrl = safeGetElement('scan-url');
  if (scanUrl) { scanUrl.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter') return;
    // 11-S: 如果已勾选授权且已登录，直接开始扫描（与点击按钮行为一致）
    let authCb = document.getElementById('auth-check-step1');
    if (authCb && authCb.checked && isLoggedIn()) {
      if (typeof window.startScanDirect === 'function') window.startScanDirect();
    } else if (typeof window.goVerifyStep2 === 'function') {
      window.goVerifyStep2();
    }
  }); }

  // 全局键盘快捷键
  document.addEventListener('keydown', function(e) {
    // Esc 关闭弹窗 + AI 聊天窗
    if (e.key === 'Escape') {
      let aiChat = document.getElementById('ai-chat');
      if (aiChat && aiChat.classList.contains('show')) {
        aiChat.classList.remove('show');
        aiChat.style.display = '';
        return;
      }
      let modals = document.querySelectorAll('.modal.show, [id$="-modal"][style*="display: block"]');
      modals.forEach(function(m) { m.style.display = 'none'; m.classList.remove('show'); });
    }
    // Ctrl/Cmd + K 跳到扫描输入框
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      let url = document.getElementById('scanUrl') || document.getElementById('scan-url');
      if (url) { url.focus(); url.select(); }
    }
    // Ctrl/Cmd + / 切换安全顾问
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      let aiBtn = document.querySelector('[onclick*="aiChat" i], [onclick*="openAiAdvisor" i], [onclick*="showAiChat" i], #ai-advisor-btn, .ai-advisor-fab');
      // 退化方案：直接找底部浮动按钮
      if (!aiBtn) aiBtn = document.querySelector('button[aria-label*="安全顾问" i], button[aria-label*="AI" i]');
      if (aiBtn) aiBtn.click();
      else if (typeof toggleAiChat === 'function') toggleAiChat();
      else if (typeof openAiAdvisor === 'function') openAiAdvisor();
    }
  });

  // 数字滚动动画（首屏数据条）
  function animateCounters() {
    let counters = document.querySelectorAll('.counter[data-count]');
    counters.forEach(function(c) {
      let target = parseInt(c.getAttribute('data-count'), 10);
      let suffix = c.getAttribute('data-suffix') || '';
      let duration = 1200;
      let start = 0;
      let startTime = null;
      function step(ts) {
        if (!startTime) startTime = ts;
        let progress = Math.min((ts - startTime) / duration, 1);
        let eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        let current = Math.floor(start + (target - start) * eased);
        c.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  // 仅在 home 页加载时触发
  if (document.querySelector('.counter[data-count]')) {
    setTimeout(animateCounters, 300);
  }

  // 11-S: 暴露模板中内联 onclick 需要调用的函数到 window
  // Vite 打包为 ES Module 后，模块内函数不会自动成为全局函数
  window.navigateTo = navigateTo;
  window.toggleAIChat = toggleAIChat;
  window.sendAIMessage = sendAIMessage;
  window.askAIQuick = askAIQuick;
  window.analyzeFixer = analyzeFixer;
  window.loadSampleConfig = loadSampleConfig;
  window.clearFixer = clearFixer;
  window.doLogin = doLogin;
  window.doRegister = doRegister;
  window.doLogout = doLogout;
  window.refreshAuthChallenge = refreshAuthChallenge;
  window.copyApiToken = copyApiToken;
  window.doResetPassword = doResetPassword;
  window.toggleAuthForm = toggleAuthForm;
  window.showProfileTab = showProfileTab;
  window.markAllAlertsRead = markAllAlertsRead;
  window.toggleSetting = toggleSetting;
  window.saveNotificationSettings = saveNotificationSettings;
  window.toggleApiKeyVisibility = toggleApiKeyVisibility;
  window.saveAIConfig = saveAIConfig;
  window.clearAIConfig = clearAIConfig;
  window.loadCreditsUsage = loadCreditsUsage;
  window.updateUserCredits = updateUserCredits;
  window.scanAsset = scanAsset;
  window.extractError = extractError;
  window.friendlyError = friendlyError;
  // 11-S fix: 补全遗漏的 window 暴露，修复对应 onclick 失效问题
  window.showToast = showToast;
  window.isLoggedIn = isLoggedIn;
  window.toggleAISetting = toggleAISetting;
  window.editAsset = editAsset;
  window.deleteAsset = deleteAsset;
  window.createMonitor = createMonitor;
  window.aiSend = aiSend;
  window.aiAsk = aiAsk;
  window.createTeam = createTeam;
  window.markAlertRead = markAlertRead;
  window.loadEvolution = loadEvolution;
  // loadTrendChart 实际实现在 pages/home.js 中

  // 初始化计费页面模块
  try { initBillingPage(); } catch(e) { console.warn('initBillingPage error:', e); }

  // Delegated handler for asset add button (no longer exposed on window)
  document.body.addEventListener('click', function (e) {
    let btn = e.target.closest('[data-action="add-asset"]');
    if (btn) {
      e.preventDefault();
      addAsset();
    }
  });
});


if (typeof window !== 'undefined') {
  window.downloadNginxConf = downloadNginxConf;
  window.downloadRepairReport = downloadRepairReport;
}


if (typeof window !== 'undefined') {
  window.copyText = copyText;
  window.submitFindingFeedback = submitFindingFeedback;
}
