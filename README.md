# Vuln Sentinel

**输入一个域名，拿到一份能直接交给客户的安全体检报告。**

> 面向中小团队的安全体检与修复交付工具。真实证据、可复测结果、误报分层，报告可直接交付。

![CI](https://github.com/tomjoy248-crypto/vuln-sentinel/actions/workflows/ci.yml/badge.svg)
![版本](https://img.shields.io/badge/版本-12.3.5-blue)
![许可证](https://img.shields.io/badge/许可证-MIT-green)
![平台](https://img.shields.io/badge/平台-Windows%20%7C%20macOS%20%7C%20Docker-lightgrey)
[![下载](https://img.shields.io/badge/下载-最新版本-2ea44f)](https://github.com/tomjoy248-crypto/vuln-sentinel/releases/latest)

**和普通扫描器的区别**：常规工具给你几百条原始结果，要花大量时间筛误报。
这个工具的结果按 `已验证 / 建议复核 / 待人工复核` 分层，每一层附带证据等级与复核建议；
交付物包含修复建议、复测验证和交付摘要，可以直接进入客户沟通。

## 当前状态

- [查看当前软件状态](docs/STATUS.md)
- [查看能力边界](docs/PRODUCT_CAPABILITY_MATRIX.md)
- [查看 Windows 构建与启动说明](docs/WINDOWS_DESKTOP_BUILD_AND_START.md)

当前版本适合演示、内测和小范围交付。基础配置检测、证据展示和复测闭环相对稳定；复杂登录态、WAF/CDN、软 404、多步业务流程及深度 XSS/SQLi 测试仍需人工复核，不承诺全站全漏洞覆盖。

AI 功能定位为“规则引擎 + 可选 LLM”：未配置模型时使用本地规则和知识库，不等同于完整的大模型问答。新增「AI 工作台」以对话方式编排扫描器（发起扫描、查进度、读发现、取修复建议），让 AI 作为司机调用已验证的检测引擎，而非裸奔做安全判断。

## 下载
- GitHub Release：优先下载最新版本 <https://github.com/tomjoy248-crypto/vuln-sentinel/releases/latest>
- Windows 安装包：如果本地构建，可在 `artifacts/windows/` 找到对应安装包；发布时以 Releases 页显示的最新包名为准

### Windows 安装与卸载

安装包（`*_setup.exe`）只负责首次安装和升级；卸载请使用 Windows“设置 → 应用 → 已安装的应用”中的卸载按钮，或开始菜单的 `Vuln Sentinel\\Uninstall`。NSIS 安装器支持简体中文和 English 语言选择。

## 产品定位
- 输入授权目标后执行安全体检，或在「AI 工作台」用对话驱动扫描、解读结果、获取修复建议
- 结果按 `已验证 / 建议复核 / 待人工复核` 分层展示，并附带证据等级、误报提示和复核建议
- 输出修复建议、复测验证和交付摘要，便于直接进入客户沟通
- 单条漏洞支持「PoC 一键验证」给出多技术证据链；新增「攻击面测绘」梳理子域、端口、服务指纹与敏感路径暴露面
- 适合客户沟通、交付前复测与持续巡检
- 当前更适合基础安全体检、证据展示、复测验证和修复跟踪，不承诺全漏洞覆盖或零误报

## 能力边界
- 更适合基础安全体检、证据展示、修复建议和复测验证
- 不承诺“扫全网、扫全漏洞、零误报”
- 对 WAF、CDN、软 404、强登录态和复杂业务流，仍可能需要人工复核
- 当前重点是压误报、保可用、保可复测

### 带外检测（OAST，可选）
SSRF、盲 XXE、盲命令注入这类问题，响应里往往一点回显都没有。开启 OAST 后，扫描会给每次探测一个专属回连域名，目标只要真的发起了请求，DNS/HTTP 记录就能确证，结论带 `confidence=high`。

默认关闭。开启方式二选一：

```bash
# 方式 A：用公开 interactsh 实例，无需自建
export VS_OAST_PROVIDER=interactsh
export VS_OAST_SERVER=oast.pro

# 方式 B：自建（自有域名 + 泛解析指向该服务器）
export VS_OAST_PROVIDER=httpjson
export VS_OAST_DOMAIN=oast.example.com
export VS_OAST_API=https://oast.example.com
sudo python scripts/oast_server.py --domain oast.example.com --ip <服务器IP>
```

不配置时扫描行为与未引入该能力前完全一致：不会变慢，也不会少报——原有判据（云元数据特征、报错回显）照常生效。

## 适用场景
- 独立开发者 / 个人站长
- 中小企业技术负责人
- 乙方交付团队
- 运维 / DevOps

## 快速开始
1. 从 GitHub Releases 下载最新版 Windows 安装包并安装，优先以 `Releases` 页最新资产为准。
2. 打开应用，输入目标网址。
3. 查看结果、修复建议、建议复核项与复测信息。

## 安全提示
- 仅对已授权目标执行扫描。
- 生产环境请配置 `JWT_SECRET`、`ALLOWED_ORIGINS`、`PUBLIC_BASE_URL`、`REDIS_URL`。
- `PUBLIC_DEMO_ENABLED` 默认关闭，如需公开演示请明确开启。

## 相关文件
- [功能清单（v12.3.5）](docs/FEATURE_LIST.md)
- [安全策略](SECURITY.md)
- [生产部署指南](docs/deployment.md)
- [批量授权资产回归（`--check-targets`）](docs/BATCH_TARGET_AUDIT.md)
- [Windows 验收清单](docs/windows-acceptance-checklist.md)
- [白屏排查（WebView2 渲染进程被拦）](docs/TROUBLESHOOTING_WHITE_SCREEN.md)
- [当前状态](docs/STATUS.md)
