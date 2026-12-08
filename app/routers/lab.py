"""CTF 靶场练习路由。

靶场是扫描主业的教学版：fixture 喂给真实检测器，玩家先作答再揭晓，
或者应用修复后复测验证漏洞消失。所有接口要求登录，与扫描记录一致。
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.core.response import success_response
from main import require_login

router = APIRouter(tags=["CTF 靶场练习"])


class LabGuess(BaseModel):
    type: str = ""
    name: str = ""


class LabScanRequest(BaseModel):
    challenge_id: str
    fixed: bool = False
    guesses: list[LabGuess] | None = None


class LabProgressRequest(BaseModel):
    challenge_id: str
    guessed: bool = True
    score: int = Field(default=0, ge=0, le=100)


@router.get("/api/lab/challenges")
async def api_lab_challenges(user: dict = Depends(require_login)) -> dict:
    """列出全部靶场关卡（不含答案）。"""
    from app.lab import list_challenges

    challenges = list_challenges()
    return success_response(
        data={"challenges": challenges, "total": len(challenges)},
        meta={"note": "靶场使用本地构造数据，不发起对外扫描"},
    )


@router.post("/api/lab/scan")
async def api_lab_scan(req: LabScanRequest, user: dict = Depends(require_login)) -> dict:
    """扫描一关：用真实检测器跑 fixture，返回发现与判分。

    不传 guesses 时只给发现（供玩家取证），传了才算分。
    """
    from app.lab import scan_challenge

    guesses = (
        [{"type": g.type, "name": g.name} for g in req.guesses]
        if req.guesses is not None
        else None
    )
    try:
        result = await scan_challenge(req.challenge_id, fixed=req.fixed, guesses=guesses)
    except KeyError:
        raise HTTPException(404, f"关卡不存在: {req.challenge_id}")
    return success_response(data=result)


@router.get("/api/lab/progress")
async def api_lab_progress(user: dict = Depends(require_login)) -> dict:
    """读取当前用户的靶场进度。"""
    from app.services.lab_progress import get_progress

    return success_response(data=get_progress(user["user_id"]))


@router.post("/api/lab/progress")
async def api_lab_progress_save(
    req: LabProgressRequest, user: dict = Depends(require_login)
) -> dict:
    """保存一关的完成进度。"""
    from app.lab import get_challenge
    from app.services.lab_progress import save_progress

    if get_challenge(req.challenge_id) is None:
        raise HTTPException(404, f"关卡不存在: {req.challenge_id}")
    data = save_progress(
        user["user_id"], req.challenge_id, guessed=req.guessed, score=req.score
    )
    return success_response(data=data)
