# 白屏排查：窗口起来了、界面却是白的

桌面壳（Tauri + WebView2）启动后窗口标题正常、进程也活着，但内容区一片白，
后端 `/health/live` 还能返回 200。这种情况不是「后端没起来」，而是**前端根本没被渲染**。
本文记录 12.3.1 实机排查得到的确定结论与可复现的判定方法。

## 一、先分清三种白屏

| 现象 | 后端 8011 | 页面 URL | 含义 |
|---|---|---|---|
| 白屏 + 后端没起 | 连不上 | — | sidecar 没拉起，看 `vuln-sentinel-shell.log` 里的候选路径 |
| 白屏 + 后端正常 + 页面 `about:blank` | 200 | `about:blank` | **WebView2 渲染进程没起来**（本文重点） |
| 白屏 + 后端正常 + 页面是 `tauri://localhost` | 200 | `tauri://localhost` | 前端 JS 出错，看 WebView2 控制台 |

判定页面 URL 的方法见第二节。

## 二、三分钟拿到判定

### 1. 带调试端口启动

```powershell
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = "--remote-debugging-port=9333"
& "$env:LOCALAPPDATA\Vuln Sentinel\vuln-sentinel-desktop.exe"
```

### 2. 读页面状态

```powershell
Invoke-RestMethod "http://127.0.0.1:9333/json/list" | Select-Object type, url, title
```

- `url=''` 或 `url='about:blank'` → 渲染进程没起来，走第三节；
- `url='http://tauri.localhost/'`、`title='Vuln Sentinel 12.3.1'` → 前端已加载，问题在前端代码。

本仓库也带了脚本版，一步到位：

```bash
python scripts/dev_webview_matrix.py   # 用不同浏览器参数各起一遍，直接给出 URL 对照
```

## 三、根因：渲染进程被安全软件拦掉

12.3.1 在装机环境（Windows 11 + 火绒 HIPS）上的实测链路：

1. 后端正常：`/health/live` → `{"status":"alive"}`，`/api/version` → `12.3.1`；
2. 窗口存在、标题正常：`Vuln Sentinel 安全体检`；
3. CDP 只有 `page url=''`，`Runtime.evaluate` 直接超时——**连 JS 上下文都不存在**；
4. 进程树里没有本应用派生的 `msedgewebview2.exe --type=renderer`；
5. 换成 `--no-sandbox` 后**同一台机器立刻正常渲染**（页面 URL 变成 `http://tauri.localhost/`，截图里侧边栏、首页卡片全部出现）。

结论：**WebView2 的渲染进程沙箱在这台机器上起不来**，页面停在初始空白页。
这是安全软件（本机为火绒 HIPS）对无签名程序的子进程拦截，不是壳的代码缺陷。

同时这也解释了另一个现象：Tauri 的 `setup` 钩子在这台机器上一直不执行。
webview 创建是卡在 `Builder` 阶段完成的，创建不返回，事件循环就没起来，
`setup` 自然也不会被调用——阶段标记停在 `backend-started-in-main` 就是这个意思。

### 两种处理方式

1. **正规做法：放行程序**（推荐）
   火绒：安全工具 → 信任区 → 添加程序 → 选
   `%LOCALAPPDATA%\Vuln Sentinel\vuln-sentinel-desktop.exe`。
   放行后**不需要**任何兼容参数，正常启动即可看到界面。
2. **兼容做法：关掉渲染沙箱**
   ```powershell
   $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = "--no-sandbox"
   ```
   能立刻渲染，但等于放弃渲染进程这一层纵深防御，只建议在确认放行不了时临时用。

12.3.2 起壳自己会处理这件事，见第四节。

## 四、12.3.2 的自动兜底

- 启动 20 秒仍未进入 `setup`（判断依据是进程内 `SETUP_ENTERED` 原子标志，不是猜测），
  就认定 webview 被拦：写标记文件 `%TEMP%\vs-webview-blocked.flag`，
  **自动以兼容模式重启自身**（新实例带 `--no-sandbox`，旧实例退出）。
  用户只看到一次自动重启，不需要手动再点一次。
- 重启出来的新实例会先等 2 秒再碰 WebView2（`VS_RELAUNCH_DELAY_MS` 可调）。
  WebView2 的用户数据目录同一时间只认一个进程，父进程还占着目录时新实例建 webview
  会直接失败——现象和原来的白屏完全一样，白做一次自动重启。等父进程 `exit` 干净再起即可。
- 兼容模式下仍然失败，才弹一个**原生**提示框，让用户去加白名单——此时页面用不了，
  只能借系统对话框把话说清楚。
- 非兼容模式下启动成功会删掉标记，恢复正常沙箱。
- 无人值守环境可以用 `VS_SILENT_PROMPT=1` 关掉弹窗、用 `VS_DISABLE_RELAUNCH=1` 关掉自动重启。
- 本机验收脚本：`scripts/dev_verify_autorelaunch.py`。它清掉旧标记后启动应用，等看门狗写标记并确认壳日志里有自动重启，
  再用 CDP 确认页面已渲染、取页面截图统计白像素，最后核对 `/api/version` 与 `GET /api/config`。
  12.3.2 在这台机器上跑出的结果是：21 秒触发、页面标题 `Vuln Sentinel 12.3.2`、白像素 0%（全通过）。

## 五、CI 里的同名校验

`scripts/verify_windows_installer.ps1` 现在除了后端健康检查，还要确认**前端 JS 真的跑起来了**。

判据不是 CDP，而是后端日志里有没有出现 `GET /api/config`：白屏时页面里没有可执行的 JS 上下文，
这条请求根本不会发生；反过来只要它出现，就说明页面确实加载并执行到了 `publicConfig()`。
CDP 的 `/json/list` 采样只作为失败时的诊断信息（打 URL、标题、webview 子进程数、阶段标记）。

判定分两层：

| 情况 | 结论 |
|---|---|
| 出现 `GET /api/config` | 通过 |
| 页面已经导航到 `http://tauri.localhost` 但没有该请求 | **真缺陷，判红** |
| 连导航都没有（CDP 里没有 tauri 页面目标） | 该环境起不来 WebView2，打环境诊断后跳过 |

第三层是必要的：GitHub 托管的 Windows runner 上 WebView2 完全起不来（CDP 端口都不监听），
把它当产品缺陷判红只会一直红。脚本还会按「默认模式 45 秒 → 写标记重启 → 兼容模式 45 秒」两段跑，
顺带验证壳自己的自动兜底真的能把界面拉起来。

这条检查存在的原因很直接：12.3.1 的安装包在 CI 上「安装 → 启动 → 后端就绪 → 注册登录 → 升级 → 卸载」
全部通过，装出来的却是白屏——因为旧脚本只验后端，不验前端。

## 六、常见误判

- **「后端没监听」≠ 后端没起**：本机若装了代理/安全过滤驱动，连一个没人监听的本地端口
  也可能被接住，`connect` 成功但服务不存在。壳因此改成只认 `/health/live` 的 200。
- **「setup 不执行」不是玄学**：它总是伴随 webview 创建卡死出现，两者是同一件事。
- **换安装目录/换解包布局都不会好**：壳卡在 webview 创建，与安装路径无关（已用
  `D:\vuln-sentinel\_smoke\win-install` 和 `%LOCALAPPDATA%\Vuln Sentinel` 两处验证）。
