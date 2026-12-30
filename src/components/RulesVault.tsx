import { ATTACHED_RULES } from '../lib/portingData';

export function RulesVault() {
  return (
    <div className="flex flex-col gap-4">
      <section className="surface-card p-5 flex flex-col gap-2">
        <h2 className="type-lg" style={{ color: 'var(--text-primary)' }}>
          Прочитанные и запомненные правила
        </h2>
        <p className="type-sm m-0" style={{ color: 'var(--text-muted)' }}>
          Все <span className="num">6</span> файлов из папки правила/ изучены и учитываются в каждом шаге и промпте.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {ATTACHED_RULES.map((doc) => (
          <article key={doc.id} className="surface-card p-5 flex flex-col gap-3">
            <div>
              <div className="type-sm" style={{ color: 'var(--accent)' }}>
                {doc.fileName}
              </div>
              <h3 className="type-md mt-1" style={{ color: 'var(--text-primary)' }}>
                {doc.title}
              </h3>
              <p className="type-sm m-0 mt-1" style={{ color: 'var(--text-muted)' }}>
                {doc.summary}
              </p>
            </div>
            <ul className="m-0 pl-5 flex flex-col gap-1.5">
              {doc.keyPoints.map((point) => (
                <li key={point} className="type-sm" style={{ color: 'var(--text-secondary)' }}>
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
