# 批量授权资产回归指南

`scripts/real_target_audit.py` 跑的是产品自己的检测链路（插件注册表 + 页面发现 +
`main.py` 的遗留探测函数），不是另写一套轻量脚本。所以它的结论能代表产品真实表现，
适合拿来做「换版本后有没有变差」的回归。

批量跑几十个资产时，出问题的地方通常不是扫描逻辑，而是**清单本身**：域名写重了、
只写域名没写协议、资产早就下线、http 能通但 https 挂了、证书过期。这些东西进了扫描器
就变成一堆「连接失败」，和真 finding 混在一起，扫完根本没法 triage。

`--check-targets` 就是干这个的：**先把清单摸一遍，再决定扫什么。**

---

## 一、三步走

### 第 1 步：准备清单

复制模板，把授权资产填进去，一行一个：

```bash
cp docs/targets.example.txt .audit/targets.txt
```

```text
# .audit/targets.txt
https://www.example.com
https://admin.example.com
http://legacy.example.com
example.com          # 不写协议按 https 补全
```

格式规则：

| 情况 | 处理 |
| --- | --- |
| `#` 开头 | 注释，整行忽略 |
| 空行 / 只有空格 | 忽略 |
| 没写 `http://` `https://` | 按 `https://` 补全 |
| 完全相同的两条 | 去重，只扫一次 |
| 带端口 `https://a.com:8443` | 原样保留，不做处理 |

`.audit/` 在 `.gitignore` 里——清单里有你的资产信息，不该进版本库。

### 第 2 步：校验清单（不发 payload）

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets
```

真实输出：

```text
校验 2 个目标（只发 GET，不跑检测器）

状态      码   耗时    目标
------------------------------------------------------------------------------
OK        200  0.39s   http://gsm.ztgame.com  → https://gsm.ztgame.com/
OK        200  0.24s   https://gop.ztgame.com
------------------------------------------------------------------------------
可访问 2 / 2
```

它**只对每个目标发一次普通 GET**，不加载任何检测器、不注入任何 payload。
可以直接对生产资产跑，不会留攻击痕迹，也不会触发 WAF 告警升级。

### 第 3 步：正式扫描

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --passive \
    --out .audit/batch.json --report-md .audit/batch.md
```

产物：

- `.audit/batch.json`：原始结果，含每条的 URL、参数、证据、原始响应头
- `.audit/batch.md`：可 triage 的 markdown 报告，按检测器分组，逐条列证据

`--passive` 只跑插件检测器（不发注入 payload）。去掉它才会额外跑页面发现和
SQLi / XSS / SSRF / 开放重定向 / 目录穿越 / SSTI 等主动探测——**只有拿到明确
授权、且允许主动测试时才去掉**。

---

## 二、校验输出怎么读

### 正常

```text
OK        200  0.39s   https://gsm.ztgame.com
```

`OK` 后面如果目标发生了跳转，末尾会带去向（脚本跟到落地页，`码` 是落地页的状态）：

```text
OK        200  0.28s   http://example.com  → https://example.com/
```

这是 `http → https` 的常规跳转，不算问题，但说明清单里可以直接写 https。

### 需要人工确认的五种

跑完会汇总一屏：

```text
------------------------------------------------------------------------------
可访问 1 / 2

需要人工确认的目标：
  - https://dead.example.com（DNS失败）
```

| 状态 | 含义 | 怎么处理 |
| --- | --- | --- |
| `非2xx` | 连上了但返回 4xx/5xx | 404/410 大概率是资产下线；401/403 见下面「WAF」一节，通常照常扫 |
| `DNS失败` | 域名解析不到（拼错、资产下线、内部域名） | 基本可判死，从清单剔掉或找负责人确认 |
| `连接失败` | 解析到了但连不上（端口关、IP 不可达、被墙） | 同上，注意区分「资产下线」和「本机网络问题」 |
| `超时` | 10 秒内没响应 | 先重跑一次；持续超时大概率是有防火墙丢包 |
| `异常` | 其他异常，会打出异常类型名 | 按类型查，`SSLError` 多半是证书问题 |

