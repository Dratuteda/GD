import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  BEGINNER_FORMULA,
  PROMPT_COMPARISONS,
} from '../lib/portingData';
import {
  DEFAULT_PROMPT_DRAFT,
  PROMPT_TASK_OPTIONS,
  copyTextSafe,
  generatePrompt,
  type PromptDraft,
} from '../lib/promptBuilder';

interface PromptWorkbenchProps {
  draft: PromptDraft;
  onChange: (next: PromptDraft) => void;
}

export function PromptWorkbench({ draft, onChange }: PromptWorkbenchProps) {
  const [copied, setCopied] = useState(false);
  const generated = generatePrompt(draft);

  const handleCopy = async () => {
    const ok = await copyTextSafe(generated);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const update = <K extends keyof PromptDraft>(key: K, value: PromptDraft[K]) => {
    onChange({ ...draft, [key]: value });
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="surface-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="type-lg" style={{ color: 'var(--text-primary)' }}>
              Конструктор промпта для мода GD
            </h2>
            <p className="type-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Выберите задачу и заполните пару полей — получится готовый запрос с вашими правилами.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_PROMPT_DRAFT)}
            className="surface-inset surface-hover px-4 py-2 type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw size={16} />
            Сбросить
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PROMPT_TASK_OPTIONS.map((option) => {
            const active = draft.taskType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => update('taskType', option.id)}
                className="px-4 py-2 rounded-xl type-sm font-medium whitespace-nowrap shrink-0 cursor-pointer surface-hover"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="type-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Название мода
                </span>
                <input
                  type="text"
                  value={draft.modName}
                  onChange={(e) => update('modName', e.target.value)}
                  placeholder="BetterEdit"
                  className="surface-inset px-3.5 py-2.5 type-sm w-full"
                  style={{ color: 'var(--text-primary)' }}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="type-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Из какой версии
                </span>
                <input
                  type="text"
                  value={draft.fromVersion}
                  onChange={(e) => update('fromVersion', e.target.value)}
                  className="surface-inset px-3.5 py-2.5 type-sm num w-full"
                  style={{ color: 'var(--text-primary)' }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="type-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Ссылка на исходники (C++)
                </span>
                <input
                  type="text"
                  value={draft.sourceUrl}
                  onChange={(e) => update('sourceUrl', e.target.value)}
                  placeholder="https://github.com/..."
                  className="surface-inset px-3.5 py-2.5 type-sm w-full"
                  style={{ color: 'var(--text-primary)' }}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="type-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  В какую версию
                </span>
                <input
                  type="text"
                  value={draft.toVersion}
                  onChange={(e) => update('toVersion', e.target.value)}
                  className="surface-inset px-3.5 py-2.5 type-sm num w-full"
                  style={{ color: 'var(--text-primary)' }}
                />
              </label>
            </div>

            {draft.taskType === 'fix-error' && (
              <label className="flex flex-col gap-1.5">
                <span className="type-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Фрагмент лога ошибки (20–40 строк)
                </span>
                <textarea
                  value={draft.errorLog}
                  onChange={(e) => update('errorLog', e.target.value)}
                  rows={5}
                  placeholder="error C2065: ... (MSVC или Clang)"
                  className="surface-inset px-3.5 py-2.5 type-sm w-full resize-y"
                  style={{ color: 'var(--text-primary)' }}
                />
              </label>
            )}

            <div className="surface-inset p-4 flex flex-col gap-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.useSovetMode}
                  onChange={(e) => update('useSovetMode', e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span className="type-sm" style={{ color: 'var(--text-primary)' }}>
                  Добавить <strong className="font-semibold">/sovet</strong> — сначала план и риски, без правок кода
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.includeRulesGuard}
                  onChange={(e) => update('includeRulesGuard', e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span className="type-sm" style={{ color: 'var(--text-primary)' }}>
                  Напомнить запреты: без сборки .geode в контейнере, без фейковых отчётов и секретов
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.preserveUserData}
                  onChange={(e) => update('preserveUserData', e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span className="type-sm" style={{ color: 'var(--text-primary)' }}>
                  Сохранять настройки, лицензию и docs/CHAT_HISTORY.txt
                </span>
              </label>
            </div>
          </div>

          <div className="surface-inset p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="type-md" style={{ color: 'var(--text-primary)' }}>
                Готовый промпт
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-xl type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: copied ? 'var(--ok-bg)' : 'var(--accent)',
                  color: copied ? 'var(--ok-text)' : 'var(--accent-text)',
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Скопировано' : 'Копировать'}
              </button>
            </div>
            <pre
              className="type-sm whitespace-pre-wrap break-words m-0 p-3 rounded-xl overflow-y-auto max-h-[380px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {generated}
            </pre>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {BEGINNER_FORMULA.map((item) => (
          <div key={item.index} className="surface-card p-4 flex flex-col gap-1.5">
            <span className="type-sm font-semibold num" style={{ color: 'var(--accent)' }}>
              {item.index}. {item.title}
            </span>
            <p className="type-sm m-0" style={{ color: 'var(--text-secondary)' }}>
              {item.detail}
            </p>
          </div>
        ))}
      </section>

      <section className="surface-card p-5 flex flex-col gap-4">
        <h3 className="type-md" style={{ color: 'var(--text-primary)' }}>
          Примеры для первого вайбкодинга
        </h3>
        <div className="flex flex-col gap-3">
          {PROMPT_COMPARISONS.map((row) => (
            <div key={row.topic} className="surface-inset p-4 flex flex-col gap-3">
              <div className="type-md" style={{ color: 'var(--text-primary)' }}>
                {row.topic}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div
                  className="p-3 rounded-xl type-sm"
                  style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger-text)' }}
                >
                  <div className="font-semibold mb-1">Слабо</div>
                  <div>{row.bad}</div>
                </div>
                <div
                  className="p-3 rounded-xl type-sm"
                  style={{ backgroundColor: 'var(--ok-bg)', color: 'var(--ok-text)' }}
                >
                  <div className="font-semibold mb-1">Лучше</div>
                  <div>{row.good}</div>
                </div>
              </div>
              <p className="type-sm m-0" style={{ color: 'var(--text-muted)' }}>
                Почему: {row.why}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
