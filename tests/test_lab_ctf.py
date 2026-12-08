"""CTF 靶场练习模式测试。

靶场的核心承诺：用产品自己的检测器跑 fixture，判分基于真实 finding，
修复版必须让预期漏洞消失。这些测试把承诺钉死，防止以后改检测器时
靶场悄悄变成"假答案"。
"""

from __future__ import annotations

import pytest

from app.lab import (
    CHALLENGES,
    LAB_DETECTORS,
    get_challenge,
    grade,
    list_challenges,
    scan_challenge,
)


def test_all_challenges_have_unique_ids():
    ids = [c.id for c in CHALLENGES]
    assert len(ids) == len(set(ids))
    assert all(ids)


def test_all_challenges_have_teaching_fields():
    for c in CHALLENGES:
        assert c.title and c.description and c.hint and c.lesson, c.id
        assert c.difficulty in {"入门", "进阶", "高级"}, c.id
        assert c.vulnerable and c.fixed, c.id


def test_list_challenges_hides_answers():
    for c in list_challenges():
        assert "vulnerable" not in c
        assert "fixed" not in c
        assert "hint" not in c  # 提示不在列表里泄漏，扫描后才给


def test_get_challenge():
    assert get_challenge(CHALLENGES[0].id) is CHALLENGES[0]
    assert get_challenge("does-not-exist") is None


def test_grade_perfect_and_empty():
    expected = [{"type": "header", "name": "A"}, {"type": "path", "name": "B"}]
    actual = [{"type": "header", "name": "A"}, {"type": "path", "name": "B"}]
    result = grade(expected, actual)
    assert result["score"] == 100
    assert result["hit"] == 2 and result["miss"] == 0
    assert result["false_positive"] == 0

    empty = grade(expected, [])
    assert empty["score"] == 0 and empty["miss"] == 2


def test_grade_player_answers():
    expected = [
        {"type": "header", "name": "A"},
        {"type": "path", "name": "B"},
        {"type": "cookie", "name": "C"},
    ]
    actual = expected  # 检测器全中
    guesses = [
        {"type": "header", "name": "A"},  # 对
        {"type": "path", "name": "X"},  # 误报
    ]
    result = grade(expected, actual, guesses)
    player = result["player"]
    assert player["score"] == 33
    assert player["correct"] == 1
    assert player["missed"] == 2
    assert player["wrong"] == 1
    assert player["correct_items"] == [{"type": "header", "name": "A"}]
    assert player["wrong_items"] == [{"type": "path", "name": "X"}]


@pytest.mark.asyncio
async def test_scan_challenge_uses_real_detectors():
    """漏洞版应被真实检测器检出，且预期由检测器生成（不是硬编码答案）。"""
    c = CHALLENGES[0]
    result = await scan_challenge(c.id)
    assert result["challenge_id"] == c.id
    assert result["mode"] == "vulnerable"
    assert result["total"] > 0, "检测器没报出任何东西，关卡失效"
    assert result["hit"] == result["total"], "预期由同一次检测生成，必须全中"
    assert result["findings"], "必须返回真实 finding 供玩家取证"
    assert result["hint"] and result["lesson"]


@pytest.mark.asyncio
async def test_fixed_fixture_removes_expected_vulns():
    """修复版必须让预期漏洞全部消失——这是扫描→修复→复测闭环的教学版。"""
    c = CHALLENGES[0]
    result = await scan_challenge(c.id, fixed=True)
    assert result["mode"] == "fixed"
    assert result["passed"] is True, f"修复版仍有漏洞: {result['hits']}"
    assert result["hit"] == 0, "修复版不应再检出任何预期漏洞"
    assert result["miss"] == result["total"], "预期漏洞应全部被消除"


@pytest.mark.asyncio
async def test_all_challenges_are_solvable():
    for c in CHALLENGES:
        result = await scan_challenge(c.id)
        assert result["hit"] == result["total"], c.id
        fixed = await scan_challenge(c.id, fixed=True)
        assert fixed["passed"] is True, f"{c.id} 修复版未通过: {fixed['misses']}"


@pytest.mark.asyncio
async def test_selecting_every_finding_always_scores_full_marks():
    """把扫描结果全勾上必须满分。

    前端早前用 "type|name" 拼字符串塞进内联 onchange，名字带单引号的发现
    （如 ``Cookie 'sid' 安全属性不足``）勾不上，综合关勾满也只有 92 分。
    这条从后端口径锁住"答案齐了就该满分"，配合前端 lab.test.js 防回归。
    """
    for c in CHALLENGES:
        result = await scan_challenge(c.id)
        guesses = [
            {"type": f.get("type", ""), "name": f.get("name", "")}
            for f in result["findings"]
        ]
        graded = await scan_challenge(c.id, guesses=guesses)
        player = graded["player"]
        assert player["score"] == 100, (
            f"{c.id} 勾满仅得 {player['score']} 分，漏报 {player['missed_items']}"
        )
        assert player["wrong"] == 0, f"{c.id} 报错了 {player['wrong_items']}"


