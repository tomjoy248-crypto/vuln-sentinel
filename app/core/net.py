"""扫描出网策略：默认直连目标，不继承系统/环境代理。

httpx 的 ``trust_env`` 默认是 True，会通过 ``urllib.request.getproxies()`` 读
Windows WinINET 注册表里的代理（本机就是 Clash 的 ``127.0.0.1:7897``）和
``HTTP(S)_PROXY`` 环境变量。对安全扫描器来说这是错的：

1. **结果失真**：代理会改写、缓存、注入响应，目标看到的源 IP 也不是用户自己，
   依赖响应内容的检测项（头安全、CSP、WAF 识别）会被代理塑形。
2. **静默黑洞**：本机代理软件的进程规则经常放行某个 exe、丢掉另一个。实测同一份
   扫描逻辑，走代理时每个检测器都卡到 15 秒超时、整包 45 秒报「扫描超时」，
   而 ``no_proxy`` 直连 29 秒就出 6 条 finding——用户只会看到「目标网站不可访问」。
3. **合规**：扫描是要打到目标上的真实流量，改道代理等于换了出口，说不清是谁在打。

所以启动时把代理继承关掉（设 ``NO_PROXY=*``，httpx/urllib 都会认）。确实需要
代理的环境（企业出口、跨境访问）用 ``VS_SCAN_PROXY`` 显式指定，不做隐式继承。
"""

from __future__ import annotations

import os

PROXY_ENV_KEYS = (
    "HTTP_PROXY",
    "HTTPS_PROXY",
    "ALL_PROXY",
    "http_proxy",
    "https_proxy",
    "all_proxy",
)
BYPASS_ENV_KEYS = ("NO_PROXY", "no_proxy")

MODE_DIRECT = "direct"
MODE_EXPLICIT = "explicit"


def scan_proxy() -> str | None:
    """扫描专用代理（``VS_SCAN_PROXY``），未配置时为 None。"""
    value = (os.environ.get("VS_SCAN_PROXY") or "").strip()
    return value or None


def install_direct_egress() -> str:
    """落实出网策略，返回生效模式（``direct`` / ``explicit``）。

    幂等，可在启动时任一处调用；返回值用于启动日志，便于用户和排障时一眼看出
    这次进程到底走不走代理。
    """
    proxy = scan_proxy()
    if proxy:
        for key in PROXY_ENV_KEYS:
            os.environ[key] = proxy
        for key in BYPASS_ENV_KEYS:
            os.environ.pop(key, None)
        return MODE_EXPLICIT

    # ``*`` 是 urllib 约定的「全部绕过代理」写法，httpx 解析 proxy_map 时沿用它
    for key in BYPASS_ENV_KEYS:
        os.environ[key] = "*"
    return MODE_DIRECT


def describe_egress() -> str:
    """给日志/状态页用的一句话描述。"""
    proxy = scan_proxy()
    if proxy:
        return f"扫描走显式代理 {proxy}"
    return "扫描直连目标（已忽略系统/环境代理，如需代理请设置 VS_SCAN_PROXY）"


def egress_hint() -> str:
    """直连模式下的排障提示，拼在「扫描超时」这类错误后面。

    直连模式下最常见的新增失败原因就是「这台机器本来只能靠代理出网」（公司出口、
    跨境专线）。这句提示让用户不用翻文档就知道该怎么改。
    """
    if scan_proxy():
        return ""
    return "；若本机必须经代理才能出网，请设置环境变量 VS_SCAN_PROXY 指向该代理"
