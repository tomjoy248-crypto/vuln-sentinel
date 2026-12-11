/** 后端 API 封装 */

function normalizeBase(base) {
  if (!base) return '';
  return String(base).replace(/\/+$/, '');
}

function buildApiBases() {
  const bases = [];
  const explicit = typeof __API_BASE__ !== 'undefined' ? __API_BASE__ : '';
  if (explicit) bases.push(normalizeBase(explicit));
  if (typeof window !== 'undefined' && window.__CONFIG__ && window.__CONFIG__.api_base_url) {
    bases.push(normalizeBase(window.__CONFIG__.api_base_url));
  }
  const isTauriWindow = typeof window !== 'undefined' && (
    window.location.protocol === 'tauri:' ||
    window.location.protocol === 'asset:' ||
    window.location.hostname === 'tauri.localhost'
  );
  if (typeof window !== 'undefined' &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
      !isTauriWindow) {
    bases.push('');
  }
  // Tauri bundles the backend on 8011; 8000 is the documented Python/browser
  // start port. Keep both candidates so opening the built frontend directly
  // does not make authentication fail with the browser's raw fetch error.
  bases.push('http://127.0.0.1:8011');
  bases.push('http://127.0.0.1:8000');
  return [...new Set(bases)];
}

export const API_BASE = buildApiBases()[0] || '';

/**
 * Parse a JSON API response without exposing the browser's raw JSON parse error.
 * A HTML response normally means the desktop shell reached its static page
 * instead of the local backend, so report that actionable condition directly.
 */
export async function parseJsonResponse(resp) {
  const contentType = (resp.headers && resp.headers.get('content-type')) || '';
  const text = await resp.text();
  const trimmed = text.trim();
  const looksLikeHtml = /^<!doctype\s+html\b/i.test(trimmed) || /^<html[\s>]/i.test(trimmed);

  if (looksLikeHtml || (!contentType.toLowerCase().includes('json') && trimmed.startsWith('<'))) {
    throw new Error('本地后端没有正确响应，请确认安装包内本地服务已启动后重试');
  }

  if (!trimmed) return {};
  try {
    return JSON.parse(trimmed);
  } catch (error) {
    throw new Error('本地后端返回了无效数据，请重启安装包后重试');
  }
}

function delay(ms) {
  return new Promise(function(resolve) { setTimeout(resolve, ms); });
}

// 读接口拿到 5xx 时要抛错，不能把错误体当数据往下传。
// 之前 apiGet 对 500 也照样解析 JSON，页面读不到 data.history 就走
// 「暂无扫描记录」分支——把服务器故障显示成「你没有数据」，比报错更难查。
function assertReadable(resp, data) {
  if (!resp || resp.status < 500) return data;
  const detail = data && (data.detail || data.error || data.message);
  const text = typeof detail === 'string' && detail.trim()
    ? detail.trim()
    : '服务端错误（HTTP ' + resp.status + '）';
  const err = new Error(text);
  err.status = resp.status;
  throw err;
}

// 本地 sidecar 冷启动要十几秒才开始监听端口。连接层的失败不能直接当成「后端不在」，
// 先按退避重试一段时间；真的连不上再报错。测试里用 setConnectBudget 调小。
let CONNECT_BUDGET_MS = 25000;

export function setConnectBudget(ms) {
  CONNECT_BUDGET_MS = Math.max(0, Number(ms) || 0);
}

export function getToken() {
  try { return localStorage.getItem('vs_token'); } catch (e) { return null; }
}

export function setToken(t) {
  try { localStorage.setItem('vs_token', t); } catch (e) {}
}

export function removeToken() {
  try { localStorage.removeItem('vs_token'); } catch (e) {}
}

export function isLoggedIn() {
  return !!getToken();
}

export function getUsername() {
  try { return localStorage.getItem('vs_username') || ''; } catch (e) { return ''; }
}

export function getRole() {
  try { return localStorage.getItem('vs_role') || 'member'; } catch (e) { return 'member'; }
}

export function setRole(role) {
  try { localStorage.setItem('vs_role', role || 'member'); } catch (e) {}
}

export function getSystemRole() {
  try { return localStorage.getItem('vs_system_role') || 'user'; } catch (e) { return 'user'; }
}

export function setSystemRole(role) {
  try { localStorage.setItem('vs_system_role', role || 'user'); } catch (e) {}
}

