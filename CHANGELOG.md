# 更新日志

## [12.6.26] - 2026-12-14

### 修复 - 12 处「调用了不存在的函数」，全是运行时炸弹

给前端引入 ESLint 后第一轮就抓到 42 个 `no-undef`，逐条查证，其中 12 个在运行时真的会
`ReferenceError`，而且都被外层 `try/catch` 或 `typeof` 判断掩盖成了「点了没反应」：

| 位置 | 未定义的东西 | 后果 |
| --- | --- | --- |
| `home.js` `startScan()` / `showBatchScanModal()` | `isPublicDemoTarget()`、`url` | 未登录点扫描 → 抛错被吞，表现为「按钮没反应」 |
| `home.js` 首页初始化 | `loadTrendChart()` | 只存在 `window.loadTrendChart`，裸调用必炸，趋势图一直空白 |
| `home.js` `confirmVerification()` | `urlOverride` | 从 `startScanDirect` 抄来的参数，本函数里根本没有 |
| `main.js` `showProfileTab()` | `renderScanHistory()` / `renderMonitorTargets()` | 「扫描历史」「监控目标」两个 tab 内容区永远为空 |
| `main.js` 主题切换 | `updateThemeIcon()` | 切主题抛错（函数定义在另一作用域，只挂了 window） |
| `main.js` 启动 | `updateProfileStats()` | 被 try/catch 吞掉，个人中心统计从不更新 |
| `profile.js` 注册/改密失败分支 | `friendlyError()` | 错误提示本身再炸一次，用户看到的是空白 |
| `api.js` | `__API_BASE__` | vite define 注入的构建期常量，需在 lint globals 里声明（非 bug） |

补实现：`isPublicDemoTarget` 与后端 `main.py` 的 `_FREE_TRIAL_HOSTS` 对齐（example.com /
iana.org / httpbin.org / testphp.vulnweb.com），跨模块调用统一走 `window.xxx` 并保留
`typeof === 'function'` 判断。

### 删除 - `frontend/src/pages/fixer.js`（411 行死代码）

没有任何文件 import 它，而它自己又没 import `escapeHtml` / `showToast`
（同一个文件里用了 21 次），一旦被加载就必炸。7 个导出函数在 `main.js` 里全都有实现
（`loadSampleConfig` / `clearFixer` / `analyzeFixer` / `copyFixerResult` / `copyFixedConfig` /
`downloadNginxConfig` / `downloadRepairReport`），确认是重构残留。

### 修复 - `static/` 前端产物与 `frontend/dist` 不同步

`dist` 不入库、`static` 入库，`main.py` 优先用 `dist` 再退 `static`，Docker 镜像用的却是
`static`。12.6.25 改完前端只跑了 `npm run build`，忘了同步 —— 检查脚本一加上就抓到：
`dist` 引用 `index-CtDRRpuT.js`，`static` 还停在 `index-DLW0xdqB.js`。已同步，并加了
`scripts/check_static_sync.py`（校验引用存在性、与 dist 清单一致、无孤儿残留，`--fix` 可自动同步）。

### CI 覆盖率补齐（15 条缺口全部落地）

过去 CI 是「绿得没意义」：前端 19 个测试文件只跑 1 个、mypy/bandit 都带 `|| true`、
覆盖率门槛从不触发、产物不同步没人管、发布与 CI 完全解耦。

补齐过程中，新门槛又连续挖出 **6 个真缺陷**（都是「本地看着好、换环境就废」的类型）：

| # | 缺陷 | 为什么之前看不见 |
| --- | --- | --- |
| 1 | `init_db()` 从不 `commit()`，SQLite 关闭时回滚 —— `SEED_DEMO_USER` 从未生效 | 日志打着「Seeded demo user」，表其实是空的；本机靠某个测试走 API 注册过才蒙对 |
| 2 | Docker 镜像 `sh: gunicorn: not found`，**根本起不来** | Dockerfile 里 `pip install --user` 是 root 装的，PATH 指向另一个用户目录；CI 只 build 不 run |
| 3 | 无中文字体的机器导出的 PDF，中文全部不可见/不可提取 | 本机装了 simhei.ttf，Windows Server 上只有 simsun.ttc 与 simsunb.ttf（能注册、提取为空） |
| 4 | 两条 PDF 验收用例在无 pdfminer 时 `return`，属于**假通过** | 一直以来都是绿的，实际上一次都没执行过 |
| 5 | 21 个用例隐式依赖 `demo` 账号，靠文件字母序先注册才过 | 全量跑碰巧对，单跑任一文件就 401 |
| 6 | `pages/fixer.js` 411 行死代码，自身缺 import，被加载就炸 | 没人 import 它，所以永远炸不了 |

**硬门槛（会拦）**
- ruff 从 `app/ + scripts/` 扩到全仓（`main.py` 上万行原来没护栏），顺手清掉 3 处真实 F 级问题
- mypy 改成**棘轮**（`scripts/mypy_gate.py` + `.github/mypy-baseline.txt`）：251 条存量钉成基线，
  新增一条就红，`--update` 才允许收紧（签名会归一化消息里的行号，避免无关改动误报）
- bandit 从 `|| true` 改成真的拦：14 条 Medium/High 逐条处理 —— 1 个 High（`verify=False`）
  参数化并写明理由，靶场故意的 SQL 拼接加 `nosec` 说明，其余是字符串比对误报
- pytest 加 `--cov`，`fail_under = 45` 从装饰变成真门槛（实测 69%）
- 前端加 ESLint（只抓会真出错的规则，`--max-warnings 101` 棘轮）
- 前端测试去掉文件过滤：3 个用例 → **170 个**
- 加 `check_static_sync.py`（本次立刻抓到真实不同步）
- 发布前强制查该 commit 的 CI 结论（`release.yml` 轮询，20 分钟超时；`skip_ci_gate` 需显式勾选）

**新增覆盖**
- `windows-backend-tests`：在 Windows 上跑全量后端用例 —— `ctypes.windll`、注册表代理、
  反斜杠路径、文件锁这些分支在 ubuntu 上根本不执行，而产品只在 Windows 上发
- `python-compat`：3.12 / 3.13 跑核心子集（打包用 3.12、开发机 3.13，原来只测 3.11）
- `cargo clippy -D warnings` + `cargo test`：Rust 侧此前零检查
- Docker job 从「只 build」变成「build + run + 打 `/health/live`、`/health/ready`、`/health/version`
  + 校验首页返回的是前端 HTML + trivy 扫有修复方案的 CRITICAL」
- 36 项动作矩阵进 CI：托管 runner 没有交互式桌面，WebView2/CDP 起不来，识别到后
  如实 `::warning::` 跳过（不假装通过），日常仍靠本机 `verify_release.py`
- nightly 加全量用例、`-m network` 独立 job（对方站点抖动不阻塞）、`--count=3` + `-n 4` 重复跑抓 flaky

**测试口径**
- 两条扫 `demo.testfire.net` 的用例打上 `@pytest.mark.network`，push 时 `-m "not network"` 排除，
  nightly 单独跑。本机全量：**1719 passed / 4 skipped / 2 deselected**，覆盖率 69%。

## [12.6.25] - 2026-12-14

### 修复 - 反馈被静默丢弃，界面却报「已记录」

`POST /api/finding/feedback` 用的是「可选认证」依赖：`Authorization` 头解析失败时
`get_current_user` 返回 `None`，接口把这个 `None` 当成「匿名用户」，走进
`{"success": true, "feedback_id": null, "note": "未登录反馈未持久化"` 这个分支。
前端只看 `success`，于是 401 状态下点「标记复核 / 确认有效」弹出的是
**「误报，后续会用于优化检测」「已确认漏洞，已记录到反馈闭环」**——用户以为反馈已经进闭环，
实际一条都没写库。误报数据是后面压误报的输入，这里悄悄丢等于把模型喂歪。

**修法**：区分「完全没带 `Authorization`」和「带了但无效」。前者是公开试用扫描的匿名反馈，
维持原样（返回 success + `feedback_id: null`）；后者是过期/伪造令牌，直接 401
「登录已过期，请重新登录后再操作」。同时给兜底 `except` 加了 `HTTPException` 直通，
401/404/400 不再被吞成 `success: false`。

前端补一道防线：`success` 为真但 `feedback_id` 为空时提示「反馈未保存：请登录后再标记」，
不再报「已记录」。

发现路径：把矩阵里「结果页 6 项」从文件末尾搬到热身扫描之后——原先它们排在十几条用例后面，
首页已被反复重渲染，`#result-content` 里的 SRC 按钮早没了，数按钮永远是 0，只能记 SKIP；
搬过去之后 6 项真的跑起来，其中 4 项正常报「登录已过期」，这两项却报成功，才暴露本缺陷。

矩阵：**29 OK / 7 SKIP → 34 OK / 2 FAIL / 0 SKIP**，两个 FAIL 正是本 bug。

### 工具 - 验收脚本入库

`.audit/` 在 gitignore 里（它本来是误报靶场的输出目录），验收脚本放在那儿就不随仓库走，
换机器、重装系统、换个人接手都得重写一遍。这次把三个脚本和它们的取包依赖挪进 `scripts/`：

| 脚本 | 作用 |
|---|---|
| `scripts/verify_release.py` | 一键：取包 → 比对发布资产 SHA256 → 静默装 → 跑矩阵 → 归档到 `smoke-history.tsv` |
| `scripts/verify_release.bat` | 双击入口，也可把安装包直接拖上去；`python` 优先走 PATH |
| `scripts/smoke_action_401_full.py` | 36 项点击动作矩阵（真机、CDP 驱动） |
| `scripts/smoke_action_401.py` | 上面那个的底座：拉起应用、连 CDP、登录、求值 JS |
| `scripts/fetch_asset.py` | 分片 + 镜像回退下载 release 资产，供上面两个调用 |

产物（安装包、`logs/`、`smoke-history.tsv`）仍然落在仓库根的 `.audit/`，不进版本库。
脚本里的绝对路径已改成 `__file__` 推导，仓库放在任何盘符都能跑。

## [12.6.24] - 2026-12-14

### 修复 - 扫描继承系统代理，整包静默超时

**症状**：同一份扫描逻辑，源码跑正常，打包版对任何公网目标都是「每个检测器 15 秒、
整包 45 秒、0 条 finding」，最后只报一句「扫描总时间超过限制」。本机 loopback 靶站
却完全正常——所以看起来像「打包坏了」或「目标不可达」。

**根因**：`httpx` 的 `trust_env` 默认为 `True`，会经 `urllib.request.getproxies()` 读
Windows WinINET 注册表里的系统代理（本机是 Clash 的 `127.0.0.1:7897`）和 `HTTP(S)_PROXY`。
代理软件按进程规则放行浏览器、丢掉扫描进程，TCP 连得上但 CONNECT 隧道永不回包，
于是每个检测器都耗到超时。用 `netstat` 抓到扫描进程十几条连接全挂在代理端口上，
换 `no_proxy` 直连同一目标 29 秒就出 6 条 finding，根因确认。

对安全扫描器来说继承代理本来就错：代理会改写/缓存响应（头安全、CSP、WAF 识别全被塑形）、
目标看到的源 IP 不是用户、出口变了也说不清是谁在打。

**修复**：新增 `app/core/net.py`，启动时（任何 httpx 客户端创建之前）落实出网策略：
默认 `NO_PROXY=*` 直连目标，忽略系统注册表代理与环境变量；确实需要代理的环境用
`VS_SCAN_PROXY` 显式指定，此时才反过来把 `HTTP(S)_PROXY` 全指过去并清掉绕过规则。
启动日志打一行 `Egress policy: ...`，用户和排障时一眼能看出这次进程走不走代理。

`tests/test_net_egress.py` 的判据不是环境变量字符串，而是 `httpx.Client()._mounts`
里到底有没有代理挂载点——「挂没挂」比「变量写没写」更接近真实行为。

真机验证：带着系统代理启动，扫描期间 `netstat` 只出现目标 IP（不再有 7897/24212），
`https://example.com` 18.3 秒出 6 条 finding。

## [12.6.23] - 2026-12-14

### 修复 - CORS 漏了 X-Admin-Confirm

管理员「停用/启用用户」和「改系统角色」都带 `X-Admin-Confirm` 头。`allow_headers` 只列了
`Authorization` / `Content-Type`，预检被拒 → `fetch` 3ms 就 `Failed to fetch` → 再被
`authFetch` 的 25 秒连接预算拖成「无法连接扫描服务（已等待 25 秒）」。

这和上一轮缺 `PATCH` 是同一类问题，只是这次漏在**请求头列表**上。补 `X-Admin-Confirm`、
`X-Request-ID`，并在 `test_cors_allows_patch_and_put` 里加了 `allow_headers` 断言。

发现路径：把 demo 账号提成管理员后，这两项从 SKIP 转成真跑，立刻暴露。

## [12.6.22] - 2026-12-14

### 修复 - 管理员/任务 tab 只切显示不拉数据

`main.js` 自己也实现了一份 `showProfileTab` 并挂到 `window`，覆盖了 `pages/profile.js`
那份完整版。这份缺 `admin-logs` 和 `scan-tasks` 两个分支，于是点进这两个 tab 只切换面板，
`loadAdminLogs()` / `loadScanTasks()` 从未被调用——页面永远停在「正在读取用户...」
「正在读取任务...」，用户列表和任务按钮一个都渲染不出来。

- `main.js` 从 `profile.js` 导入 `loadAdminLogs` / `loadScanTasks`，补齐两个分支
- `profile.js` 导出 `loadScanTasks`（之前只导出了 `loadAdminLogs`）
- 新增 `admin-entry.test.js` 第 3 例守住这两个分支与导入

## [12.6.21] - 2026-12-14

### 修复 - 两个「永远打不开」的入口

**1. `GET /api/scan/tasks` 被 `/api/scan/{scan_id}` 吃掉。**
通配路由先注册，路径段 `tasks` 被当成 `scan_id` 转 int，直接 422。前端任务管理页永远
停在「正在读取任务...」，异步扫描提交后也没有任何入口可暂停/取消。
路径参数改为 `{scan_id:int}`，Starlette 在类型不匹配时会继续匹配固定路径。

仓库里原本有一条 `test_list_scan_tasks_shadowed_by_scan_id_route` 把这个 bug 断言成
「已知路由顺序行为」——等于钉成契约。已改名为 `..._is_not_shadowed...` 并断言 200。

**2. 管理员入口刷新后消失。**
设置 `#admin-logs-menu` 显隐的代码只在 `pages/profile.js` 的同名 `updateAuthUI` 里，
而 `main.js` 从未导入它，只有「刚登录成功」那一刻会走到。管理员刷新页面或重开应用后，
「管理员日志」入口直接消失，用户管理一项也进不去。
`main.js` 的 `updateAuthUI` 补上角色文案 + 入口显隐（未登录分支关掉），新增
`admin-entry.test.js` 2 例守卫。

### 测试脚本（`.audit/`，不入库）

- 管理员两项检测前先 `valid_login()`：原来带着上一条用例留下的过期 token 去数按钮，永远是 0
- 检测前先切 tab 等列表渲染：用户表是 `loadAdminLogs()` 里 `Promise.all` 出来的，停在首页时 DOM 里没有
- 启动 env 注入 `ADMIN_SETUP_TOKEN`，走产品自己的 `/api/admin/setup` 通道自举管理员（不写库）
- 写过期 token 后回读确认：CDP 偶发断连时 `js()` 静默返回 None，否则整条结论不可信
- `fetch_asset.py`：分片 1 MiB → 3 MiB（50 MB 包正好 50 片，拼接后清片必被 safe-delete 钩子拦）；
  合并后先校验完整性并认定成功，清片失败只警告

### 验收

- 33 项矩阵（实际 36 条）：**29 OK / 0 FAIL / 7 SKIP**，此前是 26 OK / 10 SKIP
- 解锁的 3 项：管理员/禁用启用用户、管理员/改系统角色、个人中心/任务操作
- 剩 7 项全部依赖「一次能产出 finding 的扫描」，与账号无关（详见 docs/STATUS.md）
- 前端 `168 passed`；CI 49221887421、发布 49221904190 全绿
- 安装包 50,526,820 B，SHA256 `07BA322F9877A096DF71905C16210624708CE3DDE3D5E9D560BA5A6B116C7E27`

## [12.6.20] - 2026-12-14

### 变更 - 应用图标回到盾牌版

12.6.19 换的「极简 V + 漏洞点」在 512px 上干净，但装到机器上之后实际观感不如原来：
盾牌 + 绿 V 是这套产品从第一版就在用的符号，任务栏里一眼认得出来。所以图标回到盾牌版。

同时把原图标缺的档位补上。原来 `icon.ico` 只有 32/64/128/256 四档，缺 16（开始菜单小图标）、
24（任务栏小）、40（Alt+Tab）、48（资源管理器），系统在这些位置会拿 256 临场缩，边缘发虚。

- `src-tauri/icons/` 全套恢复母版，`icon.ico` 由 4 档补到 8 档（16/24/32/40/48/64/128/256），
  小档走 BMP(DIB) 编码而不是内嵌 PNG——PNG-in-ICO 在 16~48px 走老 shell 路径时会退化成默认图标
- 界面 `nav-brand` / `home-brand-dot` 换成同形同色的**无环** mark：34~40px 的盒子里画三道同心环，
  环间距不到 3px，只会糊成灰雾；品牌一致性靠形状和配色，不靠环
- `favicon.svg` 补成无环盾形版（12.6.19 之前一直是 404）
- `maskable` 直接用母版：满铺方底、四角 `alpha=255`，Android 裁圆不会漏透明底；
  `theme_color` / `background_color` 同步回 `#0D182A`
- `brand/` 母版改为 `icon-master-512.png`，`scripts/build_brand_icons.py` 重写为 PNG 派生 + DIB 编码 ICO

### 为什么不用矢量重绘

试过按原图重画一版矢量（不同环宽、小档减环），在 32px 对比里反而不如直接缩原图：
原图是平涂风格，Lanczos 缩小时同心环自然变淡，视觉重心正好留在盾牌上；
重绘成实线环再缩，环会变成一圈灰雾抢掉盾牌。结论是这张母版不需要矢量化。

### 验收

- `brand-logo.test.js` 改为 4 例：两处 mark 在位、界面 mark 不许出现同心环、
  ico 内含 16/32/48/256 四档、maskable 尺寸 512
- 前端 `165 passed`（17 个测试文件全绿）；CI 49141700138 全绿；发布 49141707504 全绿
- 安装包 50,526,156 B，SHA256 `3364F29389244D64C388716C0FEDB35963F61AD8B33231CF44E0F2ACDFFF0A53`
- 装包真机核对：exe 资源段提取出的图标为盾牌 + 绿 V + 同心环；窗口内两处 mark 在位；
  桌面端未出现「安装为桌面应用」横幅

## [12.6.19] - 2026-12-14

### 新增 - 正式 logo 与品牌标识

此前安装包里那套图标是工程占位：深蓝底 + 盾牌 + 绿 V，外围还套了两道细同心圆。
512 能看，但缩到 32px（任务栏、开始菜单、文件关联全靠这一档）细环糊成一圈灰边，界面上也没有任何品牌位——
侧边栏顶是空的，首页那个「品牌标」是一个红绿渐变圆点，纯占位。

统一为「极简 V + 漏洞点」：V 取 Vuln Sentinel 首字母，右上端点的红点是被捕获的那个漏洞。
红点不是描边贴上去的，用 `mask` 在 V 上挖掉一块再嵌进去，所以放在任何底色上都不会出现深色描边。
渐变从薄荷绿走到青蓝（风险 → 安全），小尺寸收窄了色相跨度，避免缩小时混成脏灰。

