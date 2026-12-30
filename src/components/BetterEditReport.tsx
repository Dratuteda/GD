import { useState } from 'react';
import { ArrowRight, Check, Copy, Download, ExternalLink, Terminal } from 'lucide-react';
import {
  BETTER_EDIT_DEPENDENCIES,
  BETTER_EDIT_FINDINGS,
  BETTER_EDIT_PORT_PLAN,
  GITHUB_ACTIONS_TEMPLATE,
  PORTED_ARCHIVES,
  REAL_SOURCE_AUDIT,
  type AuditFinding,
  type DependencyStatus,
} from '../lib/portingData';
import { copyTextSafe } from '../lib/promptBuilder';

interface BetterEditReportProps {
  onSendToPrompt: (taskType: 'port-source' | 'check-deps' | 'gh-actions') => void;
}

const STATUS_META: Record<DependencyStatus, { label: string; color: string; bg: string }> = {
  ready: { label: 'Готов к 2.2091', color: 'var(--ok-text)', bg: 'var(--ok-bg)' },
  'update-required': { label: 'Мажорное обновление', color: 'var(--warn-text)', bg: 'var(--warn-bg)' },
  missing: { label: 'Нет под 2.2091', color: 'var(--danger-text)', bg: 'var(--danger-bg)' },
};

const SEVERITY_META: Record<AuditFinding['severity'], { color: string; bg: string }> = {
  blocker: { color: 'var(--danger-text)', bg: 'var(--danger-bg)' },
  required: { color: 'var(--warn-text)', bg: 'var(--warn-bg)' },
  ok: { color: 'var(--ok-text)', bg: 'var(--ok-bg)' },
};

