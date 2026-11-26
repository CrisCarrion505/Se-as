import { useEffect, useId, useRef } from 'react';
import { Camera, ShieldCheck, Smartphone, UserCheck, X } from 'lucide-react';

interface WebARPrivacyDialogProps {
  open: boolean;
  specimenName: string;
  onCancel: () => void;
  onConfirmAR: () => void;
}

/**
 * Modal de privacidad local obligatorio previo a activateAR() (RF-02, RF-10, RNF-06).
 * Sigue modern-web-guidance `dialog`:
 * - Elemento nativo <dialog> abierto con showModal()
 * - Sin role="dialog", aria-modal ni trap manual de foco (el navegador gestiona top-layer, inert y Esc)
 * - Encabezado <h1> dentro del ámbito del modal (aria-labelledby)
 * - autoFocus en la acción segura («Cancelar»)
 * - Resetea dialog.returnValue = '' al cerrar
 */
export function WebARPrivacyDialog({
  open,
  specimenName,
  onCancel,
  onConfirmAR,
}: WebARPrivacyDialogProps) {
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

  const handleClose = () => {
    const dialog = dialogRef.current;
    const value = dialog?.returnValue ?? '';
    if (dialog) {
      dialog.returnValue = '';
    }
    if (value !== 'confirm') {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="app-modal-dialog"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]"
              aria-hidden="true"
            >
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 id={titleId} className="text-xl font-bold text-[var(--text-primary)]">
                Aviso de privacidad antes de abrir la cámara
              </h1>
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                Realidad Aumentada local para {specimenName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close('cancel')}
            aria-label="Cerrar aviso de privacidad"
            className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-5 space-y-3 text-sm text-[var(--text-primary)]">
          <li className="flex items-start gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              <strong>Procesamiento 100 % local:</strong> la cámara solo se usa en este dispositivo para
              detectar una superficie (como tu mesa) y ubicar el modelo 3D.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <Camera className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              <strong>Sin grabación ni envíos:</strong> no se toman fotos, no se graba video y no se envía
              ninguna imagen a internet ni a servidores externos.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              <strong>Sin datos personales ni biometría:</strong> no se usa reconocimiento facial ni se
              guarda información del estudiante. Usa WebAR en un espacio despejado y por sesiones cortas;
              siempre puedes volver al visor 3D con un toque.
            </span>
          </li>
        </ul>

        <form method="dialog" className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="submit"
            value="cancel"
            autoFocus
            className="touch-target inline-flex items-center justify-center rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            Seguir en visor 3D
          </button>

          <button
            type="submit"
            value="confirm"
            onClick={() => {
              // Se invoca de forma síncrona dentro del clic de usuario para cumplir gesto WebXR
              onConfirmAR();
            }}
            className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-[var(--text-inverse)] hover:bg-[var(--accent-primary-hover)]"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Entiendo, abrir en Realidad Aumentada</span>
          </button>
        </form>
      </div>
    </dialog>
  );
}
