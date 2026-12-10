# -*- coding: utf-8 -*-
"""scripts/dev_contract_audit.py 的判定边界测试。

这个脚本的价值全在「报得准」：太松就把 config_examples 里的同名字符串当成字段多态，
一次误报十几个；太紧就会漏掉 `public-演示-scan` 那种 404。所以每个关闭误报的规则
都要有测试钉住，否则下次改正则很容易把它改哑。
"""

import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

import dev_contract_audit as audit  # noqa: E402


# ---------------------------------------------------------------- 前端路径规整


class TestNormalizeFrontendCall:
    def test_plain_path(self):
        assert audit.normalize_frontend_call("/api/ai/status") == "/api/ai/status"

    def test_query_string_dropped(self):
        assert audit.normalize_frontend_call("/api/alerts?limit=20") == "/api/alerts"

    def test_trailing_slash_means_variable(self):
        # '/api/report/' + id 是拼接, 尾部的动态段不能丢掉, 否则会误报 404
        assert audit.normalize_frontend_call("/api/report/") == "/api/report/*"
        assert audit.normalize_frontend_call("/api/share/") == "/api/share/*"

    def test_template_interpolation(self):
        assert (
            audit.normalize_frontend_call("/api/fix-tickets/${id}/timeline")
            == "/api/fix-tickets/*/timeline"
        )


class TestPathMatches:
    def test_variable_segment_matches_param(self):
        assert audit.path_matches("/api/report/*", "/api/report/*")

    def test_wrong_literal_does_not_match(self):
        # 12.6.7 的真实 bug: 中文污染的路径与注册路径对不上
        assert not audit.path_matches("/api/public-演示-scan", "/api/public-demo-scan")

    def test_ai_status_dangling_is_caught(self):
        # 12.6.8 的真实 bug: /api/ai-status 与 /api/ai/status 差一个斜杠
        assert not audit.path_matches("/api/ai-status", "/api/ai/status")


# ---------------------------------------------------------------- 调用点识别


class TestRealCallFilter:
    def test_fetch_is_a_call(self):
        text = "const r = await fetch('/api/ai/status');"
        start = text.index("/api/")
        assert audit._is_real_call(text, start)

    def test_api_helper_is_a_call(self):
        text = "export function aiStatus() { return apiGet('/api/ai/status'); }"
        start = text.index("/api/")
        assert audit._is_real_call(text, start)

    def test_demo_markup_is_not_a_call(self):
        # CSRF 演示文案里就有 /api/transfer, 那不是真请求
        text = (
            "'<form action=\"' + escapeHtml(target) + '/api/transfer\" method=\"POST\">'"
        )
        start = text.index("/api/")
        assert not audit._is_real_call(text, start)


# ---------------------------------------------------------------- 形状判定


class TestClassifyShape:
    @pytest.mark.parametrize(
        "expr,expected",
        [
            ("[]", audit.SHAPE_LIST),
            ("[1, 2]", audit.SHAPE_LIST),
            ("{}", audit.SHAPE_DICT),
            ("None", audit.SHAPE_NULL),
            ('"cloudflare"', audit.SHAPE_STR),
            ("f'{x}'", audit.SHAPE_STR),
            ("0", audit.SHAPE_NUM),
            ("some_var)", None),
        ],
    )
    def test_shapes(self, expr, expected):
        assert audit.classify_shape(expr) == expected


# ---------------------------------------------------------------- 三类检查


def _routes(*spec):
    return [audit.Route(m, p, "main.py", i + 1) for i, (m, p) in enumerate(spec)]


def _calls(*spec):
    return [
        audit.Call(audit.normalize_frontend_call(p), "frontend/src/x.js", i + 1, p)
        for i, p in enumerate(spec)
    ]


