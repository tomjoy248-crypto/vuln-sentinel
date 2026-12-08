"""真 CTF 靶场路由。

和原来的"勾选检测器输出"接口完全不同：这里是玩家自己构造 HTTP 请求去打一个
虚拟靶场服务，打穿了拿到 flag，提交 flag 才算通关。

安全：靶场的目标服务是内存里的虚拟实现（虚拟文件系统 / 玩具 shell / 空内置
eval），不发起任何对外请求、不读写真实磁盘、不 spawn 进程。
"""

from __future__ import annotations

import re

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.response import success_response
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
