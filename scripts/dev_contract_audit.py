#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""前后端契约静态审计（dev_contract_audit.py）

用法:
    python scripts/dev_contract_audit.py                # 全量审计, 打印报告
    python scripts/dev_contract_audit.py --json out.json
    python scripts/dev_contract_audit.py --only dangling,polymorphic
    python scripts/dev_contract_audit.py --strict        # 有 HIGH 级问题时退出码 1

三类检查（都来自真实踩过的坑）:

1. dangling —— 前端调用了一个后端不存在的路径。
   12.6.7 前 `public-演示-scan` 被中文污染后前端仍在调用，线上直接 404 且样本报告卡在「扫描中」。

2. polluted —— 路由路径 / 请求键名 / 自定义头里混入中文。
   同上案例的根因：中文写进了 URL 路径。

3. polymorphic —— 同一个字段名在前后端有互相矛盾的类型假设。
   12.6.7 的 `waf` 在三条分支里分别是 str / list / None，前端按数组用 `.map()` 直接抛
   `waf.map is not a function`，整页白屏。

定位原则: 只报「静态可证」的确定性问题，不做模糊猜测；证据给到文件:行号，方便立刻核对。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Set, Tuple

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend" / "src"
BACKEND_FILES = [ROOT / "main.py"] + sorted((ROOT / "app").rglob("*.py"))

# 排除测试与构建产物
SKIP_PARTS = {"node_modules", "dist", "__pycache__", ".audit", "tests"}

CJK = re.compile(r"[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]")


@dataclass
class Issue:
    kind: str          # dangling / polluted / polymorphic
    level: str         # HIGH / MEDIUM / INFO
    title: str
    detail: str
    where: List[str] = field(default_factory=list)


# ---------------------------------------------------------------- 文件收集


def iter_files(base: Path, suffixes: Tuple[str, ...]) -> Iterable[Path]:
    if not base.exists():
        return
    for p in base.rglob("*"):
        if not p.is_file() or p.suffix not in suffixes:
            continue
        if SKIP_PARTS & set(p.parts):
            continue
        yield p


def rel_to_root(path: Path) -> str:
    """仓库内的路径给相对路径，仓库外（测试用临时目录）原样返回。"""
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def strip_js_comments(text: str) -> str:
    """把 js 注释替换成等长空白（保留换行），让匹配不会命中注释里的代码片段。

    不这样做的话，注释里写一句「原来调的是 '/api/x'」就会被当成真实请求：
    12.6.8 在 api.js 里写注释说明删掉的旧路径，审计立刻报了一条假 HIGH。
    等长替换是为了偏移量和行号保持可用。
    """
    out = list(text)
    i, n = 0, len(text)
    quote = ""
    while i < n:
        ch = text[i]
        if quote:
            if ch == "\\":
                i += 2
                continue
            if ch == quote:
                quote = ""
            i += 1
            continue
        if ch in "'\"`":
            quote = ch
            i += 1
            continue
        if ch == "/" and i + 1 < n and text[i + 1] == "/":
            j = text.find("\n", i)
            j = n if j == -1 else j
            for k in range(i, j):
                out[k] = " "
            i = j
            continue
        if ch == "/" and i + 1 < n and text[i + 1] == "*":
            j = text.find("*/", i + 2)
            j = n if j == -1 else j + 2
            for k in range(i, j):
                if out[k] != "\n":
                    out[k] = " "
            i = j
            continue
        i += 1
    return "".join(out)


def strip_py_comments(text: str) -> str:
    """同上，处理 Python 的 # 注释；字符串里的 # 不算注释。"""
    out = list(text)
    quote = ""
    i, n = 0, len(text)
    line_has_code = True
    while i < n:
        ch = text[i]
        if quote:
            if ch == "\\":
                i += 2
                continue
            if ch == quote:
                quote = ""
            i += 1
            continue
        if ch in "'\"":
            quote = ch
            i += 1
            continue
        if ch == "\n":
            i += 1
            continue
        if ch == "#":
            j = text.find("\n", i)
            j = n if j == -1 else j
            for k in range(i, j):
                out[k] = " "
            i = j
            continue
        i += 1
    return "".join(out)