export function authHeaders() {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  return headers;
}

// token 过期时上层要刷新登录态 UI（隐藏「已登录」面板）。这里只留一个钩子，
// 避免 api.js 反过来依赖 main.js 的 updateAuthUI。
let AUTH_EXPIRED_HANDLER = null;

export function setAuthExpiredHandler(fn) {
  AUTH_EXPIRED_HANDLER = typeof fn === 'function' ? fn : null;
}

// 区分「登录过期」和「真的加载失败」。
// 401 之后 token 已被清掉，页面既不该报「加载失败」，也不该把
// 「登录状态已过期，请重新登录…」这串技术文案糊到用户脸上。
// 所有自动触发的加载函数都用它分流：未登录就给引导语，真失败才说失败。
export function isAuthExpired(err) {
  if (!err) return false;
  if (err.authExpired === true) return true;
  // 兜底: 上游把错误重新包过一层时标记会丢，但此时 token 已经没了
  return err.status === 401 && !isLoggedIn();
}

function notifyAuthExpired() {
  if (!AUTH_EXPIRED_HANDLER) return;
  try { AUTH_EXPIRED_HANDLER(); } catch (e) {}
}

export async function authFetch(url, options = {}) {
  options.headers = Object.assign({}, authHeaders(), options.headers || {});
  const skipAuthExpiry = !!options.skipAuthExpiry;
  const baseCandidates = buildApiBases();
  const requestCandidates = [];
  for (const base of baseCandidates) {
    const normalizedBase = normalizeBase(base);
    const primaryUrl = normalizedBase ? normalizedBase + url : url;
    requestCandidates.push(primaryUrl);
    if (url.startsWith('/api/') && !url.startsWith('/api/v1/') && normalizedBase) {
      requestCandidates.push(normalizedBase + '/api/v1' + url.slice('/api'.length));
    }
  }

  let lastResponse = null;
  let lastError = null;
  const retryable = requestCandidates.length > 1;
  const method = String(options.method || 'GET').toUpperCase();
  const connectStartedAt = Date.now();
  for (const requestUrl of requestCandidates) {
    let attempt = 0;
    while (true) {
      try {
        const resp = await fetch(requestUrl, options);
        lastResponse = resp;
        // 候选 base 只是在猜后端在哪。首个候选被静态页或网关兜住时（404/5xx/
        // 直接回了 HTML），必须继续试下一个，否则整站会静默拿空数据。
        if (retryable && resp.status === 404) {
          break;
        }
        if (retryable && resp.status >= 500 && method === 'GET') {
          break;
        }
        if (retryable && resp.ok) {
          const ctype = (resp.headers.get('content-type') || '').toLowerCase();
          if (ctype.includes('text/html')) {
            break;
          }
        }
        if (resp.status === 401 && !skipAuthExpiry) {
          removeToken();
          try { localStorage.removeItem('vs_username'); } catch (e) {}
          notifyAuthExpired();
          const authErr = new Error('登录状态已过期，请重新登录后再继续使用扫描功能');
          // 登录过期是终态，重试只会把用户多晾 25 秒
          authErr.noRetry = true;
          authErr.authExpired = true;
          authErr.status = 401;
          throw authErr;
        }
        return resp;
      } catch (err) {
        if (err && err.noRetry) throw err;
        lastError = err;
        attempt += 1;
        if (Date.now() - connectStartedAt >= CONNECT_BUDGET_MS) break;
        await delay(Math.min(250 * Math.pow(1.5, attempt - 1), 2500));
      }
    }
  }

  if (lastResponse) return lastResponse;
  void lastError;
  const waited = Math.max(1, Math.round(CONNECT_BUDGET_MS / 1000));
  throw new Error(`无法连接扫描服务（已等待 ${waited} 秒），请稍后重试或重启应用`);
}

// 401 在 POST 上原先被 skipAuthExpiry 吞掉，作为普通响应体返回，
// 于是「点了按钮 → 登录过期」被各处写成「操作失败 / 失败：请先登录」。
// 现在默认与 GET/PATCH/DELETE 一致：401 抛 authExpired 错误，由调用方提示重新登录。
// 只有登录类接口要挡住 401（那是「密码错」不是「登录过期」），显式 skipAuthExpiry。
export async function apiPost(url, body, options = {}) {
  const resp = await authFetch(url, Object.assign({
    method: 'POST',
    body: JSON.stringify(body)
  }, options));
  const data = await parseJsonResponse(resp);
  if (data && typeof data === 'object') {
    data._status = resp.status;
    data._statusText = resp.statusText;
  }
  return data;
}

