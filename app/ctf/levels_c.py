"""新增关卡：反序列化、NoSQL 注入、批量赋值、重置令牌可预测。

四关都不依赖新增第三方库，执行面仍然限制在虚拟沙箱内。
"""

from __future__ import annotations

import base64

from app.ctf.handlers_deser import php_object_inject
from app.ctf.handlers_misc import mass_assignment, nosql_inject, reset_token
from app.ctf.model import Challenge

# 起始 Cookie：base64 后的偏好设置数据（数组类型，没有对象注入的空间）
_PREFS = 'a:2:{s:4:"lang";s:2:"zh";s:5:"theme";s:4:"dark";}'
_PREFS_COOKIE = base64.b64encode(_PREFS.encode()).decode()

_PROFILE_SOURCE = """<?php
// lib/Profile.php —— 上线清单里漏掉的一个调试类
//
// 用户偏好设置：Cookie 里放 base64 后的序列化数据，服务端取出后还原。

class Profile {
    public $lang = 'zh';
    public $theme = 'dark';

    public function load($cookie) {
        $raw = base64_decode($cookie);
        return unserialize($raw);   // 用户可控的序列化数据
    }
}

// 运维在线诊断时用的对象：还原时 __wakeup 会自动执行 cmd 属性的命令
class Diag {
    public $cmd;
    public function __wakeup() {
        return shell_run($this->cmd);
    }
}

class SystemInfo {
    public $cmd;
    public function __wakeup() {
        return shell_run($this->cmd);
    }
}
"""

