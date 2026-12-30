# ЖУРНАЛ_ВЕРСИЙ — Компактный журнал изменений и дельт кода

> Формат: от новых версий к старым. В этом файле хранить только **3 последние версии** — старые переносить в `AI_DIFF_LOG_ARCHIVE.md`.
> Пароли, ключи и токены записывать **запрещено**.

---

## AI Editor GD v0.1.8 + build-geode-v0.2.2.bat · 2026-12-29 · `PATCH`

**Суть:** По живому Windows-логу MSVC 19.44 (`46/49` файлов собрались чисто) исправлена ошибка компиляции `C2065: g_dockState` в `mod_src/src/overlay.cpp`, починены горячие клавиши **`Ctrl+A/C/X/V`** (включая русскую раскладку) и буфер обмена ImGui/Geode, добавлены кнопки **«Вставить» / «Показать/Скрыть»** и контекстное меню ПКМ для полей API-ключей, сборщик обновлён до **`build-geode-v0.2.2.bat`**.
- **Исправление MSVC `C2065` (`mod_src/src/overlay.cpp`):** объявление `ai_editor::dock::DockState g_dockState` и соседних `g_dock*`-переменных перенесено выше `composerBody()` (ранее использовались на строках 2302–2336 до объявления на строке 3100). Проверка использования до объявления и баланса скобок пройдена (`end_depth=0`).
- **Буфер обмена и `Ctrl+A/C/X/V` на Windows (`mod_src/src/overlay.cpp`):** добавлен опрос физических клавиш `VK_CONTROL` + `A/C/X/V` (`pollWindowsClipboardShortcuts`, работает при русской/английской раскладке и не зависит от порядка событий `gd-imgui-cocos`/`CCKeyboardDispatcher`); `textSelectionCallbackImpl()` и `editoraiOverlayHandleKey()` проверяют `io.KeyCtrl || isPhysicalCtrlDown()`; в `editoraiOverlaySetup()` подключены нативные `utils::clipboard::read()`/`write()` через `ImGui::GetPlatformIO().Platform_GetClipboardTextFn` / `Platform_SetClipboardTextFn` (с fallback на `io.*` для старых версий ImGui).
- **Удобный ввод API-ключей (`mod_src/src/overlay.cpp`):** в `settingText()` добавлено контекстное меню ПКМ (`Вставить`/`Копировать`/`Выделить всё`/`Очистить`), а рядом с каждым полем ключа (`secret == true`) — кнопки **«Вставить»** и **«Показать/Скрыть»**.
- **Сборщик (`build-geode-v0.2.2.bat`):** сохранена PowerShell-очистка дубликатов `entity12208.edit-ai` (исправляющая `geode_invalid` / `Outdated (Geode 1.0.0)` при старом `v0.1.6` рядом с новым файлом) и проверка `Get-FileHash`.
- **Пересобраны ZIP `v0.1.8` (`198` файлов, `testzip()` OK, внутри `build-geode-v0.2.2.bat` `21 815` Б, разница только в `mod.json`):**
  - `gd-ai-editor-src-gd2.2091-geode6.2.0.zip` — `2 538 269` Б (`2.42 МБ`), sha256 `47e953ff7a8e2596669adffafd26bdb63d53f0f83d151c03737166fbdd8e6a52`.
  - `gd-ai-editor-src-gd2.2081-geode5.5.3.zip` — `2 538 267` Б (`2.42 МБ`), sha256 `015fe8be9e714d329c706fe54bbcdb11e609961f0726911d21bc1c0d6b39376d`.

**Изменённые файлы:** `mod_src/src/overlay.cpp`, `mod_src/{about.md,mod.json,targets/*/mod.json,.github/workflows/build-geode.yml,build-geode-v0.2.2.bat}`, `src/lib/{modVersioning,buildBatGenerator,promptLibrary}.ts`, `src/lib/{modVersioning,buildBatGenerator}.test.ts`, `src/data/workspaceDocs.ts`, `builds/*/build_info.json`, `public/downloads/{build-geode-v0.2.2.bat,gd-ai-editor-src-*.zip}`, `правила/{ПАМЯТЬ_ПРОЕКТА,ЖУРНАЛ_ВЕРСИЙ,ЗАДАЧИ}.md`.

---

