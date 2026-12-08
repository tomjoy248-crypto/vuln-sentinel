"""另外三类 handler：NoSQL 注入、批量赋值提权、密码重置令牌可预测。

共同点：都是「把客户端的输入当成可信指令」——查询条件、对象属性、令牌原文。
"""

from __future__ import annotations

import base64
import json
import re

from app.ctf.http import Request, Response
from app.ctf.model import Lab, as_json, bad_request, html, not_found

# ---------------------------------------------------------------- NoSQL 注入


_NOSQL_USERS = [
    {"username": "alice", "password": "alice2025", "role": "user"},
    {"username": "admin", "password": "Adm1n!2026#x", "role": "admin"},
]


def _nosql_match(field_value: object, condition: object) -> bool:
    """按 Mongo 的语义匹配单个字段。操作符只实现 $ne / $eq / $regex。"""
    if isinstance(condition, dict):
        for op, arg in condition.items():
            if op == "$ne":
                if field_value == arg:
                    return False
            elif op == "$eq":
                if field_value != arg:
                    return False
            elif op == "$regex":
                try:
                    if not re.search(str(arg), str(field_value or "")):
                        return False
                except re.error:
                    return False
            else:
                # 不认识的操作符，真实 Mongo 会报错；这里当作不匹配
                return False
        return True
    return field_value == condition


def nosql_inject(req: Request, lab: Lab) -> Response:
    if req.path != "/api/v2/login" or req.method != "POST":
        return not_found(req.path)

    try:
        payload = json.loads(req.body or "{}")
    except json.JSONDecodeError as exc:
        return as_json(400, {"error": f"请求体不是合法 JSON：{exc.msg}"})
    if not isinstance(payload, dict):
        return as_json(400, {"error": "请求体必须是 JSON 对象"})

    conditions = {k: v for k, v in payload.items() if k in ("username", "password")}
    if not conditions:
        return bad_request("需要 username 与 password 字段。")

    # 漏洞点：整个请求体被当成查询条件丢给文档数据库
    matched = [
        user
        for user in _NOSQL_USERS
        if all(_nosql_match(user.get(field), cond) for field, cond in conditions.items())
    ]

    if not matched:
        return as_json(401, {"error": "用户名或密码错误", "matched": 0})

    admins = [u for u in matched if u.get("role") == "admin"]
    public = [{"username": u["username"], "role": u["role"]} for u in matched]
    if admins:
        return as_json(
            200,
            {
                "status": "ok",
                "matched": public,
                "role": "admin",
                "admin_note": lab.flag,
                "note": "查询条件返回了管理员文档，凭据校验被绕过",
            },
        )
    return as_json(
        200,
        {"status": "ok", "matched": public, "role": "user", "note": "登录成功"},
    )


# ---------------------------------------------------------------- 批量赋值提权


def _profile(lab: Lab) -> dict[str, object]:
    if "profile" not in lab.extra:
        lab.extra["profile"] = {
            "id": 1001,
            "username": "lin",
            "nickname": "小林",
            "email": "lin@example.com",
            "role": "user",
        }
    return lab.extra["profile"]


def mass_assignment(req: Request, lab: Lab) -> Response:
    if req.path != "/api/users/me":
        return not_found(req.path)

    profile = _profile(lab)

    if req.method in ("GET", "HEAD"):
        return as_json(200, {"user": dict(profile)})

    if req.method not in ("PATCH", "PUT", "POST"):
        return not_found(req.path)

    try:
        payload = json.loads(req.body or "{}")
    except json.JSONDecodeError as exc:
        return as_json(400, {"error": f"请求体不是合法 JSON：{exc.msg}"})
    if not isinstance(payload, dict):
        return as_json(400, {"error": "请求体必须是 JSON 对象"})

    # 漏洞点：请求体整体 merge 进用户记录，只挡了两个字段，role 被漏掉
    protected = {"id", "username"}
    applied = []
    for key, value in payload.items():
        if key in protected:
            continue
        profile[key] = value
        applied.append(key)

    body: dict[str, object] = {
        "status": "updated",
        "applied_fields": applied,
        "user": dict(profile),
    }
    if profile.get("role") == "admin":
        body["admin_console_note"] = lab.flag
        body["note"] = "角色被请求体改写，已获得管理员控制台口令"
    else:
        body["note"] = "资料已更新"
    return as_json(200, body)


# ---------------------------------------------------------------- 重置令牌可预测


_RESET_SALT = "lab-2026"
_ACCOUNTS = {"alice", "admin"}


def _token_for(user: str) -> str:
    """令牌算法：base64(用户名:固定盐)。固定盐 + 无随机数 = 可预测。"""
    return base64.b64encode(f"{user}:{_RESET_SALT}".encode()).decode()


def _user_from_token(token: str) -> str | None:
    try:
        raw = base64.b64decode(token.strip() + "=" * (-len(token.strip()) % 4), validate=True)
        user, _, salt = raw.decode("utf-8", errors="replace").partition(":")
    except Exception:
        return None
    if salt != _RESET_SALT:
        return None
    return user if user in _ACCOUNTS else None


def reset_token(req: Request, lab: Lab) -> Response:
    if req.path == "/forgot-password" and req.method == "GET":
        user = req.get("user", "").strip()
        if user not in _ACCOUNTS:
            return as_json(404, {"error": "用户不存在"})
        if user != "alice":
            return as_json(
                403,
                {
                    "error": "只能为当前登录账号（alice）申请重置令牌",
                    "hint": "服务端没有对令牌本身做归属校验，问题在令牌的生成方式上。",
                },
            )
        return as_json(
            200,
            {
                "status": "sent",
                "user": user,
                "debug_token": _token_for(user),
                "note": "调试模式：令牌同样回显在响应里（生产环境应关闭）",
            },
        )

    if req.path == "/reset-password" and req.method == "POST":
        token = req.get("token", "")
        new_password = req.get("new_password", "")
        if not token:
            return bad_request("缺少 token。")
        if len(new_password) < 6:
            return as_json(400, {"error": "新口令至少 6 位"})

        user = _user_from_token(token)
        if user is None:
            return as_json(403, {"error": "令牌无效或已过期"})

        # 漏洞点：令牌只要格式对就认，且算法是 base64(用户名:固定盐)，可自行伪造
        if user == "admin":
            return as_json(
                200,
                {
                    "status": "reset",
                    "user": "admin",
                    "password": new_password,
                    "admin_console_note": lab.flag,
                    "note": "管理员口令已重置，令牌由客户端自行伪造",
                },
            )
        return as_json(
            200,
            {
                "status": "reset",
                "user": user,
                "note": f"{user} 的口令已重置，普通用户没有后台口令。",
            },
        )

    if req.path in ("/forgot-password", "/reset-password"):
        return html(
            200,
            "找回密码",
            "<h1>找回密码</h1>"
            "<p>GET <code>/forgot-password?user=alice</code> 申请令牌；</p>"
            "<p>POST <code>/reset-password</code>，表单字段 <code>token</code> 与 "
            "<code>new_password</code>。</p>",
        )

    return not_found(req.path)
