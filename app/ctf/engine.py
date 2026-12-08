"""靶场引擎：把玩家构造的请求分发到虚拟靶场服务，并判定 flag。

只做三件事：列举关卡、执行一次请求、校验 flag。所有"漏洞"都在
``challenges.py`` 的 handler 里，本模块不掺业务逻辑。
"""

from __future__ import annotations

from typing import Any

from app.ctf.challenges import CHALLENGES, get_challenge, get_lab, reset_labs
from app.ctf.http import Request, Response
from app.ctf.site import find_form, options_response, render_form, render_home

# 玩家手写的请求体允许长一点（要贴 multipart / XML），但也得有个上限
MAX_BODY = 64 * 1024
MAX_PATH = 2048


class CtfError(Exception):
    """靶场层面的可预期错误（关卡不存在、请求过大等）。"""


def list_challenges() -> list[dict[str, Any]]:
    return [c.public() for c in CHALLENGES]


def get_challenge_public(challenge_id: str) -> dict[str, Any] | None:
    challenge = get_challenge(challenge_id)
    return challenge.public() if challenge else None


def dispatch(
    challenge_id: str,
    *,
    method: str = "GET",
    path: str = "/",
    headers: dict[str, str] | None = None,
    body: str = "",
    prefix: str = "",
) -> Response:
    """在指定关卡里执行一次请求，返回原始响应。"""
    challenge = get_challenge(challenge_id)
    if challenge is None:
        raise CtfError(f"关卡不存在: {challenge_id}")

    if len(body) > MAX_BODY:
        raise CtfError(f"请求体过大（上限 {MAX_BODY // 1024} KB）")
    if len(path) > MAX_PATH:
        raise CtfError(f"请求路径过长（上限 {MAX_PATH} 字符）")

    lab = get_lab(challenge_id)
    if lab is None:
        raise CtfError(f"关卡未初始化: {challenge_id}")

    req = Request(
        method=(method or "GET").upper(),
        path=path or "/",
        headers=dict(headers or {}),
        body=body or "",
    )

    # 站点外观层：不影响 handler 的业务判定，只补上「人能看懂、爬虫能爬」的页面
    site = challenge.site
    if site is not None:
        if req.method == "OPTIONS":
            return options_response(site)
        if req.method in ("GET", "HEAD"):
            form = find_form(site, req.path)
            # 只接受别的 method 的接口，GET 时渲染表单（人手能填、爬虫能认 input）
            if form is not None and form.method.upper() not in ("GET", "HEAD"):
                return render_form(form, site.name, prefix)

    try:
        response = challenge.handler(req, lab)
    except Exception as exc:  # 靶场自己崩了也要给玩家一个可读的报错
        return Response(
            500,
            {"content-type": "text/plain; charset=utf-8"},
            f"靶场内部错误：{type(exc).__name__}: {exc}",
        )

    # handler 不认识的根路径，回落到站点首页：让「访问根域名」有东西可看
    if (
        site is not None
        and response.status == 404
        and req.path == "/"
        and not (req.query or req.form)
    ):
        return render_home(site, prefix)
    return response


def submit_flag(challenge_id: str, candidate: str) -> dict[str, Any]:
    """校验玩家提交的 flag。只做整串精确匹配（去空白）。"""
    challenge = get_challenge(challenge_id)
    if challenge is None:
        raise CtfError(f"关卡不存在: {challenge_id}")

    expected = challenge.flag
    given = (candidate or "").strip()
    correct = given == expected
    return {
        "challenge_id": challenge_id,
        "correct": correct,
        # 只有答对才回显答案，否则等于把答案告诉答错的人
        "flag": expected if correct else "",
        "lesson": challenge.lesson,
        "objective": challenge.objective,
    }


def get_hints(challenge_id: str, level: int = 1) -> dict[str, Any]:
    """按级返回提示。玩家可以一级一级要，前面的提示会一起给。"""
    challenge = get_challenge(challenge_id)
    if challenge is None:
        raise CtfError(f"关卡不存在: {challenge_id}")

    total = len(challenge.hints)
    used = max(0, min(int(level), total))
    return {
        "challenge_id": challenge_id,
        "level": used,
        "total": total,
        "hints": list(challenge.hints[:used]),
        "has_more": used < total,
    }


def get_lesson(challenge_id: str) -> dict[str, Any]:
    challenge = get_challenge(challenge_id)
    if challenge is None:
        raise CtfError(f"关卡不存在: {challenge_id}")
    return {"challenge_id": challenge_id, "lesson": challenge.lesson}


def reset(challenge_id: str | None = None) -> None:
    """重置靶场状态。上传关会积累文件，重做时需要清掉。"""
    reset_labs()
