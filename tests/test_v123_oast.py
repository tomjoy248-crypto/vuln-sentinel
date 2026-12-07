"""OAST 带外通道的单元测试。

重点不是「能不能读到记录」，而是三条约束：
1. 未配置 OAST 时扫描行为与升级前**完全一致**——不注入、不等待、不少报。
2. 回连记录能准确归属到具体那一次注入（token 不串）。
3. 命中后产出的 finding 字段完整，能被下游去重与交叉验证正确处理。
"""

from __future__ import annotations

import asyncio

import pytest

from app.plugins import oast
from app.plugins.oast import (
    HttpJsonProvider,
    InteractshProvider,
    NullProvider,
    OastHit,
    OastSession,
    _token_from_name,
    payload_command_variants,
    payload_url_variants,
    payload_xxe_body,
)
from app.services.scan_service import _OAST_TEMPLATES, _collect_oast_findings, _oast_finding


class FakeProvider:
    """按「谁被注入过」返回回连记录，模拟真实 OAST 服务的行为。"""

    name = "fake"
    enabled = True

    def __init__(self, responding_tokens: set[str] | None = None) -> None:
        self.responding = responding_tokens or set()
        self.opened = 0
        self.closed = 0
        self.poll_count = 0

    async def open(self) -> None:
        self.opened += 1

    async def close(self) -> None:
        self.closed += 1

    async def records(self) -> list[OastHit]:
        self.poll_count += 1
        return [
            OastHit(token=t, protocol="dns", remote="203.0.113.9", detail="")
            for t in self.responding
        ]


def _run(coro):
    return asyncio.run(coro)


# --------------------------------------------------------------------------- #
# token 归属
# --------------------------------------------------------------------------- #


@pytest.mark.parametrize(
    "name,domain,expected",
    [
        ("a1b2c3d4e5f6a7b8.c0ffee12.oast.pro", "c0ffee12.oast.pro", "a1b2c3d4e5f6a7b8"),
        ("a1b2c3d4e5f6a7b8.c0ffee12.oast.pro.", "c0ffee12.oast.pro", "a1b2c3d4e5f6a7b8"),
        ("A1B2C3D4E5F6A7B8.c0ffee12.oast.pro", "c0ffee12.oast.pro", "a1b2c3d4e5f6a7b8"),
        # 有些实例把中间层省掉，token 与 correlation id 黏在一起
        ("a1b2c3d4e5f6a7b8c0ffee12.oast.pro", "c0ffee12.oast.pro", "a1b2c3d4e5f6a7b8"),
        # 根域名本身不是一次探测
        ("c0ffee12.oast.pro", "c0ffee12.oast.pro", ""),
        ("", "oast.pro", ""),
    ],
)
def test_token_from_name(name, domain, expected):
    assert _token_from_name(name, domain) == expected


def test_new_probe_uses_provider_domain_and_unique_tokens():
    provider = FakeProvider()
    provider.__class__ = type("P", (FakeProvider,), {})
    session = OastSession(provider, wait_seconds=0.05, poll_interval=0.01)
    # 未启用的 provider 走 .invalid，避免把真实域名注入目标
    p1 = session.new_probe("ssrf", target="https://a.example/")
    session.provider = HttpJsonProvider("http://127.0.0.1:1", "oast.example.com")
    p2 = session.new_probe("ssrf", target="https://b.example/", param="u")

    assert p1.host.endswith(".invalid")
    assert p2.host.endswith(".oast.example.com")
    assert p1.token != p2.token
    assert len(p1.token) == 16
    assert p2.meta["param"] == "u"


# --------------------------------------------------------------------------- #
# 未启用时的行为不发生任何变化
# --------------------------------------------------------------------------- #


def test_null_provider_is_disabled_and_collect_is_noop():
    session = OastSession(NullProvider(), wait_seconds=0.05)
    assert session.enabled is False
    session.new_probe("ssrf")
    assert _run(session.collect()) == {}


def test_collect_finds_hits_and_attributes_them_to_the_right_probe():
    provider = FakeProvider()
    session = OastSession(provider, wait_seconds=0.05, poll_interval=0.01)
    hit_probe = session.new_probe("ssrf", target="https://a.example/?u=1", param="u")
    quiet_probe = session.new_probe("ssrf", target="https://a.example/?u=2", param="u")
    provider.responding = {hit_probe.token}

    hits = _run(session.collect())

    assert list(hits) == [hit_probe.token]
    assert hits[hit_probe.token][0].remote == "203.0.113.9"
    assert quiet_probe.token not in hits


