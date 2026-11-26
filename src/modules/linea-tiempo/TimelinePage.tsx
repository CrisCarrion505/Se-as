import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  Clock,
  Hand,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type {
  AnatomyHotspot,
  ReadingLevel,
  Specimen,
  TimelineMilestone,
} from '../../types/domain';
import { AccessibleModelViewer } from '../../components/viewer3d/AccessibleModelViewer';
import { triggerHapticFeedback } from '../../utils/haptics';

interface TimelinePageProps {
  milestones: TimelineMilestone[];
  specimens: Specimen[];
  readingLevel: ReadingLevel;
  show3DLabels: boolean;
  onOpenGlossaryTerm: (termId: string) => void;
  onCompareSpecimen: (specimenId: string) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
  onPrivacyDialogOpenChange: (open: boolean) => void;
}

const TIMELINE_QUIZ_OPTIONS = [
  {
    id: 'tq-a',
    label: 'Australopithecus afarensis (~3,9 millones de años)',
    isCorrect: true,
  },
  {
    id: 'tq-b',
    label: 'Homo sapiens (~300.000 años)',
    isCorrect: false,
    hint: 'Pista: mira el primer punto a la izquierda de la línea de tiempo (~3,9 Ma es mucho más antiguo que ~300.000 años).',
  },
  {
    id: 'tq-c',
    label: 'Homo neanderthalensis (~400.000 años)',
    isCorrect: false,
    hint: 'Pista: los neandertales vivieron hace ~400.000 años. Revisa el hito número 1 al comienzo de la línea.',
  },
];

