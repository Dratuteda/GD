@echo off
setlocal EnableExtensions
chcp 65001 >nul
title Universal Geode ZIP Builder (.zip -^> .geode)

set "WORK_ROOT=%~dp0"
set "GD_MODS=C:\Program Files (x86)\Steam\steamapps\common\Geometry Dash\geode\mods"
set "TMP_OUT=%TEMP%\geode_zip_builder_out.txt"
set "PS_CMD=powershell -NoProfile -ExecutionPolicy Bypass"

echo ============================================================================
echo   Universal Geode Mod Builder (.zip -^> .geode)
echo   No auto-close: window will ALWAYS wait for a key press at the end.
echo ============================================================================
echo.

:: --- STEP 1: Select ZIP file ---
set "PICKED_ZIP="
if not "%~1"=="" set "PICKED_ZIP=%~f1"
if defined PICKED_ZIP goto :step1_check

echo [1/8] Opening ZIP file picker...
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $d = New-Object System.Windows.Forms.OpenFileDialog; $d.Title = 'Select Geode mod source ZIP'; $d.Filter = 'ZIP archives (*.zip)|*.zip|All files (*.*)|*.*'; $d.InitialDirectory = $env:WORK_ROOT.TrimEnd('\'); if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [IO.File]::WriteAllText($env:TMP_OUT, $d.FileName, (New-Object Text.UTF8Encoding($false))) }"
if exist "%TMP_OUT%" set /p "PICKED_ZIP="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if defined PICKED_ZIP goto :step1_check

set /p "PICKED_ZIP=Paste full path to .zip (or press Enter to exit): "
if not defined PICKED_ZIP goto :cancelled

:step1_check
set "PICKED_ZIP=%PICKED_ZIP:"=%"
if not exist "%PICKED_ZIP%" goto :err_no_zip
for %%I in ("%PICKED_ZIP%") do set "ZIP_EXT=%%~xI"
if /I not "%ZIP_EXT%"==".zip" goto :err_not_zip
echo [OK] Selected ZIP: "%PICKED_ZIP%"

:: Make safe folder/log name (handles "(3)", spaces, Cyrillic)
set "ZIP_NAME=mod"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$n = [IO.Path]::GetFileNameWithoutExtension($env:PICKED_ZIP); $n = ($n -replace '[^A-Za-z0-9._-]', '_').Trim('_'); if (-not $n) { $n = 'mod' }; [IO.File]::WriteAllText($env:TMP_OUT, $n, (New-Object Text.UTF8Encoding($false)))"
if exist "%TMP_OUT%" set /p "ZIP_NAME="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
set "EXTRACT_DIR=%WORK_ROOT%_geode_build_%ZIP_NAME%"
set "LOG_FILE=%WORK_ROOT%build-%ZIP_NAME%.log"
echo [OK] Work folder: "%EXTRACT_DIR%"
echo.

:: --- STEP 2: Find or install Geode CLI ---
echo [2/8] Checking Geode CLI...
set "GEODE_EXE="
for /f "delims=" %%G in ('where geode 2^>nul') do if not defined GEODE_EXE set "GEODE_EXE=%%G"
if defined GEODE_EXE goto :geode_found
if exist "%LOCALAPPDATA%\GeodeCLI\geode.exe" set "GEODE_EXE=%LOCALAPPDATA%\GeodeCLI\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "%LOCALAPPDATA%\Programs\Geode\geode.exe" set "GEODE_EXE=%LOCALAPPDATA%\Programs\Geode\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "%LOCALAPPDATA%\Microsoft\WinGet\Links\geode.exe" set "GEODE_EXE=%LOCALAPPDATA%\Microsoft\WinGet\Links\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "%USERPROFILE%\.cargo\bin\geode.exe" set "GEODE_EXE=%USERPROFILE%\.cargo\bin\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "%USERPROFILE%\scoop\shims\geode.exe" set "GEODE_EXE=%USERPROFILE%\scoop\shims\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "C:\Program Files\Geode\geode.exe" set "GEODE_EXE=C:\Program Files\Geode\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "%WORK_ROOT%geode.exe" set "GEODE_EXE=%WORK_ROOT%geode.exe"
if defined GEODE_EXE goto :geode_found

echo [WARN] Geode CLI not found on this PC.
choice /C YN /M "Download and install Geode CLI from GitHub now?"
if errorlevel 2 goto :err_no_cli
echo [INFO] Downloading latest Windows Geode CLI...
set "CLI_DIR=%LOCALAPPDATA%\GeodeCLI"
set "CLI_ZIP=%TEMP%\geode-cli-win.zip"
%PS_CMD% -Command "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; $rel=Invoke-RestMethod -Uri 'https://api.github.com/repos/geode-sdk/cli/releases/latest' -Headers @{'User-Agent'='geode-zip-builder'}; $a=$rel.assets | Where-Object { $_.name -match 'win\.zip$' } | Select-Object -First 1; if (-not $a) { throw 'No win.zip asset found' }; Write-Host ('[INFO] Downloading ' + $a.name); Invoke-WebRequest -Uri $a.browser_download_url -OutFile $env:CLI_ZIP -UseBasicParsing; if (Test-Path -LiteralPath $env:CLI_DIR) { Remove-Item -LiteralPath $env:CLI_DIR -Recurse -Force }; New-Item -ItemType Directory -Path $env:CLI_DIR | Out-Null; Expand-Archive -LiteralPath $env:CLI_ZIP -DestinationPath $env:CLI_DIR -Force; Remove-Item -LiteralPath $env:CLI_ZIP -Force"
if errorlevel 1 goto :err_cli_dl
if exist "%CLI_DIR%\geode.exe" set "GEODE_EXE=%CLI_DIR%\geode.exe"
if defined GEODE_EXE goto :geode_found
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$hit = Get-ChildItem -LiteralPath $env:CLI_DIR -Filter 'geode.exe' -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1; if ($hit) { [IO.File]::WriteAllText($env:TMP_OUT, $hit.FullName, (New-Object Text.UTF8Encoding($false))) }"
if exist "%TMP_OUT%" set /p "GEODE_EXE="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined GEODE_EXE goto :err_cli_dl

:geode_found
echo [OK] Geode CLI: "%GEODE_EXE%"
for %%D in ("%GEODE_EXE%") do set "GEODE_DIR=%%~dpD"
set "PATH=%GEODE_DIR%;%PATH%"
"%GEODE_EXE%" --version
echo.

:: --- STEP 3: Find CMake ---
echo [3/8] Checking CMake...
set "CMAKE_EXE="
for /f "delims=" %%C in ('where cmake 2^>nul') do if not defined CMAKE_EXE set "CMAKE_EXE=%%C"
if defined CMAKE_EXE goto :cmake_found
if exist "C:\Program Files\CMake\bin\cmake.exe" set "CMAKE_EXE=C:\Program Files\CMake\bin\cmake.exe"
if defined CMAKE_EXE goto :cmake_found
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$hit = Get-ChildItem -Path 'C:\Program Files\Microsoft Visual Studio','C:\Program Files (x86)\Microsoft Visual Studio' -Filter 'cmake.exe' -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1; if ($hit) { [IO.File]::WriteAllText($env:TMP_OUT, $hit.FullName, (New-Object Text.UTF8Encoding($false))) }"
if exist "%TMP_OUT%" set /p "CMAKE_EXE="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined CMAKE_EXE goto :cmake_missing

:cmake_found
echo [OK] CMake: "%CMAKE_EXE%"
for %%D in ("%CMAKE_EXE%") do set "CMAKE_DIR=%%~dpD"
set "PATH=%CMAKE_DIR%;%PATH%"
goto :step4_sdk

:cmake_missing
echo [WARN] CMake not found in PATH or Visual Studio. Build may fail if CMake is missing.

:step4_sdk
echo.
echo [4/8] Checking Geode profile and Geode SDK...
set "FOUND_SDK="
if defined GEODE_SDK if exist "%GEODE_SDK%\CMakeLists.txt" set "FOUND_SDK=%GEODE_SDK%"
if defined FOUND_SDK goto :sdk_ready

:: Check GEODE_SDK saved in Windows registry (in case SDK was already installed)
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$s=[Environment]::GetEnvironmentVariable('GEODE_SDK','User'); if(-not $s){$s=[Environment]::GetEnvironmentVariable('GEODE_SDK','Machine')}; if($s){[IO.File]::WriteAllText($env:TMP_OUT,$s,(New-Object Text.UTF8Encoding($false)))}"
if exist "%TMP_OUT%" set /p "FOUND_SDK="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if defined FOUND_SDK if exist "%FOUND_SDK%\CMakeLists.txt" goto :sdk_ready
set "FOUND_SDK="

:: Check Geode CLI configured sdk-path
"%GEODE_EXE%" config get sdk-path --raw >"%TMP_OUT%" 2>nul
set "SDK_RC=%ERRORLEVEL%"
if "%SDK_RC%"=="0" if exist "%TMP_OUT%" set /p "FOUND_SDK="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if defined FOUND_SDK if exist "%FOUND_SDK%\CMakeLists.txt" goto :sdk_ready
set "FOUND_SDK="

echo [WARN] Geode SDK is not configured yet.
choice /C YN /M "Setup Geode profile and install Geode SDK now?"
if errorlevel 2 goto :err_no_sdk

:: Ensure a Geode CLI profile exists before running geode sdk install
"%GEODE_EXE%" profile list >nul 2>nul
set "PROF_RC=%ERRORLEVEL%"
if "%PROF_RC%"=="0" goto :run_sdk_install

echo [INFO] Creating Geode CLI profile (required before SDK install)...
set "GD_EXE="
if exist "C:\Program Files (x86)\Steam\steamapps\common\Geometry Dash\GeometryDash.exe" set "GD_EXE=C:\Program Files (x86)\Steam\steamapps\common\Geometry Dash\GeometryDash.exe"
if defined GD_EXE goto :add_profile
echo [INFO] Please select GeometryDash.exe in the dialog window...
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -STA -Command "Add-Type -AssemblyName System.Windows.Forms; $d = New-Object System.Windows.Forms.OpenFileDialog; $d.Title = 'Select GeometryDash.exe'; $d.Filter = 'GeometryDash.exe|GeometryDash.exe|Executable (*.exe)|*.exe'; if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [IO.File]::WriteAllText($env:TMP_OUT, $d.FileName, (New-Object Text.UTF8Encoding($false))) }"
if exist "%TMP_OUT%" set /p "GD_EXE="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined GD_EXE goto :manual_config_setup

:add_profile
echo [INFO] Using GeometryDash.exe: "%GD_EXE%"
"%GEODE_EXE%" profile add "%GD_EXE%" --name default win
if errorlevel 1 goto :manual_config_setup
"%GEODE_EXE%" profile switch default >nul 2>nul
goto :run_sdk_install

:manual_config_setup
echo [INFO] Running interactive "geode config setup"...
"%GEODE_EXE%" config setup
if errorlevel 1 goto :err_no_sdk

:run_sdk_install
echo [INFO] Installing Geode SDK (this may take 1-3 minutes)...
"%GEODE_EXE%" sdk install
if errorlevel 1 goto :err_no_sdk

:: Reload GEODE_SDK from registry/CLI into this running window
set "FOUND_SDK="
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$s=[Environment]::GetEnvironmentVariable('GEODE_SDK','User'); if(-not $s){$s=[Environment]::GetEnvironmentVariable('GEODE_SDK','Machine')}; if($s){[IO.File]::WriteAllText($env:TMP_OUT,$s,(New-Object Text.UTF8Encoding($false)))}"
if exist "%TMP_OUT%" set /p "FOUND_SDK="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if defined FOUND_SDK if exist "%FOUND_SDK%\CMakeLists.txt" goto :sdk_ready
"%GEODE_EXE%" config get sdk-path --raw >"%TMP_OUT%" 2>nul
set "SDK_RC=%ERRORLEVEL%"
if "%SDK_RC%"=="0" if exist "%TMP_OUT%" set /p "FOUND_SDK="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined FOUND_SDK goto :err_no_sdk
if not exist "%FOUND_SDK%\CMakeLists.txt" goto :err_no_sdk

:sdk_ready
set "GEODE_SDK=%FOUND_SDK%"
echo [OK] GEODE_SDK="%GEODE_SDK%"
if exist "%GEODE_SDK%\bin" goto :sdk_bins_ok
echo [INFO] Prebuilt SDK binaries not found yet. Downloading...
"%GEODE_EXE%" sdk install-binaries -p win
:sdk_bins_ok
echo.

:step5_extract
echo [5/8] Extracting ZIP archive...
if exist "%EXTRACT_DIR%" rmdir /s /q "%EXTRACT_DIR%"
mkdir "%EXTRACT_DIR%"
if errorlevel 1 goto :err_extract
%PS_CMD% -Command "$ErrorActionPreference='Stop'; Expand-Archive -LiteralPath $env:PICKED_ZIP -DestinationPath $env:EXTRACT_DIR -Force"
if errorlevel 1 goto :err_extract
echo [OK] Extracted to "%EXTRACT_DIR%"
echo.

:step6_find_mod
echo [6/8] Looking for mod.json inside archive...
set "MOD_DIR="
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$hit = Get-ChildItem -LiteralPath $env:EXTRACT_DIR -Filter 'mod.json' -File -Recurse | Where-Object { $_.FullName -notmatch '[\\/](build|\.git|__MACOSX)[\\/]' } | Sort-Object { $_.FullName.Length } | Select-Object -First 1; if ($hit) { [IO.File]::WriteAllText($env:TMP_OUT, $hit.DirectoryName, (New-Object Text.UTF8Encoding($false))) }"
if exist "%TMP_OUT%" set /p "MOD_DIR="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined MOD_DIR goto :err_no_modjson
echo [OK] Mod folder: "%MOD_DIR%"

set "MOD_ID="
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$ErrorActionPreference='Stop'; $p = Join-Path $env:MOD_DIR 'mod.json'; $b = [IO.File]::ReadAllBytes($p); if ($b.Length -ge 3 -and $b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF) { throw 'UTF-8 BOM detected in mod.json' }; $j = [Text.Encoding]::UTF8.GetString($b) | ConvertFrom-Json; $gd = if ($j.gd -is [string]) { $j.gd } else { $j.gd.win }; Write-Host ('[OK] Mod: ' + $j.id + ' v' + $j.version + ' | geode=' + $j.geode + ' | gd.win=' + $gd); [IO.File]::WriteAllText($env:TMP_OUT, $j.id, (New-Object Text.UTF8Encoding($false)))"
if errorlevel 1 goto :err_bad_modjson
if exist "%TMP_OUT%" set /p "MOD_ID="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined MOD_ID goto :err_bad_modjson
echo.

:step7_build
echo [7/8] Checking local .geode dependencies in Downloads and geode\mods...
%PS_CMD% -Command "$p = Join-Path $env:MOD_DIR 'mod.json'; $j = Get-Content -LiteralPath $p -Raw | ConvertFrom-Json; if ($j.dependencies) { $j.dependencies.PSObject.Properties | ForEach-Object { $id = $_.Name; $dst = Join-Path $env:TEMP ($id + '.geode'); $c1 = Join-Path $env:WORK_ROOT ($id + '.geode'); $c2 = Join-Path $env:GD_MODS ($id + '.geode'); $src = $null; if (Test-Path -LiteralPath $c1) { $src = $c1 } elseif (Test-Path -LiteralPath $c2) { $src = $c2 }; if ($src) { Copy-Item -LiteralPath $src -Destination $dst -Force; Write-Host ('[OK] Cached local dep: ' + $id + ' <- ' + $src) } } }"
echo [7/8] Compiling "%MOD_ID%" into .geode...
echo [INFO] Log file: "%LOG_FILE%"
echo [INFO] First build may take 1-10 minutes. Please wait...
if exist "%LOG_FILE%" del /f /q "%LOG_FILE%" >nul 2>nul
pushd "%MOD_DIR%"
"%GEODE_EXE%" build > "%LOG_FILE%" 2>&1
set "BUILD_RC=%ERRORLEVEL%"
popd
if not "%BUILD_RC%"=="0" goto :err_build_failed
echo [OK] Compilation succeeded!
echo.

:step8_finish
echo [8/8] Locating compiled .geode package...
set "BUILT_GEODE="
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
%PS_CMD% -Command "$b = Join-Path $env:MOD_DIR 'build'; $g = Get-ChildItem -LiteralPath $b -Filter '*.geode' -File -Recurse -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1; if ($g) { [IO.File]::WriteAllText($env:TMP_OUT, $g.FullName, (New-Object Text.UTF8Encoding($false))) }"
if exist "%TMP_OUT%" set /p "BUILT_GEODE="<"%TMP_OUT%"
if exist "%TMP_OUT%" del /f /q "%TMP_OUT%" >nul 2>nul
if not defined BUILT_GEODE goto :err_no_artifact

set "OUT_GEODE=%WORK_ROOT%%MOD_ID%.geode"
copy /y "%BUILT_GEODE%" "%OUT_GEODE%" >nul
copy /y "%BUILT_GEODE%" "%TEMP%\%MOD_ID%.geode" >nul
echo [OK] Saved: "%OUT_GEODE%"
%PS_CMD% -Command "$f = Get-Item -LiteralPath $env:OUT_GEODE; $h = Get-FileHash -Algorithm SHA256 -LiteralPath $env:OUT_GEODE; Write-Host ('[OK] Size: ' + $f.Length + ' bytes | SHA-256: ' + $h.Hash.ToLower())"
echo.

if not exist "%GD_MODS%" goto :skip_install
choice /C YN /M "Install into Geometry Dash\geode\mods now (removes old %MOD_ID% duplicates)?"
if errorlevel 2 goto :done
%PS_CMD% -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; Get-ChildItem -LiteralPath $env:GD_MODS -Filter '*.geode' -File | ForEach-Object { try { $z = [IO.Compression.ZipFile]::OpenRead($_.FullName); $e = $z.GetEntry('mod.json'); if ($e) { $sr = New-Object IO.StreamReader($e.Open()); $j = $sr.ReadToEnd() | ConvertFrom-Json; $sr.Close(); if ($j.id -eq $env:MOD_ID) { $z.Dispose(); Write-Host ('[CLEAN] Removing ' + $_.Name); Remove-Item -LiteralPath $_.FullName -Force; return } }; $z.Dispose() } catch {} }"
copy /y "%OUT_GEODE%" "%GD_MODS%\%MOD_ID%.geode" >nul
if errorlevel 1 goto :err_copy_mods
echo [OK] Installed: "%GD_MODS%\%MOD_ID%.geode"
goto :done

:skip_install
echo [INFO] Default Steam mods folder not found. Copy "%OUT_GEODE%" manually into geode\mods.

:done
echo.
echo [DONE] Finished! Log saved to: "%LOG_FILE%"
pause
exit /b 0

:cancelled
echo [CANCEL] No ZIP file selected.
pause
exit /b 0

:err_no_zip
echo [ERROR] File not found: "%PICKED_ZIP%"
pause
exit /b 1

:err_not_zip
echo [ERROR] Selected file is not a .zip archive: "%PICKED_ZIP%"
pause
exit /b 1

:err_no_cli
echo [INFO] Install Geode CLI manually: winget install GeodeSDK.GeodeCLI
pause
exit /b 1

:err_cli_dl
echo [ERROR] Could not auto-download Geode CLI. Run: winget install GeodeSDK.GeodeCLI
pause
exit /b 1

:err_no_sdk
echo [ERROR] Geode SDK is not installed or GEODE_SDK could not be detected.
echo Run these commands once in Command Prompt, then run this .bat again:
echo   "%GEODE_EXE%" config setup
echo   "%GEODE_EXE%" sdk install
echo   "%GEODE_EXE%" sdk install-binaries -p win
pause
exit /b 1

:err_extract
echo [ERROR] Failed to extract "%PICKED_ZIP%".
pause
exit /b 1

:err_no_modjson
echo [ERROR] mod.json not found inside "%PICKED_ZIP%".
pause
exit /b 1

:err_bad_modjson
echo [ERROR] Failed to parse mod.json (invalid JSON or UTF-8 BOM).
pause
exit /b 1

:err_build_failed
echo [ERROR] Compilation failed (exit code %BUILD_RC%).
echo --- Last 45 lines of "%LOG_FILE%" ---
%PS_CMD% -Command "if (Test-Path -LiteralPath $env:LOG_FILE) { Get-Content -LiteralPath $env:LOG_FILE -Tail 45 }"
echo.
echo Send those lines into chat so I can fix the C++ error.
pause
exit /b 1

:err_no_artifact
echo [ERROR] Build finished, but no .geode file was found in "%MOD_DIR%\build".
pause
exit /b 1

:err_copy_mods
echo [ERROR] Failed to copy to "%GD_MODS%". Close Geometry Dash and copy "%OUT_GEODE%" manually.
pause
exit /b 1
