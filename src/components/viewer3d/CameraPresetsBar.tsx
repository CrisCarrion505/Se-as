import { useEffect, useRef } from 'react';
import {
  Eye,
  RotateCcw,
  RotateCw,
  Scan,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CameraPreset } from '../../types/domain';

interface CameraPresetsBarProps {
  specimenName: string;
  viewerId: string;
  presets: CameraPreset[];
  activePresetId: CameraPreset['id'] | null;
  statusMessage: string;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSelectPreset: (preset: CameraPreset) => void;
  onResetView: () => void;
}

/**
 * Barra de controles motrices y de teclado (>= 44x44 px) construida según
 * modern-web-guidance `toolbar`:
 * - role="toolbar" + focusgroup="toolbar wrap"
 * - Fallback roving-tabindex + flechas SOLO cuando focusGroup nativo no existe
 * - aria-pressed únicamente en vistas mutuamente excluyentes (nunca en acciones puntuales)
 * - Región viva role="status" fuera del toolbar para confirmar acciones sin audio
 */
export function CameraPresetsBar({
  specimenName,
  viewerId,
  presets,
  activePresetId,
  statusMessage,
  onRotateLeft,
  onRotateRight,
  onZoomIn,
  onZoomOut,
  onSelectPreset,
  onResetView,
}: CameraPresetsBarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar) return;

    // Instalar fallback de roving tabindex SOLO si el navegador carece de focusgroup nativo
    if (typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype) {
      return;
    }

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button:not([disabled])'));

    const initialItems = getItems();
    initialItems.forEach((btn, idx) => {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      const items = getItems();
      if (!target || !items.includes(target as HTMLButtonElement)) return;
      items.forEach((btn) => {
        btn.tabIndex = btn === target ? 0 : -1;
      });
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const items = getItems();
      if (items.length === 0) return;

      const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
      if (currentIndex === -1) return;

      const rtl = getComputedStyle(bar).direction === 'rtl';
      let nextIndex: number | null = null;

      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + (rtl ? -1 : 1) + items.length) % items.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex + (rtl ? 1 : -1) + items.length) % items.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = items.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        items.forEach((btn, idx) => {
          btn.tabIndex = idx === nextIndex ? 0 : -1;
        });
        items[nextIndex].focus();
      }
    };

    bar.addEventListener('focusin', handleFocusIn);
    bar.addEventListener('keydown', handleKeyDown);
    return () => {
      bar.removeEventListener('focusin', handleFocusIn);
      bar.removeEventListener('keydown', handleKeyDown);
    };
  }, [presets.length]);

  const toolbarFocusGroupAttr = { focusgroup: 'toolbar wrap' } as Record<string, string>;

  return (
    <div className="space-y-2">
      <div
        ref={toolbarRef}
        role="toolbar"
        aria-label={`Controles 3D de ${specimenName}`}
        aria-controls={viewerId}
        className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2"
        {...toolbarFocusGroupAttr}
      >
        <div role="group" aria-label="Rotación y acercamiento" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onRotateLeft}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Rotar izq.</span>
          </button>

          <button
            type="button"
            onClick={onRotateRight}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Rotar der.</span>
          </button>

          <button
            type="button"
            onClick={onZoomIn}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <ZoomIn className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Acercar</span>
          </button>

          <button
            type="button"
            onClick={onZoomOut}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <ZoomOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Alejar</span>
          </button>
        </div>

        <span role="separator" aria-orientation="vertical" className="viewer-toolbar-sep hidden sm:inline-block" />

        <div role="group" aria-label="Vistas anatómicas predefinidas" className="flex flex-wrap gap-1.5">
          {presets.map((preset) => {
            const isPressed = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isPressed}
                onClick={() => onSelectPreset(preset)}
                className={`touch-target inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-bold transition-colors ${
                  isPressed
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{preset.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onResetView}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--text-primary)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <Scan className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Centrar vista</span>
          </button>
        </div>
      </div>

      {/* Región viva persistente fuera del toolbar (toolbar guide) */}
      <p role="status" aria-live="polite" className="text-xs font-medium text-[var(--text-secondary)]">
        {statusMessage ||
          'Usa Tab para entrar a los controles y las flechas izquierda/derecha para recorrerlos.'}
      </p>
    </div>
  );
}
