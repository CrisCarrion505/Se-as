import { ArrowLeft, CalendarClock } from 'lucide-react';

interface ComingSoonBannerProps {
  moduleCode: string;
  title: string;
  targetSprint: string;
  targetDate: string;
  summary: string;
  highlights: string[];
  onBackToComparator: () => void;
}

export function ComingSoonBanner({
  moduleCode,
  title,
  targetSprint,
  targetDate,
  summary,
  highlights,
  onBackToComparator,
}: ComingSoonBannerProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] px-3.5 py-1 text-sm font-bold text-[var(--badge-recon-text)]">
          <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {targetSprint} · Entrega planificada: {targetDate}
          </span>
        </div>

        <h1
          id="contenido-principal"
          tabIndex={-1}
          className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
        >
          {moduleCode}: {title}
        </h1>

        <p className="mt-3 text-base text-[var(--text-secondary)]">{summary}</p>

        <div className="mt-6 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Alcance previsto para esta iteración
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[var(--text-secondary)]">
            {highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onBackToComparator}
            className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-5 py-3 text-base font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
          >
            <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Volver al Comparador 3D (activo en MVP)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
