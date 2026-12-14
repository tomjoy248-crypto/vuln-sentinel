"""装完一键复跑 33 项动作矩阵（下载 → 校验产物 → 静默装包 → 跑矩阵 → 归档）。

为什么要有这个脚本：每修一版都要「取包、装、跑矩阵、对哈希」，手工做四步容易漏——
最常见的是装了本地旧包却以为验的是新版，或者拿不到 SHA256 就没法确认装的就是发布产物。
这里把顺序钉死，并在装包前用发布资产摘要（gh release 的 sha256 digest）比对本地包。

用法（脚本在 scripts/，产物落 .audit/，后者不进仓库）：
  python scripts/verify_release.py                    # 用当前仓库版本号（src-tauri/tauri.conf.json）
  python scripts/verify_release.py 12.6.19            # 指定版本，缺包自动分片下载
  python scripts/verify_release.py 12.6.19 --no-download   # 只认本地已有的包
  python scripts/verify_release.py --local D:\\x\\Vuln-Sentinel-12.6.19-win64-setup.exe
  python scripts/verify_release.py --no-install       # 包已在机器上装好，只跑矩阵
  python scripts/verify_release.py --no-smoke         # 只做下载 + 校验 + 安装（装完先看一眼用）
双击入口：scripts\\verify_release.bat（可直接把一个安装包拖上去）

退出码：矩阵有 FAIL → 1；下载/校验/安装不通过 → 2；全 OK（含 SKIP）→ 0。
SKIP 不算失败：那几项是环境前置不够（无 finding 的扫描、demo 非管理员、无异步任务），
明细会打进日志，也在 docs/STATUS.md 里记着成因。
"""

from __future__ import annotations

import argparse
import ctypes
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = Path(__file__).resolve().parent      # 脚本与同级依赖（fetch_asset / 矩阵）
AUDIT = ROOT / ".audit"                        # 产物目录：安装包、日志、历史，git 忽略
REPO = "tomjoy248-crypto/vuln-sentinel"
PY = sys.executable
PROCESS_TERMINATE = 0x0001
INSTALL_EXE = Path(os.environ["LOCALAPPDATA"]) / "Vuln Sentinel" / "vuln-sentinel-desktop.exe"


def say(msg: str) -> None:
    print(msg, flush=True)


def die(msg: str) -> "None":
    say("[STOP] " + msg)
    raise SystemExit(2)


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest().upper()


def repo_version() -> str:
    conf = json.loads((ROOT / "src-tauri" / "tauri.conf.json").read_text(encoding="utf-8"))
    return str(conf["version"])