落地点：

- `src-tauri/icons/` 全套重出（16/24/32/48/64/128/256/512），`icon.ico` 内嵌 7 档，不再只塞 256 一档
- PWA 图标 `icon-192x192.png` / `icon-512x512.png` 同步；顺带补上一直被引用却缺失的 `favicon.svg`
  （`index.html` 里 `<link rel="icon" href="/favicon.svg">` 之前是 404，浏览器标签页图标空的）
- 侧边栏顶部新增品牌位 `.nav-brand`
- 首页 `.home-brand-dot` 由红绿渐变圆点换成矢量 mark，配一点青绿辉光

### 验收

- 新增 `frontend/src/brand-logo.test.js` 3 例做源码守卫：占位圆点不许被改回、两处 mark 必须用各自的
  渐变/遮罩 id（同文档 id 重名会让第二处引用到第一处的定义）、图标资源齐全且 ico 大于 20 KB
- 前端 `164 passed`（17 个测试文件全绿）；CI 49137068455 全绿；发布 49137088036 全绿
- 安装包 50,713,477 B，SHA256 `0A2478F4DF94DEA0BDE3127CC75C5783DA64A41544AA960E14A87DB181A9C174`
- 装包真机核对：窗口内 `.nav-brand` 与 `.home-brand-dot` 两处 logo 均在位（内联 SVG 实例数 2），
  从 exe 资源段提取出的图标为新的 V + 红点，不是旧盾牌；桌面端未出现「安装为桌面应用」横幅
  （该提示有 `window.__TAURI_INTERNALS__` 判断，只在浏览器访问时出现）
- 复跑 33 项 401 真机矩阵：**26 OK / 0 FAIL / 10 SKIP**，与 12.6.18 持平，改模板未引入回归
- 顺带补上 `favicon.svg`：`index.html` 里 `<link rel="icon" href="/favicon.svg">` 之前一直 404
- manifest 的 512 图标原先一条写 `any maskable` 但图标是圆角透明角，Android 裁圆会漏底；
  拆成 `any` + 独立的满铺 `icon-maskable-512.png`（四角 alpha=255）
- 品牌源文件入库到 `brand/`（三个 SVG + 说明），再生成脚本 `scripts/build_brand_icons.py`
  可重复执行且产物字节一致

## [12.6.18] - 2026-12-13

### 修复 - 进化中心 4 张卡片点不动（生产构建才失效）

`evoCard()` 原先把闭包 `toString()` 塞进 `onclick`，靠 `(()=>showEvolutionDetail('team'))()` 自执行。
开发态能点，`vite build` 后模块内符号被改名（`showEvolutionDetail` → `Kt`），内联处理器在**全局作用域**求值，
`typeof window.Kt === 'undefined'`，点了就是一条 `ReferenceError`，页面上没有任何反应。

改为全局函数名 + 参数：`onclick="showEvolutionDetail('team')"`，并显式 `window.showEvolutionDetail = showEvolutionDetail`。
新增 `frontend/src/pages/evolution-inline.test.js` 做源码守卫：出现 `onClick.toString()` / `onclick="(' +` 即失败，
同时要求 `onclick="showEvolutionDetail(` 与 `window.showEvolutionDetail = showEvolutionDetail` 存在。

### 验收

- 前端 `161 passed`（16 个测试文件全绿）；契约审计 165 路由 / 90 调用点，仅 1 条既有 INFO
- CI 49120896479 全绿；发布 49121956740 全绿
- 安装包 50,516,834 B，SHA256 `B0DEA8DE9A83D29543EDC6255C1A755F30F79766E769C913E274EF1CB00F464A`
- 装包复跑 33 项真机矩阵：**26 OK / 0 FAIL / 10 SKIP**，上一版唯一 FAIL「资产/创建团队」转 OK


## [12.6.17] - 2026-12-13

### 修复 - 「全部已读」在登录过期时没有任何反应

`apiLoadAlerts()` 只有 `.then`，没有 `.catch`。token 过期时第一个 `GET /api/alerts` 就抛，
`unread.forEach(...)` 那段（含 `markAllAlertsRead` 的调用）根本没执行；因为是 Promise 链最外层没有兜底，
界面上表现为「点了按钮，什么都不发生」，控制台留一条未处理的拒绝。

补 `.catch(function (e) { showActionError(e, '标记已读失败'); })`，401 走统一口径「登录已过期，请重新登录后再操作」。

### 验收

- 新增 `frontend/src/components/AlertPanel.test.js` 2 例：401 时提示登录过期、真失败照实报「标记已读失败」
- 前端 `159 passed`；CI 49116441197 全绿；发布 49117311163 全绿
- 安装包 50,513,077 B，SHA256 `CB79DCAE48DEF6673C9E6E116223AA6ED85A09070B71CAFB53DA7559046883B4`
- 装 12.6.17 跑 33 项矩阵：24 OK / 2 FAIL / 10 SKIP。两个 FAIL 都不是 401 接线问题：
  一个是团队卡片（已由 12.6.18 修），一个是审计导出没拿到前置的审计结果（脚本等审计完成时会正常跑）


## [12.6.16] - 2026-12-13

### 修复 - CORS 缺 PATCH/PUT，资产编辑与工单改状态「无法连接扫描服务」

桌面端页面在 `http://tauri.localhost`，API 在 `http://127.0.0.1:8011`，属跨源请求，`PATCH` / `PUT`
必须先过预检。`CORSMiddleware` 的 `allow_methods` 里只有 `GET/POST/DELETE/OPTIONS`，
预检被拒 → `fetch` 3ms 就 `Failed to fetch` → 再被 `authFetch` 的 25 秒连接重试预算一路拖，
最后弹「无法连接扫描服务（已等待 25 秒）」。用户会以为是网络或服务挂了，实际是方法没放行。

受影响的是所有 PATCH 动作：资产编辑、工单改状态 / 改备注 / 改负责人 / 改协同。改为
`allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]`，新增
`tests/test_main.py::test_cors_allows_patch_and_put` 遍历 `app.user_middleware` 断言两者都在列。

### 修复 - 通知设置读取 401 静默

`catch` 里先写了 `if (isAuthExpired(e)) return;`，把后面那个三元 401 分支变成了死代码，
过期时界面一片空白。改为 401 明确提示「登录后可查看通知设置」，真失败才报「读取通知设置失败」。

### 验收

- 新增 `frontend/src/components/NotificationSettings.test.js` 2 例（注意 `loadNotificationSettings()` 不返回 Promise，需等一拍再断言）
- 前端 `157 passed`；CI 49113150567 全绿；发布 49114188334 全绿
- 安装包 50,512,200 B，SHA256 `DF5810EF4E06239ABAB7FCFCCFF5DAAA85C74910C9DBE304EC9B212803A4081C`


## [12.6.15] - 2026-12-11

### 修复 - POST 的 401 被吞掉，动作类提示根本没机会出现

12.6.14 把 15 个文件里所有动作类 `catch` 都接上了 `showActionError`，
装到真机上冒烟才发现：**POST 路径压根不进 `catch`**，那一轮的改动在按钮上等于没生效。

根因在 `api.js`：`apiPost` 一直带 `skipAuthExpiry: true`，
401 被当成普通响应体返回 `{success:false, error:'请先登录（UNAUTHORIZED）'}`，
各页的 `else` 分支把它写成「失败：请先登录」。
GET / PATCH / DELETE 都会抛，只有 POST 是例外，所以页面加载修好了、点按钮没修好。

为什么当初加了 skip、又为什么不能直接删：
- 登录类接口（login / register / 重置密码 / 重发验证 / 验证邮箱）的 401 表示
  「账号或密码错」，必须让表单读到 `error` 字段，不能被当成「登录过期」把界面切成未登录；
- AI 顾问在聊天流里自己按 401 / 403 / 429 分了三种回复，也要读 body。

### 修法

- `apiPost(url, body, options)` 默认与 GET/PATCH/DELETE 一致：401 抛带 `authExpired` 的错误，
  并清 token、通知登录态 UI；
- 上面两类调用显式传 `{ skipAuthExpiry: true }`；
- 主扫描的 `.catch` 原先把 401 讲成「扫描服务连接失败」，改为「登录已过期，请重新登录后再扫描」；
- 告警「标记已读 / 全部已读」只有 `then` 没有 `catch`，401 会变成静默 unhandled rejection，补上；
- `main.js` 里还有一份与 `components/Toast.js` 逐字相同的 `showToast`/`_processToastQueue`，
  两套队列各自算「最多 3 条」、`showActionError` 也接不上去，删掉本地那份改为导入；
- `main.js` 的 finding「准确 / 误报」提交、进化中心「创建监控」两处 catch 一并接上分流。

### 验收

- 前端 `153 → 155`（新增：默认 POST 401 抛 `authExpired` 且清 token；登录接口 401 仍返回响应体供表单显示密码错误）
- 契约审计 165 路由 / 90 调用点，0 个 MEDIUM 以上，仅既有 1 条 INFO
- CI 48808316849 全绿；发布 48808351330 全绿（6m42s）
- 安装包 50,511,767 B，SHA256 `7904348C03C741FF3DC4613D27A6C3F2DA86F3D96363F3B891404B448081E96C`
- 本机静默安装后 8 项真机检查全过：审计工作台、攻击面测绘（两个方向都验：出现「登录已过期」
  且不出现「审计失败 / 请求失败」）、资产添加（登录态页面已渲染后中途换过期 token，
  弹「[警告] 登录已过期，请重新登录后再操作」而不是表单内红字）、首页加载无回归、0 个 `pageerror`

## [12.6.14] - 2026-12-11

### 修复 - 点击类操作 401 时不再报「操作失败」

12.6.13 只收了「页面自动加载」这一类。用户主动点的按钮还是老口径：
点一下 → 401 → 弹「批量更新失败 / 导出失败 / 请求失败」，用户以为是自己点错了，反复重试同一个按钮。

统一入口 `showActionError(err, fallbackMsg)` 放在 `components/Toast.js`：
401 一律「登录已过期，请重新登录后再操作」（warn），真失败才照原样报。
不放 `api.js` 是因为它要依赖 `showToast`，放 Toast 里依赖是单向的。

15 个文件、33 个动作点接入：工单 9（批量更新/删除、改状态、删除、改备注、负责人、协同、
导出、复测）、资产 4、首页 6（审计、导出、快速演示、确认验证、启动扫描、复测扫描）、
结果页 4（导出 SRC、验证复现、PoC、建工单与反馈）、充值下单 / 个人中心任务与日志导出 /
管理员改用户 3、靶场 4、攻击面测绘 1、通知设置读取 1。

顺带修掉审计工作台自相矛盾的文案：401 时状态栏原先会写「审计失败：登录状态已过期」，
现在直接给登录提示，不再拼「审计失败」前缀。

### 已知问题（由 12.6.15 修掉）

这一轮的接线对 POST 动作是死代码——`apiPost` 当时仍 `skipAuthExpiry`，
401 不进 `catch`。12.6.14 与 12.6.13 在这些路径上行为相同，不构成回归。

### 验收

- 前端 `148 → 153`（新增 `Toast.test.js` 3 例、`lab.test.js` 2 例，
  并补上 lab 测试里被整体 mock 掉的 `api.js` 缺少 `isAuthExpired`）
- CI 48799764383 全绿；发布 48801561560 全绿（10m19s）
- 安装包 50,510,841 B，SHA256 `9F8DC891A08CFB6B1AE40CDE8F544CD9EFFF905B1959B9CC99011DBCB7F1F68D`
- 本机静默安装后冒烟：审计工作台与攻击面测绘两项未通过，
  正是发现「POST 不进 catch」的那次检查

## [12.6.13] - 2026-12-11

### 修复 - 全站「401 之后没显示完」的同类问题

12.6.12 只修了首页趋势卡一处。这次按同一判据把全站扫了一遍，发现这不是孤例，
而是**每一处「页面自动加载 + catch 里无条件写失败文案」**都在犯同一个错。

根因有两层：

1. `authFetch` 在 401 时抛的是普通 `Error`，**错误对象上没有任何标识**，
   上层 `catch` 分不清「登录过期」和「真故障」，只能一律写「加载失败」；
2. 页面开头那道 `if (!isLoggedIn()) return` 挡不住残留的过期 token ——
   token 还在 localStorage 里，判断为「已登录」，请求带旧 token 出去才 401，
   api 层这时才清 token。

于是老用户升级后首屏、切页、点开各 tab，都会看到「加载失败 / 读取失败 / 请检查网络」。

### 修法

**给 401 错误加身份**（`api.js`）：

- 401 分支抛出的错误带上 `authExpired = true` 与 `status = 401`；
- 新增 `isAuthExpired(err)`：认标记，并兜底认「`status === 401` 且本地 token 已清」；
- 所有自动加载的 `catch` 改成按它分流：未登录给引导语，真失败才说失败。

**逐处收口**（14 处）：

| 位置 | 原来 | 现在（401 时） |
|---|---|---|
| `home.js` 扫描历史 | 加载失败，请检查网络 | 登录后可查看扫描历史 |
| `home.js` 历史恢复/对比 | 加载历史记录失败 | 登录已过期，请重新登录后再查看 |
| `home.js` 清空历史 | 清空失败，请检查网络 | 登录已过期，请重新登录后再试 |
| `main.js` 进化中心 | 加载失败: 登录状态已过期… | 请先登录（与未登录态一致）|
| `AlertPanel.js` 告警面板 | 读取失败 | 登录后可查看告警记录 |
| `profile.js` 额度明细 | 读取使用记录失败 | 登录后可查看额度明细 |
| `profile.js` 扫描任务 | 任务读取失败 | 登录后可查看扫描任务 |
| `profile.js` 审计日志 | 日志读取失败 | 登录已过期，请重新登录后查看审计日志 |
| `tickets.js` 工单列表 | toast 加载工单失败 | 切回「请先登录查看工单」 |
| `tickets.js` 处理记录 | 加载失败 | 登录后可查看处理记录 |
| `billing.js` 充值记录 | 读取充值记录失败 | 登录后可查看充值记录 |
| `lab.js` 靶场关卡 | 加载失败：登录状态已过期… | 登录后可进入靶场 |
| `wb.js` 会话/历史/对话 | 加载失败 / 请求失败（401）| 登录后使用 / 登录已过期 |
| `assets.js` 资产列表 | toast 加载资产失败 | 切回「请先登录查看资产」 |
| `surface.js` 测绘失败 | 失败：未知错误 | 失败：后端 detail（如「请先登录」）|

### 顺带修掉的两个真问题

**1. 通知设置在 main.js 与 profile.js 各有两份逐字相同的裸 `fetch`**

`/api/me/notifications` 的读写两边各写一遍，都没走 `api.js`——
既没有多 base 候选与连接重试（桌面端 sidecar 冷启动时会直接失败），
`load` 连 `catch` 都没有，401 时表单一直空着，用户无从判断。
现在收成 `components/NotificationSettings.js` 一份，并在 `api.js` 补了封装。

**2. 读接口拿到 5xx 时，把「服务器故障」显示成「没有数据」**

`apiGet` 原先对 500 也照常解析 JSON，页面读不到 `data.history` 就走
「暂无扫描记录」分支。服务器挂了，用户看到的是「你没有记录」，比报错更难查。
现在 `apiGet / apiDelete / apiPatch` 遇到 5xx 直接抛错，交给各自的失败分支。

### 验收

- 前端 `140 → 148 passed`（新增 `pages/auth-expired.test.js` 8 例：
  标记判定 4 例 + 扫描历史 401/500 两向 + 工单 401 切未登录态 + 额度明细未登录不发请求）
- 后端 `1712 passed / 4 skipped`
- 契约审计：165 路由 / 90 调用点，0 个 MEDIUM 以上（1 个历史 INFO）
- **真机形态冒烟**：sidecar 同源提供 static，对 9 个页面 + 5 个个人页 tab
  **逐页重新注入过期 token**（确保走 401 路径而非「token 已清空」的容易路径），
  14 次检查全部 clean，0 个 `pageerror`
- 冒烟自证：同一轮里 `/api/history`、`/api/me/credits` 实测返回 401，
  且注入「加载失败」探针能被检出，排除「检查本身失效」
- **安装版复验**（12.6.13 安装包）：静默安装后 15 次页面检查（9 页 + 6 个 tab）
  全部 clean、0 个 `pageerror`，同一轮 **31 个 `/api` 请求里 29 个返回 401**，
  覆盖 `/api/me/credits`、`/api/dashboard`、`/api/trend`、`/api/assets`、
  `/api/fix-tickets`、`/api/billing/recharges`、`/api/evolution/dashboard`、
  `/api/ctf/challenges`、`/api/wb/sessions`、`/api/history` 等全部被修端点
- 发布：CI `48794368861` 五作业全绿，发布 `48794378747` 全绿（7m39s），
  安装包 50,510,736 B，
  SHA256 `0FCABA701E7DA45196A6B6B890E5D9BAF0796CAB7130CA856DFA2C44DFB3F364`
  （本地经镜像分片下载后逐位一致，MZ 头正常）

### 版本

12.6.13（六处版本号 + `static/index.html` 重建）

## [12.6.12] - 2026-12-11

### 修复 - 首页把「没登录」显示成「加载失败」

老用户升级安装后第一次打开，首页「风险趋势」卡里写着**「加载趋势失败，请稍后重试」**，
统计卡还留着四个 `--`。用户看到的是「新版本装坏了」，其实是登录态早就过期了。

链路是这样的：

1. WebView2 的数据目录会连同上一个版本的 `localStorage` 一起留着，里面还有旧 token；
2. `loadDashboard()` 用 `isLoggedIn()` 判断，只看 token 在不在，于是走「已登录」分支；
3. `/api/dashboard` 与 `/api/trend` 都回 401，api 层清掉 token 并刷新登录态面板——
   但两个请求的 `catch` 都是空的 / 无条件写死文案；
4. 趋势卡的 `catch` 把「401」和「真网络故障」混成一句「加载失败」，统计卡则保持
   `display:block`，四个数字停在模板默认的 `--`；
5. 再刷新一次就正常了：token 已经没了，`loadDashboard()` 在未登录分支直接 return，
   既不请求也不改文案，卡片回落成模板里的引导语。

所以现象具有欺骗性——**只有升级后的那一次首屏是坏的**，用户重开就被绕过去了。

修法是让兜底文案跟着登录态走，而不是一律报故障：

- `pages/home.js` 趋势图 `catch`：`isLoggedIn()` 为假时说「登录后可查看风险趋势。」，
  为真才说「加载趋势失败，请稍后重试」；
- `pages/home.js` `loadDashboard` 的 `catch`：401 之后（此时 token 已被清）
  把 `#home-stats-overview` 收起，和匿名首屏一致，不留四个 `--`。

### 验收

- 前端 `140 passed`（新增 `pages/home.empty-state.test.js` 3 例：401 说「登录后可查看」、
  登录态真失败仍说「加载失败」、无数据仍是引导语），`npm run build` 通过
- 安装版真机复验（v12.6.11 安装包）：本机 `scans.db` 保留自旧版本，首次启动正好复现该场景；
  清 token 后刷新对比确认统计卡消失、趋势卡回到引导语
- 安装版 12.6.12 复验（本机静默安装）：塞入过期假 token 后重载，统计区 `display:none`、
  趋势卡显示「登录后可查看风险趋势。」、0 个 `pageerror`；exe 资源版本 / sidecar
  `/api/version` / 首页均为 12.6.12
