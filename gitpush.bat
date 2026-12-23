@echo off
chcp 65001 >nul
set "msg="
set /p msg=请输入提交备注：
if not defined msg (
    echo 备注不能为空！
    pause
    exit /b
)
git add .
git commit -m "%msg%"
git push
echo.
echo ✅ 执行完毕
pause
