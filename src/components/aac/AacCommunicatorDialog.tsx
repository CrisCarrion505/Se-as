import { useEffect, useId, useRef } from 'react';
import { MessageSquareHeart, X } from 'lucide-react';
import type { AacCard } from '../../types/domain';
import { AacBoard } from './AacBoard';

interface AacCommunicatorDialogProps {
  open: boolean;
  cards: AacCard[];
  onClose: () => void;
  onOpenGlossaryTerm: (termId: string) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
}

/**
 * Modal de Comunicación Visual (CAA) siempre accesible desde cualquier módulo.
 * Implementado con <dialog> nativo siguiendo modern-web-guidance `dialog`:
 * - showModal(), sin role="dialog" ni aria-modal
 * - closedby="any" + fallback bounding-rect donde closedBy no existe
 * - reset de dialog.returnValue al cerrar
 */
export function AacCommunicatorDialog({
  open,
  cards,
  onClose,
  onOpenGlossaryTerm,
  onNotify,
}: AacCommunicatorDialogProps) {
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
      className="app-wide-dialog"
      {...closedByAttr}
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--text-inverse)]"
              aria-hidden="true"
            >
              <MessageSquareHeart className="h-6 w-6" />
            </span>
            <div>
              <h1 id={titleId} className="text-xl font-bold text-[var(--text-primary)]">
                Tablero de Comunicación Visual (CAA y Señas)
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Toca tarjetas para expresarte en clase o en casa sin necesidad de hablar.
              </p>
            </div>
          </div>

          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar tablero de comunicación"
            className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <AacBoard
            cards={cards}
            onOpenGlossaryTerm={(termId) => {
              dialogRef.current?.close();
              onOpenGlossaryTerm(termId);
            }}
            onNotify={onNotify}
          />
        </div>
      </div>
    </dialog>
  );
}
