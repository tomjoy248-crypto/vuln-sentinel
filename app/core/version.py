"""运行时版本标识的唯一来源。

后端所有面向用户/接口/报告/SARIF 的版本号都必须从这里取，不允许再写字符串
字面量。此前 `config.AppSettings` 停在 12.0.2，而 `main.Settings` 已 bump 到
12.1.0，同一个进程里 `/api/version`、`/api/health`、报告头和 SARIF 会给出
互相矛盾的版本。

前端版本不由此模块注入（静态资源无法 import Python），因此
`tests/test_version_consistency.py` 负责校验 `frontend/package.json`、
`frontend/index.html`、`src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml`
与本模块一致。
"""

from __future__ import annotations

VERSION = "12.6.13"

#: 发行/构建日期，随版本 bump 一并更新。
BUILD_TIME = "2026-12-10"

__all__ = ["VERSION", "BUILD_TIME"]
