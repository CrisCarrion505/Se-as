import { useCallback, useEffect, useRef, useState } from 'react';
import specimensRaw from './data/specimens.json';
import glossaryRaw from './data/glossary.json';
import activitiesRaw from './data/activities.json';
import aacCardsRaw from './data/aac-cards.json';
import timelineRaw from './data/timeline.json';
import evoTreeRaw from './data/evo-tree.json';
import lsecPracticeRaw from './data/lsec-practice.json';
import type {
  AacCard,
  ActivityChallenge,
  AppRoute,
  EvoTreeNode,
  EvoTreeQuestion,
  GlossaryTerm,
  LsecPracticeItem,
  Specimen,
  TimelineMilestone,
  VisualPreferences,
} from './types/domain';
import { AppHeader } from './components/layout/AppHeader';
import { VisualToast, type ToastMessage } from './components/feedback/VisualToast';
import { AacCommunicatorDialog } from './components/aac/AacCommunicatorDialog';
import { AccessibilitySettingsDialog } from './components/settings/AccessibilitySettingsDialog';
import { LsecStudioPage } from './modules/senas-lsec/LsecStudioPage';
import { ComparatorPage } from './modules/comparador/ComparatorPage';
import { TimelinePage } from './modules/linea-tiempo/TimelinePage';
import { EvoTreePage } from './modules/arbol-evolutivo/EvoTreePage';
import { GlossaryDrawer } from './modules/glosario/GlossaryDrawer';

const specimens = specimensRaw as Specimen[];
const glossaryTerms = glossaryRaw as GlossaryTerm[];
const challenges = activitiesRaw as ActivityChallenge[];
const aacCards = aacCardsRaw as AacCard[];
const timelineMilestones = timelineRaw as TimelineMilestone[];
const evoTreeData = evoTreeRaw as { nodes: EvoTreeNode[]; questions: EvoTreeQuestion[] };
const lsecPracticeItems = lsecPracticeRaw as LsecPracticeItem[];

const DEFAULT_PREFERENCES: VisualPreferences = {
  readingLevel: 'infantil',
  fontScale: 1,
  highContrast: false,
  viewerBackdrop: 'light',
  show3DLabels: true,
};

const ROUTE_TITLES: Record<AppRoute, string> = {
  'senas-lsec': 'Taller de Señas LSEC y Comunicación | Evolución en Señas 3D (UEEC)',
  comparador: 'Comparador Anatómico 3D/WebAR | Evolución en Señas 3D (UEEC)',
  'linea-tiempo': 'Línea de Tiempo 3D | Evolución en Señas 3D (UEEC)',
  'arbol-evolutivo': 'Árbol Evolutivo Ramificado | Evolución en Señas 3D (UEEC)',
};

