"""靶场练习进度持久化。

每个用户每关一条记录。表在服务首次使用时惰性创建，兼容已有的桌面版数据库，
不需要改 main.py 的初始化流程。

只存通关状态与分数，不存扫描原始结果——靶场 fixture 是公开的，没必要占库。
"""

from __future__ import annotations

import logging
from datetime import datetime
from typing import Any

from app.db.session import get_db

logger = logging.getLogger("vuln_sentinel.lab_progress")


def _ensure_table(conn: Any) -> None:
    conn.execute(
        """CREATE TABLE IF NOT EXISTS lab_progress (
            user_id INTEGER NOT NULL,
            challenge_id TEXT NOT NULL,
            guessed INTEGER DEFAULT 0,
            score INTEGER DEFAULT 0,
            best_score INTEGER DEFAULT 0,
            completed_at TEXT,
            updated_at TEXT,
            PRIMARY KEY (user_id, challenge_id)
        )"""
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_lab_progress_user ON lab_progress(user_id)"
    )


def save_progress(
    user_id: int, challenge_id: str, *, guessed: bool = True, score: int = 0
) -> dict[str, Any]:
    """记录一关的成绩，分数只升不降（鼓励重试）。"""
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db()
    try:
        _ensure_table(conn)
        row = conn.execute(
            "SELECT best_score FROM lab_progress WHERE user_id=? AND challenge_id=?",
            (user_id, challenge_id),
        ).fetchone()
        best = max(int(row["best_score"]) if row else 0, int(score))
        conn.execute(
            """INSERT INTO lab_progress
               (user_id, challenge_id, guessed, score, best_score, completed_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(user_id, challenge_id) DO UPDATE SET
                 guessed=excluded.guessed,
                 score=excluded.score,
                 best_score=excluded.best_score,
                 completed_at=excluded.completed_at,
                 updated_at=excluded.updated_at""",
            (user_id, challenge_id, int(bool(guessed)), int(score), best, now, now),
        )
        conn.commit()
        return {
            "user_id": user_id,
            "challenge_id": challenge_id,
            "guessed": bool(guessed),
            "score": int(score),
            "best_score": best,
            "updated_at": now,
        }
    finally:
        conn.close()


def get_progress(user_id: int) -> dict[str, Any]:
    """读取用户全部关卡进度。"""
    conn = get_db()
    try:
        _ensure_table(conn)
        rows = conn.execute(
            """SELECT challenge_id, guessed, score, best_score, completed_at
               FROM lab_progress WHERE user_id=? ORDER BY challenge_id""",
            (user_id,),
        ).fetchall()
        items = [
            {
                "challenge_id": row["challenge_id"],
                "guessed": bool(row["guessed"]),
                "score": int(row["score"]),
                "best_score": int(row["best_score"]),
                "completed_at": row["completed_at"],
            }
            for row in rows
        ]
        return {
            "items": items,
            "completed": len(items),
            "average_score": round(sum(i["best_score"] for i in items) / len(items))
            if items
            else 0,
        }
    finally:
        conn.close()
