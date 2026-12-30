import { useEffect, useState } from 'react';
import {
  BookCheck,
  FileCode2,
  ListChecks,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { BetterEditReport } from './components/BetterEditReport';
import { MigrationChecklist } from './components/MigrationChecklist';
import { PromptWorkbench } from './components/PromptWorkbench';
import { RulesVault } from './components/RulesVault';
import {
  DEFAULT_PROMPT_DRAFT,
  type PromptDraft,
  type PromptTaskType,
} from './lib/promptBuilder';
import {
  MAX_FONT_SCALE,
  MIN_FONT_SCALE,
  THEME_OPTIONS,
  applyVisualPreferences,
  loadFontScale,
  loadTheme,
  saveFontScale,
  saveTheme,
  type ThemeMode,
} from './lib/themeConfig';

type NavSection = 'prompts' | 'betteredit' | 'checklist' | 'rules';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof Sparkles }> = [
  { id: 'betteredit', label: 'BetterEdit', icon: FileCode2 },
  { id: 'prompts', label: 'Промпты', icon: Sparkles },
  { id: 'checklist', label: 'Чеклист 6.2', icon: ListChecks },
  { id: 'rules', label: 'Правила', icon: BookCheck },
];

export default function App() {
  const [section, setSection] = useState<NavSection>('betteredit');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [fontScale, setFontScale] = useState<number>(() => loadFontScale());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [promptDraft, setPromptDraft] = useState<PromptDraft>(DEFAULT_PROMPT_DRAFT);

  useEffect(() => {
    applyVisualPreferences(theme, fontScale);
    saveTheme(theme);
    saveFontScale(fontScale);
  }, [theme, fontScale]);

  const handleSelectSection = (next: NavSection) => {
    setSection(next);
    setMobileMenuOpen(false);
  };

  const handleSendToPrompt = (taskType: PromptTaskType) => {
    setPromptDraft({
      ...DEFAULT_PROMPT_DRAFT,
      taskType,
    });
    setSection('prompts');
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full gap-5">
      <div className="px-1">
        <div className="type-lg" style={{ color: 'var(--text-primary)' }}>
          GD Mod Porter
        </div>
        <div className="type-sm num mt-0.5" style={{ color: 'var(--text-muted)' }}>
          2.2081 → 2.2091
        </div>
      </div>

      <nav className="flex flex-col gap-1.5" aria-label="Разделы">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectSection(item.id)}
              className="w-full px-3.5 py-2.5 rounded-xl type-sm font-medium flex items-center gap-3 text-left whitespace-nowrap cursor-pointer surface-hover"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto surface-inset p-3.5 flex flex-col gap-3">
        <div>
          <div className="type-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
            Тема
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className="py-1.5 rounded-lg type-sm font-medium whitespace-nowrap cursor-pointer surface-hover"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                    color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between type-sm">
            <span style={{ color: 'var(--text-secondary)' }}>Масштаб текста</span>
            <span className="num font-medium" style={{ color: 'var(--text-primary)' }}>
              {fontScale}%
            </span>
          </div>
          <input
            type="range"
            min={MIN_FONT_SCALE}
            max={MAX_FONT_SCALE}
            step={5}
            value={fontScale}
            onChange={(e) => setFontScale(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Мобильная шапка */}
      <header
        className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-4 px-4 py-3"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <span className="type-md whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
          GD Mod Porter
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
          className="surface-inset p-2 cursor-pointer"
          style={{ color: 'var(--text-primary)' }}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      {/* Мобильное меню */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[268px] max-w-[85vw] h-full p-4"
            style={{ backgroundColor: 'var(--bg-surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Боковая панель ПК */}
      <aside
        className="hidden lg:block w-[264px] shrink-0 p-4 sticky top-0 h-screen"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        {sidebarContent}
      </aside>

      {/* Основная рабочая область */}
      <main className="flex-1 min-w-0 p-4 lg:p-6 max-w-[1220px] w-full mx-auto">
        {section === 'betteredit' && <BetterEditReport onSendToPrompt={handleSendToPrompt} />}
        {section === 'prompts' && (
          <PromptWorkbench draft={promptDraft} onChange={setPromptDraft} />
        )}
        {section === 'checklist' && <MigrationChecklist />}
        {section === 'rules' && <RulesVault />}
      </main>
    </div>
  );
}