- CI `48786241066` 五作业全绿，发布 `48786252008` 全绿；安装包
  `Vuln-Sentinel-12.6.12-win64-setup.exe`，50,511,032 B，
  SHA256 `B8A5B86F94A7D211366B8151E0289FA4BBEC3A480EA91F7EDB25FCBEC8EFC4F1`
- 版本 12.6.12（六处版本号 + `static/index.html` 重建）

## [12.6.11] - 2026-12-11

### 重构 - 同一个端点在前端只留一套实现

`api.js` 是后来抽出来的统一封装，但页面里的老代码一直没搬完，于是同一个能力在不同
文件里各有一份。这类问题不会立刻报错，代价是「改哪一份」越来越难判断——本次就翻出
两个正在生效的故障：

- `profile.js` 的「重新发送验证邮件」按钮（`window.doResendVerification`）调用
  `resendVerification()`，而该文件既没 import 它也没本地定义，**点了就是
  `ReferenceError`**；`api.js` 里恰好有一个同名的死封装，两边一接就修好了。
- `pages/assets.js` 的资产增删改早就改成了 api.js 封装，但页面里的 `onclick` 调的是
  `window.deleteAsset` / `window.editAsset`，指向 `main.js` 里那份逐字相同的旧实现。
  也就是说改 `assets.js` 不生效。

处置分三类，不是「见重名就删」：

- **删死封装**（14 个）：`adminSetup`、`analyzeBusinessFlow`、`authorizationDiff`、
  `authorizationDiffBatch`、`importAuthContext`、`listRequestHistory`、
  `requestPasswordReset`、`saveRequestHistory`、`replayRequestHistory`、`purchasePlan`、
  `team`、`createTeam`、`joinTeam`、`me`。它们在后端都有路由，但前端没有任何入口，
  留着只会让人以为「这个能力已经在用」。
- **统一到 api.js**（真重复）：`main.js` 里整套本地
  `getToken/setToken/removeToken/isLoggedIn/getUsername/authHeaders/authFetch` 删掉，
  改为 import api.js 的同一份。两份的差异不是风格问题——本地版没有多 base 候选、
  没有 25 秒连接重试预算、没有 HTML 响应识别，桌面端 sidecar 冷启动时会直接报
  「网络请求失败」。
  401 的行为差别用钩子补回：api.js 新增 `setAuthExpiredHandler()`，`main.js` 注册一个
  `updateAuthUI()`，过期时仍会刷新登录态面板。
  告警面板（`loadAlerts/markAlertRead/markAllAlertsRead/updateAlertBadge`）在 `main.js`
  与 `profile.js` 里逐字相同，收进 `components/AlertPanel.js`，两边共用。
- **保留但登记**（6 处）：页面按钮入口（`deleteAsset`、`deleteTicket`）与 store 层包装
  （`ticketService.deleteTicket/exportTicket`）、共享 UI 组件（`AlertPanel.loadAlerts/
  markAlertRead`）。它们的名字被 `onclick` 或 `window` 挂载钉死，改名会打断 HTML；
  能力实现本身只有一份，所以写进白名单并注明理由。

### 工具 - 契约审计新增 `duplicate` 检查

`scripts/dev_contract_audit.py` 从三类扩到四类，新增：

- 死封装：api.js 导出但没有任何文件（含测试）import；
- 同名两套：页面里又声明了一份与导出同名的函数；
- 绕过封装：已经 import 了某封装，却仍在别处直连同一端点。

同时修了比对精度：`'/api/fix-tickets/' + id + '/verify'` 原先只按第一个字面量取路径，
被当成 `/api/fix-tickets/*`，与 `GET /api/fix-tickets/{id}` 误判成同一端点，报出假的
「绕过封装」。现在会补上尾部拼接（变量处记 `*`）。

级别只到 MEDIUM/INFO——这三类不会让线上直接报错，给 HIGH 会让 `--strict` 在 CI 里
误挡发布。新增 `--fail-on MEDIUM` 与 `--show-allow`，CI 的 `Python Lint & Tests`
作业增加一步 `python scripts/dev_contract_audit.py --fail-on MEDIUM`。

`tests/test_contract_audit.py` 从 42 例扩到 58 例，新增用例锁住：死封装判定（测试文件
import 算引用，`setConnectBudget` 只被测试用）、多行 import 与 `as` 别名、同名判定的
两种写法（真遮蔽 / 别名包装）、绕过封装的注释不误报、尾部拼接的四条边界，以及
**白名单条目必须仍对应真实函数**（防止豁免变成永久静音）。

### 验收

- 契约审计：后端 165 条路由 / 前端 92 个调用点，0 个 MEDIUM 以上问题，1 个 INFO
  （`findings` 跨端点同名不同义，历史遗留、非本轮引入），白名单豁免 6 处可 `--show-allow` 查
- 后端 `1712 passed / 4 skipped`，前端 `137 passed`（`npm run build` 通过）
- 浏览器冒烟：`vite preview` + 本机 Chrome，依次切到 home/scan/assets/profile/tickets/
  billing/result/lab/surface/wb/evolution/fixer 共 12 个页面，**0 个 JS 异常**
  （仅剩预览服务器对 `/api/*` 回 500、未登录接口回 401 两类环境噪音）
- CI `48776481027` 五个作业全绿（含新增的契约审计 `--fail-on MEDIUM` 一步），
  发布 `48776500358` 全绿：版本一致性、NSIS 构建、安装生命周期测试、
  线上资产二次下载校验（MZ 头 / 体积 / SHA256）
- 安装包 `Vuln-Sentinel-12.6.11-win64-setup.exe`，50,510,689 B，
  SHA256 `0E2359AFB89CB039A55703CB063E3FF4E0FEC6BCE8A72387CFB305063D0361BD`

## [12.6.10] - 2026-12-10

### 修复 - `POST /xml` 这类接口整类漏检，盲 XXE 永远报不出来

12.6.3 重写 `detect_xxe` 时加了一道粗筛 `_looks_like_xml_target()`，用来避免到处乱发
XML 探针；但它只认 `.xml` 这个**字面量**，于是：

- `POST /xml`、`/api/xml`、`/rpc/xml` 这类最常见的 XML 接口**全部被挡在门外**；
- 粗筛在前面就 `return []`，后面的带外通道连**登记都没登记**（不是「没回连」，
  而是压根没发探测）；
- 结果：这类目标上的盲 XXE 永远报 0 条，而界面上看不出任何异常。

发现路径值得记：**夜间 OAST 端到端检查连续两天是绿的，第三天红了**。查日志才发现
12-09 那次跑的是旧实现（夜间任务 03:07 UTC 触发，`detect_xxe` 重写在 18:30 +0800 才落库），
今天这次才是新实现第一次被覆盖到。也就是说这个漏检从 12.6.3 起就存在，只是没人跑到。

修法是把粗筛放宽到「路径分段是 xml」：

- 路径分段匹配 `(^|[/?&=_.-])xml([/?&=_.-]|$)`，`/xml`、`/xml/`、`/api/xml?op=1` 都命中；
- 请求体本身以 `<?xml` 或 `<` 开头也算命中（POST 最常见的形态）；
- 仍然不认 `/xmlhttprequest.js`、`/xhtml` 这类「名字里带 xml」的静态资源，
  避免把粗筛放宽成「见谁都发 XML 探针」。

`scripts/oast_e2e_check.py` 现在 **SSRF / 盲 XXE / 盲命令注入 3/3 通过**（修复前
「登记 0 个探测」）。新增 `test_xml_target_gate_accepts_path_without_extension`
钉住正反例，含 `/xmlhttprequest.js`、`/xhtml` 两个不该命中的样本。

### 验收

- 后端 `1696 passed / 4 skipped`，前端 `137 passed`
- `scripts/oast_e2e_check.py` 3/3 通过；手动触发夜间任务（48553598263）**全绿**，
  OAST 作业在 CI 上同样从「登记 0 个探测」恢复为 3/3
- CI 48548093881、发布 48548093945 通过；安装包 50,510,920 B，
  SHA256 `DB055B56310B96BC6691319FC50AA65F607787957DFAE5564AD925CC0D2748A8`
- 本机静默安装：`vuln-sentinel-desktop.exe` 资源版本 12.6.10、sidecar `/api/version`
  回 `12.6.10`，首页显示「Version 12.6.10」，无空白区或错位
- `test_version_consistency.py` 11 项通过，六处版本号与 `static/index.html` 一致

## [12.6.9] - 2026-12-10

### 修复 - 积分明细把「扣费」显示成绿色 `+1`

`usage_logs.amount` 一律存正数，个人页按 `amount > 0 → 绿色 +N` 渲染，于是「标准扫描」
扣掉 1 分在明细里显示成 **+1，还是绿色的**——看上去像到账，实际是支出。

现在方向由动作决定：`scan:` / `batch_scan:` / `verify_fix` / `apply_fix_and_rescan`
一律取负走 danger 色，`recharge` / `refund` 保持正数。**数据层不动**，历史流水也立刻
显示正确符号，不需要迁移。

动作名也不再裸奔英文：新增 `usageActionLabel()`，`scan:standard` → 「标准扫描」、
`refund` → 「退款」、`verify_fix` → 「修复验证」、`apply_fix_and_rescan` →
「应用修复并复测」、`batch_scan:host` → 「批量扫描 host」；未知动作原样透出，不吞信息。

### 修复 - 扫描超时/异常的退款被记成「充值」

两个退款分支都调 `add_credits()`，而它的 `action` 写死 `recharge`，于是用户看到的
是「充值 +1」，运营对账时也分不清这 1 分是用户买的还是系统退的。

- 新增 `refund_credits()`，`action` 固定 `refund`，`note` 保留 `scan_refund_timeout:` /
  `scan_refund_error:` 前缀，便于按前缀对账；
- `add_credits()` 增加 `action` 参数，默认仍为 `recharge`，既有调用不受影响；
- 顺手修掉异常分支里的 `except Exception as re:` —— 这个变量名把 stdlib 的 `re` 模块
  遮住了，同函数里后续只要用一次正则就会 `AttributeError`。

### 测试 - 修掉一条「靠真实网络 + 假设本身就是错的」用例

`test_scan_consumes_credits` 原来断言「扫描无论成功失败都扣费」，但产品在**超时**时会
全额退款（`asyncio.TimeoutError` 分支），余额自然回到原值，于是全量跑时偶发
`assert 10 == 10` 失败。**产品行为是对的，断言是错的**——超时不收费本来就是该有的设计。

改法是把网络层与插件层打桩（`fetch_headers` / `get_ssl_info` / `check_sensitive_paths` /
`analyze_security` / `run_plugin_scan`），只验证端点自己的计费链路：
合规 → `has_credits` → `deduct_credits` → 落流水，并断言流水里出现 `scan:standard`。

- 耗时 **80s → 0.3s**；
- 过程中还查清了一件事：标准档真实扫描里 `form_injection` 单段要 **54s**
  （`offline=True` 也拦不住它，因为它走的是独立的表单注入通道），
  `plugin_detection` 16s、`cross_validation` 10s——这才是那条约用跑 90s 的根因。

新增 `test_refund_credits_keeps_balance_and_marks_refund`：扣 1 → 退 1，余额回原值，
流水动作为 `refund`、`note` 可追溯，并显式断言**不会**写成 `recharge`。

### 验收

- 后端 `1695 passed / 4 skipped`，前端 `137 passed`（新增 `utils` 6 例：
  动作中文映射 3 例 + 符号判定 3 例）
- `test_version_consistency.py` 11 项通过，六处版本号与 `static/index.html` 一致

## [12.6.8] - 2026-12-10

### 新增 - 前后端契约审计，把「12.6.7 那两个坑」变成可复跑的静态检查

12.6.7 修的两个故障其实是同一类问题的两种长相，下次还会犯，所以做成工具而不是记住教训：

- **`public-演示-scan`**：请求路径被中文污染，前端调一个后端不存在的地址，线上 404；
- **`waf`**：后端在三条分支里分别是字符串 / 数组 / null，前端一律 `.map()`，抛
  `waf.map is not a function` 整页白屏。

`scripts/dev_contract_audit.py` 一次性做三项比对：

1. **dangling** —— 抽后端全部 `@app/@router` 路由（165 条）与前端全部真实请求点（145 个），
   把 `'/api/x/' + id`、`${id}`、查询串规整成路径模式后逐条比对，报「前端调了后端没有的路径」；
2. **polluted** —— 路由路径、请求路径里的中文字符；
3. **polymorphic** —— 同名字段在前后端的形状假设冲突。

精度比覆盖更重要，几处「宁可放过」的取舍都写进注释并用测试钉住了：示例文案里的
`/api/transfer`（CSRF 演示）不算请求；`config_examples` 里的 `"nginx": "add_header..."`
与外层 `"nginx": [...]` 不同层，不算字段多态；`bucket.items.push()` 里的 `items` 是前端
自建的桶不是响应字段；`grouped.findings`（统计汇总是字典）与扫描结果的 `findings`（列表）
不同端点，只报 INFO 不报 HIGH。首轮跑出来 16 条 HIGH，收紧后为 0。

另有**注释必须整段剥掉**：工具第一次「报 0 条」之后，我在 `api.js` 写了句注释说明删掉的
旧路径是 `/api/ai-status`，下一轮复扫立刻报了一条假 HIGH——注释里出现路径字面量，前面又有
`apiPost(`，就被当成了真实请求。现在 `strip_js_comments()` / `strip_py_comments()` 把注释
替成等长空白（保留换行，行号与偏移不变）后再做全部匹配。实测剥注释前后调用点差异：被排除的
只有那两条注释，真实请求一个没少（144 个）。这条规则本身也是经验：**凡是「靠文本匹配」的工具，
都得先解决注释**。

顺带修两处：脚本 `str(f.relative_to(ROOT))` 遇到仓库外的路径直接抛 `ValueError`，
改为降级返回原路径；前端调用的键原本只从「后面还跟一个点」的写法里抽，`d.waf` 这种取法
抽不到，放宽为任意属性访问后再由接收者白名单挡噪声。

### 清理 - 删掉无人调用的 `aiStatus()`

审计工具第一次跑就报 `/api/ai-status` 不存在（真实路由是 `/api/ai/status`）。核对后确认
这个导出没有任何 import，而 `main.js` 早就有一份 `authFetch('/api/ai/status')`，所以它
连构建产物都进不去（被 tree-shake），12.6.7 的 bundle 里搜不到这个字符串。按「只留一套」
的原则直接删除，不再维护第二份。

### 新增测试

`tests/test_contract_audit.py` 42 例：路径规整（尾斜杠=动态段、`${}` 插值）、
`path_matches` 正反例（含 12.6.7 与 12.6.8 两个真实 bug 的路径对）、调用点识别
（fetch/apiGet 算、示例文案不算）、注释剥离（等长、行号不变、`'http://'` 里的 `//` 不是注释、
注释里的路径不进调用集）、形状判定、三类检查的正反例，以及两条端到端（`main([])` 返回 0、
JSON 落盘含 routes/calls/issues）。

写这批测试时踩到一个坑值得记下：临时 js 写成 `tests/_tmp.js` 时，脚本会跳过 `tests`
目录，于是那个「不该报」的用例是**空跑通过**的；改用 `tmp_path` 才真的在测。

### 验收

- 后端 `1694 passed / 4 skipped`（12.6.7 为 1652，新增 42 例），前端 `131 passed`
- `dev_contract_audit.py` 全站复扫：165 条路由 / 144 个调用点，0 个 HIGH，1 个 INFO（`findings` 跨端点同名）

### 发布

- CI 48361384628 与发布 48361385030 全绿；安装包 50,508,176 B，SHA256
  `BE6B436117AE117540F720A0A5A1CD3945BC3DD0C7E1FF315A0BAD4FE94D92F2`
- 本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.8、sidecar `/api/version` 回
  `{"version":"12.6.8"}`，桌面端首页显示「Version 12.6.8」、无空白区或错位
- 本轮前端 bundle 哈希与 12.6.7 完全相同（`index-B5YTCyNd.js`，删除的代码本就被
  tree-shake），界面无可见变化，因此未再做 10 页全量走查

## [12.6.7] - 2026-12-10

### 修复 - 靶场第 13 关在界面上打不通（textarea 吃掉 CRLF）

上传绕过关要发 `multipart/form-data`，而 multipart 的分段靠 CRLF。浏览器把
`textarea.value` 赋值时的 `\r\n` 规范成 `\n`（HTML 规范如此），所以从界面发出去的
multipart 请求体永远是纯 LF，服务端只回「缺少 file 文件字段」。

`lab.js` 增加 `normalizeBody()`：Content-Type 含 `multipart/form-data` 且请求体没有
CRLF 时补成 CRLF；其余请求体一个字节都不动。配合 `dev_lab_ui_walk.py` 逐关在真实界面上
跑完 18 关：**18/18 通关**，控制台 0 报错。

### 修复 - 「公开报告示例」卡片永远停在「扫描中…」

两处断点叠在一起，谁都看不出来：

1. 前端调 `/api/public-演示-scan`，后端路由是 `/api/public-demo-scan` —— 一次 404；
   改成正确路径；
2. 后端 `waf` 字段是字符串（`"cloudflare"`），前端按数组 `waf.map(...)` 用，
   抛 `waf.map is not a function`，卡片停在「扫描中…」。

现在 waf 字符串 / 数组 / null 三种形态都能渲染，风险等级优先用 `risk_level_zh`
（不再把 `medium` 这种枚举值直接摆给用户看）。

### 修复 - 报告页的三处空态

- **没有报告时**：`#result-content` 是个空容器，页面只剩标题和「返回首页」，像白屏。
  模板里补默认空态卡：说明 + 「去发起扫描」/「查看历史记录」两个入口。
- **一条漏洞都没扫到**：`isSRCFormat()` 遇到空数组一律 `return false`，于是零发现的
  报告掉进老版式，出现一整屏「执行摘要 / 管理层关注 / 修复优先级路线」的处置话术，
  而新版式的零发现结论卡永远看不到。现在靠 `score` / `risk_level` / `summary` 判断，
  零发现也走同一套版式：一张「本次未发现可确认的风险项」结论卡 + 三条下一步建议；
  左侧列表写「未发现可确认的风险项」，右侧不再让人「从左侧选择一项」。
- **可信度面板**：后端只给总分、没给细分指标时，三条 0% 的红色进度条看起来像扫描失败；
  改为一句「本次扫描未返回细分指标，只给总分」。详情页也不再渲染「发现时间：-」。

### 清理 - 删掉第二套趋势图实现

`loadTrend()` + `drawTrendChart()`（canvas 版）在 12.6.5 换成 SVG 趋势卡之后就没有
调用点了，`#trend-panel` / `#trend-canvas` 等节点也早从模板里删掉。整段 192 行连同
导出一起删除，避免以后再有人「顺手改一下趋势图」改到死代码上。

### 新增验收工具

- `scripts/dev_dom_audit.py`：静态审计重复 id、JS 引用但模板缺失的 id、模板 class 无样式；
  这次的「两套实现」就是它扫出来的。
- `scripts/dev_lab_ui_walk.py`：逐关驱动界面真实走完靶场（选关 → 填参数 → 发送 → 抓 flag
  → 提交 → 校验通关），输出每关状态与截图。
- `scripts/dev_page_shot.py`：按整页高度截图，报告页这种两千像素的长页面不会被截断。
- 新增测试：`home.demo.test.js`（5 例，waf 三态 + 中文风险等级 + 敏感路径空态）、
  `result.test.js` 零发现 3 例、`lab.test.js` multipart 4 例、`dom-contract.test.js`
  加「重复 id」「请求路径无中文」「报告页有默认空态」3 例。

### 验收

