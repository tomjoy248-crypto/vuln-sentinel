# `--check-targets` 完整用法

`scripts/real_target_audit.py` 跑的是产品自己的检测链路（插件注册表 + 页面发现 +
`main.py` 的遗留探测函数），不是另写一套轻量脚本。所以它的结论能代表产品真实表现，
适合拿来做「换版本后有没有变差」的回归。

批量跑几十个资产时，出问题的地方通常不是扫描逻辑，而是**清单本身**：域名写重了、
只写域名没写协议、资产早就下线、http 能通但 https 挂了、证书过期。这些东西进了扫描器
就变成一堆「连接失败」，和真 finding 混在一起，扫完根本没法 triage。

`--check-targets` 就是干这个的：**先把清单摸一遍，再决定扫什么。**

---

## 一、它到底做什么

**做什么**：对清单里每个目标发一次普通 `GET`，记录状态码、耗时、落地方向，然后告诉
你哪些能用、哪些不能用、为什么不能用。

**不做什么**：

- 不加载任何检测器（`DetectorRegistry` 一次都不碰，有测试锁着）
- 不发任何注入 payload（没有 `'` `"` `<script>` 这些东西）
- 不写文件、不做页面发现、不跑爬虫
- 不校验授权——**清单里放什么就扫什么，授权由你保证**

所以它可以放心对生产资产跑，不会留攻击痕迹，也不会把 WAF 告警级别顶上去。

---

## 二、参数

### 校验专属

| 参数 | 默认 | 说明 |
| --- | --- | --- |
| `--check-targets` | 关闭 | 开关。打开后只校验，不扫描 |
| `--check-timeout` | `10.0` | 单目标超时秒数。内网资产或国际线路可以调到 20-30 |
| `--write-reachable <路径>` | 无 | 把**通过**的目标另存成清单文件 |
| `--write-unreachable <路径>` | 无 | 把**未通过**的目标另存，行尾带失败原因 |

后两个必须配合 `--check-targets` 使用，单独给会直接报错退出：

```text
real_target_audit.py: error: --write-reachable / --write-unreachable 只配合 --check-targets 使用
```

### 清单与扫描相关（校验模式下部分无效）

| 参数 | 校验模式下 | 说明 |
| --- | --- | --- |
| `--targets-file <路径>` | 有效 | 清单文件，一行一个 |
| 位置参数 `<url...>` | 有效 | 临时目标，与清单合并去重 |
| `--passive` | 无效 | 校验本来就不发 payload |
| `--max-endpoints` | 无效 | 不做页面发现 |
| `--out` / `--report-md` | 无效 | 校验不产出扫描结果 |
| `--verbose` | 无效 | 校验输出固定格式 |

---

## 三、实际发了什么请求

每个目标一次，串行（不并发，避免把对方监控打成告警）：

| 项 | 值 |
| --- | --- |
| 方法 | `GET` |
| 路径 | `/`（就是你写的那个 URL，不拼接、不探测） |
| UA | Chrome 131 桌面版 |
| 超时 | `--check-timeout`，默认 10 秒 |
| 跳转 | 跟随，`http → https` 这类会跟到落地页 |
| 证书 | **不校验**（`verify=False`）——自签、过期、域名不匹配都能连上，能拿到状态码 |
| 代理 | 走系统代理（`HTTP_PROXY` / `HTTPS_PROXY` 环境变量） |

所以：状态码反映的是**落地页**的状态，不是原始 URL 的。`301 → 200` 会显示成 `OK 200`，
箭头后面才是真实去向。

---

## 四、五种调用形态

### 1. 只看结果，不改任何文件（最常用）

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets
```

### 2. 校验并把可达清单落盘（推荐，省掉手改清单）

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
    --write-reachable .audit/reachable.txt \
    --write-unreachable .audit/broken.txt
```

跑完直接拿 `.audit/reachable.txt` 去扫，不用回头改原始清单：

```bash
python scripts/real_target_audit.py --targets-file .audit/reachable.txt --passive \
    --out .audit/batch.json --report-md .audit/batch.md
```

