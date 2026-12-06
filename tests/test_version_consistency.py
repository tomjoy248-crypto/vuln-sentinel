"""版本标识一致性测试。

背景：仓库曾出现三处版本号并存——`main.Settings` 已 bump 到 12.1.0，
`app/core/config.AppSettings` 和 `frontend/index.html` 仍停在 12.0.2，
导致 `/api/version`、`/api/health`、报告头、SARIF 与桌面端显示不同版本。

现在后端统一从 `app/core/version.py` 取值；前端与构建清单是静态文件，
无法 import，因此用本测试把它们钉在同一个版本上。任何一处漏改都会在此失败。
"""

import json
import re
from pathlib import Path

import pytest

from app.core.version import BUILD_TIME, VERSION

ROOT = Path(__file__).resolve().parents[1]


def _read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def test_version_is_semver():
    assert re.fullmatch(r"\d+\.\d+\.\d+", VERSION), VERSION
    assert re.fullmatch(r"\d{4}-\d{2}-\d{2}", BUILD_TIME), BUILD_TIME


def test_config_and_main_settings_agree():
    """配置基类与 main.Settings 必须给出同一个版本号。"""
    from app.core.config import AppSettings

    assert AppSettings().app_version == VERSION

    import main as M

    assert M.settings.app_version == VERSION
    assert M.settings.build_time == BUILD_TIME


def test_frontend_package_json_matches():
    pkg = json.loads(_read("frontend/package.json"))
    assert pkg["version"] == VERSION


def test_frontend_index_html_matches():
    """前端源码入口的 meta 与 title 都要和版本一致。"""
    html = _read("frontend/index.html")
    assert f'name="application-version" content="{VERSION}"' in html
    assert f"<title>Vuln Sentinel {VERSION}</title>" in html


def test_served_static_index_html_matches():
    """后端实际服务的静态入口（static/index.html）必须同样一致。"""
    html = _read("static/index.html")
    assert f'name="application-version" content="{VERSION}"' in html
    assert f"<title>Vuln Sentinel {VERSION}</title>" in html


def test_tauri_conf_matches():
    conf = json.loads(_read("src-tauri/tauri.conf.json"))
    assert conf["version"] == VERSION


def test_cargo_toml_matches():
    """Cargo.toml 的 [package] version 决定安装包版本，不能和后端漂移。"""
    text = _read("src-tauri/Cargo.toml")
    match = re.search(r'^\[package\][\s\S]*?^version\s*=\s*"([^"]+)"', text, re.MULTILINE)
    assert match, "未在 src-tauri/Cargo.toml 的 [package] 段找到 version"
    assert match.group(1) == VERSION


@pytest.mark.parametrize(
    "rel",
    ["app/core/config.py", "main.py", "app/sarif.py", "app/reporting/generator.py"],
)
def test_no_hardcoded_version_literals(rel):
    """后端模块不得再硬编码版本字符串，只能引用 app.core.version.VERSION。"""
    text = _read(rel)
    # SARIF 规范版本（2.1.0）是协议常量，不属于产品版本
    allowed = {"2.1.0"}
    stale = [v for v in re.findall(r'["\'](\d+\.\d+\.\d+)["\']', text) if v not in allowed]
    assert not stale, f"{rel} 仍硬编码版本号：{sorted(set(stale))}"