# ---------------------------------------------------------------- 后端路由


ROUTE_RE = re.compile(
    r"@(?:app|router)\.(get|post|put|patch|delete)\(\s*[\"']([^\"']+)[\"']"
)

# 路由可能挂在子 router 上（prefix 拼接），这里也收集 prefix
PREFIX_RE = re.compile(r"APIRouter\([^)]*prefix\s*=\s*[\"']([^\"']+)[\"']")
INCLUDE_RE = re.compile(
    r"include_router\(\s*([A-Za-z_][\w.]*)[^)]*?(?:prefix\s*=\s*[\"']([^\"']+)[\"'])?"
)


@dataclass
class Route:
    method: str
    path: str
    file: str
    line: int

    @property
    def normalized(self) -> str:
        """把 {param} / {param:path} 统一成 *"""
        return re.sub(r"\{[^}]*\}", "*", self.path).rstrip("/") or "/"


def collect_routes() -> List[Route]:
    routes: List[Route] = []
    for f in BACKEND_FILES:
        if not f.exists():
            continue
        try:
            text = f.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        text = strip_py_comments(text)
        for m in ROUTE_RE.finditer(text):
            method, path = m.group(1).upper(), m.group(2)
            line = text.count("\n", 0, m.start()) + 1
            routes.append(Route(method, path, rel_to_root(f), line))
    return routes


# ---------------------------------------------------------------- 前端调用


# 抓 '/api/...' 字面量；允许中间有 + var + 与 ${...}
CALL_RE = re.compile(r"[\"'`](/api/[^\"'`\n]*)[\"'`]")

# 只有出现在这些调用点附近的字面量才算真实请求。
# 否则文档/示例/教学文案里的 "/api/transfer" 也会被当成调用（CSRF 演示就长这样）。
CALL_SITE_RE = re.compile(
    r"(?:fetch|authFetch|apiGet|apiPost|apiPut|apiPatch|apiDelete|apiRequest|"
    r"httpGet|httpPost|open|EventSource)\s*\(\s*$"
)
CALL_SITE_LOOSE_RE = re.compile(
    r"(?:fetch|authFetch|apiGet|apiPost|apiPut|apiPatch|apiDelete|apiRequest|EventSource)\s*\("
)
# 这些上下文说明字符串是给人看的示例，不是会真的发出去的请求
DEMO_MARK_RE = re.compile(r"&lt;|escapeHtml|innerHTML\s*=|action=|示例|攻击者")


def _is_real_call(text: str, start: int) -> bool:
    """看字面量前面是不是一个请求调用；排除 HTML/示例文案。"""
    head = text[max(0, start - 240):start]
    # 取最近一次调用标记之后的那段，避免被前面无关的调用感染
    both = list(CALL_SITE_LOOSE_RE.finditer(head))
    demo = list(DEMO_MARK_RE.finditer(head))
    if not both:
        return False
    if demo and demo[-1].end() > both[-1].end():
        return False
    return True


def normalize_frontend_call(raw: str) -> str:
    """把前端拼接表达式规整成可比较的路径模式。"""
    p = raw
    # 模板字符串插值 / 变量拼接 -> *
    p = re.sub(r"\$\{[^}]*\}", "*", p)
    # 去掉查询串与哈希
    p = p.split("?")[0].split("#")[0]
    # 'a' + x + 'b' 这类已被 CALL_RE 切碎，这里处理残留的 *
    p = re.sub(r"\*+", "*", p)
    p = re.sub(r"/+", "/", p)
    # 字面量以 '/' 结尾说明后面还接了变量: /api/report/ + id -> /api/report/*
    if p.endswith("/") and p != "/":
        return p + "*"
    return p.rstrip("/") or "/"


@dataclass
class Call:
    path: str
    file: str
    line: int
    raw: str


