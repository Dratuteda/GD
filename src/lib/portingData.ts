export type DependencyStatus = 'ready' | 'missing' | 'update-required';

export interface ModDependency {
  id: string;
  currentInBetterEdit: string;
  latestOnIndex: string;
  latestGeode: string;
  latestGd: string;
  status: DependencyStatus;
  note: string;
}

export interface AuditFinding {
  id: string;
  repo: 'BetterEdit' | 'GMD-API';
  area: string;
  severity: 'blocker' | 'required' | 'ok';
  severityLabel: string;
  files: string;
  detail: string;
}

export interface ChecklistItem {
  id: string;
  category: 'manifest' | 'api' | 'deps' | 'build';
  title: string;
  detail: string;
  snippet?: string;
}

export interface RuleDocument {
  id: string;
  fileName: string;
  title: string;
  summary: string;
  keyPoints: string[];
}

export interface PromptComparison {
  topic: string;
  bad: string;
  good: string;
  why: string;
}

export interface PortedArchive {
  id: string;
  title: string;
  version: string;
  target: string;
  fileName: string;
  downloadUrl: string;
  batFileName: string;
  batDownloadUrl: string;
  filesCount: number;
  sizeBytes: number;
  sizeLabel: string;
  sha256: string;
  note: string;
}

export const PORTED_ARCHIVES: PortedArchive[] = [
  {
    id: 'betteredit-6-2',
    title: 'BetterEdit (исходники C++23)',
    version: 'v6.11.0-alpha.1',
    target: 'GD 2.2091 · Geode 6.2.0',
    fileName: 'betteredit-src-gd2.2091-geode6.2.0.zip',
    downloadUrl: '/downloads/betteredit-src-gd2.2091-geode6.2.0.zip',
    batFileName: 'build-betteredit-2.2091-geode6.2.0.bat',
    batDownloadUrl: '/downloads/build-betteredit-2.2091-geode6.2.0.bat',
    filesCount: 156,
    sizeBytes: 607173,
    sizeLabel: '0.58 МБ',
    sha256: '8fc876bcdc8871660658fefe358c3e20250948875fa38124be36d03532106dd6',
    note: 'Портированы Backup, QuickSave, Pro.hpp (asp::fs), CopyParticleString/HSVPreview (std::string), MoveMenu/ViewTab (EditorTab-API v3.0.4), mod.json, CMakeLists.txt (C++23) и build.yml.',
  },
  {
    id: 'gmd-api-6-2',
    title: 'GMD-API (исходники C++23)',
    version: 'v1.6.0',
    target: 'GD 2.2091 · Geode 6.2.0',
    fileName: 'gmd-api-src-gd2.2091-geode6.2.0.zip',
    downloadUrl: '/downloads/gmd-api-src-gd2.2091-geode6.2.0.zip',
    batFileName: 'build-gmd-api-2.2091-geode6.2.0.bat',
    batDownloadUrl: '/downloads/build-gmd-api-2.2091-geode6.2.0.bat',
    filesCount: 14,
    sizeBytes: 16170,
    sizeLabel: '16 КБ',
    sha256: 'c6ba02e52ad63051a4c810047a4155559f85edf2ad317251e213eee09c810153',
    note: 'Обязательная зависимость для BetterEdit. Переведены GMD.hpp, GMD.cpp, Lists.cpp на asp::fs::Path и FileError, исправлен 4-й аргумент ZipUtils::ccDeflateMemory (level=-1) для GD 2.2091, добавлен build.yml под Win64.',
  },
];

export const BETTER_EDIT_FINDINGS = {
  submittedRepo: 'https://github.com/Dratuteda/gd-better-edit-2.2091',
  sourceRepo: 'https://github.com/HJfod/BetterEdit',
  sourceBranch: 'v6',
  fileName: 'hjfod.betteredit.geode',
  fileSizeBytes: 10139800,
  sha256: 'aa1e55c71b583fe8a2e7093b98ea7aa6aa4a65ab6265fbcdb14d5d9c763bf749',
  detectedVersion: '6.10.0',
  releaseBinaryVersion: '6.10.0-beta.6',
  detectedGeode: '5.6.1',
  detectedGd: '2.2081',
  checkedDate: '2026-12-30',
  license: 'LGPL-3.0',
  cppStandard: 'C++20 (в CMakeLists.txt; для Geode 6 лучше C++23)',
  extraLib: 'wolfSSL 5.8.0-stable (через CPMAddPackage)',
  betterEditCppFiles: 83,
  gmdApiCppFiles: 5,
};