export function TimelinePage({
  milestones,
  specimens,
  readingLevel,
  show3DLabels,
  onOpenGlossaryTerm,
  onCompareSpecimen,
  onNotify,
  onPrivacyDialogOpenChange,
}: TimelinePageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const [, setHighlightedTrait] = useState<AnatomyHotspot['traitCategory'] | null>(null);

  const activeMilestone = milestones[activeIndex] ?? milestones[0];
  const activeSpecimen =
    specimens.find((s) => s.id === activeMilestone.relatedSpecimenId) ?? specimens[0];
  const selectedQuiz = TIMELINE_QUIZ_OPTIONS.find((o) => o.id === quizAnswer);

  const handleChooseQuiz = (optionId: string, isCorrect: boolean) => {
    setQuizAnswer(optionId);
    if (isCorrect) {
      triggerHapticFeedback([35, 40, 35]);
      onNotify({
        tone: 'success',
        title: '¡Reto de tiempo logrado!',
        body: 'Ubicaste correctamente el hallazgo fósil más antiguo de la colección.',
      });
    } else {
      triggerHapticFeedback(20);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5">
      {/* Cabecera compacta + escala temporal interactiva */}
      <section className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Módulo 1 (RF-03) · Evidencias y Tiempo</span>
            </p>
            <h1
              id="contenido-principal"
              tabIndex={-1}
              className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl"
            >
              {readingLevel === 'infantil'
                ? 'Viaje en el Tiempo con Fósiles y Señas'
                : 'Línea de Tiempo Interactiva de Evidencias Fósiles'}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {readingLevel === 'infantil'
                ? 'Toca cada paso del 1 al 5 para ver cuándo vivió cada especie, girar su modelo 3D y aprender su seña.'
                : 'Recorre la escala temporal relativa de 5 hallazgos fósiles y arqueológicos. Observa cómo varios linajes se superponen en el tiempo.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              aria-label="Hito temporal anterior"
              className="touch-target inline-flex items-center gap-1 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-primary)] disabled:opacity-45"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(milestones.length - 1, i + 1))}
              disabled={activeIndex === milestones.length - 1}
              aria-label="Siguiente hito temporal"
              className="touch-target inline-flex items-center gap-1 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3 py-2 text-sm font-bold text-[var(--text-inverse)] disabled:opacity-45"
            >
              <span>Siguiente</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Cinta cronológica horizontal accesible */}
        <ol
          aria-label="Hitos cronológicos de la evolución humana"
          className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
        >
          {milestones.map((m, idx) => {
            const selected = idx === activeIndex;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-current={selected ? 'step' : undefined}
                  onClick={() => setActiveIndex(idx)}
                  className={`touch-target flex h-full w-full flex-col items-start justify-between gap-2 rounded-xl border-2 p-3 text-left transition-colors ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-extrabold ${
                        selected
                          ? 'border-white bg-white text-[var(--accent-primary)]'
                          : 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                      }`}
                    >
                      {m.order}
                    </span>
                    <span className="text-xs font-extrabold">{m.shortEra}</span>
                  </div>

                  <div>
                    <p className="text-sm font-extrabold leading-snug">
                      {readingLevel === 'infantil' ? m.kidTitle : m.title}
                    </p>
                    {m.coexistenceNote && (
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          selected
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--badge-recon-bg)] text-[var(--badge-recon-text)]'
                        }`}
                      >
                        Convivieron en el tiempo
                      </span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Escenario principal equilibrado en 2 columnas: 3D a la izquierda, ficha + LSEC + reto a la derecha */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <AccessibleModelViewer
          specimen={activeSpecimen}
          panelTitle={`Hito ${activeMilestone.order} de ${milestones.length} · ${activeMilestone.shortEra}`}
          readingLevel={readingLevel}
          show3DLabels={show3DLabels}
          onOpenGlossaryTerm={onOpenGlossaryTerm}
          onHighlightTrait={setHighlightedTrait}
          onNotify={onNotify}
          onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
        />

        <div className="space-y-4">
          <article className="space-y-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent-primary)]">
                {activeMilestone.eraLabel}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
                {readingLevel === 'infantil' ? activeMilestone.kidTitle : activeMilestone.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-primary)] sm:text-base">
                {readingLevel === 'infantil'
                  ? activeMilestone.kidSummary
                  : activeMilestone.juvenilSummary}
              </p>
            </div>

            <div className="rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5">
              <p className="text-xs font-extrabold uppercase text-[var(--text-secondary)]">
                Evidencia observable
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {activeMilestone.keyEvidence}
              </p>
            </div>

            {activeMilestone.coexistenceNote && (
              <div className="rounded-xl border-2 border-dashed border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] p-3.5 text-sm font-bold text-[var(--badge-recon-text)]">
                <Sparkles className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                {activeMilestone.coexistenceNote}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenGlossaryTerm(activeMilestone.glossaryTermId)}
                className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
              >
                <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ver seña LSEC de este hito</span>
              </button>

              <button
                type="button"
                onClick={() => onCompareSpecimen(activeSpecimen.id)}
                className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
              >
                <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Abrir en Comparador 3D</span>
              </button>
            </div>
          </article>

          {/* Mini-reto de ubicación temporal (RF-03 + RF-07) */}
          <section
            aria-labelledby="reto-tiempo-heading"
            className="space-y-3 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm"
          >
            <h2 id="reto-tiempo-heading" className="text-base font-extrabold text-[var(--text-primary)]">
              Mini-reto de tiempo (sin reloj)
            </h2>
            <p className="text-sm font-semibold text-[var(--text-secondary)]">
              {readingLevel === 'infantil'
                ? '¿Cuál de estos fósiles vivió primero (es el más antiguo)?'
                : 'Según la escala temporal interactiva, ¿qué especie presenta los fósiles más antiguos de nuestra colección?'}
            </p>

            <div className="grid gap-2">
              {TIMELINE_QUIZ_OPTIONS.map((opt) => {
                const chosen = quizAnswer === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => handleChooseQuiz(opt.id, opt.isCorrect)}
                    className={`touch-target rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition-colors ${
                      chosen && opt.isCorrect
                        ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                        : chosen && !opt.isCorrect
                          ? 'border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] text-[var(--status-hint-text)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div role="status" aria-live="polite">
              {selectedQuiz && selectedQuiz.isCorrect && (
                <p className="flex items-center gap-2 rounded-xl border-2 border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-3 text-sm font-bold text-[var(--status-success-text)]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>¡Exacto! Australopithecus afarensis (~3,9 Ma) es el más antiguo de los 5 hitos.</span>
                </p>
              )}
              {selectedQuiz && !selectedQuiz.isCorrect && (
                <p className="flex items-center gap-2 rounded-xl border-2 border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] p-3 text-sm font-semibold text-[var(--status-hint-text)]">
                  <Lightbulb className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{selectedQuiz.hint}</span>
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
