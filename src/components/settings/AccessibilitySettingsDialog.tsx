import { useEffect, useId, useRef } from 'react';
import {
  Contrast,
  Eye,
  GraduationCap,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import type { VisualPreferences } from '../../types/domain';

interface AccessibilitySettingsDialogProps {
  open: boolean;
  preferences: VisualPreferences;
  onChange: (next: VisualPreferences) => void;
  onReset: () => void;
  onClose: () => void;
}

/**
 * Panel de Personalización Visual (RF-09) y Guía Rápida Docente Multigrado (RF-08).
 * - Nativo <dialog> abierto con showModal() (modern-web-guidance `dialog`)
 * - Acordeones de guía docente con <details> / <summary> sin encabezados dentro de <summary>
 *   (modern-web-guidance `accordion` + `content-first-noise-reduction`)
 */
export function AccessibilitySettingsDialog({
  open,
  preferences,
  onChange,
  onReset,
  onClose,
}: AccessibilitySettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose();
  };

  const closedByAttr = { closedby: 'any' } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="app-drawer-dialog"
      {...closedByAttr}
    >
      <div className="flex min-h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--text-inverse)]"
              aria-hidden="true"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h1 id={titleId} className="text-xl font-bold text-[var(--text-primary)]">
                Accesibilidad, Edad y Guía Docente
              </h1>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Cambios al instante · Sin cuentas ni datos clínicos (RF-08 / RF-09)
              </p>
            </div>
          </div>

          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar ajustes de accesibilidad"
            className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-5">
          {/* 1. Modo de lectura por edad / subnivel (aulas multigrado UEEC) */}
          <fieldset className="space-y-2">
            <legend className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Nivel de lectura (aulas multigrado)</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={preferences.readingLevel === 'infantil'}
                onClick={() => onChange({ ...preferences, readingLevel: 'infantil' })}
                className={`touch-target rounded-xl border-2 px-3 py-2.5 text-left text-sm font-bold ${
                  preferences.readingLevel === 'infantil'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                }`}
              >
                <span className="block">Niños · Fácil</span>
                <span className="block text-xs font-normal opacity-90">Frases cortas y guiadas</span>
              </button>

              <button
                type="button"
                aria-pressed={preferences.readingLevel === 'juvenil'}
                onClick={() => onChange({ ...preferences, readingLevel: 'juvenil' })}
                className={`touch-target rounded-xl border-2 px-3 py-2.5 text-left text-sm font-bold ${
                  preferences.readingLevel === 'juvenil'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                }`}
              >
                <span className="block">Jóvenes · Detallado</span>
                <span className="block text-xs font-normal opacity-90">Datos científicos completos</span>
              </button>
            </div>
          </fieldset>

          {/* 2. Tamaño de texto */}
          <fieldset className="space-y-2">
            <legend className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
              <Type className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Tamaño de letra</span>
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { scale: 1, label: 'Normal' },
                  { scale: 1.15, label: 'Grande' },
                  { scale: 1.3, label: 'Muy grande' },
                ] as const
              ).map(({ scale, label }) => (
                <button
                  key={scale}
                  type="button"
                  aria-pressed={preferences.fontScale === scale}
                  onClick={() => onChange({ ...preferences, fontScale: scale })}
                  className={`touch-target rounded-xl border-2 px-2 py-2 text-sm font-bold ${
                    preferences.fontScale === scale
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* 3. Alto contraste */}
          <fieldset className="space-y-2">
            <legend className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
              <Contrast className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Contraste visual</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={!preferences.highContrast}
                onClick={() => onChange({ ...preferences, highContrast: false })}
                className={`touch-target rounded-xl border-2 px-3 py-2 text-sm font-bold ${
                  !preferences.highContrast
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                }`}
              >
                Estándar (AA)
              </button>
              <button
                type="button"
                aria-pressed={preferences.highContrast}
                onClick={() => onChange({ ...preferences, highContrast: true })}
                className={`touch-target rounded-xl border-2 px-3 py-2 text-sm font-bold ${
                  preferences.highContrast
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                }`}
              >
                Alto contraste (AAA)
              </button>
            </div>
          </fieldset>

          {/* 4. Fondo del visor 3D + Etiquetas 3D */}
          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset className="space-y-2">
              <legend className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                <Palette className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Fondo del visor 3D</span>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={preferences.viewerBackdrop === 'light'}
                  onClick={() => onChange({ ...preferences, viewerBackdrop: 'light' })}
                  className={`touch-target rounded-xl border-2 px-2 py-2 text-xs font-bold ${
                    preferences.viewerBackdrop === 'light'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  Claro neutro
                </button>
                <button
                  type="button"
                  aria-pressed={preferences.viewerBackdrop === 'dark'}
                  onClick={() => onChange({ ...preferences, viewerBackdrop: 'dark' })}
                  className={`touch-target rounded-xl border-2 px-2 py-2 text-xs font-bold ${
                    preferences.viewerBackdrop === 'dark'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  Oscuro neutro
                </button>
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="flex items-center gap-2 text-sm font-extrabold text-[var(--text-primary)]">
                <Eye className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Etiquetas sobre 3D</span>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={preferences.show3DLabels}
                  onClick={() => onChange({ ...preferences, show3DLabels: true })}
                  className={`touch-target rounded-xl border-2 px-2 py-2 text-xs font-bold ${
                    preferences.show3DLabels
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  Visibles
                </button>
                <button
                  type="button"
                  aria-pressed={!preferences.show3DLabels}
                  onClick={() => onChange({ ...preferences, show3DLabels: false })}
                  className={`touch-target rounded-xl border-2 px-2 py-2 text-xs font-bold ${
                    !preferences.show3DLabels
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  Ocultas
                </button>
              </div>
            </fieldset>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Restablecer valores recomendados</span>
          </button>

          {/* Guía rápida docente para aulas multigrado (RF-08) con <details> sin headings en <summary> */}
          <section
            aria-labelledby="guia-docente-heading"
            className="space-y-2.5 border-t-2 border-[var(--border-subtle)] pt-4"
          >
            <h2
              id="guia-docente-heading"
              className="flex items-center gap-2 text-base font-extrabold text-[var(--text-primary)]"
            >
              <GraduationCap className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Guía rápida docente · Aulas multigrado UEEC (RF-08)</span>
            </h2>

            <details className="app-accordion-item">
              <summary className="app-accordion-summary">
                Secuencia sugerida para niños pequeños y apoyo en habla / LSEC
              </summary>
              <div className="app-accordion-body">
                <p>
                  Active el nivel <strong>Niños · Fácil</strong>. Inicie en <strong>Señas LSEC</strong>{' '}
                  practicando las 5 señas de aula (<em>Hola, Entendí, Otra vez, Pregunta, Ayuda</em>) y
                  el <strong>Tablero CAA</strong> para que el estudiante pueda responder sin voz. Luego
                  exploren 1 fósil en 3D y relacionen su pictograma con el deletreo visual.
                </p>
              </div>
            </details>

            <details className="app-accordion-item">
              <summary className="app-accordion-summary">
                Secuencia para básica media / superior en Ciencias Naturales
              </summary>
              <div className="app-accordion-body">
                <p>
                  Cambie a <strong>Jóvenes · Detallado</strong>. Recorra los 3 módulos en orden o por
                  estaciones: <strong>Línea de tiempo</strong> (escala de millones de años),{' '}
                  <strong>Árbol evolutivo</strong> (convivencia de neandertales y Homo sapiens para
                  corregir visiones lineales) y <strong>Comparador 3D</strong> (fósil vs.
                  reconstrucción y 3 retos formativos).
                </p>
              </div>
            </details>

            <details className="app-accordion-item">
              <summary className="app-accordion-summary">
                Cómo probar clips reales en LSEC grabados en la UEEC
              </summary>
              <div className="app-accordion-body">
                <p>
                  En cualquier término de <strong>Señas LSEC</strong> o del <strong>Glosario</strong>,
                  pulse <em>«Probar clip LSEC local en aula»</em> para seleccionar un archivo{' '}
                  <code>.mp4</code> o <code>.webm</code> desde su computadora o teléfono. El video se
                  reproduce 100 % en local (0.75x / 1x y bucle) sin subir imágenes ni rostros a
                  internet.
                </p>
              </div>
            </details>
          </section>
        </div>
      </div>
    </dialog>
  );
}
