/** 通知设置：个人页与设置弹层共用一份。
 *
 * 这两处原先各有一份逐字相同的实现，而且都是裸 fetch('/api/me/notifications')：
 * 不走 api.js 的多 base 候选与连接重试，401 时既不清 token 也不提示，
 * load 连 catch 都没有——桌面端 sidecar 冷启动时表单会一直空着，用户无从判断。
 */

import { notifications, saveNotifications, isLoggedIn, isAuthExpired } from '../api.js';
import { showToast } from './Toast.js';

function fillForm(data) {
  let emailEl = document.getElementById('notify-email-input');
  let webhookEl = document.getElementById('notify-webhook-input');
  let thresholdEl = document.getElementById('notify-threshold-select');
  if (emailEl) emailEl.value = data.email || '';
  if (webhookEl) webhookEl.value = data.webhook || '';
  if (thresholdEl) thresholdEl.value = data.threshold || 'high';
}

export function loadNotificationSettings() {
  // 未登录时表单保持空白即可，不要弹「读取失败」——本来就没有可读的设置
  if (!isLoggedIn()) return;
  notifications().then(function (data) {
    if (!data || !data.success) return;
    fillForm(data);
  }).catch(function (e) {
    // 401 是登录过期，要明确说一句；原先这里先 return，导致提示分支永远走不到
    if (isAuthExpired(e)) { showToast('登录后可查看通知设置', 'warn'); return; }
    showToast('读取通知设置失败: ' + (e.message || '网络错误'), 'error');
  });
}

export function saveNotificationSettings() {
  if (!isLoggedIn()) {
    showToast('请先登录后再保存通知设置', 'warn');
    return;
  }
  let email = (document.getElementById('notify-email-input') || {}).value || '';
  let webhook = (document.getElementById('notify-webhook-input') || {}).value || '';
  let threshold = (document.getElementById('notify-threshold-select') || {}).value || 'high';
  saveNotifications({
    email: email.trim(),
    webhook: webhook.trim(),
    threshold: threshold
  }).then(function (data) {
    if (data && data.success) {
      showToast('通知设置已保存', 'success');
      return;
    }
    showToast((data && (data.error || data.detail)) || '保存失败', 'error');
  }).catch(function (e) {
    showToast(isAuthExpired(e) ? '登录已过期，请重新登录后再保存' : '保存失败: ' + (e.message || '网络错误'), 'error');
  });
}
