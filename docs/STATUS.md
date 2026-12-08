# Vuln Sentinel 当前状态

> 更新时间：2026-12-08
>
> 这个页面用于让 GitHub 访问者快速判断：软件现在能做什么、还不稳定什么、下一步该看哪里。

## 一句话结论

Vuln Sentinel 已经不是纯原型，当前更接近“可演示、可内测、可小范围交付”的工作台版本；当前重点是保证结果可信、压误报和保持可用。

## 最近自动化验收

- 2026-12-08：v12.3.2 CI 全绿（run 47977103138），安装包 50,369,590 B，SHA256 与 CI 校验报告一致。
- 2026-12-08：本机全新安装后自动兼容重启链路验收通过——约 21 秒写标记并自动以 `--no-sandbox` 重启，CDP 页面 `http://tauri.localhost/`、标题 `Vuln Sentinel 12.3.2`，页面截图白像素 0%，后端 `/api/version` 12.3.2。CI 产物与正式 Release 资产各验一遍，均通过。
- 2026-12-08：前端 99 个测试全过；版本一致性测试 11 例全过。

- Python 全量测试：`1355 passed, 4 skipped`（2026-10-02）。跳过项仅依赖本机未安装的 Nginx/OpenSSL 演示靶场，不是测试失败。
- 修复测试共享状态：认证用例不再依赖固定用户 ID；演示靶场 fixture 会恢复 `DB_PATH`、测试模式和内网白名单，避免后续测试连接已删除的临时数据库。
- 语法编译与空白检查：`python -m compileall -q main.py app`、`git diff --check` 均通过。
- 安全基线：开发环境检查通过；正式生产仍必须配置强 `JWT_SECRET`、`CREDENTIAL_ENCRYPT_KEY` 和显式 `ALLOWED_ORIGINS`。
- Windows 安装包：GitHub Actions Windows 运行器已完成构建、安装生命周期、PE/哈希和发布资产下载校验；本机未安装 Rust/Cargo，不能替代干净 Windows 的人工升级验收。

## v12.3.3 当前版本

- **CTF 靶场练习模式**：7 关，用产品自己的真实检测器挖有标准答案的漏洞；扫描取证 → 作答判分 → 应用修复复测，进度按用户持久化。靶场扫描走 `offline` 模式，全程不发 HTTP 请求。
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