LEVELS_C: tuple[Challenge, ...] = (
    Challenge(
        id="php-object-inject",
        title="Cookie 里的对象",
        category="反序列化",
        difficulty="高级",
        brief=(
            "偏好设置中心把语言、主题存在 Cookie `profile` 里，值是 base64 后的序列化字符串，"
            "服务端取出后反序列化还原。这个站点用 PHP 写，而且上线时没清理调试类。"
        ),
        objective="让服务端在还原对象时替你执行一条命令，把 `secret/flag.txt` 读出来。",
        lesson=(
            "反序列化漏洞的关键不是「能不能构造数据」，而是「数据里的类名由谁决定」。"
            "只要攻击者能指定类名，项目里任何一个带 `__wakeup` / `__destruct` / `__toString` "
            "的类都会变成执行入口（POP 链）。"
            "防御：不要反序列化不可信数据（改用 JSON）、强制签名校验、"
            "升级依赖到修复版本，并清理生产环境里的调试类。"
        ),
        hints=(
            "先把 Cookie 的值 base64 解码，你会看到 `a:2:{s:4:\"lang\";...}` 这种 PHP 序列化格式。"
            "`a` 是数组，`O` 是对象，`s` 是字符串，后面的数字是长度。",
            "首页 HTML 注释里留了个路径：`/src/Profile.php`。去把源码要下来，"
            "看看哪个类在「还原对象」时会自动执行东西。",
            "构造对象：`O:4:\"Diag\":1:{s:3:\"cmd\";s:19:\"cat secret/flag.txt\";}`——"
            "`Diag` 是 4 个字符、属性名 `cmd` 是 3 个字符、命令 19 个字符（长度必须精确）。"
            "整串 base64 后作为 profile Cookie 发给 `/preferences`。页面上有编码工具可以直接算。",
        ),
        starter={
            "method": "GET",
            "path": "/preferences",
            "headers": {"Cookie": "profile=" + _PREFS_COOKIE},
            "body": "",
        },
        files={
            "web/index.html": (
                "<!DOCTYPE html><html><head><title>偏好设置中心</title></head><body>"
                "<h1>偏好设置中心</h1><p>语言、主题等偏好保存在 Cookie 里。</p>"
                "<!-- TODO(dev): 调试用的 /src/Profile.php 上线前记得删 -->"
                "</body></html>"
            ),
            "web/src/Profile.php": _PROFILE_SOURCE,
        },
        handler=php_object_inject,
    ),
    Challenge(
        id="nosql-inject",
        title="对象形式的查询条件",
        category="NoSQL 注入",
        difficulty="进阶",
        brief=(
            "移动端登录接口 `/api/v2/login` 收 JSON，服务端把整个请求体直接当作查询条件，"
            "丢给文档数据库去匹配用户。admin 的口令没人知道。"
        ),
        objective="不猜口令，让查询条件自己「匹配上」管理员。",
        lesson=(
            "SQL 注入拼的是字符串，NoSQL 注入拼的是**对象**："
            "客户端把 `{\"$ne\": null}` 这种操作符塞进值里，服务端原样当查询用，"
            "`password != null` 就恒为真。"
            "防御：对请求体的类型做严格校验（该是字符串就必须是字符串），"
            "拒绝以 `$` 开头的键，禁止把整个请求体摊平进查询。"
        ),
        hints=(
            "先正常登录一次（alice / alice2025），看响应结构。"
            "注意服务端没有任何字段白名单——它是把 JSON 整个当条件用的。",
            "Mongo 的查询条件里 `{\"$ne\": null}` 表示「字段不等于 null」，"
            "把它放进 password 的值里会怎样？",
            "请求体：`{\"username\":{\"$ne\":null},\"password\":{\"$ne\":null}}`，"
            "两个条件都恒真，会把 admin 文档一起查出来。",
        ),
        starter={
            "method": "POST",
            "path": "/api/v2/login",
            "headers": {"Content-Type": "application/json"},
            "body": '{"username":"alice","password":"alice2025"}',
        },
        files={},
        handler=nosql_inject,
    ),
    Challenge(
        id="mass-assignment",
        title="资料里多出来的字段",
        category="越权访问",
        difficulty="入门",
        brief=(
            "`/api/users/me` 支持 PATCH 改资料。后端图省事，把请求体整个 merge 进用户记录，"
            "只挡了 id 和 username 两个字段。"
        ),
        objective="把自己的角色改成管理员，拿到控制台口令。",
        lesson=(
            "批量赋值（Mass Assignment）是「便利 API」的常见副作用："
            "框架把请求体自动绑定到模型，开发者忘了声明**哪些字段可写**，"
            "于是 role / is_admin / balance 这些敏感字段也能被客户端直接写。"
            "防御：用显式的可写字段白名单（DTO / serializer fields），"
            "服务端侧的角色只能由管理员接口修改。"
        ),
        hints=(
            "先 GET 一下 `/api/users/me`，看看用户记录里都有哪些字段。",
            "PATCH 的请求体会被整个合并进记录。你提交的字段里，有没有哪个不该由你自己改？",
            "`{\"nickname\":\"小林\",\"role\":\"admin\"}` 发给 `PATCH /api/users/me`，"
            "响应里的 admin_console_note 就是 flag。",
        ),
        starter={
            "method": "PATCH",
            "path": "/api/users/me",
            "headers": {"Content-Type": "application/json"},
            "body": '{"nickname":"小林"}',
        },
        files={},
        handler=mass_assignment,
    ),
    Challenge(
        id="reset-token",
        title="猜出来的重置令牌",
        category="鉴权绕过",
        difficulty="进阶",
        brief=(
            "找回密码接口会给当前账号发一个重置令牌，调试模式下令牌还会回显在响应里。"
            "服务端只校验令牌「格式对不对」，不校验它是发给谁的。"
        ),
        objective="伪造管理员的令牌，重置 admin 口令。",
        lesson=(
            "令牌类漏洞几乎都出在「可预测」上：固定盐、自增 ID、时间戳、"
            "或者直接 base64 用户名。攻击者拿到一个自己的令牌就能反推规律，"
            "再横向伪造别人的。"
            "防御：令牌必须是密码学随机（至少 128 bit）、一次性、带过期时间、"
            "服务端存哈希并与用户绑定，校验时同时校验归属。"
        ),
        hints=(
            "先 GET `/forgot-password?user=alice`，把返回的令牌 base64 解码，看里面是什么。",
            "解码后是 `alice:lab-2026` 这种「用户名 + 固定盐」的结构——"
            "既然规律已知，换成 admin 自己算一个就行。",
            "`admin:lab-2026` 做 base64 是 `YWRtaW46bGFiLTIwMjY=`。"
            "把它作为 token、随便设个 6 位以上的新口令，POST 到 `/reset-password`。",
        ),
        starter={
            "method": "GET",
            "path": "/forgot-password?user=alice",
            "headers": {},
            "body": "",
        },
        files={},
        handler=reset_token,
    ),
)
