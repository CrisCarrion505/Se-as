import { useEffect, useId, useRef } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  tone: 'info' | 'success';
  title: string;
  body: string;
}

interface VisualToastProps {
  message: ToastMessage | null;
  suppressedByModal: boolean;
  onDismiss: () => void;
}

/**
 * Notificación 100 % visual (cero audio) siguiendo modern-web-guidance `persistent-toast-notifications`:
 * - Contenedor persistente role="region" aria-label="Notificaciones visuales"
 * - popover="manual" para no cerrarse con light-dismiss mientras el usuario explora
 * - No se muestra sobre modales abiertos (suppressedByModal)
 * - Anuncio accesible vía document.ariaNotify() si existe, con respaldo aria-live="polite" persistente
 */
export function VisualToast({ message, suppressedByModal, onDismiss }: VisualToastProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const toastId = useId();
  const isVisible = Boolean(message) && !suppressedByModal;

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;

    if (isVisible && message) {
      try {
        if (typeof el.showPopover === 'function' && !el.matches(':popover-open')) {
          el.showPopover();
        }
      } catch {
        // Fallback seguro en entornos de prueba (jsdom) sin Popover API nativa
      }

      const announcement = `${message.title}. ${message.body}`;
      const docWithNotify = document as Document & {
        ariaNotify?: (text: string, options?: { priority?: 'normal' | 'high' }) => void;
      };
      if (typeof docWithNotify.ariaNotify === 'function') {
        docWithNotify.ariaNotify(announcement, { priority: 'normal' });
      }
    } else {
      try {
        if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) {
          el.hidePopover();
        }
      } catch {
        // Ignorar en entornos sin Popover API
      }
    }
  }, [isVisible, message]);

  const popoverAttrs = { popover: 'manual' } as Record<string, string>;

  return (
    <div role="region" aria-label="Notificaciones visuales">
      {/* Región viva persistente como fallback universal de ariaNotify() */}
      <p className="visually-hidden">Anuncios visuales recientes</p>
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {isVisible && message ? `${message.title}. ${message.body}` : ''}
      </div>

      <div
        ref={popoverRef}
        id={toastId}
        {...popoverAttrs}
        className={`visual-toast-popover ${isVisible ? ':popover-open' : ''}`}
        hidden={!isVisible}
      >
        {message && (
          <>
            <span
              className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]"
              aria-hidden="true"
            >
              {message.tone === 'success' ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Info className="h-5 w-5" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[var(--text-primary)]">{message.title}</p>
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{message.body}</p>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cerrar notificación visual"
              popoverTarget={toastId}
              popoverTargetAction="hide"
              className="touch-target inline-flex shrink-0 items-center justify-center rounded-lg border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
