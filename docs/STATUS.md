# Vuln Sentinel 当前状态

> 更新时间：2026-12-14
>
> 这个页面用于让 GitHub 访问者快速判断：软件现在能做什么、还不稳定什么、下一步该看哪里。

## 一句话结论

Vuln Sentinel 已经不是纯原型，当前更接近“可演示、可内测、可小范围交付”的工作台版本；当前重点是保证结果可信、压误报和保持可用。

## 最近自动化验收

- 2026-12-14：**v12.6.26 把 CI 的覆盖缺口补完，顺带修掉 12 个运行时炸弹**。给前端引入 ESLint 后第一轮抓到 42 个 `no-undef`，逐条查证有 12 个真会 `ReferenceError`：`isPublicDemoTarget`（未登录点扫描直接失败）、`renderScanHistory`/`renderMonitorTargets`（个人中心两个 tab 永远空白）、`updateThemeIcon`（切主题抛错）、`updateProfileStats`（统计从不更新）、`friendlyError`（注册失败时提示本身再炸）、`loadTrendChart`（首页趋势图空白）……全都被 `try/catch` 或 `typeof` 判断掩盖成「点了没反应」。同时删掉 `pages/fixer.js`（411 行、无人 import、自身又缺 `escapeHtml`/`showToast` 的必炸死代码）。CI 侧 15 条缺口全部落地：前端测试 3 → 170 个用例、mypy 改棘轮（251 条基线，新增即红）、bandit 去掉 `|| true` 并清零 Medium+、pytest 加 `--cov`（门槛 45%，实测 69%）、新增 `check_static_sync.py`（一加上就抓到 `dist` 与 `static` 真实不同步）、Windows 上跑全量后端用例、3.12/3.13 兼容矩阵、`cargo clippy -D warnings` + `cargo test`、Docker 从只 build 改成 run + health + trivy、36 项动作矩阵接入 CI（托管 runner 无交互桌面、WebView2/CDP 起不来时如实 `::warning::` 跳过、不假装通过，日常仍以本机 `verify_release.py` 真跑为准）、发布前强制校验 CI 结论、nightly 加全量与重复跑抓 flaky。新增门槛又连续挖出 6 个真缺陷并全部修掉：`init_db()` 不 commit 导致 demo 账号从未落库、Docker 镜像缺 gunicorn 根本起不来、无中文字体的机器导出 PDF 中文全丢、两条 PDF 验收用例缺 pdfminer 时假通过、21 个用例隐式依赖 demo 账号、`fixer.js` 死代码。最终 CI **8/8 job 全绿**（Python Lint & Tests / Windows Backend / Windows Desktop Smoke / 3.12 / 3.13 Compat / Frontend Lint & Tests / Docker Build & Runtime Health / 安装包+动作矩阵）。本地全量：**1719 passed / 4 skipped / 2 deselected**，覆盖率 69%。
- 2026-12-14：v12.6.25 修掉「反馈被静默丢弃，界面却报已记录」。`/api/finding/feedback` 用的是可选认证依赖，令牌解析失败返回 `None` 被当成匿名用户，走进 `success: true, feedback_id: null`（备注「未持久化」）；前端只看 `success`，于是 401 状态下点「标记复核 / 确认有效」弹的是「误报，后续会用于优化检测」「已确认漏洞，已记录到反馈闭环」——**用户以为反馈进了闭环，实际一条没写库**。误报数据是后面压误报的输入，悄悄丢等于把模型喂歪。修法：区分「没带 `Authorization`」（公开试用扫描的匿名反馈，维持原样）和「带了但无效」（401 登录已过期）；兜底 `except` 放 `HTTPException` 直通，401/404/400 不再被吞成 `success: false`。前端补一道 `feedback_id` 为空的提示。**发现路径**：把矩阵里「结果页 6 项」从文件末尾搬到热身扫描之后——原先它们排在十几条用例后面，首页已被反复重渲染，`#result-content` 里的 SRC 按钮早没了，数按钮永远是 0，只能记 SKIP；搬过去之后 6 项真跑起来，4 项正常报「登录已过期」而这两项报成功，缺陷当场暴露。矩阵从 **29 OK / 7 SKIP** 变成 **34 OK / 2 FAIL / 0 SKIP**（两个 FAIL 就是本 bug），修完后真机复测 **36 OK / 0 FAIL / 0 SKIP**（史上第一次全绿），安装包 50,530,354 B，SHA256 `A5BA1309FA452B1554D0D4D814CE72ACAD755D5BEA4F2C28148404419B9572AF`。

- 2026-12-14：v12.6.24 修掉「扫描永远超时」的真因——**httpx 默认 `trust_env=True`，扫描器继承了系统代理**。本机注册表里是 Clash 的 `127.0.0.1:7897`，代理软件按进程规则放行浏览器、丢掉扫描进程，TCP 连得上但 CONNECT 隧道永不回包，于是每个探测器耗满 15 秒、整包 45 秒只报一句「扫描总时间超过限制」。定位过程也纠正了上一轮的错误结论：先用冻结的 PyInstaller 探针（DNS/TCP/TLS/httpx/HTTP2 全通）、换安装目录、换 Python 版本逐一排除「打包坏了」，再用 `netstat` 抓扫描进程的连接表，才发现十几条连接全挂在代理端口上，`no_proxy` 直连同目标 29 秒就出 6 条 finding。对安全扫描器来说继承代理本来就错：代理会改写/缓存响应（头安全、CSP、WAF 识别被塑形），目标看到的源 IP 不是用户，出口变了也说不清是谁在打。修复是新增 `app/core/net.py`，启动时（任何 httpx 客户端创建之前）设 `NO_PROXY=*` 直连，需要代理的环境用 `VS_SCAN_PROXY` 显式指定（此时反过来把 `HTTP(S)_PROXY` 全指过去）；超时文案在直连模式下补一句 `VS_SCAN_PROXY` 出口提示。`tests/test_net_egress.py` 的判据是 `httpx.Client()._mounts` 里到底还有没有代理挂载点，不是环境变量字符串。真机验证：带系统代理启动，扫描期间 `netstat` 只见目标 IP，`https://example.com` 18.3 秒出 6 条 finding。

- 2026-12-14：v12.6.23 专门去啃那 10 项 SKIP，结论是**只有 3 项跟账号有关**，而且挖出 3 个真实缺陷。**账号**：本机库里 0 个管理员，`demo_video_20261208` 一直是普通用户，所以「管理员 2 项」无从测起。用产品自己的通道 `POST /api/admin/setup`（`ADMIN_SETUP_TOKEN` out-of-band 令牌，不写库）把它提成管理员，状态在 `users.system_role` 持久化。**提权后这 2 项仍然 SKIP**，才暴露真正的问题：① `GET /api/scan/tasks` 被先注册的 `/api/scan/{scan_id}` 抢走，`tasks` 当 int 解析直接 422，前端任务管理页永远停在「正在读取任务...」，异步扫描提交后也没有入口可操作——仓库里原本还有一条测试把这个 bug 断言成「已知路由顺序行为」，等于钉成契约，已改为断言 200；② 设置 `#admin-logs-menu` 显隐的代码只在 `pages/profile.js` 的同名 `updateAuthUI` 里，`main.js` 从未导入它，只有刚登录那一刻会走到，**管理员刷新页面或重开应用后入口直接消失**；③ `main.js` 自己那份 `showProfileTab` 覆盖了 profile.js 完整版且缺 `admin-logs`/`scan-tasks` 分支，点进去只切面板不拉数据。修完后又冒出第 4 个：CORS 的 `allow_headers` 没列 `X-Admin-Confirm`，管理员两个动作预检被拒，再被 25 秒重试预算拖成「无法连接扫描服务」——和上一轮缺 `PATCH` 同类，只是漏在头列表。矩阵从 **26 OK / 10 SKIP** 变成 **29 OK / 0 FAIL / 7 SKIP**。前端 `168 passed`；CI 49221887421、发布 49221904190 全绿；安装包 50,526,820 B，SHA256 `07BA322F9877A096DF71905C16210624708CE3DDE3D5E9D560BA5A6B116C7E27`。

