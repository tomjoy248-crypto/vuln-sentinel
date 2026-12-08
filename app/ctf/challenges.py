"""关卡总表：把前后两组关卡拼起来，并提供运行时上下文（Lab）的缓存。

拆成 levels_a / levels_b 是为了单文件别太大；这里只做汇聚，不放关卡内容。
"""

from __future__ import annotations

from dataclasses import replace
from typing import Any

from app.ctf.levels_a import LEVELS_A
from app.ctf.levels_b import LEVELS_B
from app.ctf.levels_c import LEVELS_C
from app.ctf.model import Challenge, Lab
from app.ctf.sandbox import VirtualFS
from app.ctf.sites import SITES

# 关卡定义只管判定逻辑，站点外观（首页/表单）在 sites.py 里挂上来
CHALLENGES: tuple[Challenge, ...] = tuple(
    replace(c, site=SITES.get(c.id)) for c in LEVELS_A + LEVELS_B + LEVELS_C
)

_INDEX: dict[str, Challenge] = {c.id: c for c in CHALLENGES}


def get_challenge(challenge_id: str) -> Challenge | None:
    return _INDEX.get(challenge_id)


def challenge_ids() -> list[str]:
    return [c.id for c in CHALLENGES]


def _materialize(challenge: Challenge) -> tuple[dict[str, str], str]:
    """把 ``{flag}`` 占位符替换成真实 flag，返回 (files, flag)。"""
    flag = challenge.flag
    files = {k: v.replace("{flag}", flag) for k, v in challenge.files.items()}
    files.setdefault("secret/flag.txt", flag)
    return files, flag


_LABS: dict[str, Lab] = {}


def get_lab(challenge_id: str) -> Lab | None:
    """取（或首次创建）某一关的运行时上下文。

    上传关需要跨请求保留文件，所以 Lab 按关卡缓存，只存在内存里。
    """
    challenge = get_challenge(challenge_id)
    if challenge is None:
        return None
    if challenge_id not in _LABS:
        files, flag = _materialize(challenge)
        _LABS[challenge_id] = Lab(flag=flag, vfs=VirtualFS(files))
    return _LABS[challenge_id]


def reset_labs() -> None:
    """清空所有关卡状态（测试与「重置靶场」用）。"""
    _LABS.clear()


def stats() -> dict[str, Any]:
    """按分类统计，给首页/靶场页做概览。"""
    by_category: dict[str, int] = {}
    by_difficulty: dict[str, int] = {}
    for c in CHALLENGES:
        by_category[c.category] = by_category.get(c.category, 0) + 1
        by_difficulty[c.difficulty] = by_difficulty.get(c.difficulty, 0) + 1
    return {
        "total": len(CHALLENGES),
        "by_category": by_category,
        "by_difficulty": by_difficulty,
    }