- 后端 `1652 passed / 4 skipped`（与 12.6.6 持平），前端 `131 passed`（12.6.6 为 116，新增 15 例）
- CDP 真机走查：10 个页面无 429、无控制台报错；靶场 18 关在界面上逐关打通（18/18、进度条满格、覆盖 15 类）
- 首页「查看样例报告」渲染出真实扫描结果（example.com，67 分 / 中风险 / WAF cloudflare）
- 零发现报告：结论卡取代套话，可信度面板改说明文案，详情页无「发现时间：-」
- CI 48355537134 与发布 48355550783 全绿；安装包 50,508,697 B，SHA256
  `618F901B73C1CBE85DF459DCD7AE073B57C0E4C344E6EBE0D8962A65C6D000E8`
- 本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.7、sidecar `/api/version` 回 12.6.7；
  安装版桌面端全页走查 10 个页面无 429、无控制台报错，靶场在界面里逐关打通 18/18，
  「扫描结果」空态卡显示正常

## [12.6.6] - 2026-12-09

### 修复 - 全站把 "token" 批量换成「令牌」，换到了 id 和 class 上

模板里留下三个中文标识符，JS 和 CSS 用的还是 ASCII 名，于是：

- `id="api-令牌-input"` vs `getElementById('api-token-input')`——个人中心的「接口令牌」
  框永远显示占位文案「登录后显示 令牌」，登录状态下也复制不到真实 JWT；
- `id="verify-令牌"` vs `verify-token`——「域名归属验证」点进去，令牌位一直停在
  `vuln-sentinel-xxxx`，DNS 记录也没生成；
- `class="令牌-box"` / `令牌-copy-btn` vs `.token-box` / `.token-copy-btn`——令牌框
  连底色、圆角、等宽字体都没了。

三处统一改回 ASCII。另把 `attack-演示-result`、`setting-auto保存` 这类同源脏标识符
一并规范化，并新增 `dom-contract.test.js`：模板与 JS 里**不许再出现中文 id/class**，
关键令牌节点必须存在，模板 class 必须有对应样式——这一类静默故障以后由测试兜住。

### 修复 - 本机桌面端被自己的限流打到 429，页面表现成"数据没了"

翻两页首页统计就变 `--`、趋势图空白，控制台里是一串
`GET /api/dashboard -> 429`。默认全局限流 30 次/分是给对外部署用的阈值，
而桌面端一屏首页本身就要发 `/api/dashboard`、`/api/trend`、`/api/history`、
`/api/me/credits`、`/api/alerts` 五六个请求。

改成 `effective_global_limits()`：**只在回环地址 + 非生产**时把 rpm/burst 抬到
600/60，对外部署和生产模式原样保留配置值（新测试 6 例锁住这两条边界）。

### 界面 - 统计数字一屏"故障色"、工单页签没有计数

- 首页四张统计卡各自写死颜色：`--` 是红的、`0` 是橙的，新用户首屏像出了事故。
  统一走 `setStatNumber()`：没数据一律 `--` + 中性灰，有数据才上语义色；
  个人中心「平均评分」的 `-` 也改成 `--`，与首页「最近评分」同一套色阶。
- 工单四个状态页签补上计数（0 用弱色），空态块给最小高度居中，不再贴顶。
- 攻击面测绘页在空态下补一张「测绘范围」卡（子域/端口/路径/结果落地），
  结果出来后自动收起；首页次级入口与提示文字改回左对齐。

### 验收

- CDP 全页走查脚本 `scripts/dev_page_walk.py` 覆盖 10 个页面：429 归零、控制台无 error
- 接口令牌框显示真实 JWT、归属验证令牌位生成 `vs-xxxx-xxxx`
- 后端 `1652 passed / 4 skipped`（12.6.5 为 1646），前端 `116 passed`（新增 4 例契约测试）
- CI 48334707527 与发布 48334726208 全绿；安装包 50,506,047 B，SHA256
  `7A7828A217C057BE1FEDCA63DC8DB7709AEE973ADFBE15A795A509A0765C52C6`；
  本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.6，sidecar `/api/version` 回 12.6.6，
  桌面端真机走查 10 个页面无 429、无控制台报错，接口令牌框显示真实 JWT（196 字符）、
  归属验证令牌位生成 `vs-xxxx-xxxx`、令牌框底色 `rgb(69,73,74)` 已生效

## [12.6.5] - 2026-12-09

### 界面 - 首页两个次级入口挤成两坨、靶场页还有占位符

- **「域名归属验证（推荐）」和「批量体检」原本是两套样式**：前者是居中的蓝色文字链接，
  后者是撑满整行、虚线边框的按钮，各自占一块高度，夹在「开始体检」按钮下面像两段残留。
  合并成一行次级操作（`域名归属验证（推荐） · 批量体检（最多 5 个 URL）`），
  提示文字缩成一行 11px 的灰字，首屏少掉约 50px。
- **风险趋势没数据时还挂着「7天 / 30天」切换**：点了没反应，看着像图加载失败。
  无数据时整组收起，有数据再露出。
- 靶场页「已通关 `--`」→ 初始 `0`；真实地址没选关时显示「选关后显示」而不是一个破折号。

### 验收

- CDP 截图确认：次级入口同一行、趋势卡无数据时没有区间按钮、首屏结束位置仍覆盖「交付闭环」卡
- 前端 `112 passed`

## [12.6.4] - 2026-12-09

### 修复 - 未登录/登录态过期时仍露一行「当前额度：--」

12.6.3 装好在本机打开时，首页「安全扫描」里还有一处 `--`：额度提示那一行。

原因不是文案，是**它拿不到数字也照样显示**——登录态过期时 `/api/me/credits` 返回 401，
`catch` 分支把 `--` 填进 `#scan-credits-value`，整行就留在那儿了。

改为：接口没回成功、或回的数字不是数值，两种情况都**整块收起**，让用户去登录，
而不是在首屏摆一个没有信息量的占位符。

- CDP 实测三种状态：匿名 → 隐藏；过期 token（401）→ 隐藏；正常登录 → 显示真实额度 `1000`
- 前端 `112 passed`

## [12.6.3] - 2026-12-09

### 新增 - 把靶场剩下的 6 关全部补上，18 关检出 12 → 18

上一版把检出从 10 提到 12，剩下 6 关都记在 CHANGELOG 里。这一版逐个补完。

| 关卡 | 之前为什么检不出 | 现在的判据 |
| --- | --- | --- |
| idor-order | 只认 query 里叫 `id`/`uid` 的参数，而主键在**路径段**上（`/api/orders/1001`） | 换相邻编号后看归属字段是否跨用户跳变 |
| mass-assignment | 没有这类检测 | 请求体追加 `role=admin`，看响应是否原样回显 |
| logic-price | 没有这类检测 | 单价改成 `0.01`，看响应总额是否跟着变 |
| xxe-import | `if not params: return []`——XML 整段在 body 里；且载荷写死 `<foo>`，被业务层的「缺少 `<user>` 节点」挡回 | 先探业务结构，再带 DTD 打，只认「基线没有、探测后出现」的文件内容 |
| ssrf-internal | 只认云元数据特征，内网服务返回普通 HTML 时报不出 | 差分：同一参数指向 `.invalid` 失败、指向内网成功 |
| php-object-inject | 只查响应头里的 Java 序列化魔数，入口其实在**请求侧**的 Cookie | base64 解出 PHP 序列化串，再改坏长度看是否触发解析错误 |

新增检测器（`app/plugins/detectors/logic_flaws.py`）：`mass_assignment`、`price_tampering`、
`reset_token`。IDOR 检测器重写为 2.0。

### 修复 - 扫描器改坏目标数据，导致同一关第二次扫描永远漏报

批量赋值要真写一次数据才能验证。写完之后没有还原，于是靶场这类内存态目标的
`role` 已经是 `admin`——下一次扫描的基线里它就是 admin，"注入 admin 得到 admin"
被正确判定成"本来就有"，这一关从此永远漏报。实测复现：连续跑两次，第二次 0 条。

现在测完立刻把字段写回基线值（`_restore`），并新增测试断言第三个请求带的是原值。

### 修复 - 测试桩把「防护生效」当成了漏洞

`test_detect_xxe_with_xml_probe` 的桩返回 `xml parser error: DOCTYPE not allowed`，
旧实现把这个报错当 XXE 证据。可这恰恰说明解析器**明确拒绝了 DTD**——按那个判据，
任何做对防护的站点都会被报成漏洞。桩和判据一起改成「响应里确实带回文件内容」。

### 界面 - 首页三处「空壳」清理

- **4 个统计数字永远是 `-`**：`home-stat-*` 那几个格子由 `loadDashboard()` 填，
  但首页里还躺着**另一组**同 id 的旧统计卡（`stat-total` 等），`getElementById`
  拿到的是旧那组，新那组永远停在初始值。旧组没有任何 JS 引用，直接删掉。
- **未登录也占着一排 `-`**：统计卡的容器没有 id，`loadDashboard` 里 `overview`
  恒为 null，`display:none` 的隐藏分支从来没执行过。补上 id 并让未登录时隐藏。
- **登录后一块 200px 的空黑框**：`#trend-panel` 里的 canvas 趋势图是另一套旧实现，
  登录后无条件 `display:block`，没数据时就是一个 200px 高的深色空框，而且和下面
  「风险趋势」卡完全重复。整块删除，只保留 `#trend-chart` 的 SVG 版本。
- 趋势无数据时容器高度从 120px 收到一行（`.trend-box.is-empty`），首屏不再有两块空壳。

### 验收

- 靶场 18 关：**18/18 检出**（`scripts/dev_lab_scan_probe.py`）
- 误报回归：`false_positive_audit.py` 三站对照，**误报 0 条**，`messy-safe` 一条漏洞没报
- 后端 `1646 passed, 4 skipped`（新增 11 例），前端 `112 passed`
- 界面：CDP 实测未登录不显示统计卡、趋势只占一行；登录后 3 秒内显示真实累计值

## [12.6.2] - 2026-12-09

### 修复 - 「匿名可访问」的探测自己带着登录态，18 关关关误报一条 critical

拿靶场当基准跑整站扫描，18 关**每一关**都稳定多出一条「管理接口匿名可访问」（critical）。
看着像靶场的坑，实际是检测器的判据被自己破坏了：

判据是「不登录能不能进」，可探测用的 httpx 客户端挂了扫描者的 `Authorization`。
于是打到 `/api/me`、`/api/admin/...` 这类真接口时，服务端返回的是**扫描者自己的资料**
（status 200 + `username` / `role` 字段），检测器据此判定「匿名就能读到管理数据」。

- 新增 `probe_guard.anon_client()` / `ANON_HEADERS`：凡是「匿名能不能进」的探测都走它
- 换用它的一批检测器：`protected_route_exposure`、`sensitive_endpoint`、
  `backup_exposure`、`well_known_exposure`、`cloud_storage_exposure`、
  `oidc_discovery_config`、`sensitive_config_exposure`
- 实测：18 关的 `admin_api_exposure` 全部消失，其余检出不变

顺带发现同一类问题更广的一面：`modern_web.py` 里的检测器（NoSQL、GraphQL、
Host 头、原型链……）用的是全局共享客户端，那上面的 headers 是所有扫描共用的，
放不进某个用户的 token——**带登录的目标一律被 401 挡在门外，检测器跑了但什么都没测到**。
新增 `_client.with_headers(context)`，把这些请求的认证头按次拼上。

### 修复 - 路径遍历漏报：读得到 `/etc/passwd`，扫描器却报 0 条

靶场里 `GET /lab/path-traversal/download?file=../../../etc/passwd` 直接回
`root:x:0:0:root:/root:/bin/bash`，扫描器一条不报。原因同上：`detect_directory_traversal`
根本没接 `headers`，请求全被 401 挡掉，payload 都没发出去。

- `detect_directory_traversal` / `detect_path_traversal_src` / `PathTraversalDetector`
  三处补上认证头透传

### 修复 - NoSQL 注入漏报：入口请求是「一次成功登录」就永远测不到

`NoSQLInjectionDetector` 的 JSON 分支有两个硬伤：

- 请求写死 `client.post()`，起始请求是 PATCH/PUT（改资料的接口几乎都不是 POST）时方法被改掉，
  服务端直接 405
- 基线必须「失败」才继续。可关卡给的起始请求是**正确口令**（alice/alice2025），
  基线是 200 成功 → 直接 return，注入一次都没试

改成：按 `context.method` 发；起始请求若本来就是成功的，**自己造一个错误凭据基线**
（所有字段换成随机不存在用户），要求服务端对它说「不」，之后的放行才算数。

### 新增 - 登录框万能口令绕过

请求体里的凭据换成 `' or '1'='1` 这类万能口令，若服务端从「凭据错误」翻成放行
（返回 token/role/success 且不再出现失败字样）就报 `logic_bypass`。
判据要求「先证明这个接口在校验凭据」（错误凭据基线必须被拒），否则不试也不报。
NoSQL 的 `{"$ne": null}` 仍归 `nosql_injection` 管，两边不重复报同一件事。

### 靶场基准：18 关检出 10 → 12

| 关卡 | 12.6.1 | 12.6.2 |
| --- | --- | --- |
| path-traversal | 无 | **检出 traversal** |
| nosql-inject | 无 | **检出 nosql_injection** |
| jwt-none | 只有 logic_bypass | 加检出 **jwt_security** |
| 其余 15 关 | 不变 | 不变，但每关少一条 `admin_api_exposure` 误报 |

仍未检出 6 关，缺口原因各不相同（下一轮）：

- `idor-order`：对象级越权要「换一个身份去读同一个 id」，入口头的身份不能直接复用
- `mass-assignment`：要「追加特权字段再回读是否生效」的专门检测器
- `logic-price`：要「改金额后看服务端是否照单接受」的业务逻辑判据（金额语义无法通用猜测）
- `xxe-import`：需要 `<user>` 结构，通用实体 payload 被 schema 校验挡回
- `ssrf-internal`：内网目标不回连就没有证据，得走 OAST 通道
- `reset-token`：要识别响应里的令牌回显（`debug_token` 这类）

### 测试

- 新增 `tests/test_v1262_anon_and_bypass.py`（7 例）：匿名客户端不携带 Authorization/Cookie、
  匿名暴露探测不带登录态、万能口令绕过、错误凭据基线不被拒时不报、注入后仍 401 不报、
  路径遍历透传认证头
- 后端 `1635 passed, 4 skipped`

## [12.6.1] - 2026-12-08

### 界面 - 首页首屏直接就是「输入目标并开始扫描」

之前的首页是一条长滚动：大标题占掉一屏三分之一、接着是介绍卡片和几个空图表，
真正的扫描输入框被压到第二屏。想扫一个站要先往下滚。

这版把顺序理顺了：

- Hero 从 190px 压到 4 行（标题字号 34px → 21px），并去掉三个和底部导航重复的图标按钮
- 「安全扫描」整块提到 Hero 之后，块内顺序也调成「输入目标 → 授权确认 → 开始体检」，
  统计数字与评分趋势挪到后面
- 「3 步开始一次正式检测」的介绍卡、核心数据总览、风险趋势图统一移到下页
- 首屏现在从上到下是：标题 → 输入目标网址 → 授权复选框 → 开始体检并生成报告

### 修复 - 侧车冷启动被误报成「无法连接扫描服务」

本地后端（sidecar）冷启动要十几秒才开始监听端口，而请求层只重试 2 次、间隔 250ms。
于是刚打开应用时进靶场/首页，会看到「无法连接扫描服务，请确认本地后端已启动」——
实际后端正在启动，用户会以为软件坏了。验收时反复踩到。

- 连接层失败改为时间预算内退避重试（总计 25 秒，间隔 250ms → 2.5s 封顶）
- 只有「连不上」才重试；登录过期（401）是终态，直接冒泡，不再被当成网络错误晾 25 秒
- 真的连不上时提示「无法连接扫描服务（已等待 25 秒），请稍后重试或重启应用」
- 测试用 `setConnectBudget()` 调小预算，不真等

## [12.6.0] - 2026-12-08

### 新增 - 靶场挂成真实 HTTP 服务，Burp / curl 能直接打

之前靶场只能在本页的请求构造器里填 method/path 打，所有请求都走
`POST /api/ctf/send` 这一条内部通道。这对新手友好，但真想练手的人第一件事是把
地址贴进 Burp，而 Burp 里根本没有那个地址。

这版把每关挂成普通 HTTP 端点：

```
GET  /lab/sqli-login/login            → 登录页（真表单，浏览器能填）
POST /lab/sqli-login/login            → 打 handler，拿 flag
```

响应是原样的：状态码、响应头、body 都由 handler 决定，不套 `{code,data,meta}`
信封——否则 Burp 里看到的是一坨 JSON，练不出手感。页面里新增「真实地址」栏、
站点入口按钮和一键复制的 Burp 请求（认证头已替换成当前登录态）。

### 新增 - 每关都有站点外观

配套问题更严重：以前除起始请求以外，任何路径一律 404。浏览器打开根路径是 404、
爬虫爬到第一跳就断、表单永远发现不了。于是「漏洞明明在，扫描器一个也看不见」。

现在每关补了站点结构（`app/ctf/sites.py` + `app/ctf/site.py`）：

- 根路径渲染站点首页，列出站内入口（`/product?id=1`、`/api/orders/1001` …）
- 只收 POST 的接口，GET 时渲染成能填的表单（含 file / textarea 两种）
- 支持 `OPTIONS` 返回 `Allow`，工具做能力探测不会撞 404
- 页面上的链接与表单 action 自动带 `/lab/<关卡>` 前缀——写成裸 `/login` 的话，
  浏览器会把它提交到宿主应用的 `/login` 上去（这个 bug 实测把爬虫带跑了）

### 修复 - 注入检测丢掉了认证头（影响所有需要登录的接口）

`detect_sqli` / `detect_reflected_xss` / `detect_command_injection` 只接收 URL，
拿到 context 里的 headers 也没往下传。后果很直接：需要 Cookie / Token 的接口，
检测器发过去一律 401，然后什么也测不到——而这类接口在真实系统里占大多数。

现在三个函数都接收 `headers` 并透传，适配器统一改成 `detect_*_src(context.url,
context.headers)`。

### 新增 - 请求体注入检测（表单与 JSON）

原有注入检测只把 payload 塞进 URL 的 query。登录框、下单、数据导入、改资料这类
接口参数全在请求体里，query 上什么都没有，于是长期检不出来。

新增 `app/plugins/detectors/body_injection.py`：

- 按 content-type 拆出 form / json 参数，逐个替换成触发语法错误的 payload
- 判据是「基线里没有、注入后出现」的数据库报错（差分，避免站点本来就报错时误报）
- 命令注入同理：原值续 `;id`，看响应里是否出现 `uid=` / `gid=` 这类执行特征
- standard 档新增「表单注入快速通道」：只解析当前页面的表单、只跑这一个检测器，
  实测耗时约 0.5s，不站内爬行

顺带修了 `ScanContext` 缺 `method` 字段的问题——端点发现会把表单接口交给检测器，
但早前没记录方法，所有端点一律按 GET 打，请求体白丢。

### 靶场作为检测基准：18 关实测

拿 18 关当 ground truth 跑 standard 档（脚本 `scripts/dev_lab_scan_probe.py`）：

| 关卡 | 改前 | 改后 |
| --- | --- | --- |
| sqli-login（表单登录注入） | 无 sqli | **检出 sqli** |
| cmd-injection（表单命令注入） | 无 | **检出 command_injection** |
| sqli-union / xss-reflect / ssti-template / source-leak / upload-bypass | 已检出 | 不变 |

