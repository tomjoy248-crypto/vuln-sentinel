# OAST 带外检测：部署与验证

SSRF、盲 XXE、盲命令注入有一个共同难点——**响应里没有任何证据**。传统判据只能靠
「云元数据特征」「报错回显」「响应变慢」去猜，猜不准就不报，这是准确率的天花板。

OAST 换了个方向：给每次探测一个只属于它的回连域名，目标只要真的去访问了，DNS 或
HTTP 记录一出现，就是无法辩驳的证据，结论直接带 `confidence=high`。

代价是需要一个**外部回连通道**。下面说清楚三条路怎么选、怎么部署、怎么验证。

---

## 一、三条路径怎么选

| 路径 | 需要什么 | 适用 | 默认 |
| --- | --- | --- | --- |
| `null` | 无 | 先体验、离线环境、禁止外联的场景 | ✅ 默认 |
| `interactsh` | 一个可达的 interactsh 实例（可用公开的） | 想快速开启、不想自己维护 DNS | |
| `httpjson` | 自有域名 + 泛解析 + 一台公网服务器 | 长期用、要可控、要留证据 | |

**不配置时扫描行为与引入该能力前逐字节一致**：不会变慢，也不会少报——原有判据照常生效。

---

## 二、路径 A：公开 interactsh 实例

最省事，缺点是依赖第三方实例可用性，且记录会经过别人服务器。

```bash
export VS_OAST_PROVIDER=interactsh
export VS_OAST_SERVER=oast.pro      # 换实例改这里
export VS_OAST_WAIT=12              # 等回连的秒数，默认 12
```

可用的公开实例：`oast.pro`、`oast.fun`、`oast.site`、`oast.online`、`oast.me`。
国内网络环境对这类域名常有拦截（DNSLog 平台常被安全设备拉黑），**先验证再上生产**。

验证：

```bash
python scripts/oast_public_check.py --servers oast.pro,oast.fun --wait 20
```

它会依次做：注册 → 拿回连域名 → 自己发一次回连 → 轮询 → 按 token 归位。

输出成功的样子：

```text
=== 实例 oast.pro ===
  注册成功，回连域名 3f1a....oast.pro
  DoH 解析: 1.2.3.4
  发起回连 http://1.2.3.4/ -> HTTP 200
  ✅ 收到回连 protocol=http remote=...
```

如果注册就 403/400，或者注册通了但收不到回连，换实例或走路径 B。

**注意**：脚本用 DoH 拿真实 IP 再手写 `Host` 头直连，是为了绕开本机被代理劫持的
系统解析器。真实扫描时不需要这一步——回连是**目标服务器**发起的，跟你本机 DNS 无关。

---

## 三、路径 B：自建（推荐长期用）

### 1. 域名与 DNS

用一个你控制的子域名做回连根域，比如 `oast.example.com`：

- 加一条 **泛解析** `*.oast.example.com A <服务器IP>`
- 再加一条 `oast.example.com A <服务器IP>`（查询接口本身要能访问）

泛解析是关键：每次探测的子域名是随机 token，不可能逐条建记录。

### 2. 服务器与端口

| 用途 | 端口 | 协议 | 说明 |
| --- | --- | --- | --- |
| DNS 回连记录 | `53` | UDP | 必须。要 `sudo`，或先给 Python 二进制 `setcap` |
| HTTP 回连记录 | `8080` | TCP | 默认端口；目标访问的是 80，需反代或改端口 |
| 记录查询接口 | `8080` | TCP | `GET /records?domain=...` |

`oast_server.py` 一个进程同时收这两路。目标发起回连时会访问 `http://<token>.<根域>/`，
也就是 **80 端口**，而服务默认监听 8080，所以三选一：反代 80 → 8080、直接
`--http-port 80`、或者干脆只用 DNS 回连（`--no-dns` 别加即可）。

### 3. 启动

```bash
# 先自检：只打印配置，不监听端口
python scripts/oast_server.py --domain oast.example.com --check

# 正式起（80 端口需要 root）
sudo python scripts/oast_server.py --domain oast.example.com --ip <服务器公网IP> --http-port 80
```

`--ip` 是 DNS 应答里返回的 A 记录地址，不填就取本机出口 IP。**多网卡或走 NAT 的机器
一定要显式给公网 IP**，否则应答的是内网地址，目标回连不进来。