### 3. 不写清单文件，临时给几个目标

```bash
python scripts/real_target_audit.py https://a.example.com https://b.example.com --check-targets
```

### 4. 清单 + 临时目标混用（自动合并去重）

```bash
python scripts/real_target_audit.py https://extra.example.com \
    --targets-file .audit/targets.txt --check-targets
```

`https://extra.example.com` 如果清单里也有，只会请求一次。

### 5. 慢线路 / 内网资产，放宽超时

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
    --check-timeout 30
```

---

## 五、清单文件格式

复制模板，把授权资产填进去：

```bash
cp docs/targets.example.txt .audit/targets.txt
```

```text
# .audit/targets.txt
# 已确认授权的资产清单

https://www.example.com
https://admin.example.com
http://legacy.example.com
example.com
```

规则：

| 情况 | 处理 |
| --- | --- |
| `#` 开头 | 注释，整行忽略 |
| 空行 / 只有空格 | 忽略 |
| 没写 `http://` `https://` | 按 `https://` 补全 |
| 完全相同的两条 | 去重，只请求一次 |
| 带端口 `https://a.com:8443` | 原样保留 |
| 带路径 `https://a.com/admin` | 原样保留，校验的就是这个路径 |

`.audit/` 在 `.gitignore` 里——清单里有你的资产信息，不该进版本库。

---

## 六、输出怎么读

### 正常形态

```text
校验 2 个目标（只发 GET，不跑检测器）

状态      码   耗时    目标
------------------------------------------------------------------------------
OK        200  0.39s   https://gsm.ztgame.com
OK        200  0.24s   https://gop.ztgame.com
------------------------------------------------------------------------------
可访问 2 / 2
```

四列分别是 判定 / 落地状态码 / 耗时 / 目标。发生跳转时行尾带去向：

```text
OK        200  0.28s   http://example.com  → https://example.com/
```

### 有问题的目标

跑到最后会汇总一屏：

```text
------------------------------------------------------------------------------
可访问 2 / 4

需要人工确认的目标：
  - http://httpbin.org/status/404（HTTP 404）
  - https://nonexistent-abc-9f2a.invalid（连接失败）
```

### 五种状态与下一步动作

| 状态 | 含义 | 下一步 |
| --- | --- | --- |
| `OK` | 落地 2xx/3xx | 直接扫 |
| `非2xx` | 落地 4xx/5xx | `404/410` 大概率下线，剔掉；`401/403` 通常是被 WAF 拦，**照常扫** |
| `DNS失败` | 域名解析不到 | 拼错 / 资产下线 / 内部域名。剔掉或找人确认 |
| `连接失败` | 解析到了但 TCP 连不上 | 端口关了、IP 不可达、被墙。先分清是资产下线还是你本机网络问题 |
| `超时` | `--check-timeout` 内无响应 | 重跑一次；持续超时多半是防火墙丢包，调大超时再试 |
| `异常` | 其他异常，会打出类型名 | 按类型查，`SSLError` 多半是证书链问题 |

各状态的后续动作，落到命令上是这样：

```bash
# 剔掉的资产留个底，别直接删——有些是本次网络问题，下次可能就通了
mv .audit/broken.txt .audit/broken-$(date +%Y%m%d).txt

# 401/403 的资产想确认是「WAF 拦」还是「真下线」，单独看一眼落地页
curl -sI -m 10 https://admin.example.com | head -5
```

---

## 七、落盘文件长什么样

`--write-reachable .audit/reachable.txt`：

```text
# 校验通过的资产清单（2026-12-07 22:48:43 生成）
# 来源目标数 4，可访问 2
# 可直接作为 --targets-file 使用

https://gsm.ztgame.com
https://gop.ztgame.com
```

格式与输入清单完全一致，`#` 注释会被 `load_targets` 忽略，所以能原样喂回去
（有测试锁这个往返）。

`--write-unreachable .audit/broken.txt`：