export const REAL_SOURCE_AUDIT: AuditFinding[] = [
  {
    id: 'gmd-api-port',
    repo: 'GMD-API',
    area: 'std::filesystem + FileError (v1.5.0)',
    severity: 'blocker',
    severityLabel: 'Блокер',
    files: 'mod.json, include/GMD.hpp, src/GMD.cpp, src/Lists.cpp',
    detail:
      'Вся библиотека — 5 C++ файлов. Нужно заменить std::filesystem::path на asp::fs::Path (или PathView), path.extension() без точки, а также .mapErr([](std::string err)...) на auto/FileError (в Geode 6 file::readString возвращает Result<std::string, FileError>).',
  },
  {
    id: 'editortab-v3',
    repo: 'BetterEdit',
    area: 'alphalaneous.editortab_api 2.0.3 → 3.0.4',
    severity: 'blocker',
    severityLabel: 'Блокер',
    files: 'src/features/MoveMenu.cpp (L7, 204, 348), src/features/ViewTab/ViewTab.cpp (12 мест)',
    detail:
      'В v3.0.4 удалены addTab, addTabSwitchCallback, addModeSwitchCallback, nodeForTab, changeModeSprites, createEditButtonBar и верхний регистр BUILD/EDIT/DELETE. Переход на getMode(Edit/View), createTab, SwitchTabEvent, SwitchModeEvent и getCurrentModeID().',
  },
  {
    id: 'betteredit-fs',
    repo: 'BetterEdit',
    area: 'std::filesystem → asp::fs::Path',
    severity: 'required',
    severityLabel: 'Нужна правка',
    files: 'src/features/backups/Backup.{hpp,cpp}, QuickSave.cpp, src/features/supporters/Pro.hpp',
    detail:
      'Только 4 компилируемых файла! (src/scrapped-features/scripting/Scripting.{hpp,cpp} не включён в CMakeLists.txt, хотя там есть file.extension() != ".js"). Нужно перевести dirs::getSaveDir(), getSaveDir(), remove_all, exists, is_directory и readDirectory на asp::fs.',
  },
  {
    id: 'betteredit-gd-string',
    repo: 'BetterEdit',
    area: 'gd::string → std::string',
    severity: 'required',
    severityLabel: 'Нужна правка',
    files: 'src/features/CopyParticleString.cpp:13, src/features/HSVPreview.cpp:87',
    detail:
      'Всего 2 реальных хука CreateParticlePopup::init и HSVWidgetPopup::init (третье совпадение в EditMixedValues.cpp — это комментарий). Проверить точные сигнатуры биндингов GD 2.2091.',
  },
  {
    id: 'betteredit-manifest',
    repo: 'BetterEdit',
    area: 'mod.json + build.yml + CMakeLists.txt',
    severity: 'required',
    severityLabel: 'Нужна правка',
    files: 'mod.json, .github/workflows/build.yml, CMakeLists.txt',
    detail:
      'В mod.json сейчас geode 5.6.1 и gd 2.2081. Нужно поднять до geode 6.2.0 / gd 2.2091, обновить зависимости, в CMakeLists.txt перевести CMAKE_CXX_STANDARD на 23, а в build.yml зафиксировать Geode CLI 4.0.0+ / SDK 6.2.0.',
  },
  {
    id: 'betteredit-good',
    repo: 'BetterEdit',
    area: 'Task.hpp и Keybinds V3',
    severity: 'ok',
    severityLabel: 'Уже ок',
    files: 'src/features/Keybinds.cpp, src/features/supporters/*.{hpp,cpp}',
    detail:
      'Хорошая новость: BetterEdit v6 уже использует async::TaskHolder (нет старого Task.hpp) и KeybindSettingPressedEventV3. Понадобится лишь проверка совместимости на живой Win64-сборке.',
  },
];

