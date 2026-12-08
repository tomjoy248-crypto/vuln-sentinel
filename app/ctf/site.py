"""靶场的「站点外观」：让每关看起来像个真站点，而不是一堆 404。

原来每关只认精确的 method + path，别的一律 404。玩家在页面里手填路径能打，
但换成浏览器、Burp、扫描器就寸步难行——打开根路径是 404，爬虫爬到第一个
链接就断了，漏洞自然永远发现不了。

这里给关卡补一层页面的表示：

    - 根路径渲染站点首页，列出站内链接（扫描器靠这些链接爬下去）
    - 只接受 POST 的接口，GET 时渲染对应表单页（人手能填，爬虫能认出 input）
    - 其余路径仍交给 handler，行为一点没变

渲染出的 HTML 只有结构，不含任何 flag 或答案路径。
"""

from __future__ import annotations

from dataclasses import dataclass

from app.ctf.http import Response, escape_html, page

_HTML = {"content-type": "text/html; charset=utf-8"}


def _html(status: int, title: str, body: str) -> Response:
    """靶场页面响应：统一 UTF-8 HTML。"""
    return Response(status, dict(_HTML), page(title, body))


@dataclass(frozen=True)
class Form:
    """一个可提交的表单：GET 时渲染页面，POST 由 handler 处理。"""

    action: str
    method: str = "POST"
    fields: tuple[tuple[str, str], ...] = ()  # (name, label)
    title: str = ""
    intro: str = ""
    # multipart 上传要指定 enctype，否则浏览器只会发文件名文本
    enctype: str = ""
    # 需要粘贴原始 body（XML / JSON）的接口，渲染成一个文本域
    textarea: str = ""
    # 需要选文件的表单，渲染 type=file（文件名也是攻击面，得有地方填）
    file_field: str = ""


@dataclass(frozen=True)
class Site:
    """一站点的导航结构。"""

    name: str
    tagline: str = ""
    links: tuple[tuple[str, str], ...] = ()  # (href, 文案)
    forms: tuple[Form, ...] = ()


def _form_html(form: Form, site_name: str, prefix: str = "") -> str:
    # action 必须带上外部挂载前缀（/lab/<关卡>）。写成裸 "/login" 的话，浏览器
    # 和爬虫会把它解析到宿主应用的 /login 上去，表单就提交到靶场外面了。
    action = escape_html(f"{prefix}{form.action}" if prefix else form.action)
    method = "post" if form.method.upper() == "POST" else "get"
    enc = f' enctype="{escape_html(form.enctype)}"' if form.enctype else ""
    inputs = []
    if form.file_field:
        safe_file = escape_html(form.file_field)
        inputs.append(
            '<p><label>'
            "选择文件<br>"
            f'<input type="file" name="{safe_file}" id="f-{safe_file}">'
            "</label></p>"
        )
    if form.textarea:
        safe_ta = escape_html(form.textarea)
        inputs.append(
            '<p><label>'
            "请求体<br>"
            f'<textarea name="{safe_ta}" id="f-{safe_ta}" rows="8" cols="60"></textarea>'
            "</label></p>"
        )
    for name, label in form.fields:
        safe_name = escape_html(name)
        inputs.append(
            '<p><label>'
            f"{escape_html(label)}<br>"
            f'<input name="{safe_name}" id="f-{safe_name}" autocomplete="off">'
            "</label></p>"
        )
    return (
        f'<form action="{action}" method="{method}"{enc}>'
        + "".join(inputs)
        + '<p><button type="submit">提交</button></p>'
        "</form>"
    )


def render_form(form: Form, site_name: str, prefix: str = "") -> Response:
    """渲染单个表单页。"""
    title = form.title or site_name
    intro = f"<p>{escape_html(form.intro)}</p>" if form.intro else ""
    body = (
        f"<h1>{escape_html(title)}</h1>"
        f"{intro}"
        f"{_form_html(form, site_name, prefix)}"
    )
    return _html(200, title, body)


def render_home(site: Site, prefix: str = "") -> Response:
    """渲染站点首页：导航 + 所有表单入口。"""
    parts = [f"<h1>{escape_html(site.name)}</h1>"]
    if site.tagline:
        parts.append(f"<p>{escape_html(site.tagline)}</p>")

    if site.links:
        items = "".join(
            f'<li><a href="{escape_html(f"{prefix}{href}" if prefix else href)}">'
            f"{escape_html(text)}</a></li>"
            for href, text in site.links
        )
        parts.append(f"<h2>功能入口</h2><ul>{items}</ul>")

    for form in site.forms:
        parts.append(f"<h2>{escape_html(form.title or form.action)}</h2>")
        if form.intro:
            parts.append(f"<p>{escape_html(form.intro)}</p>")
        parts.append(_form_html(form, site.name, prefix))

    return _html(200, site.name, "".join(parts))


def find_form(site: Site, path: str) -> Form | None:
    """按路径找表单（用于 GET 时把接口渲染成人能填的页面）。"""
    for form in site.forms:
        if form.action == path:
            return form
    return None


def options_response(site: Site | None) -> Response:
    """OPTIONS 回应：告诉工具这个路径支持什么。"""
    allow = "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS"
    headers = {"allow": allow, "content-type": "text/plain; charset=utf-8"}
    label = site.name if site else "靶场"
    return Response(204, headers, f"{label} 支持: {allow}")
