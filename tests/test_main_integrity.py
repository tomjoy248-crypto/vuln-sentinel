"""main.py 完整性回归测试。

覆盖三类曾经真实存在、但单测完全测不到的问题：

1. 模块级重复定义——同名函数被定义两遍，后者静默覆盖前者，两份实现一旦
   分叉就会改错文件（`detect_auth_weaknesses` / `detect_unauthorized_access`
   曾经各有两份，其中一份尾部还粘了 750 行别的函数的代码）。
2. `return` 之后的不可达代码——粘贴事故留下的死代码，静态扫描会报大量
   未定义名，但运行期永远不执行，测试也就永远发现不了。
3. 未定义名导致的静默失败——`save_audit_log` 漏了局部导入、`SMTP_ENABLED`
   等常量根本不存在，异常被 `except` 吞掉后表现为"日志没写""邮件没发"。
"""

import ast
import asyncio
import os
import sys

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

os.environ.setdefault("DB_DIR", "/tmp/v11-test")
os.environ.setdefault("DB_NAME", "test.db")

import main  # noqa: E402
from app.audit import get_audit_logs  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

MAIN_SRC = os.path.join(ROOT, "main.py")
_TERMINAL = (ast.Return, ast.Raise, ast.Continue, ast.Break)


def _parse_main() -> ast.Module:
    with open(MAIN_SRC, encoding="utf-8") as f:
        return ast.parse(f.read())


# ---------------------------------------------------------------------------
# 1) 模块级重复定义
# ---------------------------------------------------------------------------


def test_no_duplicate_module_level_definitions():
    """模块级函数/类名必须唯一，否则后一份会静默覆盖前一份。"""
    tree = _parse_main()
    seen: dict[str, list[int]] = {}
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            seen.setdefault(node.name, []).append(node.lineno)
    dupes = {name: lines for name, lines in seen.items() if len(lines) > 1}
    assert not dupes, f"main.py 存在重复定义：{dupes}"


def test_key_detectors_defined_once():
    """两个曾被重复定义的探测函数，全仓库必须只剩一份定义。

    v12.3 把探测函数拆到了 ``app/services/legacy_probes.py``，所以这里改为
    跨两个模块统计：定义搬走了，但「只能有一份实现」这条约束不变。
    不锁死行号：删掉重复定义后行号必然变动，锁行号会让测试变成负担。
    """
    targets = ("detect_auth_weaknesses", "detect_unauthorized_access")
    counts: dict[str, int] = {}
    for rel in ("main.py", "app/services/legacy_probes.py"):
        path = os.path.join(ROOT, rel)
        if not os.path.exists(path):
            continue
        with open(path, encoding="utf-8") as f:
            tree = ast.parse(f.read())
        for node in tree.body:
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if node.name in targets:
                    counts[node.name] = counts.get(node.name, 0) + 1
    assert counts == {name: 1 for name in targets}, counts


# ---------------------------------------------------------------------------
# 2) return 之后的不可达代码
# ---------------------------------------------------------------------------


def test_no_unreachable_code_after_terminal_statement():
    """任何语句块里都不该出现 return/raise/continue/break 之后的语句。"""
    tree = _parse_main()
    offenders: list[str] = []

    def scan_block(body: list[ast.stmt], where: str) -> None:
        for idx, stmt in enumerate(body):
            if isinstance(stmt, _TERMINAL) and idx + 1 < len(body):
                nxt = body[idx + 1]
                offenders.append(
                    f"{where}: 第 {stmt.lineno} 行 {type(stmt).__name__} 之后"
                    f"还有 {len(body) - idx - 1} 条不可达语句（起于第 {nxt.lineno} 行）"
                )
                break

    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            scan_block(node.body, f"函数 {node.name}")
        elif isinstance(node, (ast.If, ast.For, ast.While, ast.With, ast.Try)):
            scan_block(node.body, f"块 @{node.lineno}")
            for handler in getattr(node, "handlers", []) or []:
                scan_block(handler.body, f"except @{handler.lineno}")
            scan_block(getattr(node, "orelse", []) or [], f"else @{node.lineno}")
            scan_block(getattr(node, "finalbody", []) or [], f"finally @{node.lineno}")

    assert not offenders, "存在不可达代码：\n" + "\n".join(offenders)


