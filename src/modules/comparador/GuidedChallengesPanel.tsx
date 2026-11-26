import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bone,
  CheckCircle2,
  Compass,
  Equal,
  Eye,
  Hammer,
  Lightbulb,
  Minimize2,
  RotateCcw,
  ScanEye,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react';
import type { ActivityChallenge, ActivityChallengeOption, ReadingLevel } from '../../types/domain';
import { triggerHapticFeedback } from '../../utils/haptics';

interface GuidedChallengesPanelProps {
  challenges: ActivityChallenge[];
  readingLevel?: ReadingLevel;
  onLoadChallengeSpecimens: (specimenIds: string[]) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
}

const OPTION_ICONS: Record<string, typeof Eye> = {
  'scan-eye': ScanEye,
  'minimize-2': Minimize2,
  equal: Equal,
  'alert-triangle': AlertTriangle,
  'shield-check': ShieldCheck,
  eye: Eye,
  bone: Bone,
  waves: Waves,
  hammer: Hammer,
};

export function GuidedChallengesPanel({
  challenges,
  readingLevel = 'infantil',
  onLoadChallengeSpecimens,
  onNotify,
}: GuidedChallengesPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedByChallenge, setSelectedByChallenge] = useState<Record<string, string>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const currentChallenge = challenges[activeIndex];
  const selectedOptionId = selectedByChallenge[currentChallenge.id] ?? null;
  const selectedOption: ActivityChallengeOption | undefined = currentChallenge.options.find(
    (opt) => opt.id === selectedOptionId,
  );
  const isCurrentSolved = solvedIds.includes(currentChallenge.id);
  const allSolved = solvedIds.length === challenges.length;

  const handleChooseOption = (option: ActivityChallengeOption) => {
    setSelectedByChallenge((prev) => ({ ...prev, [currentChallenge.id]: option.id }));

    if (option.isCorrect) {
      triggerHapticFeedback([40, 45, 40]);
      setSolvedIds((prev) => (prev.includes(currentChallenge.id) ? prev : [...prev, currentChallenge.id]));
      onNotify({
        tone: 'success',
        title: `Reto ${currentChallenge.order} completado`,
        body: currentChallenge.successMessage,
      });
    } else {
      triggerHapticFeedback(25);
    }
  };

  const handleRestartAll = () => {
    setActiveIndex(0);
    setSelectedByChallenge({});
    setSolvedIds([]);
    onNotify({
      tone: 'info',
      title: 'Retos reiniciados',
      body: 'Puedes volver a explorar y responder los 3 retos a tu propio ritmo.',
    });
  };

  return (
    <section
      id="retos-guiados"
      aria-labelledby="retos-guiados-heading"
      className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent-primary)]">
            Actividad guiada · Sin audio ni límite de tiempo
          </p>
          <h2 id="retos-guiados-heading" className="mt-1 text-xl font-extrabold text-[var(--text-primary)]">
            3 retos cortos de observación
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Observa los modelos 3D y elige una respuesta. Si te equivocas, recibirás una pista visual sin
            penalización.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLoadChallengeSpecimens(currentChallenge.relatedSpecimenIds)}
          className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
        >
          <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Ver especímenes de este reto</span>
        </button>
      </div>

      <ol className="mt-4 flex flex-wrap gap-2" aria-label="Progreso de los 3 retos">
        {challenges.map((challenge, idx) => {
          const solved = solvedIds.includes(challenge.id);
          const active = idx === activeIndex;
          return (
            <li key={challenge.id}>
              <button
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => setActiveIndex(idx)}
                className={`touch-target inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : solved
                      ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                {solved ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-current text-xs"
                    aria-hidden="true"
                  >
                    {challenge.order}
                  </span>
                )}
                <span>
                  Reto {challenge.order}
                  {solved ? ' (Logrado)' : ''}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 space-y-4">
        <p className="text-base font-extrabold text-[var(--text-primary)] sm:text-lg">
          Reto {currentChallenge.order} de {challenges.length}:{' '}
          {readingLevel === 'infantil' && currentChallenge.kidPrompt
            ? currentChallenge.kidPrompt
            : currentChallenge.prompt}
        </p>

        <div className="grid gap-3">
          {currentChallenge.options.map((option) => {
            const Icon = OPTION_ICONS[option.iconName] ?? Eye;
            const isChosen = selectedOptionId === option.id;
            const showCorrectStyle = isChosen && option.isCorrect;
            const showHintStyle = isChosen && !option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isChosen}
                onClick={() => handleChooseOption(option)}
                className={`touch-target flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors sm:text-base ${
                  showCorrectStyle
                    ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                    : showHintStyle
                      ? 'border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] text-[var(--status-hint-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-current/25 bg-[var(--bg-surface)]"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex-1">
                  {readingLevel === 'infantil' && option.kidLabel ? option.kidLabel : option.label}
                </span>
              </button>
            );
          })}
        </div>

        <div role="status" aria-live="polite">
          {selectedOption && !selectedOption.isCorrect && (
            <div className="rounded-xl border-2 border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] p-4 text-[var(--status-hint-text)]">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Lightbulb className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Pista formativa (puedes intentar otra opción sin penalización)</span>
              </p>
              <p className="mt-1.5 text-sm">{selectedOption.hintIfWrong}</p>
            </div>
          )}

          {selectedOption && selectedOption.isCorrect && (
            <div className="rounded-xl border-2 border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4 text-[var(--status-success-text)]">
              <p className="flex items-center gap-2 text-base font-bold">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{currentChallenge.successMessage}</span>
              </p>
              <p className="mt-1.5 text-sm font-medium">{currentChallenge.scientificTakeaway}</p>

              {activeIndex < challenges.length - 1 && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => Math.min(challenges.length - 1, i + 1))}
                    className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--status-success-border)] bg-[var(--status-success-border)] px-4 py-2 text-sm font-bold text-white hover:opacity-95"
                  >
                    <span>Continuar al Reto {activeIndex + 2}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {allSolved && isCurrentSolved && (
          <div className="rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] p-5">
            <p className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <Sparkles className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>¡Completaste los 3 retos de observación científica!</span>
            </p>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Síntesis: la evolución humana se estudia observando evidencias fósiles y herramientas líticas,
              distinguiendo siempre qué parte es resto fósil y qué parte es reconstrucción ilustrativa.
            </p>
            <div className="mt-3">
              <button
                type="button"
                onClick={handleRestartAll}
                className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Repetir los 3 retos</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
