"""靶场沙箱：虚拟文件系统、玩具 shell、模板求值、XML 实体展开。

这里每个"操作系统级"能力都是内存里的假实现，目的是让关卡能真实地演示
路径穿越 / 命令注入 / 模板注入 / XXE，同时保证宿主机的文件与进程毫发无伤。

设计原则：**漏洞是真的，破坏面是假的**。
"""

from __future__ import annotations

import posixpath
import re
from typing import Any


class VirtualFS:
    """纯字典文件系统。

    路径一律用 POSIX 风格。``__getitem__`` 语义的读取在虚拟根处夹紧：
    ``../../../../etc/passwd`` 会归一化成 ``etc/passwd``，读到的是关卡预先
    放进去的假 passwd，而不是真实文件。
    """

    def __init__(self, files: dict[str, str]) -> None:
        self._files = {self._norm(k): v for k, v in files.items()}

    @staticmethod
    def _norm(path: str) -> str:
        """归一化到虚拟根之下，多余的上跳被丢弃。"""
        p = str(path or "").replace("\\", "/").strip()
        p = p.split("?", 1)[0].split("#", 1)[0]
        # file:// 前缀（XXE / SSRF 会带）
        if p.startswith("file://"):
            p = p[7:]
        p = posixpath.normpath("/" + p.lstrip("/"))
        # normpath 可能留下 ../，逐段夹紧
        parts: list[str] = []
        for seg in p.split("/"):
            if seg in ("", "."):
                continue
            if seg == "..":
                if parts:
                    parts.pop()
                continue
            parts.append(seg)
        return "/".join(parts)

    def get(self, path: str) -> str | None:
        return self._files.get(self._norm(path))

    def exists(self, path: str) -> bool:
        return self._norm(path) in self._files

    def put(self, path: str, content: str) -> str:
        key = self._norm(path)
        self._files[key] = content
        return key

    def listdir(self, path: str) -> list[str]:
        base = self._norm(path)
        prefix = (base + "/") if base else ""
        seen = set()
        for key in self._files:
            if not key.startswith(prefix):
                continue
            rest = key[len(prefix) :]
            if not rest:
                continue
            seen.add(rest.split("/", 1)[0])
        return sorted(seen)


class ToyShell:
    """玩具 shell：只读命令，不 spawn 进程。

    支持 ``;`` / ``&&`` 串联和 ``|`` 管道，够演示命令注入。
    """

    _COMMANDS = (
        "cat",
        "ls",
        "id",
        "whoami",
        "uname",
        "echo",
        "pwd",
        "env",
        "head",
        "tail",
        "ping",
        "nslookup",
        "curl",
    )

    def __init__(self, vfs: VirtualFS) -> None:
        self.vfs = vfs

    def run(self, command: str) -> str:
        out: list[str] = []
        for chunk in re.split(r";|&&|\|\|", command):
            chunk = chunk.strip()
            if not chunk:
                continue
            for stage in chunk.split("|"):
                stage = stage.strip()
                if stage:
                    out.append(self._exec(stage))
        return "\n".join(x for x in out if x)

    def _exec(self, stage: str) -> str:
        argv = re.findall(r"'[^']*'|\"[^\"]*\"|\S+", stage)
        if not argv:
            return ""
        argv = [a[1:-1] if a[:1] in "'\"" else a for a in argv]
        name, args = argv[0], argv[1:]
        if name not in self._COMMANDS:
            return f"sh: {name}: command not found"
        if name == "cat":
            if not args:
                return "cat: missing operand"
            return "\n".join(self.vfs.get(a) or f"cat: {a}: No such file or directory" for a in args)
        if name == "ls":
            target = args[0] if args else ""
            items = self.vfs.listdir(target)
            return "  ".join(items) if items else f"ls: {target or '.'}: empty"
        if name == "head":
            target = args[-1]
            content = self.vfs.get(target) or ""
            return "\n".join(content.splitlines()[:10])
        if name == "tail":
            target = args[-1]
            content = self.vfs.get(target) or ""
            return "\n".join(content.splitlines()[-10:])
        if name == "echo":
            return " ".join(args)
        if name == "ping":
            target = args[-1] if args else "127.0.0.1"
            return (
                f"PING {target} ({target}) 56(84) bytes of data.\n"
                f"64 bytes from {target}: icmp_seq=1 ttl=64 time=0.042 ms\n"
                f"--- {target} ping statistics ---\n"
                "1 packets transmitted, 1 received, 0% packet loss"
            )
        if name == "nslookup":
            target = args[-1] if args else ""
            return f"Server:  10.0.0.2\nAddress: 10.0.0.2#53\n\nName: {target}\nAddress: 10.0.0.11"
        if name == "curl":
            target = args[-1] if args else ""
            return f"[curl] connected to {target} — 内网响应已丢弃（靶场不发起真实连接）"
        if name == "pwd":
            return "/var/www/html"
        if name == "id":
            return "uid=33(www-data) gid=33(www-data) groups=33(www-data)"
        if name == "whoami":
            return "www-data"
        if name == "uname":
            return "Linux lab-target 5.15.0-lab #1 SMP x86_64 GNU/Linux"
        if name == "env":
            return "PATH=/usr/local/bin:/usr/bin\nAPP_ENV=production"
        return ""


class TemplateEngine:
    """极简模板引擎：只认 ``{{ 表达式 }}``。

    用 ``eval`` 配合空 ``__builtins__``——这正是真实 SSTI 的成因：用户输入被当成
    表达式执行。为免被拿去打反射链，含 ``__`` 的表达式直接拒绝。
    """

    _TOKEN = re.compile(r"\{\{(.*?)\}\}", re.S)

    def render(self, template: str, context: dict[str, Any]) -> str:
        def _sub(match: re.Match[str]) -> str:
            expr = match.group(1).strip()
            if "__" in expr:
                return "TemplateSyntaxError: unsafe expression"
            try:
                return str(eval(expr, {"__builtins__": {}}, dict(context)))  # noqa: S307  # nosec B307 - 靶场故意暴露模板注入
            except Exception as exc:  # 模板错误要回显，这是靶场的一部分
                return f"TemplateError: {type(exc).__name__}: {exc}"

        return self._TOKEN.sub(_sub, template)


class XxeProcessor:
    """极简 XXE：展开 ``<!ENTITY name SYSTEM "file://...">``。

    不做完整 XML 解析，只做两件事：抓实体声明、把 ``&name;`` 替换成虚拟文件内容。
    够演示"外部实体读文件"，且读取目标只能是虚拟层里的路径。
    """

    _DOCTYPE = re.compile(r"<!DOCTYPE[^>]*\[(.*?)\]>", re.S)
    _ENTITY = re.compile(
        r"<!ENTITY\s+(\w+)\s+SYSTEM\s+[\"']([^\"']+)[\"']\s*>", re.S
    )
    _REF = re.compile(r"&(\w+);")

    def __init__(self, vfs: VirtualFS) -> None:
        self.vfs = vfs

    def expand(self, payload: str) -> str:
        block = self._DOCTYPE.search(payload)
        if not block:
            return payload
        entities = dict(self._ENTITY.findall(block.group(1)))
        if not entities:
            return payload

        def _sub(match: re.Match[str]) -> str:
            name = match.group(1)
            if name not in entities:
                return match.group(0)
            content = self.vfs.get(entities[name])
            return content if content is not None else f"[entity {name}: No such file]"

        body = payload.replace(block.group(0), "")
        return self._REF.sub(_sub, body)