@pytest.mark.asyncio
async def test_findings_with_quotes_are_gradeable():
    """名字里带引号的发现也要能精确判分（前端曾因此点不动勾选框）。"""
    tricky = []
    for c in CHALLENGES:
        result = await scan_challenge(c.id)
        tricky += [(c.id, f) for f in result["findings"] if "'" in (f.get("name") or "")]
    assert tricky, "至少应有关卡覆盖带引号的发现名，否则这条测试失去意义"
    for challenge_id, finding in tricky:
        graded = await scan_challenge(
            challenge_id,
            guesses=[{"type": finding["type"], "name": finding["name"]}],
        )
        assert graded["player"]["correct"] == 1, finding["name"]
        assert graded["player"]["wrong"] == 0, finding["name"]


@pytest.mark.asyncio
async def test_tls_challenge_covers_expired_cert_and_weak_protocol():
    """fixture 必须按 ssl_info 检测器的字段契约给值，否则这两条永远检不出来。"""
    c = get_challenge("tls-config")
    assert c is not None
    result = await scan_challenge(c.id)
    names = [f["name"] for f in result["findings"]]
    assert any("证书已过期" in n for n in names), names
    assert any("弱 SSL/TLS" in n for n in names), names
    fixed = await scan_challenge(c.id, fixed=True)
    assert fixed["passed"] is True, fixed["hits"]


@pytest.mark.asyncio
async def test_lab_scan_sends_no_http_requests(monkeypatch):
    """靶场承诺完全离线：CORS 探测、过期组件抓脚本都不能真的发包。"""
    import httpx

    calls: list[tuple[tuple, dict]] = []
    original_get = httpx.AsyncClient.get

    async def _spy(self, *args, **kwargs):
        calls.append((args, kwargs))
        return await original_get(self, *args, **kwargs)

    monkeypatch.setattr(httpx.AsyncClient, "get", _spy)

    for c in CHALLENGES:
        await scan_challenge(c.id)
        await scan_challenge(c.id, fixed=True)

    assert calls == [], f"靶场扫描发出了 HTTP 请求: {calls[:3]}"


@pytest.mark.asyncio
async def test_detector_registry_restored_after_scan():
    """靶场临时关掉网络探测类检测器，跑完必须恢复，不能污染正常扫描。"""
    from app.plugins import DetectorRegistry
    from app.plugins.builtin import register_builtin_detectors

    register_builtin_detectors()
    before = {d.name: DetectorRegistry._enabled.get(d.name, True) for d in DetectorRegistry.list()}
    # 故意把一个不在白名单里的检测器先关掉，确认扫描后维持关闭状态
    outside = next(n for n in before if n not in LAB_DETECTORS)
    DetectorRegistry.set_enabled(outside, False)
    before[outside] = False

    await scan_challenge(CHALLENGES[0].id)

    after = {d.name: DetectorRegistry._enabled.get(d.name, True) for d in DetectorRegistry.list()}
    assert after == before, "靶场扫描改变了全局检测器开关状态"


def test_unknown_challenge_raises_key_error():
    import asyncio

    with pytest.raises(KeyError):
        asyncio.run(scan_challenge("nope"))


# ---------- 端到端 API ----------


def _auth_headers():
    from fastapi.testclient import TestClient

    from main import app

    client = TestClient(app)
    r = client.post("/api/login", json={"username": "demo", "password": "demo123"})
    assert r.status_code == 200, r.text
    return client, {"Authorization": f"Bearer {r.json()['token']}"}


def test_api_lab_requires_login():
    from fastapi.testclient import TestClient

    from main import app

    assert TestClient(app).get("/api/lab/challenges").status_code in (401, 403)


def test_api_lab_challenges_and_scan():
    client, headers = _auth_headers()
    r = client.get("/api/lab/challenges", headers=headers)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["success"] is True
    challenges = body["data"]["challenges"]
    assert len(challenges) == len(CHALLENGES)
    assert all("vulnerable" not in c for c in challenges)

    cid = challenges[0]["id"]
    r = client.post(
        "/api/lab/scan",
        json={"challenge_id": cid, "guesses": [{"type": "header", "name": "缺少 HSTS"}]},
        headers=headers,
    )
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["challenge_id"] == cid
    assert data["total"] > 0
    assert "player" in data, "传了 guesses 就必须返回玩家判分"
    assert data["findings"], "必须返回检测器原始发现"


def test_api_lab_progress_roundtrip():
    client, headers = _auth_headers()
    cid = CHALLENGES[0].id
    r = client.post(
        "/api/lab/progress",
        json={"challenge_id": cid, "guessed": True, "score": 77},
        headers=headers,
    )
    assert r.status_code == 200, r.text
    assert r.json()["data"]["best_score"] >= 77
    r = client.get("/api/lab/progress", headers=headers)
    assert r.status_code == 200, r.text
    items = r.json()["data"]["items"]
    assert any(i["challenge_id"] == cid and i["best_score"] >= 77 for i in items)


def test_api_lab_scan_unknown_challenge():
    client, headers = _auth_headers()
    r = client.post("/api/lab/scan", json={"challenge_id": "nope"}, headers=headers)
    assert r.status_code == 404