def collect_calls() -> List[Call]:
    calls: List[Call] = []
    for f in iter_files(FRONTEND, (".js",)):
        if ".test." in f.name:
            continue
        try:
            text = f.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        text = strip_js_comments(text)
        for m in CALL_RE.finditer(text):
            if not _is_real_call(text, m.start()):
                continue
            raw = m.group(1)
            line = text.count("\n", 0, m.start()) + 1
            calls.append(
                Call(normalize_frontend_call(raw), rel_to_root(f), line, raw)
            )
    return calls


# 路径按段匹配: 前端 * 可匹配一个或多个后端段（变量里可能带 /）
def path_matches(front: str, back: str) -> bool:
    fs, bs = front.strip("/").split("/"), back.strip("/").split("/")
    i = j = 0
    while i < len(fs) and j < len(bs):
        f, b = fs[i], bs[j]
        if f == b or b == "*":
            i += 1
            j += 1
        elif f == "*":
            # 前端这里是一个变量, 吃掉后端一段; 若后端也为 * 已在上分支处理
            return True  # 放宽: 变量处之后不再比对, 避免误报
        else:
            return False
    if i == len(fs) and j == len(bs):
        return True
    # 前端比后端短, 且前端尾段是变量 -> 视为匹配前缀资源
    return i == len(fs) and fs and fs[-1] == "*"


# ---------------------------------------------------------------- 字段类型


ARRAY_METHODS = (
    "map|forEach|filter|reduce|some|every|join|slice|push|concat|find|sort|flatMap"
)
ARRAY_USE = [
    r"\.{key}\s*\.\s*(?:" + ARRAY_METHODS + r")\s*\(",
    r"Array\.isArray\s*\(\s*[\w.]*\.{key}\s*\)",
    r"\.{key}\s*\[\s*0\s*\]",
]
STRING_USE = [
    r"\.{key}\s*\.\s*(?:trim|split|toLowerCase|toUpperCase|replace|startsWith|endsWith|indexOf)\s*\(",
]

# 只认这些「响应对象」当接收者: 本地变量/自建对象上的同名属性不算响应字段
# （result.js 里 grouped.set(label, { items: [] }) 的 bucket.items.push 就是误报来源）
PAYLOAD_RECV = (
    "data|d|res|resp|response|json|body|payload|result|results|report|scan|"
    "detail|info|item|finding|row|rec|cfg|conf|r|obj"
)
RECV_ALT = r"(?:" + PAYLOAD_RECV + r")"

ARRAY_USE_RECV = [
    r"\b" + RECV_ALT + r"\.{key}\s*\.\s*(?:" + ARRAY_METHODS + r")\s*\(",
    r"Array\.isArray\s*\(\s*" + RECV_ALT + r"\.{key}\s*\)",
    r"\b" + RECV_ALT + r"\.{key}\s*\[\s*0\s*\]",
]
STRING_USE_RECV = [
    r"\b" + RECV_ALT + r"\.{key}\s*\.\s*(?:trim|split|toLowerCase|toUpperCase|replace|startsWith|endsWith|indexOf)\s*\(",
]

# `let x = d.waf` 之后再 x.map(...) 也算把该字段当数组用
ALIAS_ASSIGN = r"(?:let|const|var)\s+([A-Za-z_]\w{2,})\s*=\s*[\w.]*\.{key}\b"
# 泛用短名不当别名，否则 el/obj/n 之类会把噪声全拉进来
ALIAS_STOP = {
    "data", "obj", "res", "raw", "tmp", "item", "items", "list", "str", "num",
    "json", "resp", "body", "text", "html", "node", "elem", "self",
}

# 后端里 "key": <形状> 赋值。单遍扫描并记录嵌套深度:
# 不记深度会把 config_examples 里的 {"nginx": "header 字符串"} 和外层 {"nginx": [...]}
# 当成同一字段，一次误报十几个「类型多态」。
TOKEN_RE = re.compile(
    r"([{}\[\]])|[\"']([A-Za-z_][\w]*)[\"']\s*:\s*([^,\n\}\)]{0,60})"
)
# schema 注解 key: Optional[List[str]] / key: str
ANN_RE = re.compile(
    r"^\s{0,12}([A-Za-z_][\w]*)\s*:\s*(Optional\[[^\]]+\]|List\[[^\]]+\]|list|dict|str|int|float|bool|Any|\|[^\n=]+)",
    re.M,
)

