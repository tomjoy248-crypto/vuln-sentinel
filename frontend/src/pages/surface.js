/** 攻击面测绘页：子域 / 端口 / 服务指纹 / 敏感路径 */

import { apiPost, isAuthExpired } from '../api.js';
import { extractError } from '../utils.js';

let _inited = false;

export function init() {
  if (_inited) return;
  const btn = document.getElementById('sf-run');
  if (!btn) return;
  btn.addEventListener('click', onRun);
  _inited = true;
}

async function onRun() {
  const url = document.getElementById('sf-url').value.trim();
  const authorized = document.getElementById('sf-auth').checked;
  const status = document.getElementById('sf-status');
  const btn = document.getElementById('sf-run');
  if (!url) {
    status.textContent = '请输入目标 URL';
    return;
  }
  btn.disabled = true;
  btn.textContent = '测绘中…';
  status.textContent = '正在探测子域、端口与敏感路径（可能需要数秒）…';
  try {
    const res = await apiPost('/api/attack-surface/scan', { url, authorized });
    if (res && res.success) {
      render(res.surface);
      const errs = (res.surface.errors || []).length;
      status.textContent = errs ? `测绘完成（${errs} 项跳过）` : '测绘完成';
    } else {
      // 后端 401 返回的是 {detail:"请先登录"}，只读 res.error 会得到「未知错误」
      status.textContent = '失败：' + (extractError(res) || '未知错误');
    }
  } catch (e) {
    status.textContent = isAuthExpired(e)
      ? '登录已过期，请重新登录后再测绘'
      : '请求失败：' + (e && e.message ? e.message : '网络错误');
  } finally {
    btn.disabled = false;
    btn.textContent = '开始测绘';
  }
}

function render(s) {
  document.getElementById('sf-result').style.display = 'block';
  // 有结果就把「测绘范围」说明收起来，避免结果下面还挂着一屏介绍
  const about = document.getElementById('sf-about');
  if (about) about.style.display = 'none';

  const sub = document.getElementById('sf-sub');
  document.getElementById('sf-cnt-sub').textContent = s.summary.subdomain_count;
  sub.innerHTML = (s.subdomains || []).length
    ? s.subdomains.map((x) => `<div class="sf-row-item"><span>${esc(x.name)}</span><span class="sf-tag">${esc(x.source)}${x.ip ? ' · ' + esc(x.ip) : ''}</span></div>`).join('')
    : '<div class="sf-empty">未发现子域</div>';

  const open = (s.ports || []).filter((p) => p.open);
  const port = document.getElementById('sf-port');
  document.getElementById('sf-cnt-port').textContent = s.summary.open_port_count;
  port.innerHTML = open.length
    ? open.map((p) => `<div class="sf-row-item"><span>${p.port}/${esc(p.service)}</span><span class="sf-tag open">open</span></div>`).join('')
    : '<div class="sf-empty">无常见端口开放</div>';

  const path = document.getElementById('sf-path');
  document.getElementById('sf-cnt-path').textContent = s.summary.exposed_path_count;
  path.innerHTML = (s.paths || []).length
    ? s.paths.map((p) => `<div class="sf-row-item"><span>${esc(p.path)}</span><span class="sf-tag">${p.status}</span></div>`).join('')
    : '<div class="sf-empty">无敏感路径暴露</div>';

  const fp = document.getElementById('sf-fp');
  const fps = (s.ports || []).filter((p) => p.fingerprint);
  fp.innerHTML = fps.length
    ? fps.map((p) => `<div class="sf-row-item"><span>:${p.port}</span><span>${esc(p.fingerprint.server || '')} ${esc(p.fingerprint.title || '')}</span></div>`).join('')
    : '<div class="sf-empty">无指纹信息</div>';
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
