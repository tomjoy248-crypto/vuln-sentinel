"""攻击面测绘模块与 API 测试。网络层全部 monkeypatch，不发真实请求。"""

import os
import sys

os.environ["DB_DIR"] = "/tmp/attack-surface-test"
os.environ["DB_NAME"] = "test.db"
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
os.makedirs("/tmp/attack-surface-test", exist_ok=True)

from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402
from app.services import attack_surface as AS  # noqa: E402

main.init_db()
client = TestClient(main.app)


def _login() -> str:
    resp = client.post("/api/login", json={"username": "demo", "password": "demo123"})
    if resp.status_code != 200:
        client.post(
            "/api/register",
            json={"username": "demo", "password": "demo123", "email": "demo@example.com"},
        )
        resp = client.post("/api/login", json={"username": "demo", "password": "demo123"})
    assert resp.status_code == 200, resp.text
    return resp.json()["token"]


# ---------- 模块单元：汇总逻辑 ----------

async def _fake_subs(domain, cli):
    return [{"name": "api.example.com", "ip": "1.2.3.4", "source": "dns"}]


async def _fake_ports(host):
    return [
        {"port": 443, "open": True, "service": "https"},
        {"port": 22, "open": False, "service": "ssh"},
    ]


async def _fake_fp(host, ports, cli):
    out = []
    for p in ports:
        if p.get("open") and p["port"] in AS.WEB_PORTS:
            out.append({**p, "fingerprint": {"status": 200, "server": "nginx", "title": "Example"}})
        else:
            out.append({**p, "fingerprint": None})
    return out


async def _fake_paths(base, cli):
    return [{"path": "/admin", "status": 200, "url": base + "/admin", "size": 512}]


def test_run_attack_surface_aggregates(monkeypatch):
    monkeypatch.setattr(AS, "enumerate_subdomains", _fake_subs)
    monkeypatch.setattr(AS, "scan_ports", _fake_ports)
    monkeypatch.setattr(AS, "fingerprint_services", _fake_fp)
    monkeypatch.setattr(AS, "probe_paths", _fake_paths)

    import asyncio
    result = asyncio.run(AS.run_attack_surface("https://example.com"))
    assert result["target"] == "example.com"
    assert result["summary"]["subdomain_count"] == 1
    assert result["summary"]["open_port_count"] == 1
    assert result["summary"]["open_ports"] == [443]
    assert result["summary"]["exposed_path_count"] == 1
    assert result["ports"][0]["fingerprint"]["server"] == "nginx"


def test_root_domain():
    assert AS._root_domain("api.example.com") == "example.com"
    assert AS._root_domain("example.com") == "example.com"


# ---------- API 层 ----------

async def _fake_run(url, client=None):
    return {"target": "example.com", "subdomains": [], "ports": [], "paths": [], "errors": [], "summary": {}}


def test_api_unauthenticated():
    r = client.post("/api/attack-surface/scan", json={"url": "https://example.com", "authorized": True})
    assert r.status_code == 401


def test_api_unauthorized_target_rejected(monkeypatch):
    monkeypatch.setattr(main, "run_attack_surface", _fake_run)
    token = _login()
    r = client.post(
        "/api/attack-surface/scan",
        json={"url": "https://totally-not-demo-target-xyz.com", "authorized": False},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 403


def test_api_demo_target_passes(monkeypatch):
    monkeypatch.setattr(main, "run_attack_surface", _fake_run)
    token = _login()
    r = client.post(
        "/api/attack-surface/scan",
        json={"url": "https://example.com", "authorized": False},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["success"] is True
    assert body["surface"]["target"] == "example.com"
