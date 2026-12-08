/** CTF 靶场练习页：用产品自己的检测器挖"有标准答案"的漏洞。 */

import { apiGet, apiPost } from '../api.js';

let _inited = false;
let _challenges = [];
let _current = null;
let _findings = [];
// 每关历史最高分（challenge_id -> best_score），用来在关卡列表上标通关状态
let _progress = {};
// 玩家勾选的 finding 下标。早前用 "type|name" 拼字符串再塞进内联 onchange，
// 而 esc() 不转义单引号——名字里带 ' 的发现（如 Cookie 'sid' 安全属性不足）
// 会直接把内联 JS 打断成语法错误，勾选框点了没反应，那一关永远拿不满分。
// 现在只认下标，配合事件委托，绕开所有转义问题。
let _checked = new Set();

const DIFFICULTY_CLASS = { 入门: 'easy', 进阶: 'medium', 高级: 'hard' };

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setStatus(text, tone) {
  const el = document.getElementById('lab-status');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('ok', 'bad');
  if (tone) el.classList.add(tone);
}

export function init() {
  if (_inited) return;
  const refresh = document.getElementById('lab-refresh');
  if (!refresh) return;
  refresh.addEventListener('click', loadChallenges);

  // 关卡与发现都用事件委托，模板里不放任何拼接出来的内联事件参数
  const list = document.getElementById('lab-list');
  if (list) {
    list.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-id]');
      if (btn) selectChallenge(btn.dataset.id);
    });
  }
  const box = document.getElementById('lab-findings');
  if (box) {
    box.addEventListener('change', (ev) => {
      const input = ev.target.closest('input[data-idx]');
      if (input) toggle(Number(input.dataset.idx));
    });
  }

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

function renderOverview() {
  const total = _challenges.length;
  const ids = Object.keys(_progress);
  const done = total ? ids.filter((id) => _challenges.some((c) => c.id === id)).length : ids.length;
  const doneEl = document.getElementById('lab-done');
  if (doneEl) doneEl.textContent = total ? `${done}/${total}` : `${done}/?`;
  const fill = document.getElementById('lab-prog-fill');
  if (fill && total) {
    fill.style.width = Math.round((done / total) * 100) + '%';
    fill.classList.toggle('full', done >= total);
  }
  const avg = document.getElementById('lab-avg');
  if (avg) {
    const scores = ids.map((id) => _progress[id]).filter((n) => Number.isFinite(n));
    avg.textContent = String(
      scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
    );
  }
}

function renderChallenges() {
  const list = document.getElementById('lab-list');
  if (!list) return;
  if (!_challenges.length) {
    list.innerHTML = '<p class="lab-empty">暂无关卡</p>';
    renderOverview();
    return;
  }
  list.innerHTML = _challenges
    .map((c) => {
      const best = _progress[c.id];
      const passed = Number.isFinite(best);
      const state = passed
        ? `<span class="lab-ch-state" title="最高分">${best}</span>`
        : '<span class="lab-ch-state todo">未通关</span>';
      return `
      <button class="lab-challenge ${_current === c.id ? 'selected' : ''}" data-id="${esc(c.id)}">
        <span class="lab-diff ${DIFFICULTY_CLASS[c.difficulty] || 'easy'}">${esc(c.difficulty)}</span>
        <span class="lab-ch-body">
          <span class="lab-ch-title" title="${esc(c.title)}">${esc(c.title)}</span>
          <span class="lab-ch-cat">${esc(c.category)}</span>
        </span>
        ${state}
      </button>`;
    })
    .join('');
  renderOverview();
}

async function selectChallenge(id) {
  _current = id;
  _checked = new Set();
  _findings = [];
  renderChallenges();
  const c = _challenges.find((x) => x.id === id);
  const title = document.getElementById('lab-current-title');
  if (title) title.textContent = c ? c.title : '选择关卡';
  const cat = document.getElementById('lab-current-cat');
  if (cat) cat.textContent = c ? c.category || '' : '';
  const desc = document.getElementById('lab-desc');
  if (desc && c) desc.textContent = c.description || '';
  const result = document.getElementById('lab-result');
  if (result) result.innerHTML = '<p class="lab-empty">提交答案后显示得分、漏报误报与要点讲解。</p>';
  setStatus('选好关卡后点「开始扫描」。');
  renderFindings();
  updateButtons();
}