SHAPE_LIST = "list"
SHAPE_DICT = "dict"
SHAPE_STR = "str"
SHAPE_NUM = "num"
SHAPE_NULL = "null"


def classify_shape(expr: str) -> Optional[str]:
    e = expr.strip()
    if not e:
        return None
    if e.startswith("[") or e.startswith("list(") or e.startswith("sorted("):
        return SHAPE_LIST
    if e.startswith("{") or e.startswith("dict("):
        return SHAPE_DICT
    if e in ("None", "null"):
        return SHAPE_NULL
    if e.startswith(("'", '"', "f'", 'f"')) or e.startswith("str("):
        return SHAPE_STR
    if re.match(r"^-?\d", e) or e.startswith(("True", "False")):
        return SHAPE_NUM
    return None


@dataclass
class FieldShape:
    name: str
    shape: str
    where: str
    depth: int = 1
    route: str = ""     # 归属端点: 同文件里最近的那个 @app.xxx 路由


def collect_backend_shapes() -> Dict[str, List[FieldShape]]:
    out: Dict[str, List[FieldShape]] = {}
    for f in BACKEND_FILES:
        if not f.exists():
            continue
        try:
            text = f.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        text = strip_py_comments(text)
        rel = rel_to_root(f)
        # 端点分界: 用于把「同端点内自相矛盾」和「不同端点同名不同义」分开
        marks = [(m.start(), m.group(2)) for m in ROUTE_RE.finditer(text)]

        def route_of(offset: int) -> str:
            name = ""
            for pos, path in marks:
                if pos <= offset:
                    name = path
                else:
                    break
            return name

        depth = 0
        for m in TOKEN_RE.finditer(text):
            bracket, key, expr = m.group(1), m.group(2), m.group(3)
            if bracket:
                depth = depth + 1 if bracket in "{[" else max(0, depth - 1)
                continue
            if not key:
                continue
            shape = classify_shape(expr)
            if not shape:
                continue
            line = text.count("\n", 0, m.start()) + 1
            out.setdefault(key, []).append(
                FieldShape(key, shape, f"{rel}:{line}", depth, route_of(m.start()))
            )
        # 注解只从 schema 定义里取: main.py 里的 `results: dict[str, dict] = {}`
        # 是函数体局部变量, 当成响应字段会把「局部变量名撞字段名」算成类型多态
        if "schemas" not in f.parts and f.name != "models.py":
            continue
        for m in ANN_RE.finditer(text):
            key, ann = m.group(1), m.group(2)
            ann_l = ann.lower()
            shape = None
            if "list[" in ann_l or ann_l.strip() == "list":
                shape = SHAPE_LIST
            elif "dict" in ann_l:
                shape = SHAPE_DICT
            elif ann_l.strip() == "str":
                shape = SHAPE_STR
            elif ann_l.strip() in ("int", "float"):
                shape = SHAPE_NUM
            elif "optional[str]" in ann_l:
                shape = SHAPE_STR
            if shape:
                line = text.count("\n", 0, m.start()) + 1
                out.setdefault(key, []).append(FieldShape(key, shape, f"{rel}:{line}"))
    return out


@dataclass
class FrontUse:
    key: str
    mode: str      # array / string
    where: str