export const BETTER_EDIT_DEPENDENCIES: ModDependency[] = [
  {
    id: 'geode.node-ids',
    currentInBetterEdit: '1.21.0',
    latestOnIndex: '1.25.1',
    latestGeode: '6.1.0',
    latestGd: '2.2091',
    status: 'ready',
    note: 'Готов к 2.2091. Нужно обновить минимальную версию в mod.json.',
  },
  {
    id: 'cvolton.level-id-api',
    currentInBetterEdit: '2.0.0',
    latestOnIndex: '2.1.0',
    latestGeode: '6.0.0-beta.1',
    latestGd: '2.2091',
    status: 'ready',
    note: 'Готов к 2.2091. Совместим с Geode 6.x.',
  },
  {
    id: 'alphalaneous.editortab_api',
    currentInBetterEdit: '2.0.3',
    latestOnIndex: '3.0.4',
    latestGeode: '6.1.0',
    latestGd: '2.2091',
    status: 'update-required',
    note: 'Полная переработка API (2.x → 3.x). Нужно переписать MoveMenu.cpp и ViewTab.cpp.',
  },
  {
    id: 'hjfod.gmd-api',
    currentInBetterEdit: '1.5.0',
    latestOnIndex: '1.5.0',
    latestGeode: '5.0.0-beta.1',
    latestGd: '2.2081',
    status: 'missing',
    note: 'На Geode Index нет 2.2091. В BetterEdit используется только в Backup.cpp и QuickSave.cpp.',
  },
];

export const BETTER_EDIT_PORT_PLAN = [
  {
    step: '01',
    title: 'Портировать HJfod/GMD-API (5 C++ файлов)',
    detail:
      'Обновить mod.json до Geode 6.2.0 / GD 2.2091, заменить std::filesystem::path на asp::fs::Path в GMD.hpp, GMD.cpp и Lists.cpp, убрать ожидание std::string в .mapErr(...) (теперь FileError).',
  },
  {
    step: '02',
    title: 'Перевести 4 файла BetterEdit на asp::fs::Path',
    detail:
      'Backup.hpp, Backup.cpp, QuickSave.cpp и Pro.hpp — единственные компилируемые файлы с std::filesystem. Dead-code папку scrapped-features/ трогать не обязательно.',
  },
  {
    step: '03',
    title: 'Переписать MoveMenu.cpp и ViewTab.cpp под EditorTab-API v3.0.4',
    detail:
      'Заменить addTab/nodeForTab/addTabSwitchCallback/addModeSwitchCallback на API v3: getMode(Edit/View), createTab, SwitchTabEvent и SwitchModeEvent.',
  },
  {
    step: '04',
    title: 'Обновить mod.json, gd::string и CMakeLists.txt',
    detail:
      'Починить 2 хука с gd::string (CopyParticleString.cpp, HSVPreview.cpp), поднять geode 6.2.0 / gd 2.2091 и зависимости, переключить C++20 → C++23.',
  },
  {
    step: '05',
    title: 'Собрать через GitHub Actions (windows-latest) или ПК',
    detail:
      'Не запускать сборку .geode в 4 ГБ Linux-контейнере. Включите GitHub Actions в своём форке (SDK 6.2.0, CLI 4.0.0+) и чините остаточные ошибки MSVC по реальному логу.',
  },
];

export const MIGRATION_CHECKLIST: ChecklistItem[] = [
  {
    id: 'cli-4',
    category: 'build',
    title: 'Обновить Geode CLI до версии 4.0.0+',
    detail: 'Geode 6.2.0 требует обновлённый разбор CMake-скриптов в Geode CLI.',
  },
  {
    id: 'mod-json',
    category: 'manifest',
    title: 'Поднять версии в mod.json (BetterEdit и GMD-API)',
    detail: 'Поменять geode на "6.2.0" и gd.win / gd.mac / gd.android / gd.ios на "2.2091".',
    snippet: '"geode": "6.2.0",\n"gd": {\n  "win": "2.2091",\n  "mac": "2.2091",\n  "android": "2.2091",\n  "ios": "2.2091"\n}',
  },
  {
    id: 'gmd-file-error',
    category: 'deps',
    title: 'Исправить GMD-API под FileError и asp::fs::Path',
    detail: 'file::readString() возвращает Result<std::string, FileError>. Заменить .mapErr([](std::string err)...) на auto/FileError.',
  },
  {
    id: 'asp-fs',
    category: 'api',
    title: 'Перейти с std::filesystem на asp::fs::Path',
    detail:
      'В BetterEdit это 4 компилируемых файла: Backup.hpp, Backup.cpp, QuickSave.cpp, Pro.hpp. Помнить: .extension() возвращает "txt" БЕЗ точки!',
    snippet: 'asp::fs::Path dir = Mod::get()->getSaveDir();\nauto ext = path.extension(); // "txt", а не ".txt"',
  },
  {
    id: 'editortab-v3-check',
    category: 'deps',
    title: 'Переписать MoveMenu.cpp и ViewTab.cpp под EditorTab-API v3.0.4',
    detail: 'Убрать старые addTab/nodeForTab/addTabSwitchCallback и перейти на getMode(Edit/View), SwitchTabEvent, SwitchModeEvent.',
  },
  {
    id: 'gd-string',
    category: 'api',
    title: 'Проверить 2 хука с gd::string',
    detail: 'src/features/CopyParticleString.cpp:13 и src/features/HSVPreview.cpp:87.',
  },
  {
    id: 'cpp23',
    category: 'build',
    title: 'Перевести CMakeLists.txt на C++23',
    detail: 'В HJfod/BetterEdit сейчас CMAKE_CXX_STANDARD 20 — для Geode 6 лучше 23 (в GMD-API уже 23).',
  },
  {
    id: 'keybinds',
    category: 'api',
    title: 'Проверить Keybinds V3 и Popup в живом GD 2.2091',
    detail: 'Keybinds.cpp уже использует KeybindSettingPressedEventV3; проверить поведение после сборки Win64.',
  },
  {
    id: 'win-utf8',
    category: 'build',
    title: 'Сохранить поддержку UTF-8 путей на Windows',
    detail: 'Все операции чтения/записи файлов должны корректно работать с кириллицей в путях Windows.',
  },
  {
    id: 'no-dupes',
    category: 'build',
    title: 'Удалять старый .geode перед установкой нового',
    detail: 'Иначе конфликт одинакового id вызовет geode_invalid / Outdated в Geode 6.2.0.',
  },
];