class TestDangling:
    def test_missing_route_reported(self):
        issues = audit.check_dangling(_routes(("GET", "/api/ai/status")), _calls("/api/ai-status"))
        assert len(issues) == 1
        assert issues[0].kind == "dangling"
        assert issues[0].level == "HIGH"

    def test_present_route_not_reported(self):
        issues = audit.check_dangling(_routes(("GET", "/api/ai/status")), _calls("/api/ai/status"))
        assert issues == []

    def test_param_route_matches_concrete_call(self):
        routes = _routes(("GET", "/api/report/{scan_id}"))
        assert audit.check_dangling(routes, _calls("/api/report/")) == []

    def test_prefix_build_not_reported(self):
        # '/api/v1/' + 整段路径 的兜底构造无法静态判定, 不报
        issues = audit.check_dangling(_routes(("GET", "/api/ai/status")), _calls("/api/v1/"))
        assert issues == []


class TestPolluted:
    def test_chinese_route_reported(self):
        issues = audit.check_polluted(_routes(("POST", "/api/public-演示-scan")), [])
        assert len(issues) == 1
        assert issues[0].kind == "polluted"

    def test_chinese_in_call_reported(self):
        issues = audit.check_polluted([], _calls("/api/public-演示-scan"))
        assert len(issues) == 1

    def test_clean_paths_silent(self):
        issues = audit.check_polluted(
            _routes(("POST", "/api/public-demo-scan")), _calls("/api/public-demo-scan")
        )
        assert issues == []


class TestPolymorphic:
    def _shapes(self, *spec):
        """spec: (key, shape, depth, route)"""
        out = {}
        for key, shape, depth, route in spec:
            out.setdefault(key, []).append(
                audit.FieldShape(key, shape, f"main.py:{depth}", depth, route)
            )
        return out

    def _uses(self, key, mode="array"):
        return [audit.FrontUse(key, mode, "frontend/src/pages/home.js:1")]

    def test_same_route_conflict_is_high(self):
        shapes = self._shapes(
            ("waf", audit.SHAPE_LIST, 1, "/api/scan"),
            ("waf", audit.SHAPE_STR, 1, "/api/scan"),
        )
        issues = audit.check_polymorphic(shapes, self._uses("waf"))
        assert len(issues) == 1
        assert issues[0].level == "HIGH"

    def test_cross_route_same_name_is_info(self):
        # stats 与 scan 都有 findings, 但一个是汇总字典一个是列表: 撞名, 不是契约问题
        shapes = self._shapes(
            ("findings", audit.SHAPE_LIST, 1, "/api/scan"),
            ("findings", audit.SHAPE_DICT, 1, "/api/stats/history"),
        )
        issues = audit.check_polymorphic(shapes, self._uses("findings"))
        assert len(issues) == 1
        assert issues[0].level == "INFO"

    def test_nested_config_example_ignored(self):
        # config_examples 里 {"nginx": "add_header ..."} 与外层 {"nginx": [...]} 不同层
        shapes = self._shapes(
            ("nginx", audit.SHAPE_LIST, 1, "/api/fix"),
            ("nginx", audit.SHAPE_STR, 3, "/api/fix"),
        )
        assert audit.check_polymorphic(shapes, self._uses("nginx")) == []

    def test_no_frontend_use_no_report(self):
        shapes = self._shapes(
            ("waf", audit.SHAPE_LIST, 1, "/api/scan"),
            ("waf", audit.SHAPE_STR, 1, "/api/scan"),
        )
        assert audit.check_polymorphic(shapes, []) == []

    def test_null_and_list_conflict_flagged(self):
        shapes = self._shapes(
            ("waf", audit.SHAPE_LIST, 1, "/api/scan"),
            ("waf", audit.SHAPE_NULL, 1, "/api/scan"),
        )
        assert len(audit.check_polymorphic(shapes, self._uses("waf"))) == 1


