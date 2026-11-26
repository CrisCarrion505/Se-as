import {
  Clock,
  GitBranch,
  Hand,
  Layers,
  MessageSquareHeart,
  SlidersHorizontal,
  VolumeX,
} from 'lucide-react';
import type { AppRoute, ReadingLevel } from '../../types/domain';

interface AppHeaderProps {
  activeRoute: AppRoute;
  readingLevel: ReadingLevel;
  aacOpen: boolean;
  settingsOpen: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenAac: () => void;
  onOpenSettings: () => void;
}

/**
 * Cabecera compacta de una sola fila (content-first-noise-reduction + navbar guide):
 * - 4 módulos principales en <nav aria-label="Principal"> (RNF-02)
 * - 2 apoyos rápidos siempre a mano: Comunicar (CAA para niños sin habla) y Ajustes (RF-09/RF-08)
 */
export function AppHeader({
  activeRoute,
  readingLevel,
  aacOpen,
  settingsOpen,
  onNavigate,
  onOpenAac,
  onOpenSettings,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <a href="#contenido-principal" className="skip-link visually-hidden">
        Saltar al contenido principal
      </a>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5">
        {/* Identidad clara y compacta */}
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--text-inverse)]"
            aria-hidden="true"
          >
            <Hand className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold leading-tight text-[var(--text-primary)] sm:text-base">
              Evolución en Señas 3D
            </p>
            <p className="flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
              <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sin audio · LSEC · UEEC</span>
            </p>
          </div>
        </div>

        {/* Navegación modular plana: 4 módulos principales (RNF-02 + RF-08) */}
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'senas-lsec', label: 'Señas LSEC', Icon: Hand },
              { id: 'comparador', label: 'Comparador 3D', Icon: Layers },
              { id: 'linea-tiempo', label: 'Línea de tiempo', Icon: Clock },
              { id: 'arbol-evolutivo', label: 'Árbol evolutivo', Icon: GitBranch },
            ] as const
          ).map(({ id, label, Icon }) => {
            const isCurrent = activeRoute === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`nav-link-btn touch-target inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-sm font-bold transition-colors ${
                  isCurrent
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Apoyos transversales: Tablero CAA para niños sin habla + Personalización/Guía */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenAac}
            aria-haspopup="dialog"
            aria-expanded={aacOpen}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-extrabold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
          >
            <MessageSquareHeart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Comunicar</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--text-primary)] bg-[var(--bg-surface-muted)] px-3 py-1.5 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--accent-soft)]"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{readingLevel === 'infantil' ? 'Ajustes · Niños' : 'Ajustes · Jóvenes'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
