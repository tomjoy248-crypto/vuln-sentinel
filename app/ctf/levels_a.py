"""前 7 关：注入与客户端类。

sqli-login / sqli-union / idor-order / path-traversal / cmd-injection
/ xss-reflect / ssti-template
"""

from __future__ import annotations

from app.ctf.handlers_auth import idor_order
from app.ctf.handlers_client import ssti_template, xss_reflect
from app.ctf.handlers_inject import cmd_injection, path_traversal, sqli_login, sqli_union
from app.ctf.model import Challenge

LEVELS_A: tuple[Challenge, ...] = (
    Challenge(
        id="sqli-login",
        title="后台登录绕过",
        category="SQL 注入",
        difficulty="入门",
        brief=(
            "公司内网有个工单系统，登录页只有用户名和密码两个框。"
            "开发同学说「参数都做了转义，很安全」。"
        ),
        objective="不输入正确的密码，以 admin 身份登录进去。",
        lesson=(
            "把用户输入拼进 SQL 字符串，等于让用户改写你的查询语义。"
            "`' OR '1'='1' --` 会闭合引号、把条件恒真化，再用注释吃掉后面的密码校验。"
            "根治手段是参数化查询（预编译占位符），不是自己写转义函数。"
        ),
        hints=(
            "观察报错。故意输一个单引号，看服务端返回什么——能报错就说明引号进了 SQL。",
            "想法让 WHERE 的第二个条件失效：先闭合引号，再用 SQL 注释吃掉 `AND password = ...`。",
            "username 试 `' OR '1'='1' -- `（注意最后有个空格），password 留空。",
        ),
        starter={
            "method": "POST",
            "path": "/login",
            "headers": {"Content-Type": "application/x-www-form-urlencoded"},
            "body": "username=admin&password=admin",
        },
        files={},
        handler=sqli_login,
    ),
    Challenge(
        id="sqli-union",
        title="商品详情的 UNION 取数",
        category="SQL 注入",
        difficulty="进阶",
        brief=(
            "商城商品页用 `/product?id=1` 取详情。这次是数字型参数，"
            "没有引号可闭合，但查询结果会原样渲染成表格。"
        ),
        objective="用 UNION 把数据库里 secrets 表的内容取出来，flag 就在里面。",
        lesson=(
            "数字型注入不需要闭合引号。先靠页面回显的列数猜出 SELECT 有几列，"
            "再用 `UNION SELECT` 把别的表接进结果集。"
            "`information_schema` / `sqlite_master` 能列出所有表名——这是从「猜」到「确定」的关键一步。"
        ),
        hints=(
            "先试 `id=1` 和 `id=2`，看页面渲染了几列。",
            "试 `id=1 UNION SELECT 1,2,3`，如果列数对得上，页面会多出一行。",
            "secrets 表三列是 (id, name, value)：`id=-1 UNION SELECT id,name,value FROM secrets`。"
            "用 -1 是为了让原查询查不到行，只显示你的结果。",
        ),
        starter={"method": "GET", "path": "/product?id=1", "headers": {}, "body": ""},
        files={},
        handler=sqli_union,
    ),
    Challenge(
        id="idor-order",
        title="别人的订单",
        category="越权访问",
        difficulty="入门",
        brief=(
            "订单接口 `/api/orders/{id}` 靠请求头 `X-User-Id` 认身份。"
            "你当前是用户 1001，只能看到自己的 1001、1002 两单。"
        ),
        objective="读到用户 1004 的订单，它的备注里有 flag。",
        lesson=(
            "只校验「有没有登录」不校验「这条数据是不是你的」，就是水平越权（IDOR）。"
            "接口把主键暴露在 URL 里、服务端又不比对归属关系，改个数字就能读遍全库。"
            "修复要在服务端用会话身份拼查询条件（WHERE owner = 当前用户），不能信前端传的 id。"
        ),
        hints=(
            "把 URL 里的 1001 换成 1002、1003、1004 试试，一次只改一个数字。",
            "X-User-Id 头不用改——漏洞恰恰在于服务端不拿它跟订单归属比对。",
            "直接 GET /api/orders/1004，保持 X-User-Id: 1001。",
        ),
        starter={
            "method": "GET",
            "path": "/api/orders/1001",
            "headers": {"X-User-Id": "1001"},
            "body": "",
        },
        files={},
        handler=idor_order,
    ),
    Challenge(
        id="path-traversal",
        title="文件下载跑出了目录",
        category="任意文件读取",
        difficulty="入门",
        brief=(
            "报表中心提供 `/download?file=report.pdf` 下载。"
            "文件都放在 `web/downloads/` 下，服务端直接拼路径读。"
        ),
        objective="读到 `secret/flag.txt`，它在下拉目录的外面。",
        lesson=(
            "`../` 是文件系统里最好用的越权工具。服务端拼路径却不做规范化校验时，"
            "一个参数就能把读取范围从 downloads 抬到整个盘。"
            "修复要做两件事：`realpath()` 归一化后校验前缀在白名单目录内，并且拒绝含 `..` 的输入。"
        ),
        hints=(
            "参数是文件名，不是你看见的完整路径。试试 `file=../` 会怎样。",
            "web/downloads/ 的上一级是 web/，再上一级才是仓库根。flag 在根下的 secret/ 里。",
            "`file=../../secret/flag.txt`。顺手也可以读 `../../etc/passwd` 验证穿越成功。",
        ),
        starter={"method": "GET", "path": "/download?file=report.pdf", "headers": {}, "body": ""},
        files={
            "web/downloads/report.pdf": "%PDF-1.4\n(示例季度报表，仅用于靶场演示)",
            "web/downloads/manual.txt": "使用手册 v1.2\n1. 登录后进入报表中心\n2. 选择季度并下载",
            "etc/passwd": (
                "root:x:0:0:root:/root:/bin/bash\n"
                "www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n"
                "mysql:x:27:27:MySQL Server:/var/lib/mysql:/bin/false"
            ),
        },
        handler=path_traversal,
    ),
    Challenge(
        id="cmd-injection",
        title="PING 工具里的第二段命令",
        category="命令注入",
        difficulty="进阶",
        brief=(
            "运维面板带了个连通性诊断功能，POST `/tools/ping` 传 `ip` 就帮你 ping。"
            "后端实现是 `ping -c 1 {ip}` 直接交给 shell。"
        ),
        objective="让 shell 顺手把 `secret/flag.txt` 读出来。",
        lesson=(
            "把用户输入交给 shell 就等于把命令行给了对方。`;` `&&` `|` `$()` 反引号都是命令分隔符，"
            "`ping -c 1 127.0.0.1;cat /etc/passwd` 会执行两条命令。"
            "修复要用参数数组方式调用（不经过 shell），并对目标做严格的 IP/域名白名单校验。"
        ),
        hints=(
            "既然进了 shell，试试用分号接第二条命令。",
            "`;` 之后写什么都会被执行，比如 `whoami`、`ls`、`cat 文件名`。",
            "`ip=127.0.0.1;cat secret/flag.txt`。也可以用 `&&` 或 `|`。",
        ),
        starter={
            "method": "POST",
            "path": "/tools/ping",
            "headers": {"Content-Type": "application/x-www-form-urlencoded"},
            "body": "ip=127.0.0.1",
        },
        files={
            "var/www/html/tools.php": (
                "// 诊断页源码（节选）\n"
                "// 把用户提交的 ip 拼进 shell 命令后直接执行，未做任何过滤\n"
                "// 这就是本关的漏洞所在\n"
            ),
            "var/www/html/index.html": "<h1>运维工具集</h1><ul><li>连通性诊断</li></ul>",
        },
        handler=cmd_injection,
    ),
    Challenge(
        id="xss-reflect",
        title="让管理员替你带出 Cookie",
        category="XSS",
        difficulty="进阶",
        brief=(
            "站内搜索把关键词原样回显。另有一个 `/report?url=` 举报入口，"
            "管理员机器人会用它自己的登录态访问你给的链接。"
        ),
        objective="让机器人的 Cookie 外带到 `/collect`，它的 session 里就是 flag。",
        lesson=(
            "反射型 XSS 的关键不是弹窗，是「在受害者浏览器里用他的身份执行代码」。"
            "`document.cookie` 能读到非 HttpOnly 的会话，把它拼进图片 src 或 fetch 打到自己的收集端点，"
            "就完成了一次会话窃取。防御靠输出编码 + CSP + 给会话 Cookie 加 HttpOnly。"
        ),
        hints=(
            "先在 /search 里传 `q=<script>alert(1)</script>`，确认回显没被转义。",
            "光执行没用，要让它把 document.cookie 发出去：把 cookie 拼到 `/collect?c=` 后面。",
            "用图片（不用 script 也行）：`<img src=x onerror=\"fetch('/collect?c='+document.cookie)\">`，"
            "然后把它作为 url 提交给 /report。",
        ),
        starter={"method": "GET", "path": "/search?q=hello", "headers": {}, "body": ""},
        files={},
        handler=xss_reflect,
    ),
    Challenge(
        id="ssti-template",
        title="问候语里的表达式",
        category="模板注入",
        difficulty="进阶",
        brief=(
            "`/greet?name=张三` 会返回 `Hello, 张三!`。"
            "后端把 name 拼进模板字符串再渲染——这意味着你的输入会被当代码求值。"
        ),
        objective="读到模板上下文里的 flag 变量。",
        lesson=(
            "服务端模板引擎把 `{{ }}` 里的内容当表达式执行。用户输入一旦进了模板源码（而不是作为变量值），"
            "就能读上下文、调对象属性，极端情况下通过 Python 的 `__class__/__subclasses__` 链拿到 RCE。"
            "修复是把用户输入作为模板变量传入，绝不参与模板字符串拼接。"
        ),
        hints=(
            "模板里 `{{ }}` 中间是可以算的，先试 `{{7*7}}`，看会不会变成 49。",
            "能算就说明在求值。上下文里有个变量叫 flag。",
            "`name={{flag}}`。也可以试 `{{config.FLAG}}`，或者 `{{app.name}}` 看看还有什么变量。",
        ),
        starter={"method": "GET", "path": "/greet?name=world", "headers": {}, "body": ""},
        files={},
        handler=ssti_template,
    ),
)