```text
# 校验未通过的资产清单（2026-12-07 22:48:43 生成）
# 每行末尾是失败原因；人工确认后去掉行首的 # 即可恢复扫描

# http://httpbin.org/status/404  # HTTP 404
# https://nonexistent-abc-9f2a.invalid  # 连接失败
```

**注意未通过清单是整行注释掉的**：万一你误把它当清单传进去，一条都不会扫。
确认某个资产其实没问题，去掉行首的 `#` 就行。

---

## 八、退出码与脚本化

| 退出码 | 含义 |
| --- | --- |
| `0` | 至少一个目标可达 |
| `1` | 全部不可达 |
| `2` | 清单为空（没有可扫的目标） |

### bash：全站挂掉就中断

```bash
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
  || { echo "全部资产不可达，先查本机网络或代理"; exit 1; }
```

### bash：先校验，再扫通过的

```bash
set -e
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
    --write-reachable .audit/reachable.txt
python scripts/real_target_audit.py --targets-file .audit/reachable.txt --passive \
    --out .audit/batch.json --report-md .audit/batch.md
```

加 `set -e` 后，校验返回 1（全不可达）会直接中断，不会带着空清单往下跑。

### PowerShell（Windows）

```powershell
& python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets
if ($LASTEXITCODE -ne 0) { Write-Host "清单不可达"; exit 1 }
```

Windows 下 `python` 若不是全局命令，用绝对路径：

```powershell
& "C:\Users\lenovo\.workbuddy\binaries\python\versions\3.13.12\python.exe" `
    scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets
```

### GitHub Actions / 定时任务

```yaml
- name: 校验资产清单
  run: |
    python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
      --write-reachable .audit/reachable.txt
  continue-on-error: false
```

清单里有敏感资产时，把清单放 `secrets` 或 runner 本地文件，别提交进仓库。

---

## 九、完整闭环：从清单到报告

一次完整的批量回归有 5 步，`--check-targets` 是第 2 步：

```bash
# 1. 准备清单（首次）
cp docs/targets.example.txt .audit/targets.txt
# 编辑填入授权资产……

# 2. 校验清单，可达的单独落盘（不发 payload）
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
    --write-reachable .audit/reachable.txt \
    --write-unreachable .audit/broken.txt

# 3. 被动扫描（只跑插件检测器）
python scripts/real_target_audit.py --targets-file .audit/reachable.txt --passive \
    --out .audit/batch.json --report-md .audit/batch.md

# 4. 看报告，按检测器分组 triage
#    .audit/batch.md 的「按检测器汇总」表先看哪类结论最多

# 5. 想细看某一条的证据
python scripts/real_target_audit.py https://某条目标 --passive --verbose
```

第 3 步去掉 `--passive` 就会额外跑页面发现和 SQLi / XSS / SSRF / 开放重定向 /
目录穿越 / SSTI 等主动探测——**只有拿到允许主动测试的授权才去掉**。

---

## 十、常见坑

**清单里留了占位域名。** `example.com` `test.com` 这类能解析、能返回通用页面，校验显示
`OK`，但扫出来一堆无意义 finding。第一次校验完就把占位清掉。

**本机 DNS 被代理接管。** 挂 Clash / V2Ray 时，`socket.gethostbyname()` 对任意域名都可能
返回 `198.18.x.x`（fake-ip 段）。表现是「明明不存在的域名也报连接失败，不报 DNS 失败」。
要确认域名到底存不存在，用 DoH 复核：

```bash
curl -s "https://dns.alidns.com/resolve?name=example.com&type=A"
```

**`403` 不是资产下线。** 360、腾讯云这类带 WAF 的站点，裸请求经常被拦成 403 或空 200。
真实例子里 `gop.ztgame.com` 对 `/jenkins` `/grafana` `/manager/html` `/server-status`
`/h2-console` 一律回 200（WAF 兜底页），但 `sensitive_endpoint` 检测器给 0 条 finding
——`probe_guard` 的 catch-all 指纹把它兜住了。

判断标准：**状态码 ≠ 资产可用性**。403 / 空 200 照常纳入扫描；只有 DNS 挂、TCP 连不上
才是真的不能用。

**一次给太多。** 单个目标全量模式约 8-16 秒，100 个资产 20 分钟起步，中途网络抖一下前功
尽弃。建议 20-30 个一批，或者先 `--passive` 粗筛。校验阶段很快（每个目标一个 GET），
可以先整批校验再分批扫。

**重复跑结果不一致。** 真实站点有灰度、有 CDN 节点差异。差一两条 header 类结论属正常；
注入类 finding 时有时无更像误报，值得单独复核。

**证书过期不影响校验。** 校验关了证书验证，所以过期证书的站会显示 `OK`。要确认证书
状态得单独看：

```bash
curl -vI https://example.com 2>&1 | grep -i "expire date"
```

---

## 十一、命令速查

```bash
# 校验清单（不落盘）
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets

