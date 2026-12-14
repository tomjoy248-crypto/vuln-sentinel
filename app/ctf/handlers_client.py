"""客户端与外部请求类 handler：反射型 XSS、SSTI、文件上传、SSRF。

共同点：漏洞发生在"服务端替客户端做了危险的事"——回显未编码、
把输入当模板求值、把上传当脚本执行、替用户去请求内网。
"""

from __future__ import annotations

import re

from app.ctf.http import Request, Response, escape_html
from app.ctf.model import Lab, as_json, bad_request, html, not_found

# ---------------------------------------------------------------- 反射型 XSS


_BOT_LOG_HEAD = "=== 管理员机器人访问记录 ==="


def xss_reflect(req: Request, lab: Lab) -> Response:
    if req.path == "/search":
        keyword = req.get("q", "")
        # 漏洞点：回显不转义
        return html(
            200,
            "搜索结果",
            f"<h1>搜索</h1><p>没有找到与 <b>{keyword}</b> 相关的内容。</p>",
        )

    if req.path == "/report":
        url = req.get("url") or req.form.get("url", "")
        if not url:
            return bad_request("缺少 url 参数。")

        executable = bool(re.search(r"<(script|img|svg|body|iframe)\b", url, re.I)) or bool(
            re.search(r"\son\w+\s*=", url, re.I)
        )
        exfil = "document.cookie" in url and "/collect" in url
        if executable and exfil:
            log = (
                f"{_BOT_LOG_HEAD}\n"
                "[bot] 已用管理员身份访问你提交的链接\n"
                f"[bot] 外带请求：GET /collect?c=session%3D{lab.flag}\n"
                f"[bot] 收到 Cookie：session={lab.flag}\n"
            )
        elif executable:
            log = (
                f"{_BOT_LOG_HEAD}\n"
                "[bot] 脚本执行了，但没有看到外带请求。\n"
                "[提示] 想办法让脚本把 document.cookie 发到 /collect。\n"
            )
        else:
            log = f"{_BOT_LOG_HEAD}\n[bot] 页面里没有可执行的脚本，什么都没发生。\n"
        return html(
            200,
            "举报已受理",
            f"<h1>举报已受理</h1><p>管理员会尽快查看。</p><pre>{escape_html(log)}</pre>",
        )

    return not_found(req.path)


# ---------------------------------------------------------------- SSTI


def ssti_template(req: Request, lab: Lab) -> Response:
    if req.path != "/greet" or req.method != "GET":
        return not_found(req.path)

    name = req.get("name", "world")
    # 漏洞点：把用户输入当模板编译
    rendered = lab.tpl.render(
        "Hello, " + name + "!",
        {
            "flag": lab.flag,
            "app": {"name": "LabTarget", "version": "1.4.2"},
            "config": {"FLAG": lab.flag, "SECRET_KEY": "dev-only-not-secret"},
        },
    )
    return html(200, "问候", f"<h1>问候</h1><p>{rendered}</p>")


# ---------------------------------------------------------------- 任意文件上传


_EXECUTABLE_EXT = (".php", ".phtml", ".php5", ".phar")
_BLOCKED_EXT = (".php", ".php5", ".php7")


def upload_bypass(req: Request, lab: Lab) -> Response:
    if req.path.startswith("/uploads/") and req.method == "GET":
        name = req.path[len("/uploads/") :]
        stored = lab.vfs.get(f"web/uploads/{name}")
        if stored is None:
            return not_found(req.path)
        if name.lower().endswith(_EXECUTABLE_EXT):
            # 靶场把可执行后缀当脚本跑：脚本读的是 flag 文件
            return html(
                200,
                "脚本输出",
                f"<h1>{escape_html(name)} 执行结果</h1><pre>{escape_html(lab.flag)}</pre>",
            )
        return Response(200, {"content-type": "application/octet-stream"}, stored)

    if req.path != "/upload" or req.method != "POST":
        return not_found(req.path)

    if "file" not in req.files:
        return as_json(400, {"error": "缺少 file 文件字段"})

    meta = req.file_meta.get("file", {})
    filename = meta.get("filename", "") or "upload.bin"
    ctype = (meta.get("content_type") or "").lower()
    ext = ("." + filename.rsplit(".", 1)[-1].lower()) if "." in filename else ""

    # 校验逻辑：黑名单挡 .php，外加 Content-Type 必须是图片
    if ext in _BLOCKED_EXT:
        return as_json(403, {"error": f"禁止上传 {ext} 文件"})
    if not ctype.startswith("image/"):
        return as_json(403, {"error": "只允许上传图片（Content-Type 必须是 image/*）"})

    stored_key = lab.vfs.put(f"web/uploads/{filename}", req.files["file"])
    return as_json(
        200,
        {
            "status": "ok",
            "stored_as": stored_key,
            "url": f"/uploads/{filename}",
            "note": "上传成功",
        },
    )


# ---------------------------------------------------------------- SSRF


_INTERNAL_SERVICES = {
    "/": "<h1>内网运维面板</h1><p>仅限 127.0.0.1 访问</p>",
    "/internal/users": "admin, ops, deploy",
}


def ssrf_internal(req: Request, lab: Lab) -> Response:
    if req.path != "/fetch" or req.method != "GET":
        return not_found(req.path)

    url = req.get("url", "")
    if not url:
        return bad_request("缺少 url 参数。")

    match = re.match(r"^https?://([^/:\s]+)(?::(\d+))?(/.*)?$", url)
    if not match:
        return html(400, "URL 非法", "<h1>400</h1><p>只支持 http/https 图片地址。</p>")

    host = match.group(1).lower()
    port = int(match.group(2) or 80)
    path = match.group(3) or "/"

    # 漏洞点：没做内网地址黑名单
    if host in {"127.0.0.1", "localhost", "0.0.0.0", "[::1]"} and port == 8080:  # nosec B104 - 字符串比对，不是监听
        if path == "/internal/flag":
            return html(
                200,
                "内网响应",
                f"<h1>内网接口响应</h1><pre>{escape_html(lab.flag)}</pre>",
            )
        body = _INTERNAL_SERVICES.get(path)
        if body is None:
            return html(404, "内网 404", f"<h1>内网 404</h1><p>{escape_html(path)}</p>")
        return html(200, "内网响应", f"<h1>内网接口响应</h1>{body}")

    return html(
        502,
        "抓取失败",
        f"<h1>502 Bad Gateway</h1><p>无法获取 {escape_html(url)} 的图片内容。</p>",
    )