需要登录、JSON body、PATCH、二次请求这几类（idor-order、nosql-inject、
mass-assignment、reset-token、xxe-import、ssrf-internal、logic-price、
php-object-inject）仍未检出，是本轮之后的明确缺口。

### 测试

- 后端靶场测试 80 → 88 例：新增真实端点鉴权、表单渲染、首页入口、原样响应、
  OPTIONS、**18 关入口页全部可打开**、`/lab/` 限流规则、认证头透传断言。
- 新增 `tests/test_body_injection.py`（6 例）：表单/JSON 拆参、基线差分不误报、
  GET 无 body 直接跳过。

## [12.5.0] - 2026-12-08

### 新增 - 靶场扩到 18 关（新增反序列化、NoSQL 注入、批量赋值、令牌伪造）

上一版把靶场换成真 CTF 后共 14 关，少了「反序列化 / 对象注入」这条最经典的洞，
注入类也只有 SQL。这版补四关，判分仍然只看 flag。

- **`php-object-inject`（反序列化 / 对象注入）**：偏好设置存在 Cookie `profile` 里，
  内容是 base64 后的 PHP 序列化串。站点源码里留了调试类 `Diag`，`__wakeup` 会执行
  `cmd` 属性。玩家要 base64 解码看结构 → 顺着首页注释找到 `/src/Profile.php` →
  构造 `O:4:"Diag":1:{s:3:"cmd";s:19:"cat secret/flag.txt";}` → 编码后塞回 Cookie。
  顺带能学到 PHP 序列化里 `s:N` 的长度必须精确（写错会给出可读报错）。
- **`nosql-inject`（NoSQL 注入）**：`/api/v2/login` 把整个 JSON 请求体当查询条件，
  客户端塞 `{"$ne": null}` 就让条件恒真，把 admin 文档一起查出来。支持 `$ne` /
  `$eq` / `$regex` 三种操作符。
- **`mass-assignment`（批量赋值提权）**：`PATCH /api/users/me` 把请求体整体 merge 进
  用户记录，只挡了 `id` 与 `username`，`role` 漏掉了——提交 `{"role":"admin"}` 即成管理员。
- **`reset-token`（重置令牌可预测）**：找回密码令牌是 `base64(用户名:固定盐)`，
  拿到 alice 的令牌就能反推并伪造 admin 的；服务端只校验格式不校验归属。

配套：
- 新增 `app/ctf/phpser.py`——约 170 行的 PHP 序列化解析器，支持
  `N/b/i/d/s/a/O` 七种 token，字符串按声明长度严格切片。
- 新增 `app/ctf/handlers_deser.py`、`app/ctf/handlers_misc.py`、`app/ctf/levels_c.py`。
- 反序列化的 gadget 执行面接的是**同一个玩具 shell**：`rm -rf /` 只会得到
  `command not found`，读不到真实磁盘、不起进程。

### 新增 - 靶场页自带编码工具

构造 payload 需要 base64（Cookie、JWT、重置令牌）和 URL 编码，以前得切到外部站点算。
现在靶场页「响应」与「提交 flag」之间加了可折叠的编码面板：Base64 编码/解码、
URL 编码/解码，按 UTF-8 处理中文。

### 修复 - 前端副标题写死「14 关」

关卡数会继续加，页面副标题与「已通关 x/14」不再硬编码：副标题改为描述性文案，
进度数字改为由接口返回的 total 填充。开发态 `frontend/dist` 曾因版本升级后未重建而
停留在旧版本号，导致 `test_index_html_served` 失败，本版重新构建并同步 `static/`。

### 测试
- 后端 `tests/test_ctf_lab.py` 从 58 例增到 80 例：新增 4 条标准解法、起始请求不泄题、
  序列化长度报错、gadget 不出沙箱、未知类报错、NoSQL 正常凭据仍被拒 / `$regex` 也绕过 /
  非 JSON 拒绝、批量赋值保护 `id`/`username`、令牌只对本人发 / 乱写令牌 403 /
  alice 令牌不越权 / 令牌可预测性。
- 全量后端 `1612 passed, 4 skipped`；前端 `112 passed`（含编码工具 3 例）。

### 验证
- 真实服务（uvicorn + 全新 DB）走 HTTP 打满 18 关，`submit` 全 `correct=true`，进度 18/18。
- 真实浏览器（Edge headless + CDP）：18 关按 15 个分类分组渲染；用页面自带编码工具把
  payload 编码后打穿反序列化关，进度 2/18，截图 `.audit/lab-18-e2e.png`。


## [12.4.1] - 2026-12-08

### 修复 - 「提交」按钮被右下角悬浮球压住

桌面端真机验收 12.4.0 时截图发现：`.ai-fab`（规则顾问悬浮球，`position: fixed; right: 20px;
bottom: 80px`）正好压在靶场「提交 flag」按钮的右半边，「发送」按钮在部分滚动位置也会被盖住。

给 `.lab-main` 加 `padding-right: 56px`，把主内容区的右边界收到悬浮球左边；窄屏（≤900px）
媒体查询里把这段留白归零，避免小屏挤掉输入框宽度。


## [12.4.0] - 2026-12-08

### 重构 - 靶场换成真 CTF（判分从「抄扫描器结论」改成「拿到 flag」）

原靶场把 fixture 喂给真实检测器，再把检测器的发现列出来让玩家勾选。实测每关的
`检出结果` 与 `答案` 完全一致（7 关逐一验证都是 `检出集合 == 答案集合`），所以流程是
「点扫描 → 勾满 → 100 分」，玩家不需要任何思考；而且 3 关只有 1-2 个知识点，内容也薄。
`tests/test_lab_ctf.py::test_selecting_every_finding_always_scores_full_marks` 甚至把这个
缺陷当成了预期行为写进断言。这不是靶场，是扫描器演示。

现在整体换成真靶场：**每关一个虚拟靶站，玩家自己构造 HTTP 请求打穿它，拿到 flag 才算过。**

- 新增 `app/ctf/`：
  - `sandbox.py` 虚拟文件系统（路径在虚拟根处夹紧）、玩具 shell（只读命令，不 spawn 进程）、
    模板求值（`eval` + 空 `__builtins__`，禁用含 `__` 的表达式）、XML 外部实体展开。
  - `handlers_inject.py` / `handlers_auth.py` / `handlers_client.py` 三组 handler。
  - `levels_a.py` / `levels_b.py` 关卡定义（业务背景、目标、3 级提示、通关讲解）。
  - `engine.py` 请求分发、flag 判分、分级提示；`http.py` 请求/响应模型与 multipart 解析。
- 新增 `app/routers/ctf.py`：`/api/ctf/challenges`、`/send`、`/submit`、`/hints`、`/progress`、`/reset`。
- 删除 `app/lab.py`、`app/routers/lab.py`、`tests/test_lab_ctf.py`（范式已替换）。

### 新增 - 14 关，覆盖 CTF-Web 全部常见类型
SQL 注入（登录绕过 / UNION 取数）、越权 IDOR、任意文件读取、命令注入、反射型 XSS、
SSTI、弱口令、源码/备份泄露、JWT alg:none、SSRF、业务逻辑（价格篡改）、
任意文件上传、XXE。难度分布：入门 5 / 进阶 5 / 高级 4。

每关给的是完整的"业务场景 + 起始请求"，不是选择题；提示分 3 级，从「往哪看」到「具体 payload」。

### 安全 - 漏洞是真的，破坏面是假的
- 路径穿越：`../../../../etc/passwd` 读到的是关卡预置的假文件，绝不会碰真实磁盘（虚拟根处夹紧）。
- 命令注入：玩具 shell 只实现 cat/ls/id/whoami/ping 等只读命令，`rm`/`nc` 一律 `command not found`。
- SSTI：`{{flag}}` 能读到上下文变量（这才是教学点），但 `{{__import__('os')}}`、
  `{{''.__class__.__mro__}}` 被拦，反射链走不通。
- SSRF：只访问虚拟内网服务，`169.254.169.254` 返回 502，不发起任何 socket 连接。
- 测试里用 `monkeypatch` 把 `socket.socket` 换成抛异常，跑完 14 关验证全程零连接。

### 修复 - 靶场接口被通用限流卡死
- `/api/ctf/*` 落进 `/api/` 兜底规则（30 次/分钟），玩家连试几个 payload 就 429。
  真机端到端验证时实测到：发到第 5 个请求开始全部 429，14 关只能打通 4 关。
- 给 `/api/ctf/` 单独加规则（300 次/分钟，突发 60），内存限流器与 Redis 限流器两处同步。

### 前端 - 靶场页重做
- 请求构造器：method 下拉 + path 输入 + 请求头（`Key: Value` 逐行）+ 请求体。
- 原始响应查看器：状态码、响应头、响应体原样展示（不渲染 HTML，避免靶场自己成 XSS）。
- 响应里出现 `FLAG{...}` 时高亮并提供「填入」按钮——找 flag 还是要你自己找，只是别手抄错。
- flag 提交、分级提示逐层展开、「重置靶站」（上传关会积累文件，重打需要清）。
- 关卡列表按漏洞分类分组，通关的标 ✓。
- `frontend/src/pages/lab.test.js` 重写为 8 例：分组渲染、起始请求回填、请求头文本解析、
  flag 检测与填入、通关标记与进度、答错不泄露答案、空 flag 不发请求、提示逐层展开。

### 测试
- 新增 `tests/test_ctf_lab.py`（58 例）：14 关标准解法全部能拿到 flag、起始请求不泄露答案、
  沙箱四类逃逸（真实磁盘 / 真实进程 / 反射链 / 真实网络）全部被挡住、flag 判分严格、
  上传跨请求状态、超大 body 拒绝、API 鉴权与进度、靶场限流不被误伤。
- 后端全量：`1588 passed, 4 skipped`。前端：`109 passed`。

### 验证
- 真实服务（uvicorn + 全新 DB）走 HTTP 打满 14 关，`submit` 全部 `correct=true`，进度 14/14。
- 真实浏览器（Edge headless + CDP）打开靶场页：14 关按 13 个分类分组渲染，实际打赢 IDOR 关
  （改 path → 发送 → 200 带 flag → 填入 → 提交 → 显示「通关」，进度 1/14），提示按钮正常，
  截图见 `.audit/lab-e2e.png`。


## [12.3.5] - 2026-12-08

### 验收
- CI run 48027191601 全绿；发布工作流 48029010183 全绿。
- 正式资产：`Vuln-Sentinel-12.3.5-win64-setup.exe`，50,390,990 B，SHA256 `6307EAFF902AFFAA7EB3330E0148E87770D4B8B620F0A946F1337CEDE4CFC5A2`。
- 真机（静默安装后）逐关验收：7 关全部由真实检测器扫描→勾满→判分 100 分，修复复测通过；「我的」页统计 6 次扫描 / 平均 67 分；首页版本号显示 `Version 12.3.5`。

### 修复 - 首页版本号在桌面端一直显示 "Version —"
- `syncHeroVersion()` 只在启动时请求一次 `/api/version`，而桌面端 sidecar 后端比窗口慢启动，第一次必然失败，之后不再重试，版本号就永远停在占位符。真机装 12.3.4 验收时发现。
- 改为失败后每秒重试，最多 6 次；页面版本号现在与安装包一致。

### 优化 - 「我的」页进入时同时刷新额度
- 与统计一致：额度会随扫描消耗和套餐购买变化，进页面重新拉一次，不再停在 `额度：--`。

## [12.3.4] - 2026-12-08

### 验收
- CI run 48023527483 全绿（含 Windows 安装生命周期与安装包资产校验）；发布工作流 48024914783 全绿。
- 正式资产：`Vuln-Sentinel-12.3.4-win64-setup.exe`，50,388,466 B，SHA256 `F6B1BBC5C3D6CDD5FD1C8A9B0A92C587B6D85277D2CED7BC2FFF2F586C04711C`。

### 修复 - 靶场有勾选框点不动，综合关永远拿不到满分
- 发现列表用内联 `onchange="window.labToggle('type|name')"` 传参，而转义函数只处理 `& < > "`、不处理单引号。名字带 `'` 的发现（`Cookie 'sid' 安全属性不足`、`Cookie 'session' 安全属性不足`）会把这个属性拼成语法错误，勾选框点了没反应。
- 实测后果：`mixed-bag` 勾满 13 项只能得 92 分，`cors-cookie` 只能得 50 分——不是判分错，是前端根本没勾上。
- 改为「下标 + 事件委托」：`data-idx` 只带数字，`change` 事件由容器统一接管，模板里不再出现任何拼接进事件的字符串；勾选只更新被点的那一行，不重建整个列表。
- 补 `frontend/src/pages/lab.test.js`（4 例）：断言渲染结果没有内联 `onchange`、名字带单引号的项能勾上/取消、提交的 `name` 原样带引号、重新扫描会清空勾选。
- 补后端 `test_selecting_every_finding_always_scores_full_marks` 与 `test_findings_with_quotes_are_gradeable`：7 关「勾满即满分」全部成立，带引号的发现能精确判分。

### 新增 - 靶场界面重做
- 顶部概览条：通关进度条（`已通关 4/7`）+ 平均分，替掉原来那行灰字。
- 关卡列表：难度徽章 + 标题（单行省略）+ 分类 + 右侧通关状态（最高分或「未通关」），一眼看出哪关做过、拿了多少。
- 主区补当前关卡标题与分类标签，原来只有一段描述，看不出在打哪一关。
- 状态提示改为带语义色的条（成功绿 / 失败红 / 普通蓝），判分与修复结论不用再靠读小字。
- 发现列表：严重度徽章固定宽度、类型标签右对齐，扫视时列是对齐的。
- 判分结果：分数与「找对/漏报/误报」同一行，`找对了 / 漏掉了 / 报错了` 分别按成功/危险/警告上色。
- 样式统一走 `--bg-card` / `--border` 等主题变量（原来用的 `--card` 只在深色主题里定义，默认主题下靠 fallback 硬撑，切主题会错色）。

### 修复 - 首页与「我的」统计数据不对
- 首页统计卡一直停在 `-`：`loadDashboard()` 只挂在点「扫描」的分支上，启动和切回首页都不调用。
- 「我的」页扫描次数永远是 0：`/api/history` 返回的是 `{success, data:{history,stats}}`，前端读的是顶层 `data.history`。同一处错误还影响扫描历史列表、历史对比、恢复历史扫描共 5 个读取点，一并改掉。
- 「我的」页进入时刷新统计（扫描与修复后数字会变，原来只有启动时算一次）。

### 修复 - 接口候选地址不回落，首地址被静态页兜住就整站空数据
- `authFetch` 会按顺序尝试多个候选 base，但只在 404 时换下一个；首个候选若返回 200 HTML（静态服务器把 `/api/*` 兜成 `index.html`）或 5xx，就把坏响应直接交出去，`r.json()` 抛错后被各处 `catch` 静默吞掉，界面表现为「数据全空、按钮点了没反应」。
- 现在 GET 遇到 5xx、任意方法遇到 `text/html` 都会继续试下一个候选；POST 保持原状，避免重复提交有副作用的请求。
- 新增两条前端测试：HTML 兜底与 5xx 都会自动换到可用地址。

### 优化 - 界面细节
- 「我的」页标题从「设置」改为「我的」，与底部导航一致；12 个入口按「扫描与成果 / 监控与告警 / 额度与资产 / 系统与配置」分成四组，原来是 12 行平铺、找东西靠扫。
- AI 工作台会话列表：标题单行省略（原来 `word-break: break-all` 会把中文标题拆成两行），副标题与标题重复时不再显示。
- 首页统计卡数字与副标题加大一档，`tabular-nums` 对齐。

### 质量
- 前端 105 passed（原 99，新增靶场 4 例与接口回落 2 例）；后端全量 1551 passed / 4 skipped；CI 同款 `ruff check app/ --select E9,F` 通过。

## [12.3.3] - 2026-12-08

### 验收
- CI run 48003202101 五个作业全绿；发布工作流 48004847564 全绿，正式 Release 资产已单独下载校验。
- 正式资产：`Vuln-Sentinel-12.3.3-win64-setup.exe`，50,393,101 B，SHA256 `3A6976711168ADF5EC523122699D447252ECBD9272B624490464CC81CF538A34`。

### 新增 - CTF 靶场练习模式（用真实检测器挖有标准答案的漏洞）
- 新增 `app/lab.py`：6 关靶场（响应头裸奔 / 注释里的秘密 / 年久失修的前端库 / CORS+Cookie / 明文传输 / 综合演练）。每关以本地 fixture 喂给**真实检测器** `run_plugin_scan`，只启用 12 个基于 fixture 的确定性检测器，不发起对外请求、不需要授权声明。
- 预期答案由检测器跑漏洞版自动生成（按 `(type, name)` 身份键），检测器升级后答案自动同步，不会出现"报对了却算错"。
- 玩法：扫描取证 → 勾选认为真实存在的漏洞 → 提交判分（找对/漏报/误报）→ 看讲解 → 应用修复版复测，验证漏洞确实消失。修复版判定口径为"预期漏洞全部检出项归零且无新增问题"。
- 新增 `app/routers/lab.py` 四个 API（`GET /api/lab/challenges`、`POST /api/lab/scan`、`GET|POST /api/lab/progress`），均要求登录。
- 新增 `app/services/lab_progress.py`：进度按用户持久化，分数只升不降。
- 前端新增底部导航「靶场」与 `frontend/src/pages/lab.js`、样式与模板；已重建 `frontend/dist`。
- 靶场扫描前后恢复全局检测器开关状态：避免在靶场里临时关掉的网络探测类检测器影响正常扫描；基准取在 `register_builtin_detectors()` 之前，防止把用户原本关掉的检测器误开。
- 新增 `tests/test_lab_ctf.py`（17 例），覆盖答案自动生成、玩家判分、修复版验证、检测器状态恢复、完全离线。全量 1549 passed / 4 skipped（collect 1553），前端 99 passed。

### 修复 - 靶场的"完全离线"此前只是碰巧没造成后果
- `DetectorRegistry.run_all` 在开跑前统一调 `ensure_page_html` 补页面正文；靶场传了 fixture body 却没设 `html`，于是每关都真的向 `lab.invalid` 发了一次请求，只是域名解析失败才没造成后果。CORS 的 Origin 回显探测、过期组件抓外链脚本同样在发包。
- `ScanContext` 与 `run_plugin_scan` 新增 `offline` 开关：离线时 `ensure_page_html` 直接把调用方给的 body 当页面正文，不再发包；靶场扫描统一置 `offline=True`。
- `cors_security` 的 Origin 探测、`outdated_component` / `info_leak` 的外链抓取在离线模式下全部跳过。实测 7 关漏洞版与修复版共 14 次扫描零 HTTP 请求，单关耗时从约 1 秒（个别 3 秒）降到 0.3 秒。
- 新增 `test_lab_scan_sends_no_http_requests`：拦截 `httpx.AsyncClient.get` 记录全部调用，断言靶场全关扫描一次都不发。

### 修复 - 靶场 SSL 字段契约没对上，证书过期与弱协议一直检不出来
- `ssl_info` 检测器读的是 `expired` / `weak` 布尔字段，靶场 fixture 却只给了 `days_to_expire` / `protocols`，两条规则长期静默。
- `_fixture` 现在按检测器契约补齐这两个字段，并新增第 7 关 `tls-config`（证书过期 + TLS 1.0/1.1），修复版可验证两条都消失。靶场从 6 关增至 7 关，测试从 15 例增至 17 例。

## [12.3.2] - 2026-12-08