export const GITHUB_ACTIONS_TEMPLATE = `name: Build Geode Mod (2.2091)
on:
  workflow_dispatch:
  push:
    branches: [ main, v6 ]

jobs:
  build-win:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build Geode mod
        uses: geode-sdk/build-geode-mod@main
        with:
          sdk: 6.2.0
          cli: 4.0.0
          target: Win64

      - uses: actions/upload-artifact@v4
        with:
          name: mod-win64-geode
          path: build/*.geode`;

export const PROMPT_COMPARISONS: PromptComparison[] = [
  {
    topic: 'Что прикладывать к задаче',
    bad: 'Обнови этот мод на 2.2091: [ссылка на готовый .geode]',
    good: 'Нужно портировать BetterEdit с GD 2.2081 (Geode 5.6.1) на GD 2.2091 (Geode 6.2.0). Вот исходники C++: HJfod/BetterEdit (ветка v6). Не собирай .geode в контейнере — подготовь правки и план сборки через GitHub Actions.',
    why: 'Из скомпилированного .geode нельзя восстановить чистый код — нейросети нужны C++ исходники, точные версии и среда сборки.',
  },
  {
    topic: 'Как исправлять ошибки компиляции',
    bad: 'Не работает, почини.',
    good: 'При сборке Win64 в MSVC получил ошибку C2065: ... (приложил 20–30 строк вокруг ошибки). Исправь только причину в этом файле, не меняя остальную логику и не выдумывая, что сборка прошла.',
    why: 'Точный фрагмент лога экономит время, не даёт модели ломать работающие файлы и помогает честно проверять результат.',
  },
  {
    topic: 'Работа по шагам',
    bad: 'Перепиши весь BetterEdit за один раз и сразу с тестами и новым UI.',
    good: 'Шаг 1: портируй только зависимость HJfod/GMD-API (5 файлов) под Geode 6.2.0 и покажи diff. BetterEdit пока не трогай (/sovet).',
    why: 'Маленькие шаги и команда /sovet перед большими правками сильно снижают риск сломать проект новичку.',
  },
];

export const BEGINNER_FORMULA = [
  {
    index: '01',
    title: 'Цель и версии',
    detail: 'Всегда указывай откуда и куда: например, «GD 2.2081 / Geode 5.6.1 → GD 2.2091 / Geode 6.2.0».',
  },
  {
    index: '02',
    title: 'Что дать на вход',
    detail: 'Ссылка на репозиторий с C++ исходниками, mod.json или точные 20–40 строк лога ошибки.',
  },
  {
    index: '03',
    title: 'Границы и запреты',
    detail: 'Что нельзя трогать, куда нельзя писать ключи и нужно ли обсудить план через /sovet.',
  },
  {
    index: '04',
    title: 'Как проверить результат',
    detail: 'Попроси перечислить изменённые файлы и честно отметить, что проверено, а что ждёт сборки на Windows.',
  },
];