- 2026-12-14：**剩下 7 项 SKIP 不是账号能解决的**，全部卡在同一件事——要有一次能产出 finding 的扫描（结果页 6 项 + 首页复测扫描 1 项）。本机两条路都堵死：① 打包版 sidecar 发不出外网请求（同一个 `fetch_headers` 在源码里 0.4 秒拿到 200，打包版对域名 / 公网 IP 字面量 / quick 深度三种目标一律 90 秒超时；系统代理 7897、沙箱代理 40441、直连 + TLS、防火墙放行规则逐一验证过，都不是原因）——**后半段的结论已被 v12.6.24 推翻：真因正是 httpx 继承系统代理，不是打包问题**；② 换本机 8022 靶站则被合规层硬拦「禁止扫描内网、本地或链路本地地址」——这是产品该有的安全行为，不为测试放宽。审计功能能打 `127.0.0.1` 是因为走另一条路径，不能类推到扫描。

- 2026-12-14：v12.6.20 把应用图标从「极简 V + 漏洞点」换回**盾牌 + 绿 V**。上一版在 512px 上干净，但装到机器上实际观感不如原来：盾牌是这个产品从第一版就在用的符号，任务栏里一眼认得。顺带补掉原图标缺的档位——`icon.ico` 原来只有 32/64/128/256，缺 16（开始菜单小图标）、24（任务栏小）、40（Alt+Tab）、48（资源管理器），系统会拿 256 临场缩导致边缘发虚；现在 8 档齐全，小档用 BMP(DIB) 编码而非内嵌 PNG（PNG-in-ICO 在小档走老 shell 路径有概率退化成默认图标）。界面 `nav-brand` / `home-brand-dot` 改为同形同色的**无环** mark（34~40px 盒子里画三道同心环，环间距不到 3px 只会糊成灰雾），`favicon.svg` 补成无环盾形版，`maskable` 直接用母版（满铺方底、四角 `alpha=255`，裁圆不漏底）。试过按原图重绘矢量，32px 对比还不如直接缩原图：母版是平涂风格，缩小时环自然变淡、重心留在盾牌上，重绘成实线环反而变成灰雾——结论是这张图不需要矢量化。`brand/` 母版改为 `icon-master-512.png`，`scripts/build_brand_icons.py` 重写为 PNG 派生 + DIB 编码 ICO。前端 `165 passed`；CI 49141700138、发布 49141707504 全绿；安装包 50,526,156 B，SHA256 `3364F29389244D64C388716C0FEDB35963F61AD8B33231CF44E0F2ACDFFF0A53`；装包真机核对 exe 资源段图标为盾牌版、窗口内两处 mark 在位。

- 2026-12-14：v12.6.19 换掉工程占位图标，给出正式 logo。原图标（盾牌 + 绿 V + 两道细同心圆）在 512 能看，缩到 32px 时细环糊成灰边，而任务栏 / 开始菜单 / 文件关联全靠这一档；界面上也没有品牌位，侧边栏顶是空的、首页品牌标是个红绿渐变圆点。统一为「极简 V + 漏洞点」：V 是 Vuln Sentinel 首字母，右上端点红点是被捕获的漏洞；红点用 `mask` 在 V 上挖空后嵌入，不在透明底上留深色描边。`src-tauri/icons/` 全套重出（`icon.ico` 内嵌 7 档而非只塞 256），PWA 图标同步，并补上一直被引用却 404 的 `favicon.svg`；侧边栏新增 `.nav-brand`，首页 `.home-brand-dot` 换成矢量 mark。新增 `frontend/src/brand-logo.test.js` 3 例守卫（占位圆点不许改回、两处 mark 必须各用独立渐变/遮罩 id、图标资源齐全且 ico > 20 KB）。顺带补上一直被引用却 404 的 `favicon.svg`，并把 manifest 里标成 `any maskable` 的 512 拆开——那图标是圆角透明角，Android 裁圆会漏底，另出满铺版 `icon-maskable-512.png`。前端 `164 passed`；CI 49137068455、发布 49137088036 全绿；安装包 50,713,477 B，SHA256 `0A2478F4DF94DEA0BDE3127CC75C5783DA64A41544AA960E14A87DB181A9C174`；装包真机核对窗口内两处 logo 均在位、从 exe 资源段提取的图标已换成新的 V + 红点；复跑 33 项矩阵 **26 OK / 0 FAIL / 10 SKIP**，与 12.6.18 持平。品牌源文件入库 `brand/`，`scripts/build_brand_icons.py` 可重复生成全套尺寸且产物字节一致。

- 2026-12-13：v12.6.18 修掉进化中心 4 张卡片点了没反应——只在生产构建里出现。`evoCard()` 原先靠 `onClick.toString()` 把闭包塞进内联 `onclick` 自执行，开发态能点；`vite build` 后模块内符号被改名（`showEvolutionDetail` → `Kt`），内联处理器在全局作用域求值，`typeof window.Kt === 'undefined'`，点了就是一条 `ReferenceError`。改为全局函数名 + 参数（`onclick="showEvolutionDetail('team')"`）并显式挂 `window`，新增 `pages/evolution-inline.test.js` 源码守卫（出现 `onClick.toString()` 即失败，同时要求两处正确写法存在）。前端 `161 passed`；审计 165 路由 / 90 调用点、仅 1 条既有 INFO。已发布：CI 49120896479、发布 49121956740 全绿；安装包 50,516,834 B，SHA256 `B0DEA8DE9A83D29543EDC6255C1A755F30F79766E769C913E274EF1CB00F464A`；装包复跑 33 项真机矩阵得 **26 OK / 0 FAIL / 10 SKIP**，上一版唯一 FAIL「资产/创建团队」转 OK。10 项 SKIP 分三类且都不是 401 接线问题：① 结果页 6 项 + 首页复测扫描 1 项要先有一次产出 finding 的扫描，而本机打包版出网被环境挡住（同一个 `fetch_headers` 在源码里 0.4 秒拿到 200，打包版对域名 / 公网 IP / quick 深度三种目标一律 90 秒超时；系统代理 7897、沙箱代理 40441、直连 TLS 与防火墙放行规则逐一验证过，均不是原因）；② 管理员 2 项，demo 账号不是管理员，界面无入口；③ 个人中心任务 1 项，没有异步扫描任务。

