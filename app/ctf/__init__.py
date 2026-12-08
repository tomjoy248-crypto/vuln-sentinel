"""真 CTF 靶场：本地虚拟化的漏洞服务 + 玩家自己构造 payload 打靶。

与旧的"勾选检测器输出"范式彻底不同：这里的判分标准是**你有没有拿到 flag**，
而不是"你有没有抄全扫描器的结论"。玩家在页面的请求构造器里改参数、试 payload，
服务端用真实解析器（真 sqlite、真路径归一化、真模板求值、真 XML 实体展开）
处理请求，打穿了才返回 flag。

安全边界（重要）：

* 文件系统是**纯字典虚拟层**，任何路径（含 ``../../..``）只在字典里查，
  永远碰不到真实磁盘。路径穿越在虚拟根处被夹紧，读到的是假的 /etc/passwd。
* 命令注入走**玩具 shell**，只实现 cat/ls/id/whoami 等只读命令，不 spawn 任何进程。
* SSRF 只访问**虚拟内网服务**，不发起任何 socket 连接。
* 模板求值用 ``eval`` + 空 ``__builtins__``，并禁止任何含 ``__`` 的表达式，
  既能演示"模板注入读到上下文变量"，又拿不到 Python 反射链。
* 上传落盘也只写进虚拟层。

即：所有"漏洞"都真实存在，但副作用全部落在内存字典里，不会触及宿主机。
"""

from app.ctf.engine import (
    dispatch,
    get_challenge,
    get_hints,
    list_challenges,
    reset,
    submit_flag,
)
from app.ctf.http import Request, Response

__all__ = [
    "Request",
    "Response",
    "dispatch",
    "get_challenge",
    "get_hints",
    "list_challenges",
    "reset",
    "submit_flag",
]
