import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  Gamepad2,
  Gauge,
  Hand,
  Lightbulb,
  MessageSquareHeart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Type,
  Video,
} from 'lucide-react';
import type {
  AacCard,
  GlossaryCategory,
  GlossaryTerm,
  LsecPracticeItem,
  ReadingLevel,
} from '../../types/domain';
import { LsecSignGuideCard } from '../../components/lsec/LsecSignGuideCard';
import { AccessibleSignViewer3D } from '../../components/lsec/AccessibleSignViewer3D';
import {
  MANUAL_ALPHABET,
  MANUAL_ALPHABET_MAP,
  ManualLetterSvg,
} from '../../components/lsec/SignHandshapeSvg';
import { LsecVideoPlayer } from '../glosario/LsecVideoPlayer';
import { AacBoard } from '../../components/aac/AacBoard';
import { triggerHapticFeedback } from '../../utils/haptics';
import { SignPracticeCamera } from '../../components/lsec/SignPracticeCamera';

interface LsecStudioPageProps {
  terms: GlossaryTerm[];
  aacCards: AacCard[];
  practiceItems: LsecPracticeItem[];
  readingLevel: ReadingLevel;
  onInspectSpecimenIn3D: (specimenId: string) => void;
  onOpenGlossaryTerm: (termId: string) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
  onPrivacyDialogOpenChange?: (open: boolean) => void;
}

type StudioTabId = 'vocabulario' | 'alfabeto' | 'practica' | 'caa' | 'camara';

const CATEGORY_TABS: Array<{ id: 'todas' | GlossaryCategory; label: string }> = [
  { id: 'todas', label: 'Todas las señas' },
  { id: 'aula', label: 'Aula y saludos' },
  { id: 'anatomia', label: 'Cuerpo y cráneo' },
  { id: 'evolucion', label: 'Fósiles y evolución' },
];

const PRESET_WORDS = ['HOLA', 'AYUDA', 'FOSIL', 'CRANEO', 'CAMINAR', 'PIEDRA', 'ARBOL'];

const SPELLING_POOL = ['F', 'O', 'S', 'I', 'L', 'A', 'R', 'M'];