- 2026-12-13：v12.6.17 修掉「全部已读」在登录过期时毫无反应。`apiLoadAlerts()` 只有 `.then`，token 过期时第一个 `GET /api/alerts` 就抛，`unread.forEach` 那段（含 `markAllAlertsRead`）根本没执行，最外层又没有兜底，界面上就是「点了按钮什么都不发生」+ 一条未处理的拒绝。补 `.catch(e => showActionError(e, '标记已读失败'))`，401 走统一口径。新增 `components/AlertPanel.test.js` 2 例。前端 `159 passed`；CI 49116441197、发布 49117311163 全绿；安装包 50,513,077 B，SHA256 `CB79DCAE48DEF6673C9E6E116223AA6ED85A09070B71CAFB53DA7559046883B4`。装 12.6.17 跑矩阵 24 OK / 2 FAIL / 10 SKIP，两个 FAIL 都不是 401 接线（团队卡片已由 12.6.18 修；审计导出是前置审计结果没等到）。

- 2026-12-13：v12.6.16 修掉一组「看起来像网络故障」的桌面端问题。根因是 CORS：页面在 `http://tauri.localhost`、API 在 `http://127.0.0.1:8011`，跨源请求的 `PATCH`/`PUT` 要先过预检，而 `allow_methods` 里没有这两个方法 → 预检被拒 → `fetch` 3ms 就 `Failed to fetch` → 再被 `authFetch` 的 25 秒连接重试预算拖成「无法连接扫描服务（已等待 25 秒）」。影响全部 PATCH 动作：资产编辑、工单改状态 / 改备注 / 改负责人 / 改协同。补 `PUT`/`PATCH` 并新增 `test_cors_allows_patch_and_put`（遍历 `app.user_middleware` 断言）。同时修掉通知设置 401 静默——`catch` 里先 `if (isAuthExpired(e)) return;` 把后面的三元 401 分支写成死代码。前端 `157 passed`；CI 49113150567、发布 49114188334 全绿；安装包 50,512,200 B，SHA256 `DF5810EF4E06239ABAB7FCFCCFF5DAAA85C74910C9DBE304EC9B212803A4081C`。

- 2026-12-11：v12.6.15 修掉 v12.6.14 里那批改动的**失效问题**——问题不在判据，在请求层。12.6.14 把 15 个文件、33 个动作点的 `catch` 全接上了 `showActionError`，装机冒烟才发现 POST 路径根本不进 `catch`：`apiPost` 一直带 `skipAuthExpiry: true`，401 被当成普通响应体返回 `{success:false, error:'请先登录（UNAUTHORIZED）'}`，各页 `else` 分支把它写成「失败：请先登录」。GET/PATCH/DELETE 都抛，只有 POST 例外，所以「页面加载修好了、点按钮没修好」。修法：`apiPost(url, body, options)` 默认与其余动词一致，401 抛带 `authExpired` 的错误并清 token；只有登录类接口（login/register/重置密码/重发验证/验证邮箱，401 意为「账号密码错」）与 AI 顾问（聊天流里自己分 401/403/429）显式 `skipAuthExpiry`。顺带补三处：主扫描 `.catch` 把 401 讲成「扫描服务连接失败」改为「登录已过期，请重新登录后再扫描」；告警「标记已读/全部已读」只有 `then` 没有 `catch`（401 变静默 unhandled rejection）；`main.js` 里那份与 `components/Toast.js` 逐字相同的 `showToast`/`_processToastQueue`（两套队列各自算「最多 3 条」）删掉改导入。前端 `155 passed`；审计 165 路由 / 90 调用点、0 个 MEDIUM 以上。已发布（2026-12-11）：CI 48808316849 全绿，发布 48808351330 全绿（6m42s），安装包 50,511,767 B，SHA256 `7904348C03C741FF3DC4613D27A6C3F2DA86F3D96363F3B891404B448081E96C`；本机静默安装后 8 项真机检查全过——审计工作台、攻击面测绘各自双向断言（出现「登录已过期」且不出现「审计失败/请求失败」）、资产添加在「已登录页面已渲染 → 中途换过期 token」下弹「[警告] 登录已过期，请重新登录后再操作」而不是表单内红字、首页加载无回归、0 个 `pageerror`。

- 2026-12-11：v12.6.14 把 12.6.13 的判据从「页面自动加载」推到「用户点击的动作」——点按钮 401 时原先弹「批量更新失败 / 导出失败 / 请求失败」，用户会以为是自己点错了，反复重试同一个按钮。统一入口 `showActionError(err, fallbackMsg)` 放在 `components/Toast.js`（放在 `api.js` 会反过来依赖 `showToast`，依赖方向不对），401 一律「登录已过期，请重新登录后再操作」（warn），真失败才照原样报；接入 15 个文件、33 个动作点（工单 9、资产 4、首页 6、结果页 4、充值/个人中心/管理员 3、靶场 4、测绘 1、通知设置 1）。顺带修掉审计工作台「审计失败：登录状态已过期」这种自相矛盾的拼句。前端 `153 passed`（新增 `Toast.test.js` 3 例、`lab.test.js` 2 例，并补上 lab 测试里整体 mock 的 `api.js` 缺 `isAuthExpired`）。已发布：CI 48799764383，发布 48801561560，安装包 50,510,841 B，SHA256 `9F8DC891A08CFB6B1AE40CDE8F544CD9EFFF905B1959B9CC99011DBCB7F1F68D`。**这一轮对 POST 动作是死代码**（`apiPost` 仍 `skipAuthExpiry`，401 不进 `catch`），由 v12.6.15 补正；与 12.6.13 行为相同，不构成回归。

- 2026-12-11：v12.6.13 把 12.6.12 那一处修法拉成全站判据。结论是「401 之后显示成加载失败」不是孤例，而是**每一处「页面自动加载 + catch 里无条件写失败文案」**都在犯同一个错，共 14 处。两层根因：① `authFetch` 在 401 时抛的是普通 `Error`，**错误对象上没有标识**，上层 `catch` 分不清「登录过期」和「真故障」；② 页面开头那道 `if (!isLoggedIn()) return` 挡不住残留的过期 token——token 还在本地，判断为已登录，带旧 token 请求出去才 401，api 层这时才清 token。修法：401 错误带 `authExpired = true` / `status = 401`，新增 `isAuthExpired(err)`，所有自动加载的 `catch` 按它分流（未登录给引导语，真失败才说失败）。覆盖扫描历史、历史恢复/对比、清空历史、进化中心、告警面板、额度明细、扫描任务、审计日志、工单列表与处理记录、充值记录、靶场关卡、工作台会话、资产列表、攻击面测绘。顺带修掉两个真问题：① 通知设置在 `main.js` 与 `profile.js` 各有两份逐字相同的裸 `fetch`，不走多 base 候选与连接重试、`load` 连 `catch` 都没有，收成 `components/NotificationSettings.js` 一份并在 `api.js` 补封装；② `apiGet` 对 500 也照常解析 JSON，页面读不到 `data.history` 就走「暂无扫描记录」——**把服务器故障显示成「你没有数据」**，现在 `apiGet/apiDelete/apiPatch` 遇 5xx 直接抛错。前端 `148 passed`（新增 `pages/auth-expired.test.js` 8 例），后端 `1712 passed, 4 skipped`；审计 165 路由 / 90 调用点、0 个 MEDIUM 以上。真机形态冒烟：sidecar 同源提供 static，对 9 个页面 + 5 个 tab **逐页重新注入过期 token**（确保走 401 路径而非「token 已清空」的容易路径），14 次检查全 clean、0 个 `pageerror`；同一轮实测 `/api/history`、`/api/me/credits` 返回 401，且注入「加载失败」探针能被检出，排除「检查本身失效」。已发布（2026-12-11）：CI 48794368861 五作业全绿，发布 48794378747 全绿（7m39s），安装包 50,510,736 B，SHA256 `0FCABA701E7DA45196A6B6B890E5D9BAF0796CAB7130CA856DFA2C44DFB3F364`；本机静默安装后 15 次页面检查（9 页 + 6 个 tab）全部 clean、0 个 `pageerror`，同一轮 **31 个 `/api` 请求里 29 个返回 401**，覆盖 credits / dashboard / trend / assets / fix-tickets / billing / evolution / ctf / wb / history 等全部被修端点，exe 资源版本与 sidecar `/api/version` 均为 12.6.13。

