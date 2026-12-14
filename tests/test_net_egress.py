"""扫描出网策略测试：默认直连、显式代理优先。

判据不只看环境变量字符串，而是看 httpx 真的还会不会挂代理——
``Client._mounts`` 里有代理挂载点就等于「请求会被代理接管」。本机实测过：
走系统代理（Clash 7897）时每个检测器都卡 15 秒超时、整包 45 秒报「扫描超时」；
``NO_PROXY=*`` 直连 29 秒出 6 条 finding。这个测试守的就是这条线。
"""

from __future__ import annotations

import os

import httpx
import pytest

from app.core.net import (
    BYPASS_ENV_KEYS,
    MODE_DIRECT,
    MODE_EXPLICIT,
    PROXY_ENV_KEYS,
    describe_egress,
    egress_hint,
    install_direct_egress,
    scan_proxy,
)


@pytest.fixture(autouse=True)
def _restore_proxy_env():
    """install_direct_egress 直接改 os.environ，这里负责还原，避免污染其它用例。"""
    keys = (*PROXY_ENV_KEYS, *BYPASS_ENV_KEYS, "VS_SCAN_PROXY")
    snapshot = {key: os.environ.get(key) for key in keys}
    try:
        yield
    finally:
        for key, value in snapshot.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value


def _mounted_proxies() -> list[str]:
    """代理挂载点。空列表 = 不挂代理；非空 = 请求会被代理接管。

    httpx 把代理实现成「按 scheme 挂载的 transport」，所以挂载点的 pattern 只是
    `https://` / `http://` 这类粗粒度前缀，不带端口——能判断「挂没挂」，判断不了
    「挂到哪」。端口请直接断言环境变量。
    """
    client = httpx.Client()  # trust_env 默认 True，和扫描客户端同样读环境
    try:
        return [str(mount.pattern) for mount in client._mounts]
    finally:
        client.close()


def test_direct_egress_detaches_ambient_proxy(monkeypatch):
    """注册表/环境里配了代理，默认也必须直连。"""
    monkeypatch.delenv("VS_SCAN_PROXY", raising=False)
    monkeypatch.setenv("HTTP_PROXY", "http://127.0.0.1:7897")
    monkeypatch.setenv("HTTPS_PROXY", "http://127.0.0.1:7897")
    monkeypatch.delenv("NO_PROXY", raising=False)
    monkeypatch.delenv("no_proxy", raising=False)

    assert scan_proxy() is None
    assert install_direct_egress() == MODE_DIRECT
    assert os.environ["NO_PROXY"] == "*"
    assert os.environ["no_proxy"] == "*"
    # 环境里 HTTP(S)_PROXY 还在，但 httpx 不该再挂任何代理
    assert _mounted_proxies() == []


def test_explicit_scan_proxy_is_honoured(monkeypatch):
    """要代理就显式配 VS_SCAN_PROXY，大小写都生效且清掉绕过规则。"""
    monkeypatch.setenv("VS_SCAN_PROXY", "http://127.0.0.1:8888")
    monkeypatch.setenv("NO_PROXY", "*")
    monkeypatch.setenv("no_proxy", "*")

    assert scan_proxy() == "http://127.0.0.1:8888"
    assert install_direct_egress() == MODE_EXPLICIT
    for key in PROXY_ENV_KEYS:
        assert os.environ[key] == "http://127.0.0.1:8888"
    for key in BYPASS_ENV_KEYS:
        assert key not in os.environ
    # 显式代理时必须真的挂上代理，否则「配了没用」比不配更难查
    assert _mounted_proxies()


def test_install_is_idempotent(monkeypatch):
    monkeypatch.delenv("VS_SCAN_PROXY", raising=False)
    monkeypatch.delenv("NO_PROXY", raising=False)

    assert install_direct_egress() == MODE_DIRECT
    assert install_direct_egress() == MODE_DIRECT
    assert os.environ["NO_PROXY"] == "*"


def test_describe_egress_mentions_switch(monkeypatch):
    monkeypatch.delenv("VS_SCAN_PROXY", raising=False)
    assert "VS_SCAN_PROXY" in describe_egress()

    monkeypatch.setenv("VS_SCAN_PROXY", "http://127.0.0.1:8888")
    assert "8888" in describe_egress()


def test_egress_hint_only_in_direct_mode(monkeypatch):
    """超时提示里带 VS_SCAN_PROXY 出口，但显式配了代理后不该再反复念叨。"""
    monkeypatch.delenv("VS_SCAN_PROXY", raising=False)
    assert "VS_SCAN_PROXY" in egress_hint()

    monkeypatch.setenv("VS_SCAN_PROXY", "http://127.0.0.1:8888")
    assert egress_hint() == ""


def test_main_module_applies_policy_at_import():
    """main 一导入就该落实策略，别等到第一个客户端建出来才生效。"""
    import main  # noqa: F401  - 导入即执行启动期配置

    assert os.environ.get("NO_PROXY") == "*" or os.environ.get("VS_SCAN_PROXY")
