import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, Hand, Search, X } from 'lucide-react';
import type { GlossaryTerm, ReadingLevel } from '../../types/domain';
import { LsecSignGuideCard } from '../../components/lsec/LsecSignGuideCard';
import { AccessibleSignViewer3D } from '../../components/lsec/AccessibleSignViewer3D';
import { LsecVideoPlayer } from './LsecVideoPlayer';

interface GlossaryDrawerProps {
  open: boolean;
  terms: GlossaryTerm[];
  readingLevel: ReadingLevel;
  selectedTermId: string | null;
  onSelectTerm: (termId: string) => void;
  onGoToLsecStudio: () => void;
  onNotify?: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
  onPrivacyDialogOpenChange?: (open: boolean) => void;
  onClose: () => void;
}

/**
 * Panel lateral de Glosario visual y LSEC (RF-06) consultable sin perder el visor 3D.
 * Implementado con <dialog> nativo (modern-web-guidance `dialog`).
 */
export function GlossaryDrawer({
  open,
  terms,
  readingLevel,
  selectedTermId,
  onSelectTerm,
  onGoToLsecStudio,
  onNotify,
  onPrivacyDialogOpenChange,
  onClose,
}: GlossaryDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const searchId = useId();
  const [query, setQuery] = useState('');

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

  const filteredTerms = terms.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.term.toLowerCase().includes(q) ||
      item.plainDefinition.toLowerCase().includes(q) ||
      item.kidDefinition.toLowerCase().includes(q)
    );
  });

  const activeTerm =
    filteredTerms.find((t) => t.id === selectedTermId) ??
    terms.find((t) => t.id === selectedTermId) ??
    filteredTerms[0] ??
    terms[0];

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
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h1 id={titleId} className="text-xl font-bold text-[var(--text-primary)]">
                Glosario visual y LSEC
              </h1>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Señas paso a paso · Pictogramas · Sin perder tu escena 3D
              </p>
            </div>
          </div>

          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar glosario"
            className="touch-target inline-flex items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">
          <label htmlFor={searchId} className="block text-sm font-bold text-[var(--text-primary)]">
            Buscar seña o término científico
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej.: fósil, bipedismo, hola, pregunta…"
              className="touch-target w-full rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Términos del glosario">
          {filteredTerms.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              No se encontraron términos con «{query}».
            </p>
          ) : (
            filteredTerms.map((item) => {
              const selected = activeTerm?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectTerm(item.id)}
                  className={`touch-target rounded-lg border-2 px-2.5 py-1 text-xs font-bold transition-colors ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {item.term}
                </button>
              );
            })
          )}
        </div>

        {activeTerm && (
          <div className="mt-4 flex-1 space-y-4 border-t-2 border-[var(--border-subtle)] pt-4">
            <div className="flex items-start gap-3.5">
              <img
                src={activeTerm.pictogramUrl}
                alt={activeTerm.pictogramAlt}
                width={84}
                height={84}
                className="h-20 w-20 shrink-0 rounded-xl border-2 border-[var(--border-subtle)] bg-white object-contain p-1"
              />
              <div>
                <h2 className="text-lg font-extrabold text-[var(--text-primary)]">{activeTerm.term}</h2>
                <p className="mt-1 text-sm text-[var(--text-primary)]">
                  {readingLevel === 'infantil'
                    ? activeTerm.kidDefinition
                    : activeTerm.plainDefinition}
                </p>
              </div>
            </div>

            {open && (
              <AccessibleSignViewer3D
                title={`Mano 3D: ${activeTerm.term}`}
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
            )}

            <LsecSignGuideCard term={activeTerm} readingLevel={readingLevel} compact />

            <LsecVideoPlayer term={activeTerm} />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  dialogRef.current?.close();
                  onGoToLsecStudio();
                }}
                className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-[var(--text-inverse)]"
              >
                <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Abrir Taller completo de Señas</span>
              </button>
              <p className="text-xs text-[var(--text-secondary)]">
                {activeTerm.pictogramLicense}
              </p>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