- 2026-12-11：v12.6.12 修掉一个「只在升级后第一次打开时出现」的假故障。装完 12.6.11 在本机复验时撞上：首页「风险趋势」卡写着「加载趋势失败，请稍后重试」、统计卡留着四个 `--`。链路是 WebView2 保留了上个版本的 `localStorage`（里面有旧 token）→ `loadDashboard()` 只按 token 在不在判断，走「已登录」分支 → `/api/dashboard` 与 `/api/trend` 均 401、api 层清 token 并刷新登录态，但两个 `catch` 分别是空的和写死文案 → 趋势卡把「401」讲成「加载失败」，统计卡继续 `display:block`。再刷新一次就正常（token 已清，走未登录分支直接 return），所以现象很有欺骗性。修法：趋势卡 `catch` 按 `isLoggedIn()` 分流成「登录后可查看风险趋势。」，`loadDashboard` 的 `catch` 在 401 后收起 `#home-stats-overview`。前端 `140 passed`（新增 `home.empty-state.test.js` 3 例）。已发布（2026-12-11）：CI 48786241066 五作业全绿，发布 48786252008 全绿，安装包 50,511,032 B，SHA256 `B8A5B86F94A7D211366B8151E0289FA4BBEC3A480EA91F7EDB25FCBEC8EFC4F1`；本机静默安装后塞入过期假 token 重载，统计区收起、趋势卡显示「登录后可查看风险趋势。」、0 个 `pageerror`，exe 资源版本 / sidecar `/api/version` / 首页均为 12.6.12。

- 2026-12-10：v12.6.11 把「同一个端点在前端有两套实现」这件事一次性收口。起因是 165 条路由 / 144 个调用点里查重名，结论比预期严重：`api.js` 是后抽出来的统一封装，但页面里的老代码没搬完。两个正在生效的故障由此暴露——① `profile.js` 的「重新发送验证邮件」按钮（`window.doResendVerification`）调 `resendVerification()`，该文件既没 import 也没本地定义，**点了就是 `ReferenceError`**，而 `api.js` 里恰好有个同名死封装；② `pages/assets.js` 的资产增删改早已改走封装，但页面 `onclick` 调的是 `window.deleteAsset/editAsset`，指向 `main.js` 里那份逐字相同的旧实现，改 `assets.js` 不生效。处置分三类：**删死封装 14 个**（后端有路由、前端零入口）；**统一到 api.js**——`main.js` 整套本地 `getToken/authHeaders/authFetch` 删掉，两份差异不是风格而是能力（本地版没有多 base 候选、25 秒连接重试预算、HTML 响应识别，桌面端 sidecar 冷启动会直接报「网络请求失败」），401 用新增的 `setAuthExpiredHandler()` 补回 `updateAuthUI()`；告警面板在 `main.js`/`profile.js` 逐字相同，收进 `components/AlertPanel.js`；**保留但登记 6 处**（页面按钮入口与 store 层包装，名字被 `onclick`/`window` 钉死），白名单必须写理由且条目过期会被测试拦下。工具侧 `dev_contract_audit.py` 新增第四类检查 `duplicate`（死封装 / 同名两套 / 绕过封装），并修掉比对精度——`'/api/fix-tickets/' + id + '/verify'` 原先只取首个字面量，被当成 `/api/fix-tickets/*` 与 `GET /api/fix-tickets/{id}` 误判同一端点。级别只到 MEDIUM/INFO，新增 `--fail-on MEDIUM`，CI 的 `Python Lint & Tests` 加一步审计。审计结果：165 路由 / 92 调用点，0 个 MEDIUM 以上、1 个 INFO（`findings` 跨端点同名，历史遗留）；后端 `1712 passed, 4 skipped`，前端 `137 passed`；`vite preview` + 本机 Chrome 冒烟 12 个页面 **0 个 JS 异常**。已发布（2026-12-11）：CI 48776481027 五作业全绿（含 `--fail-on MEDIUM` 这道新门），发布 48776500358 全绿（版本一致性 / NSIS 构建 / 安装生命周期 / 线上资产二次下载校验），安装包 50,510,689 B，SHA256 `0E2359AFB89CB039A55703CB063E3FF4E0FEC6BCE8A72387CFB305063D0361BD`。