## AI Editor GD v0.1.7 + build-geode-v0.2.1.bat · 2026-12-29 · `MINOR`

**Суть:** Пересобраны исходные ZIP с интерфейсом, приведённым к веб-Preview, полным живым каталогом OpenRouter без ключа, очередью приоритетных моделей, иконками объектов/триггеров GD 2.2 везде где есть ID, и надёжными Windows UTF-8 логами без `std::regex`. Обновлена папка `правила/` (убраны лишние бюрократические гейты). Сборщик обновлён до **`build-geode-v0.2.1.bat`**: исправлен баг `cmd.exe` (`for %%O in ("AI Editor GD *.geode")`), из-за которого старый `AI Editor GD 2.2091 v0.1.6.geode` оставался в `geode\mods\` рядом с `v0.1.7` (конфликт дубликата `entity12208.edit-ai` → `geode_invalid` / `Outdated (Geode 1.0.0)`).
- **Сборщик (`buildBatGenerator.ts`, `build-geode-v0.2.1.bat`):** очистка старых копий переписана на PowerShell (удаление по имени **и** по `mod.json.id == 'entity12208.edit-ai'`), добавлена строгая проверка, что после копирования в `geode\mods\` осталась ровно 1 копия мода, а `certutil` заменён на чистый `Get-FileHash`.
- **Логи (`gd_compat.hpp`, `session_logger.*`, `gd_ai_runtime.*`, `sessions.hpp`, `main.cpp`):** переведён ввод-вывод файлов на UTF-8 пути (`compat::utf8Path`), `maskSecrets()` переписан на линейные сканеры без `std::regex`, добавлены живая статистика (`LogStats`) и логирование `activeSettings`, сообщений чата, проверок API и правок редактора (`accept_preview`/`deny_preview`).
- **OpenRouter и приоритеты (`main.cpp`, `overlay.cpp`):** автозагрузка полного публичного каталога `https://openrouter.ai/api/v1/models` без API-ключа (до 600 моделей), фильтры `Все`/`Бесплатно`/`Платно`/`Избранное`, бейдж `FREE`, размер контекста, звёздочка избранного и виджет **«Группа моделей и приоритеты»** (очередь fallback ↑/↓/×).
- **Иконки объектов GD 2.2 (`gd_icon_cache.hpp`, `overlay.cpp`):** мгновенные векторные миниатюры `ImDrawList` для блоков/шипов/орбов/падов/порталов/монет/27 триггеров + ленивый кэш `CCRenderTexture` (`<= 2` выпечек за кадр) во вкладках окна `ID`, попапе закреплённых блоков и выдвижном списке `SelectionDock`.
- **UI по веб-Preview (`overlay.cpp`, `overlay_ui_helpers.hpp`):** палитра графита (`#101318`/`#171b22`/`#1f242e`/`#282f3c`/`#4c8dff`) без лишних рамок, composerBody («Что вы хотите создать?», чип `ID: N блок(ов)` с попапом, кнопка `Промпты` открывает двухоконную библиотеку прямо из чата, счётчик контекста `X/260K`), быстрые кнопки локального режима (`Ollama`, `LM Studio`, `llama.cpp`, `Файл .gguf`), диагностика и «Тест записи» в `Настройки → Дополнительно`, сохранение `shortDesc` для пользовательских блоков.
- **Пересобраны ZIP `v0.1.7` (`198` файлов, `testzip()` OK, внутри `build-geode-v0.2.1.bat` `21 815` Б, разница только в `mod.json`):**
  - `gd-ai-editor-src-gd2.2091-geode6.2.0.zip` — `2 536 514` Б (`2.42 МБ`), sha256 `b85261ee01aa98fdd0537313a20f079f54cbf14b64d6907b40302b2dabdca039`.
  - `gd-ai-editor-src-gd2.2081-geode5.5.3.zip` — `2 536 512` Б (`2.42 МБ`), sha256 `b1770cfe8816a25710801e7ead83a737bd8ae77728d70a943d6902de277b8841`.

