import { useEffect, useId, useRef, useState } from 'react';
import {
  Box,
  Camera,
  Eye,
  Gauge,
  Hand,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Scan,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ModelViewerElement } from '../../types/model-viewer';
import { WebARPrivacyDialog } from '../privacy/WebARPrivacyDialog';

// Cargar @google/model-viewer solo en navegador real con WebGL/customElements
if (typeof window !== 'undefined' && typeof customElements !== 'undefined' && !('happyDOM' in window)) {
  const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
  if (!isJsdom) {
    void import('@google/model-viewer');
  }
}

export interface AccessibleSignViewer3DProps {
  title: string;
  subtitle?: string;
  modelUrl: string;
  posterUrl: string;
  altText: string;
  animationName?: string;
  defaultOrbit?: string;
  twoHands?: boolean;
  handLegend?: string;
  compact?: boolean;
  onNotify?: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
  onPrivacyDialogOpenChange?: (open: boolean) => void;
}

const HAND_PRESETS = [
  { id: 'frente', label: 'Frente', orbit: '12deg 78deg 118%' },
  { id: 'perfil', label: 'Perfil', orbit: '84deg 80deg 118%' },
  { id: 'dorso', label: 'Dorso', orbit: '180deg 78deg 118%' },
  { id: 'arriba', label: 'Arriba', orbit: '10deg 22deg 122%' },
] as const;

const DEFAULT_FOV = 42;
const MIN_FOV = 22;
const MAX_FOV = 62;

/**
 * Visor 3D/WebAR accesible de manos articuladas y animadas para enseñanza de señas (LSEC / dactilología).
 * - Equivalente en inmersión al visor de cráneos: rotación 360°, vistas predefinidas, teclado y WebAR.
 * - Controles de velocidad de animación (0.5x muy lento, 0.75x lento, 1x normal) y pausa/reproducción.
 * - Aviso obligatorio de privacidad local antes de activar la cámara WebAR (RF-02, RF-10, RNF-06).
 */