- 2026-12-10：v12.6.10 修掉一个从 12.6.3 起就存在的漏检——`detect_xxe` 的粗筛 `_looks_like_xml_target()` 只认 `.xml` 字面量，`POST /xml`、`/api/xml` 这类最常见的 XML 接口整类被挡掉，带外通道连探测都没登记，盲 XXE 永远报 0 条。粗筛改为「路径分段是 xml」（正则 `(^|[/?&=_.-])xml([/?&=_.-]|$)`）+「请求体以 `<?xml` 或 `<` 开头」，同时仍不认 `/xmlhttprequest.js`、`/xhtml` 这类名字带 xml 的静态资源。**这个 bug 是夜间 OAST 端到端检查抓到的**：它连续两天绿、今天红，查日志才发现前两次跑的是 12.6.3 之前的旧实现（夜间任务 03:07 UTC 触发，重写 18:30 +0800 才落库）。现在 `scripts/oast_e2e_check.py` 3/3 通过，手动触发的夜间任务（48553598263）全绿。后端 `1696 passed, 4 skipped`，前端 `137 passed`。CI 48548093881 与发布 48548093945 通过，安装包 50,510,920 B，SHA256 `DB055B56310B96BC6691319FC50AA65F607787957DFAE5564AD925CC0D2748A8`；本机静默安装后 exe 资源版本 12.6.10、sidecar `/api/version` 回 12.6.10、首页显示「Version 12.6.10」。
- 2026-12-10：v12.6.9 修积分明细的两处显示错误，并纠正一条前提就错的测试。① **扣费显示成绿色 `+1`**：`usage_logs.amount` 一律存正数，个人页按 `amount > 0 → 绿色 +N` 渲染，于是「标准扫描」花掉的 1 分看起来像到账。改为由动作判方向——`scan:` / `batch_scan:` / `verify_fix` / `apply_fix_and_rescan` 取负走 danger 色，`recharge` / `refund` 保持正数，**数据层不动**，历史流水同样得到正确符号，无需迁移；动作名也不再裸露英文，新增 `usageActionLabel()`（`scan:standard` → 标准扫描、`refund` → 退款、`verify_fix` → 修复验证、`apply_fix_and_rescan` → 应用修复并复测），未知动作原样透出。② **退款被记成「充值」**：超时/异常两个退款分支都调 `add_credits()`，而它的 `action` 写死 `recharge`，用户看到「充值 +1」、运营对账也分不清来源；新增 `refund_credits()`（`action=refund`，`note` 保留 `scan_refund_timeout:` / `scan_refund_error:` 前缀），`add_credits()` 增加 `action` 参数（默认 `recharge`，既有调用不变）；顺手修掉异常分支的 `except Exception as re:`——它把 stdlib 的 `re` 模块名遮住了。③ **测试**：`test_scan_consumes_credits` 原本断言「扫描无论成败都扣费」，但产品在超时时会全额退款，余额回到原值，全量跑偶发 `assert 10 == 10`；产品行为是对的、断言错了。改为把 `fetch_headers` / `get_ssl_info` / `check_sensitive_paths` / `analyze_security` / `run_plugin_scan` 打桩，只验证端点自己的计费链路并断言流水出现 `scan:standard`，耗时 **80s → 0.3s**；顺带查清标准档真实扫描里 `form_injection` 单段就要 54s（`offline=True` 拦不住，它走独立表单注入通道），是原来慢的根因。后端 `1695 passed, 4 skipped`，前端 `137 passed`（新增 `utils` 6 例）。
- 2026-12-10：v12.6.8 把 12.6.7 修的两个故障（请求路径被中文污染导致 404、后端 `waf` 字符串/数组/null 三态而前端一律 `.map()`）抽象成可复跑的静态检查，新增 `scripts/dev_contract_audit.py`：抽后端全部 `@app/@router` 路由（165 条）与前端全部真实请求点（144 个），规整掉 `'/api/x/' + id`、`${id}`、查询串后逐条比对，报「前端调了后端没有的路径」「路径里有中文」「同名字段前后端形状假设冲突」。精度优先于覆盖：示例文案里的 `/api/transfer`（CSRF 演示）不算请求、`config_examples` 里的 `"nginx"` 与外层 `"nginx"` 不同层不算多态、`bucket.items.push()` 的 `items` 是前端自建对象不是响应字段、`findings` 在统计端点是汇总字典而在扫描结果里是列表（不同端点同名只报 INFO），首轮 16 条 HIGH 收紧到 0。工具第一次跑就抓到 `api.js` 里的 `aiStatus()` 调的是 `/api/ai-status`（真实路由 `/api/ai/status`），核对后发现该导出没有任何 import、`main.js` 已有一份同样的请求、连 12.6.7 的 bundle 里都搜不到（被 tree-shake），按「只留一套」原则删除。新增 `tests/test_contract_audit.py` 42 例锁住每条关闭误报的规则（含注释里的路径不算请求），含两个真实 bug 的路径对（`public-演示-scan` vs `public-demo-scan`、`ai-status` vs `ai/status`）。后端 `1694 passed, 4 skipped`（12.6.7 为 1652），前端 `131 passed`；全站复扫 0 个 HIGH、1 个 INFO。CI 48361384628 与发布 48361385030 全绿，安装包 50,508,176 B，SHA256 `BE6B436117AE117540F720A0A5A1CD3945BC3DD0C7E1FF315A0BAD4FE94D92F2`；本机静默安装后 exe 资源版本 12.6.8、sidecar `/api/version` 回 12.6.8、首页显示「Version 12.6.8」。本轮改动的代码本就无调用方（被 tree-shake），bundle 哈希与 12.6.7 相同，界面无可见变化。
- 2026-12-10：v12.6.7 修掉三处「点了没反应 / 界面打不通」的链路故障，并清掉第二套趋势图实现。① 靶场上传绕过关在界面上必然失败：multipart 靠 CRLF 分段，而 `textarea.value` 赋值时会把 `\r\n` 规范成 `\n`（HTML 规范），发出去的请求体永远是纯 LF，服务端只回「缺少 file 文件字段」；`lab.js` 加 `normalizeBody()`，只对 multipart 补 CRLF，其余请求体不动。配合新增 `scripts/dev_lab_ui_walk.py` 逐关驱动真实界面，**18/18 通关**、控制台 0 报错。② 「公开报告示例」卡片永远停在「扫描中…」：前端调 `/api/public-演示-scan`，后端路由是 `/api/public-demo-scan`（404）；修好路径后又露出第二层——后端 `waf` 是字符串 `"cloudflare"`，前端按数组 `waf.map(...)` 用，抛 `waf.map is not a function`；现在字符串/数组/null 三态都能渲染，风险等级改用 `risk_level_zh`。③ 报告页三处空态：无报告时 `#result-content` 是空容器（页面只剩标题，像白屏），模板补默认空态卡 + 两个入口；零发现时 `isSRCFormat()` 对空数组一律 false，报告掉进老版式出现整屏「执行摘要/管理层关注/修复优先级」处置话术，改为靠 score/risk_level/summary 判定、走新版式的「本次未发现可确认的风险项」结论卡；可信度面板在缺细分指标时不再画三条 0% 红条，改为一句说明，详情页也不再渲染「发现时间：-」。清理：`loadTrend()` + `drawTrendChart()` 192 行死代码（12.6.5 之后无调用点）连同导出删除。新增验收工具 `scripts/dev_dom_audit.py`（重复 id / 缺模板 id / class 无样式）、`scripts/dev_page_shot.py`（整页长图）。后端 `1652 passed, 4 skipped`，前端 `131 passed`（12.6.6 为 116），新增 `home.demo.test.js` 5 例、`result.test.js` 零发现 3 例、`lab.test.js` multipart 4 例、`dom-contract.test.js` 3 例；CDP 真机走查 10 个页面无 429、无控制台报错，靶场在界面上逐关打通 18/18。CI 48355537134 与发布 48355550783 全绿；安装包 50,508,697 B，SHA256 `618F901B73C1CBE85DF459DCD7AE073B57C0E4C344E6EBE0D8962A65C6D000E8`；本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.7、sidecar `/api/version` 回 12.6.7，安装版桌面端走查 10 个页面无 429、靶场 18/18、报告页空态卡正常显示。
- 2026-12-09：v12.6.6 修掉一类「模板标识符和 JS/CSS 对不上」的静默故障。全站把 "token" 批量换成「令牌」时换进了 id 与 class：`id="api-令牌-input"` 对 JS 的 `api-token-input`、`id="verify-令牌"` 对 `verify-token`、`class="令牌-box"` 对 `.token-box`。后果是个人中心「接口令牌」框在登录状态下也只显示「登录后显示 令牌」，复制不到真实 JWT；「域名归属验证」点进去令牌位停在 `vuln-sentinel-xxxx`、DNS 记录不生成；令牌框还丢了底色与等宽字体。三处改回 ASCII，顺带规范化 `attack-演示-result` / `setting-auto保存`，并新增 `frontend/src/dom-contract.test.js`（4 例）禁止中文 id/class 再出现。同时修掉本机桌面端被自己的限流打成 429：默认全局限流 30 次/分是给对外部署的阈值，而桌面端一屏首页自身就要发 `/api/dashboard`、`/api/trend`、`/api/history`、`/api/me/credits`、`/api/alerts` 五六个请求，翻两页就超，页面表现成统计数字变 `--`、趋势图空白。新增 `effective_global_limits()`：只在回环地址 + 非生产把 rpm/burst 抬到 600/60，对外部署与生产模式原样保留配置值（`tests/test_rate_limit_local.py` 6 例锁边界）。界面侧：四张统计卡不再各自写死红/橙色，`--` 与 `0` 统一走中性灰，个人中心「平均评分」的 `-` 改成 `--`；工单四个状态页签补计数、空态居中；攻击面测绘页空态补「测绘范围」卡，出结果后自动收起；首页次级入口与提示文字改回左对齐。全页 CDP 走查（新增 `scripts/dev_page_walk.py`，10 个页面）429 归零、控制台无 error，接口令牌框显示真实 JWT、归属验证令牌位生成 `vs-xxxx`。后端 `1652 passed, 4 skipped`（12.6.5 为 1646），前端 `116 passed`；CI 48334707527 与发布 48334726208 全绿，安装包 50,506,047 B，SHA256 `7A7828A217C057BE1FEDCA63DC8DB7709AEE973ADFBE15A795A509A0765C52C6`；本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.6，sidecar `/api/version` 回 12.6.6，桌面端真机走查 10 个页面无 429、无控制台 error，接口令牌框显示真实 JWT（196 字符）、归属验证令牌位生成 `vs-xxxx-xxxx`。
- 2026-12-09：v12.6.5 清掉首页最后一层视觉噪音——「域名归属验证」与「批量体检」原本是两套样式（居中文字链接 + 撑满整行的虚线按钮），各占一块高度，合并成一行次级操作，提示缩成一行 11px 灰字，首屏少约 50px；风险趋势无数据时把「7天/30天」切换一并收起（点了没反应，像图加载失败）；靶场页「已通关 `--`」改成初始 `0`，真实地址未选关时显示「选关后显示」。前端 `112 passed`；CI 48320323764 与发布 48322349718 全绿，安装包 50,504,955 B，SHA256 `BDCCB4A326946301BE84E81AEF4B56A5927280C9ECA6B59542F14447EC294504`；本机静默安装后资源版本 12.6.5，桌面端 CDP 截图确认两个次级入口同行、趋势卡无区间按钮、额度提示已隐藏。
- 2026-12-09：v12.6.4 修掉 12.6.3 装到本机后首屏还露的那一处 `--`——额度提示行。根因不是文案：`updateScanCreditsHint()` 在登录态过期（`/api/me/credits` 回 401）时走 catch 分支，把 `--` 填进 `#scan-credits-value` 就留在那儿了。改为接口未成功、或返回的数字不是数值时整块收起。CDP 实测三种状态：匿名 → 隐藏；伪造过期 token（401）→ 隐藏；正常登录 → 显示真实额度 `1000`。前端 `112 passed`。 CI 48316149559 与发布 48317765091 全绿，安装包 50,506,223 B，SHA256 `0679407C6F30BFCF1CAA2286FBAF8F56B880C600DC2DC76DD538B1F7B3CEB6E5`；本机静默安装后资源版本 12.6.4，桌面端 CDP 截图确认额度提示已隐藏、改为「登录后即可开始体检」提示条。
- 2026-12-09：v12.6.3 把靶场剩下的 6 关全部补上，**18 关检出 12 → 18**。idor-order 旧实现只认 query 里的 `id`/`uid`，主键在路径段上（`/api/orders/1001`）一个都扫不到，改为换相邻编号后看归属字段是否跨用户跳变，公开商品这类没有归属字段的接口不报；xxe-import 是 `if not params: return []` 加上载荷写死 `<foo>` 被业务层「缺少 `<user>` 节点」挡回，改成先探业务结构再带 DTD 打；ssrf-internal 只认云元数据特征，改为 `.invalid` 失败 / 内网成功的差分；php-object-inject 只查响应头的 Java 魔数，入口其实在请求侧 Cookie 的 base64 PHP 序列化串；mass-assignment / logic-price / reset-token 三关此前没有任何检测器，新增 `logic_flaws.py` 补上。同时修掉扫描器自己的副作用：批量赋值要真写一次数据，写完不还原会让第二次扫描的基线里 role 已是 admin、从此永远漏报（实测复现），现在测完写回原值。误报回归三站对照 0 条误报，`messy-safe` 一条漏洞没报。后端 `1646 passed, 4 skipped`（新增 11 例），前端 `112 passed`。界面同步清掉三处空壳：首页里两组同 id 的统计卡只留一组（原来 `getElementById` 拿的是没有 JS 赋值的旧组，4 个数字永远停在 `-`），统计卡补 id 让未登录时真正隐藏，登录后那块 200px 的 canvas 空黑框（`#trend-panel`，与下方趋势卡重复）整块删除；趋势无数据时高度从 120px 收到一行。CDP 实测：未登录不显示统计卡、趋势只占一行；登录后 3 秒内显示真实累计值。CI 48283436504 与发布 48285013734 全绿，安装包 50,508,095 B，SHA256 `DF75383936EAAA231C08946592584217AC2124B068002C628B779088F93D833D`；本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.3，sidecar `health/live` 200、`/api/version` 回 12.6.3，桌面端真机截图确认首屏为「输入目标 → 授权 → 开始体检」、统计卡未出现。
- 2026-12-09：v12.6.2 修掉「匿名可访问」这一类误报的总根源——探测匿名访问时挂的是扫描者的登录态，打 `/api/me` 拿到的是自己资料，被判定成「管理接口匿名可访问」，18 关关关一条 critical；改为 `probe_guard.anon_client()` 专走匿名请求，7 个暴露类检测器全部切换，18 关误报清零。同时补上 `modern_web` 检测器的认证头透传（共享客户端上的 headers 带不进用户 token，带登录的目标全部被 401 挡掉），路径遍历老实测到 `/etc/passwd` 却报 0 条、NoSQL 注入入口请求是「一次成功登录」就永不触发，两处一起修。靶场基准 18 关检出 10 → 12（新增 path-traversal、nosql-inject，jwt-none 加检出 jwt_security）。后端 `1635 passed, 4 skipped`，前端 `112 passed`；CI 48229672262 与发布 48230924140 全绿，安装包 50,479,154 B，SHA256 `4B139365E694F7D1F28D4FCD80E784A68A13D266817B32F8E9A6383C2756FA2B`；本机静默安装后 `vuln-sentinel-desktop.exe` 资源版本 12.6.2。本轮只改检测侧，界面无变化，未再做桌面端截图验收。
- 2026-12-09：v12.6.1 重排首页——Hero 从 190px 压到 4 行，「安全扫描」提到 Hero 之后且块内顺序改为「输入目标 → 授权确认 → 开始体检」，介绍卡/核心数据/风险趋势图下移，首屏直接就是输入框与开始按钮；同时修掉 sidecar 冷启动被误报成「无法连接扫描服务」（请求层改为 25 秒预算内退避重试，401 不再被当成网络错误重试）。后端 `1628 passed, 4 skipped`，前端 `112 passed`；CI 48222422604 与发布 48222430906 全绿，安装包 50,468,394 B，SHA256 `E737D2FA7CBAC638CBDDC7AB14A84CEF47791F12F4A6C5A05C54E0F7FCA4E77C`；本机静默安装后资源版本 12.6.1.0，桌面端真机复验：扫描输入框距顶 352px、「开始体检并生成报告」按钮 508px（视口高 920），均在首屏可见。
- 2026-12-08：v12.6.0 把靶场挂成真实 HTTP 服务（`/lab/<关卡ID>/<路径>`，Burp / curl / 浏览器 / 扫描器可直接打，响应原样返回），每关补站点外观（首页 + 表单页 + OPTIONS，GET 不再一律 404）；检测侧修掉注入检测丢掉认证头的老问题，新增请求体注入检测器（表单 / JSON，判据为基线差分），standard 档加表单注入快速通道。靶场当 ground truth 实测：sqli-login 与 cmd-injection 由漏报转为检出。后端 `1628 passed, 4 skipped`，前端 `112 passed`；CI 48091728828 与发布 48091778566 全绿，安装包 50,469,661 B，SHA256 `925DED70C1CB7BA73DD51EAB684DE320C4AF0F2595FFC104C1C79D3766B510E9`；本机静默安装后资源版本 12.6.0.0，桌面端真机复验 18 关 / 进度 3/18，真实地址为 `http://127.0.0.1:8011/lab/sqli-union/product?id=1`（sidecar 实监听地址，可直接粘进 Burp），3 个站点入口与 Burp 请求块均正常。
- 2026-12-08：v12.5.0 靶场 14 关扩到 18 关，新增 PHP 反序列化（对象注入）、NoSQL 注入、批量赋值提权、密码重置令牌可预测；靶场页加 Base64/URL 编码工具；前端副标题不再写死关卡数。后端 `1612 passed, 4 skipped`，前端 `112 passed`；真实服务 18 关全通（进度 18/18），浏览器端到端用页面编码工具打穿反序列化关。CI 48068138856 与发布 48069991715 全绿，安装包 50,444,073 B，SHA256 `B5ADBCC99565068C7CE8BAC7D0A6727AE575FC2102839C46ADE2DF83BDC2D517`；本机静默安装后资源版本 12.5.0.0，桌面端真机复验 18 关 / 15 个分类，编码工具算出的 base64 与预期一致，反序列化关通关（进度 3/18）。
- 2026-12-08：v12.4.1 修复靶场「提交 flag」按钮被右下角规则顾问悬浮球（`.ai-fab`，`fixed; right:20px; bottom:80px`）压住右半边、部分滚动位置连「发送」也被盖住的问题；`.lab-main` 加 `padding-right:56px`，≤900px 归零。CI 48042128147 与发布 48060848841 全绿，安装包 50,426,501 B，SHA256 `2E6187938D45C09E82DA4D0D144D7A3FAF056FCD2E848F232A781030E4437F06`；本机静默安装后资源版本 12.4.1.0，桌面端真机复验：发送/重置/提交三个按钮右边界 1310px、悬浮球左边界 1330px，无重叠，IDOR 关实打通关进度 2/14。
- 2026-12-08：v12.4.0 把靶场换成真 CTF（判分从「抄检测器结论」改成「拿到 flag」），14 关覆盖 SQLi/IDOR/文件读取/命令注入/XSS/SSTI/弱口令/信息泄露/JWT/SSRF/业务逻辑/上传/XXE；顺带修掉靶场接口被通用限流卡到 429。后端 `1588 passed, 4 skipped`，前端 `109 passed`；真实服务 14 关全通，浏览器端到端验证通过。
- 2026-12-08：v12.3.3 CI 全绿（run 48003202101），发布工作流 48004847564 全绿，安装包 50,393,101 B，SHA256 `3A6976711168ADF5EC523122699D447252ECBD9272B624490464CC81CF538A34`，已单独下载校验。
- 2026-12-08：v12.3.4 修掉靶场勾选框点不动（发现名带单引号打断内联事件）、首页与「我的」统计数据不刷新、接口候选地址不回落三处缺陷，并重做靶场界面。CI 48023527483 全绿，安装包 50,388,466 B，SHA256 `F6B1BBC5C3D6CDD5FD1C8A9B0A92C587B6D85277D2CED7BC2FFF2F586C04711C`。
- 2026-12-08：v12.3.5 修掉桌面端首页版本号停在 `Version —`（sidecar 慢启动只试一次），「我的」页进入时一并刷新额度。CI 48027191601 全绿，安装包 50,390,990 B，SHA256 `6307EAFF902AFFAA7EB3330E0148E87770D4B8B620F0A946F1337CEDE4CFC5A2`。真机验收：7 关靶场均 100 分。
- 2026-12-08：v12.3.2 CI 全绿（run 47977103138），安装包 50,369,590 B，SHA256 与 CI 校验报告一致。
- 2026-12-08：本机全新安装后自动兼容重启链路验收通过——约 21 秒写标记并自动以 `--no-sandbox` 重启，CDP 页面 `http://tauri.localhost/`、标题 `Vuln Sentinel 12.3.2`，页面截图白像素 0%，后端 `/api/version` 12.3.2。CI 产物与正式 Release 资产各验一遍，均通过。
- 2026-12-08：前端 99 个测试全过；版本一致性测试 11 例全过。