# ---------------------------------------------------------------------------
# 3) 未定义名导致的静默失败
# ---------------------------------------------------------------------------


class _FakeSMTP:
    """记录调用的 smtplib.SMTP 替身。"""

    instances: list["_FakeSMTP"] = []

    def __init__(self, host, port, timeout=None):
        self.host = host
        self.port = port
        self.timeout = timeout
        self.tls = False
        self.login_args = None
        self.mails = []
        _FakeSMTP.instances.append(self)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def starttls(self):
        self.tls = True

    def login(self, user, password):
        self.login_args = (user, password)

    def sendmail(self, from_addr, to_addrs, msg):
        self.mails.append((from_addr, to_addrs, msg))


@pytest.fixture
def fake_smtp(monkeypatch):
    _FakeSMTP.instances = []
    monkeypatch.setattr(main.smtplib, "SMTP", _FakeSMTP)
    return _FakeSMTP


def test_send_email_without_config_returns_false(monkeypatch):
    """未配置 SMTP 时必须直接返回 False，而不是抛 NameError。"""
    for key in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD"):
        monkeypatch.delenv(key, raising=False)
    assert asyncio.run(main.send_email("user@example.com", "标题", "<p>正文</p>")) is False


def test_send_email_partial_config_does_not_send(monkeypatch, fake_smtp):
    """只配了 HOST 不算启用（与 email_service.is_smtp_configured 判定一致）。"""
    monkeypatch.setenv("SMTP_HOST", "smtp.example.com")
    monkeypatch.delenv("SMTP_USER", raising=False)
    monkeypatch.delenv("SMTP_PASSWORD", raising=False)
    assert asyncio.run(main.send_email("user@example.com", "标题", "<p>正文</p>")) is False
    assert fake_smtp.instances == []


def test_send_email_uses_env_configuration(monkeypatch, fake_smtp):
    """配置齐备时走完整发信流程：587 端口要 STARTTLS，用配置里的账号登录。"""
    monkeypatch.setenv("SMTP_HOST", "smtp.example.com")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.setenv("SMTP_USER", "robot@example.com")
    monkeypatch.setenv("SMTP_PASSWORD", "secret")
    monkeypatch.setenv("SMTP_FROM", "noreply@example.com")

    assert asyncio.run(main.send_email("user@example.com", "扫描完成", "<p>ok</p>")) is True

    assert len(fake_smtp.instances) == 1
    conn = fake_smtp.instances[0]
    assert conn.host == "smtp.example.com"
    assert conn.port == 587
    assert conn.tls is True
    assert conn.login_args == ("robot@example.com", "secret")
    assert conn.mails[0][0] == "noreply@example.com"
    assert conn.mails[0][1] == ["user@example.com"]


def test_authorization_confirm_writes_audit_log():
    """授权确认端点必须真的写入审计日志（此前 save_audit_log 未导入 → NameError）。"""
    client = TestClient(main.app)
    unique = f"auth_{os.urandom(4).hex()}"
    reg = client.post(
        "/api/register",
        json={"username": unique, "password": "pass1234", "email": f"{unique}@example.com"},
    )
    assert reg.status_code == 200, reg.text
    body = reg.json()
    user_id = int(body["user_id"])
    headers = {"Authorization": f"Bearer {body['token']}"}

    resp = client.post(
        "/api/authorization/confirm",
        json={"target_scope": "https://example.com", "verification_method": "self_attestation"},
        headers=headers,
    )
    assert resp.status_code == 200, resp.text
    auth_id = resp.json()["authorization_id"]

    logs = get_audit_logs(user_id=user_id, action="authorization_confirmed", limit=5)
    assert logs, "授权确认没有写入审计日志"
    assert str(logs[0]["resource_id"]) == str(auth_id)