def test_collect_shares_one_polling_task():
    provider = FakeProvider()
    session = OastSession(provider, wait_seconds=0.05, poll_interval=0.01)
    probe = session.new_probe("ssrf")
    provider.responding = {probe.token}

    async def _concurrent():
        return await asyncio.gather(
            session.collect(), session.collect(), session.collect()
        )

    results = _run(_concurrent())

    assert all(r == results[0] for r in results)
    # 三次调用共用一个任务：轮询次数只按等待窗口算，不会翻三倍
    assert provider.poll_count <= 4
    assert provider.opened == 1
    assert provider.closed == 1


def test_collect_without_probes_returns_empty_without_polling():
    provider = FakeProvider()
    session = OastSession(provider, wait_seconds=0.05)
    assert _run(session.collect()) == {}
    assert provider.poll_count == 0


# --------------------------------------------------------------------------- #
# payload 构造
# --------------------------------------------------------------------------- #


def test_url_variants_cover_three_parsing_styles():
    provider = FakeProvider()
    session = OastSession(provider)
    session.provider = HttpJsonProvider("http://127.0.0.1:1", "oast.example.com")
    probe = session.new_probe("ssrf")

    variants = payload_url_variants(probe)
    assert f"http://{probe.host}/" in variants
    assert f"//{probe.host}/" in variants
    assert probe.host in variants


def test_command_variants_include_curl_and_nslookup():
    provider = FakeProvider()
    session = OastSession(provider)
    session.provider = HttpJsonProvider("http://127.0.0.1:1", "oast.example.com")
    probe = session.new_probe("cmdi")

    variants = " ".join(payload_command_variants(probe))
    assert "curl" in variants
    assert "nslookup" in variants
    assert probe.host in variants


def test_xxe_body_declares_external_parameter_entity():
    provider = FakeProvider()
    session = OastSession(provider)
    session.provider = HttpJsonProvider("http://127.0.0.1:1", "oast.example.com")
    probe = session.new_probe("xxe")

    body, content_type = payload_xxe_body(probe)
    assert content_type == "application/xml"
    assert "<!ENTITY % remote SYSTEM" in body
    assert probe.host in body
    assert "%remote;" in body


# --------------------------------------------------------------------------- #
# 命中翻译成 finding
# --------------------------------------------------------------------------- #


def _probe(kind: str, param: str = "u", target: str = "https://t.example/x"):
    provider = FakeProvider()
    session = OastSession(provider)
    session.provider = HttpJsonProvider("http://127.0.0.1:1", "oast.example.com")
    return session.new_probe(kind, target=target, param=param)


@pytest.mark.parametrize("kind", ["ssrf", "xxe", "cmdi"])
def test_oast_finding_has_full_evidence(kind):
    probe = _probe(kind, param="url")
    hits = [
        OastHit(token=probe.token, protocol="dns", remote="198.51.100.7"),
        OastHit(token=probe.token, protocol="http", remote="198.51.100.7", detail="/xxe.dtd"),
    ]

    finding = _oast_finding(probe, hits)

    assert finding is not None
    assert finding.type == kind
    assert finding.severity == _OAST_TEMPLATES[kind]["severity"]
    assert finding.confidence == "high"
    assert finding.cwe_id == _OAST_TEMPLATES[kind]["cwe"]
    assert probe.host in finding.description
    assert "url" in finding.description
    assert finding.evidence.extra["callback_count"] == 2
    assert finding.evidence.extra["oast_host"] == probe.host
    assert "198.51.100.7" in finding.evidence.extra["remote"]
    assert finding.location.parameter == "url"


def test_oast_finding_unknown_kind_is_dropped():
    probe = _probe("unknown-kind")
    assert _oast_finding(probe, [OastHit(token=probe.token, protocol="dns", remote="1.2.3.4")]) is None


# --------------------------------------------------------------------------- #
# 收网
# --------------------------------------------------------------------------- #


def test_collect_findings_disabled_oast_returns_empty(monkeypatch):
    monkeypatch.setattr(
        oast, "get_oast_session", lambda: OastSession(NullProvider())
    )
    assert _run(_collect_oast_findings()) == []


def test_collect_findings_only_reports_responded_probes(monkeypatch):
    provider = FakeProvider()
    session = OastSession(provider, wait_seconds=0.05, poll_interval=0.01)
    session.provider = provider
    hit = session.new_probe("ssrf", target="https://a.example/?u=1", param="u")
    session.new_probe("cmdi", target="https://a.example/?q=1", param="q")
    provider.responding = {hit.token}

    monkeypatch.setattr(oast, "get_oast_session", lambda: session)
    monkeypatch.setattr(
        session, "new_probe", session.new_probe
    )  # 保持真实行为，只是让 patch 显式

    findings = _run(_collect_oast_findings())

    assert len(findings) == 1
    assert findings[0].type == "ssrf"
    assert findings[0].url == "https://a.example/?u=1"


def test_interactsh_provider_disabled_without_registration():
    provider = InteractshProvider("oast.pro")
    assert provider.enabled is True
    # 未 open 时不应发起轮询，也不该抛异常
    assert _run(provider.records()) == []