- Python 全量测试：`1355 passed, 4 skipped`（2026-10-02）。跳过项仅依赖本机未安装的 Nginx/OpenSSL 演示靶场，不是测试失败。
- 修复测试共享状态：认证用例不再依赖固定用户 ID；演示靶场 fixture 会恢复 `DB_PATH`、测试模式和内网白名单，避免后续测试连接已删除的临时数据库。
- 语法编译与空白检查：`python -m compileall -q main.py app`、`git diff --check` 均通过。
- 安全基线：开发环境检查通过；正式生产仍必须配置强 `JWT_SECRET`、`CREDENTIAL_ENCRYPT_KEY` 和显式 `ALLOWED_ORIGINS`。
- Windows 安装包：GitHub Actions Windows 运行器已完成构建、安装生命周期、PE/哈希和发布资产下载校验；本机未安装 Rust/Cargo，不能替代干净 Windows 的人工升级验收。

## v12.6.10 当前版本

- **CTF 靶场（真靶场）**：18 关（含反序列化 / NoSQL 注入 / 批量赋值 / 重置令牌可预测），每关一个本机虚拟靶站，玩家自己构造 HTTP 请求打穿漏洞、拿到 flag 才算通关；判分标准是 flag，不是「抄全检测器的结论」。漏洞用真实解析器（真 sqlite / 真路径归一化 / 真模板求值 / 真 XML 实体展开），破坏面全是虚拟层（内存文件系统、玩具 shell、虚拟内网、禁 `__` 的模板求值），全程不发任何对外连接。进度按用户持久化，答错不回显答案。
- **靶场可被外部工具直接打**：`/lab/<关卡ID>/<路径>` 是真实 HTTP 端点，Burp / curl / 浏览器 / 扫描器都能访问，响应原样返回；每关有站点首页与表单页，GET 不再一律 404。靶场页给出可直连地址、站点入口按钮和一键复制的 Burp 请求。
- **检测侧靶场 18/18 全检出**（v12.6.3）：注入检测补上请求体（表单与 JSON 参数逐个注入，判据为基线差分，站点本来就报错的不算），并修掉丢掉认证头的老问题——需要登录的接口此前一律 401，等于没测。业务逻辑面补了批量赋值、价格篡改、重置令牌可预测、横向越权（路径型主键）、XXE（自适应业务节点）、SSRF（`.invalid` 失败 / 内网成功的差分）、PHP 反序列化（请求侧 Cookie 的 base64 序列化串）。判据一律要求「基线里没有、改动后出现」的直接证据，不看关键词猜测。
- 白屏根因定为 WebView2 渲染进程被安全软件拦截；壳加看门狗 + 自动兼容重启，CI 增加前端渲染校验，避免「只验后端全绿、装出来白屏」再次发生。
- 首页版本号改为启动时读 `/api/version`，不再写死 12.0.1。
- 批量资产清单前置校验：`--check-targets` / `--check-timeout` / `--write-reachable` / `--write-unreachable`，先看清单可达性再发检测 payload。
- OAST 支持 Null / HttpJson / Interactsh 三种回连通道，附部署与验证文档。
- Windows 安装包 CI 全绿，本机自动重启链路验收通过。

