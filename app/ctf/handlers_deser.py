"""反序列化类 handler：PHP 对象注入。

漏洞成因：服务端把用户可控的字符串丢给反序列化函数，而「类名」也是
这份数据的一部分——攻击者只要填一个带危险魔术方法的类名，就能让服务端
在还原对象时替他执行动作。这里的执行面是玩具 shell，出不了虚拟层。
"""

from __future__ import annotations

import base64
import binascii

from app.ctf import phpser
from app.ctf.http import Request, Response, escape_html
from app.ctf.model import Lab, html, not_found

# 魔术方法里会执行命令的类名——真实项目里这类「运维诊断对象」很常见
_GADGET_CLASSES = {"Diag", "SystemInfo"}


def _b64_decode(text: str) -> str:
    raw = text.strip()
    pad = "=" * (-len(raw) % 4)
    try:
        return base64.b64decode(raw + pad, validate=True).decode("utf-8", errors="replace")
    except (binascii.Error, ValueError) as exc:
        raise ValueError("不是合法的 base64") from exc


def php_object_inject(req: Request, lab: Lab) -> Response:
    if req.path in ("/", "/index.html"):
        return html(
            200,
            "偏好设置中心",
            "<h1>偏好设置中心</h1>"
            "<p>语言、主题等偏好保存在 Cookie 里，刷新页面时由服务端还原。</p>"
            "<p>当前账号：guest</p>"
            "<!-- TODO(dev): 调试用的 /src/Profile.php 上线前记得删 -->",
        )

    if req.path == "/src/Profile.php":
        source = lab.vfs.get("web/src/Profile.php") or ""
        return Response(200, {"content-type": "text/plain; charset=utf-8"}, source)

    if req.path != "/preferences":
        return not_found(req.path)

    raw_cookie = req.cookies.get("profile", "")
    if not raw_cookie:
        return html(
            400,
            "缺少 Cookie",
            "<h1>400 Bad Request</h1><p>缺少 <code>profile</code> Cookie。"
            "它的值是一段 base64 编码的序列化字符串。</p>",
        )

    try:
        decoded = _b64_decode(raw_cookie)
    except ValueError as exc:
        return html(
            400,
            "Cookie 无法解码",
            f"<h1>400 Bad Request</h1><p>profile Cookie {escape_html(str(exc))}。</p>",
        )

    # 漏洞点：把 Cookie 内容直接反序列化，类名也由攻击者决定
    try:
        obj = phpser.parse(decoded)
    except phpser.PhpSerializationError as exc:
        return html(
            400,
            "反序列化失败",
            "<h1>400 反序列化失败</h1>"
            f"<p>解析器报错：<code>{escape_html(str(exc))}</code></p>"
            f"<p>解出来的明文：</p><pre>{escape_html(decoded)}</pre>",
        )

    if isinstance(obj, phpser.PhpObject):
        if obj.name in _GADGET_CLASSES:
            command = str(obj.get("cmd", "") or "")
            if not command:
                return html(
                    200,
                    "诊断对象",
                    f"<h1>{escape_html(obj.name)}</h1>"
                    "<p>对象已还原，但 <code>cmd</code> 属性是空的，什么都没执行。</p>",
                )
            output = lab.shell.run(command)
            return html(
                200,
                "诊断输出",
                f"<h1>{escape_html(obj.name)} 魔术方法执行结果</h1>"
                f"<p>还原对象时自动执行：<code>{escape_html(command)}</code></p>"
                f"<pre>{escape_html(output)}</pre>",
            )

        if obj.name == "Profile":
            return _render_profile(
                str(obj.get("lang", "zh")), str(obj.get("theme", "dark")), obj.name
            )

        return html(
            500,
            "类不存在",
            "<h1>500 Internal Server Error</h1>"
            f"<p>Warning: unserialize(): 找不到类 "
            f"<code>{escape_html(obj.name)}</code>，已还原成不完整对象。</p>"
            "<p>提示：类名必须是站点里真实存在的类。</p>",
        )

    if isinstance(obj, dict):
        return _render_profile(str(obj.get("lang", "zh")), str(obj.get("theme", "dark")), "array")

    return html(
        200,
        "偏好设置",
        f"<h1>偏好设置</h1><pre>{escape_html(str(obj))}</pre>",
    )


def _render_profile(lang: str, theme: str, kind: str) -> Response:
    return html(
        200,
        "偏好设置",
        "<h1>偏好设置</h1>"
        f"<p>还原出的类型：<code>{escape_html(kind)}</code></p>"
        f"<ul><li>语言：{escape_html(lang)}</li>"
        f"<li>主题：{escape_html(theme)}</li></ul>"
        "<p>设置已生效。</p>",
    )