export async function apiGet(url) {
  const resp = await authFetch(url);
  const data = await parseJsonResponse(resp);
  if (data && typeof data === 'object') {
    data._status = resp.status;
    data._statusText = resp.statusText;
  }
  return assertReadable(resp, data);
}

export async function apiDelete(url) {
  const resp = await authFetch(url, { method: 'DELETE' });
  const data = await parseJsonResponse(resp);
  if (data && typeof data === 'object') {
    data._status = resp.status;
    data._statusText = resp.statusText;
  }
  return assertReadable(resp, data);
}

export async function apiPatch(url, body) {
  const resp = await authFetch(url, {
    method: 'PATCH',
    body: JSON.stringify(body)
  });
  const data = await parseJsonResponse(resp);
  if (data && typeof data === 'object') {
    data._status = resp.status;
    data._statusText = resp.statusText;
  }
  return assertReadable(resp, data);
}

// Public config
export function publicConfig() { return apiGet('/api/config'); }

// Auth
export function register(body) { return apiPost('/api/register', body, { skipAuthExpiry: true }); }
export function login(body) { return apiPost('/api/login', body, { skipAuthExpiry: true }); }
export function resetPassword(body) { return apiPost('/api/reset-password', body, { skipAuthExpiry: true }); }
export function confirmPasswordReset(body) { return apiPost('/api/auth/password-reset/confirm', body, { skipAuthExpiry: true }); }
export function resendVerification() { return apiPost('/api/auth/resend-verification', {}, { skipAuthExpiry: true }); }
export function verifyEmailToken(body) { return apiPost('/api/auth/verify-email', body, { skipAuthExpiry: true }); }
export function credits() { return apiGet('/api/me/credits'); }
export function usage(limit = 20, offset = 0) {
  return apiGet('/api/usage?limit=' + encodeURIComponent(limit) + '&offset=' + encodeURIComponent(offset));
}

// Notification settings
export function notifications() { return apiGet('/api/me/notifications'); }
export function saveNotifications(body) { return apiPost('/api/me/notifications', body); }

// Scan
export function scan(body) { return apiPost('/api/scan', body); }
export function history(limit = 50) { return apiGet('/api/history?limit=' + limit); }
export function deleteHistory() { return apiDelete('/api/history'); }
export function listScanTasks(status = '') { return apiGet('/api/scan/tasks' + (status ? '?status=' + encodeURIComponent(status) : '')); }
export function pauseScanTask(id) { return apiPost('/api/scan/tasks/' + encodeURIComponent(id) + '/pause', {}); }
export function resumeScanTask(id) { return apiPost('/api/scan/tasks/' + encodeURIComponent(id) + '/resume', {}); }
export function cancelScanTask(id) { return apiPost('/api/scan/tasks/' + encodeURIComponent(id) + '/cancel', {}); }
export function retryScanTask(id) { return apiPost('/api/scan/tasks/' + encodeURIComponent(id) + '/retry', {}); }
export function trend(url, limit = 30) {
  let q = '/api/trend?limit=' + limit;
  if (url) q += '&url=' + encodeURIComponent(url);
  return apiGet(q);
}
export function verifyFix(body) { return apiPost('/api/verify-fix', body); }

// Tickets
export function createTicket(body) { return apiPost('/api/fix-tickets', body); }
export function listTickets(status) {
  let q = '/api/fix-tickets';
  if (status) q += '?status=' + encodeURIComponent(status);
  return apiGet(q);
}
export function getTicket(id) { return apiGet('/api/fix-tickets/' + id); }
export function updateTicket(id, body) { return apiPatch('/api/fix-tickets/' + id, body); }
export function deleteTicket(id) { return apiDelete('/api/fix-tickets/' + id); }
export function exportTicket(id, format = 'markdown') {
  return authFetch('/api/fix-tickets/' + id + '/export?format=' + encodeURIComponent(format), {
    method: 'GET'
  });
}
export function listTicketCollaborators() { return apiGet('/api/fix-tickets/meta/collaborators'); }

// Assets
export function listAssets() { return apiGet('/api/assets'); }
export function createAsset(body) { return apiPost('/api/assets', body); }
export function updateAsset(id, body) { return apiPatch('/api/assets/' + id, body); }
export function deleteAsset(id) { return apiDelete('/api/assets/' + id); }

