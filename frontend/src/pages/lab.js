/** CTF 靶场练习页：用产品自己的检测器挖"有标准答案"的漏洞。 */

import { apiGet, apiPost } from '../api.js';

let _inited = false;
let _challenges = [];
let _current = null;
let _findings = [];
let _checked = new Set(); // 玩家勾选的 finding 身份（type|name）

const DIFFICULTY_CLASS = { 入门: 'easy', 进阶: 'medium', 高级: 'hard' };

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function keyOf(f) {
  return (f.type || '') + '|' + (f.name || '');
}

export function init() {
  if (_inited) return;
  const refresh = document.getElementById('lab-refresh');
  if (!refresh) return;
  refresh.addEventListener('click', loadChallenges);
  _inited = true;
  loadChallenges();
  loadProgress();
}

async function loadChallenges() {
  const list = document.getElementById('lab-list');
  if (!list) return;
  list.textContent = '载入中…';
  try {
    const res = await apiGet('/api/lab/challenges');
    if (!res || !res.success) throw new Error(res && res.error);
    _challenges = res.data.challenges || [];
    renderChallenges();
    if (_challenges.length) selectChallenge(_challenges[0].id);
  } catch (e) {
    list.textContent = '加载失败：' + (e.message || '未知错误');
  }
}

function renderChallenges() {
  const list = document.getElementById('lab-list');
  if (!list) return;
  if (!_challenges.length) {
    list.innerHTML = '<p class="lab-empty">暂无关卡</p>';
    return;
  }
  list.innerHTML = _challenges
    .map(
      (c) => `
      <button class="lab-challenge ${_current === c.id ? 'selected' : ''}" data-id="${esc(c.id)}" onclick="window.labSelect('${esc(c.id)}')">
        <span class="lab-diff ${DIFFICULTY_CLASS[c.difficulty] || 'easy'}">${esc(c.difficulty)}</span>
        <span class="lab-ch-title">${esc(c.title)}</span>
        <span class="lab-ch-cat">${esc(c.category)}</span>
      </button>`
    )
    .join('');
}

async function selectChallenge(id) {
  _current = id;
  _checked = new Set();
  _findings = [];
  renderChallenges();
  const c = _challenges.find((x) => x.id === id);
  const desc = document.getElementById('lab-desc');
  if (desc && c) desc.textContent = c.description || '';
  const result = document.getElementById('lab-result');
  if (result) result.innerHTML = '<p class="lab-empty">点「开始扫描」让检测器分析这一关，先自己找找看。</p>';
  renderFindings();
  updateButtons();
}

