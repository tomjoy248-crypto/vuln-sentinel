"""检测器注册表必须幂等（v12.3.1）。

背景：`DetectorRegistry.register` 原来是无条件 `append`。注册入口有三处
（应用启动、`run_plugin_scan`、离线回归脚本），只要有一处没做守卫，
检测器就会被追加多份——扫描的请求数、耗时、finding 数一起翻倍，而且
从结果上看只是「慢了一点、报得多了一点」，很难被发现。

真实踩到：`scripts/real_target_audit.py` 在逐目标的函数里调注册，
两个目标扫下来检测器变成两批，同一个 URL 被请求两次。
"""

from __future__ import annotations

import asyncio

from app.plugins import BaseVulnDetector, DetectorRegistry, Finding, ScanContext


class _StubDetector(BaseVulnDetector):
    """最小可用检测器，只用来占一个名字。"""

    name = "stub_for_dedupe_test"
    version = "1.0.0"
    description = "test only"

    async def detect(self, context: ScanContext) -> list[Finding]:
        return []


def test_register_is_idempotent_for_same_name():
    registered = [d for d in DetectorRegistry.list() if d.name == _StubDetector.name]
    assert not registered, "测试开始前不应存在同名检测器"

    for _ in range(3):
        DetectorRegistry.register(_StubDetector())

    same_name = [d for d in DetectorRegistry.list() if d.name == _StubDetector.name]
    assert len(same_name) == 1, f"同名检测器被注册了 {len(same_name)} 份"

    DetectorRegistry.unregister(_StubDetector.name)


def test_repeated_bulk_registration_keeps_count_stable():
    from app.plugins.builtin import register_builtin_detectors

    register_builtin_detectors()
    first = len(DetectorRegistry.list())
    register_builtin_detectors()
    register_builtin_detectors()
    assert len(DetectorRegistry.list()) == first


def test_replacing_keeps_position():
    """替换要占住原来的位置，不能把顺序打乱——顺序影响报告的呈现先后。"""

    class _A(_StubDetector):
        name = "stub_order_a"

    class _B(_StubDetector):
        name = "stub_order_b"

    DetectorRegistry.register(_A())
    DetectorRegistry.register(_B())
    before = [d.name for d in DetectorRegistry.list()]
    idx_a = before.index("stub_order_a")

    DetectorRegistry.register(_A())  # 同位置替换

    after = [d.name for d in DetectorRegistry.list()]
    assert after.index("stub_order_a") == idx_a
    assert len(after) == len(before)

    DetectorRegistry.unregister("stub_order_a")
    DetectorRegistry.unregister("stub_order_b")


def test_run_all_still_works_after_dedupe():
    DetectorRegistry.register(_StubDetector())
    # html 给非空串：run_all 开跑前会调 ensure_page_html，为空时会真的去请求
    # context.url。测试不该依赖外网，也不该为了一条断言等 10 秒超时。
    context = ScanContext(
        url="https://example.com/",
        headers={},
        body="",
        html="<html><body>stub</body></html>",
        depth="standard",
    )
    results = asyncio.run(DetectorRegistry.run_all(context))
    assert _StubDetector.name in results
    assert results[_StubDetector.name] == []
    DetectorRegistry.unregister(_StubDetector.name)