export const ATTACHED_RULES: RuleDocument[] = [
  {
    id: 'general',
    fileName: 'правила/ОБЩИЕ_ПРАВИЛА.md',
    title: 'Общие правила работы с ИИ',
    summary: 'Приоритеты, честность проверок, безопасность секретов, чистая архитектура и компактная память.',
    keyPoints: [
      'Сразу выполнять прямые команды; при /sovet (/совет) не менять код до обсуждения.',
      'Никогда не выдавать невыполненную сборку или тест за выполненные.',
      'Запускать команды с тайм-аутом; при зависании останавливать и объяснять причину.',
      'Не писать ключи, пароли и токены открыто — только маскирование.',
      'Хранить краткий формат ответа, русский язык в UI и английские имена файлов кода.',
    ],
  },
  {
    id: 'gd-rules',
    fileName: 'правила/ПРАВИЛА_МОДА_GD.md',
    title: 'Правила мода и веб-панели GD',
    summary: 'Оформление интерфейса, версионирование, целевые стеки Geode и координаты редактора GD 2.2.',
    keyPoints: [
      'Гарнитура веб-панели Plus Jakarta Sans, tabular-nums, строго 3 размера шрифта (14 / 16 / 20 px).',
      'Темы: Светлая, Серая, OLED-чёрная; без лишних рамок, backdrop-blur и видимых полос прокрутки.',
      'Стеки: GD 2.2091 / Geode 6.2.0 (asp::fs, arc::Future + TaskHolder) и GD 2.2081 / Geode 5.5.3.',
      'Координаты GD 2.2: пол TOP = 90, блок вровень Y = 75, первый ряд на полу Y = 105.',
      'spawnBatch по умолчанию 24 объекта за кадр; не ломать Ctrl+A/C/X/V в полях чата.',
    ],
  },
  {
    id: 'do-not-touch',
    fileName: 'правила/НЕ_ТРОГАТЬ.md',
    title: 'Защищённый список и запреты',
    summary: 'Жёсткие ограничения, которые нельзя нарушать без явного согласия.',
    keyPoints: [
      'Запрещена нативная сборка .geode внутри 4 ГБ Linux-контейнера.',
      'Всегда сохранять docs/CHAT_HISTORY.txt и MIT-атрибуцию Entity12208/EditorAI.',
      'Не сбрасывать профили, историю чатов, настройки и авторизации при обновлениях.',
      'Не выдавать старые бинарники 0.0.1-build.1 за новые пересобранные версии.',
      'Не писать версию и автора в шапку окна ИИ и не открывать список SelectionDock автоматически.',
    ],
  },
  {
    id: 'memory',
    fileName: 'правила/ПАМЯТЬ_ПРОЕКТА.md',
    title: 'Паспорт и карта проекта',
    summary: 'Справочник по структуре «AI Editor GD» (версия v0.1.8, сборщик build-geode-v0.2.2.bat).',
    keyPoints: [
      'Текущая версия исходников AI Editor GD: v0.1.8 (скрипт сборки build-geode-v0.2.2.bat).',
      'Целевые архивы: gd-ai-editor-src-gd2.2091-geode6.2.0.zip и gd2.2081-geode5.5.3.zip.',
      'Единый источник версий: src/lib/modVersioning.ts.',
      'Команды проверки веб-панели: tsx --test src/lib/*.test.ts, lint, build.',
    ],
  },
  {
    id: 'tasks',
    fileName: 'правила/ЗАДАЧИ.md',
    title: 'Очередь задач (очищено)',
    summary: 'Старые задачи AI Editor GD очищены. Активная очередь — порт BetterEdit на GD 2.2091.',
    keyPoints: [
      'Приоритет 1: портировать HJfod/GMD-API (5 файлов) под Geode 6.2.0 / GD 2.2091 и FileError.',
      'Приоритет 2: перевести 4 компилируемых файла BetterEdit (Backup.{hpp,cpp}, QuickSave.cpp, Pro.hpp) на asp::fs::Path.',
      'Приоритет 3: переписать MoveMenu.cpp и ViewTab.cpp под EditorTab-API v3.0.4.',
      'Приоритет 4: обновить mod.json, gd::string (2 хука), CMakeLists.txt (C++23) и собрать через GitHub Actions.',
    ],
  },
  {
    id: 'changelog',
    fileName: 'правила/ЖУРНАЛ_ВЕРСИЙ.md',
    title: 'Журнал версий (очищено)',
    summary: 'Старые записи v0.1.6–v0.1.8 убраны. Хранится только актуальный порт под Geode 6.2.0.',
    keyPoints: [
      '2026-12-30 · BetterEdit v6.11.0-alpha.1 + GMD-API v1.6.0 (исходники C++23 под GD 2.2091 / Geode 6.2.0, testzip OK, без сборки .geode в контейнере).',
    ],
  },
];
