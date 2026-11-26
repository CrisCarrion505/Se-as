import { Bone, Hammer, Sparkles } from 'lucide-react';
import type { EvidenceKind } from '../../types/domain';

interface EvidenceBadgeProps {
  kind: EvidenceKind;
  compact?: boolean;
}

const BADGE_CONFIG: Record<
  EvidenceKind,
  {
    label: string;
    className: string;
    Icon: typeof Bone;
  }
> = {
  evidencia_fosil: {
    label: 'Evidencia fósil',
    className:
      'border-solid border-[var(--badge-fossil-border)] bg-[var(--badge-fossil-bg)] text-[var(--badge-fossil-text)]',
    Icon: Bone,
  },
  reconstruccion_ilustrativa: {
    label: 'Reconstrucción ilustrativa',
    className:
      'border-dashed border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] text-[var(--badge-recon-text)]',
    Icon: Sparkles,
  },
  artefacto_arqueologico: {
    label: 'Artefacto arqueológico',
    className:
      'border-double border-[var(--badge-artifact-border)] bg-[var(--badge-artifact-bg)] text-[var(--badge-artifact-text)]',
    Icon: Hammer,
  },
};

export function EvidenceBadge({ kind, compact = false }: EvidenceBadgeProps) {
  const { label, className, Icon } = BADGE_CONFIG[kind];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 font-bold ${className} ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      <Icon className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
