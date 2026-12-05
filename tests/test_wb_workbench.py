"""AI 安全工作台（/api/wb/*）测试：会话管理 + 流式聊天 + 工具编排。"""
import os

os.environ.setdefault("LLM_ENABLED", "false")
os.environ.setdefault("LLM_API_KEY", "")

import json

import pytest
from fastapi.testclient import TestClient

import main as M


@pytest.fixture(autouse=True)
def _force_llm_disabled():
    """wb 测试依赖未启用 LLM 的降级路径；防止其它测试污染全局 settings 单例。"""
    prev_enabled = M.settings.llm_enabled
    prev_key = M.settings.llm_api_key
    M.settings.llm_enabled = False
    M.settings.llm_api_key = ""
    yield
    M.settings.llm_enabled = prev_enabled
    M.settings.llm_api_key = prev_key


@pytest.fixture
def client():
    return TestClient(M.app)


@pytest.fixture
def auth_headers(client):
    uname = "wbtester"
    r = client.post("/api/register", json={"username": uname, "password": "test1234"})
    token = (r.json() or {}).get("token")
    if not token:
        r = client.post("/api/login", json={"username": uname, "password": "test1234"})
        token = (r.json() or {}).get("token")
    if not token and r.cookies.get("token"):
        return {"Cookie": f"token={r.cookies['token']}"}
    if not token:
        pytest.skip("无法获得测试用户 token")
    return {"Authorization": f"Bearer {token}"}


def _parse_sse(text: str):
    """把 SSE 响应体解析为事件列表。"""
    events = []
    for block in text.split("\n\n"):
        for line in block.split("\n"):
            if line.startswith("data:"):
                try:
                    events.append(json.loads(line[5:].strip()))
                except Exception:
                    pass
    return events


# ---------- 会话管理 ----------
def test_session_crud(client, auth_headers):
    r = client.get("/api/wb/sessions", headers=auth_headers)
    assert r.status_code == 200 and r.json()["success"] is True

    r = client.post("/api/wb/sessions", json={"title": "测试对话"}, headers=auth_headers)
    assert r.status_code == 200
    sid = r.json()["session_id"]
    assert isinstance(sid, int)

    r = client.patch(f"/api/wb/sessions/{sid}", json={"title": "改名"}, headers=auth_headers)
    assert r.status_code == 200 and r.json()["success"] is True

    r = client.get(f"/api/wb/sessions/{sid}/messages", headers=auth_headers)
    assert r.status_code == 200 and r.json()["success"] is True

    r = client.delete(f"/api/wb/sessions/{sid}", headers=auth_headers)
    assert r.status_code == 200 and r.json()["success"] is True


def test_session_requires_auth(client):
    assert client.get("/api/wb/sessions").status_code == 401
    assert client.delete("/api/wb/sessions/1").status_code == 401


# ---------- 聊天端点 ----------
def test_chat_empty_message_rejected(client, auth_headers):
    r = client.post("/api/wb/chat", json={"message": ""}, headers=auth_headers)
    assert r.status_code == 400


def test_chat_fallback_when_llm_disabled(client, auth_headers):
    """未配置 LLM 时走关键字降级，返回 SSE 流并以 done 结束。"""
    r = client.post("/api/wb/chat", json={"message": "你好"}, headers=auth_headers)
    assert r.status_code == 200
    assert "text/event-stream" in r.headers.get("content-type", "")
    events = _parse_sse(r.text)
    types = [e.get("type") for e in events]
    assert "session" in types
    assert "done" in types
    assert "delta" in types
    done = next(e for e in events if e["type"] == "done")
    assert done["llm"] is False


def test_chat_triggers_start_scan_tool(client, auth_headers, monkeypatch):
    """说「扫描 example.com」应触发 start_scan 工具（demo 目标放行），并返回 task_id。"""
    captured = {}

    async def fake_submit(**kwargs):
        captured.update(kwargs)
        return "SCAN-TEST-0001"

    monkeypatch.setattr(M._scan_task_manager, "submit", fake_submit)

    r = client.post(
        "/api/wb/chat",
        json={"message": "帮我扫描 example.com"},
        headers=auth_headers,
    )
    assert r.status_code == 200
    events = _parse_sse(r.text)
    tool_events = [e for e in events if e.get("type") == "tool"]
    assert tool_events, "应产生工具事件"
    assert any(e.get("tool") == "start_scan" for e in tool_events)
    start = next(e for e in tool_events if e.get("tool") == "start_scan")
    assert start["result"]["task_id"] == "SCAN-TEST-0001"
    assert captured.get("url", "").endswith("example.com")


def test_chat_rejects_unauthorized_target(client, auth_headers, monkeypatch):
    """非 demo 目标且未声明授权 → start_scan 工具返回拒绝，不提交任务。"""
    submit_called = {"n": 0}

    async def fake_submit(**kwargs):
        submit_called["n"] += 1
        return "SHOULD-NOT-HAPPEN"

    monkeypatch.setattr(M._scan_task_manager, "submit", fake_submit)

    r = client.post(
        "/api/wb/chat",
        json={"message": "扫描 https://evil-target.example"},
        headers=auth_headers,
    )
    events = _parse_sse(r.text)
    tool_events = [e for e in events if e.get("type") == "tool" and e.get("tool") == "start_scan"]
    assert tool_events
    assert tool_events[-1]["result"]["ok"] is False
    assert submit_called["n"] == 0  # 未授权目标不得提交扫描任务


# ---------- 意图解析单元 ----------
@pytest.mark.parametrize(
    "msg,expected_tool",
    [
        ("帮我扫描 example.com", "start_scan"),
        ("查一下 SCAN-abc12345 的进度", "check_scan"),
        ("我最近的扫描记录", "list_scans"),
        ("HSTS 是什么", "chat"),
    ],
)
def test_fallback_intent_parsing(msg, expected_tool):
    tool, _ = M._wb_fallback_intent(msg)
    assert tool == expected_tool