export function BetterEditReport({ onSendToPrompt }: BetterEditReportProps) {
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);

  const handleCopyWorkflow = async () => {
    const ok = await copyTextSafe(GITHUB_ACTIONS_TEMPLATE);
    if (ok) {
      setCopiedWorkflow(true);
      window.setTimeout(() => setCopiedWorkflow(false), 1800);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="surface-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="type-lg" style={{ color: 'var(--text-primary)' }}>
              Скачать порт под Geode 6.2.0 / GD 2.2091
            </h2>
            <p className="type-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Исходники C++23 проверены (без BOM, testzip OK, баланс скобок 0). Бинарный .geode в 4 ГБ Linux-контейнере не собирался — проверьте через GitHub Actions или Windows MSVC.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSendToPrompt('port-source')}
            className="surface-inset surface-hover px-4 py-2 rounded-xl type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            Собрать промпт
            <ArrowRight size={16} />
          </button>
        </div>

        <div
          className="surface-inset p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="min-w-[240px] flex-1">
            <div className="type-md" style={{ color: 'var(--text-primary)' }}>
              Универсальный .bat для любого ZIP → .geode
            </div>
            <p className="type-sm m-0 mt-1" style={{ color: 'var(--text-secondary)' }}>
              Перетащите любой архив с исходниками на <strong>build-any-geode-zip.bat</strong> или запустите двойным кликом. Скрипт сам найдёт или предложит скачать Geode CLI, безопасно обработает имена вроде <strong>(3)</strong>, найдёт CMake / mod.json, соберёт <strong>.geode</strong>, покажет SHA-256 и предложит установить в игру.
            </p>
          </div>
          <a
            href="/downloads/build-any-geode-zip.bat"
            download="build-any-geode-zip.bat"
            className="px-4 py-2.5 rounded-xl type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 no-underline"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <Terminal size={16} />
            Скачать build-any-geode-zip.bat
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {PORTED_ARCHIVES.map((archive) => (
            <article key={archive.id} className="surface-inset p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="type-md" style={{ color: 'var(--text-primary)' }}>
                    {archive.title}
                  </div>
                  <div className="type-sm num mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {archive.version} · {archive.target} · {archive.filesCount} файлов · {archive.sizeLabel}
                  </div>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-lg type-sm font-medium whitespace-nowrap"
                  style={{ backgroundColor: 'var(--warn-bg)', color: 'var(--warn-text)' }}
                >
                  Исходники · ждёт сборки
                </span>
              </div>

              <p className="type-sm m-0" style={{ color: 'var(--text-secondary)' }}>
                {archive.note}
              </p>

              <div className="type-sm num break-all" style={{ color: 'var(--text-muted)' }}>
                SHA-256: {archive.sha256}
              </div>

              <div className="mt-auto pt-1 flex flex-wrap gap-2">
                <a
                  href={archive.downloadUrl}
                  download={archive.fileName}
                  className="px-4 py-2.5 rounded-xl type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 no-underline"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  <Download size={16} />
                  Скачать ZIP
                </a>
                <a
                  href={archive.batDownloadUrl}
                  download={archive.batFileName}
                  className="surface-hover px-4 py-2.5 rounded-xl type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 no-underline"
                  style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  <Terminal size={16} />
                  Сборка .bat
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="surface-inset p-4">
            <div className="type-sm" style={{ color: 'var(--text-muted)' }}>Версия в v6/mod.json</div>
            <div className="type-md mt-1 num">{BETTER_EDIT_FINDINGS.detectedVersion} → 6.11.0-alpha.1</div>
          </div>
          <div className="surface-inset p-4">
            <div className="type-sm" style={{ color: 'var(--text-muted)' }}>Миграция цели</div>
            <div className="type-md mt-1 num">GD 2.2081 → 2.2091</div>
          </div>
          <div className="surface-inset p-4">
            <div className="type-sm" style={{ color: 'var(--text-muted)' }}>Файлов C++ на аудите</div>
            <div className="type-md mt-1 num">{BETTER_EDIT_FINDINGS.betterEditCppFiles} + {BETTER_EDIT_FINDINGS.gmdApiCppFiles}</div>
          </div>
          <div className="surface-inset p-4">
            <div className="type-sm" style={{ color: 'var(--text-muted)' }}>Стандарт и lib</div>
            <div className="type-md mt-1 num">C++23 · wolfSSL 5.8.0</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={BETTER_EDIT_FINDINGS.sourceRepo}
            target="_blank"
            rel="noreferrer"
            className="surface-inset surface-hover px-4 py-2 type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 no-underline"
            style={{ color: 'var(--text-primary)' }}
          >
            Исходники HJfod/BetterEdit
            <ExternalLink size={15} />
          </a>
          <a
            href={BETTER_EDIT_FINDINGS.submittedRepo}
            target="_blank"
            rel="noreferrer"
            className="surface-inset surface-hover px-4 py-2 type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 no-underline"
            style={{ color: 'var(--text-primary)' }}
          >
            Архив .geode (2.2081)
            <ExternalLink size={15} />
          </a>
        </div>
      </section>

      <section className="surface-card p-5 flex flex-col gap-3">
        <div>
          <h3 className="type-md" style={{ color: 'var(--text-primary)' }}>
            Точные места для правки (по коду)
          </h3>
          <p className="type-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Без догадок: проверено по реальным файлам BetterEdit v6, GMD-API, Geode 6 file.hpp и EditorTab-API v3.0.4.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {REAL_SOURCE_AUDIT.map((finding) => {
            const st = SEVERITY_META[finding.severity];
            return (
              <article key={finding.id} className="surface-inset p-4 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="type-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {finding.repo} · {finding.area}
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-lg type-sm font-medium whitespace-nowrap"
                    style={{ backgroundColor: st.bg, color: st.color }}
                  >
                    {finding.severityLabel}
                  </span>
                </div>
                <div className="type-sm num" style={{ color: 'var(--accent)' }}>
                  {finding.files}
                </div>
                <p className="type-sm m-0" style={{ color: 'var(--text-secondary)' }}>
                  {finding.detail}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="surface-card p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="type-md" style={{ color: 'var(--text-primary)' }}>
              Зависимости BetterEdit на Geode Index
            </h3>
            <p className="type-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Проверка последних версий через api.geode-sdk.org от {BETTER_EDIT_FINDINGS.checkedDate}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSendToPrompt('check-deps')}
            className="surface-inset surface-hover px-4 py-2 type-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            Промпт по зависимостям
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left min-w-[680px]">
            <thead>
              <tr style={{ color: 'var(--text-muted)' }}>
                <th className="py-2.5 pr-4 type-sm font-medium">Зависимость</th>
                <th className="py-2.5 px-3 type-sm font-medium">В BetterEdit</th>
                <th className="py-2.5 px-3 type-sm font-medium">Последняя</th>
                <th className="py-2.5 px-3 type-sm font-medium">Цель</th>
                <th className="py-2.5 px-3 type-sm font-medium">Статус</th>
                <th className="py-2.5 pl-3 type-sm font-medium">Комментарий</th>
              </tr>
            </thead>
            <tbody>
              {BETTER_EDIT_DEPENDENCIES.map((dep) => {
                const st = STATUS_META[dep.status];
                return (
                  <tr
                    key={dep.id}
                    className="surface-hover"
                    style={{ backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <td className="py-3 pr-4 pl-3 type-sm font-medium num rounded-l-xl" style={{ color: 'var(--text-primary)' }}>
                      {dep.id}
                    </td>
                    <td className="py-3 px-3 type-sm num" style={{ color: 'var(--text-secondary)' }}>
                      {dep.currentInBetterEdit}
                    </td>
                    <td className="py-3 px-3 type-sm num" style={{ color: 'var(--text-primary)' }}>
                      {dep.latestOnIndex}
                    </td>
                    <td className="py-3 px-3 type-sm num" style={{ color: 'var(--text-secondary)' }}>
                      GD {dep.latestGd} · {dep.latestGeode}
                    </td>
                    <td className="py-3 px-3 type-sm font-medium whitespace-nowrap">
                      <span
                        className="px-2.5 py-1 rounded-lg inline-block"
                        style={{ backgroundColor: st.bg, color: st.color }}
                      >
                        {st.label}
                      </span>
                    </td>
                    <td className="py-3 pl-3 pr-3 type-sm rounded-r-xl" style={{ color: 'var(--text-secondary)' }}>
                      {dep.note}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
        <div className="surface-card p-5 flex flex-col gap-3">
          <h3 className="type-md" style={{ color: 'var(--text-primary)' }}>
            План переноса BetterEdit на 2.2091
          </h3>
          <div className="flex flex-col gap-2.5">
            {BETTER_EDIT_PORT_PLAN.map((item) => (
              <div key={item.step} className="surface-inset p-3.5 flex gap-3 items-start">
                <span className="type-sm font-semibold num shrink-0" style={{ color: 'var(--accent)' }}>
                  {item.step}
                </span>
                <div>
                  <div className="type-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </div>
                  <p className="type-sm m-0 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="type-md" style={{ color: 'var(--text-primary)' }}>
              GitHub Actions для сборки Win64
            </h3>
            <button
              type="button"
              onClick={handleCopyWorkflow}
              className="surface-inset surface-hover px-4 py-2 type-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                color: copiedWorkflow ? 'var(--ok-text)' : 'var(--text-primary)',
                backgroundColor: copiedWorkflow ? 'var(--ok-bg)' : 'var(--bg-elevated)',
              }}
            >
              {copiedWorkflow ? <Check size={16} /> : <Copy size={16} />}
              {copiedWorkflow ? 'Скопировано' : 'Копировать YAML'}
            </button>
          </div>
          <p className="type-sm m-0" style={{ color: 'var(--text-muted)' }}>
            Сохраните как .github/workflows/build-geode.yml в вашем форке исходников — сборка .geode пройдёт на windows-latest без нагрузки на Linux-контейнер.
          </p>
          <pre
            className="surface-inset p-4 m-0 type-sm whitespace-pre-wrap break-words flex-1"
            style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
          >
            {GITHUB_ACTIONS_TEMPLATE}
          </pre>
        </div>
      </section>
    </div>
  );
}
