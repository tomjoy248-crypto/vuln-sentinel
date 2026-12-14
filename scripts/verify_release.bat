@echo off
rem 双击：按仓库当前版本 取包-校验-安装-跑矩阵
rem 拖一个安装包到这个文件上：直接装那个包并验
rem 产物（安装包 / 日志 / 历史）落仓库根的 .audit\，不进版本库
setlocal
rem 窗口默认 936，显式钉住输出编码，避免继承到 UTF-8 环境变量时中文变乱码
set PYTHONIOENCODING=gbk
set PYTHONUTF8=0
rem 优先用 PATH 里的 python，但它必须真能跑：Windows 的 WindowsApps\python.exe 是
rem 应用执行别名（0 字节 stub），where 能命中、执行时却弹微软商店。用 -c 探一下再定。
set "PY="
where python >nul 2>nul && python -c "import sys" >nul 2>nul && set "PY=python"
if not defined PY set "PY=C:/Users/lenovo/.workbuddy/binaries/python/versions/3.13.12/python.exe"
set SCRIPT=%~dp0verify_release.py
set ARGS=%*
rem 拖进来的第一个参数是安装包路径就转成 --local，后续参数（--no-install 等）一并带上；
rem 否则原样透传（版本号、--no-smoke 等）
if not "%~1"=="" if exist "%~1" set ARGS=--local "%~1" %2 %3 %4 %5 %6
echo ================================================
echo  Vuln Sentinel 发布验收：装包后自动复跑 33 项矩阵
echo  预计 12 到 15 分钟，别关窗口
echo ================================================
echo.
"%PY%" "%SCRIPT%" %ARGS%
set RC=%ERRORLEVEL%
echo.
if not "%RC%"=="0" echo 未全通过，退出码 %RC%，先看上面的 FAIL 行和日志路径
if not defined VS_NOPAUSE pause >nul
exit /b %RC%