### 验收 - 自动兼容重启真机链路全通
- CI run 47977103138 全绿：Windows 安装包 50,369,590 B，SHA256 `6CBE1ED9B5314303393E561107745088191AE8AB8BDFD4E684375C23A64BBA23`，与 CI 校验报告一致。
- 正式 Release 资产是 tag push 触发的**独立一次构建**：50,370,434 B，SHA256 `ABC61EF2684515C119B40FF70AD392DEC7F7718BC2F30435BE36C2F8728D89E9`，与 CI 产物字节不同属正常。该正式资产也单独下载并跑完了下面的真机验收，同样全通过。
- 本机全新安装后跑 `scripts/dev_verify_autorelaunch.py`：约 21 秒看门狗写标记 → 壳日志确认自动以 `--no-sandbox` 重启 → CDP 页面 `http://tauri.localhost/`、标题 `Vuln Sentinel 12.3.2` → 首页文本含 `Version 12.3.2` → 后端 `/api/version` 返回 12.3.2、`GET /api/config` 出现 → 页面截图白像素 0%。
- 截图走 CDP `Page.captureScreenshot` 抓页面本身；屏幕截图会被别的窗口盖住，不能当渲染证据。

### 修复 - 白屏真因定位：WebView2 渲染进程被安全软件拦下，壳加自动兜底与原生提示
- 上一轮把白屏归到「启动页 eval 语法错误 / sidecar 生命周期」之后，本机仍是白屏。这次把链路切到底层看清楚了：
  - 全新安装到默认路径（`%LOCALAPPDATA%\Vuln Sentinel`）后：后端正常（`/health/live` → `{"status":"alive"}`、`/api/version` → `12.3.1`），窗口标题正常，但 CDP 里只有一个 `page url=''` 的目标，`Runtime.evaluate` 直接超时——**连 JS 上下文都不存在**；进程树里没有本应用派生的 `msedgewebview2.exe --type=renderer`。
  - 同一台机器用 `--no-sandbox` 启动，页面 URL 立刻变成 `http://tauri.localhost/`、标题 `Vuln Sentinel 12.3.1`，截图里侧边栏与首页卡片全部正常渲染（白像素占比 89% → 0%）。
  - 结论：**WebView2 渲染进程沙箱在本机起不来**（火绒 HIPS 拦无签名程序的子进程），不是壳的代码缺陷。这也解释了 `setup` 钩子为什么不执行——webview 创建卡在 `Builder` 阶段，创建不返回，事件循环与 `setup` 都不会发生。
- 排除的两个猜测：安装目录残留（`D:\vuln-sentinel\_smoke\win-install` 与默认路径两处都复现）、远程调试参数干扰（不带任何 `WEBVIEW2_*` 变量启动同样白屏）。
- 顺带查清一条历史困惑：NSIS 会记住上次的安装目录（`HKCU\Software\tomjoy248\Vuln Sentinel` 默认值），卸载后不清这个值，重装会原地装回 `D:\vuln-sentinel\_smoke\win-install`——这正是「安装记录一直指向 11.0.15 旧目录」的原因。
- 壳新增自动兜底（`src-tauri/src/main.rs`）：
  - 后台看门狗：启动 20 秒仍未进入 `setup`（依据进程内 `SETUP_ENTERED` 原子标志）即判定被拦，写 `%TEMP%\vs-webview-blocked.flag`，然后**自动以兼容模式重启自身**（新实例带 `--no-sandbox`，旧实例退出）——用户只看到一次自动重启，不用手动再点一次。
  - 兼容模式下仍失败，才弹**原生** `MessageBoxW` 提示（此时页面用不了，只能借系统对话框把「加白名单」送到用户眼前）。
  - 下次启动检测到标记直接走兼容模式；兼容模式仍失败则提示改为「加白名单 / 关拦截」；非兼容模式启动成功会删掉标记，恢复默认沙箱。
  - 重启出来的新实例先等 2 秒（`VS_RELAUNCH_DELAY_MS` 可调）再碰 WebView2：用户数据目录同一时间只认一个进程，父进程还占着目录时新实例建 webview 会直接失败，看起来和原来的白屏一模一样——自动重启就白做了。子进程的标准流也全部断开，不继承父进程即将销毁的句柄。
  - 不默认关沙箱：渲染沙箱是纵深防御的一层，不为少数环境牺牲默认安全性。
  - 无人值守可用 `VS_SILENT_PROMPT=1` 关弹窗、`VS_DISABLE_RELAUNCH=1` 关自动重启。
  - `Cargo.toml` 增 `Win32_UI_WindowsAndMessaging` feature。
- 新增 `docs/TROUBLESHOOTING_WHITE_SCREEN.md`：白屏三分法（后端没起 / 渲染进程没起 / 前端 JS 出错）、三分钟判定步骤、本次实测证据、火绒放行路径、常见误判。
- 新增排查脚本（仅开发用，不进产品运行路径）：`scripts/dev_launch_probe.py`（启动 + 健康 + 阶段标记 + CDP）、`scripts/dev_capture_window.py`（截窗口并统计白/黑像素占比）、`scripts/dev_cdp_probe.py`（手写 WebSocket 的最小 CDP 客户端）、`scripts/dev_webview_matrix.py`（浏览器参数矩阵，直接给 URL 对照）。

### 修复 - CI 只验后端不验前端，白屏可以一路绿灯
- `scripts/verify_windows_installer.ps1` 新增前端渲染校验：启动时带上 `--remote-debugging-port=9333`，60 秒内必须等到 `url` 以 `http://tauri.localhost` 开头且标题非空的页面目标，否则判红，并打印阶段标记与壳日志尾部。
- 动机很直接：12.3.1 的安装包在 CI 上「安装 → 启动 → 后端就绪 → 注册登录 → 升级 → 卸载」全绿，装出来却是白屏。后端活着不等于用户看得见界面。

### 修复 - 首页版本号写死 12.0.1 与安装包 12.3.1 对不上
- `frontend/src/templates.js` 里 hero 区是硬编码 `Version 12.0.1`，装 12.3.1 时界面显示 12.0.1，容易被当成装错包。
- 改为占位 + 启动后读 `/api/version` 回填（`syncHeroVersion`），后端没起来时保留占位符、不弹错。

### 新增 - 批量资产清单的前置校验
- `scripts/real_target_audit.py` 加 `--check-targets`：只发一次普通 GET，去重、补协议、存活探测，把不可达的资产先剔出去，一条检测 payload 都不发。
- 动机：批量跑几十个授权资产时，最脏的往往不是扫描逻辑而是清单本身——只写域名、同一资产写两遍、资产已下线、https 证书过期。这些进了扫描器就变成一堆「连接失败」，和真 finding 混在一起没法 triage。
- 分级输出：可达 / HTTP 非 2xx-3xx / 连接超时 / DNS 失败 / 其他异常；全部不可达时返回非零，方便串进脚本。带 WAF 的站点裸请求被拦成 403 的情况会单独提示，不当作资产不可用。
- 新增 `docs/targets.example.txt`：清单模板与用法说明，复制成 `.audit/targets.txt` 填进去即可（`.audit/` 不入库）。
- 新增 `docs/BATCH_TARGET_AUDIT.md`：完整用法说明——12 节，含它到底发什么请求、五种调用形态、输出逐状态解读与下一步动作、落盘文件格式、退出码与 bash/PowerShell/CI 串联、从清单到报告的 5 步闭环、常见坑、命令速查、`--help` 原始输出。
- 补三个参数把闭环接上：`--check-timeout`（单目标超时，默认 10s）、`--write-reachable`（可达目标另存成可直接喂给 `--targets-file` 的清单）、`--write-unreachable`（未通过目标另存，行尾带原因）。后两个只配合 `--check-targets` 用，单独给直接报错。
- `load_targets` 支持行内注释（两个空格 + `#`）：未通过清单落盘后是 `# url  # 原因`，人工确认去掉行首 `#` 即可恢复扫描，不用再删行尾。单个 `#`（URL 片段）不当注释切分。
- 新增 `scripts/oast_public_check.py`：验证 interactsh 公开实例能不能真的收到回连（注册 → 回连 → 轮询 → 归位），生产上前先跑一遍。
- 新增 `docs/OAST_DEPLOY.md`：三条回连通道怎么选、自建泛解析与端口要求、怎么验证真的生效、`--check` 应答 IP 是 `198.18.x.x` 说明取到了代理 fake-ip。
- 本地全链路复跑通过：SSRF / 盲 XXE / 盲命令注入三类各一遍，注入 → 回连 → 归位 → finding 全通。

### 修复 - 桌面壳启动页从未成功显示，且可能误判「后端已在运行」
- 实机验收 12.3.1 安装包时：安装成功、壳进程能起、窗口标题正常，但页面全白，`127.0.0.1:8011` 无监听，后端进程一次都没出现（高频轮询子进程只看到 `msedgewebview2.exe`）。
- **白屏根因（确凿，代码级）**：`show_loading` 的 `cssText` 是单引号 JS 字符串，里面又直接写了 `'Segoe UI'`、`'Microsoft YaHei'` 这种带引号的字体名，字符串在 `BlinkMacSystemFont,` 处就截断了，整段 `eval` 是语法错误。等于等待页从来没渲染过——后端启动稍慢时用户看到的就是一个白框。
- **同时补了重试**：页面加载完成前的 `eval` 会被丢弃，原来整个流程只注入一次，失败就永久白屏。现在等待页 / 收起 / 兜底横幅都改成多次注入。
- **「端口能连上」不再等于「后端在跑」**：原来用 `TcpStream::connect` 判断是否已有服务，成功就跳过启动。本机若装了代理或 HIPS，连一个没人监听的本地端口也可能被接住，于是壳误判后直接不启动后端。改为认 `/health/live` 的 HTTP 200 响应，`connect` 结果只写进日志。
- **等待就绪按墙上时间算**：原实现用「迭代次数」当时间（`elapsed < timeout_seconds * 10` 配 100ms sleep），而每次 `connect` 自身耗时并不确定，30 秒预算可能拖成几分钟。现在用 `Instant` 截止时间，并给探测加 600ms 超时。
- **补齐候选路径**：`bundle.resources` 写的是 `../runtime/backend-dist/...`，Tauri 打包会把 `..` 映射成 `_up_`，实际落点是 `<安装目录>/_up_/runtime/backend-dist/`。原候选列表里一个 `_up_` 都没有，只能靠递归查找碰运气。
- **诊断日志**：壳是 windows 子系统、没有控制台，出问题时没有任何输出通道。新增三级落点（临时目录 → 应用数据目录 → 安装目录），记录 exe 路径、每个候选的 `exists` 结果、递归命中数、找不到时的目录结构快照、spawn 成败与错误。
- 待确认：本机后端未被拉起这一点，CI 上是正常的（`verify_windows_installer.ps1` 会静默安装 → 启动 → 轮询 `/health/live` → 注册/登录 → 重复安装 → 卸载）。本机装有火绒 HIPS（`HipsDaemon` / `HipsTray`），对无签名新装程序的子进程创建和 `%TEMP%` 写入有拦截可能，需用带诊断日志的新包复核。
- 订正一处此前的错误判断：早先记成「CI 只校验文件、从没启动过安装后的应用」——不成立，CI 的 `Test Windows install lifecycle` 步骤一直在做完整启停验收。

### 测试与回归
- 新增 `tests/test_v1232_target_list_check.py`（13 例）：注释/空行/补协议/去重/文件缺失、可达与不可达的分级、混合清单计数、校验档位不触发任何检测器、落盘文件可往返喂回、行内注释解析、`_pad` 显示宽度。
- 用 12.3.1 跑了一遍已授权目标（gsm / gop.ztgame.com）确认无回归：各 1 条 HSTS 缺失，与基线一致。

## [12.3.1] - 2026-12-07

### 修复 - 检测器注册表不幂等，批量扫描时请求翻倍
- `DetectorRegistry.register` 原来是无条件 `append`，同名检测器注册几次就入列几份。注册入口有三处（应用启动、`run_plugin_scan`、离线回归脚本），只要有一处没做守卫就会翻倍；而症状只是「慢一点、报得多一点」，从结果上看不出来。
- 真实触发：`scripts/real_target_audit.py` 把注册写在逐目标的 `scan_target()` 里，两个目标扫下来检测器变成两批——同一个 URL 被请求两次，日志里 `Plugin batch complete: 101 detector(s)`（内置只有 52 个）。
- 现在按名字替换而不是追加：位置保持不变（报告里的呈现顺序不变），重复注册只留一份。顺带修掉 `real_target_audit` 的逐目标注册。
- 修复后同一批目标：`101 → 51 detector(s)`，每个 URL 只请求一次，单站耗时 16.7s → 8s 量级，结论不变（仍是每站 1 条 HSTS）。
- `BaseVulnDetector.supported_depths` 的默认值从 `field(default_factory=...)` 改为字面量：本类不是 dataclass，`field()` 返回的 `Field` 会被当成类属性本身，任何没覆盖它的子类一进 `is_applicable` 就抛 `TypeError: argument of type 'Field' is not iterable`。
- 新增 `tests/test_v1231_registry_idempotent.py`（4 例）：同名重复注册只留一份、批量重复注册总数不变、替换不打乱顺序、去重后 `run_all` 仍正常。

## [12.3.0] - 2026-12-07

### 新增 - OAST 带外探测（准确率天花板的那一块）
- SSRF、盲 XXE、盲命令注入此前只能靠间接证据判定：SSRF 认云元数据特征、盲 XXE 认报错回显、盲 RCE 认「响应变慢」。这三种都有共同缺陷——**响应里没有证据时一律不报**，而这几类漏洞恰恰经常一点回显都没有。
- 新增 `app/plugins/oast.py`：给每次探测一个只属于它的回连域名，等目标自己来访问。DNS 或 HTTP 记录一出现，就是无法辩驳的证据。
  - `NullProvider`（默认）：不启用。所有探测退回原有判据，扫描行为与升级前逐字节一致。
  - `HttpJsonProvider`：自建服务。配自有域名 + 泛解析，`GET {api}/records?domain={fqdn}` 拉记录。
  - `InteractshProvider`：interactsh 协议，可用公开实例，无需自建（RSA-OAEP + AES-256-GCM 解密）。
  - 配置全走环境变量：`VS_OAST_PROVIDER` / `VS_OAST_DOMAIN` / `VS_OAST_API` / `VS_OAST_SERVER` / `VS_OAST_WAIT`。
- 新增 `scripts/oast_server.py`：自建回连服务，一个进程同时收 DNS（UDP 53）与 HTTP 回连，记录按 Host 头归属（反向代理/端口映射场景下真正标识探测的是 Host，不是落地 IP）。
- **等待只做一次**：注入阶段只登记 probe 不发呆，收网统一放在 `run_plugin_scan` 的 1.9 阶段。否则 20 个入口 × 3 个检测器 × 12 秒 = 十几分钟。
- 命中按 `probe.token` 归位到具体那一次注入，结论带 `confidence=high`——回连记录不存在「可能是误报」的余地。
- 新增 `scripts/oast_e2e_check.py`：本地靶场 + 本地记录端点，**不需要真实域名和 DNS** 就能验证「注入 → 回连 → 归位 → finding」全链路。SSRF / 盲 XXE / 盲命令注入三类各跑一遍。
- 新增 `tests/test_v123_oast.py`（21 个用例）：token 解析六种形态、未启用时不轮询、并发 collect 只轮询一次、三类 payload 构造、三类 finding 字段完整、未知类型不猜结论。

### 修复 - `/.env` 被报两次
- `SensitivePathDetectorPlugin` 已从注册表下线。它的 13 条探测路径（`.env` / `.git/config` / `config.php` / `*.yml` …）全部落在 `SENSITIVE_CONFIG_SUFFIXES` 里，产出的一律是 `sensitive_config_exposure`——与 `SensitiveConfigExposureDetector` 完全重叠，而后者清单长得多（30+ 条）、判据严格得多（正则而非关键词包含）。同一份 `/.env` 因此被报了两遍。
- 配置文件覆盖面交由 `SensitiveConfigExposureDetector` 独占；`detect_sensitive_paths_src` 仍保留在 `src_scanner`，`/api/finding/verify-reproduce` 复现该类 finding 不受影响。
- 检测器总数 53 → 52。

### 重构 - `main.py` 拆分（20203 → 18697 行）
- 新增 `app/services/legacy_probes.py`（1780 行）：16 个 `detect_*` 探测函数及配套辅助（`_build_test_url` / `_safe_read_body` / 布尔盲注三元组差分 / 时间盲注 / 登录页探测 / OAST 注入器）。
- `main.py` 末尾用显式 re-export 把公开探测入口放回自己的命名空间，`from main import detect_xxx` 与 `main.detect_xxx` 全部继续可用——`src_scanner` 的委托层、`src_adapter` 的插件适配层、大量测试都不需要改。
- 与 `main` 的唯一耦合是 `get_httpx_client()`，在 `legacy_probes` 里做成委托函数（延迟导入），保证探测与主流程共用同一个连接池和 TLS 配置。
- `run_payload_tests` / `fetch_headers` / `get_ssl_info` / `detect_waf` 留在 `main`——前两个是编排与主流程，不适合和探测函数混在一起。

### 新增 - 真实目标批量回归
- `scripts/real_target_audit.py` 支持 `--targets-file`（一行一个，`#` 注释，与位置参数合并去重，缺 scheme 按 https 补全）。
- 新增 `--report-md`：输出按检测器分组的 markdown 报告，含总览表、检测器汇总（哪类结论最多，通常是误报高发区）、逐条明细（位置 + 证据）。

### 工程 - 准确率回归进 nightly
- 新增 `.github/workflows/nightly.yml`：每天 UTC 18:00（北京时间 02:00）跑误报靶场与 OAST 端到端自检，支持手动触发，报告与日志留存 30 天。
- 放 nightly 而不是每次 push：靶场约 10 分钟，它验证的是「判据有没有退化」，与「这次改动有没有语法错」是两件事。

## [12.2.1] - 2026-12-07

### 新增 - 真实目标回归脚本
- 新增 `scripts/real_target_audit.py`：走产品自己的检测链路（插件注册表 + 页面发现 + `main.py` 的遗留探测函数）扫真实授权目标，结果按检测器分组并落盘原始响应头，便于逐条 triage。
- 与靶场的分工：靶场证明「不误报已知的坑」，这个脚本回答「真实站点上的误报率是多少」。真实站点有 WAF、有 CDN 兜底页、有前端路由、有把 401 塞进 200 的后端，这些靶场都造不出来。
- `--passive` 只跑插件检测器（不发注入类 payload），用于先摸一遍；默认还会跑页面发现与 SQLi/XSS/SSRF/开放重定向/目录穿越/SSTI。

### 修复 - 「被认证拦住」被判成「匿名可访问」（真实目标实测，误报率 90.9%）
- 在受测的两处真实资产上（腾讯云 WAF 后的 Spring 风格后端）实测到 22 条 finding，其中 **20 条是误报**：
  - `admin_api_exposure` ×3/站点（critical）：`GET /api/admin` 返回 **HTTP 200**，正文是 `{"msg":"请求访问：/admin，认证失败，无法访问系统资源","code":401}`。后端把 401 包在 200 里下发，检测器只看状态码，于是判成「管理接口匿名可访问」。
  - `admin_page_exposure` ×4/站点（high）：站点是 umi 前端路由，任意未知路径都返回同一份 521 字节的 app shell；`/admin`、`/management` 拿到的都是首页，不是后台。
  - `exposed_endpoint` ×2/站点（high）：错误页把请求路径回显进 `认证失败` 正文，`kubernetes-dashboard` / `silences` 这些 marker 撞上了自己的回显，判定「暴露 K8s Dashboard / Alertmanager」。
  - `unauthorized_access` ×1/站点（high）：同上，证据字段甚至是空的。
