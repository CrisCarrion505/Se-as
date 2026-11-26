import { useState } from 'react';
import { Eye, Hand, MapPin, Move, Smile, Sparkles } from 'lucide-react';
import type { GlossaryTerm, ReadingLevel } from '../../types/domain';
import { ManualLetterSvg, SignHandshapeSvg } from './SignHandshapeSvg';

interface LsecSignGuideCardProps {
  term: GlossaryTerm;
  readingLevel: ReadingLevel;
  compact?: boolean;
}

/**
 * Guía visual de la seña en 4 parámetros reales de lengua de señas:
 * 1) Configuración manual, 2) Ubicación, 3) Movimiento, 4) Expresión facial,
 * más práctica visual de dactilología letra por letra.
 */
export function LsecSignGuideCard({
  term,
  readingLevel,
  compact = false,
}: LsecSignGuideCardProps) {
  const letters = term.signGuide.fingerspellingWord
    .toUpperCase()
    .split('')
    .filter((ch) => /[A-ZÑ]/.test(ch));

  const [activeLetterIdx, setActiveLetterIdx] = useState(0);
  const safeIdx = Math.min(activeLetterIdx, Math.max(0, letters.length - 1));

  return (
    <div className="space-y-3 rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
          <Hand className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Guía visual para practicar la seña</span>
        </p>
        <span className="rounded-full border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-primary)]">
          Apoyo didáctico · Revisión UEEC
        </span>
      </div>

      {/* Consejo amigable para niños */}
      <div className="flex items-center gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <SignHandshapeSvg kind={term.signGuide.handshapeIcon} className="h-16 w-16 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{readingLevel === 'infantil' ? 'Cómo hacerla fácil' : 'Clave visual de ejecución'}</span>
          </p>
          <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">{term.signGuide.kidTip}</p>
        </div>
      </div>

      {/* Los 4 parámetros visuales de la seña */}
      <dl className={`grid gap-2 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2'}`}>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--accent-primary)]">
            <Hand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>1. Forma de mano</span>
          </dt>
          <dd className="mt-1 text-sm text-[var(--text-primary)]">{term.signGuide.handshape}</dd>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--accent-primary)]">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>2. Dónde va</span>
          </dt>
          <dd className="mt-1 text-sm text-[var(--text-primary)]">{term.signGuide.location}</dd>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--accent-primary)]">
            <Move className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>3. Movimiento</span>
          </dt>
          <dd className="mt-1 text-sm text-[var(--text-primary)]">{term.signGuide.movement}</dd>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--accent-primary)]">
            <Smile className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>4. Cara y expresión</span>
          </dt>
          <dd className="mt-1 text-sm text-[var(--text-primary)]">
            {term.signGuide.facialExpression}
          </dd>
        </div>
      </dl>

      {/* Tira rápida de deletreo dactilológico */}
      {letters.length > 0 && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
            <Eye className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Deletreo visual (dactilología): {term.signGuide.fingerspellingWord}</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {letters.map((ch, idx) => {
              const selected = idx === safeIdx;
              return (
                <button
                  key={`${term.id}-${ch}-${idx}`}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveLetterIdx(idx)}
                  aria-label={`Letra ${ch} de ${term.signGuide.fingerspellingWord}`}
                  className={`touch-target inline-flex flex-col items-center rounded-xl border-2 p-1.5 transition-colors ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <ManualLetterSvg letter={ch} size="sm" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
