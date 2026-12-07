"""批量资产清单的前置校验（v12.3.2）。

背景：真实目标回归要拿几十个授权资产一起跑，而清单本身经常是脏的——
只写域名不写协议、同一资产写两遍、资产已下线、https 证书过期。
这些东西进了扫描器就变成一堆「连接失败」，混在 finding 里分不清是真问题
还是清单问题。所以先有一个不发 payload 的校验档位，把不可达的剔出去。

这里锁三件事：
1. 清单解析（注释、空行、补协议、去重）不改行为；
2. 校验档位对可达/不可达如实分级，且**不发任何检测请求**；
3. CLI 上 ``--check-targets`` 必须真的能被解析到。
"""

from __future__ import annotations

import asyncio
import importlib.util
from pathlib import Path

import httpx
import pytest

ROOT = Path(__file__).resolve().parents[1]


def _load_audit_module():
    path = ROOT / "scripts" / "real_target_audit.py"
    spec = importlib.util.spec_from_file_location("real_target_audit_under_test", path)
    assert spec and spec.loader, f"无法加载 {path}"
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


audit = _load_audit_module()


# --------------------------------------------------------------------------- #
# 清单解析
# --------------------------------------------------------------------------- #


def test_load_targets_handles_comments_blanks_and_missing_scheme(tmp_path):
    listing = tmp_path / "targets.txt"
    listing.write_text(
        "\n".join(
            [
                "# 已授权资产",
                "",
                "https://a.example.com",
                "b.example.com",  # 没写协议，按 https 补
                "http://c.example.com",
                "https://a.example.com",  # 重复项
                "   ",
                "# 尾注",
            ]
        ),
        encoding="utf-8",
    )
    got = audit.load_targets([], str(listing))
    assert got == [
        "https://a.example.com",
        "https://b.example.com",
        "http://c.example.com",
    ]


def test_load_targets_merges_cli_and_file(tmp_path):
    listing = tmp_path / "targets.txt"
    listing.write_text("https://b.example.com\n", encoding="utf-8")
    got = audit.load_targets(["a.example.com", "https://b.example.com"], str(listing))
    assert got == ["https://a.example.com", "https://b.example.com"]


def test_load_targets_rejects_missing_file(tmp_path):
    with pytest.raises(SystemExit):
        audit.load_targets([], str(tmp_path / "nope.txt"))


# --------------------------------------------------------------------------- #
# 校验档位
# --------------------------------------------------------------------------- #


def _client(handler) -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


def test_check_targets_passes_reachable(capsys):
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text="ok")

    rc = asyncio.run(
        audit.check_targets(
            ["https://ok.example.com", "https://ok2.example.com"], client=_client(handler)
        )
    )
    out = capsys.readouterr().out
    assert rc == 0
    assert "可访问 2 / 2" in out


def test_check_targets_flags_unreachable(capsys):
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("Name or service not known", request=request)

    rc = asyncio.run(audit.check_targets(["https://dead.example.com"], client=_client(handler)))
    out = capsys.readouterr().out
    assert rc == 1, "全部不可达时应返回非零，方便脚本串联"
    assert "DNS失败" in out
    assert "需要人工确认" in out


def test_check_targets_mixed_keeps_reachable_only_in_count(capsys):
    def handler(request: httpx.Request) -> httpx.Response:
        if "dead" in request.url.host:
            raise httpx.ConnectTimeout("t/o", request=request)
        return httpx.Response(200, text="ok")

    rc = asyncio.run(
        audit.check_targets(
            ["https://live.example.com", "https://dead.example.com"], client=_client(handler)
        )
    )
    out = capsys.readouterr().out
    assert rc == 0
    assert "可访问 1 / 2" in out
    assert "连接超时" in out


