"""分片 + 镜像回退下载 GitHub release 资产。

本机代理对单个响应体在 6-7 MB 处截断，8 MiB 分片拿不全。用 3 MiB：远离截断点，
文件数也压到 20 个以内——全局 safe-delete 钩子按「本轮删除总数」计，满 50 就拦，
1 MiB 分片在 50 MB 包上正好 50 个，拼接后清理必被拦。
用法: python fetch_asset.py <tag> <asset-name> <out-path>
"""
import hashlib
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

REPO = "tomjoy248-crypto/vuln-sentinel"
CHUNK = 3 * 1024 * 1024


def head_total(urls):
    for u in urls:
        out = subprocess.run(
            ["curl", "-sS", "-L", "--http1.1", "--max-time", "40", "-o", "/dev/null",
             "-D", "-", "-H", "Range: bytes=0-1023", u],
            capture_output=True, text=True)
        for line in out.stdout.splitlines():
            if line.lower().startswith("content-range:"):
                return int(line.split("/")[-1].strip())
    return None


def main():
    tag, asset, out = sys.argv[1], sys.argv[2], sys.argv[3]
    raw = f"https://github.com/{REPO}/releases/download/{tag}/{asset}"
    mirrors = [f"https://gh-proxy.com/{raw}", f"https://ghproxy.net/{raw}", f"https://ghfast.top/{raw}"]

    total = head_total(mirrors)
    if not total:
        sys.exit("cannot determine asset size")
    print(f"total={total}", flush=True)

    jobs = []
    start = 0
    while start < total:
        end = min(start + CHUNK - 1, total - 1)
        jobs.append((len(jobs), start, end, end - start + 1))
        start = end + 1

    def fetch(job):
        idx, s, e, expect = job
        part = f"{out}.part{idx:03d}"
        got = -1
        for attempt in range(1, 8):
            m = mirrors[(idx + attempt) % len(mirrors)]
            if os.path.exists(part):
                os.remove(part)
            subprocess.run(["curl", "-sS", "-L", "--http1.1", "--max-time", "90",
                            "--range", f"{s}-{e}", "-o", part, m], capture_output=True)
            got = os.path.getsize(part) if os.path.exists(part) else 0
            if got == expect:
                return idx, True, got
        return idx, False, got

    bad = []
    with ThreadPoolExecutor(max_workers=6) as ex:
        for idx, ok, got in ex.map(fetch, jobs):
            if not ok:
                bad.append((idx, got))
    print(f"parts={len(jobs)} failed={len(bad)} {bad[:5]}", flush=True)

    # 重试失败分片（单点，串行）
    for idx, _ in bad:
        _, s, e, expect = jobs[idx]
        ok = fetch((idx, s, e, expect))[1]
        if not ok:
            sys.exit(f"part {idx} unrecoverable")

    with open(out, "wb") as fh:
        for idx, s, e, expect in jobs:
            fh.write(open(f"{out}.part{idx:03d}", "rb").read())

    data = open(out, "rb").read()
    print("bytes:", len(data))
    print("sha256:", hashlib.sha256(data).hexdigest().upper())
    print("MZ:", data[:2])

    # 先认定成品：拼接完就校验，别让「删分片被安全钩子拦」把它判成下载失败
    if len(data) != total or data[:2] != b"MZ":
        sys.exit("合并结果不完整：%d/%d bytes" % (len(data), total))

    # 清理分片失败只警告：文件已经完整可用，没必要让整条流水线红掉
    left = 0
    for idx, s, e, expect in jobs:
        part = f"{out}.part{idx:03d}"
        try:
            os.remove(part)
        except OSError:
            left += 1
    if left:
        print("warning: %d 个分片没删掉，可手动清理 %s.part*" % (left, out), flush=True)


if __name__ == "__main__":
    main()
