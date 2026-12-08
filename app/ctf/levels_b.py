"""后 7 关：鉴权、服务端请求与业务逻辑。

weak-password / source-leak / jwt-none / ssrf-internal / logic-price
/ upload-bypass / xxe-import
"""

from __future__ import annotations

from app.ctf.handlers_auth import jwt_none, logic_price, source_leak, weak_password
from app.ctf.handlers_client import ssrf_internal, upload_bypass
from app.ctf.handlers_inject import xxe_import
from app.ctf.model import GUEST_JWT, Challenge

LEVELS_B: tuple[Challenge, ...] = (
    Challenge(
        id="weak-password",
        title="运维的控制台密码",
        category="弱口令",
        difficulty="入门",
        brief=(
            "`/admin/login` 是运维控制台，用户名固定 admin，没有验证码、没有登录锁定。"
            "据离职同事说，密码是「单词 + 字符替换」那种一眼能猜的。"
        ),
        objective="猜中密码登入控制台，拿到系统口令。",
        lesson=(
            "弱口令是投入产出比最高的攻击面：一个字典跑几分钟就完事，却等于把后台直接送人。"
            "`P@ssw0rd` 这种「看着复杂」的变形，在真实字典里排前几位，算不上加固。"
            "防御靠强口令策略 + 登录失败锁定 + 多因素认证，缺一不可。"
        ),
        hints=(
            "不用写脚本。先试最常见的几个：123456、admin、admin123、password。",
            "这类密码通常是「单词 + 字符替换」：a→@、o→0、s→$。想想 password 的常见变形。",
            "密码是 `P@ssw0rd`（大写 P，a 换成 @，o 换成 0）。",
        ),
        starter={
            "method": "POST",
            "path": "/admin/login",
            "headers": {"Content-Type": "application/x-www-form-urlencoded"},
            "body": "username=admin&password=123456",
        },
        files={},
        handler=weak_password,
    ),
    Challenge(
        id="source-leak",
        title="线上目录里的备份包",
        category="信息泄露",
        difficulty="入门",
        brief=(
            "首页看着很正常。但运维上线时习惯把整个站点打个 zip 放在根目录，"
            "而且 .git 目录也没清。"
        ),
        objective="把备份包里的数据库配置找出来，flag 在里面。",
        lesson=(
            "信息泄露是攻击链的起点：备份包、.git、.env、robots.txt 里的 Disallow 路径，"
            "都是给攻击者的地图。备份里往往连数据库口令都带，等于跳过所有正面防御。"
            "上线清单必须包含「删除备份 / 禁止访问 .git / 关掉目录索引」。"
        ),
        hints=(
            "先请求 `/robots.txt`。它经常泄露「不想被爬」的路径，而那些恰恰最值得看。",
            ".git 和备份压缩包是两个高频目标，直接猜文件名。",
            "GET `/backup.zip`，里面有个 config.php，`DB_PASSWORD` 就是 flag。"
            "顺手可以看 `/.git/HEAD` 验证 .git 也暴露了。",
        ),
        starter={"method": "GET", "path": "/", "headers": {}, "body": ""},
        files={
            "web/index.html": (
                "<!DOCTYPE html><html><head><title>站点首页</title></head><body>"
                "<h1>企业门户</h1><p>正常业务页面。</p>"
                "<!-- TODO(运维): 上线后记得删掉根目录的 backup.zip，还有 .git -->"
                "</body></html>"
            ),
            "web/robots.txt": (
                "User-agent: *\nDisallow: /backup.zip\nDisallow: /.git/\nDisallow: /admin/\n"
            ),
            "web/.git/HEAD": "ref: refs/heads/main\n",
            "web/backup.zip": (
                "[备份包内容预览 - 靶场以文本模拟压缩包]\n"
                "文件名: site-2026-11-30.tar.gz\n"
                "  index.html\n"
                "  config.php\n"
                "  uploads/\n"
                "---- config.php ----\n"
                "<?php\n"
                "define('DB_HOST', '127.0.0.1');\n"
                "define('DB_USER', 'root');\n"
                "define('DB_PASSWORD', '{flag}');\n"
                "define('APP_DEBUG', true);\n"
            ),
        },
        handler=source_leak,
    ),
    Challenge(
        id="jwt-none",
        title="把签名去掉的 token",
        category="鉴权绕过",
        difficulty="高级",
        brief=(
            "`/admin` 要求 `Authorization: Bearer <JWT>`。你的 token 里 role 是 guest，"
            "被拦在了门外。服务端用 HS256 验签——但它的实现里有个经典缺陷。"
        ),
        objective="伪造一个 role=admin 的 token 通过校验。",
        lesson=(
            "JWT 的 `alg` 字段是攻击者可控的。如果服务端「按 token 自称的算法验签」，"
            "把 alg 改成 `none` 并删掉签名，很多库会直接放行。"
            "同类问题还有 HS256/RS256 混淆（用公钥当 HMAC 密钥）。"
            "修复：服务端必须固定白名单算法，`none` 一律拒绝，且显式校验签名非空。"
        ),
        hints=(
            "JWT 是 `header.payload.signature` 三段 base64url，用 `.` 分隔。把三段分别解码看看结构。",
            "header 里的 `alg` 决定验签方式。如果把 alg 改成 `none`、签名段留空，服务端会怎么办？",
            "构造：header 写 `{\"alg\":\"none\",\"typ\":\"JWT\"}`，payload 写 "
            "`{\"user\":\"guest\",\"role\":\"admin\"}`，两段各做 base64url 编码，"
            "再拼成 `header.payload.`（末尾保留一个点、签名留空）。页面上有 Base64 工具可以直接算。",
        ),
        starter={
            "method": "GET",
            "path": "/admin",
            "headers": {"Authorization": f"Bearer {GUEST_JWT}"},
            "body": "",
        },
        files={},
        handler=jwt_none,
    ),
    Challenge(
        id="ssrf-internal",
        title="图片代理打到了内网",
        category="SSRF",
        difficulty="高级",
        brief=(
            "站点有个图片抓取接口 `/fetch?url=`，帮你把外链图片转存。"
            "内网同机的 8080 端口上跑着运维接口，外网访问不到。"
        ),
        objective="让抓取接口去访问 `http://127.0.0.1:8080/internal/flag`。",
        lesson=(
            "SSRF 的本质是「让服务器替你去请求它够得着、你够不着的地方」。"
            "云环境的 `169.254.169.254` 元数据、内网管理端口、localhost 上的未授权服务都是目标。"
            "防御要做协议与地址双重白名单，并在解析后校验真实 IP 不是私有段（防 DNS 重绑定）。"
        ),
        hints=(
            "接口只校验了「是不是 http 开头」，没校验请求最终打到哪台机器。",
            "服务端自己访问 127.0.0.1 是通的内网。想想本机上还有哪些端口在跑东西。",
            "`url=http://127.0.0.1:8080/internal/flag`。先访问 `http://127.0.0.1:8080/` 能确认面板存在。",
        ),
        starter={
            "method": "GET",
            "path": "/fetch?url=http://example.com/logo.png",
            "headers": {},
            "body": "",
        },
        files={},
        handler=ssrf_internal,
    ),
    Challenge(
        id="logic-price",
        title="一分钱的订单",
        category="业务逻辑",
        difficulty="进阶",
        brief=(
            "下单接口 `/checkout` 由前端把单价和数量一起提交给后端，"
            "后端只负责算 `总价 = 单价 × 数量` 然后发起支付。"
        ),
        objective="让这笔订单以小于 1 元的金额通过支付校验。",
        lesson=(
            "业务逻辑漏洞不在语法层，在信任边界层：金额、折扣、数量、库存这些「业务不变量」"
            "必须由服务端从可信数据源重新计算，客户端提交的价格只能用来校验、不能用来计算。"
            "负数、零、超大数、小数精度都是要单独设防的边界值。"
        ),
        hints=(
            "价格是你自己提交上去的。后端有没有拿商品库里的真实价格做比对？",
            "试试把 price 改成 0，看订单还成不成立。",
            "`price=-100&qty=1`（或者 price=0.01）。总价小于 1 就算绕过成功。",
        ),
        starter={
            "method": "POST",
            "path": "/checkout",
            "headers": {"Content-Type": "application/x-www-form-urlencoded"},
            "body": "item=机械键盘&price=499&qty=1",
        },
        files={},
        handler=logic_price,
    ),
    Challenge(
        id="upload-bypass",
        title="绕过上传校验拿 shell",
        category="文件上传",
        difficulty="高级",
        brief=(
            "头像上传接口 `/upload` 有两道校验：黑名单挡 `.php`，"
            "另外要求 Content-Type 必须是 `image/*`。上传后的文件放在 `/uploads/`。"
        ),
        objective="传一个能被当成脚本执行的文件上去，再访问它拿到 flag。",
        lesson=(
            "后缀黑名单天生打不完：`.phtml` `.php5` `.phar` `.pht` 常被 Apache 当 PHP 解析。"
            "Content-Type 由客户端声明，改一个 header 就绕过。"
            "真正的防御是「重命名 + 白名单后缀 + 存储目录禁止执行 + 内容魔数校验」。"
        ),
        hints=(
            "黑名单只挡了 `.php`。想想 Apache 下还有哪些后缀会被 PHP 解析。",
            "Content-Type 是你自己写在请求里的，改成 `image/png` 就能过第二道校验。",
            "把 filename 改成 `shell.phtml`、该 part 的 Content-Type 写成 `image/png`，"
            "发送成功后再 GET `/uploads/shell.phtml`。",
        ),
        starter={
            "method": "POST",
            "path": "/upload",
            "headers": {"Content-Type": "multipart/form-data; boundary=----lab"},
            "body": (
                "------lab\r\n"
                'Content-Disposition: form-data; name="file"; filename="avatar.png"\r\n'
                "Content-Type: image/png\r\n\r\n"
                "PNG...\r\n"
                "------lab--\r\n"
            ),
        },
        files={},
        handler=upload_bypass,
    ),
    Challenge(
        id="xxe-import",
        title="XML 导入读走了文件",
        category="XXE",
        difficulty="高级",
        brief=(
            "`/import` 接收 XML 做数据导入，响应里会回显解析到的 `<user>` 节点内容。"
            "解析器没有禁用外部实体。"
        ),
        objective="用外部实体把 `secret/flag.txt` 的内容带进 `<user>` 节点。",
        lesson=(
            "XXE 是「XML 解析器的功能被当成了攻击面」。DTD 里的外部实体能读任意文件，"
            "把协议换成 http 还能做 SSRF。"
            "修复一行就够：解析时禁用 DTD 与外部实体（Python 用 defusedxml，Java 关 FEATURE_SECURE_PROCESSING）。"
        ),
        hints=(
            "XML 的 DOCTYPE 里可以声明实体，实体的 SYSTEM 属性能指向本地文件。",
            "声明一个实体读 flag 文件，然后在 <user> 里引用它（&实体名; 的形式）。",
            "请求体写：XML 声明 + DOCTYPE 里声明 <!ENTITY 名字 SYSTEM \"file:///secret/flag.txt\">，"
            "然后用 <data><user>&名字;</user></data> 引用。",
        ),
        starter={
            "method": "POST",
            "path": "/import",
            "headers": {"Content-Type": "application/xml"},
            "body": '<?xml version="1.0"?>\n<data><user>1001</user></data>',
        },
        files={},
        handler=xxe_import,
    ),
)