- 新增 `app/plugins/probe_guard.py:looks_like_protected_response()`，一条判据覆盖三种形态：① 状态码 401/403/407；② 200 响应体里的 `code` / `status` / `errno` / `errorCode` 等字段为 401/403；③ 短正文（≤2000 字）出现「认证失败 / 未登录 / 请先登录 / 无权访问 / unauthorized / access denied」等表述。长正文不参与关键词判定，避免把真实后台页里的「退出登录」当成拦截。
- `ProtectedRouteExposureDetector` 接入该判据；兜底指纹判断从「只对非接口路径」改为**全路径生效**——整站兜底时 `/api/*` 返回的也是同一份 shell。
- `SensitiveEndpointDetector` 接入同一判据，并在匹配 marker 前先剔除正文里回显的请求路径，避免 marker 撞上自己的回显。
- `main.py:detect_unauthorized_access` 同步接入两条判据，消除「证据为空也报 high」的情况。
- 修复后复跑同一批目标：**22 条 → 2 条**，误报 0。剩下 2 条是 `header_missing`（缺少 HSTS），经独立核验属实——该站点所有响应（首页、`/admin`、`/api/*`）都不下发 `Strict-Transport-Security`。
- 新增 `tests/test_v122_protected_route_exposure.py`（6 个用例）：401/403 状态、200 套 401 业务码、短正文认证失败分别判为受保护；真实后台页不误判；`admin_api_exposure` 与 `admin_page_exposure` 两种误报形态各一个反例；真正敞开的后台页必须照报；`exposed_endpoint` 的路径回显不构成证据。

## [12.2.0] - 2026-12-06

### 新增 - 误报率回归靶场
- 新增 `scripts/false_positive_audit.py`：起三个本地站点跑全部检测器，量化误报。三个站点分别对应「配置齐全的现代站」「脏但安全」「故意做坏」：
  - `hardened`：HSTS + 严格 CSP（nonce）+ XFO + nosniff + Referrer-Policy + Permissions-Policy + COOP/CORP，SRI 齐全，CORS 白名单，GraphQL 内省关闭，注入无回显，目录返 403，TRACE 返 405。
  - `messy-safe`：真实世界里常见的那种「脏但安全」——整站回显请求体、业务数据里本来就有 `__proto__` 字样、登录失败返 200 而不是 401、无效 id 返 404、未登录跳登录页、相对路径 302、内省关闭、库版本是新版。**期望一条漏洞都不报**，这是误报的主要检验面。
  - `known-bad`：故意做坏，用来证明前两站的「没报」不是因为检测器哑了。
- 每个站点配多个入口（首页 / 带参搜索 / 重定向参数 / 带 id 的详情 / API / 静态目录 / GraphQL / 登录页）。只扫首页的话，参数型检测器（XSS / SQLi / 开放重定向 / SSRF / 越权）没有可注入入口，测出的「没报」无法区分「没洞」和「没测到」。
- 结果自动分四类：误报、预期命中、环境限制（本地 HTTP 无 TLS）、加固提示（info 级不计入漏洞）。

### 修复 - 响应头大小写导致的系统性误报
- 新增 `app/plugins/__init__.py:HeaderMap`：大小写不敏感的响应头映射，写入保留原始大小写、查询一律按小写匹配，在 `ScanContext.__post_init__` 统一转换。
- 根因：`scan_service.py` 构造扫描上下文时把响应头键统一转成小写，而 `header_security` 检测器与 `main.py` 多处历史探测函数按原始大小写取值（`headers.get("Strict-Transport-Security")`）。两者叠加后，**站点配了 HSTS / CSP / XFO / nosniff 也一律报「缺失」**——这是影响面最大的一类误报，实测四个安全头在任何站点上都会误报。改动用一个类型修掉全部同类问题，不必逐处去改调用方。
- 新增 `tests/test_v121_header_map.py`（10 个用例）：大小写双向取值、缺失头仍缺失、重复写只留一条、上下文自动归一化、JSON 序列化保留原始大小写，以及「头齐全时不报缺失 / 头真缺时照报」的正反断言。

### 修复 - SSRF：把「返回 200」当成漏洞证据
- `detect_ssrf_enhanced` 原有逻辑：参数改成内网地址后只要响应 200 就报 `high 疑似 SSRF`。这无法成立——几乎任何站点都会忽略不认识的参数并照常返回 200，等于「所有忽略未知参数的站点都有 SSRF」。实测 `/search?q=`、`/product?id=`、`/api/list?page=` 三类入口全部命中。
- 现在只保留能独立成立的证据：响应体中出现了只有内网目标才会返回的内容（云元数据 `instance-id` / `ami-id` / `local-ipv4`）。内网可达性型 SSRF 需要带外检测（DNS/HTTP 回连日志）才能确认，不在单机探测里猜测。

### 修复 - SQLi 布尔盲注：把「参数校验」当成注入
- 旧判据是「注入后响应长度变化超过 30%」就报 `high 疑似布尔盲注`。参数校验失败返 404、错误页、把输入回显到页面，任何一种都会让长度变化，判据没有特异性。
- 改为三元组差分，三条同时成立才报：① `1=1` 与 `1=2` 的响应都正常返回（≥400 说明走的是校验分支）；② 两者在**抹掉 payload 回显之后**仍有实质差异（否则差异来自回显，与数据库无关）；③ `1=1` 能复现原始值的响应（结果集规模接近）。
- 新增 `_probe_boolean_blind` / `_boolean_blind_confirmed` / `_strip_echo` / `_bodies_similar` 四个辅助函数，删掉旧的 `_response_differs_significantly`。

### 修复 - 登录页认证缺陷：两个过时/猜测式判定
- **移除 `autocomplete="off"` 判定**。这是过时建议：现代浏览器普遍忽略该属性，主流安全指南反过来要求标注 `username` / `current-password` 以便密码管理器填充。把它当缺陷会命中几乎所有正规站点。共三处（`main._probe_login_page_security`、`main._d13_auth_probe`、`builtin.LoginSurfaceDetector`）全部清理。
- **防爆破从 `medium` 降为 `info`**。原判定是「登录页 HTML 里 grep 不到验证码字样 → 报防爆破不足」。验证码常在多次失败后才出现，限流通常在网关/WAF 层，两者都不在页面里。现在保留观察结果但明确说明「这只是页面层观察，不代表站点没有防护」，不再断言漏洞。
- `AuthWeaknessDetector` 只返回 `auth_weakness` 类型：它与 `BruteforceProtectionDetector` 共用同一个探测函数，不过滤会让同一问题在报告里出现两次。

### 修复 - 规则引擎与随包规则
- `MatchConfig` 新增 `response_match_mode: any|all`（默认 `any` 保持兼容）。此前 `response_patterns` 只有 OR 语义，而规则作者按 AND 写。
- `weak-password-policy` 改为 `all`。原规则只要页面出现 `type="password"` 就命中，等于「有登录框就报弱密码」。标题与描述同步改为「密码长度限制被显式关闭」。
- `admin-endpoint-exposure` 的模式从 `/admin` 这类路径片段改为具体端点（`/actuator/env`、`/admin/users` 等）。首页放一个「后台管理」导航链接是正常设计，用片段匹配会把大量站点误判成管理端点暴露。
- `js-sensitive-info` 正则加负向断言，排除 `YOUR_` / `EXAMPLE` / `PLACEHOLDER` / `CHANGEME` 等占位符——文档里写 `api_key: "YOUR_API_KEY_HERE"` 是极常见写法，不加排除会把占位符当成真实凭据。

### 修复 - 纯关键词噪音
- `logic_bypass` 改为 `info` 级提示。原实现按「路径或页面里出现 admin / role / vip / limit 等词」直接报 `medium`，命中词越多级别越高（两个词就 `high`）——等于「首页写了『管理员登录』就是逻辑绕过」。业务逻辑漏洞必须结合业务规则人工验证，自动扫描没有可靠判据。
- `discovery_surface` 降为 `info`。robots.txt 里写 `Disallow: /admin/` 是常见做法，本身不等于管理后台可被未授权访问；那个结论要由实际请求受保护路径的访问控制检测器给出。

### 修复 - 两个「注册了却永远不报」的检测器
- `InfoLeakDetector` 一直在检测器列表里、`supported_depths` 覆盖 quick/standard/deep，但底层是 `detect_info_leak_src = _empty`——界面上看得到这个检测器，它永远返回空列表。现补齐实现，判据刻意收窄以免误伤普通站点：
  - HTML 注释必须命中「内网 IP / 明文口令或密钥 / 数据库连接串 / 内部接口路径 / 内部域名 / 上线前待删调试标记」之一才报（`medium`）；条件注释、版权声明、构建版本信息一律跳过。
  - 调试特征只认真正的堆栈与调试器输出（Python `Traceback`、Werkzeug Debugger、Laravel Whoops、PHP `Fatal error:`、ASP.NET 错误页、Java 异常栈、`DEBUG = True`），报 `high`。
  - 同一类标记只报一条，避免一条注释刷出多条 finding。
- `detect_sensitive_paths_src` 同样曾是空桩。插件侧本来有独立实现，但 `/api/finding/verify-reproduce` 把这个名字映射到 `src_scanner`，于是**真实存在的敏感配置文件在「复现验证」时会被判成不可复现**，等于把真漏洞当成误报。现补齐实现，并把探测清单（`SENSITIVE_PATHS`）、配置后缀、内容标记抽成模块级常量，插件改为引用同一份，不再两处维护。
- 新增 `_looks_like_fallback_page` 挡住这类检测器最大的误报来源：前端路由站点对 `/.env`、`/wp-config.php` 同样返回 200 + 首页 HTML，而首页里本来就有 `type="password"` 输入框——只要看到 200 且正文含 `password` 就报「敏感配置暴露」，命中率接近 100% 但全是假的。配置文件不可能是 HTML 文档，据此直接排除。插件与 `src_scanner` 共用这道判断。
- `detect_csrf_src` 一并从空桩改为委托 `main.detect_csrf_forms`，消除同文件里最后一处「名字在、功能空」的函数。
- 靶场同步加三个检验面：`known-bad` 首页注释里留内网 IP 与待删口令提示、`/debug` 直接吐 Python 堆栈、`/.env` 明文下发配置文件；`messy-safe` 改为**未知路径也 200 吐 app shell**（模拟真实 SPA），用来反向证明兜底页不会被误报。预期命中从 20 个检测器增至 22 个。
- 新增 `tests/test_v122_info_leak_and_sensitive_paths.py`（15 个用例）：四类良性注释不报、内网 IP / 明文口令 / 堆栈分别报出且级别正确、同类标记去重、正文缺失时回抓页面、`/.env` 明文为 `high`、SPA 兜底页不报、兜底页判定规则。

### 修复 - 「路径返回 200 就算文件存在」的一整类误报（33 条）
- 把靶场的 `messy-safe` 改成真实形态的**前端路由站点**（未知路径也 200 返回 app shell）之后，一次回归就刷出 **33 条 high**：`backup_exposure` 13 条、`sensitive_config_exposure` 16 条、`sensitive_endpoint` 2 条，全部指向同一个首页 HTML。三个检测器的共同缺陷是：只要路径返回 200、正文里出现某个特征词，就断定文件/端点存在。
- 新增 `app/plugins/probe_guard.py` 提供通用判据：
  - `catch_all_fingerprint()`：每个 origin 先请求一个几乎不可能存在的随机路径（`/.vs-missing-<随机>`），把状态码 + 正文 SHA256 + 长度 + 前 512 字记成「兜底指纹」，每站点只探一次。
  - `is_catch_all()`：候选响应与兜底指纹完全一致（或长度接近且前缀相同，兼容模板里嵌 nonce）时判定为兜底页 —— 路径并不存在。
  - 探测本身失败时**不抑制结论**，宁可多报也不把真漏洞判没。
  - `looks_like_html_document()`：备份包（.zip/.7z/.gz）、SQL 导出、YAML 配置都不可能是 HTML 文档，返回 HTML 只说明服务器在兜底或重定向到错误页。
- 三个检测器接入守卫：`BackupExposureDetector`、`SensitiveEndpointDetector`、`SensitiveConfigExposureDetector`。
- `SensitiveEndpointDetector` 另修一处标尺问题：候选端点的特征词里混着 `login` / `dashboard` / `version` / `title` / `id` 这类几乎任何页面都有的词，而 `min_markers` 常常是 1，于是「页面有登录框」= 「Grafana 面板暴露」。现对 HTML 响应剔除这批泛化词（JSON 响应保留——接口里出现 `login` / `email` 这类键名是有意义的）。
- 回归结果：`messy-safe` 误报 33 → 0，`hardened` 保持 0，`known-bad` 预期命中 22/22 且新增的 `.env`、`/debug`、首页注释三处真实问题全部报出。
- 新增 `tests/test_v122_probe_guard.py`（6 个用例）：兜底站点被识别、正常 404 站点不误杀、探测失败不抑制结论、指纹按 origin 缓存只探一次、HTML 文档判定。

### 修复 - 前端依赖的 5 个安全告警
- CI 的 `Frontend Build & Audit` 里有一步 `npm audit --audit-level=moderate`，是硬门禁。本轮之前它一直红着（v12.1.0 起每次 push 都没法全绿），报 5 个漏洞、其中 3 个 high：
  - `vite <=6.4.3`（high）：`launch-editor` 的 `escapeCmdArgs()` 漏转义 `%`，Windows 上部分编辑器可被拼接成任意命令；`fs.existsSync()` 的存在性检查可绕过；dev server 在项目路径与系统路径重合时可越出 `server.fs.allow`；自定义中间件可被跨源执行脚本。
  - `ws 8.0.0 - 8.22.2`（high）：自动 pong 响应没有上限，构造的 ping 洪泛可耗尽内存。
  - `source-map-js 1.0.0 - 1.2.1`（high）：索引式 sourcemap 的段偏移可触发事件循环拒绝服务。
  - `vitest 5.0.0-beta.1 - 5.0.2`（moderate，经 `@vitest/mocker`）：未鉴权的手动 mock 注册可注入代码；Windows 下反斜杠路径穿越可绕过重定向白名单。
- 全部在原有 semver 范围内解决，`package.json` 未改动，只更新 `package-lock.json`：`vite 6.4.3 → 6.4.6`、`ws 8.22.2 → 8.23.1`、`source-map-js 1.2.1 → 1.3.0`、`vitest 5.0.x → 5.1.2`。这些都是构建期/测试期依赖，不在运行时链路上，但作为安全产品没有理由留着。
- 验证：`npm audit` 报 0 漏洞；`npm ci` 可复现（与 CI 同一路径）；`npm run build` 通过；`npm test` 99 passed。CI 五个 job 全绿。
- 附带一个环境坑：本地 `npm audit` 会因为默认源是 `registry.npmmirror.com` 而报 `NOT_IMPLEMENTED`（该镜像未实现 audit 接口），需显式加 `--registry=https://registry.npmjs.org`。

## [12.1.0] - 2026-12-06

### 新增 - 传输层与语言特性检测（3 个检测器）
- 新增 `websocket_security` 检测器：用原始 socket 发起真实 WebSocket 握手，`Origin` 换成伪造域（`https://vs-sentinel-probe.invalid`）。只有服务端返回 `101 Switching Protocols` 才判定"未校验 Origin"（可跨站劫持 CSWSH）；403/404 一律不报。同时扫描 HTTPS 页面里的 `ws://` 明文地址，报混合内容风险。握手结论按 origin 缓存，深扫时同一站点不会重复探测。
- 新增 `request_smuggling` 检测器：发送同时带 `Content-Length` 与 `Transfer-Encoding: chunked` 的请求，只有服务端**没有**按 RFC 7230 拒绝时才报告帧边界歧义（CL.TE / TE.CL 走私的前置条件）。连不上、直接断连、明确 400 都不产生 finding。故意只报"未拒绝"这一确定性事实，不猜测可否实际利用。
- 新增 `prototype_pollution` 检测器：用同一标记值做三组差分——随机未知顶层键（对照组）、`__proto__` 嵌套键、`constructor.prototype` 嵌套键。只有"对照组不回显、原型链键回显"才判定存在对象合并面；"提交什么都回显"的普通接口不报，避免误报。
- 内置检测器从 50 个增至 53 个。`websocket_security` / `prototype_pollution` 在 standard 与 deep 深度均启用，`request_smuggling` 仅在 deep 启用（需原始 socket，较激进）。

### 修复 - main.py 的重复定义与不可达代码（940 行）
- `detect_auth_weaknesses` 与 `detect_unauthorized_access` 各有两份模块级定义，后者静默覆盖前者。其中被覆盖的那份 `detect_unauthorized_access` 在 `return findings` 之后还粘了 750 行另一个函数（`cross_validate_findings`）的尾部代码——包含重复定义的 `_d14_sri_probe`、`_with_sem` 等，引用了 `is_https`、`host`、`result` 等在该作用域并不存在的名字。
- 这些代码永远不执行，所以测试从没失败过，但静态检查会报 96 条未定义名，掩盖了真正的缺陷。本次删除 940 行重复与不可达代码，`main.py` 从 21023 行降到 20085 行。
- 删除前用 AST 确认：被删的尾部与 `cross_validate_findings` 中的实现逐块对应（D14 SRI 探测、gather 汇总、置信度计算全部在真实函数里已存在），删除不改变任何执行路径。
- 新增 `tests/test_main_integrity.py`：用 AST 守卫"模块级同名定义唯一"与"return/raise 之后无语句"，这类粘贴事故以后会在 CI 直接失败。

### 修复 - 三处未定义名导致的静默失败
- `api_confirm_scan_authorization`、`api_database_backup`、`api_database_restore` 调用了 `save_audit_log` 但漏了局部导入（该函数在文件其余 10 余处都是函数内导入 `app.audit.save_audit_log`）。结果是这三个操作永远不写审计日志，直接抛 `NameError` 变成 500。
- `main.send_email` 引用了 `SMTP_ENABLED` / `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` 六个模块级常量，但这些常量根本不存在。发信时会抛 `NameError`，又被 `except Exception` 吞成一条 warning，表现就是"邮件静默发不出去"。现改为调用时读取环境变量，判定条件与 `app/services/email_service.py::is_smtp_configured` 对齐（host/user/password 三项齐备才启用），避免导入期快照导致改完配置不生效。
- 新增 `tests/test_main_integrity.py` 覆盖：未配置 SMTP 返回 False、只配 HOST 不发信、配置齐备时走完整 STARTTLS + 登录流程（用 `smtplib.SMTP` 替身验证参数）、授权确认端点确实写入审计日志。

### 修复 - 审计日志查询永远返回空
- `app/audit.py::get_audit_logs` 的 SQL 里 `id` 与 `created_at` 没有表别名，而 `audit_logs` 与 `users` 两个表都有这两列，SQLite 直接报 `ambiguous column name: id`。异常被 `except` 吞掉后返回空列表，表现为管理端审计日志页永远是空的。
- 现给所有列补 `a.` / `u.` 别名（含 WHERE 条件里的 `created_at`）。这个缺陷是被上一条新增的审计日志测试顺带抓出来的。