class TestFrontendFieldUse:
    """用 tmp_path 而不是 tests/ 放临时 js: 脚本会跳过 tests 目录, 写在里面等于空跑。"""

    @staticmethod
    def _uses_from(tmp_path, monkeypatch, text):
        (tmp_path / "page.js").write_text(text, encoding="utf-8")
        monkeypatch.setattr(audit, "FRONTEND", tmp_path)
        return audit.collect_frontend_field_use()

    def test_local_bucket_items_not_treated_as_payload(self, tmp_path, monkeypatch):
        # result.js 里 grouped.set(label, { items: [] }) 之后 bucket.items.push(...)
        # 的 items 是本地建的桶, 不是响应字段
        text = (
            "grouped.set(label, { label, items: [] });\n"
            "const bucket = grouped.get(label);\n"
            "bucket.items.push(finding);\n"
        )
        uses = self._uses_from(tmp_path, monkeypatch, text)
        assert not any(u.key == "items" and u.mode == "array" for u in uses)

    def test_payload_waf_map_is_detected(self, tmp_path, monkeypatch):
        text = "const names = data.waf.map(function (w) { return w.name; });\n"
        uses = self._uses_from(tmp_path, monkeypatch, text)
        assert any(u.key == "waf" and u.mode == "array" for u in uses)

    def test_alias_then_forEach_detected(self, tmp_path, monkeypatch):
        # 12.6.7 的真实写法: let waf = d.waf; 之后 waf.forEach(...)
        text = "let waf = d.waf;\nwaf.forEach(function (w) { render(w); });\n"
        uses = self._uses_from(tmp_path, monkeypatch, text)
        assert any(u.key == "waf" and u.mode == "array" for u in uses)

    def test_string_use_detected(self, tmp_path, monkeypatch):
        text = "const name = data.waf.trim();\n"
        uses = self._uses_from(tmp_path, monkeypatch, text)
        assert any(u.key == "waf" and u.mode == "string" for u in uses)


class TestCommentStripping:
    """注释里提到路径是常事（说明「原来调的是 xx」），不该被当成真实请求。

    12.6.8 自己就踩了：在 api.js 写注释解释删掉的旧路径，审计立刻报了一条假 HIGH。
    """

    def test_strip_preserves_length_and_lines(self):
        text = "a('/api/x')\n// '/api/y'\n/* '/api/z' */\nb();\n"
        out = audit.strip_js_comments(text)
        assert len(out) == len(text)
        assert out.count("\n") == text.count("\n")

    def test_line_comment_removed(self):
        text = "apiPost('/api/ai-advisor', {});\n// 旧写法调的是 '/api/ai-status'\n"
        out = audit.strip_js_comments(text)
        assert "/api/ai-advisor" in out
        assert "/api/ai-status" not in out

    def test_block_comment_removed(self):
        text = "/* /api/legacy */\nfetch('/api/real');\n"
        out = audit.strip_js_comments(text)
        assert "/api/legacy" not in out
        assert "/api/real" in out

    def test_slashes_in_string_kept(self):
        # 'http://x' 里的 // 不是注释，不能把后面整行吃掉
        text = "const u = 'http://example.com/a'; apiGet('/api/real');\n"
        out = audit.strip_js_comments(text)
        assert "example.com/a" in out
        assert "/api/real" in out

    def test_python_hash_comment_removed(self):
        text = 'x = {"waf": []}\n# 旧的： "waf": "cloudflare"\ny = 1\n'
        out = audit.strip_py_comments(text)
        assert '"waf": []' in out
        assert 'cloudflare' not in out

    def test_commented_call_not_collected(self, tmp_path, monkeypatch, capsys):
        (tmp_path / "a.js").write_text(
            "// 旧路径是 '/api/ai-status'\napiGet('/api/ai/status');\n", encoding="utf-8"
        )
        monkeypatch.setattr(audit, "FRONTEND", tmp_path)
        calls = audit.collect_calls()
        assert [c.path for c in calls] == ["/api/ai/status"]


