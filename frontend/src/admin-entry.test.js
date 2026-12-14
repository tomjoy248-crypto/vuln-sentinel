import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');

describe('管理员入口（刷新后仍可见）', () => {
  it('main.js 的 updateAuthUI 必须同步 #admin-logs-menu 的显示', () => {
    const main = read('src/main.js');
    const start = main.indexOf('function updateAuthUI()');
    expect(start, 'main.js 里找不到 updateAuthUI').toBeGreaterThan(-1);
    // 取到函数结束前的一段就够，避免整文件匹配到别处的同名 id
    const body = main.slice(start, start + 2600);

    expect(body).toContain("document.getElementById('admin-logs-menu')");
    expect(body).toContain("systemRole === 'admin' ? 'flex' : 'none'");
    // 未登录分支要能关掉，否则退出登录后管理员入口还挂着
    expect(body).toContain("adminMenuOut.style.display = 'none'");

    // 依赖的角色读取函数必须真的从 api.js 导入，否则运行时报 undefined
    expect(main).toContain('getSystemRole,');
    expect(main).toContain('getRole,');
  });

  it('设置显隐只认 vs_system_role，不认团队角色 vs_role', () => {
    const api = read('src/api.js');
    expect(api).toContain("localStorage.getItem('vs_system_role')");
    // 团队管理员（role=admin）不等于系统管理员，不能因此露出用户管理入口
    const main = read('src/main.js');
    const start = main.indexOf('function updateAuthUI()');
    const body = main.slice(start, start + 2600);
    expect(body).not.toContain("getRole() === 'admin' ? 'flex'");
  });

  it('切到管理员/任务 tab 时必须真的拉数据', () => {
    const main = read('src/main.js');
    const start = main.indexOf('function showProfileTab(tab)');
    expect(start, 'main.js 里找不到 showProfileTab').toBeGreaterThan(-1);
    const body = main.slice(start, start + 1400);

    // 只切 display 不加载 → 页面永远停在「正在读取用户…」/「正在读取任务…」
    expect(body).toContain("if (tab === 'admin-logs') loadAdminLogs();");
    expect(body).toContain("if (tab === 'scan-tasks') loadScanTasks();");

    // 这两个函数在 pages/profile.js，必须导入，否则运行时报 ReferenceError
    expect(main).toContain('loadAdminLogs, loadScanTasks');
    const profile = read('src/pages/profile.js');
    expect(profile).toContain('  loadScanTasks,');
  });
});