// Alerts
export function loadAlerts(page = 1, limit = 20, unreadOnly = false) {
  return apiGet('/api/alerts?page=' + page + '&limit=' + limit + '&unread_only=' + unreadOnly);
}
export function markAlertRead(id) { return apiPost('/api/alerts/' + id + '/read', {}); }
export function unreadAlertCount() { return apiGet('/api/alerts/unread-count'); }

// AI Advisor
// 注意：AI 状态查询统一走 main.js 里的 authFetch('/api/ai/status')。
// 这里曾导出一个 aiStatus() 调的是 '/api/ai-status'（少一个斜杠，且无任何调用方），
// 被 tree-shake 掉所以线上没暴露，但留着就是下一个坑，已删除。
export function aiAdvisor(body) { return apiPost('/api/ai-advisor', body, { skipAuthExpiry: true }); }

export function adminAuditLogs(limit = 50, offset = 0, action = '', filters = {}) {
  let q = '/api/admin/audit-logs?limit=' + encodeURIComponent(limit) + '&offset=' + encodeURIComponent(offset);
  if (action) q += '&action=' + encodeURIComponent(action);
  ['user_id', 'username', 'resource_type', 'resource_id', 'status', 'start_at', 'end_at'].forEach(function(key) {
    if (filters[key]) q += '&' + key + '=' + encodeURIComponent(filters[key]);
  });
  return apiGet(q);
}
export function adminAuditSummary() { return apiGet('/api/admin/audit-logs/summary'); }
export function adminDashboardStats(days = 30) {
  return apiGet('/api/admin/dashboard/stats?days=' + encodeURIComponent(days));
}
export async function adminAuditExport(filters = {}) {
  const q = new URLSearchParams(filters).toString();
  const resp = await authFetch('/api/admin/audit-logs/export' + (q ? '?' + q : ''), {
    skipAuthExpiry: true
  });
  const content = await resp.text();
  if (!resp.ok) {
    let message = '日志导出失败';
    try { message = JSON.parse(content).detail || message; } catch (e) {}
    throw new Error(message);
  }
  return { content, filename: 'audit-logs.csv' };
}

export function adminEmailLogs(limit = 50, offset = 0, emailType = '', status = '') {
  let q = '/api/admin/email-logs?limit=' + encodeURIComponent(limit) + '&offset=' + encodeURIComponent(offset);
  if (emailType) q += '&email_type=' + encodeURIComponent(emailType);
  if (status) q += '&status=' + encodeURIComponent(status);
  return apiGet(q);
}
export function adminUsers(query = '', role = '', active = '') {
  let q = '/api/admin/users?limit=100';
  if (query) q += '&query=' + encodeURIComponent(query);
  if (role) q += '&role=' + encodeURIComponent(role);
  if (active !== '') q += '&active=' + encodeURIComponent(active);
  return apiGet(q);
}
export async function adminUpdateUser(userId, body) {
  const resp = await authFetch('/api/admin/users/' + encodeURIComponent(userId), {
    method: 'PATCH',
    headers: { 'X-Admin-Confirm': 'CONFIRM' },
    body: JSON.stringify(body)
  });
  return parseJsonResponse(resp);
}

// SRC 报告导出 / 验证复现 / 反馈
export function exportSRCReport(body) {
  return authFetch('/api/report/src-export', {
    method: 'POST',
    body: JSON.stringify(body)
  });
}
export function verifyReproduce(body) { return apiPost('/api/finding/verify-reproduce', body); }
export function verifyPoc(body) { return apiPost('/api/finding/verify-poc', body); }
export function findingFeedback(body) { return apiPost('/api/finding/feedback', body); }
export function listFindingFeedback(scanId) {
  return apiGet('/api/finding/feedback?scan_id=' + encodeURIComponent(scanId));
}

// Billing
export function billingPlans() { return apiGet('/api/billing/plans'); }
export function createOrder(body) { return apiPost('/api/billing/order', body); }
export function getOrderStatus(transactionId) { return apiGet('/api/billing/order/' + encodeURIComponent(transactionId)); }
export function recharges(limit = 50, offset = 0) {
  return apiGet('/api/billing/recharges?limit=' + encodeURIComponent(limit) + '&offset=' + encodeURIComponent(offset));
}
