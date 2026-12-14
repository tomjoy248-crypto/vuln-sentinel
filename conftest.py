import builtins
import os
from pathlib import Path

# 大量用例直接用 demo / demo123 登录，但这个账号只在 SEED_DEMO_USER=1 时才会由
# init_db() 预置（这是产品行为：生产环境不自动建弱口令示例账号）。
# 过去靠「别的测试文件先跑过并注册了它」蒙对顺序——单跑某个文件（例如 CI 的
# python 3.12/3.13 兼容子集）就全部 401。测试不该依赖执行顺序。
os.environ.setdefault("SEED_DEMO_USER", "1")

_real_open = builtins.open


def _utf8_open(file, mode="r", *args, **kwargs):
    if "b" in mode:
        return _real_open(file, mode, *args, **kwargs)
    if "encoding" not in kwargs:
        kwargs["encoding"] = "utf-8"
    if "errors" not in kwargs:
        kwargs["errors"] = "strict"
    return _real_open(file, mode, *args, **kwargs)


builtins.open = _utf8_open


_original_path_open = Path.open


def _path_open(self, mode="r", *args, **kwargs):
    if "b" in mode:
        return _original_path_open(self, mode, *args, **kwargs)
    if "encoding" not in kwargs:
        kwargs["encoding"] = "utf-8"
    if "errors" not in kwargs:
        kwargs["errors"] = "strict"
    return _original_path_open(self, mode, *args, **kwargs)


Path.open = _path_open
