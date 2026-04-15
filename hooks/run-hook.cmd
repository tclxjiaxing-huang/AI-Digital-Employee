: << 'CMDBLOCK'
@echo off
REM 跨平台多语言包装器，用于执行 hook 脚本。
REM Windows：由 cmd.exe 执行本批处理部分，由其查找并调用 bash。
REM Unix：Shell 将本文件当作脚本解释（: 在 bash 中为空操作）。
REM
REM Hook 脚本使用无扩展名文件名（例如 "session-start" 而非 "session-start.sh"），
REM 以免 Claude Code 在 Windows 上自动检测时给含 .sh 的命令前加 "bash" 从而干扰执行。
REM
REM 用法：run-hook.cmd <脚本名> [参数...]

if "%~1"=="" (
    echo run-hook.cmd: missing script name >&2
    exit /b 1
)

set "HOOK_DIR=%~dp0"

REM 在常见路径中尝试 Git for Windows 自带的 bash
if exist "C:\Program Files\Git\bin\bash.exe" (
    "C:\Program Files\Git\bin\bash.exe" "%HOOK_DIR%%~1" %2 %3 %4 %5 %6 %7 %8 %9
    exit /b %ERRORLEVEL%
)
if exist "C:\Program Files (x86)\Git\bin\bash.exe" (
    "C:\Program Files (x86)\Git\bin\bash.exe" "%HOOK_DIR%%~1" %2 %3 %4 %5 %6 %7 %8 %9
    exit /b %ERRORLEVEL%
)

REM 尝试 PATH 上的 bash（如用户自行安装的 Git Bash、MSYS2、Cygwin）
where bash >nul 2>nul
if %ERRORLEVEL% equ 0 (
    bash "%HOOK_DIR%%~1" %2 %3 %4 %5 %6 %7 %8 %9
    exit /b %ERRORLEVEL%
)

REM 未找到 bash 时静默退出，不报错
REM（插件仍可用，只是不会有 SessionStart 上下文注入）
exit /b 0
CMDBLOCK

# Unix：直接执行指定名称的脚本
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_NAME="$1"
shift
exec bash "${SCRIPT_DIR}/${SCRIPT_NAME}" "$@"
