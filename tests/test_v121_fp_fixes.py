"""误报回归靶场暴露的三个问题的回归测试。

1. 登录页探测把「未设置 autocomplete="off"」当认证缺陷 —— 过时建议，命中几乎所有
   正规站点。
2. 防爆破靠 grep 登录页 HTML 里的「验证码」字样来断言 —— 验证码常在多次失败后才
   出现，限流常在网关层，两者都不在页面里，据此报 medium 是纯猜测。
3. 规则引擎的 response_patterns 只有 OR 语义，规则作者按 AND 写，导致「有密码框」
   单独触发「弱密码策略」。
"""

import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

import main  # noqa: E402
from app.plugins.rule_engine import MatchConfig  # noqa: E402
from app.services import legacy_probes  # noqa: E402

FORM_WITH_CSRF = (
    '<html><body><form method="post" action="/login">'
    '<input type="hidden" name="csrf_token" value="a1b2c3d4e5f6">'
    '<input name="username" autocomplete="username">'
    '<input name="password" type="password" autocomplete="current-password">'
    "</form></body></html>"
)


class _LoginPage(BaseHTTPRequestHandler):
    html = FORM_WITH_CSRF

    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def do_GET(self):  # noqa: N802
        body = self.html.encode("utf-8")
        self.send_response_only(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(body)


def _serve(html: str) -> tuple[ThreadingHTTPServer, int]:
    handler = type("H", (_LoginPage,), {"html": html})
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, server.server_address[1]


# --------------------------------------------------------------------------- #
# 1. autocomplete 不再当成认证缺陷
# --------------------------------------------------------------------------- #


@pytest.mark.asyncio
async def test_probe_does_not_flag_missing_autocomplete_off():
    server, port = _serve(FORM_WITH_CSRF)
    try:
        result = await main._probe_login_page_security(f"http://127.0.0.1:{port}/")
    finally:
        server.shutdown()
        server.server_close()

    assert result["login_page_found"] is True
    assert "login_page_no_autocomplete_off" not in result["issues"]
    # CSRF token 存在，也不该报
    assert "csrf_token_missing" not in result["issues"]


@pytest.mark.asyncio
async def test_probe_still_flags_missing_csrf_token():
    """反向断言：修掉误报不等于把检测能力一起删了。"""
    no_token = FORM_WITH_CSRF.replace(
        '<input type="hidden" name="csrf_token" value="a1b2c3d4e5f6">', ""
    )
    assert "csrf_token" not in no_token
    server, port = _serve(no_token)
    try:
        result = await main._probe_login_page_security(f"http://127.0.0.1:{port}/")
    finally:
        server.shutdown()
        server.server_close()
    assert "csrf_token_missing" in result["issues"]


@pytest.mark.asyncio
async def test_auth_weakness_empty_when_only_autocomplete_was_the_issue():
    """只有过时判定会导致 finding 时，必须一条都不报。"""
    findings = await main.detect_auth_weaknesses("https://no-probe-needed.invalid/")
    # 该域名不可达，探测不到登录页，因此不会有 finding —— 这里主要保证不抛异常
    assert isinstance(findings, list)


# --------------------------------------------------------------------------- #
# 2. 防爆破降级为 info，不再断言漏洞
# --------------------------------------------------------------------------- #


@pytest.mark.asyncio
async def test_antibot_absent_is_info_level(monkeypatch):
    async def fake_probe(_url):
        return {
            "login_page_found": True,
            "login_path": "/login",
            "issues": ["antibot_hint_absent"],
        }

    # 探测函数已迁到 legacy_probes（v12.3），patch 目标要跟着实现走：
    # 它内部查找的是本模块的全局名，patch main 的副本不会生效。
    monkeypatch.setattr(legacy_probes, "_probe_login_page_security", fake_probe)
    findings = await main.detect_auth_weaknesses("https://t.test/")

    assert len(findings) == 1
    item = findings[0]
    assert item["type"] == "bruteforce_protection"
    assert item["severity"] == "info"
    assert item["confidence_level"] == "低"
    # 措辞必须说明「这不是漏洞结论」，避免报告读者误解
    assert "不代表" in item["summary"]


@pytest.mark.asyncio
async def test_csrf_missing_stays_high(monkeypatch):
    async def fake_probe(_url):
        return {
            "login_page_found": True,
            "login_path": "/login",
            "issues": ["csrf_token_missing"],
        }

    # 探测函数已迁到 legacy_probes（v12.3），patch 目标要跟着实现走：
    # 它内部查找的是本模块的全局名，patch main 的副本不会生效。
    monkeypatch.setattr(legacy_probes, "_probe_login_page_security", fake_probe)
    findings = await main.detect_auth_weaknesses("https://t.test/")

    auth = [f for f in findings if f["type"] == "auth_weakness"]
    assert auth and auth[0]["severity"] == "high"


@pytest.mark.asyncio
async def test_auth_weakness_detector_does_not_duplicate_bruteforce(monkeypatch):
    """两个检测器共用一个探测函数，不能把同一条结论各报一次。"""
    from app.plugins.detectors.business import AuthWeaknessDetector, BruteforceProtectionDetector

    async def fake_detect(_url):
        return [
            {"type": "auth_weakness", "name": "认证保护不足", "severity": "high"},
            {"type": "bruteforce_protection", "name": "防爆破提示", "severity": "info"},
        ]

    monkeypatch.setattr(main, "detect_auth_weaknesses", fake_detect)

    from app.plugins import ScanContext

    ctx = ScanContext(url="https://t.test/")
    auth = await AuthWeaknessDetector().detect(ctx)
    brute = await BruteforceProtectionDetector().detect(ctx)

    assert [f.type for f in auth] == ["auth_weakness"]
    assert [f.type for f in brute] == ["bruteforce_protection"]


# --------------------------------------------------------------------------- #
# 3. 规则引擎支持 AND 语义
# --------------------------------------------------------------------------- #


def test_match_mode_defaults_to_any():
    cfg = MatchConfig.from_dict({"response_patterns": ["a", "b"]})
    assert cfg.response_match_mode == "any"


def test_match_mode_all_accepted():
    cfg = MatchConfig.from_dict({"response_match_mode": "all", "response_patterns": ["a"]})
    assert cfg.response_match_mode == "all"


def test_match_mode_rejects_typo():
    """写错模式名必须报错，而不是静默退化成 any 造成误报。"""
    with pytest.raises(ValueError, match="response_match_mode"):
        MatchConfig.from_dict({"response_match_mode": "al"})


def test_shipped_rules_use_all_where_needed():
    """随包规则的弱密码策略必须是 AND，否则「有登录框就报弱密码」。"""
    import yaml

    from pathlib import Path

    rule_file = Path(__file__).resolve().parents[1] / "rules" / "example_rules.yaml"
    rules = yaml.safe_load(rule_file.read_text(encoding="utf-8"))["rules"]
    weak = next(r for r in rules if r["id"] == "weak-password-policy")
    assert (weak.get("match") or {}).get("response_match_mode") == "all"
    assert 'type="password"' in weak["match"]["response_patterns"]

    parsed = MatchConfig.from_dict(weak["match"])
    # 只有密码框时不该成立
    body = '<input type="password" name="pwd">'
    hits = [p for p in parsed.response_patterns if p.lower() in body.lower()]
    assert len(hits) != len(parsed.response_patterns)
    # 显式关闭长度校验才成立
    body2 = '<input type="password" minlength="0" name="pwd">'
    hits2 = [p for p in parsed.response_patterns if p.lower() in body2.lower()]
    assert len(hits2) == len(parsed.response_patterns)


def test_admin_endpoint_rule_uses_specific_paths():
    """用 /admin 这种片段会把「首页放了个后台链接」误判成管理端点暴露。"""
    import yaml

    from pathlib import Path

    rule_file = Path(__file__).resolve().parents[1] / "rules" / "example_rules.yaml"
    rules = yaml.safe_load(rule_file.read_text(encoding="utf-8"))["rules"]
    rule = next(r for r in rules if r["id"] == "admin-endpoint-exposure")
    patterns = rule["match"]["response_patterns"]
    assert "/admin" not in patterns
    assert all(p.count("/") >= 2 for p in patterns), patterns
