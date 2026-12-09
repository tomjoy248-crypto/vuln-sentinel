"""全局限流阈值的本地放宽规则。

桌面端一屏首页就有五六个接口，配置里的 30 次/分不够用；页面上表现为
统计数字变「--」、趋势图空白，看不出是限流。这里锁死两条边界：
本机非生产才放宽，对外部署或生产模式必须原样保留配置值。
"""

import main
from app.core.rate_limiter import (
    LOCAL_ONLY_RPM_FLOOR,
    LOCAL_ONLY_BURST_FLOOR,
    effective_global_limits,
    is_local_only_deployment,
)


def test_loopback_detection():
    assert is_local_only_deployment("127.0.0.1") is True
    assert is_local_only_deployment("localhost") is True
    assert is_local_only_deployment("::1") is True
    assert is_local_only_deployment("0.0.0.0") is False
    assert is_local_only_deployment("10.0.0.8") is False
    assert is_local_only_deployment("") is False
    assert is_local_only_deployment(None) is False


def test_local_desktop_gets_relaxed_limits():
    rpm, burst = effective_global_limits(30, 10, "127.0.0.1", False)
    assert rpm == LOCAL_ONLY_RPM_FLOOR
    assert burst == LOCAL_ONLY_BURST_FLOOR


def test_production_keeps_configured_limits_even_on_loopback():
    rpm, burst = effective_global_limits(30, 10, "127.0.0.1", True)
    assert (rpm, burst) == (30, 10)


def test_public_host_keeps_configured_limits():
    rpm, burst = effective_global_limits(30, 10, "0.0.0.0", False)
    assert (rpm, burst) == (30, 10)


def test_higher_configured_value_is_never_lowered():
    rpm, burst = effective_global_limits(2000, 300, "127.0.0.1", False)
    assert (rpm, burst) == (2000, 300)


def test_main_wires_the_effective_limits_into_the_limiter():
    assert main._effective_global_rpm > 0
    assert main._effective_global_burst > 0
    assert main.rate_limiter_module.rate_limiter is not None
    # 本机非生产时，用的必须是放宽后的值，而不是配置里的原始值
    if main._LOCAL_ONLY_DEPLOYMENT and not main._IS_PRODUCTION:
        assert main._effective_global_rpm >= LOCAL_ONLY_RPM_FLOOR
