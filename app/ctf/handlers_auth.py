"""身份与鉴权类 handler：越权 IDOR、弱口令、JWT 算法绕过、备份泄露。

共同点：都是"服务端认错了人"——要么不校验归属，要么凭据太弱，
要么信任了客户端可控的算法声明。
"""

from __future__ import annotations

import json
import re

from app.ctf.http import Request, Response, parse_bearer
from app.ctf.model import Lab, as_json, b64u_decode, html, not_found

# ---------------------------------------------------------------- 越权 IDOR


_ORDERS = {
    1001: {"owner": 1001, "item": "机械键盘", "amount": 499, "remark": "顺丰到付"},
    1002: {"owner": 1001, "item": "USB 集线器", "amount": 89, "remark": "工作日送达"},
    1003: {"owner": 1002, "item": "人体工学椅", "amount": 1299, "remark": "放门口"},
    1004: {"owner": 1004, "item": "年度运维服务", "amount": 88000, "remark": ""},
}


def idor_order(req: Request, lab: Lab) -> Response:
    match = re.match(r"^/api/orders/(\d+)$", req.path)
    if not match:
        return not_found(req.path)

    caller = req.headers.get("x-user-id", "")
    if not caller:
        return as_json(401, {"error": "缺少 X-User-Id（本应携带当前登录用户）"})

    order_id = int(match.group(1))
    order = _ORDERS.get(order_id)
    if order is None:
        return as_json(404, {"error": "订单不存在"})

    # 漏洞点：只校验了"登录了"，没校验"这张单是不是你的"
    remark = order["remark"]
    if order_id == 1004:
        remark = f"内部核对口令 {lab.flag}"
    return as_json(
        200,
        {
            "order_id": order_id,
            "owner_user_id": order["owner"],
            "viewer_user_id": int(caller) if caller.isdigit() else caller,
            "item": order["item"],
            "amount": order["amount"],
            "remark": remark,
        },
    )


# ---------------------------------------------------------------- 弱口令


def weak_password(req: Request, lab: Lab) -> Response:
    if req.path != "/admin/login":
        return not_found(req.path)

    if req.method != "POST":
        return html(
            200,
            "管理登录",
            '<h1>管理登录</h1><form method="POST" action="/admin/login">'
            '<input name="username" value="admin">'
            '<input name="password" type="password">'
            "<button>登录</button></form>",
        )

    username = req.get("username", "")
    password = req.get("password", "")
    if username == "admin" and password == "P@ssw0rd":
        return html(
            200,
            "登录成功",
            f"<h1>运维控制台</h1><p>欢迎 admin。</p>"
            f"<p>系统口令：<code>{lab.flag}</code></p>",
        )
    return as_json(401, {"error": "用户名或密码错误"})


# ---------------------------------------------------------------- JWT 算法绕过


def jwt_none(req: Request, lab: Lab) -> Response:
    if req.path != "/admin":
        return not_found(req.path)

    token = parse_bearer(req.headers)
    if not token:
        return as_json(401, {"error": "缺少 Authorization: Bearer <token>"})

    parts = token.split(".")
    if len(parts) < 2:
        return as_json(401, {"error": "token 格式错误"})

    try:
        header = json.loads(b64u_decode(parts[0]))
        claims = json.loads(b64u_decode(parts[1]))
    except Exception:
        return as_json(401, {"error": "token 无法解码"})

    alg = str(header.get("alg", ""))
    if alg.lower() == "none":
        # 漏洞点：声称 alg=none 就真的不验签
        if claims.get("role") == "admin":
            return as_json(
                200,
                {
                    "user": claims.get("user"),
                    "role": "admin",
                    "flag": lab.flag,
                    "note": "服务端接受了未签名的 token",
                },
            )
        return as_json(403, {"error": "角色不足", "role": claims.get("role")})
    return as_json(403, {"error": f"不支持的算法 {alg}，或签名校验未通过"})


# ---------------------------------------------------------------- 源码 / 备份泄露


def source_leak(req: Request, lab: Lab) -> Response:
    routes = {
        "/": ("web/index.html", "text/html; charset=utf-8"),
        "/index.html": ("web/index.html", "text/html; charset=utf-8"),
        "/robots.txt": ("web/robots.txt", "text/plain; charset=utf-8"),
        "/.git/HEAD": ("web/.git/HEAD", "text/plain; charset=utf-8"),
        "/backup.zip": ("web/backup.zip", "application/zip"),
    }
    entry = routes.get(req.path)
    if entry is None:
        return not_found(req.path)
    path, ctype = entry
    content = lab.vfs.get(path) or ""
    return Response(200, {"content-type": ctype}, content)


# ---------------------------------------------------------------- 业务逻辑：价格篡改


def logic_price(req: Request, lab: Lab) -> Response:
    if req.path != "/checkout" or req.method != "POST":
        return not_found(req.path)

    raw_price = req.get("price", "")
    raw_qty = req.get("qty", "1")
    if not raw_price:
        return as_json(400, {"error": "缺少 price"})
    try:
        price = float(raw_price)
        qty = int(raw_qty)
    except ValueError:
        return as_json(400, {"error": "price/qty 必须是数字"})

    # 漏洞点：单价完全信任客户端提交值，只算了总价没做下限校验
    total = price * qty
    if total < 1:
        return as_json(
            200,
            {
                "status": "paid",
                "item": req.get("item", "未命名商品"),
                "unit_price": price,
                "qty": qty,
                "total": total,
                "receipt_flag": lab.flag,
                "note": "订单金额异常却已通过支付校验",
            },
        )
    return as_json(
        200,
        {
            "status": "paid",
            "item": req.get("item", "未命名商品"),
            "unit_price": price,
            "qty": qty,
            "total": total,
            "note": "正常订单，没有口令可给",
        },
    )