class TestEndToEnd:
    def test_main_returns_zero_without_strict(self, capsys):
        assert audit.main([]) == 0

    def test_json_output_written(self, tmp_path):
        out = tmp_path / "contract.json"
        audit.main(["--json", str(out)])
        import json

        data = json.loads(out.read_text(encoding="utf-8"))
        assert data["routes"] > 100
        assert data["calls"] > 50
        assert "issues" in data


class TestDuplicates:
    """同一个端点在前端有两套实现。

    真实背景：api.js 是后抽出来的统一封装，但页面里的老代码没搬完。
    main.js 至今保留一整套本地 getToken/authFetch，且和 api.js 的行为不同
    （本地版没有多 base 候选与连接重试）。两边都能改的时候，改错一份就白改。
    """

    API = (
        "export function foo(x) { return apiGet('/api/foo?x=' + x); }\n"
        "export function bar() { return apiGet('/api/bar'); }\n"
    )

    def _run(self, tmp_path, monkeypatch, api_src, pages):
        src = tmp_path / "src"
        src.mkdir()
        (src / "api.js").write_text(api_src, encoding="utf-8")
        for name, body in pages.items():
            (src / name).write_text(body, encoding="utf-8")
        monkeypatch.setattr(audit, "FRONTEND", src)
        monkeypatch.setattr(audit, "API_FILE", src / "api.js")
        return audit.check_duplicates()

    def test_unused_export_is_reported(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {"a.js": "import { foo } from './api.js';\nfoo(1);\n"},
        )
        dead = [i for i in issues if "没有任何调用方" in i.title]
        assert len(dead) == 1
        assert "bar()" in dead[0].title

    def test_used_export_not_reported(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {"a.js": "import { foo, bar } from './api.js';\nfoo(1); bar();\n"},
        )
        assert not [i for i in issues if "没有任何调用方" in i.title]

    def test_test_file_import_counts_as_used(self, tmp_path, monkeypatch):
        # setConnectBudget 只被 api.test.js 用；那是活封装，不能当死代码删掉
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {"api.test.js": "import { foo, bar } from './api.js';\n"},
        )
        assert not [i for i in issues if "没有任何调用方" in i.title]

    def test_multiline_import_with_alias(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {"a.js": "import {\n  foo as f,\n  bar\n} from './api.js';\nf(1); bar();\n"},
        )
        assert not [i for i in issues if "没有任何调用方" in i.title]

    def test_same_name_local_function_is_duplicate(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {
                "a.js": (
                    "import { bar } from './api.js';\n"
                    "function bar() { return 1; }\n"
                    "bar();\n"
                )
            },
        )
        dup = [i for i in issues if "有两套 bar" in i.title]
        assert len(dup) == 1
        assert dup[0].level == "MEDIUM"
        assert any("真遮蔽" in w for w in dup[0].where)

    def test_alias_local_function_still_duplicate(self, tmp_path, monkeypatch):
        # profile.js 就是这种写法: import { loadAlerts as apiLoadAlerts } 再自己写 loadAlerts
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {
                "a.js": (
                    "import { foo as apiFoo } from './api.js';\n"
                    "function foo() { return apiFoo(1); }\n"
                )
            },
        )
        dup = [i for i in issues if "有两套 foo" in i.title]
        assert len(dup) == 1
        assert dup[0].level == "MEDIUM"

    def test_bypass_reported_when_imported(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {
                "a.js": (
                    "import { foo } from './api.js';\n"
                    "apiGet('/api/foo?x=2');\n"
                )
            },
        )
        byp = [i for i in issues if "却仍直连" in i.title]
        assert len(byp) == 1
        assert "/api/foo" in byp[0].title
        assert byp[0].level == "INFO"

    def test_bypass_not_reported_without_import(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {"a.js": "apiGet('/api/foo?x=2');\n"},
        )
        assert not [i for i in issues if "却仍直连" in i.title]

    def test_bypass_ignores_comment(self, tmp_path, monkeypatch):
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {
                "a.js": (
                    "import { foo } from './api.js';\n"
                    "// 以前是 apiGet('/api/foo')\n"
                    "foo(1);\n"
                )
            },
        )
        assert not [i for i in issues if "却仍直连" in i.title]

    def test_no_high_level(self, tmp_path, monkeypatch):
        # 这三类不会让线上直接报错；给 HIGH 会让 --strict 在 CI 里误挡发布
        issues = self._run(
            tmp_path, monkeypatch, self.API,
            {
                "a.js": (
                    "import { foo } from './api.js';\n"
                    "function foo() { return 1; }\n"
                    "apiGet('/api/foo?x=3');\n"
                )
            },
        )
        assert issues
        assert all(i.level != "HIGH" for i in issues)

    def test_allowlisted_name_is_skipped(self, tmp_path, monkeypatch):
        # 页面按钮入口被 onclick 钉死名字，改名会打断 HTML；这类显式豁免
        src = tmp_path / "src"
        src.mkdir()
        (src / "api.js").write_text(self.API, encoding="utf-8")
        (src / "a.js").write_text(
            "import { bar } from './api.js';\nfunction foo() { return 1; }\n",
            encoding="utf-8",
        )
        monkeypatch.setattr(audit, "FRONTEND", src)
        monkeypatch.setattr(audit, "API_FILE", src / "api.js")
        rel = audit.rel_to_root(src / "a.js").replace("\\", "/")
        monkeypatch.setitem(audit.DUP_ALLOWED, ("foo", rel), "onclick 引用")
        monkeypatch.setattr(audit, "ALLOWED_HITS", [])

        issues = audit.check_duplicates()

        assert not [i for i in issues if "有两套 foo" in i.title]
        assert audit.ALLOWED_HITS == [f"foo @ {rel} — onclick 引用"]