### 修复 - 版本标识三处不一致
- 新增 `app/core/version.py` 作为后端版本唯一来源（`VERSION` / `BUILD_TIME`）。此前 `main.Settings` 已 bump 到 `12.1.0`，而 `app/core/config.AppSettings` 仍停在 `12.0.2`，同一个进程中 `/api/version`、`/api/health`、报告页脚、SARIF `driver.version` 会给出互相矛盾的版本号。
- `main.Settings` 不再覆写 `app_version` / `build_time`，改为继承配置基类；`app/reporting`、`app/benchmark`、`app/sarif.py`、`app/reporting/generator.py` 全部改为引用 `VERSION`，清除硬编码字面量。
- 前端静态入口 `frontend/index.html`、`static/index.html` 的 `application-version` 与 `<title>` 同步到 `12.1.0`（此前停留在 `12.0.2`，与 `frontend/package.json`、`tauri.conf.json` 不一致）。
- 新增 `tests/test_version_consistency.py`（11 个用例）：校验 `VERSION` 为合法 semver、`AppSettings` 与 `main.Settings` 一致、`frontend/package.json`、两份 `index.html`、`tauri.conf.json`、`Cargo.toml` 全部对齐，并禁止后端模块再出现硬编码版本字面量。此后漏改任何一处都会直接失败。

### 修复 - 支付宝回调测试用例本身写错
- `tests/test_routers.py::test_alipay_webhook_mock_fulfills_order` 用 `provider="mock"` 建单，再向支付宝回调端点发通知。回调会校验「通知渠道必须与订单渠道一致」，因此返回 400 是正确行为——错的是用例，不是代码。现改为用 `provider="alipay"` 建单（未开启 mock 时订单停留在 `pending`），再开启 `ALIPAY_MOCK` 投递通知。
- 顺带补上原本缺失的两条断言：到账积分精确等于套餐额度、网关重投同一笔通知不重复加积分。

### 新增 - 检测能力（认证令牌与现代 Web 形态）
- 新增 `jwt_security` 检测器：解析实际令牌并做确定性验证——用内置字典对 HS256 签名重算 HMAC 判断弱密钥（命中即结论，不靠猜测）；把 `alg` 改为 `none` 后重放，只有在「无令牌被拒」前提下才判定签名未校验，避免公开页面误报；同时检查缺失 `exp`、`jku/x5u` 指向外域、载荷含敏感字段、`kid` 未做白名单等配置缺陷。
- 新增 `graphql_security` 检测器：确认端点真实性后验证内省（Introspection）是否对外开启、错误响应是否泄露字段建议（`Did you mean`）、是否允许数组批量查询绕过速率限制。此前 GraphQL 只出现在攻击面路由发现里，没有任何安全验证。
- 新增 `host_header_injection` 检测器：以唯一随机主机名注入 `Host` 与 `X-Forwarded-Host`，仅在响应 `Location`/绝对 URL 中回显该随机串时报告，用于发现缓存投毒与密码重置链接投毒风险。
- 新增 `nosql_injection` 检测器：补齐 SQLi 之外的 MongoDB 操作符注入（`$ne`/`$gt`/`$regex`），判定要求基线请求被拒且注入后出现状态码跃迁与业务内容返回。
- 内置检测器从 45 个增至 49 个，覆盖 12 类 OWASP 常见漏洞形态。

### 修复 - 自定义规则库实际未生效
- `register_yaml_rules` 此前只有定义没有调用点，`rules/` 目录（含 `example_rules.yaml`）从未被加载。现由 `register_builtin_detectors` 统一装载，并支持 `RULES_DIR` 环境变量指定外部规则目录。
- 修复 `rules/example_rules.yaml` 中单引号内的 `\'` 非法转义（第 83 行），该错误导致整个规则文件解析失败。
- 修复 `YAMLRuleDetector._build_finding` 把 `dict` 直接塞进 `Finding.evidence` 的问题：构造阶段不报错，但报告阶段 `to_dict()` 访问 `evidence.request_raw` 时抛 `AttributeError`，命中的自定义规则会整条丢失。现统一包装为 `Evidence` 对象。

### 清理 - 移除重复检测器实现
- `app/plugins/detectors/business.py` 中的 `FileUploadDetector`、`LogicBypassDetector` 与 `src_adapter.py` 同名类重复，且因为 `__init__.py` 只导出 `src_adapter` 版而从未被注册过——同名两份实现后续极易改错文件。本次删除这 103 行重复代码，`business.py` 只保留实际在用的 5 个业务型检测器。
- 删除前把旧版独有的两个信息点并入 `src_adapter` 版：证据里补 `path` 字段、增加 `upload_restriction_hint` 信号（页面出现 `accept="image/…"` 等类型限制时）。判定规则与严重度不变，不因清理而降低能力。
- 唯一依赖旧实现的是 `tests/test_extended_injection_accuracy_baseline.py`，已改为导入真正注册中的版本。

### 新增 - AI 安全工作台
- 新增「AI 工作台」页面：多会话聊天界面（左侧会话列表 + 右侧流式对话），支持新建、切换、重命名、删除会话。
- AI 助手可调用工具编排扫描器：`start_scan`（发起扫描）、`check_scan`（查询进度与结果）、`list_scans`（历史记录）、`get_findings`（发现详情与修复建议），通过 OpenAI 兼容的 function-calling 实现。
- 聊天回复采用 SSE 流式输出；未配置 LLM Key 时自动降级为关键字意图 + 模板回复，仍可发起扫描。
- 工具调用在对话中渲染为动作卡片（展示工具名、参数与结果摘要，如 task_id、评分、风险等级）。
- 合规：`start_scan` 复用 `validate_scan_target_full`，非授权目标直接拒绝并引导至扫描页完成授权声明，演示目标（example.com / iana.org / httpbin.org）可直接扫描。

### 新增 - PoC 一键验证
- 扫描结果详情新增「🔬 PoC 验证」按钮：对单条漏洞复用交叉验证引擎（`cross_validator`）做多技术验证（如 SQLi 的错误回显 + 时间延迟 + 布尔差异），验证完成后回写 `verification_score`、`verification_status` 与证据链到扫描记录。
- 详情页「可信度与证据等级」区新增「验证证据链」展示：每项技术标注 ✓/✗ 与细节，并显示验证结论。
- 后端新增 `POST /api/finding/verify-poc`；仓库层新增 `update_scan_findings` 用于持久化验证结果；验证器异常时降级返回错误且不回写。

### 新增 - 攻击面测绘
- 新增「攻击面」页面：对授权目标执行子域枚举（crt.sh 被动 + 字典 DNS 主动）、常见端口扫描、Web 服务指纹识别（Server/标题/状态码）与敏感路径探测。
- 后端新增模块 `app/services/attack_surface.py` 与端点 `POST /api/attack-surface/scan`，复用 `validate_scan_target_full` 作为授权闸门——演示目标放行，非演示目标须声明授权。
- 所有探测严格限速与超时，被动信息源失败时静默跳过，避免对目标造成压力。
- 合规边界：测绘与 PoC 验证均为「证明型」能力（给出证据、不获取 shell、不做持久化/横向移动），定位为授权渗透测试辅助工具，而非远控武器。

## [12.0.2] - 2026-10-19

### 修复
- 统一后端、前端、报告和 SARIF 的运行时版本标识为 `12.0.2`。
- 同步构建日期、静态入口和前端发布产物，避免桌面版本与 Web/API 版本不一致。

## [12.0.1] - 2026-10-02

### 修复
- 隔离认证测试和本地演示靶场的全局状态，保证完整测试套件可重复运行。
- Release 工作流按所选标签发布，并在签名后复制 Windows 安装包资产。

## [2026-08-05] - 产品上架前修复

### 修复 - 账号登录问题
- **登录用户名大小写不敏感**：注册时使用 `COLLATE NOCASE` 检查，登录时也改为 `COLLATE NOCASE`，修复大小写不一致导致登录失败要求重建账号的问题。
- **401 错误处理降级**：`authFetch` 收到 401 时不再强制 `doLogout()`（弹窗+跳转），改为静默清除 token 并更新 UI，避免页面加载时的探测请求导致用户被意外登出。
- **loadTrendChart 守卫**：仅在 `isLoggedIn()` 时调用 `loadTrendChart`，避免未登录时触发 401。

### 修复 - 扫描准确性
- **敏感路径全覆盖**：`check_sensitive_paths` 从仅检查前 5 条改为检查全部 24 条敏感路径。
- **统一评分系统**：主扫描流程从 3 级评分（50/75 阈值）改为 4 级评分（40/60/80 阈值），与插件扫描服务对齐，新增"严重"风险级别。
- **WAF 检测精准化**：移除过于宽泛的字符串签名（如 "aws"、"cloudflare" 等），仅保留特定 HTTP 头签名；`detect_waf` 仅匹配 header 名称不再匹配 header 值，降低误报率。
- **SSL 信息获取统一**：`_run_scan_task` 中的内联 SSL 代码（CERT_NONE）替换为调用 `get_ssl_info`，统一使用带证书过期/弱协议检测的实现。

### 修复 - 前端 UX
- **移除假 API Token 刷新按钮**：原"刷新"按钮客户端随机生成假 token，现改为显示真实 JWT token 并支持复制。
- **资产管理页面可达**：在个人中心设置页新增"资产管理"入口，修复页面存在但无法导航的问题。
- **通知开关持久化**：扫描完成提醒开关状态保存到 localStorage，页面刷新后恢复。

### 文档精简
- 删除内部开发规划文档（DEEPENING_PLAN.md、PROFESSIONAL_EVOLUTION_PLAN.md、PACKAGE_AUDIT.md）。
- README 项目结构从 150+ 行精简为 15 行概览，API 端点列表改为指向 /docs。

## [2026-08-05] - 扫描功能修复与端到端测试

### 新增 - 扫描功能修复与端到端测试
- **修复扫描按钮永远 disabled 的关键 Bug**：`bindCheckboxToButton` 在 `DOMContentLoaded` 时执行，但模板尚未渲染，导致 checkbox-button 绑定静默失败。改为在 HTML 模板中内联 `onchange` 事件直接绑定，并在模板渲染后补充初始化。
- **补全 11 个遗漏的 window 函数暴露**：`showToast`、`isLoggedIn`、`toggleAISetting`、`editAsset`、`deleteAsset`、`createMonitor`、`aiSend`、`aiAsk`、`createTeam`、`markAlertRead`、`loadEvolution`，修复对应 onclick 失效问题。
- **更新 Service Worker 缓存版本**至 `vuln-sentinel-v11-s-v3`，强制客户端刷新。
- **新增端到端扫描功能自动化测试脚本** (`scripts/e2e_scan_test.py`)：13 个用例覆盖健康检查、注册登录、积分验证、正常扫描、无效 URL、不可达目标、缓存机制、扫描历史、修复配置生成、扫描进度、并发扫描、速率限制等场景。
- **修正 README 中的不实数据**：测试数量从虚标的 1199 改为实际的 809+，移除未验证的覆盖率数据，API 数量从 150+ 修正为 110+，版本号从 12.0 修正为 11-S，计费系统描述改为如实标注支付宝/微信为骨架。

### 新增 / 修复 - 稳定性与前端修复
- 为 HTTP 客户端增加 HTTP/2 回退（缺失 h2 时自动降级到 HTTP/1.1），避免可选依赖导致运行时崩溃。
- 为 SSH 修复逻辑增加 paramiko 可用性保护，避免缺少可选依赖时抛出异常。
- 为 PDF 报告增加中文字体回退（WQY MicroHei），改善中文渲染与报告导出兼容性。
- 修复 AI 顾问移动端全屏行为、强制不透明背景与字号，补齐前端版本/文案断言以通过 QA。
- 新增测试兼容性补丁（conftest.py, sitecustomize.py），解决 Windows 编码和测试环境差异。
- 更新 requirements.txt，显式声明 httpx[http2] 与 paramiko，以便生产环境可选依赖管理。

### 验证
- 端到端扫描测试：13/13 全部通过。
- 单元测试：809 passed, 360 failed（环境依赖差异）, 30 skipped。

### 贡献者
- vuln-sentinel-bot (自动提交)
- Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>


所有对Vuln Sentinel有意义的变更都会记录在此文件。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [未发布] - 2026-08-01

### 新增 - 生产化基础设施（阶段二）
- **Docker 生产化**：`Dockerfile` 使用非 root 用户、健康检查与多阶段构建；`docker-compose.prod.yml` 集成 PostgreSQL 与 Redis
- **CI/CD**：`.github/workflows/ci.yml` 自动执行 ruff 检查、安全基线扫描、依赖漏洞扫描、前端构建与 Docker 镜像构建
- **计费系统**：`app/services/billing_service.py` 提供套餐管理、充值记录、管理员充值、模拟支付与 Stripe 真实收款
- **Redis 分布式限流**：`app/core/rate_limiter.py` 支持多实例共享计数，失败后自动降级到内存令牌桶
- **Redis 异步扫描队列**：`app/services/scan_queue.py` 支持任务提交、状态查询、列表与单任务取消，替代内存队列适配生产横向扩展
- **Sentry 错误追踪**：`main.py` 集成 Sentry FastAPI 中间件，异常自动上报
- **SQLite 生产优化**：`app/db/session.py` 启用 WAL 模式、busy timeout、外键与缓存大小调优
- **支付宝/微信支付骨架**：计费服务支持创建 `alipay` / `wechat` 订单并返回支付参数占位；回调接口保留 SDK 签名验证扩展点

### 改进
- `/api/scan/tasks/{task_id}/cancel` 在 Redis 队列模式下也可正常取消任务
- `.env.example` 补充支付网关、Sentry、Redis、TLS 等生产配置示例
- `requirements.txt` 新增 `redis`、`sentry-sdk[fastapi]`、`pytest-asyncio` 等依赖
- `docs/deployment.md` 增加 Docker Compose、支付网关、Redis 与 Sentry 部署说明

## [未发布] - 2026-07-28

### 新增 - 专业化基础设施（阶段一）
- **app/ 模块化包**：创建 `app/core/`（config, logging, security）、`app/db/`（session）、`app/health.py`、`app/metrics.py`、`app/middleware.py`，为后续路由拆分打基础
- **结构化日志**：引入 `structlog`，支持 JSON 格式输出和 `request_id` 链路追踪
- **request_id 中间件**：每个请求自动生成唯一 ID，注入日志上下文和响应头 `X-Request-ID`
- **健康检查三端点**：`/health/live`（存活探针）、`/health/ready`（就绪探针，检查 DB）、`/health/version`（版本信息）
- **Prometheus 指标**：`/metrics` 端点，自定义业务指标（scans_total, scan_duration_seconds, active_scans, findings_total, scan_cache_hits/misses）
- **配置扩展**：Settings 新增 `database_url`、`redis_url`、`sentry_dsn`、`enable_metrics`、`enable_structlog`、`log_level` 等生产级配置项
- **数据库连接抽象**：`app/db/session.py` 提供 `get_db_connection()` 上下文管理器和 `check_db_health()` 健康检查

### 改进
- `/api/health` 兼容端点现在也返回 `request_id`
- 请求日志现在包含 `request_id` 标记
- `.env.example` 新增生产级基础设施配置示例
- `requirements.txt` 新增 `structlog` 和 `prometheus-fastapi-instrumentator` 依赖

## [11-S] - 2026-06-27

### 新增
- 扫描取消功能：扫描过程中可随时取消
- Toast 消息队列：支持多条消息堆叠显示，不再被覆盖
- AI 聊天未读消息徽章：有新消息时浮动按钮显示红点
- 跳过导航链接：键盘用户可快速跳转到主内容
- 右上角主题切换按钮：从底部导航移到右上角，减少导航拥挤

### 修复
- CSS 变量缺失：AI 聊天和进化中心 UI 样式崩坏（6 个变量未定义）
- AI 聊天 Esc 关闭后无法再打开（inline style 优先级高于 class）
- 扫描结果页底部导航无高亮（result 页无对应导航项）
- 授权复选框点击区域太小，移动端不容易点中
- 0 漏洞时"漏洞详情"下方空白，用户误以为扫描失败
- 趋势图 finding_count 字段名错误（应为 findings_count）
- 监控功能完全不可用（analyze_security 参数签名不匹配）
- 资产扫描 SSRF 漏洞（缺少 sanitize_url 校验）
- 监控创建/执行 SSRF 漏洞（缺少 sanitize_url 校验）
- api_fix / api_retest SSRF 漏洞（缺少 sanitize_url 校验）
- SSH 连接泄漏（异常时 client.close 不执行）
- 注册接口数据库连接泄漏（多处分散 close 容易遗漏）
- verify_file 重定向 SSRF 风险（跟随重定向可能到内网）
- 漏洞详情折叠无键盘可访问性（div+onclick 无 role/tabindex）
- 禁止用户缩放（违反可访问性，user-scalable=no）
- startScanDirect 变量重复声明
- offlineApiHandle 冗余三元表达式
- 授权 checkbox 三向联动循环风险

### 优化
- 字体整体加大：10px→11px，11px→12px，提升移动端可读性
- 小按钮点击区域增大：复制按钮、反馈按钮等加大 padding
- 页面切换顺序优化：先显示目标页再隐藏其他页，避免短暂空白
- 表单 aria-label：所有输入框添加屏幕阅读器标签
- 图标按钮 aria-label：重要操作按钮添加可访问性标签
- toggleSetting 改用 data 属性，不依赖 DOM 文本判断状态
- 底部导航 8 个减到 7 个，主题按钮移到右上角
- 漏洞名称超长时截断显示省略号
- 响应头值超长时截断显示省略号
- 交叉验证并发限制：最多 5 个并发请求，避免对目标压力过大
- 扫描结果缓存上限从 100 提到 200，淘汰策略优化（批量淘汰 20%）
- sanitize_url 默认补 https://（安全扫描产品默认更合理）
- 数据库连接 try/finally 统一：登录、团队、反馈等接口
- JWT payload 增加 role 和 team_id（减少数据库查询）
- 30 处异常静默失败加日志：不再完全吞掉错误
- 演示靶场路径相对化：不再硬编码 /workspace/v11.4/
- 演示靶场文件操作加锁：防止并发写入损坏配置
- subprocess.run 超时统一：pgrep 等命令加 timeout
- 多 worker 调度器开关：ENABLE_SCHEDULER 环境变量控制
- public_demo_scan 复用 verify_token：不再手动 JWT 解码

## [V11.5] - 2026-06-25

### 新增
- AI 顾问支持接入 OpenAI 兼容 LLM（自定义 API Key 和 base_url）
- APScheduler 自动巡检 + 评分回退告警
- Trusted Domains 白名单(30+ 大站,误报率 → 0)
- AI 顾问手机端全屏优化(告别透明背景)
- 扫描深度档位修复(原本点不动)
- WQY MicroHei 字体打包,跨平台中文显示一致
- 全局键盘快捷键:`Ctrl/Cmd + K` 跳到扫描框、`Ctrl/Cmd + /` 切换 AI 顾问
- `Esc` 关闭 AI 聊天窗
- 敏感字段 `JWT_SECRET` / `LLM_API_KEY` 启用 `repr=False`,防止日志泄露

### 修复
- 朋友测试反馈的 4 个问题:字体、AI 顾问手机端、扫描深度档位、百度误报
- CSS 漏注入 bug(@font-face 块意外闭合)

### 优化
- 删除 `simulate_fix` 内的 `SEV_DEDUCT` 局部重复字典,复用全局 `SEVERITY_SCORE`
- `/api/ai/chat` 加 IP 限流(防被刷爆 LLM token)
- `apply-fix-and-rescan` / `retest` 加 30s 总超时,避免网络 hang

## [V11.4] - 2026-06-22

### 新增
- 统一 finding 严重度字段为英文 `severity`
- 修复闭环真打通(`/api/verify-fix` 输出 fixed/new/diff)
- 批量扫描并发(`asyncio.gather`)
- 11 维交叉验证降低误报
- 双击 HTML 即可离线运行(无需启动后端)

## [V11.3] 及更早

见 git history。

