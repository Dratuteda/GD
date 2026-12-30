export type PromptTaskType =
  | 'port-source'
  | 'fix-error'
  | 'check-deps'
  | 'update-manifest'
  | 'gh-actions';

export interface PromptTaskOption {
  id: PromptTaskType;
  label: string;
  hint: string;
}

export interface PromptDraft {
  taskType: PromptTaskType;
  modName: string;
  sourceUrl: string;
  fromVersion: string;
  toVersion: string;
  errorLog: string;
  useSovetMode: boolean;
  includeRulesGuard: boolean;
  preserveUserData: boolean;
}

export const PROMPT_TASK_OPTIONS: PromptTaskOption[] = [
  {
    id: 'port-source',
    label: 'Портировать исходники',
    hint: 'Пошаговый перенос C++ мода на Geode 6.2.0',
  },
  {
    id: 'fix-error',
    label: 'Починить ошибку сборки',
    hint: 'Точечный фикс по логу MSVC / Clang',
  },
  {
    id: 'check-deps',
    label: 'Проверить зависимости',
    hint: 'Анализ mod.json без правок кода',
  },
  {
    id: 'update-manifest',
    label: 'Обновить mod.json',
    hint: 'Перевести версии geode, gd и API',
  },
  {
    id: 'gh-actions',
    label: 'Настроить GitHub Actions',
    hint: 'Сборка .geode в облаке без контейнера',
  },
];

export const DEFAULT_PROMPT_DRAFT: PromptDraft = {
  taskType: 'port-source',
  modName: 'BetterEdit',
  sourceUrl: 'https://github.com/HJfod/BetterEdit (ветка v6)',
  fromVersion: 'GD 2.2081 / Geode 5.6.1',
  toVersion: 'GD 2.2091 / Geode 6.2.0',
  errorLog: '',
  useSovetMode: true,
  includeRulesGuard: true,
  preserveUserData: true,
};

export function generatePrompt(draft: PromptDraft): string {
  const lines: string[] = [];
  const modLabel = draft.modName.trim() || 'мод Geometry Dash';
  const sourceLabel = draft.sourceUrl.trim() || '[укажи ссылку на репозиторий с C++ исходниками]';

  if (draft.useSovetMode) {
    lines.push('/sovet');
    lines.push('');
  }

  switch (draft.taskType) {
    case 'port-source':
      lines.push(
        `Задача: портировать ${modLabel} с ${draft.fromVersion} на ${draft.toVersion}.`
      );
      lines.push(`Исходный код: ${sourceLabel}`);
      lines.push('');
      lines.push('Что нужно сделать:');
      lines.push('1. Проверь зависимости в mod.json и укажи, какие уже готовы под 2.2091, а какие нужно обновить или портировать.');
      lines.push('2. Найди ломающие изменения Geode 5 -> 6 (std::filesystem -> asp::fs::Path и .extension() без точки, удаление Task.hpp, переработка кейбиндов и geode::Label, gd::string).');
      lines.push('3. Предложи план правок по шагам — не переписывай весь репозиторий за один раз.');
      break;

    case 'fix-error':
      lines.push(
        `Задача: исправить ошибку сборки ${modLabel} под ${draft.toVersion}.`
      );
      lines.push(`Проект / ветка: ${sourceLabel}`);
      lines.push('');
      lines.push('Лог ошибки (вставь 20–40 строк вокруг ошибки):');
      lines.push(
        draft.errorLog.trim() || '[Вставь сюда текст ошибки MSVC / Clang / CMake]'
      );
      lines.push('');
      lines.push('Исправь именно причину этой ошибки минимальным изменением, не затрагивая работающий код.');
      break;

    case 'check-deps':
      lines.push(
        `Задача: проверить совместимость зависимостей мода ${modLabel} при переходе с ${draft.fromVersion} на ${draft.toVersion}.`
      );
      lines.push(`Репозиторий: ${sourceLabel}`);
      lines.push('');
      lines.push('Выведи таблицу: ID зависимости -> текущая версия -> версия под 2.2091 -> есть ли мажорные изменения.');
      break;

    case 'update-manifest':
      lines.push(
        `Задача: обновить mod.json мода ${modLabel} под ${draft.toVersion}.`
      );
      lines.push(`Репозиторий: ${sourceLabel}`);
      lines.push('');
      lines.push('Проверь поля geode, gd, dependencies, отсутствие UTF-8 BOM и сохранение оригинального id/автора/лицензии.');
      break;

    case 'gh-actions':
      lines.push(
        `Задача: создать workflow .github/workflows/build-geode.yml для сборки ${modLabel} под ${draft.toVersion}.`
      );
      lines.push(`Репозиторий: ${sourceLabel}`);
      lines.push('');
      lines.push('Используй Geode CLI 4.0.0+, SDK 6.2.0 и сборку под Win64 с загрузкой .geode как артефакта.');
      break;
  }

  if (draft.includeRulesGuard || draft.preserveUserData) {
    lines.push('');
    lines.push('Обязательные правила:');
    if (draft.includeRulesGuard) {
      lines.push('- Не запускай сборку .geode (clang/xwin/geode build) внутри 4 ГБ Linux-контейнера.');
      lines.push('- Не заявляй, что сборка или тест в игре прошли, если они реально не запускались.');
      lines.push('- Не пиши API-ключи, токены и пароли открыто.');
    }
    if (draft.preserveUserData) {
      lines.push('- Сохраняй пользовательские настройки, лицензию и docs/CHAT_HISTORY.txt.');
    }
  }

  lines.push('');
  lines.push('Формат ответа: короткий план/итог, список изменённых файлов и честный статус проверки.');

  return lines.join('\n');
}

export function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'true');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
