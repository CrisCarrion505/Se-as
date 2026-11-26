import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Delete,
  Expand,
  Hand,
  MessageSquareHeart,
  Trash2,
} from 'lucide-react';
import type { AacCard } from '../../types/domain';
import { triggerHapticFeedback } from '../../utils/haptics';

interface AacBoardProps {
  cards: AacCard[];
  onOpenGlossaryTerm?: (termId: string) => void;
  onNotify?: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
}

const TONE_CLASSES: Record<AacCard['tone'], string> = {
  emerald: 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]',
  blue: 'border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] text-[var(--badge-recon-text)]',
  amber: 'border-[var(--badge-fossil-border)] bg-[var(--badge-fossil-bg)] text-[var(--badge-fossil-text)]',
  rose: 'border-[var(--focus-ring)] bg-[#fff1f2] text-[#881337]',
};

const CATEGORY_LABELS: Record<AacCard['category'], string> = {
  responder: '1. Responder y pedir (rápido)',
  aula: '2. Participar en la clase',
  ciencias: '3. Hablar de evolución y fósiles',
};

/**
 * Tablero de Comunicación Aumentativa y Alternativa (CAA) visual + señas LSEC.
 * Pensado para niños y personas con discapacidad del habla y/o auditiva:
 * permite armar mensajes visuales sin voz y mostrarlos en pantalla grande a docentes o familia.
 */
export function AacBoard({ cards, onOpenGlossaryTerm, onNotify }: AacBoardProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bigDisplayMode, setBigDisplayMode] = useState(false);

  const selectedCards = selectedIds
    .map((id) => cards.find((c) => c.id === id))
    .filter((c): c is AacCard => Boolean(c));

  const handleAddCard = (card: AacCard) => {
    triggerHapticFeedback(20);
    setSelectedIds((prev) => {
      if (prev.length >= 4) {
        return [...prev.slice(1), card.id];
      }
      return [...prev, card.id];
    });
  };

  const handleRemoveLast = () => {
    setSelectedIds((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setSelectedIds([]);
    setBigDisplayMode(false);
  };

  const handleShowBig = () => {
    if (selectedCards.length === 0) return;
    triggerHapticFeedback([30, 35, 30]);
    setBigDisplayMode(true);
    onNotify?.({
      tone: 'success',
      title: 'Mensaje visual listo en grande',
      body: 'Muestra la pantalla a tu docente, compañero o familia.',
    });
  };

  if (bigDisplayMode && selectedCards.length > 0) {
    return (
      <div className="space-y-4 rounded-2xl border-4 border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[var(--accent-primary)]">
            <MessageSquareHeart className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Mi mensaje visual (sin voz)</span>
          </p>
          <button
            type="button"
            onClick={() => setBigDisplayMode(false)}
            className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-4 py-2 text-sm font-bold text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Volver al tablero</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {selectedCards.map((card, idx) => (
            <div
              key={`${card.id}-big-${idx}`}
              className="flex items-center gap-4 rounded-2xl border-4 border-[var(--text-primary)] bg-[var(--bg-page)] p-4"
            >
              <img
                src={card.pictogramUrl}
                alt=""
                width={96}
                height={96}
                className="h-24 w-24 shrink-0 rounded-xl border-2 border-[var(--border-subtle)] bg-white object-contain p-1.5"
              />
              <div>
                <p className="text-2xl font-extrabold leading-tight text-[var(--text-primary)] sm:text-3xl">
                  {card.label}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-primary)]">
                  <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{card.handCue}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Tira de mensaje visual armado por el niño */}
      <div className="rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <MessageSquareHeart className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Mi tira de comunicación visual (toca de 1 a 4 tarjetas)</span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRemoveLast}
              disabled={selectedCards.length === 0}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] disabled:opacity-50"
            >
              <Delete className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Quitar última</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={selectedCards.length === 0}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Limpiar</span>
            </button>
            <button
              type="button"
              onClick={handleShowBig}
              disabled={selectedCards.length === 0}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-1.5 text-sm font-bold text-[var(--text-inverse)] disabled:opacity-50"
            >
              <Expand className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mostrar en grande</span>
            </button>
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex min-h-20 flex-wrap items-center gap-2.5 rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-3"
        >
          {selectedCards.length === 0 ? (
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              Toca cualquier tarjeta de abajo para formar tu mensaje visual sin hablar (ejemplo:{' '}
              <strong>Tengo pregunta</strong> + <strong>Fósil</strong>).
            </p>
          ) : (
            selectedCards.map((card, idx) => (
              <div
                key={`${card.id}-strip-${idx}`}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-1.5"
              >
                <img
                  src={card.pictogramUrl}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-lg bg-white p-0.5"
                />
                <span className="text-sm font-extrabold text-[var(--text-primary)]">{card.label}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Grupos de tarjetas CAA */}
      {(['responder', 'aula', 'ciencias'] as const).map((cat) => {
        const groupCards = cards.filter((c) => c.category === cat);
        return (
          <section key={cat} aria-label={CATEGORY_LABELS[cat]} className="space-y-2.5">
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
              {CATEGORY_LABELS[cat]}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {groupCards.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => handleAddCard(card)}
                    className={`touch-target flex w-full flex-col items-center gap-2 rounded-xl border-2 p-3 text-center transition-colors hover:brightness-95 ${TONE_CLASSES[card.tone]}`}
                  >
                    <img
                      src={card.pictogramUrl}
                      alt=""
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-xl border border-current/20 bg-white object-contain p-1"
                    />
                    <span className="text-base font-extrabold leading-tight">{card.label}</span>
                    <span className="text-xs font-semibold opacity-90">{card.handCue}</span>
                  </button>

                  {onOpenGlossaryTerm && card.glossaryTermId && (
                    <button
                      type="button"
                      onClick={() => onOpenGlossaryTerm(card.glossaryTermId!)}
                      className="touch-target mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1.5 text-xs font-bold text-[var(--accent-primary)] hover:border-[var(--accent-primary)]"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Ver seña LSEC</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