class TestAllowlistIntegrity:
    """白名单只能登记真实存在的同名实现，否则会变成永久静音的垃圾桶。"""

    def test_every_entry_still_matches_a_real_function(self):
        missing = []
        for (name, rel), _reason in audit.DUP_ALLOWED.items():
            path = audit.ROOT / rel
            if not path.exists():
                missing.append(f"{rel} 文件不存在")
                continue
            code = audit.strip_js_comments(
                path.read_text(encoding="utf-8", errors="replace")
            )
            if not re.search(
                r"(?:^|\n)[ \t]*(?:export\s+)?(?:async\s+)?function\s+"
                + re.escape(name)
                + r"\s*\(",
                code,
            ):
                missing.append(f"{rel} 里已没有 function {name}()")
        assert not missing, "白名单过期（函数已改名/删除，条目应同步清理）：" + "; ".join(missing)


class TestCallTailJoin:
    """`'/api/x/' + id + '/verify'` 必须拼成 /api/x/*/verify。

    只按首个字面量取路径时，它会被当成 /api/x/*，于是与 GET /api/x/{id}
    的同名封装比对成「同一端点」，报出假的「绕过封装」。
    """

    def test_tail_with_variable_and_literal(self):
        text = "apiPost('/api/fix-tickets/' + id + '/verify', {});"
        m = audit.CALL_RE.search(text)
        raw = m.group(1) + audit._extend_tail(text, m.end())
        assert audit.normalize_frontend_call(raw) == "/api/fix-tickets/*/verify"

    def test_no_tail(self):
        text = "apiGet('/api/history');"
        m = audit.CALL_RE.search(text)
        assert audit._extend_tail(text, m.end()) == ""

    def test_tail_stops_at_identifier(self):
        # 后面接的是变量而不是字面量时不该无限吞
        text = "apiGet('/api/trend?limit=' + days);"
        m = audit.CALL_RE.search(text)
        assert audit._extend_tail(text, m.end()) == ""

    def test_query_string_still_dropped(self):
        text = "apiGet('/api/alerts' + '?limit=20');"
        m = audit.CALL_RE.search(text)
        raw = m.group(1) + audit._extend_tail(text, m.end())
        assert audit.normalize_frontend_call(raw) == "/api/alerts"
