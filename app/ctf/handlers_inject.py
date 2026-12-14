"""注入类关卡 handler：SQL 注入（登录绕过 / UNION）、命令注入、任意文件读取。

共同点：都是"用户输入被当成语法的一部分"——SQL 语法、shell 语法、路径语法。
"""

from __future__ import annotations

import re
import sqlite3

from app.ctf.http import Request, Response, escape_html
from app.ctf.model import Lab, as_json, bad_request, html, not_found

# ---------------------------------------------------------------- SQL 注入：登录绕过


def sqli_login(req: Request, lab: Lab) -> Response:
    if req.path != "/login" or req.method != "POST":
        return not_found(req.path)

    username = req.get("username")
    password = req.get("password")
    sql = (
        "SELECT id, username, role FROM users "  # nosec B608 - CTF 靶场故意保留字符串拼接注入点
        f"WHERE username = '{username}' AND password = '{password}'"
    )
    conn = sqlite3.connect(":memory:")
    try:
        conn.execute(
            "CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT)"
        )
        conn.executemany(
            "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
            [
                ("admin", "S3cure!Passw0rd#2026", "admin"),
                ("alice", "alice2025", "user"),
            ],
        )
        rows = conn.execute(sql).fetchall()
    except sqlite3.Error as exc:
        return html(
            500,
            "数据库错误",
            "<h1>500 Internal Server Error</h1>"
            f"<p>SQL 执行失败：<code>{escape_html(str(exc))}</code></p>"
            f"<p>实际语句：</p><pre>{escape_html(sql)}</pre>",
        )
    finally:
        conn.close()

    if not rows:
        return html(401, "登录失败", "<h1>登录失败</h1><p>用户名或密码错误。</p>")

    who = ", ".join(f"{r[1]}({r[2]})" for r in rows)
    if any(r[2] == "admin" for r in rows):
        body = (
            "<h1>管理后台</h1>"
            f"<p>欢迎，{escape_html(who)}</p>"
            f"<p>后台配置备份口令：<code>{lab.flag}</code></p>"
        )
    else:
        body = f"<h1>个人中心</h1><p>欢迎，{escape_html(who)}</p><p>普通用户没有后台口令。</p>"
    return html(200, "登录成功", body)


# ---------------------------------------------------------------- SQL 注入：UNION 取数


def sqli_union(req: Request, lab: Lab) -> Response:
    if req.path != "/product" or req.method != "GET":
        return not_found(req.path)

    pid = req.get("id", "1")
    if not pid:
        return bad_request("缺少 id 参数。")

    # 数字型注入点：id 被直接拼进 SQL
    sql = f"SELECT id, name, price FROM products WHERE id = {pid}"  # nosec B608 - 靶场故意保留数字型注入点
    conn = sqlite3.connect(":memory:")
    try:
        conn.execute("CREATE TABLE products (id INTEGER, name TEXT, price REAL)")
        conn.executemany(
            "INSERT INTO products VALUES (?, ?, ?)",
            [(1, "机械键盘", 499.0), (2, "人体工学椅", 1299.0), (3, "USB 集线器", 89.0)],
        )
        conn.execute("CREATE TABLE secrets (id INTEGER, name TEXT, value TEXT)")
        conn.execute("INSERT INTO secrets VALUES (1, 'internal_flag', ?)", (lab.flag,))
        rows = conn.execute(sql).fetchall()
    except sqlite3.Error as exc:
        return html(
            500,
            "数据库错误",
            "<h1>500 Internal Server Error</h1>"
            f"<p>SQL 执行失败：<code>{escape_html(str(exc))}</code></p>"
            f"<p>实际语句：</p><pre>{escape_html(sql)}</pre>",
        )
    finally:
        conn.close()

    if not rows:
        return html(404, "商品不存在", f"<h1>商品不存在</h1><p>id={escape_html(pid)}</p>")

    items = "".join(
        f"<tr><td>{escape_html(str(r[0]))}</td>"
        f"<td>{escape_html(str(r[1]))}</td>"
        f"<td>{escape_html(str(r[2]))}</td></tr>"
        for r in rows
    )
    return html(
        200,
        "商品详情",
        '<h1>商品详情</h1><table border="1" cellpadding="6">'
        "<tr><th>ID</th><th>名称</th><th>价格</th></tr>"
        f"{items}</table>",
    )


# ---------------------------------------------------------------- 任意文件读取


def path_traversal(req: Request, lab: Lab) -> Response:
    if req.path != "/download" or req.method != "GET":
        return not_found(req.path)

    name = req.get("file", "")
    if not name:
        return bad_request("缺少 file 参数。")

    # 漏洞点：拼完直接读，没有做任何规范化校验
    target = f"web/downloads/{name}"
    content = lab.vfs.get(target)
    if content is None:
        return not_found(target)
    return Response(
        200,
        {
            "content-type": "application/octet-stream",
            "content-disposition": f'attachment; filename="{name.split("/")[-1]}"',
        },
        content,
    )


# ---------------------------------------------------------------- 命令注入


def cmd_injection(req: Request, lab: Lab) -> Response:
    if req.path != "/tools/ping" or req.method != "POST":
        return not_found(req.path)

    ip = req.get("ip", "")
    if not ip:
        return bad_request("缺少 ip 参数。")

    # 漏洞点：用户输入直接拼进 shell 命令
    command = f"ping -c 1 {ip}"
    output = lab.shell.run(command)
    return html(
        200,
        "诊断结果",
        f"<h1>连通性诊断</h1><p>执行命令：<code>{escape_html(command)}</code></p>"
        f"<pre>{escape_html(output)}</pre>",
    )


# ---------------------------------------------------------------- XXE


def xxe_import(req: Request, lab: Lab) -> Response:
    if req.path != "/import" or req.method != "POST":
        return not_found(req.path)

    payload = req.body
    if not payload.strip():
        return as_json(400, {"error": "请求体为空，需要 XML"})

    # 漏洞点：展开外部实体后再解析
    expanded = lab.xxe.expand(payload)
    match = re.search(r"<user>(.*?)</user>", expanded, re.S)
    if match is None:
        return as_json(400, {"error": "缺少 <user> 节点"})

    value = match.group(1).strip()
    return html(
        200,
        "导入结果",
        f"<h1>导入成功</h1><p>解析到的用户：</p><pre>{escape_html(value)}</pre>",
    )