def collect_frontend_field_use() -> List[FrontUse]:
    uses: List[FrontUse] = []
    for f in iter_files(FRONTEND, (".js",)):
        if ".test." in f.name:
            continue
        try:
            text = f.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        text = strip_js_comments(text)
        rel = rel_to_root(f)

        def hit(rx: re.Pattern, key: str) -> Optional[int]:
            m = rx.search(text)
            if not m:
                return None
            return text.count("\n", 0, m.start()) + 1

        # 键从任意属性访问里抽（不留要求后面再跟一个点，否则 d.waf; 这种取法抽不到），
        # 再由下面的接收者白名单把噪声挡掉
        keys = set(re.findall(r"\.([A-Za-z_]\w{1,31})\b", text))
        for key in keys:
            k = re.escape(key)
            line = None
            for pat in ARRAY_USE_RECV:
                line = hit(re.compile(pat.replace("{key}", k)), key)
                if line:
                    uses.append(FrontUse(key, "array", f"{rel}:{line}"))
                    break
            if line:
                continue
            # 别名链路: let x = d.waf; ... x.map(
            for m in re.finditer(ALIAS_ASSIGN.replace("{key}", k), text):
                alias = m.group(1)
                if alias in ALIAS_STOP:
                    continue
                if re.search(r"\b" + re.escape(alias) + r"\s*\.\s*(?:" + ARRAY_METHODS + r")\s*\(", text):
                    a_line = text.count("\n", 0, m.start()) + 1
                    uses.append(
                        FrontUse(key, "array", f"{rel}:{a_line} (别名 {alias} 后按数组用)")
                    )
                    break
            for pat in STRING_USE_RECV:
                line = hit(re.compile(pat.replace("{key}", k)), key)
                if line:
                    uses.append(FrontUse(key, "string", f"{rel}:{line}"))
                    break
    return uses


# ---------------------------------------------------------------- 检查逻辑


def check_polluted(routes: List[Route], calls: List[Call]) -> List[Issue]:
    issues: List[Issue] = []
    for r in routes:
        if CJK.search(r.path):
            issues.append(
                Issue(
                    "polluted",
                    "HIGH",
                    f"路由路径含中文: {r.path}",
                    "URL 路径里出现中文会让调用方拼出的地址与注册地址不一致（线上表现 404）",
                    [f"{r.file}:{r.line}"],
                )
            )
    for c in calls:
        if CJK.search(c.raw):
            issues.append(
                Issue(
                    "polluted",
                    "HIGH",
                    f"前端调用路径含中文: {c.raw}",
                    "请求路径里混入中文，与后端注册的 ASCII 路径对不上",
                    [f"{c.file}:{c.line}"],
                )
            )
    return issues


def check_dangling(routes: List[Route], calls: List[Call]) -> List[Issue]:
    by_method: Dict[str, Set[str]] = {}
    any_paths: Set[str] = set()
    for r in routes:
        by_method.setdefault(r.method, set()).add(r.normalized)
        any_paths.add(r.normalized)

    # 前端路径去重, 合并证据
    grouped: Dict[str, List[Call]] = {}
    for c in calls:
        grouped.setdefault(c.path, []).append(c)

    issues: List[Issue] = []
    for path, items in sorted(grouped.items()):
        if any(path_matches(path, b) for b in any_paths):
            continue
        # 动态段过多或纯前缀的跳过（如 '/api' 本身、'/api/v1/' + 整段路径 的兜底构造）。
        # 尾段是变量的路径其静态部分无法判定，报了也只是噪声。
        if path.count("*") > 2 or path in ("/api", "/api/v1"):
            continue
        if path.strip("/").split("/")[-1] == "*":
            continue
        where = [f"{i.file}:{i.line} (raw={i.raw})" for i in items]
        issues.append(
            Issue(
                "dangling",
                "HIGH",
                f"前端调用后端没有的路径: {path}",
                "请求会拿到 404，依赖它的界面会停在加载态或空白",
                where,
            )
        )
    return issues