### 早期版本（v12.0.1 及以前）

- 认证态双账号比较增加响应大小限制、JSON 字段差异和结构化脱敏证据
- 业务流程分析增加状态回退、流程转移记录和复测状态计数
- 任务队列修复暂停/恢复竞态；持久化任务重启后保留暂停态，匿名失败任务可安全重试
- Redis 队列增加处理中任务恢复、暂停、恢复和重试能力；认证上下文不进入持久化队列
- 管理员统计趋势补齐无扫描日期，并增加按发现类型聚合
- 管理员日志支持 CSV 导出
- 插件级超时隔离：慢检测器不会拖垮整次扫描，标准/深度扫描仍保留其他检测结果
- Windows CI 增加下载后的 PE 文件、大小和 SHA-256 校验；Release 增加发布资产再次下载验证
- `v12.0.1` Windows 安装包的构建、安装生命周期、PE/哈希和发布资产下载校验已通过；当前 Release 资产为 `Vuln-Sentinel-12.0.1-win64-setup.exe`
- SQLi、反射型 XSS、SSTI 与命令注入已加入离线响应特征基准。它覆盖正例检出和安全响应不误报的契约，但不代表真实授权站点上的总体准确率。
- 支付 mock 回调增加重复通知不重复入账断言；真实支付沙箱签名、金额和订单归属验收仍需商户测试凭据。