### 假问题：WAF 把裸请求拦了

所有目标都不可达时，脚本会额外打这段提示：

```text
注意：360/腾讯云这类带 WAF 的站点，HEAD/GET 可能被拦成 403 或空 200，
      403 不代表资产不可用，只说明裸请求被挡——这种情况照常纳入扫描范围即可。
```

真实例子里，`gop.ztgame.com` 对 `/jenkins` `/grafana` `/manager/html`
`/server-status` `/h2-console` 这些路径**一律回 200**（WAF 的兜底页），
但 `sensitive_endpoint` 检测器给出 0 条 finding——`probe_guard` 的
catch-all 指纹把它拦住了。

所以判断标准是：**状态码 ≠ 资产可用性**。403/200 但内容是被拦页，资产依然在，
照常扫；只有 DNS 挂了、TCP 连不上，才是真的不能用。

---

## 三、退出码

| 退出码 | 含义 |
| --- | --- |
| `0` | 至少一个目标可达 |
| `1` | 全部不可达 |
| `2` | 清单为空（没有可扫的目标） |

可以直接串进脚本，全站挂掉时中断：

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
  || { echo "全部资产不可达，先查网络"; exit 1; }
```

---

## 四、常见坑

**清单里混了占位域名。** `example.com` `test.com` 这类会解析成功然后返回一个
通用页面，校验看着是 `OK`，扫出来一堆无意义的 finding。清单里别留占位。

**本机 DNS 被代理接管。** 挂 Clash / V2Ray 这类工具时，`socket.gethostbyname()`
对任意域名都可能返回 `198.18.x.x`（fake-ip 段）。表现是「明明不存在的域名也显示
连接失败而不是 DNS失败」。校验阶段用的是 httpx + 系统代理，走代理能通；但要判断
「域名真不存在」还是「本机解析被劫持」，得拿 DoH 复核：

```bash
curl -s "https://dns.alidns.com/resolve?name=example.com&type=A"
```

**清单一次给太多。** 单个目标全量模式约 8-16 秒，100 个资产就是 20 分钟以上，
中途网络抖一下会前功尽弃。建议按 20-30 个一批，或者先用 `--passive` 粗筛。

**重复跑结果不一致。** 真实站点有灰度、有 CDN 节点差异。差一两条 header
类 finding 属正常；如果某条注入类 finding 时有时无，那更像是误报，值得单独复核。

---

## 五、命令速查

```bash
# 校验清单（不发 payload）
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets

# 被动扫描 + 出 markdown 报告
python scripts/real_target_audit.py --targets-file .audit/targets.txt --passive \
    --out .audit/batch.json --report-md .audit/batch.md

# 单个目标，看每条 finding 的证据摘要
python scripts/real_target_audit.py https://example.com --passive --verbose

# 全量模式，页面发现最多 6 页
python scripts/real_target_audit.py https://example.com --max-endpoints 6 \
    --out .audit/one.json --report-md .audit/one.md

# 命令行 URL 和清单混用（自动合并去重）
python scripts/real_target_audit.py https://extra.example.com \
    --targets-file .audit/targets.txt --passive
```

靶场验证（不碰真实资产，证明「不误报已知的坑」）走另一个脚本：

```bash
python scripts/false_positive_audit.py
```

---

## 六、边界

- **只扫你已获书面授权的资产。** 脚本本身不做任何授权校验，也没有速率限制，
  对未授权目标使用属于你自己负责的范围。
- 校验阶段是单个 GET，被动扫描是有限次数的 GET，都不会造成写入或破坏；
  全量模式的注入探测会往参数里塞 payload，不要在没批准的生产环境上开。
- 报告里的 finding 仍然需要人工复核。「零误报」是回归结论，不是对未知站点的承诺。
