"""真 CTF 靶场路由。

和原来的"勾选检测器输出"接口完全不同：这里是玩家自己构造 HTTP 请求去打一个
虚拟靶场服务，打穿了拿到 flag，提交 flag 才算通关。

安全：靶场的目标服务是内存里的虚拟实现（虚拟文件系统 / 玩具 shell / 空内置
eval），不发起任何对外请求、不读写真实磁盘、不 spawn 进程。
"""

from __future__ import annotations

import re

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field
from starlette.requests import Request as HttpRequest
from starlette.responses import Response as HttpResponse

from app.core.response import success_response
from app.ctf.mount import (
    LAB_METHODS,
    build_virtual_request,
    normalize_subpath,
    response_headers,
)
from main import require_login

router = APIRouter(tags=["CTF 靶场练习"])

# 响应里出现的 flag 会被前端高亮并支持一键填入，这里也顺手回传一份
_FLAG_RE = re.compile(r"FLAG\{[A-Za-z0-9_]{3,80}\}")


class SendPayload(BaseModel):
    challenge_id: str
    method: str = "GET"
    path: str = "/"
    headers: dict[str, str] = Field(default_factory=dict)
    body: str = ""


class SubmitPayload(BaseModel):
    challenge_id: str
    flag: str = ""


async def lab_auth(
    request: HttpRequest,
    authorization: str | None = Header(None),
) -> dict:
    """靶场端点的鉴权：比接口宽松一档，但仍然是登录可见。

    浏览器地址栏直接打开 ``/lab/...`` 时带不了 ``Authorization`` 头，只靠 Bearer
    会让「打开」按钮永远拿到 401。这里按优先级认三种凭据：

    1. ``Authorization: Bearer <token>``（Burp / curl / 前端请求）
    2. ``Cookie: vs_token=<token>``（浏览器会话）
    3. ``?lab_token=<token>``（地址栏直接打开、iframe 嵌入）
    """
    from main import get_db, verify_token

    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not token:
        token = request.cookies.get("vs_token") or ""
    if not token:
        token = request.query_params.get("lab_token") or ""
    if not token:
        raise HTTPException(401, "请先登录")

    user = verify_token(token)
    if not user:
        raise HTTPException(401, "登录态无效或已过期")
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT id, username, role, is_active FROM users WHERE id=?",
            (user["user_id"],),
        ).fetchone()
    finally:
        conn.close()
    if not row or not bool(row["is_active"]):
        raise HTTPException(401, "账号不存在或已停用")
    return {**user, "username": row["username"], "role": row["role"] or "member"}


def _entry(challenge_id: str) -> dict:
    from app.ctf import get_challenge

    data = get_challenge(challenge_id)
    if data is None:
        raise HTTPException(404, f"关卡不存在: {challenge_id}")
    return data


@router.get("/api/ctf/challenges")
async def api_ctf_challenges(user: dict = Depends(require_login)) -> dict:
    """列出全部关卡（不含 flag 与解法）。"""
    from app.ctf import list_challenges
    from app.ctf.challenges import stats

    return success_response(
        data={"challenges": list_challenges(), "stats": stats()},
        meta={"note": "靶场运行在本地虚拟环境，不发起任何对外请求"},
    )


@router.post("/api/ctf/send")
async def api_ctf_send(payload: SendPayload, user: dict = Depends(require_login)) -> dict:
    """在指定关卡里执行一次玩家构造的请求，返回原始响应。"""
    from app.ctf import dispatch
    from app.ctf.engine import CtfError

    _entry(payload.challenge_id)
    try:
        response = dispatch(
            payload.challenge_id,
            method=payload.method,
            path=payload.path,
            headers=payload.headers,
            body=payload.body,
        )
    except CtfError as exc:
        raise HTTPException(400, str(exc)) from exc

    data = response.to_dict()
    data["flags"] = sorted(set(_FLAG_RE.findall(response.body)))
    return success_response(data=data)


@router.post("/api/ctf/submit")
async def api_ctf_submit(payload: SubmitPayload, user: dict = Depends(require_login)) -> dict:
    """提交 flag 判分。答对即记录通关。"""
    from app.ctf import submit_flag
    from app.ctf.engine import CtfError
    from app.services.lab_progress import save_progress

    _entry(payload.challenge_id)
    try:
        result = submit_flag(payload.challenge_id, payload.flag)
    except CtfError as exc:
        raise HTTPException(400, str(exc)) from exc

    if result["correct"]:
        result["progress"] = save_progress(
            user["user_id"], payload.challenge_id, guessed=True, score=100
        )
    return success_response(data=result)


@router.get("/api/ctf/hints")
async def api_ctf_hints(
    challenge_id: str = Query(...),
    level: int = Query(1, ge=0, le=9),
    user: dict = Depends(require_login),
) -> dict:
    """取分级提示。level 表示「要看到第几级」，前面的提示会一起返回。"""
    from app.ctf import get_hints
    from app.ctf.engine import CtfError

    try:
        return success_response(data=get_hints(challenge_id, level))
    except CtfError as exc:
        raise HTTPException(404, str(exc)) from exc