它按 `Host` 头归属记录（反向代理、端口映射场景下真正标识探测的是 Host，不是落地 IP）。

### 4. 产品侧配置

```bash
export VS_OAST_PROVIDER=httpjson
export VS_OAST_DOMAIN=oast.example.com
export VS_OAST_API=https://oast.example.com     # 或 http://<IP>:8080
export VS_OAST_WAIT=12
```

缺 `VS_OAST_API` / `VS_OAST_DOMAIN` 任何一项，会打日志降级为不启用，不会让扫描失败。

### 5. 验证

```bash
# 服务在不在、记录接口通不通
curl "https://oast.example.com/records?domain=test.oast.example.com"

# 从外部机器造一次回连（模拟目标行为），注意是 80 端口
curl "http://abc123.oast.example.com/probe"

# 再查一次，应该能看到这条记录
curl "https://oast.example.com/records?domain=abc123.oast.example.com"
```

---

## 四、不需要任何外部环境的自检

改动了 OAST 相关代码之后，先跑这个——它在本地起靶场 + 本地记录端点，
不需要真实域名和 DNS，验证「注入 → 回连 → 归位 → finding」全链路：

```bash
python scripts/oast_e2e_check.py
```

```text
========================================================
  SSRF       ✓ 通过
  盲 XXE      ✓ 通过
  盲命令注入      ✓ 通过
========================================================
✓ 端到端通过：注入 → 回连 → 归位 → finding 全部打通
```

三类各跑一遍，每类都会核验 4 件事：真实发起了回连、OAST 记录到了、记录归到了
正确的 probe token、产品侧产出的 finding 带 `confidence=high`。

这个脚本进 nightly（`.github/workflows/nightly.yml`，UTC 18:00），改坏了第二天就能发现。

---

## 五、开了之后怎么确认真的生效

**看 finding 的置信度**。开启 OAST 后，命中带外证据的结论会出现：

```text
high  ssrf  conf=high  回连 1 次 host=3f1a9c...oast.example.com
```

`conf=high` 且证据里带「回连 N 次」的，是 OAST 确证的；没有回连记录时退回原有判据，
置信度不会标 high。

**看耗时**。等待只做一次：注入阶段只登记 probe 不发呆，收网统一放在
`run_plugin_scan` 的 1.9 阶段。所以开启 OAST 后单站扫描只多出约 `VS_OAST_WAIT` 秒，
不是「20 个入口 × 3 个检测器 × 12 秒」。

---

## 六、已知边界

- **公开实例被拦是常态**。国内网络对 DNSLog 类域名普遍有拦截，`oast.pro` 等在部分
  环境直接 403。生产上更稳的是路径 B。
- **自建必须真的有公网 DNS 控制权**。只有域名没有泛解析，或者 53/udp 被云厂商安全组
  挡着，都收不到 DNS 回连（HTTP 回连仍可能通）。
- **回连域名会出现在目标日志里**。这是带外检测的固有特征，授权测试时提前跟对方说一声。
- **本机 DNS 劫持不影响真实扫描**。你本机解析被代理接管，只会影响你用浏览器/脚本手动
  访问回连域名；真实场景里是目标服务器去解析，不受你本机影响。
- **`--check` 里应答 IP 是 `198.18.x.x` 就是没配对**。挂 Clash 这类工具时「取本机出口 IP」
  拿到的是代理的 fake-ip 段，DNS 应答出去的地址目标根本连不上。看到这个必须显式
  `--ip <公网IP>`。
- **未配置时不要指望有带外结论**。默认是 `null`，此时扫描不会注入任何回连域名。

---

## 七、当前验证到哪一步

| 环节 | 状态 |
| --- | --- |
| 本地全链路（注入 → 回连 → 归位 → finding） | ✅ 通过，三类漏洞各一遍，进 nightly |
| 公开实例注册与回连 | ⚠️ 本机未验证——`oast.pro` 被本机安全策略拦截，`oast.fun` 注册返 400 |
| 自建 httpjson + 真实泛解析 | ⚠️ 未部署过，需要域名 DNS 控制权 + 公网 53/udp |

也就是说：**代码路径是验过的，外部通道还没在真实公网环境里验过**。上生产前先按第二节
或第三节各跑一遍验证命令。