async function runScan() {
  if (!_current) return;
  const btn = document.getElementById('lab-scan-btn');
  setStatus('检测器中…');
  if (btn) btn.disabled = true;
  try {
    const res = await apiPost('/api/lab/scan', { challenge_id: _current, fixed: false });
    if (!res || !res.success) throw new Error(res && res.error);
    _findings = res.data.findings || [];
    _checked.clear();
    renderFindings();
    setStatus(`检测器报了 ${_findings.length} 条——勾出你认为真实存在的，再提交答案。`);
    updateButtons();
  } catch (e) {
    setStatus('扫描失败：' + (e.message || '未知错误'), 'bad');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function renderFindings() {
  const box = document.getElementById('lab-findings');
  if (!box) return;
  if (!_findings.length) {
    box.innerHTML = '<p class="lab-empty">点「开始扫描」，检测器会把这一关的可疑项全列在这里。</p>';
    return;
  }
  box.innerHTML = _findings
    .map((f, i) => {
      const on = _checked.has(i);
      return `<label class="lab-finding ${on ? 'checked' : ''}">
        <input type="checkbox" data-idx="${i}" ${on ? 'checked' : ''}>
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
  if (!_findings.length) return;
  const guesses = [..._checked]
    .sort((a, b) => a - b)
    .map((i) => _findings[i])
    .filter(Boolean)
    .map((f) => ({ type: f.type || '', name: f.name || '' }));
  setStatus('判分中…');
  try {
    const res = await apiPost('/api/lab/scan', {
      challenge_id: _current,
      fixed: false,
      guesses,
    });
    if (!res || !res.success) throw new Error(res && res.error);
    renderGrade(res.data);
    const score = (res.data.player || {}).score || 0;
    setStatus(
      score >= 100 ? `满分 ${score}——这一关的漏洞全被你挑出来了。` : `得 ${score} 分，看看下面漏了什么。`,
      score >= 100 ? 'ok' : score >= 60 ? '' : 'bad'
    );
    if (score > 0) {
      await apiPost('/api/lab/progress', {
        challenge_id: _current,
        guessed: true,
        score,
      });
      loadProgress();
    }
  } catch (e) {
    setStatus('判分失败：' + (e.message || '未知错误'), 'bad');
  }
}

function renderGrade(data) {
  const box = document.getElementById('lab-result');
  if (!box) return;
  const p = data.player || {};
  const score = p.score ?? 0;
  const cls = score >= 80 ? 'good' : score >= 50 ? 'mid' : 'bad';
  const items = (title, list, tone) =>
    list && list.length
      ? `<div class="lab-grade-group ${tone}"><h4>${title}</h4><ul>${list
          .map((x) => `<li>${esc(x.name)}</li>`)
          .join('')}</ul></div>`
      : '';
  box.innerHTML = `
    <div class="lab-grade-head">
      <div class="lab-score ${cls}">${score}<span>分</span></div>
      <p class="lab-score-note">找对 ${p.correct || 0}/${p.total || 0} · 漏报 ${p.missed || 0} · 误报 ${p.wrong || 0}</p>
    </div>
    ${items('✓ 找对了', p.correct_items, 'ok')}
    ${items('✗ 漏掉了', p.missed_items, 'bad')}
    ${items('! 报错了', p.wrong_items, 'warn')}
    <div class="lab-lesson"><strong>要点</strong><p>${esc(data.lesson || '')}</p></div>`;
}

async function verifyFix() {
  if (!_current) return;
  setStatus('复测修复版…');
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
        ${d.hit ? `<div class="lab-grade-group bad"><h4>仍未消除</h4><ul>${d.hits
          .map((x) => `<li>${esc(x.name)}</li>`)
          .join('')}</ul></div>` : ''}
        ${d.extras && d.extras.length ? `<div class="lab-grade-group warn"><h4>修复版新问题</h4><ul>${d.extras
          .map((x) => `<li>${esc(x.name)}</li>`)
          .join('')}</ul></div>` : ''}
        <div class="lab-lesson"><strong>要点</strong><p>${esc(d.lesson || '')}</p></div>`;
    }
    setStatus(
      d.passed ? '复测通过：漏洞已全部消除。' : `复测未通过：还剩 ${d.hit} 条。`,
      d.passed ? 'ok' : 'bad'
    );
  } catch (e) {
    setStatus('复测失败：' + (e.message || '未知错误'), 'bad');
  }
}

async function loadProgress() {
  try {
    const res = await apiGet('/api/lab/progress');
    if (!res || !res.success) return;
    const p = res.data || {};
    _progress = {};
    (p.items || []).forEach((it) => {
      if (it && it.challenge_id) _progress[it.challenge_id] = Number(it.best_score) || 0;
    });
    renderChallenges();
  } catch {
    // 进度读取失败不影响练习
  }
}

export function toggle(idx) {
  if (!Number.isInteger(idx)) return;
  if (_checked.has(idx)) _checked.delete(idx);
  else _checked.add(idx);
  // 只改被点的那一行，不重建整个列表——避免滚动位置和焦点被重置
  const box = document.getElementById('lab-findings');
  const input = box && box.querySelector(`input[data-idx="${idx}"]`);
  if (!input) {
    renderFindings();
    return;
  }
  input.checked = _checked.has(idx);
  const label = input.closest('.lab-finding');
  if (label) label.classList.toggle('checked', input.checked);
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

// 挂到 window 供页面模板的内联事件调用（与现有页面保持一致的写法）
if (typeof window !== 'undefined') {
  window.labSelect = (id) => selectChallenge(id);
  window.labToggle = (idx) => toggle(Number(idx));
  window.labScan = () => runScan();
  window.labSubmit = () => submitAnswers();
  window.labFix = () => verifyFix();
  window.labRefresh = () => loadChallenges();
}
