import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeftRight, Gamepad2, Hand, Table2 } from 'lucide-react';
import type {
  ActivityChallenge,
  AnatomyHotspot,
  ReadingLevel,
  Specimen,
} from '../../types/domain';
import { AccessibleModelViewer } from '../../components/viewer3d/AccessibleModelViewer';
import { TraitComparisonTable } from './TraitComparisonTable';
import { GuidedChallengesPanel } from './GuidedChallengesPanel';

interface ComparatorPageProps {
  specimens: Specimen[];
  challenges: ActivityChallenge[];
  readingLevel: ReadingLevel;
  show3DLabels: boolean;
  initialSpecimenAId?: string;
  onOpenGlossaryTerm: (termId: string) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
  onPrivacyDialogOpenChange: (open: boolean) => void;
}

type MobileTabId = 'specimen-a' | 'specimen-b' | 'table' | 'challenges';
type DesktopLowerTabId = 'table' | 'challenges';

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export function ComparatorPage({
  specimens,
  challenges,
  readingLevel,
  show3DLabels,
  initialSpecimenAId,
  onOpenGlossaryTerm,
  onNotify,
  onPrivacyDialogOpenChange,
}: ComparatorPageProps) {
  const isDesktop = useIsDesktop();
  const [specimenAId, setSpecimenAId] = useState(initialSpecimenAId || specimens[0]?.id || '');
  const [specimenBId, setSpecimenBId] = useState(
    specimens.find((s) => s.id === 'homo-neanderthalensis')?.id ??
      specimens[1]?.id ??
      specimens[0]?.id ??
      '',
  );
  const [mobileTab, setMobileTab] = useState<MobileTabId>('specimen-a');
  const [desktopLowerTab, setDesktopLowerTab] = useState<DesktopLowerTabId>('table');
  const [highlightedTrait, setHighlightedTrait] = useState<AnatomyHotspot['traitCategory'] | null>(null);

  const tablistRef = useRef<HTMLDivElement>(null);
  const lowerTablistRef = useRef<HTMLDivElement>(null);
  const selectAId = useId();
  const selectBId = useId();

  useEffect(() => {
    if (initialSpecimenAId && specimens.some((s) => s.id === initialSpecimenAId)) {
      setSpecimenAId(initialSpecimenAId);
    }
  }, [initialSpecimenAId, specimens]);

  const specimenA = specimens.find((s) => s.id === specimenAId) ?? specimens[0];
  const specimenB = specimens.find((s) => s.id === specimenBId) ?? specimens[1] ?? specimens[0];

  // Fallback de teclado con flechas para pestañas (modern-web-guidance `tabs`)
  useEffect(() => {
    const activeList = isDesktop ? lowerTablistRef.current : tablistRef.current;
    if (!activeList) return;
    if (typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const tabs = Array.from(activeList.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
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

    activeList.addEventListener('keydown', handleKeyDown);
    return () => activeList.removeEventListener('keydown', handleKeyDown);
  }, [isDesktop]);

  const handleSwapSpecimens = () => {
    setSpecimenAId(specimenB.id);
    setSpecimenBId(specimenA.id);
    onNotify({
      tone: 'info',
      title: 'Especímenes intercambiados',
      body: `Ahora observas ${specimenB.scientificName} en A y ${specimenA.scientificName} en B.`,
    });
  };

  const handleLoadChallengeSpecimens = (ids: string[]) => {
    if (ids[0] && specimens.some((s) => s.id === ids[0])) {
      setSpecimenAId(ids[0]);
    }
    if (ids[1] && specimens.some((s) => s.id === ids[1])) {
      setSpecimenBId(ids[1]);
    }
    setMobileTab('specimen-a');
    onNotify({
      tone: 'info',
      title: 'Especímenes del reto cargados',
      body: 'Observa los modelos 3D arriba para responder el reto con calma.',
    });
    document.getElementById('contenido-principal')?.scrollIntoView({ behavior: 'smooth' });
  };

  const tablistFocusGroup = { focusgroup: 'tablist nomemory' } as Record<string, string>;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5">
      {/* Cabecera compacta + selectores visuales con miniatura */}
      <section className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--accent-primary)]">
              Módulo 3 (RF-05) · Comparador Anatómico 3D / WebAR
            </p>
            <h1
              id="contenido-principal"
              tabIndex={-1}
              className="mt-0.5 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl"
            >
              {readingLevel === 'infantil'
                ? 'Compara Fósiles y Herramientas en 3D'
                : 'Evidencias Fósiles y Adaptaciones Humanas'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenGlossaryTerm('fosil')}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
            >
              <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Glosario LSEC</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isDesktop) {
                  setDesktopLowerTab('challenges');
                } else {
                  setMobileTab('challenges');
                }
                setTimeout(() => {
                  document.getElementById('retos-guiados')?.scrollIntoView({ behavior: 'smooth' });
                }, 40);
              }}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-4 py-2 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
            >
              <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>3 Retos guiados</span>
            </button>
          </div>
        </div>

        {/* Selectores con miniatura visual de cada espécimen (más claros para niños) */}
        <div className="mt-4 grid gap-3 border-t-2 border-[var(--border-subtle)] pt-3.5 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <div className="flex items-end gap-2.5">
            <img
              src={specimenA.posterUrl}
              alt=""
              width={60}
              height={44}
              className="hidden h-11 w-14 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover sm:block"
            />
            <div className="min-w-0 flex-1">
              <label htmlFor={selectAId} className="block text-xs font-extrabold uppercase text-[var(--text-secondary)]">
                Espécimen A
              </label>
              <select
                id={selectAId}
                value={specimenA.id}
                onChange={(e) => setSpecimenAId(e.target.value)}
                className="touch-target mt-1 w-full rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
              >
                {specimens.map((item) => (
                  <option key={item.id} value={item.id}>
                    {readingLevel === 'infantil' ? item.kidName : `${item.scientificName} — ${item.commonLabel}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSwapSpecimens}
            className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3.5 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <ArrowLeftRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Intercambiar</span>
          </button>

          <div className="flex items-end gap-2.5">
            <img
              src={specimenB.posterUrl}
              alt=""
              width={60}
              height={44}
              className="hidden h-11 w-14 shrink-0 rounded-lg border border-[var(--border-subtle)] object-cover sm:block"
            />
            <div className="min-w-0 flex-1">
              <label htmlFor={selectBId} className="block text-xs font-extrabold uppercase text-[var(--text-secondary)]">
                Espécimen B
              </label>
              <select
                id={selectBId}
                value={specimenB.id}
                onChange={(e) => setSpecimenBId(e.target.value)}
                className="touch-target mt-1 w-full rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)]"
              >
                {specimens.map((item) => (
                  <option key={item.id} value={item.id}>
                    {readingLevel === 'infantil' ? item.kidName : `${item.scientificName} — ${item.commonLabel}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Escenario adaptable: 2 visores en escritorio / 1 único contexto WebGL en móvil (RNF-03) */}
      {isDesktop ? (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <AccessibleModelViewer
              specimen={specimenA}
              panelTitle="Espécimen A"
              readingLevel={readingLevel}
              show3DLabels={show3DLabels}
              onOpenGlossaryTerm={onOpenGlossaryTerm}
              onHighlightTrait={setHighlightedTrait}
              onNotify={onNotify}
              onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
            />
            <AccessibleModelViewer
              specimen={specimenB}
              panelTitle="Espécimen B"
              readingLevel={readingLevel}
              show3DLabels={show3DLabels}
              onOpenGlossaryTerm={onOpenGlossaryTerm}
              onHighlightTrait={setHighlightedTrait}
              onNotify={onNotify}
              onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
            />
          </div>

          {/* Distribución limpia por pestañas debajo de los 2 modelos 3D (menor scroll y menor carga cognitiva) */}
          <section className="space-y-4">
            <div
              ref={lowerTablistRef}
              role="tablist"
              aria-label="Cambiar entre Tabla comparativa y Retos guiados"
              className="studio-tablist rounded-xl bg-[var(--bg-surface)] px-2 pt-1 shadow-sm"
              {...tablistFocusGroup}
            >
              <button
                id="desktop-tab-table"
                type="button"
                role="tab"
                aria-selected={desktopLowerTab === 'table'}
                tabIndex={desktopLowerTab === 'table' ? 0 : -1}
                {...(desktopLowerTab === 'table' ? ({ focusgroupstart: '' } as Record<string, string>) : {})}
                onClick={() => setDesktopLowerTab('table')}
                className="studio-tab"
              >
                <Table2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tabla comparativa</span>
              </button>

              <button
                id="desktop-tab-challenges"
                type="button"
                role="tab"
                aria-selected={desktopLowerTab === 'challenges'}
                tabIndex={desktopLowerTab === 'challenges' ? 0 : -1}
                {...(desktopLowerTab === 'challenges' ? ({ focusgroupstart: '' } as Record<string, string>) : {})}
                onClick={() => setDesktopLowerTab('challenges')}
                className="studio-tab"
              >
                <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>3 Retos de observación</span>
              </button>
            </div>

            <div
              role="tabpanel"
              aria-labelledby="desktop-tab-table"
              hidden={desktopLowerTab !== 'table'}
            >
              {desktopLowerTab === 'table' && (
                <TraitComparisonTable
                  specimenA={specimenA}
                  specimenB={specimenB}
                  readingLevel={readingLevel}
                  highlightedTrait={highlightedTrait}
                  onOpenGlossaryTerm={onOpenGlossaryTerm}
                />
              )}
            </div>

            <div
              role="tabpanel"
              aria-labelledby="desktop-tab-challenges"
              hidden={desktopLowerTab !== 'challenges'}
            >
              {desktopLowerTab === 'challenges' && (
                <GuidedChallengesPanel
                  challenges={challenges}
                  readingLevel={readingLevel}
                  onLoadChallengeSpecimens={handleLoadChallengeSpecimens}
                  onNotify={onNotify}
                />
              )}
            </div>
          </section>
        </>
      ) : (
        <section aria-label="Comparador optimizado para pantalla móvil" className="space-y-4">
          <div
            ref={tablistRef}
            role="tablist"
            aria-label="Cambiar entre Espécimen A, Espécimen B, Tabla y Retos"
            className="mobile-tablist rounded-xl bg-[var(--bg-surface)] px-2 pt-1 shadow-sm"
            {...tablistFocusGroup}
          >
            {(
              [
                { id: 'specimen-a', label: 'Espécimen A' },
                { id: 'specimen-b', label: 'Espécimen B' },
                { id: 'table', label: 'Tabla comparativa' },
                { id: 'challenges', label: 'Retos (3)' },
              ] as const
            ).map(({ id, label }) => {
              const selected = mobileTab === id;
              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  {...(selected ? ({ focusgroupstart: '' } as Record<string, string>) : {})}
                  onClick={() => setMobileTab(id)}
                  className="mobile-tab"
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" aria-labelledby="tab-specimen-a" hidden={mobileTab !== 'specimen-a'}>
            {mobileTab === 'specimen-a' && (
              <AccessibleModelViewer
                specimen={specimenA}
                panelTitle="Espécimen A"
                readingLevel={readingLevel}
                show3DLabels={show3DLabels}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
                onHighlightTrait={setHighlightedTrait}
                onNotify={onNotify}
                onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
              />
            )}
          </div>

          <div role="tabpanel" aria-labelledby="tab-specimen-b" hidden={mobileTab !== 'specimen-b'}>
            {mobileTab === 'specimen-b' && (
              <AccessibleModelViewer
                specimen={specimenB}
                panelTitle="Espécimen B"
                readingLevel={readingLevel}
                show3DLabels={show3DLabels}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
                onHighlightTrait={setHighlightedTrait}
                onNotify={onNotify}
                onPrivacyDialogOpenChange={onPrivacyDialogOpenChange}
              />
            )}
          </div>

          <div role="tabpanel" aria-labelledby="tab-table" hidden={mobileTab !== 'table'}>
            {mobileTab === 'table' && (
              <TraitComparisonTable
                specimenA={specimenA}
                specimenB={specimenB}
                readingLevel={readingLevel}
                highlightedTrait={highlightedTrait}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
              />
            )}
          </div>

          <div role="tabpanel" aria-labelledby="tab-challenges" hidden={mobileTab !== 'challenges'}>
            {mobileTab === 'challenges' && (
              <GuidedChallengesPanel
                challenges={challenges}
                readingLevel={readingLevel}
                onLoadChallengeSpecimens={handleLoadChallengeSpecimens}
                onNotify={onNotify}
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