def test_check_targets_does_not_run_detectors(monkeypatch, capsys):
    """校验档位一条检测器都不该碰——它只回答「资产在不在」。"""

    from app.plugins import DetectorRegistry

    called: list[str] = []

    original = DetectorRegistry.run_all

    async def _boom(*args, **kwargs):
        called.append("run_all")
        return await original(*args, **kwargs)

    monkeypatch.setattr(DetectorRegistry, "run_all", _boom)

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text="ok")

    asyncio.run(audit.check_targets(["https://ok.example.com"], client=_client(handler)))
    capsys.readouterr()
    assert called == []


def test_cli_exposes_check_targets_flag():
    import argparse

    # 直接看 main() 里的 parser 行不通（它会跑扫描），这里只验参数名存在
    import inspect

    src = inspect.getsource(audit.main)
    assert "--check-targets" in src
    assert argparse  # 保持 import 有用，避免 lint 报未使用


def test_pad_counts_cjk_as_two_columns():
    """输出是对给人看的表，中英混排不能按字符数补空格，否则列会歪。"""

    assert audit._display_width("状态") == 4
    assert audit._display_width("OK") == 2
    assert audit._display_width("→") in (1, 2)  # 依终端而定
    assert audit._pad("状态", 10) == "状态" + " " * 6
    assert audit._pad("OK", 4) == "OK  "
    assert audit._pad("超长文本内容", 4) == "超长文本内容"  # 不截断，只补不剪


def test_load_targets_strips_inline_comment(tmp_path):
    """未通过清单落盘后是「# url  # 原因」，去掉行首 # 要能直接扫。"""

    listing = tmp_path / "recovered.txt"
    listing.write_text(
        "# https://dead.example.com  # 连接失败\n"
        "https://live.example.com  # HTTP 403\n",
        encoding="utf-8",
    )
    assert audit.load_targets([], str(listing)) == ["https://live.example.com"]


def test_load_targets_keeps_fragment_url(tmp_path):
    """单个 # 是 URL 片段，不能当注释切掉。"""

    listing = tmp_path / "frag.txt"
    listing.write_text("https://a.example.com/#/login\n", encoding="utf-8")
    assert audit.load_targets([], str(listing)) == ["https://a.example.com/#/login"]


# --------------------------------------------------------------------------- #
# 校验结果落盘：能直接喂回 --targets-file
# --------------------------------------------------------------------------- #


def test_write_reachable_keeps_only_reachable(tmp_path):
    def handler(request: httpx.Request) -> httpx.Response:
        if "dead" in request.url.host:
            raise httpx.ConnectError("Name or service not known", request=request)
        return httpx.Response(200, text="ok")

    reach = tmp_path / "reach.txt"
    broken = tmp_path / "broken.txt"
    asyncio.run(
        audit.check_targets(
            ["https://live.example.com", "https://dead.example.com"],
            client=_client(handler),
            reachable_out=reach,
            unreachable_out=broken,
        )
    )

    lines = [ln for ln in reach.read_text(encoding="utf-8").splitlines() if ln and not ln.startswith("#")]
    assert lines == ["https://live.example.com"]

    broken_lines = broken.read_text(encoding="utf-8").splitlines()
    body = [ln for ln in broken_lines if ln.strip() and not ln.startswith("# 校验")]
    # 未通过的目标整行注释掉：格式仍合法，直接喂回去也不会误扫
    assert all(ln.startswith("#") for ln in body)
    assert any("https://dead.example.com" in ln and "DNS失败" in ln for ln in body)


def test_written_reachable_list_roundtrips_through_loader(tmp_path, monkeypatch):
    """落盘的清单必须能被 load_targets 原样读回，否则「落盘」这一步没意义。"""

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text="ok")

    reach = tmp_path / "reach.txt"
    asyncio.run(
        audit.check_targets(
            ["https://a.example.com", "https://b.example.com"],
            client=_client(handler),
            reachable_out=reach,
        )
    )
    assert audit.load_targets([], str(reach)) == [
        "https://a.example.com",
        "https://b.example.com",
    ]


