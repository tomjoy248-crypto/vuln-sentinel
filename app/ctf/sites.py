"""每关的站点外观。

关卡定义（``levels_*.py``）只管业务判定，这里只管"这个站点长什么样"：首页有
哪些入口、哪个路径是个表单。分开写的好处是改外观不用碰判定逻辑。

为什么要补这层：没有外观时，除起始请求以外的路径一律 404。人手在页面里填
method/path 能打，但换成浏览器、Burp、扫描器就完全走不动——打开根路径是
404、爬虫在第一跳就断、表单永远发现不了。补上之后每一关都是个能点得动的
小站点，外部工具才跑得起来。
"""

from __future__ import annotations

from app.ctf.site import Form, Site

_FORM = "application/x-www-form-urlencoded"
_MULTI = "multipart/form-data"

SITES: dict[str, Site] = {
    # ---------------------------------------------------------------- SQL 注入
    "sqli-login": Site(
        name="工单系统",
        tagline="内部工单与任务跟踪",
        forms=(
            Form(
                action="/login",
                fields=(("username", "用户名"), ("password", "密码")),
                title="登录",
                intro="使用工号登录，登录后可提交与查看工单。",
                enctype=_FORM,
            ),
        ),
    ),
    "sqli-union": Site(
        name="商品中心",
        tagline="商品详情与库存查询",
        links=(
            ("/product?id=1", "商品 1：机械键盘"),
            ("/product?id=2", "商品 2：显示器"),
            ("/product?id=3", "商品 3：鼠标"),
        ),
    ),
    # ---------------------------------------------------------------- 越权
    "idor-order": Site(
        name="订单服务",
        tagline="订单查询接口",
        links=(
            ("/api/orders/1001", "我的订单 1001"),
            ("/api/orders/1002", "我的订单 1002"),
        ),
    ),
    "mass-assignment": Site(
        name="用户中心",
        tagline="资料修改接口",
        links=(("/api/users/me", "我的资料"),),
    ),
    # ---------------------------------------------------------------- 文件 / 命令
    "path-traversal": Site(
        name="报表下载",
        tagline="月度报表文件下载",
        links=(
            ("/download?file=report.pdf", "下载 report.pdf"),
            ("/download?file=notice.txt", "下载 notice.txt"),
        ),
    ),
    "cmd-injection": Site(
        name="运维工具箱",
        tagline="常用网络诊断命令",
        forms=(
            Form(
                action="/tools/ping",
                fields=(("ip", "目标地址"),),
                title="Ping 测试",
                intro="输入 IP 或域名，服务端执行 ping 后返回结果。",
                enctype=_FORM,
            ),
        ),
    ),
    "upload-bypass": Site(
        name="头像上传",
        tagline="个人头像替换",
        forms=(
            Form(
                action="/upload",
                title="上传头像",
                intro="仅接受图片文件，上传后可在 /uploads/ 下访问。",
                enctype=_MULTI,
                file_field="file",
            ),
        ),
    ),
    # ---------------------------------------------------------------- 客户端
    "xss-reflect": Site(
        name="知识库搜索",
        tagline="站内全文检索",
        links=(
            ("/search?q=键盘", "搜索：键盘"),
            ("/search?q=显示器", "搜索：显示器"),
        ),
        forms=(
            Form(
                action="/report",
                # 这个接口本身用 GET（url 走 query），声明成 POST 会把正常请求
                # 短路成表单页，标准解法就打不到了
                method="GET",
                fields=(("url", "问题页面链接"),),
                title="反馈问题",
                intro="把有问题的页面链接提交给管理员，管理员会打开查看。",
                enctype=_FORM,
            ),
        ),
    ),
    "ssti-template": Site(
        name="问候语生成",
        tagline="给访客生成个性化问候",
        links=(
            ("/greet?name=world", "问候 world"),
            ("/greet?name=访客", "问候 访客"),
        ),
    ),
    # ---------------------------------------------------------------- 认证
    "weak-password": Site(
        name="运维控制台",
        tagline="仅限运维人员登录",
        forms=(
            Form(
                action="/admin/login",
                fields=(("username", "账号"), ("password", "密码")),
                title="登录",
                intro="账号由运维组统一分配。",
                enctype=_FORM,
            ),
        ),
    ),
    "jwt-none": Site(
        name="管理后台",
        tagline="需要登录态才能访问",
        links=(("/admin", "进入后台"),),
    ),
    "reset-token": Site(
        name="账号中心",
        tagline="找回密码",
        links=(("/forgot-password?user=alice", "找回 alice 的密码"),),
        forms=(
            Form(
                action="/reset-password",
                fields=(("token", "重置令牌"), ("new_password", "新密码")),
                title="设置新密码",
                intro="令牌由系统发送到绑定邮箱，有效期 30 分钟。",
                enctype=_FORM,
            ),
        ),
    ),
    # ---------------------------------------------------------------- 服务端请求
    "ssrf-internal": Site(
        name="图片代理",
        tagline="把外部图片抓回来缓存",
        links=(
            ("/fetch?url=http://example.com/logo.png", "抓取 example.com 的图片"),
        ),
    ),
    # ---------------------------------------------------------------- 业务逻辑
    "logic-price": Site(
        name="结算页",
        tagline="确认订单并支付",
        forms=(
            Form(
                action="/checkout",
                fields=(("item", "商品"), ("price", "单价"), ("qty", "数量")),
                title="确认订单",
                intro="价格由页面带入，提交后服务端按提交值扣款。",
                enctype=_FORM,
            ),
        ),
    ),
    # ---------------------------------------------------------------- 解析类
    "xxe-import": Site(
        name="数据导入",
        tagline="批量导入用户数据（XML）",
        forms=(
            Form(
                action="/import",
                title="导入 XML",
                intro="以 application/xml 提交，body 为待导入的 XML 文档。",
                textarea="xml",
            ),
        ),
    ),
    "nosql-inject": Site(
        name="登录接口 v2",
        tagline="新版账号登录（JSON）",
        forms=(
            Form(
                action="/api/v2/login",
                title="登录",
                intro='以 application/json 提交 {"username": "...", "password": "..."}。',
                textarea="json",
            ),
        ),
    ),
    "php-object-inject": Site(
        name="偏好设置",
        tagline="语言与主题",
        links=(("/preferences", "我的偏好"),),
    ),
    # source-leak 自己的 handler 就返回完整首页，不需要外观层
}