# 校验 + 可达/未通过分别落盘
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
    --write-reachable .audit/reachable.txt --write-unreachable .audit/broken.txt

# 慢线路放宽超时
python scripts/real_target_audit.py --targets-file .audit/targets.txt --check-targets \
    --check-timeout 30

# 临时校验几个目标
python scripts/real_target_audit.py https://a.example.com https://b.example.com --check-targets

# 被动扫描 + markdown 报告
python scripts/real_target_audit.py --targets-file .audit/reachable.txt --passive \
    --out .audit/batch.json --report-md .audit/batch.md

# 单目标，看每条 finding 的证据摘要
python scripts/real_target_audit.py https://example.com --passive --verbose

# 全量模式，页面发现最多 6 页
python scripts/real_target_audit.py https://example.com --max-endpoints 6 \
    --out .audit/one.json --report-md .audit/one.md
```

靶场验证（不碰真实资产，证明「不误报已知的坑」）走另一个脚本：

```bash
python scripts/false_positive_audit.py
```

---

## 十二、边界

- **只扫你已获书面授权的资产。** 脚本不做任何授权校验，也没有速率限制，对未授权目标
  使用属于你自己负责的范围。
- 校验是单次 GET，被动扫描是有限次 GET，都不会造成写入或破坏；全量模式的注入探测会
  往参数里塞 payload，不要在没批准的生产环境上开。
- 「零误报」是回归结论，不是对未知站点的承诺。报告里的每一条仍需人工复核。

---

## 附录：`--help` 原始输出

```text
usage: real_target_audit.py [-h] [--targets-file TARGETS_FILE] [--passive]
                            [--check-targets] [--check-timeout CHECK_TIMEOUT]
                            [--write-reachable WRITE_REACHABLE]
                            [--write-unreachable WRITE_UNREACHABLE]
                            [--max-endpoints MAX_ENDPOINTS] [--out OUT]
                            [--report-md REPORT_MD] [--verbose]
                            [urls ...]

真实授权目标准确率回归

positional arguments:
  urls                  目标 URL（必须是你已获授权的资产）

options:
  -h, --help            show this help message and exit
  --targets-file TARGETS_FILE
                        资产清单文件，一行一个 URL，# 开头为注释；与位置参数合并去重
  --passive             只跑插件检测器，不发主动 payload
  --check-targets       只校验清单（去重/补协议/存活探测），一条 payload 都不发
  --check-timeout CHECK_TIMEOUT
                        --check-targets 的单目标超时秒数，默认 10
  --write-reachable WRITE_REACHABLE
                        --check-targets 把可达目标另存为清单文件（格式同 --targets-file）
  --write-unreachable WRITE_UNREACHABLE
                        --check-targets 把未通过的目标另存，行尾带失败原因
  --max-endpoints MAX_ENDPOINTS
                        页面发现的最大页数
  --out OUT             结果 JSON 落盘路径
  --report-md REPORT_MD
                        输出 markdown 逐条 triage 报告（推荐配合 --out 一起用）
  --verbose, -v         打印每条 finding 的证据摘要
```