export function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('senas-lsec');
  const [focusedSpecimenId, setFocusedSpecimenId] = useState<string>(specimens[0]?.id ?? '');
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [selectedGlossaryId, setSelectedGlossaryId] = useState<string | null>(
    glossaryTerms[0]?.id ?? null,
  );
  const [aacOpen, setAacOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [preferences, setPreferences] = useState<VisualPreferences>(DEFAULT_PREFERENCES);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastSeq = useRef(1);

  // Actualizar <title> en cambios de vista SPA (WCAG 2.4.2)
  useEffect(() => {
    document.title = ROUTE_TITLES[activeRoute];
  }, [activeRoute]);

  // Aplicar preferencias visuales RF-09 en tiempo real mediante tokens CSS
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-scale', String(preferences.fontScale));
    if (preferences.highContrast) {
      root.dataset.contrast = 'high';
    } else {
      delete root.dataset.contrast;
    }
    if (preferences.viewerBackdrop === 'dark') {
      root.dataset.viewerBg = 'dark';
    } else {
      delete root.dataset.viewerBg;
    }
  }, [preferences]);

  const handleNotify = useCallback(
    (next: { tone: 'info' | 'success'; title: string; body: string }) => {
      toastSeq.current += 1;
      setToast({ id: toastSeq.current, ...next });
    },
    [],
  );

  const handleOpenGlossaryTerm = useCallback((termId: string) => {
    setSelectedGlossaryId(termId);
    setGlossaryOpen(true);
  }, []);

  const handleCompareSpecimen = useCallback(
    (specimenId: string) => {
      setFocusedSpecimenId(specimenId);
      setActiveRoute('comparador');
      const found = specimens.find((s) => s.id === specimenId);
      if (found) {
        handleNotify({
          tone: 'info',
          title: 'Modelo cargado en Comparador 3D',
          body: `Ahora puedes girar y comparar ${found.scientificName}.`,
        });
      }
    },
    [handleNotify],
  );

  const isAnyModalOpen = glossaryOpen || aacOpen || settingsOpen || privacyModalOpen;

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <AppHeader
        activeRoute={activeRoute}
        readingLevel={preferences.readingLevel}
        aacOpen={aacOpen}
        settingsOpen={settingsOpen}
        onNavigate={setActiveRoute}
        onOpenAac={() => setAacOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1">
        {activeRoute === 'senas-lsec' && (
          <LsecStudioPage
            terms={glossaryTerms}
            aacCards={aacCards}
            practiceItems={lsecPracticeItems}
            readingLevel={preferences.readingLevel}
            onInspectSpecimenIn3D={handleCompareSpecimen}
            onOpenGlossaryTerm={handleOpenGlossaryTerm}
            onNotify={handleNotify}
            onPrivacyDialogOpenChange={setPrivacyModalOpen}
          />
        )}

        {activeRoute === 'comparador' && (
          <ComparatorPage
            specimens={specimens}
            challenges={challenges}
            readingLevel={preferences.readingLevel}
            show3DLabels={preferences.show3DLabels}
            initialSpecimenAId={focusedSpecimenId}
            onOpenGlossaryTerm={handleOpenGlossaryTerm}
            onNotify={handleNotify}
            onPrivacyDialogOpenChange={setPrivacyModalOpen}
          />
        )}

        {activeRoute === 'linea-tiempo' && (
          <TimelinePage
            milestones={timelineMilestones}
            specimens={specimens}
            readingLevel={preferences.readingLevel}
            show3DLabels={preferences.show3DLabels}
            onOpenGlossaryTerm={handleOpenGlossaryTerm}
            onCompareSpecimen={handleCompareSpecimen}
            onNotify={handleNotify}
            onPrivacyDialogOpenChange={setPrivacyModalOpen}
          />
        )}

        {activeRoute === 'arbol-evolutivo' && (
          <EvoTreePage
            nodes={evoTreeData.nodes}
            questions={evoTreeData.questions}
            readingLevel={preferences.readingLevel}
            onOpenGlossaryTerm={handleOpenGlossaryTerm}
            onCompareSpecimen={handleCompareSpecimen}
            onNotify={handleNotify}
          />
        )}
      </main>

      <footer className="mt-6 border-t-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 text-xs text-[var(--text-secondary)] sm:text-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p>
            <strong>ESPE Sede Latacunga · DSWADI (Grupo 2)</strong> — Entorno inclusivo bilingüe LSEC + 3D/WebAR para la{' '}
            <strong>UEEC Latacunga</strong>.
          </p>
          <p>Sin cuentas · Sin datos clínicos · WCAG 2.2 AA · 100 % visual sin audio ni habla obligatoria</p>
        </div>
      </footer>

      <GlossaryDrawer
        open={glossaryOpen}
        terms={glossaryTerms}
        readingLevel={preferences.readingLevel}
        selectedTermId={selectedGlossaryId}
        onSelectTerm={setSelectedGlossaryId}
        onGoToLsecStudio={() => setActiveRoute('senas-lsec')}
        onNotify={handleNotify}
        onPrivacyDialogOpenChange={setPrivacyModalOpen}
        onClose={() => setGlossaryOpen(false)}
      />

      <AacCommunicatorDialog
        open={aacOpen}
        cards={aacCards}
        onClose={() => setAacOpen(false)}
        onOpenGlossaryTerm={handleOpenGlossaryTerm}
        onNotify={handleNotify}
      />

      <AccessibilitySettingsDialog
        open={settingsOpen}
        preferences={preferences}
        onChange={setPreferences}
        onReset={() => {
          setPreferences(DEFAULT_PREFERENCES);
          handleNotify({
            tone: 'info',
            title: 'Ajustes restablecidos',
            body: 'Se restauró el modo visual estándar y lectura fácil para niños.',
          });
        }}
        onClose={() => setSettingsOpen(false)}
      />

      <VisualToast
        message={toast}
        suppressedByModal={isAnyModalOpen}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
}

export default App;
