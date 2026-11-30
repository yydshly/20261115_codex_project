@echo off
chcp 65001 >nul
pushd "%~dp0"
echo 正在构建与核对完整研究页面。首次启动会恢复已校验的媒体归档。
python scripts\build.py --publication
if errorlevel 1 exit /b 1
python scripts\check_publication.py
if errorlevel 1 exit /b 1
echo 打开 http://127.0.0.1:53031/
echo 本地与远端使用相同的完整导出。保持此窗口运行即可阅读。
python -m http.server 53031 --bind 127.0.0.1 --directory dist
popd
