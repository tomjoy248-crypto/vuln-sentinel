"""验证 interactsh 公开实例能不能真的收到底外回连。

OAST 的三条路径里，``httpjson``（自建域名）和 ``interactsh``（公开实例）都需要
外部环境配合，本地靶场（``oast_e2e_check.py``）证不了它们。这个脚本补的就是
「公开实例到底通不通」这一环：注册 → 拿到回连域名 → 自己发一次回连 → 轮询 →
按 token 归位，全链路都走真实网络。

用法::

    python scripts/oast_public_check.py
    python scripts/oast_public_check.py --servers oast.pro,oast.fun --wait 25

注意：本机 DNS 被代理接管（fake-ip）时，系统解析器给出的回连域名 IP 是假的，
所以这里统一走 DoH 拿真实 A 记录，再直连 IP + 手写 ``Host`` 头——interactsh 靠
Host 头归属记录，不看清求打到哪个 IP，这条路子等价于真实回连。
"""

from __future__ import annotations

import argparse
import asyncio
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import httpx  # noqa: E402

from app.plugins.oast import InteractshProvider, OastSession  # noqa: E402

DEFAULT_SERVERS = "oast.pro,oast.fun,oast.site,oast.online,oast.me"
DOH_ENDPOINTS = ("https://dns.alidns.com/resolve", "https://doh.pub/dns-query")


async def resolve_doh(client: httpx.AsyncClient, name: str) -> list[str]:
    """用 DoH 拿真实 A 记录，绕开本机被劫持的系统解析器。"""
    ips: list[str] = []
    for endpoint in DOH_ENDPOINTS:
        try:
            if "alidns" in endpoint:
                resp = await client.get(endpoint, params={"name": name, "type": "A"})
                data = resp.json()
                for ans in data.get("Answer") or []:
                    if ans.get("type") == 1 and ans.get("data"):
                        ips.append(str(ans["data"]))
            else:
                resp = await client.get(
                    endpoint,
                    params={"name": name, "type": "A"},
                    headers={"accept": "application/dns-json"},
                )
                data = resp.json()
                for ans in data.get("Answer") or []:
                    if ans.get("type") == 1 and ans.get("data"):
                        ips.append(str(ans["data"]))
        except Exception as exc:  # noqa: BLE001 - 一个 DoH 挂了换下一个
            print(f"  DoH {endpoint} 失败: {type(exc).__name__}")
            continue
        if ips:
            break
    return ips


async def check_one(server: str, wait_seconds: float) -> bool:
    print(f"\n=== 实例 {server} ===")
    provider = InteractshProvider(server)
    session = OastSession(provider, wait_seconds=wait_seconds, poll_interval=1.0)
    probe = session.new_probe("public_check")

    task = asyncio.create_task(session.collect())

    # 等注册完成（collect 内部会 open），注册没过就别发回连了
    deadline = time.monotonic() + 15
    while time.monotonic() < deadline and not getattr(provider, "_registered", False):
        await asyncio.sleep(0.1)
    if not provider.enabled or not getattr(provider, "_registered", False):
        print("  注册失败，实例不可用")
        task.cancel()
        return False
    print(f"  注册成功，回连域名 {probe.host}")

    async with httpx.AsyncClient(timeout=10.0, verify=False) as client:
        ips = await resolve_doh(client, probe.host)
        if not ips:
            print("  DoH 解析不到该回连域名（实例可能没配通配 DNS），直接试系统解析")
        else:
            print(f"  DoH 解析: {', '.join(ips[:3])}")

        targets = [f"http://{ip}/" for ip in ips[:2]] or [f"http://{probe.host}/"]
        for url in targets:
            try:
                resp = await client.get(url, headers={"Host": probe.host, "User-Agent": "vs-oast-check/1"})
                print(f"  发起回连 {url} -> HTTP {resp.status_code}")
            except Exception as exc:  # noqa: BLE001
                print(f"  发起回连 {url} 失败: {type(exc).__name__}")

    hits = await task
    mine = hits.get(probe.token, [])
    if mine:
        for hit in mine:
            print(f"  ✅ 收到回连 protocol={hit.protocol} remote={hit.remote} detail={hit.detail[:60]}")
        return True
    print("  ❌ 未收到回连（注册通了但记录没回来，可能是实例轮询延迟或 DNS 未通）")
    return False


async def main_async(args: argparse.Namespace) -> int:
    servers = [s.strip() for s in args.servers.split(",") if s.strip()]
    for server in servers:
        ok = await check_one(server, args.wait)
        if ok:
            print(f"\n可用实例：{server}")
            print(f"生产启用：VS_OAST_PROVIDER=interactsh VS_OAST_SERVER={server}")
            return 0
    print("\n没有实例收到回连。检查本机出口网络，或改用自建 httpjson 方案。")
    return 1


def main() -> int:
    parser = argparse.ArgumentParser(description="验证 interactsh 公开实例的回连可用性")
    parser.add_argument("--servers", default=DEFAULT_SERVERS, help="逗号分隔的实例域名，按顺序试")
    parser.add_argument("--wait", type=float, default=20.0, help="每个实例等待回连的秒数")
    args = parser.parse_args()
    return asyncio.run(main_async(args))


if __name__ == "__main__":
    raise SystemExit(main())