**Изменённые файлы:** `правила/{ОБЩИЕ_ПРАВИЛА,НЕ_ТРОГАТЬ,ПРАВИЛА_МОДА_GD,ПАМЯТЬ_ПРОЕКТА,ЖУРНАЛ_ВЕРСИЙ,ЗАДАЧИ}.md`, `mod_src/src/{gd_compat.hpp,gd_icon_cache.hpp,session_logger.hpp,session_logger.cpp,gd_ai_runtime.hpp,gd_ai_runtime.cpp,sessions.hpp,main.cpp,overlay_ui_helpers.hpp,overlay.cpp}`, `mod_src/{about.md,mod.json,targets/*/mod.json,.github/workflows/build-geode.yml,build-geode-v0.2.1.bat}`, `src/lib/{modVersioning,buildBatGenerator,promptLibrary}.ts`, `src/lib/{modVersioning,buildBatGenerator}.test.ts`, `src/data/workspaceDocs.ts`, `builds/*/build_info.json`, `public/downloads/{build-geode-v0.2.1.bat,gd-ai-editor-src-*.zip}`.

---

## AI Editor GD v0.1.6 + build-geode-v0.1.9.bat · 2026-12-29 · `PATCH`

**Суть:** По живому Windows-логу сборки `v0.1.5` (43/49 объектов собрались чисто) исправлены **обе** ошибки MSVC в `mod_src/src/overlay.cpp`, имя мода и выходного `.geode` приведено к **`AI Editor GD 2.2091 v0.1.6`** (`AI Editor GD 2.2091 v0.1.6.geode`, для 2.2081 — `AI Editor GD 2.2081 v0.1.6.geode`), сборщик обновлён до **`build-geode-v0.1.9.bat`**.
- `mod_src/src/overlay.cpp:1859`: исправлен `C2664` — `editoraiGetStr(const char*)` получает `.c_str()` с проверкой реальных ключей `<provider>-model` из `mod.json` (без запроса несуществующего `manual-model`).
- `mod_src/src/overlay.cpp:1953`: исправлен `C2039` — `sel->draftObjects.empty()` заменено на `sel->draftObjects.size() == 0` для `matjson::Value`.
- `mod_src/mod.json` и `mod_src/targets/*/mod.json`: `"name"` обновлено до `"AI Editor GD 2.2091 v0.1.6"` / `"AI Editor GD 2.2081 v0.1.6"`.
- `src/lib/modVersioning.ts` + `build-geode-v0.1.9.bat`: выходной win64-файл называется **`AI Editor GD 2.2091 v0.1.6.geode`** (для 2.2081 — **`AI Editor GD 2.2081 v0.1.6.geode`**); в `:verify_src_zip` и `:verify_geode_pkg` проверяется точное совпадение `name`, `id`, `version`, `geode`, `gd.win`, отсутствие UTF-8 BOM и наличие DLL; в `:install_mod` добавлена очистка `"AI Editor GD *.geode"`; в `:check_geode_logs` выводится список всех `.geode` в `geode\mods\` и свежие записи ошибок (`geode_invalid|edit-ai|AI Editor|...`).
- Пересобраны ZIP `v0.1.6` (`197` файлов, `testzip()` OK, внутри `build-geode-v0.1.9.bat` `19 589` Б, разница только в `mod.json`):
  - `gd-ai-editor-src-gd2.2091-geode6.2.0.zip` — `2 519 097` Б (`2.40 МБ`), sha256 `25f0442e6625a4371728a3c8c938ee63c3c18b88bd880d091937b7ccd4ba2eab`.
  - `gd-ai-editor-src-gd2.2081-geode5.5.3.zip` — `2 519 095` Б (`2.40 МБ`), sha256 `f15d81bc50688218f010c6d12e863e383481c77c49fc7cc23d4b60698b6bb9fe`.

**Изменённые файлы:** `mod_src/src/overlay.cpp`, `mod_src/{about.md,mod.json,targets/*/mod.json,.github/workflows/build-geode.yml,build-geode-v0.1.9.bat}`, `src/lib/{modVersioning,buildBatGenerator,promptLibrary}.ts`, `src/lib/{modVersioning,buildBatGenerator}.test.ts`, `src/data/workspaceDocs.ts`, `builds/*/build_info.json`, `public/downloads/{build-geode-v0.1.9.bat,gd-ai-editor-src-*.zip}`, `правила/{ПАМЯТЬ_ПРОЕКТА,ЖУРНАЛ_ВЕРСИЙ,ЗАДАЧИ}.md`.

---
