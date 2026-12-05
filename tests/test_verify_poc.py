"""单条 finding 深度 PoC 验证端点（/api/finding/verify-poc）测试。

覆盖：鉴权、404、正常验证回写、验证器异常降级。验证器被 monkeypatch，
不发起真实网络请求。
"""

import os
import sys

os.environ["DB_DIR"] = "/tmp/verify-poc-test"
os.environ["DB_NAME"] = "test.db"
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
os.makedirs("/tmp/verify-poc-test", exist_ok=True)

from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402
from app.repositories.scan_repository import get_scan_by_id, save_scan  # noqa: E402

main.init_db()
client = TestClient(main.app)


def _login() -> tuple[str, int]:
    resp = client.post("/api/login", json={"username": "demo", "password": "demo123"})
    if resp.status_code != 200:
        client.post(
            "/api/register",
            json={"username": "demo", "password": "demo123", "email": "demo@example.com"},
        )
        resp = client.post("/api/login", json={"username": "demo", "password": "demo123"})
    assert resp.status_code == 200, resp.text
    token = resp.json()["token"]
    user = main.verify_token(token)
    return token, user["user_id"]


def _make_scan(user_id: int) -> tuple[int, str]:
    findings = [
        {
            "id": "fid-poc-001",
            "type": "sqli",
            "title": "SQL 注入（演示）",
            "severity": "high",
            "url": "http://example.com/?id=1",
            "evidence": {},
            "description": "演示用 finding",
        }
    ]
    scan_id = save_scan(user_id, "http://example.com", 30, "high", findings, {}, 0, "src")
    return scan_id, "fid-poc-001"


async def _fake_validate_batch(self, findings):
    out = []
    for f in findings:
        nf = dict(f)
        nf["verification_status"] = "confirmed"
        nf["verification_score"] = 85
        nf["verified"] = True
        nf["verification_metadata"] = {
            "verified": True,
            "techniques": [
                {"name": "错误回显", "passed": True, "detail": "响应包含 SQL 语法错误特征"},
                {"name": "时间延迟", "passed": True, "detail": "sleep 后响应延迟 >5s"},
            ],
            "summary": "多技术验证通过，确认可利用",
            "passed_techniques": ["错误回显", "时间延迟"],
        }
        out.append(nf)
    return out


async def _fake_validate_batch_raises(self, findings):
    raise RuntimeError("boom")


def test_verify_poc_unauthenticated():
    scan_id, fid = _make_scan(_login()[1])
    r = client.post("/api/finding/verify-poc", json={"scan_id": scan_id, "finding_id": fid})
    assert r.status_code == 401


def test_verify_poc_scan_not_found(monkeypatch):
    token, _ = _login()
    monkeypatch.setattr(main.CrossValidator, "validate_finding_batch", _fake_validate_batch)
    r = client.post(
        "/api/finding/verify-poc",
        json={"scan_id": 999999, "finding_id": "x"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 404


def test_verify_poc_finding_not_found(monkeypatch):
    token, uid = _login()
    monkeypatch.setattr(main.CrossValidator, "validate_finding_batch", _fake_validate_batch)
    scan_id, _ = _make_scan(uid)
    r = client.post(
        "/api/finding/verify-poc",
        json={"scan_id": scan_id, "finding_id": "nope"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 404


def test_verify_poc_success_and_persist(monkeypatch):
    token, uid = _login()
    monkeypatch.setattr(main.CrossValidator, "validate_finding_batch", _fake_validate_batch)
    scan_id, fid = _make_scan(uid)

    r = client.post(
        "/api/finding/verify-poc",
        json={"scan_id": scan_id, "finding_id": fid},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["success"] is True
    assert body["verification_status"] == "confirmed"
    assert body["verification_score"] == 85
    assert body["verified"] is True
    assert len(body["techniques"]) == 2
    assert body["summary"]

    # 持久化：回读扫描记录，确认 finding 被富化
    scan = get_scan_by_id(scan_id, uid)
    target = next(f for f in scan["findings"] if f["id"] == fid)
    assert target["verification_status"] == "confirmed"
    assert target["verification_score"] == 85
    assert target["verification_techniques"] == ["错误回显", "时间延迟"]
    assert target["verification_metadata"]["techniques"][0]["name"] == "错误回显"


def test_verify_poc_validator_error_degrades(monkeypatch):
    token, uid = _login()
    monkeypatch.setattr(main.CrossValidator, "validate_finding_batch", _fake_validate_batch_raises)
    scan_id, fid = _make_scan(uid)
    r = client.post(
        "/api/finding/verify-poc",
        json={"scan_id": scan_id, "finding_id": fid},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["success"] is False
    assert "boom" in body["error"]
    # 失败不回写
    scan = get_scan_by_id(scan_id, uid)
    target = next(f for f in scan["findings"] if f["id"] == fid)
    assert target.get("verification_status") is None
