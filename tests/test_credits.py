"""
积分 / 按量计费模块测试。
覆盖：余额查询、扫描扣费、额度不足 402 响应。
"""
import os
import sys
import time

from fastapi.testclient import TestClient

# 强制使用与 test_main.py 一致的临时 DB
os.environ["DB_DIR"] = "/tmp/v11-test"
os.environ["DB_NAME"] = "test.db"

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import main  # noqa: E402
from app.services import credits_service  # noqa: E402

client = TestClient(main.app)


def _login_demo():
    r = client.post("/api/login", json={"username": "demo", "password": "demo123"})
    assert r.status_code == 200, f"demo login failed: {r.text}"
    return {"Authorization": f"Bearer {r.json()['token']}"}


def _register_user():
    u = "credit_u_" + str(int(time.time() * 1000000))
    r = client.post("/api/register", json={"username": u, "password": "pass1234"})
    assert r.status_code == 200, f"register failed: {r.text}"
    body = r.json()
    return {"Authorization": f"Bearer {body['token']}"}, body["user_id"]


def test_me_returns_credits():
    h = _login_demo()
    r = client.get("/api/me", headers=h)
    assert r.status_code == 200, r.text
    body = r.json()
    assert "credits" in body
    assert isinstance(body["credits"], int)
    assert body["credits"] >= 0


def test_me_credits_endpoint():
    h, user_id = _register_user()
    r = client.get("/api/me/credits", headers=h)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body.get("success") is True
    assert body["data"]["credits"] == 10


def test_usage_endpoint_shape():
    h, user_id = _register_user()
    r = client.get("/api/usage", headers=h)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body.get("success") is True
    assert "logs" in body["data"]
    assert "total" in body["data"]
    assert "meta" in body


def test_scan_consumes_credits(monkeypatch):
    """扫描接口必须真的扣一次积分，并在流水里留下 scan:standard 记录。

    这条用例不能走真实网络：一是慢（标准档 90s 总超时），二是本机 DNS 可能被
    Clash fake-ip 接管，example.com 一旦解析进封锁网段就会被合规判成「内网地址」，
    接口返回 200 + restricted 且按设计不计费。这里把网络层和插件层换成快速实现，
    只保留端点自身的计费逻辑（合规 → has_credits → deduct_credits → 落流水）。

    注意：扫描「超时」时产品会全额退款（余额回到原值），所以只断言余额减少会误报。
    退款本身由 test_refund_credits_keeps_balance_and_marks_refund 覆盖。
    """
    h, user_id = _register_user()
    before = credits_service.get_credits(user_id)
    assert before >= 1

    async def fake_fetch_headers(url, *args, **kwargs):
        return {"server": "nginx", "content-type": "text/html"}, True, url, None

    async def fake_ssl_info(*args, **kwargs):
        return {"has_cert": True, "issuer": "fake"}

    async def fake_sensitive_paths(*args, **kwargs):
        return []

    async def fake_analyze_security(*args, **kwargs):
        return {}

    async def fake_plugin_scan(*args, **kwargs):
        """最小可用的扫描结果。

        不跑真实检测器：standard 档的表单注入通道会真发请求（实测 54s），
        plugin_detection 与 cross_validation 再各占 16s/10s，一条计费用例要 80s。
        检测器本身由 test_main / 各插件用例覆盖，这里只验证端点把账算对。
        """
        return {
            "success": True,
            "url": "https://93.184.216.34",
            "scan_id": 0,
            "score": 90,
            "risk_level": "low",
            "findings": [],
            "summary": {"critical": 0, "high": 0, "medium": 0, "low": 0, "info": 0, "total": 0},
            "duration_ms": 1,
        }

    monkeypatch.setattr(main, "fetch_headers", fake_fetch_headers)
    monkeypatch.setattr(main, "get_ssl_info", fake_ssl_info)
    monkeypatch.setattr(main, "check_sensitive_paths", fake_sensitive_paths)
    monkeypatch.setattr(main, "analyze_security", fake_analyze_security)
    monkeypatch.setattr(main, "run_plugin_scan", fake_plugin_scan)

    r = client.post(
        "/api/scan", json={"url": "https://93.184.216.34", "authorized": True}, headers=h
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert "success" in body
    # 被合规拦掉时不该扣费，但那样这条用例就失去意义了：把原因说出来，别只报数字不对
    assert not body.get("restricted"), (
        "目标被合规拦截，无法验证扣费行为: "
        f"error={body.get('error')!r} risk_level={body.get('risk_level')!r}"
    )

    after = credits_service.get_credits(user_id)
    assert after == before - credits_service.SCAN_STANDARD_COST, (
        f"未扣费。before={before} after={after} "
        f"success={body.get('success')!r} error={body.get('error')!r} "
        f"restricted={body.get('restricted')!r} risk_level={body.get('risk_level')!r} "
        f"scan_id={body.get('scan_id')!r}"
    )
    logs, _ = credits_service.get_usage_logs(user_id, limit=20)
    assert any(log["action"] == "scan:standard" for log in logs), (
        f"流水里没有 scan:standard，实际: {[log['action'] for log in logs]}"
    )


def test_refund_credits_keeps_balance_and_marks_refund():
    """退款要和充值区分开：余额回到原值，流水动作为 refund 而不是 recharge。"""
    _, user_id = _register_user()
    before = credits_service.get_credits(user_id)

    credits_service.deduct_credits(user_id, 1, action="scan:standard")
    assert credits_service.get_credits(user_id) == before - 1

    credits_service.refund_credits(user_id, 1, note="scan_refund_timeout:standard")
    assert credits_service.get_credits(user_id) == before

    logs, _ = credits_service.get_usage_logs(user_id, limit=20)
    actions = [log["action"] for log in logs]
    assert "refund" in actions, f"退款动作缺失，实际: {actions}"
    assert "recharge" not in actions, f"退款被记成了充值: {actions}"
    refund_log = next(log for log in logs if log["action"] == "refund")
    assert refund_log["note"] == "scan_refund_timeout:standard"
    assert refund_log["balance_after"] == before


def test_scan_insufficient_credits_returns_402():
    h, user_id = _register_user()
    # 把用户积分清零
    conn = main.get_db()
    try:
        conn.execute("UPDATE users SET credits=0 WHERE id=?", (user_id,))
        conn.commit()
    finally:
        conn.close()

    r = client.post("/api/scan", json={"url": "example.com", "authorized": True}, headers=h)
    assert r.status_code == 402, f"expected 402, got {r.status_code}: {r.text}"
    body = r.json()
    assert body.get("code") == "PAYMENT_REQUIRED"
    assert body.get("success") is False