@router.get("/api/ctf/access")
async def api_ctf_access(
    base: str = Query("", description="外部访问基址，留空则按当前请求推断"),
    user: dict = Depends(require_login),
) -> dict:
    """给「用 Burp / curl 打靶场」准备接入信息。

    页面里的请求构造器对新手友好，但真想练手的人第一件事是把靶场地址贴进
    Burp。这里一次性给出每关的可直连 URL 和所需请求头。
    """
    from app.ctf import list_challenges

    resolved = (base or "").strip().rstrip("/")
    challenges = list_challenges()
    return success_response(
        data={
            "base": resolved,
            "auth_header": "Authorization: Bearer <登录后的 token>",
            "url_pattern": f"{resolved}/lab/<关卡ID><路径>",
            "challenges": [
                {
                    "id": c["id"],
                    "title": c["title"],
                    "method": (c.get("starter") or {}).get("method", "GET"),
                    "url": (
                        f"{resolved}/lab/{c['id']}"
                        + (
                            ""
                            if (c.get("starter") or {}).get("path", "/") in ("", "/")
                            else str((c.get("starter") or {}).get("path"))
                        )
                    ),
                }
                for c in challenges
            ],
        },
        meta={"note": "靶场端点与页面里的请求构造器等价，同一个虚拟环境"},
    )


@router.api_route("/lab/{challenge_id}", methods=list(LAB_METHODS))
@router.api_route("/lab/{challenge_id}/{subpath:path}", methods=list(LAB_METHODS))
async def api_lab_mount(
    challenge_id: str,
    request: HttpRequest,
    subpath: str = "",
    user: dict = Depends(lab_auth),
) -> HttpResponse:
    """把靶场挂成真实 HTTP 端点，供 Burp / curl / 扫描器直接访问。

    响应是**原始**的：handler 写什么状态码、什么头、什么 body 就原样返回，不套
    ``{code, data, meta}`` 信封。否则 Burp 里看到的是一坨 JSON，练不出手感。
    """
    from app.ctf import dispatch
    from app.ctf.engine import CtfError

    _entry(challenge_id)
    query = request.url.query
    path = normalize_subpath(subpath)
    if query:
        path = f"{path}?{query}"

    body_bytes = await request.body()
    virtual_req = build_virtual_request(
        request.method,
        path,
        request.headers,
        body_bytes,
    )
    try:
        virtual_res = dispatch(
            challenge_id,
            method=virtual_req.method,
            path=virtual_req.path + (f"?{query}" if query else ""),
            headers=virtual_req.headers,
            body=virtual_req.body,
            # 页面上渲染的链接/表单要带外部挂载前缀，否则会提交到靶场外面
            prefix=f"/lab/{challenge_id}",
        )
    except CtfError as exc:
        return HttpResponse(
            content=f"靶场请求失败：{exc}",
            status_code=400,
            media_type="text/plain; charset=utf-8",
        )

    if request.method == "HEAD":
        out = HttpResponse(
            status_code=virtual_res.status,
            headers=response_headers(virtual_res),
        )
    else:
        out = HttpResponse(
            content=virtual_res.body,
            status_code=virtual_res.status,
            headers=response_headers(virtual_res),
        )
    # 从地址栏带 token 进来的，顺手种个 Cookie：页面里的链接就不必每个都挂
    # lab_token，点进去也不会掉登录态
    query_token = request.query_params.get("lab_token")
    if query_token:
        out.set_cookie(
            "vs_token",
            query_token,
            httponly=True,
            samesite="lax",
            max_age=86400,
        )
    return out


@router.post("/api/ctf/reset")
async def api_ctf_reset(payload: SendPayload, user: dict = Depends(require_login)) -> dict:
    """重置靶场运行时状态（上传关会积累文件，重做时需要清掉）。"""
    from app.ctf import reset

    _entry(payload.challenge_id)
    reset()
    return success_response(data={"reset": True, "challenge_id": payload.challenge_id})


@router.get("/api/ctf/progress")
async def api_ctf_progress(user: dict = Depends(require_login)) -> dict:
    """当前用户的靶场通关情况。"""
    from app.ctf.challenges import challenge_ids
    from app.services.lab_progress import get_progress

    progress = get_progress(user["user_id"])
    valid = set(challenge_ids())
    # 只统计当前这套关卡的记录，旧版靶场的遗留进度会被过滤掉
    items = [it for it in progress["items"] if it["challenge_id"] in valid]
    solved = [it["challenge_id"] for it in items if it["best_score"] >= 100]
    return success_response(
        data={
            "items": items,
            "solved": solved,
            "solved_count": len(solved),
            "total": len(valid),
        }
    )
