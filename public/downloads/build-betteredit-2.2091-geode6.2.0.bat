@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Build BetterEdit v6.11.0-alpha.1 (GD 2.2091 / Geode 6.2.0)

echo ============================================================================
echo   BetterEdit v6.11.0-alpha.1 - Local Windows Build (GD 2.2091 / Geode 6.2.0)
echo   Mod ID: hjfod.betteredit
echo ============================================================================
echo [INFO] Before running BetterEdit in GD 2.2091, build and install hjfod.gmd-api >= 1.6.0 first using build-gmd-api-2.2091-geode6.2.0.bat.

set "WORK_ROOT=%~dp0"
set "SRC_ZIP=%WORK_ROOT%betteredit-src-gd2.2091-geode6.2.0.zip"
set "SRC_DIR=%WORK_ROOT%betteredit-geode6.2.0"
set "LOG_FILE=%WORK_ROOT%build-hjfod.betteredit.log"
set "GD_MODS=C:\Program Files (x86)\Steam\steamapps\common\Geometry Dash\geode\mods"

:: 1. Check required tools
where geode >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Geode CLI not found in PATH.
    echo Install Geode CLI 4.0.0+ from https://github.com/geode-sdk/cli/releases
    goto :fail
)

where cmake >nul 2>nul
if errorlevel 1 (
    echo [ERROR] CMake not found in PATH. Install CMake 3.21+.
    goto :fail
)

if not defined GEODE_SDK (
    echo [WARN] GEODE_SDK env var is not set. Geode CLI will try its default SDK path.
) else (
    echo [OK] GEODE_SDK=%GEODE_SDK%
)

geode --version

:: 2. Locate or extract source archive
if not exist "%SRC_DIR%\mod.json" (
    if not exist "%SRC_ZIP%" (
        echo [ERROR] Neither "betteredit-geode6.2.0\mod.json" nor "betteredit-src-gd2.2091-geode6.2.0.zip" found next to this .bat file.
        echo Place the downloaded ZIP in the same folder as this .bat and run again.
        goto :fail
    )
    echo [INFO] Extracting "%SRC_ZIP%"...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath '%SRC_ZIP%' -DestinationPath '%WORK_ROOT%.' -Force"
    if errorlevel 1 (
        echo [ERROR] Failed to extract source archive.
        goto :fail
    )
)

if not exist "%SRC_DIR%\mod.json" (
    echo [ERROR] mod.json not found in "%SRC_DIR%" after extraction.
    goto :fail
)

:: 3. Verify mod.json (no UTF-8 BOM, expected id/version/geode/gd)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p='%SRC_DIR%\mod.json'; $b=[IO.File]::ReadAllBytes($p); if($b.Length -ge 3 -and $b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF){ throw 'UTF-8 BOM detected in mod.json' }; $j=[Text.Encoding]::UTF8.GetString($b)|ConvertFrom-Json; Write-Host ('[OK] mod.json: ' + $j.id + ' v' + $j.version + ' | geode=' + $j.geode + ' | gd.win=' + $j.gd.win); if($j.id -ne 'hjfod.betteredit'){ throw 'Unexpected mod id' }"
if errorlevel 1 goto :fail

:: 3b. Pre-seed local .geode dependencies into Geode CLI cache (%TEMP%)
if exist "%WORK_ROOT%hjfod.gmd-api.geode" copy /y "%WORK_ROOT%hjfod.gmd-api.geode" "%TEMP%\hjfod.gmd-api.geode" >nul
if not exist "%TEMP%\hjfod.gmd-api.geode" if exist "%GD_MODS%\hjfod.gmd-api.geode" copy /y "%GD_MODS%\hjfod.gmd-api.geode" "%TEMP%\hjfod.gmd-api.geode" >nul

:: 4. Build Win64 .geode package via Geode CLI
echo [INFO] Running geode build (output logged to "%LOG_FILE%")...
pushd "%SRC_DIR%"
if exist "%LOG_FILE%" del /f /q "%LOG_FILE%"
geode build > "%LOG_FILE%" 2>&1
set "BUILD_RC=%ERRORLEVEL%"
popd
if not "%BUILD_RC%"=="0" (
    echo [ERROR] Build failed with exit code %BUILD_RC%.
    echo Last 40 lines from "%LOG_FILE%":
    powershell -NoProfile -Command "if(Test-Path '%LOG_FILE%'){ Get-Content '%LOG_FILE%' -Tail 40 }"
    goto :fail
)

:: 5. Find produced .geode package
set "BUILT_GEODE="
if exist "%SRC_DIR%\build\hjfod.betteredit.geode" set "BUILT_GEODE=%SRC_DIR%\build\hjfod.betteredit.geode"
if not defined BUILT_GEODE (
    for /f "delims=" %%F in ('powershell -NoProfile -Command "Get-ChildItem -LiteralPath '%SRC_DIR%\build' -Filter '*.geode' -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName"') do set "BUILT_GEODE=%%F"
)
if not defined BUILT_GEODE (
    echo [ERROR] No .geode artifact found in "%SRC_DIR%\build".
    goto :fail
)

echo [OK] Built: "%BUILT_GEODE%"
copy /y "%BUILT_GEODE%" "%TEMP%\hjfod.betteredit.geode" >nul
powershell -NoProfile -Command "$h = Get-FileHash -Algorithm SHA256 -LiteralPath '%BUILT_GEODE%'; Write-Host ('[OK] SHA-256: ' + $h.Hash.ToLower())"

:: 6. Install to Geometry Dash mods folder and remove duplicate mod IDs
if not exist "%GD_MODS%" goto :skip_mods_install

echo [INFO] Removing old duplicate copies of "hjfod.betteredit"...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; $mods='%GD_MODS%'; Get-ChildItem -LiteralPath $mods -Filter '*.geode' -File | ForEach-Object { try { $z=[IO.Compression.ZipFile]::OpenRead($_.FullName); $e=$z.GetEntry('mod.json'); if($e){ $sr=New-Object IO.StreamReader($e.Open()); $j=$sr.ReadToEnd()|ConvertFrom-Json; $sr.Close(); if($j.id -eq 'hjfod.betteredit'){ $z.Dispose(); Write-Host ('[CLEAN] Removing ' + $_.Name); Remove-Item -LiteralPath $_.FullName -Force; return } }; $z.Dispose() } catch {} }"

copy /y "%BUILT_GEODE%" "%GD_MODS%\hjfod.betteredit.geode" >nul
if errorlevel 1 goto :copy_mods_fail
echo [OK] Installed: "%GD_MODS%\hjfod.betteredit.geode"
goto :done

:skip_mods_install
echo [WARN] Default Steam mods folder not found: "%GD_MODS%"
echo You can manually copy "%BUILT_GEODE%" into your Geometry Dash\geode\mods folder.
goto :done

:copy_mods_fail
echo [ERROR] Failed to copy .geode to "%GD_MODS%". Close Geometry Dash and try again.
goto :fail

:done
echo.
echo [DONE] Finished successfully.
pause
exit /b 0

:fail
echo.
echo [FAILED] See "%LOG_FILE%" for MSVC/CMake details.
pause
exit /b 1
