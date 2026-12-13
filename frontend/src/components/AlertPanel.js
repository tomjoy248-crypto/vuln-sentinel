/** 告警面板：设置弹层（main.js）与个人页（profile.js）共用同一套渲染。
 *
 * 这两个页面原先各有一份逐字相同的 loadAlerts / markAlertRead /
 * markAllAlertsRead / updateAlertBadge，且都绕过 api.js 直接 fetch。
 * 改提示文案时只改一处、另一处不动的情况已经发生过，所以收成一份。
 */

import {
  loadAlerts as apiLoadAlerts,
  markAlertRead as apiMarkAlertRead,
  unreadAlertCount,
  isLoggedIn,
  isAuthExpired
} from '../api.js';
import { escapeHtml } from '../utils.js';
import { showToast, showActionError } from './Toast.js';

/** 渲染告警列表到 #alerts-list（两个页面都是这个容器） */
export function loadAlerts(page) {
  page = page || 1;
  let listEl = document.getElementById('alerts-list');
  if (!listEl) return;
  listEl.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary)">正在读取告警...</div>';
  apiLoadAlerts(page, 20, false)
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
      listEl.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary)">'
        + (isAuthExpired(e) ? '登录后可查看告警记录' : '读取失败')
        + '</div>';
    });
}

export function markAlertRead(alertId, ev) {
  if (ev) ev.stopPropagation();
  apiMarkAlertRead(alertId)
    .then(function(data) {
      if (data.success) { loadAlerts(); updateAlertBadge(); }
    })
    .catch(function(e) { showActionError(e, '标记已读失败'); });
}

export function markAllAlertsRead() {
  apiLoadAlerts(1, 100, false)
    .then(function(data) {
      let alerts = data.alerts || [];
      let unread = alerts.filter(function(a) { return !a.is_read; });
      if (unread.length === 0) { showToast('没有未读告警'); return; }
      let done = 0;
      unread.forEach(function(a) {
        apiMarkAlertRead(a.id)
          .then(function() { done++; if (done >= unread.length) { loadAlerts(); updateAlertBadge(); showToast('已全部标记为已读'); } })
          .catch(function(e) { showActionError(e, '标记已读失败'); });
      });
    })
    // 外层这一句不能省：token 过期时第一个 GET 就抛，没有 catch 就是一条
    // 未处理的 Promise 拒绝——用户点了「全部已读」什么反应都没有。
    .catch(function(e) { showActionError(e, '标记已读失败'); });
}

export function updateAlertBadge() {
  if (!isLoggedIn()) {
    let badge = document.getElementById('nav-alert-badge');
    if (badge) badge.style.display = 'none';
    return;
  }
  unreadAlertCount()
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
    })
    .catch(function() {
      // 角标失败要静默：它挂在导航上，抛错会打断当前页面
      let badge = document.getElementById('nav-alert-badge');
      if (badge) badge.style.display = 'none';
    });
}