async function runScan() {
  if (!_current) return;
  const status = document.getElementById('lab-status');
  const btn = document.getElementById('lab-scan-btn');
  if (status) status.textContent = '检测器中…';
  if (btn) btn.disabled = true;
  try {
    const res = await apiPost('/api/lab/scan', { challenge_id: _current, fixed: false });
    if (!res || !res.success) throw new Error(res && res.error);
    _findings = res.data.findings || [];
    renderFindings();
    if (status) status.textContent = `发现 ${_findings.length} 个问题——勾出你认为真实存在的，再提交答案。`;
    updateButtons();
  } catch (e) {
    if (status) status.textContent = '扫描失败：' + (e.message || '未知错误');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderFindings() {
  const box = document.getElementById('lab-findings');
  if (!box) return;
  if (!_findings.length) {
    box.innerHTML = '<p class="lab-empty">扫描后这里会列出 detector 的原始发现。</p>';
    return;
  }
  box.innerHTML = _findings
    .map((f) => {
      const k = keyOf(f);
      const on = _checked.has(k);
      return `<label class="lab-finding ${on ? 'checked' : ''}">
        <input type="checkbox" ${on ? 'checked' : ''} onchange="window.labToggle('${esc(k)}')">
        <span class="lab-sev ${esc(f.severity || 'info')}">${esc(f.severity || 'info')}</span>
        <span class="lab-f-name">${esc(f.name)}</span>
        <span class="lab-f-type">${esc(f.type)}</span>
      </label>`;
    })
    .join('');
}

function updateButtons() {
  const submit = document.getElementById('lab-submit-btn');
  const fix = document.getElementById('lab-fix-btn');
  if (submit) submit.disabled = _findings.length === 0;
  if (fix) fix.disabled = !_current;
}

async function submitAnswers() {
  if (!_current) return;
  const guesses = [..._checked].map((k) => {
    const idx = k.indexOf('|');
    return { type: k.slice(0, idx), name: k.slice(idx + 1) };
  });
  const status = document.getElementById('lab-status');
  if (status) status.textContent = '判分中…';
  try {
    const res = await apiPost('/api/lab/scan', {
      challenge_id: _current,
      fixed: false,
      guesses,
    });
    if (!res || !res.success) throw new Error(res && res.error);
    renderGrade(res.data);
    if (status) status.textContent = '判分完成';
    await apiPost('/api/lab/progress', {
      challenge_id: _current,
      guessed: true,
      score: (res.data.player || {}).score || 0,
    });
    loadProgress();
  } catch (e) {
    if (status) status.textContent = '判分失败：' + (e.message || '未知错误');
  }
}

function renderGrade(data) {
  const box = document.getElementById('lab-result');
  if (!box) return;
  const p = data.player || {};
  const score = p.score ?? 0;
  const cls = score >= 80 ? 'good' : score >= 50 ? 'mid' : 'bad';
  const items = (section, title, list) =>
    list && list.length
      ? `<div class="lab-grade-group"><h4>${title}</h4><ul>${list
          .map((x) => `<li>${esc(x.name)}</li>`)
          .join('')}</ul></div>`
      : '';
  box.innerHTML = `
    <div class="lab-score ${cls}">${score}<span>分</span></div>
    <p class="lab-score-note">找对 ${p.correct || 0}/${p.total || 0} · 漏报 ${p.missed || 0} · 误报 ${p.wrong || 0}</p>
    ${items('correct', '✓ 找对了', p.correct_items)}
    ${items('missed', '✗ 漏掉了', p.missed_items)}
    ${items('wrong', '! 报错了', p.wrong_items)}
    <div class="lab-lesson"><strong>要点</strong><p>${esc(data.lesson || '')}</p></div>`;
}

async function verifyFix() {
  if (!_current) return;
  const status = document.getElementById('lab-status');
  if (status) status.textContent = '复测修复版…';
  try {
    const res = await apiPost('/api/lab/scan', { challenge_id: _current, fixed: true });
    if (!res || !res.success) throw new Error(res && res.error);
    const d = res.data;
    const box = document.getElementById('lab-result');
    if (box) {
      box.innerHTML = `
        <div class="lab-fix-result ${d.passed ? 'passed' : 'failed'}">
          ${d.passed ? '✓ 修复验证通过' : '✗ 仍有漏洞未消除'}
        </div>
        <p class="lab-score-note">修复前 ${d.total} 个预期漏洞，复测后剩余 ${d.hit} 个；已消除 ${d.miss} 个。</p>
        ${d.hit ? `<div class="lab-grade-group"><h4>仍未消除</h4><ul>${d.hits
          .map((x) => `<li>${esc(x.name)}</li>`)
          .join('')}</ul></div>` : ''}
        ${d.extras && d.extras.length ? `<div class="lab-grade-group"><h4>修复版新问题</h4><ul>${d.extras
          .map((x) => `<li>${esc(x.name)}</li>`)
          .join('')}</ul></div>` : ''}
        <div class="lab-lesson"><strong>要点</strong><p>${esc(d.lesson || '')}</p></div>`;
    }
    if (status) status.textContent = d.passed ? '修复版已验证' : '修复版仍有遗漏';
  } catch (e) {
    if (status) status.textContent = '复测失败：' + (e.message || '未知错误');
  }
}

async function loadProgress() {
  const box = document.getElementById('lab-progress');
  if (!box) return;
  try {
    const res = await apiGet('/api/lab/progress');
    if (!res || !res.success) return;
    const p = res.data || {};
    box.textContent = `已通关 ${p.completed || 0}/${_challenges.length || '?'} · 平均分 ${p.average_score || 0}`;
  } catch {
    // 进度读取失败不影响练习
  }
}

export function toggle(k) {
  if (_checked.has(k)) _checked.delete(k);
  else _checked.add(k);
  renderFindings();
}

export function select(id) {
  selectChallenge(id);
}

export function scan() {
  return runScan();
}

export function submit() {
  return submitAnswers();
}

export function fix() {
  return verifyFix();
}

// 挂到 window 供 onclick 调用（页面模板用内联事件，与现有页面一致）
if (typeof window !== 'undefined') {
  window.labSelect = (id) => selectChallenge(id);
  window.labToggle = (k) => toggle(k);
  window.labScan = () => runScan();
  window.labSubmit = () => submitAnswers();
  window.labFix = () => verifyFix();
  window.labRefresh = () => loadChallenges();
}