def release_asset(tag: str, name: str) -> tuple[int, str] | None:
    """从已发布的 release 取资产大小与 sha256 摘要；没发布或 gh 不可用就返回 None。"""
    if not shutil.which("gh"):
        return None
    proc = subprocess.run(
        ["gh", "release", "view", tag, "--repo", REPO, "--json", "assets"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    if proc.returncode != 0:
        return None
    try:
        assets = json.loads(proc.stdout or "{}").get("assets") or []
    except json.JSONDecodeError:
        return None
    for item in assets:
        if item.get("name") == name:
            digest = str(item.get("digest") or "")
            return int(item.get("size") or 0), digest.replace("sha256:", "").upper()
    return None


def procs(name: str) -> list[int]:
    out = subprocess.run(
        ["tasklist", "/FI", f"IMAGENAME eq {name}", "/FO", "CSV", "/NH"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    ).stdout
    found = []
    for line in out.splitlines():
        parts = line.strip().strip('"').split('","')
        if len(parts) > 1 and parts[1].strip().isdigit():
            found.append(int(parts[1]))
    return found


def kill_app() -> None:
    """装包前必须把桌面端和 sidecar 都关掉，否则 NSIS 覆盖不了正在占用的 exe。"""
    k32 = ctypes.windll.kernel32
    for name in ("vuln-sentinel-desktop.exe", "vuln-sentinel-backend.exe"):
        for pid in procs(name):
            handle = k32.OpenProcess(PROCESS_TERMINATE, False, pid)
            if handle:
                k32.TerminateProcess(handle, 1)
                k32.CloseHandle(handle)
                say("  已结束 %s (pid %d)" % (name, pid))
    time.sleep(2)


def fetch(version: str, asset: str, target: Path) -> Path:
    script = SCRIPTS / "fetch_asset.py"
    if not script.exists():
        die("找不到下载脚本 %s" % script)
    target.parent.mkdir(parents=True, exist_ok=True)
    say("  分片下载 v%s/%s（本机代理对大响应体会截断，必须 3 MiB 分片）" % (version, asset))
    rc = subprocess.run([PY, str(script), "v" + version, asset, str(target)],
                        cwd=str(target.parent)).returncode
    if rc != 0 or not target.exists():
        die("下载失败，rc=%d" % rc)
    return target


def file_version(path: Path) -> str:
    """读 PE 版本资源里的 FileVersion，不依赖 PowerShell（本机策略常拦）。

    判「装没装上」不能用文件 mtime：同版本重装时 NSIS 直接跳过，mtime 不变；
    反过来某些包装完 mtime 也可能被还原。版本号是唯一可信的判据。
    """
    from ctypes import Structure, byref, c_void_p, create_string_buffer, windll, wintypes

    if not path.exists():
        return ""

    class VS_FIXEDFILEINFO(Structure):
        _fields_ = [
            ("dwSignature", wintypes.DWORD), ("dwStrucVersion", wintypes.DWORD),
            ("dwFileVersionMS", wintypes.DWORD), ("dwFileVersionLS", wintypes.DWORD),
            ("dwProductVersionMS", wintypes.DWORD), ("dwProductVersionLS", wintypes.DWORD),
            ("dwFileFlagsMask", wintypes.DWORD), ("dwFileFlags", wintypes.DWORD),
            ("dwFileOS", wintypes.DWORD), ("dwFileType", wintypes.DWORD),
            ("dwFileSubtype", wintypes.DWORD), ("dwFileDateMS", wintypes.DWORD),
            ("dwFileDateLS", wintypes.DWORD),
        ]

    size = windll.version.GetFileVersionInfoSizeW(str(path), None)
    if not size:
        return ""
    buf = create_string_buffer(size)
    if not windll.version.GetFileVersionInfoW(str(path), 0, size, buf):
        return ""
    info = c_void_p()
    info_len = wintypes.UINT()
    if not windll.version.VerQueryValueW(buf, "\\", byref(info), byref(info_len)):
        return ""
    if not info.value:
        return ""
    fixed = VS_FIXEDFILEINFO.from_address(info.value)
    ms, ls = fixed.dwFileVersionMS, fixed.dwFileVersionLS
    return "%d.%d.%d.%d" % (ms >> 16, ms & 0xFFFF, ls >> 16, ls & 0xFFFF)


def same_version(installed: str, target: str) -> bool:
    """比较到前三段：12.6.18 == 12.6.18.0。"""
    def head(v: str) -> tuple[str, ...]:
        return tuple((v.split(".") + ["", "", ""])[:3])
    return bool(installed) and head(installed) == head(target)


def install(setup: Path, version: str) -> None:
    before_mtime = INSTALL_EXE.stat().st_mtime if INSTALL_EXE.exists() else 0.0
    before_ver = file_version(INSTALL_EXE)
    say("  当前已装版本：%s" % (before_ver or "读取不到"))
    say("  静默安装 %s（%s B）" % (setup.name, format(setup.stat().st_size, ",")))
    rc = subprocess.run([str(setup), "/S"], capture_output=True, text=True,
                        encoding="utf-8", errors="replace", timeout=600).returncode
    for _ in range(60):
        now = file_version(INSTALL_EXE)
        if same_version(now, version):
            changed = INSTALL_EXE.stat().st_mtime > before_mtime
            if changed:
                say("  安装完成：%s → %s（文件已替换）" % (before_ver or "无", now))
            elif same_version(before_ver, version):
                say("  已是目标版本 %s：NSIS 同版本重装会直接跳过，属正常" % now)
            else:
                say("  安装完成：%s → %s" % (before_ver or "无", now))
            return
        time.sleep(2)
    die("安装后 %s 的版本仍是 %s，不等于目标 %s（installer rc=%s）"
        % (INSTALL_EXE.name, file_version(INSTALL_EXE) or "读不到", version, rc))



def run_smoke(version: str, log: Path) -> tuple[int, dict]:
    """跑矩阵并把输出同时打到屏幕和日志，返回 (子进程退出码, 汇总字段)。"""
    script = SCRIPTS / "smoke_action_401_full.py"
    if not script.exists():
        die("找不到矩阵脚本 %s" % script)
    log.parent.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    proc = subprocess.Popen(
        [PY, str(script)], cwd=str(SCRIPTS), env=env,
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        encoding="utf-8", errors="replace", bufsize=1,
    )
    summary = {"total": 0, "ok": 0, "fail": 0, "skip": 0, "reported_version": ""}
    pattern = re.compile(r"共\s*(\d+)\s*项：OK\s*(\d+)\s*/\s*FAIL\s*(\d+)\s*/\s*SKIP\s*(\d+)")
    with open(log, "w", encoding="utf-8") as fh:
        assert proc.stdout is not None
        for line in proc.stdout:
            print(line, end="", flush=True)
            fh.write(line)
            if not summary["reported_version"]:
                hit = re.match(r"version\s+(\S+)", line.strip())
                if hit:
                    summary["reported_version"] = hit.group(1)
            hit = pattern.search(line)
            if hit:
                summary.update(total=int(hit.group(1)), ok=int(hit.group(2)),
                               fail=int(hit.group(3)), skip=int(hit.group(4)))
    proc.wait()
    return proc.returncode, summary


def append_history(row: dict) -> Path:
    path = AUDIT / "smoke-history.tsv"
    header = "time\tversion\tsize\tsha256\ttotal\tok\tfail\tskip\tlog\n"
    new = not path.exists()
    with open(path, "a", encoding="utf-8", newline="") as fh:
        if new:
            fh.write(header)
        fh.write("\t".join(str(row.get(k, "")) for k in
                           ("time", "version", "size", "sha256", "total", "ok", "fail", "skip", "log")) + "\n")
    return path


def main() -> None:
    # 别把 stdout 一律掰成 UTF-8：从 .bat 里跑时 stdout 是管道，cmd 按 936 显示，
    # 强行 UTF-8 会让所有中文变乱码。控制台能表示中文就保持原编码，只把错误字符换成问号。
    enc = (sys.stdout.encoding or "").lower().replace("-", "")
    try:
        if enc in ("utf8", "cp936", "gbk", "gb18030", "cp65001"):
            sys.stdout.reconfigure(errors="replace")
        else:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

    ap = argparse.ArgumentParser(description="装完一键复跑 33 项动作矩阵")
    ap.add_argument("version", nargs="?", help="版本号，如 12.6.19；省略则读仓库当前版本")
    ap.add_argument("--local", help="直接用本机已有的安装包路径")
    ap.add_argument("--no-download", action="store_true", help="缺包不下载，直接报错")
    ap.add_argument("--no-install", action="store_true", help="跳过安装，只跑矩阵")
    ap.add_argument("--no-smoke", action="store_true", help="只做下载、校验、安装")
    args = ap.parse_args()

    version = args.version or repo_version()
    if args.local:
        setup = Path(args.local).expanduser().resolve()
        asset = setup.name
        if not setup.exists():
            die("--local 指向的文件不存在：%s" % setup)
    else:
        asset = "Vuln-Sentinel-%s-win64-setup.exe" % version
        setup = AUDIT / asset
        if not setup.exists():
            legacy = ROOT.parent / asset
            if legacy.exists():
                setup = legacy

    say("== 目标版本 v%s ==" % version)
    stamp = datetime.now().strftime("%Y%m%d-%H%M")
    log = AUDIT / "logs" / ("smoke-%s-%s.log" % (version, stamp))

    # ---- 1/5 取包 ----
    if not setup.exists():
        if args.no_download:
            die("本地没有 %s，且指定了 --no-download" % asset)
        say("[1/5] 取包")
        fetch(version, asset, setup)
    else:
        say("[1/5] 取包：本地已有 %s" % setup)

    size = setup.stat().st_size
    digest = sha256_of(setup)
    say("       %s B，SHA256 %s" % (format(size, ","), digest))

    # ---- 2/5 校验「装的是不是发布产物」----
    say("[2/5] 校验发布资产")
    if args.local:
        say("       跳过（--local 指定的是本地包，未必对应某个 tag）")
    else:
        published = release_asset("v" + version, asset)
        if published is None:
            say("       v%s 还没发布资产（或 gh 不可用），跳过比对" % version)
        else:
            pub_size, pub_digest = published
            if pub_size and pub_size != size:
                die("大小与发布资产不一致：本地 %d / 发布 %d，装的不是同一个包" % (size, pub_size))
            if pub_digest and pub_digest != digest:
                die("SHA256 与发布资产不一致：\n  本地 %s\n  发布 %s" % (digest, pub_digest))
            say("       与发布资产一致（%s B / %s）" % (format(pub_size, ","), pub_digest[:16] + "…"))

    # ---- 3/5 安装 ----
    if args.no_install:
        say("[3/5] 安装：跳过（--no-install）")
    else:
        say("[3/5] 安装")
        kill_app()
        install(setup, version)

    if args.no_smoke:
        say("[4/5] 矩阵：跳过（--no-smoke）")
        say("[5/5] 完成：只做了取包 / 校验 / 安装")
        return

    # ---- 4/5 跑矩阵 ----
    say("[4/5] 复跑 33 项矩阵（约 12–15 分钟：矩阵自己要跑一次真扫描和一次审计）")
    rc, summary = run_smoke(version, log)

    # ---- 5/5 汇总 ----
    reported = summary.get("reported_version") or "?"
    say("")
    say("== 结果 v%s：共 %d 项，OK %d / FAIL %d / SKIP %d ==" %
        (reported, summary["total"], summary["ok"], summary["fail"], summary["skip"]))
    say("   日志：%s" % log)
    if reported not in ("?", version):
        say("   注意：页面报的版本是 %s，与目标 %s 不一致——安装可能没生效" % (reported, version))
    if summary["skip"]:
        say("   SKIP 属环境前置不够（无 finding 的扫描 / demo 非管理员 / 无异步任务），成因见 docs/STATUS.md")

    hist = append_history({
        "time": datetime.now().strftime("%Y-%m-%d %H:%M"), "version": version,
        "size": size, "sha256": digest[:16], "total": summary["total"],
        "ok": summary["ok"], "fail": summary["fail"], "skip": summary["skip"],
        "log": log.name,
    })
    say("   历史：%s" % hist)

    if summary["fail"] or rc != 0:
        say("")
        say("有 FAIL，先看日志里那几行 `[FAIL]`；矩阵脚本已经打印了失败项的提示原文。")
        raise SystemExit(1)


if __name__ == "__main__":
    main()
