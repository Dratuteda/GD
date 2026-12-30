import { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { MIGRATION_CHECKLIST } from '../lib/portingData';
import { copyTextSafe } from '../lib/promptBuilder';

const STORAGE_KEY = 'gd_porter_checklist_v1';

type FilterMode = 'all' | 'todo' | 'done';

function loadCheckedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function MigrationChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadCheckedIds());
  const [filter, setFilter] = useState<FilterMode>('all');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const persist = (next: string[]) => {
    setCheckedIds(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const toggle = (id: string) => {
    if (checkedIds.includes(id)) {
      persist(checkedIds.filter((item) => item !== id));
    } else {
      persist([...checkedIds, id]);
    }
  };

  const doneCount = checkedIds.length;
  const totalCount = MIGRATION_CHECKLIST.length;
  const remaining = useMemo(
    () => MIGRATION_CHECKLIST.filter((item) => !checkedIds.includes(item.id)),
    [checkedIds]
  );

  const visible = useMemo(() => {
    if (filter === 'todo') return remaining;
    if (filter === 'done') return MIGRATION_CHECKLIST.filter((i) => checkedIds.includes(i.id));
    return MIGRATION_CHECKLIST;
  }, [checkedIds, filter, remaining]);

  const copyRemainingAsPrompt = async () => {
    const list = remaining.length > 0 ? remaining : MIGRATION_CHECKLIST;
    const text = [
      'Проверь мой мод GD 2.2081 → 2.2091 (Geode 5.5.3 → 6.2.0) по следующим пунктам:',
      '',
      ...list.map((item, i) => `${i + 1}. ${item.title} — ${item.detail}`),
      '',
      'Не собирай .geode внутри 4 ГБ Linux-контейнера. Честно отметь, что реально проверено.',
    ].join('\n');
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="surface-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="type-lg" style={{ color: 'var(--text-primary)' }}>
              Чеклист Geode 5.5.3 → 6.2.0
            </h2>
            <p className="type-sm mt-1 num" style={{ color: 'var(--text-muted)' }}>
              Выполнено {doneCount} из {totalCount} пунктов · сохраняется локально
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyRemainingAsPrompt}
              className="px-4 py-2 rounded-xl type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: copiedPrompt ? 'var(--ok-bg)' : 'var(--accent)',
                color: copiedPrompt ? 'var(--ok-text)' : 'var(--accent-text)',
              }}
            >
              {copiedPrompt ? <Check size={16} /> : <Copy size={16} />}
              {copiedPrompt ? 'Скопировано' : 'В промпт'}
            </button>
            <button
              type="button"
              onClick={() => persist([])}
              className="surface-inset surface-hover px-4 py-2 type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <RotateCcw size={16} />
              Сбросить
            </button>
          </div>
        </div>

        <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Все (${totalCount})` },
              { id: 'todo', label: `Осталось (${remaining.length})` },
              { id: 'done', label: `Готово (${doneCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className="px-4 py-2 rounded-xl type-sm font-medium num whitespace-nowrap shrink-0 cursor-pointer surface-hover"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <div className="surface-inset p-6 text-center type-sm" style={{ color: 'var(--text-muted)' }}>
            В этом фильтре пока пусто.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {visible.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <div key={item.id} className="surface-inset p-4 flex flex-col gap-2">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(item.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                    />
                    <div className="flex-1 min-w-0">
                      <div
                        className="type-sm font-semibold"
                        style={{
                          color: checked ? 'var(--text-muted)' : 'var(--text-primary)',
                          textDecoration: checked ? 'line-through' : 'none',
                        }}
                      >
                        {item.title}
                      </div>
                      <p className="type-sm m-0 mt-1" style={{ color: 'var(--text-secondary)' }}>
                        {item.detail}
                      </p>
                    </div>
                  </label>
                  {item.snippet && (
                    <pre
                      className="m-0 ml-7 p-3 rounded-xl type-sm whitespace-pre-wrap break-words"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-sans)',
                      }}
                    >
                      {item.snippet}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