export function LsecStudioPage({
  terms,
  aacCards,
  practiceItems,
  readingLevel,
  onInspectSpecimenIn3D,
  onOpenGlossaryTerm,
  onNotify,
  onPrivacyDialogOpenChange,
}: LsecStudioPageProps) {
  const [activeTab, setActiveTab] = useState<StudioTabId>('vocabulario');
  const [categoryFilter, setCategoryFilter] = useState<'todas' | GlossaryCategory>('todas');
  const [selectedTermId, setSelectedTermId] = useState<string>(terms[0]?.id ?? '');

  // Estado de Alfabeto y Deletreador Dactilológico
  const [customWord, setCustomWord] = useState('HOLA');
  const [spellIdx, setSpellIdx] = useState(0);
  const [isAutoSpelling, setIsAutoSpelling] = useState(false);
  const [spellSpeedMs, setSpellSpeedMs] = useState<900 | 1400>(1400);
  const [inspectedLetter, setInspectedLetter] = useState('A');

  // Estado de Práctica Interactiva de Señas
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [selectedOptionByPractice, setSelectedOptionByPractice] = useState<Record<string, string>>({});
  const [spelledLetters, setSpelledLetters] = useState<string[]>([]);
  const [spellingHint, setSpellingHint] = useState<string | null>(null);
  const [solvedPracticeIds, setSolvedPracticeIds] = useState<string[]>([]);

  const tablistRef = useRef<HTMLDivElement>(null);
  const wordInputId = useId();

  // Fallback de flechas para tablist (modern-web-guidance `tabs`)
  useEffect(() => {
    const list = tablistRef.current;
    if (!list) return;
    if (typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
      const currentIdx = tabs.indexOf(document.activeElement as HTMLButtonElement);
      if (currentIdx === -1) return;

      let nextIdx: number | null = null;
      if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = tabs.length - 1;

      if (nextIdx !== null) {
        event.preventDefault();
        tabs[nextIdx].focus();
      }
    };

    list.addEventListener('keydown', handleKeyDown);
    return () => list.removeEventListener('keydown', handleKeyDown);
  }, []);

  const sanitizedWord = customWord
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-ZÑ]/g, '')
    .slice(0, 14);
  const wordLetters = sanitizedWord.split('');

  useEffect(() => {
    if (!isAutoSpelling || wordLetters.length === 0) return;
    const timer = window.setInterval(() => {
      setSpellIdx((prev) => (prev + 1) % wordLetters.length);
    }, spellSpeedMs);
    return () => window.clearInterval(timer);
  }, [isAutoSpelling, wordLetters.length, spellSpeedMs]);

  const filteredTerms = terms.filter((t) =>
    categoryFilter === 'todas' ? true : t.category === categoryFilter,
  );
  const activeTerm =
    filteredTerms.find((t) => t.id === selectedTermId) ?? filteredTerms[0] ?? terms[0];

  const activePractice = practiceItems[practiceIndex] ?? practiceItems[0];
  const isPracticeSolved = solvedPracticeIds.includes(activePractice.id);

  const handlePracticeOption = (
    item: LsecPracticeItem,
    opt: NonNullable<LsecPracticeItem['options']>[number],
  ) => {
    setSelectedOptionByPractice((prev) => ({ ...prev, [item.id]: opt.id }));
    if (opt.isCorrect) {
      triggerHapticFeedback([35, 40, 35]);
      setSolvedPracticeIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      onNotify({
        tone: 'success',
        title: '¡Práctica lograda!',
        body: item.successMessage,
      });
    } else {
      triggerHapticFeedback(20);
    }
  };

  const handleSpellingTile = (letter: string, targetWord: string) => {
    const nextExpected = targetWord[spelledLetters.length];
    if (!nextExpected) return;

    if (letter === nextExpected) {
      const updated = [...spelledLetters, letter];
      setSpelledLetters(updated);
      setSpellingHint(null);
      triggerHapticFeedback(25);

      if (updated.join('') === targetWord) {
        triggerHapticFeedback([40, 45, 40]);
        setSolvedPracticeIds((prev) =>
          prev.includes(activePractice.id) ? prev : [...prev, activePractice.id],
        );
        onNotify({
          tone: 'success',
          title: `¡Palabra ${targetWord} deletreada!`,
          body: activePractice.successMessage,
        });
      }
    } else {
      triggerHapticFeedback(20);
      setSpellingHint(
        `Pista visual: busca la mano de la letra «${nextExpected}» (llevas ${spelledLetters.join('-') || '0 letras'}).`,
      );
    }
  };

  const tablistFocusGroup = { focusgroup: 'tablist nomemory' } as Record<string, string>;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5">
      {/* Encabezado limpio y enfocado en niños sordos y con discapacidad del habla */}
      <section className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
              <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Espacio Bilingüe · Lengua de Señas Ecuatoriana (LSEC) y Comunicación Visual</span>
            </p>
            <h1
              id="contenido-principal"
              tabIndex={-1}
              className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl"
            >
              {readingLevel === 'infantil'
                ? 'Aprende y usa Señas para explorar la Evolución'
                : 'Taller de Lengua de Señas (LSEC), Dactilología y Comunicación Visual'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] sm:text-base">
              {readingLevel === 'infantil'
                ? 'Todo funciona sin audio y sin hablar: aprende señas paso a paso, deletrea con tus manos, juega sin errores y usa tarjetas para comunicarte.'
                : 'Recurso bilingüe-bicultural 100 % visual para distintas edades (UEEC Latacunga): vocabulario científico y de aula en LSEC, alfabeto manual, práctica formativa y tablero CAA.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onInspectSpecimenIn3D('australopithecus-afarensis')}
            className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
          >
            <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ir al Comparador 3D</span>
          </button>
        </div>

        {/* Pestañas internas del Taller LSEC (una sola fila scrollable — `tabs` guide) */}
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Secciones del Taller de Señas LSEC"
          className="studio-tablist mt-5"
          {...tablistFocusGroup}
        >
          {(
            [
              { id: 'vocabulario', label: '1. Vocabulario en Señas', Icon: BookOpen },
              { id: 'alfabeto', label: '2. Alfabeto y Deletreo', Icon: Type },
              { id: 'practica', label: '3. Practicar Señas', Icon: Gamepad2 },
              { id: 'caa', label: '4. Hablar con Tarjetas (CAA)', Icon: MessageSquareHeart },
              { id: 'camara', label: '5. Cámara y modelo 3D', Icon: Video },
            ] as const
          ).map(({ id, label, Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                id={`studio-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                {...(selected ? ({ focusgroupstart: '' } as Record<string, string>) : {})}
                onClick={() => setActiveTab(id)}
                className="studio-tab"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* PANEL 1: VOCABULARIO VISUAL EN SEÑAS LSEC */}
      <div
        role="tabpanel"
        aria-labelledby="studio-tab-vocabulario"
        hidden={activeTab !== 'vocabulario'}
      >
        {activeTab === 'vocabulario' && activeTerm && (
          <div className="grid gap-5 lg:grid-cols-[310px_1fr] lg:items-start">
            {/* Columna izquierda: Filtros y tarjetas de palabras */}
            <aside className="space-y-3 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
                Elige una palabra para ver su seña
              </p>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar señas por tema">
                {CATEGORY_TABS.map((cat) => {
                  const active = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`touch-target rounded-lg border-2 px-2.5 py-1 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid max-h-[34rem] gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1">
                {filteredTerms.map((item) => {
                  const selected = item.id === activeTerm.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedTermId(item.id)}
                      className={`touch-target flex items-center gap-3 rounded-xl border-2 p-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      <img
                        src={item.pictogramUrl}
                        alt=""
                        width={48}
                        height={48}
                        className="h-12 w-12 shrink-0 rounded-lg border border-[var(--border-subtle)] bg-white object-contain p-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold">{item.term}</p>
                        <p className="text-xs font-semibold text-[var(--text-secondary)]">
                          {item.category === 'aula'
                            ? 'Comunicación en aula'
                            : item.category === 'anatomia'
                              ? 'Rasgo anatómico'
                              : 'Evolución y fósiles'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Columna derecha: Escenario principal de la seña */}
            <article className="space-y-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[var(--border-subtle)] pb-4">
                <div className="flex items-start gap-4">
                  <img
                    src={activeTerm.pictogramUrl}
                    alt={activeTerm.pictogramAlt}
                    width={96}
                    height={96}
                    className="h-24 w-24 shrink-0 rounded-2xl border-2 border-[var(--border-subtle)] bg-white object-contain p-1.5"
                  />
                  <div>
                    <span className="inline-block rounded-full border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-primary)]">
                      {activeTerm.category === 'aula'
                        ? 'Seña de aula y comunicación'
                        : activeTerm.category === 'anatomia'
                          ? 'Seña de anatomía'
                          : 'Seña de evolución humana'}
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
                      {activeTerm.term}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-primary)] sm:text-base">
                      {readingLevel === 'infantil'
                        ? activeTerm.kidDefinition
                        : activeTerm.plainDefinition}
                    </p>
                  </div>
                </div>

                {activeTerm.relatedSpecimenId && (
                  <button
                    type="button"
                    onClick={() => onInspectSpecimenIn3D(activeTerm.relatedSpecimenId!)}
                    className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Ver este concepto en 3D</span>
                  </button>
                )}
              </div>

              {/* Visor 3D/WebAR inmersivo de la seña manual (igual que los cráneos 3D) */}
              <AccessibleSignViewer3D
                title={`Mano 3D animada: ${activeTerm.term}`}
                subtitle="Gira la mano en 360°, cambia a vista «Perfil» o «Dorso», o ajusta la velocidad."
                modelUrl={activeTerm.signModel3D.modelUrl}
                posterUrl={activeTerm.signModel3D.posterUrl}
                altText={activeTerm.signModel3D.altText}
                animationName={activeTerm.signModel3D.animationName}
                defaultOrbit={activeTerm.signModel3D.defaultOrbit}
                twoHands={activeTerm.signModel3D.twoHands}
                handLegend={activeTerm.signModel3D.handLegend}
                onNotify={onNotify}
                onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
              />

              <LsecSignGuideCard term={activeTerm} readingLevel={readingLevel} />

              <LsecVideoPlayer term={activeTerm} />
            </article>
          </div>
        )}
      </div>

      {/* PANEL 2: ALFABETO DACTILOLÓGICO Y DELETREADOR VISUAL */}
      <div
        role="tabpanel"
        aria-labelledby="studio-tab-alfabeto"
        hidden={activeTab !== 'alfabeto'}
      >
        {activeTab === 'alfabeto' && (
          <div className="space-y-5">
            <section className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
              {/* Deletreador interactivo */}
              <div className="space-y-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                    Deletreador visual paso a paso (Dactilología)
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Escribe tu nombre o elige una palabra de ciencias para practicar cada letra con
                    las manos. <em>(La dactilología complementa las señas; no traduce gramática LSEC.)</em>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PRESET_WORDS.map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => {
                        setCustomWord(word);
                        setSpellIdx(0);
                        setInspectedLetter(word[0] ?? 'A');
                        setIsAutoSpelling(false);
                      }}
                      className={`touch-target rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold ${
                        sanitizedWord === word
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {word}
                    </button>
                  ))}
                </div>

                <div>
                  <label htmlFor={wordInputId} className="block text-sm font-bold text-[var(--text-primary)]">
                    O escribe una palabra corta (máx. 14 letras)
                  </label>
                  <input
                    id={wordInputId}
                    type="text"
                    maxLength={14}
                    value={customWord}
                    onChange={(e) => {
                      setCustomWord(e.target.value);
                      setSpellIdx(0);
                      setIsAutoSpelling(false);
                    }}
                    placeholder="Ej.: HOLA, FOSIL o tu nombre"
                    className="touch-target mt-1 w-full rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-base font-bold uppercase tracking-wider text-[var(--text-primary)]"
                  />
                </div>

                {wordLetters.length > 0 && (
                  <div className="space-y-3 rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] p-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <ManualLetterSvg
                        letter={wordLetters[Math.min(spellIdx, wordLetters.length - 1)]}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
                          Letra {Math.min(spellIdx, wordLetters.length - 1) + 1} de {wordLetters.length}
                        </p>
                        <p className="text-3xl font-extrabold text-[var(--text-primary)]">
                          {wordLetters[Math.min(spellIdx, wordLetters.length - 1)]}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                          {
                            MANUAL_ALPHABET_MAP[
                              wordLetters[Math.min(spellIdx, wordLetters.length - 1)]
                            ]?.cue
                          }
                        </p>
                      </div>
                    </div>

                    {/* Controles paso a paso y velocidad */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const next = (spellIdx - 1 + wordLetters.length) % wordLetters.length;
                          setSpellIdx(next);
                          setInspectedLetter(wordLetters[next] ?? 'A');
                        }}
                        className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
                      >
                        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Anterior</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAutoSpelling((v) => !v)}
                        className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-1.5 text-sm font-bold text-[var(--text-inverse)]"
                      >
                        {isAutoSpelling ? (
                          <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{isAutoSpelling ? 'Pausar' : 'Reproducir letras'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const next = (spellIdx + 1) % wordLetters.length;
                          setSpellIdx(next);
                          setInspectedLetter(wordLetters[next] ?? 'A');
                        }}
                        className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
                      >
                        <span>Siguiente</span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-pressed={spellSpeedMs === 1400}
                        onClick={() => setSpellSpeedMs((s) => (s === 1400 ? 900 : 1400))}
                        className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
                      >
                        <Gauge className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{spellSpeedMs === 1400 ? 'Ritmo lento' : 'Ritmo normal'}</span>
                      </button>
                    </div>

                    {/* Secuencia visual completa */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {wordLetters.map((ch, idx) => (
                        <button
                          key={`${ch}-${idx}`}
                          type="button"
                          aria-pressed={idx === spellIdx}
                          onClick={() => {
                            setSpellIdx(idx);
                            setInspectedLetter(ch);
                            setIsAutoSpelling(false);
                          }}
                          className={`touch-target rounded-lg border-2 px-3 py-1 text-sm font-extrabold ${
                            idx === spellIdx
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                          }`}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Visor 3D inmersivo del alfabeto dactilológico (27 letras animadas en 1 modelo GLB) */}
              <div className="space-y-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                  Mano 3D del Alfabeto Manual (A – Z)
                </h2>

                {(() => {
                  const active3DLetter =
                    wordLetters.length > 0 && isAutoSpelling
                      ? wordLetters[Math.min(spellIdx, wordLetters.length - 1)]
                      : inspectedLetter;
                  return (
                    <>
                      <AccessibleSignViewer3D
                        title={`Letra 3D: ${active3DLetter}`}
                        subtitle={MANUAL_ALPHABET_MAP[active3DLetter]?.cue}
                        modelUrl="/models/signs/alfabeto-mano-3d.glb"
                        posterUrl="/posters/signs/alfabeto-mano-3d.svg"
                        altText={`Modelo 3D de mano articulada formando la letra ${active3DLetter} del alfabeto manual`}
                        animationName={`letter_${active3DLetter}`}
                        defaultOrbit="18deg 78deg 114%"
                        handLegend="Toca cualquier letra abajo o reproduce una palabra para ver cómo cambian los dedos en 3D."
                        compact
                        onNotify={onNotify}
                        onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
                      />

                      <div className="flex items-center gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
                        <ManualLetterSvg letter={active3DLetter} size="sm" />
                        <div>
                          <p className="text-base font-extrabold text-[var(--text-primary)]">
                            Letra {active3DLetter}
                          </p>
                          <p className="text-xs font-medium text-[var(--text-secondary)]">
                            {MANUAL_ALPHABET_MAP[active3DLetter]?.cue}
                          </p>
                        </div>
                      </div>
                    </>
                  );
                })()}

                <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
                  {MANUAL_ALPHABET.map((item) => {
                    const selected = item.letter === inspectedLetter;
                    return (
                      <button
                        key={item.letter}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setInspectedLetter(item.letter);
                          setIsAutoSpelling(false);
                        }}
                        className={`touch-target rounded-xl border-2 text-base font-extrabold transition-colors ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
                        }`}
                      >
                        {item.letter}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* PANEL 3: PRACTICAR SEÑAS (JUEGO VISUAL SIN AUDIO NI ERRORES PUNITIVOS) */}
      <div
        role="tabpanel"
        aria-labelledby="studio-tab-practica"
        hidden={activeTab !== 'practica'}
      >
        {activeTab === 'practica' && activePractice && (
          <section className="space-y-5 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                  Practica tus señas jugando (100 % visual)
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Sin reloj, sin sonido y sin puntajes negativos. Recibes pistas visuales si las necesitas.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-3.5 py-1 text-sm font-extrabold text-[var(--status-success-text)]">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {solvedPracticeIds.length} de {practiceItems.length} logrados
                </span>
              </span>
            </div>

            <ol className="flex flex-wrap gap-2" aria-label="Retos de práctica LSEC">
              {practiceItems.map((item, idx) => {
                const solved = solvedPracticeIds.includes(item.id);
                const active = idx === practiceIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={active ? 'step' : undefined}
                      onClick={() => setPracticeIndex(idx)}
                      className={`touch-target inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-sm font-bold ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                          : solved
                            ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                      }`}
                    >
                      {solved && <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      <span>{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="space-y-4">
              <p className="text-lg font-extrabold text-[var(--text-primary)]">
                {readingLevel === 'infantil' ? activePractice.kidPrompt : activePractice.prompt}
              </p>

              {activePractice.type === 'deletrear' && activePractice.targetWord ? (
                <div className="space-y-4">
                  {/* Espacios de la palabra objetivo */}
                  <div className="flex flex-wrap gap-3" aria-label="Letras completadas">
                    {activePractice.targetWord.split('').map((targetChar, idx) => {
                      const filled = spelledLetters[idx];
                      return (
                        <div
                          key={`${targetChar}-${idx}`}
                          className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-3 text-2xl font-extrabold ${
                            filled
                              ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                              : 'border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {filled ? <ManualLetterSvg letter={filled} size="sm" /> : <span>?</span>}
                        </div>
                      );
                    })}
                  </div>

                  {/* Botones de letras en dactilología */}
                  <div className="flex flex-wrap gap-2.5">
                    {SPELLING_POOL.map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => handleSpellingTile(letter, activePractice.targetWord!)}
                        disabled={isPracticeSolved}
                        aria-label={`Elegir mano de la letra ${letter}`}
                        className="touch-target inline-flex flex-col items-center gap-1 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] disabled:opacity-60"
                      >
                        <ManualLetterSvg letter={letter} size="sm" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setSpelledLetters([]);
                        setSpellingHint(null);
                      }}
                      className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)]"
                    >
                      <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Reiniciar palabra</span>
                    </button>
                  </div>

                  {spellingHint && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-xl border-2 border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] p-3.5 text-sm font-bold text-[var(--status-hint-text)]"
                    >
                      <Lightbulb className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                      {spellingHint}
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {activePractice.options?.map((opt) => {
                    const chosen = selectedOptionByPractice[activePractice.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => handlePracticeOption(activePractice, opt)}
                        className={`touch-target flex flex-col items-center gap-2.5 rounded-2xl border-2 p-4 text-center text-sm font-extrabold transition-colors ${
                          chosen && opt.isCorrect
                            ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                            : chosen && !opt.isCorrect
                              ? 'border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] text-[var(--status-hint-text)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
                        }`}
                      >
                        <img
                          src={opt.pictogramUrl}
                          alt=""
                          width={72}
                          height={72}
                          className="h-18 w-18 rounded-xl border border-[var(--border-subtle)] bg-white object-contain p-1"
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div role="status" aria-live="polite">
                {activePractice.options?.map((opt) => {
                  const chosen = selectedOptionByPractice[activePractice.id] === opt.id;
                  if (!chosen || opt.isCorrect) return null;
                  return (
                    <div
                      key={opt.id}
                      className="rounded-xl border-2 border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] p-4 text-sm font-semibold text-[var(--status-hint-text)]"
                    >
                      <Lightbulb className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                      {opt.hintIfWrong}
                    </div>
                  );
                })}

                {isPracticeSolved && (
                  <div className="rounded-xl border-2 border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4 text-[var(--status-success-text)]">
                    <p className="flex items-center gap-2 text-base font-extrabold">
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>{activePractice.successMessage}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenGlossaryTerm(activePractice.termId)}
                        className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--status-success-border)] bg-white px-3.5 py-1.5 text-sm font-bold text-[var(--status-success-text)]"
                      >
                        <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Repasar guía de esta seña</span>
                      </button>
                      {practiceIndex < practiceItems.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setPracticeIndex((i) => i + 1)}
                          className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--status-success-border)] bg-[var(--status-success-border)] px-4 py-1.5 text-sm font-bold text-white"
                        >
                          <span>Siguiente reto</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* PANEL 4: TABLERO CAA DE COMUNICACIÓN VISUAL */}
      <div
        role="tabpanel"
        aria-labelledby="studio-tab-caa"
        hidden={activeTab !== 'caa'}
      >
        {activeTab === 'caa' && (
          <section className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <AacBoard
              cards={aacCards}
              onOpenGlossaryTerm={onOpenGlossaryTerm}
              onNotify={onNotify}
            />
          </section>
        )}
      </div>

      {/* PANEL 5: PRÁCTICA GUIADA CON CÁMARA Y MODELO 3D */}
      <div role="tabpanel" aria-labelledby="studio-tab-camara" hidden={activeTab !== 'camara'}>
        {activeTab === 'camara' && activeTerm && (
          <section className="space-y-4">
            <div className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <h2 className="text-xl font-extrabold">Mira la seña y practica</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Elige una palabra. El modelo muestra la seña y puedes practicarla frente a la cámara.</p>
              <label htmlFor="camera-practice-term" className="mt-4 block text-sm font-bold">Palabra para practicar</label>
              <select
                id="camera-practice-term"
                value={activeTerm.id}
                onChange={(event) => setSelectedTermId(event.target.value)}
                className="mt-1 min-h-11 w-full max-w-md rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-semibold"
              >
                {terms.map((term) => <option key={term.id} value={term.id}>{term.term}</option>)}
              </select>
            </div>
            <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
              <SignPracticeCamera targetWord={activeTerm.term} instruction={`${activeTerm.signGuide.handshape}. ${activeTerm.signGuide.location}. ${activeTerm.signGuide.movement}`} />
              <AccessibleSignViewer3D
                title={`Seña: ${activeTerm.term}`}
                subtitle={activeTerm.signGuide.kidTip}
                modelUrl={activeTerm.signModel3D.modelUrl}
                posterUrl={activeTerm.signModel3D.posterUrl}
                altText={activeTerm.signModel3D.altText}
                animationName={activeTerm.signModel3D.animationName}
                defaultOrbit={activeTerm.signModel3D.defaultOrbit}
                twoHands={activeTerm.signModel3D.twoHands}
                handLegend={activeTerm.signModel3D.handLegend}
                compact
                onNotify={onNotify}
                onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