export function AccessibleSignViewer3D({
  title,
  subtitle,
  modelUrl,
  posterUrl,
  altText,
  animationName,
  defaultOrbit = '16deg 78deg 118%',
  twoHands = false,
  handLegend,
  compact = false,
  onNotify,
  onPrivacyDialogOpenChange,
}: AccessibleSignViewer3DProps) {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const viewerId = useId();
  const [canAR, setCanAR] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 0.75 | 1>(0.75);
  const [activePreset, setActivePreset] = useState<string | null>('frente');
  const [thetaDeg, setThetaDeg] = useState(16);
  const [fovDeg, setFovDeg] = useState(DEFAULT_FOV);
  const [statusMessage, setStatusMessage] = useState('');

  // Sincronizar velocidad y animación cuando cambia el modelo o la letra (animationName)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (animationName) {
      viewer.animationName = animationName;
    }
    viewer.timeScale = speed;
    if (isPlaying && typeof viewer.play === 'function') {
      viewer.play();
    }
  }, [modelUrl, animationName, speed, isPlaying]);

  // Detección progresiva de WebAR (canActivateAR) y retorno seguro
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const handleLoad = () => {
      setCanAR(Boolean(viewer.canActivateAR));
      viewer.timeScale = speed;
      if (animationName) {
        viewer.animationName = animationName;
      }
      if (isPlaying && typeof viewer.play === 'function') {
        viewer.play();
      }
    };

    const handleArStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ status?: string }>).detail;
      if (detail?.status === 'failed') {
        onNotify?.({
          tone: 'info',
          title: 'Realidad Aumentada no disponible ahora',
          body: 'Sigue observando y girando la mano 3D aquí sin perder el movimiento.',
        });
      }
    };

    viewer.addEventListener('load', handleLoad);
    viewer.addEventListener('ar-status', handleArStatus);
    handleLoad();

    return () => {
      viewer.removeEventListener('load', handleLoad);
      viewer.removeEventListener('ar-status', handleArStatus);
    };
  }, [modelUrl, animationName, speed, isPlaying, onNotify]);

  const setPrivacyModalState = (nextOpen: boolean) => {
    setPrivacyOpen(nextOpen);
    onPrivacyDialogOpenChange?.(nextOpen);
  };

  const handleTogglePlay = () => {
    const viewer = viewerRef.current;
    if (!viewer) {
      setIsPlaying((p) => !p);
      return;
    }
    if (isPlaying) {
      if (typeof viewer.pause === 'function') viewer.pause();
      setIsPlaying(false);
      setStatusMessage(`Movimiento pausado en ${title}.`);
    } else {
      if (typeof viewer.play === 'function') viewer.play();
      setIsPlaying(true);
      setStatusMessage(`Reproduciendo movimiento 3D en ${title}.`);
    }
  };

  const handleSpeedChange = (nextSpeed: 0.5 | 0.75 | 1) => {
    setSpeed(nextSpeed);
    if (viewerRef.current) {
      viewerRef.current.timeScale = nextSpeed;
    }
    setStatusMessage(`Velocidad del movimiento 3D ajustada a ${nextSpeed}x.`);
  };

  const handleRotate = (deltaDeg: number) => {
    const nextTheta = thetaDeg + deltaDeg;
    setThetaDeg(nextTheta);
    setActivePreset(null);
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = `${nextTheta}deg 78deg 118%`;
    }
    setStatusMessage(
      `Mano 3D rotada ${Math.abs(deltaDeg)}° hacia la ${deltaDeg < 0 ? 'izquierda' : 'derecha'}.`,
    );
  };

  const handleZoom = (deltaFov: number) => {
    const next = Math.max(MIN_FOV, Math.min(MAX_FOV, fovDeg + deltaFov));
    setFovDeg(next);
    if (viewerRef.current) {
      viewerRef.current.fieldOfView = `${next}deg`;
    }
    setStatusMessage(deltaFov < 0 ? 'Acercamiento aumentado en mano 3D.' : 'Acercamiento reducido en mano 3D.');
  };

  const handleSelectPreset = (preset: (typeof HAND_PRESETS)[number]) => {
    setActivePreset(preset.id);
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = preset.orbit;
    }
    setStatusMessage(`Ángulo «${preset.label}» activado en la mano 3D.`);
  };

  const handleReset = () => {
    setThetaDeg(16);
    setFovDeg(DEFAULT_FOV);
    setActivePreset('frente');
    if (viewerRef.current) {
      viewerRef.current.cameraOrbit = defaultOrbit;
      viewerRef.current.fieldOfView = `${DEFAULT_FOV}deg`;
    }
    setStatusMessage('Vista de la mano 3D centrada.');
  };

  const handleConfirmAR = () => {
    setPrivacyModalState(false);
    const viewer = viewerRef.current;
    if (!viewer || typeof viewer.activateAR !== 'function') {
      onNotify?.({
        tone: 'info',
        title: 'Visor 3D de mano activo',
        body: 'Este navegador no pudo abrir WebAR. Puedes girar la mano 3D libremente aquí.',
      });
      return;
    }
    void viewer.activateAR().catch(() => {
      onNotify?.({
        tone: 'info',
        title: 'Cámara WebAR cancelada',
        body: 'Volviste al visor 3D interactivo de la mano.',
      });
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)] p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--accent-primary)]">
            <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{title}</span>
          </p>
          {subtitle && (
            <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)]">{subtitle}</p>
          )}
        </div>

        <span className="rounded-full border-2 border-dashed border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--badge-recon-text)]">
          Modelo 3D didáctico · Revisión UEEC
        </span>
      </div>

      {/* Escenario interactivo 3D / WebAR de la mano */}
      <div
        className={`relative w-full overflow-hidden rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--viewer-bg)] ${
          compact ? 'h-56' : 'h-64 sm:h-72'
        }`}
      >
        <model-viewer
          ref={viewerRef}
          id={viewerId}
          src={modelUrl}
          poster={posterUrl}
          alt={altText}
          loading="lazy"
          camera-controls
          touch-action="pan-y"
          autoplay
          animation-name={animationName}
          animation-crossfade-duration={300}
          ar
          ar-modes="webxr scene-viewer quick-look"
          ar-scale="auto"
          camera-orbit={defaultOrbit}
          field-of-view={`${DEFAULT_FOV}deg`}
          min-field-of-view={`${MIN_FOV}deg`}
          max-field-of-view={`${MAX_FOV}deg`}
          shadow-intensity="0.65"
          exposure="1.08"
          interaction-prompt="none"
        >
          <button slot="ar-button" type="button" hidden aria-hidden="true" tabIndex={-1}>
            AR nativo deshabilitado
          </button>
        </model-viewer>
      </div>

      {/* Leyenda clara cuando participan dos manos (dominante vs apoyo) */}
      {(twoHands || handLegend) && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
          {twoHands && (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-bold text-[var(--accent-primary)]">
                Puño verde: mano dominante
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] px-2.5 py-0.5 font-bold text-[var(--badge-recon-text)]">
                Puño azul: mano de apoyo
              </span>
            </>
          )}
          {handLegend && <span className="text-[var(--text-secondary)]">{handLegend}</span>}
        </div>
      )}

      {/* Controles de animación 3D (pausa + velocidades lentas para niños) */}
      <div
        role="toolbar"
        aria-label={`Controles de movimiento y ángulo de ${title}`}
        aria-controls={viewerId}
        className="flex flex-wrap items-center gap-1.5 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2"
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-extrabold text-[var(--text-inverse)]"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isPlaying ? 'Pausar 3D' : 'Mover 3D'}</span>
        </button>

        {(
          [
            { value: 0.5, label: '0.5x muy lento' },
            { value: 0.75, label: '0.75x lento' },
            { value: 1, label: '1x normal' },
          ] as const
        ).map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={speed === value}
            onClick={() => handleSpeedChange(value)}
            className={`touch-target inline-flex items-center gap-1 rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold ${
              speed === value
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <Gauge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}

        <span role="separator" aria-orientation="vertical" className="viewer-toolbar-sep hidden sm:inline-block" />

        {/* Ángulos clave para entender la forma de los dedos */}
        {HAND_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            aria-pressed={activePreset === preset.id}
            onClick={() => handleSelectPreset(preset)}
            className={`touch-target inline-flex items-center gap-1 rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold ${
              activePreset === preset.id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{preset.label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => handleRotate(-35)}
          aria-label={`Rotar izquierda ${title}`}
          className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => handleRotate(35)}
          aria-label={`Rotar derecha ${title}`}
          className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => handleZoom(-6)}
          aria-label={`Acercar ${title}`}
          className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => handleZoom(6)}
          aria-label={`Alejar ${title}`}
          className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
        >
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="touch-target inline-flex items-center gap-1 rounded-lg border-2 border-[var(--text-primary)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)]"
        >
          <Scan className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Centrar</span>
        </button>
      </div>

      {/* Pie del visor: WebAR progresivo o respaldo 3D universal */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {canAR ? (
          <button
            type="button"
            onClick={() => setPrivacyModalState(true)}
            aria-haspopup="dialog"
            className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ver mano en Realidad Aumentada</span>
          </button>
        ) : (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <Box className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Gira la mano 360° con dedo, ratón o botones (CC0 1.0)</span>
          </p>
        )}

        <p role="status" aria-live="polite" className="text-xs font-medium text-[var(--text-secondary)]">
          {statusMessage || 'Usa «Perfil» o «Dorso» para ver dónde va cada dedo.'}
        </p>
      </div>

      <WebARPrivacyDialog
        open={privacyOpen}
        specimenName={title}
        onCancel={() => setPrivacyModalState(false)}
        onConfirmAR={handleConfirmAR}
      />
    </div>
  );
}
