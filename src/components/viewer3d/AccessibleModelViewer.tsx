import { useEffect, useId, useRef, useState } from 'react';
import { Box, Camera, CheckCircle2, Hand } from 'lucide-react';
import type { AnatomyHotspot, CameraPreset, ReadingLevel, Specimen } from '../../types/domain';
import type { ModelViewerElement } from '../../types/model-viewer';
import { CameraPresetsBar } from './CameraPresetsBar';
import { EvidenceBadge } from './EvidenceBadge';
import { WebARPrivacyDialog } from '../privacy/WebARPrivacyDialog';

// Cargar @google/model-viewer solo en navegador real con WebGL/customElements
if (typeof window !== 'undefined' && typeof customElements !== 'undefined' && !('happyDOM' in window)) {
  const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
  if (!isJsdom) {
    void import('@google/model-viewer');
  }
}

interface AccessibleModelViewerProps {
  specimen: Specimen;
  panelTitle: string;
  readingLevel?: ReadingLevel;
  show3DLabels?: boolean;
  onOpenGlossaryTerm: (termId: string) => void;
  onHighlightTrait: (trait: AnatomyHotspot['traitCategory']) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
  onPrivacyDialogOpenChange?: (open: boolean) => void;
}

const DEFAULT_FOV_DEG = 45;
const MIN_FOV_DEG = 20;
const MAX_FOV_DEG = 65;