## 当前可用

- Windows 桌面包可构建并启动
- Web / 桌面主界面已收口为“扫描工作台”
- 扫描入口、登录页、结果页、修复建议页已能串联
- 结果页已支持已验证 / 建议复核 / 待人工复核分层
- 报告已增加“风险面总览”和“按风险面分组”，更适合客户交付
- 新增 API 入口面暴露检测，补强前端脚本与接口路径泄露识别
- 新增公开入口主动发现，可从 `robots.txt`、`security.txt`、`manifest.json`、`openapi.json`、`graphql` 等入口收敛攻击面
- 新增 SRI 子资源完整性检测，可识别首页跨域脚本与样式缺少 integrity 的场景
- 新增前端供应链风险识别，可发现 HTTPS 页面明文资源与未固定版本第三方依赖
- 报告与结果页已补充“管理层关注”和“修复优先级路线”，更适合正式交付
- 新增登录面安全检测，可识别登录表单 CSRF、防点击劫持与基础防爆破缺口
- 工单页已补充“闭环摘要”和下一步建议，修复、复测与归档流程更完整
- 新增后台与敏感接口匿名访问识别，可发现未登录直接访问管理页或用户数据接口
- 工单工作台已支持批量导出摘要，便于分发整改任务和保存处置记录
- 前端回归测试已接入 GitHub 工作流
- 本地构建和安装包已验证
- SSH 修复默认仅生成补丁；必须显式勾选并提交 `apply=true` 才会写入远程服务器
- AI 顾问对外定位为“规则引擎 + 可选 LLM”；未配置模型时使用本地知识库

## 仍需重点关注

- 真实站点上的误报 / 漏报仍需要继续压测
- WAF、CDN、软 404、强登录态、重定向这类场景仍可能扫不稳
- Windows 安装包自动化验收已通过；仍建议在干净 Windows 环境做一次人工安装、启动、扫描、卸载和升级验收
- Windows 人工验收步骤已整理到 `WINDOWS_MANUAL_ACCEPTANCE.md`，真实双账号、业务流程和 Redis 验收仍需测试环境输入
- 外部验收记录模板已整理到 `EXTERNAL_ACCEPTANCE_TEMPLATE.md`，用于记录清洁 Windows、双账号、业务流程、Redis 和 WAF/CDN 实测证据
- Windows 本地 SQLite 默认位置已固定为 `%LOCALAPPDATA%\\Vuln Sentinel\\scans.db`，可直接用 DataGrip 连接
- 当前更适合基础安全体检、证据展示、复测验证和修复跟踪
- 若本地资源缓存未刷新，旧 `_up_` 资源可能影响首次体验

## 已完成的 GitHub 可见项

- `frontend/src/templates.test.js`：首页工作台结构回归测试
- GitHub Actions：已包含 Python 测试、前端构建、Docker 构建
- `README.md`：已链接到当前状态说明

## 能力边界

| 场景 | 当前判断 |
|---|---|
| 常见安全响应头 / 基础配置体检 | 相对稳定 |
| API 入口面暴露 / 路径泄露 | 相对稳定 |
| 公开入口主动发现（robots/security.txt/manifest/openapi/graphql） | 相对稳定 |
| 跨域前端资源完整性（SRI） | 相对稳定 |
| 前端供应链风险（明文资源 / 未固定版本依赖） | 相对稳定 |
| 登录面安全基线（CSRF / XFO / 防爆破提示） | 相对稳定 |
| 后台与敏感接口访问控制识别 | 相对稳定 |
| 证据展示 / 复测闭环 | 已可用 |
| WAF / CDN / 软 404 | 自动降权提示，仍需人工复核 |
| 强登录态 / 多步流程 | 仍需继续优化 |
| 全站全漏洞覆盖 | 不承诺 |

## 最新发布

- GitHub Release：以 Releases 页最新版本为准
- Windows 安装包：以 Releases 页展示的最新安装包为准

## 相关文件

- [项目说明](../README.md)
- [能力边界](PRODUCT_CAPABILITY_MATRIX.md)
- [落地路线图](ROADMAP.md)
- [Windows 构建与启动](WINDOWS_DESKTOP_BUILD_AND_START.md)
- [Windows 人工验收步骤](WINDOWS_MANUAL_ACCEPTANCE.md)
- [外部验收记录模板](EXTERNAL_ACCEPTANCE_TEMPLATE.md)
