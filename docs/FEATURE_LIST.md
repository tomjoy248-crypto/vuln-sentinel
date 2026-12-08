# 漏洞哨兵 · 功能清单（v12.3.2）

> 一页速览。每项都可复测、可解释；仅对已授权目标使用。
> 详细说明见文末"延伸阅读"。

## 一、扫描检测

| 能力 | 内容 | 判据 |
|---|---|---|
| 安全响应头 | HSTS / CSP / XFO / XCTO / Referrer-Policy / Permissions-Policy | 同 URL 两次 HEAD + 子路径交叉验证 + meta 兜底 |
| CORS 配置 | 通配符 + `credentials` 组合、OPTIONS 预检 | 真实响应头，确定性判定 |
| Cookie 安全 | `Secure` / `HttpOnly` / `SameSite` / 非法组合 | 三次请求取并集 |
| SSL/TLS | SSLv3 / TLS 1.0 / 1.1 弱协议 | TCP 直连握手 |
| 敏感路径 | `.env` / `.git` / 备份 / `phpinfo.php` 等 | 二次重访 + 内容特征确认 |
| 过时组件 | jQuery / Bootstrap / React 等版本与 CVE | 首页静态资源版本比对 |
| SRI 完整性 | 跨域脚本/样式是否缺 `integrity` | 标签属性确定性判定 |
| 开放重定向 | 7 类入口 × 10 类参数注入 | 真实 302/301 跳转验证 |
| API 入口面 | 页面/脚本里显式出现的 `/api/...`、`/graphql` 等 | 只报公开可见路径，不猜 |
| 公开入口发现 | `robots.txt` / `security.txt` / `openapi.json` 等 | 扩大攻击面覆盖 |
| 交叉验证 + 置信度 | 二次请求、子路径、证据等级 | 不产生新发现，只压误报 |
| 深度模式 | XSS / SQLi 有限攻击测试 | 增值项，依赖爬虫覆盖率，可能触发 WAF |
| 参考项 | 信息泄露、登录页 CSRF/XFO | 明示"待人工复核"，不单独收费 |

结果统一区分**已验证 / 可能存在 / 待人工复核**，附请求与响应证据链。

## 二、OAST 带外检测

SSRF、盲 XXE、盲命令注入的回连证据。每次探测分配专属域名，回连出现即 `confidence=high`。

- `null`（默认，离线不启用）、`interactsh`（公开实例）、`httpjson`（自有域名 + 公网服务器，可留证）。
- 不配置时扫描行为与引入前一致，不变慢也不少报。

## 三、批量授权资产回归

给批量目标清单做连通性与可达性校验，**只发 GET、不跑检测器**，不改动目标数据。

```
--check-targets FILE       # 从清单读取目标（支持行内注释）
--check-timeout N          # 单目标超时（秒）
--write-reachable FILE     # 可达目标落盘
--write-unreachable FILE   # 不可达目标落盘
```

清单模板见 `docs/targets.example.txt`。中文目标名按显示宽度对齐，不串列。

## 四、桌面端（Windows）

- Tauri 桌面壳 + 内置后端 sidecar，安装包自带运行时，无需另行部署。
- 用户 / 商户 / 管理员角色，注册登录、扫描记录、修复建议与复测。
- **白屏自动修复**：20 秒看门狗检测 WebView2 渲染进程是否被安全软件拦截 → 写标记 → 自动以兼容模式（`--no-sandbox`）重启一次 → 仍失败弹原生提示并指引加白名单。默认不关渲染沙箱。
- 首页版本号从 `/api/version` 实时读取，不再写死。
- 环境变量：`VS_SILENT_PROMPT=1` 关弹窗，`VS_DISABLE_RELAUNCH=1` 关自动重启，`VS_RELAUNCH_DELAY_MS` 调重启等待。

## 五、质量与验收

- 后端 **1536** 个测试、前端 **99** 个测试；核心检测项准确率 >90%。
- CI 安装包验收覆盖：安装 → 启动 → 后端健康 → 注册登录 → 升级 → 卸载。
- **前端渲染校验**：以"页面是否向后端请求 `/api/config`"为判据，白屏无法蒙混过关；区分"真缺陷"与"环境起不了 WebView2"。
- 本机自动重启验收脚本：`scripts/dev_verify_autorelaunch.py`（清标记 → 等重启 → CDP 验页面 → 截图验白像素 → 对后端版本）。
- 公开发布：GitHub Release `v12.3.2`，安装包 `Vuln-Sentinel-12.3.2-win64-setup.exe`。

## 延伸阅读

- [检测能力矩阵与商业分级](PRODUCT_CAPABILITY_MATRIX.md)
- [批量资产回归完整用法](BATCH_TARGET_AUDIT.md)
- [OAST 部署与验证](OAST_DEPLOY.md)
- [白屏排查](TROUBLESHOOTING_WHITE_SCREEN.md)
- [当前状态](STATUS.md) · [安装说明](WINDOWS_CLIENT_SETUP.md)