export function AccessibleModelViewer({
  specimen,
  panelTitle,
  readingLevel = 'infantil',
  show3DLabels = true,
  onOpenGlossaryTerm,
  onHighlightTrait,
  onNotify,
  onPrivacyDialogOpenChange,
}: AccessibleModelViewerProps) {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const viewerDomId = useId();
  const defaultPreset = specimen.presets[0];

  const [canAR, setCanAR] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [activePresetId, setActivePresetId] = useState<CameraPreset['id'] | null>(
    defaultPreset?.id ?? 'frontal',
  );
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    specimen.hotspots[0]?.id ?? '',
  );
  const [orbitDegrees, setOrbitDegrees] = useState({ theta: 0, phi: 80 });
  const [fovDeg, setFovDeg] = useState(DEFAULT_FOV_DEG);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    setActivePresetId(specimen.presets[0]?.id ?? 'frontal');
    setSelectedHotspotId(specimen.hotspots[0]?.id ?? '');
    setOrbitDegrees({ theta: 0, phi: 80 });
    setFovDeg(DEFAULT_FOV_DEG);
    setStatusMessage(`Modelo cargado: ${specimen.scientificName}.`);
  }, [specimen.id, specimen.presets, specimen.hotspots, specimen.scientificName]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const checkCapability = () => {
      setCanAR(Boolean(viewer.canActivateAR));
    };

    const handleArStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ status?: string }>).detail;
      if (detail?.status === 'failed') {
        onNotify({
          tone: 'info',
          title: 'Realidad Aumentada no disponible en este momento',
          body: 'Puedes continuar explorando todo el contenido en el visor 3D sin perder tu progreso.',
        });
      } else if (detail?.status === 'session-started') {
        onNotify({
          tone: 'success',
          title: 'Sesión WebAR local iniciada',
          body: 'Apunta a una mesa despejada. Puedes volver al visor 3D cuando quieras.',
        });
      }
    };

    viewer.addEventListener('load', checkCapability);
    viewer.addEventListener('ar-status', handleArStatus);
    checkCapability();

    return () => {
      viewer.removeEventListener('load', checkCapability);
      viewer.removeEventListener('ar-status', handleArStatus);
    };
  }, [specimen.id, onNotify]);

  const setPrivacyModalState = (nextOpen: boolean) => {
    setPrivacyOpen(nextOpen);
    onPrivacyDialogOpenChange?.(nextOpen);
  };

  const applyOrbit = (thetaDeg: number, phiDeg: number, message: string) => {
    setOrbitDegrees({ theta: thetaDeg, phi: phiDeg });
    setActivePresetId(null);
    const viewer = viewerRef.current;
    if (viewer) {
      viewer.cameraOrbit = `${thetaDeg}deg ${phiDeg}deg 115%`;
    }
    setStatusMessage(message);
  };

  const handleRotateLeft = () => {
    const nextTheta = orbitDegrees.theta - 30;
    applyOrbit(nextTheta, orbitDegrees.phi, `Modelo rotado 30° a la izquierda (${specimen.scientificName}).`);
  };

  const handleRotateRight = () => {
    const nextTheta = orbitDegrees.theta + 30;
    applyOrbit(nextTheta, orbitDegrees.phi, `Modelo rotado 30° a la derecha (${specimen.scientificName}).`);
  };

  const handleZoomIn = () => {
    const nextFov = Math.max(MIN_FOV_DEG, fovDeg - 7);
    setFovDeg(nextFov);
    const viewer = viewerRef.current;
    if (viewer) {
      viewer.fieldOfView = `${nextFov}deg`;
    }
    setStatusMessage(`Acercamiento aumentado (${specimen.scientificName}).`);
  };

  const handleZoomOut = () => {
    const nextFov = Math.min(MAX_FOV_DEG, fovDeg + 7);
    setFovDeg(nextFov);
    const viewer = viewerRef.current;
    if (viewer) {
      viewer.fieldOfView = `${nextFov}deg`;
    }
    setStatusMessage(`Acercamiento reducido (${specimen.scientificName}).`);
  };

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePresetId(preset.id);
    const viewer = viewerRef.current;
    if (viewer) {
      viewer.cameraOrbit = preset.orbit;
      if (preset.target) {
        viewer.cameraTarget = preset.target;
      }
    }
    setStatusMessage(`Vista «${preset.label}» activada en ${specimen.scientificName}.`);
  };

  const handleResetView = () => {
    const initial = specimen.presets[0];
    setOrbitDegrees({ theta: 0, phi: 80 });
    setFovDeg(DEFAULT_FOV_DEG);
    setActivePresetId(initial?.id ?? 'frontal');
    const viewer = viewerRef.current;
    if (viewer) {
      viewer.cameraOrbit = initial?.orbit ?? '0deg 80deg 115%';
      viewer.cameraTarget = initial?.target ?? '0m 0m 0m';
      viewer.fieldOfView = `${DEFAULT_FOV_DEG}deg`;
    }
    setStatusMessage(`Vista centrada en posición inicial (${specimen.scientificName}).`);
  };

  const handleSelectHotspot = (hotspot: AnatomyHotspot) => {
    setSelectedHotspotId(hotspot.id);
    onHighlightTrait(hotspot.traitCategory);
    setStatusMessage(`Punto seleccionado: ${hotspot.label}.`);
  };

  const handleConfirmAR = () => {
    setPrivacyModalState(false);
    const viewer = viewerRef.current;
    if (!viewer || typeof viewer.activateAR !== 'function') {
      onNotify({
        tone: 'info',
        title: 'Visor 3D activo',
        body: 'Este navegador no pudo iniciar WebAR. Todo el contenido sigue disponible en 3D.',
      });
      return;
    }

    void viewer.activateAR().catch(() => {
      onNotify({
        tone: 'info',
        title: 'Permiso de cámara cancelado o no disponible',
        body: 'Volviste al visor 3D universal con acceso completo al modelo y sus anotaciones.',
      });
    });
  };

  const activeHotspot =
    specimen.hotspots.find((h) => h.id === selectedHotspotId) ?? specimen.hotspots[0];

  const isLatinBinomial = specimen.id !== 'herramienta-litica';

  return (
    <article className="flex flex-col gap-3.5 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
      {/* Cabecera compacta con acceso directo a la seña LSEC */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
            {panelTitle}
          </p>
          <h2 className="mt-0.5 break-words text-lg font-extrabold text-[var(--text-primary)]">
            {readingLevel === 'infantil' ? (
              specimen.kidName
            ) : isLatinBinomial ? (
              <span lang="la" className="italic">
                {specimen.scientificName}
              </span>
            ) : (
              specimen.scientificName
            )}
          </h2>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {specimen.scientificName} · {specimen.approxTimeRange}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <EvidenceBadge kind={specimen.evidenceKind} compact />
          <button
            type="button"
            onClick={() => onOpenGlossaryTerm(specimen.primaryGlossaryTermId)}
            className="touch-target inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-extrabold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
          >
            <Hand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Seña LSEC</span>
          </button>
        </div>
      </div>

      {/* Escenario 3D <model-viewer> protagonista con botón AR nativo bloqueado */}
      <div className="relative h-64 w-full overflow-hidden rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--viewer-bg)] sm:h-72">
        <model-viewer
          ref={viewerRef}
          id={viewerDomId}
          src={specimen.modelUrl}
          poster={specimen.posterUrl}
          alt={specimen.altText}
          loading="lazy"
          camera-controls
          touch-action="pan-y"
          ar
          ar-modes="webxr scene-viewer quick-look"
          ar-scale="auto"
          camera-orbit={defaultPreset?.orbit ?? '0deg 80deg 115%'}
          camera-target={defaultPreset?.target ?? '0m 0m 0m'}
          field-of-view={`${DEFAULT_FOV_DEG}deg`}
          min-field-of-view={`${MIN_FOV_DEG}deg`}
          max-field-of-view={`${MAX_FOV_DEG}deg`}
          shadow-intensity="0.7"
          exposure="1.05"
          interaction-prompt="none"
        >
          <button slot="ar-button" type="button" hidden aria-hidden="true" tabIndex={-1}>
            AR nativo deshabilitado
          </button>

          {show3DLabels &&
            specimen.hotspots.map((hotspot, index) => (
              <button
                key={hotspot.id}
                type="button"
                slot={`hotspot-${hotspot.id}`}
                data-position={hotspot.position}
                data-normal={hotspot.normal}
                aria-pressed={selectedHotspotId === hotspot.id}
                onClick={() => handleSelectHotspot(hotspot)}
                className="mv-hotspot"
              >
                <span aria-hidden="true">{index + 1}</span>
                <span className="visually-hidden">
                  Punto {index + 1}: {hotspot.label}
                </span>
              </button>
            ))}
        </model-viewer>
      </div>

      {/* Barra de controles motrices y vistas predefinidas */}
      <CameraPresetsBar
        specimenName={specimen.scientificName}
        viewerId={viewerDomId}
        presets={specimen.presets}
        activePresetId={activePresetId}
        statusMessage={statusMessage}
        onRotateLeft={handleRotateLeft}
        onRotateRight={handleRotateRight}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSelectPreset={handleSelectPreset}
        onResetView={handleResetView}
      />

      {/* Puntos anatómicos + explicación adaptada a la edad + botón directo a Seña LSEC */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {specimen.hotspots.map((hotspot, index) => {
            const isSelected = activeHotspot?.id === hotspot.id;
            return (
              <button
                key={hotspot.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectHotspot(hotspot)}
                className={`touch-target inline-flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1.5 text-left text-xs font-bold transition-colors sm:text-sm ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                }`}
              >
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--text-primary)] text-xs font-bold text-[var(--text-inverse)]"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span>{hotspot.label}</span>
              </button>
            );
          })}
        </div>

        {activeHotspot && (
          <div className="rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--text-primary)]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{activeHotspot.label}</span>
              </p>
              <EvidenceBadge kind={activeHotspot.evidenceKind} compact />
            </div>

            <p className="mt-1.5 text-sm text-[var(--text-primary)]">
              {readingLevel === 'infantil'
                ? activeHotspot.kidExplanation
                : activeHotspot.plainExplanation}
            </p>

            {activeHotspot.glossaryTermId && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => onOpenGlossaryTerm(activeHotspot.glossaryTermId!)}
                  className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-extrabold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
                >
                  <Hand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Ver seña LSEC de «{activeHotspot.label}»</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Acceso WebAR + Nota científica secundaria bajo <details> (content-first-noise-reduction) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2">
        {canAR ? (
          <button
            type="button"
            onClick={() => setPrivacyModalState(true)}
            aria-haspopup="dialog"
            className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3.5 py-1.5 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ver en Realidad Aumentada</span>
          </button>
        ) : (
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
            <Box className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Visor 3D universal activo</span>
          </p>
        )}

        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {specimen.attribution.license}
        </span>
      </div>

      <details className="app-accordion-item">
        <summary className="app-accordion-summary">
          Nota de rigor científico: qué es fósil y qué es reconstrucción
        </summary>
        <div className="app-accordion-body">
          <p>
            {readingLevel === 'infantil' ? specimen.kidEvidenceNote : specimen.evidenceNote}
          </p>
        </div>
      </details>

      <WebARPrivacyDialog
        open={privacyOpen}
        specimenName={specimen.scientificName}
        onCancel={() => setPrivacyModalState(false)}
        onConfirmAR={handleConfirmAR}
      />
    </article>
  );
}