def check_polymorphic(shapes: Dict[str, List[FieldShape]], uses: List[FrontUse]) -> List[Issue]:
    issues: List[Issue] = []
    by_key: Dict[str, List[FrontUse]] = {}
    for u in uses:
        by_key.setdefault(u.key, []).append(u)

    for key, fs_list in sorted(shapes.items()):
        # 只比同一个嵌套层级的出现: 浅层是响应体字段, 深层往往是配置示例里的同名字符串
        min_depth = min(s.depth for s in fs_list)
        fs_list = [s for s in fs_list if s.depth == min_depth]
        distinct = {s.shape for s in fs_list}
        if len(distinct) < 2:
            continue
        fu = by_key.get(key)
        if not fu:
            continue
        modes = {u.mode for u in fu}
        dangerous = (
            (SHAPE_LIST in distinct and SHAPE_STR in distinct)
            or (SHAPE_LIST in distinct and SHAPE_NULL in distinct)
            or (SHAPE_LIST in distinct and SHAPE_DICT in distinct)
        )
        if not dangerous:
            continue

        # 同一个端点内自相矛盾 = 真契约不稳; 不同端点同名不同义 = 只是撞名
        per_route: Dict[str, Set[str]] = {}
        for s in fs_list:
            per_route.setdefault(s.route, set()).add(s.shape)
        conflicting = {r: v for r, v in per_route.items() if len(v) > 1}

        where = [f"{s.where} <- {s.shape} @{s.route}" for s in fs_list[:6]]
        where += [f"{u.where} <- 前端按 {u.mode} 用" for u in fu[:4]]
        shape_desc = "/".join(sorted(distinct))
        if conflicting:
            routes = "、".join(sorted(conflicting))
            issues.append(
                Issue(
                    "polymorphic",
                    "HIGH" if "array" in modes else "MEDIUM",
                    f"字段 {key} 在同一端点内类型不一致（{shape_desc}）: {routes}",
                    "同一端点不同分支返回不同形状，前端按数组用就会抛 TypeError",
                    where,
                )
            )
        else:
            issues.append(
                Issue(
                    "polymorphic",
                    "INFO",
                    f"字段 {key} 跨端点同名不同义（{shape_desc}）",
                    "不同接口共用一个字段名但语义不同，接新界面时容易误当成数组用",
                    where,
                )
            )
    return issues


# ---------------------------------------------------------------- 输出


LEVEL_ORDER = {"HIGH": 0, "MEDIUM": 1, "INFO": 2}


def render(issues: List[Issue], route_n: int, call_n: int) -> None:
    print(f"后端路由 {route_n} 条 / 前端调用点 {call_n} 个")
    if not issues:
        print("\n未发现确定性问题。")
        return
    issues = sorted(issues, key=lambda i: (LEVEL_ORDER.get(i.level, 9), i.kind, i.title))
    counts: Dict[str, int] = {}
    for i in issues:
        counts[i.level] = counts.get(i.level, 0) + 1
    print("结果：" + "，".join(f"{k} {v}" for k, v in sorted(counts.items(), key=lambda kv: LEVEL_ORDER.get(kv[0], 9))))
    for i in issues:
        print(f"\n[{i.level}] {i.kind} — {i.title}")
        print(f"  {i.detail}")
        for w in i.where:
            print(f"  · {w}")


def main(argv: Optional[List[str]] = None) -> int:
    ap = argparse.ArgumentParser(description="前后端契约静态审计")
    ap.add_argument("--json", help="把结果写到 JSON 文件")
    ap.add_argument(
        "--only",
        default="dangling,polymorphic,polluted",
        help="只跑指定检查, 逗号分隔",
    )
    ap.add_argument("--strict", action="store_true", help="存在 HIGH 问题时退出码 1")
    args = ap.parse_args(argv)

    wanted = {x.strip() for x in args.only.split(",") if x.strip()}
    routes, calls = collect_routes(), collect_calls()

    issues: List[Issue] = []
    if "polluted" in wanted:
        issues += check_polluted(routes, calls)
    if "dangling" in wanted:
        issues += check_dangling(routes, calls)
    if "polymorphic" in wanted:
        issues += check_polymorphic(collect_backend_shapes(), collect_frontend_field_use())

    render(issues, len(routes), len(calls))

    if args.json:
        Path(args.json).write_text(
            json.dumps(
                {
                    "routes": len(routes),
                    "calls": len(calls),
                    "issues": [asdict(i) for i in issues],
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"\nJSON 已写入 {args.json}")

    if args.strict and any(i.level == "HIGH" for i in issues):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
