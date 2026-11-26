import type { CSSProperties } from 'react';
import { Brain, Footprints, Hammer, Hand } from 'lucide-react';
import type { AnatomyHotspot, ReadingLevel, Specimen } from '../../types/domain';
import { EvidenceBadge } from '../../components/viewer3d/EvidenceBadge';

interface TraitComparisonTableProps {
  specimenA: Specimen;
  specimenB: Specimen;
  readingLevel?: ReadingLevel;
  highlightedTrait: AnatomyHotspot['traitCategory'] | null;
  onOpenGlossaryTerm: (termId: string) => void;
}

const TRAIT_ROWS: Array<{
  key: AnatomyHotspot['traitCategory'];
  label: string;
  glossaryTermId: string;
  Icon: typeof Brain;
}> = [
  { key: 'craneo', label: 'Cráneo', glossaryTermId: 'capacidad-craneal', Icon: Brain },
  { key: 'bipedismo', label: 'Bipedismo', glossaryTermId: 'bipedismo', Icon: Footprints },
  { key: 'herramientas', label: 'Herramientas', glossaryTermId: 'herramienta-litica', Icon: Hammer },
];

export function TraitComparisonTable({
  specimenA,
  specimenB,
  readingLevel = 'infantil',
  highlightedTrait,
  onOpenGlossaryTerm,
}: TraitComparisonTableProps) {
  const tableStyle = {
    '--label-2': JSON.stringify(specimenA.scientificName),
    '--label-3': JSON.stringify(specimenB.scientificName),
  } as CSSProperties;

  return (
    <section aria-labelledby="comparacion-rasgos-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="comparacion-rasgos-heading" className="text-xl font-extrabold text-[var(--text-primary)]">
          Comparación de rasgos observables
        </h2>
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          Rasgos respaldados por evidencia fósil y arqueológica (sin jerarquías).
        </p>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="tabla-comparativa-caption"
        className="table-wrapper"
      >
        <table className="comparison-table" style={tableStyle}>
          <caption id="tabla-comparativa-caption">
            Comparación anatómica y cultural entre {specimenA.scientificName} y {specimenB.scientificName}
          </caption>
          <thead>
            <tr>
              <th scope="col">Rasgo observable</th>
              <th scope="col">
                <span className="block">{specimenA.scientificName}</span>
                <span className="mt-1 inline-block">
                  <EvidenceBadge kind={specimenA.evidenceKind} compact />
                </span>
              </th>
              <th scope="col">
                <span className="block">{specimenB.scientificName}</span>
                <span className="mt-1 inline-block">
                  <EvidenceBadge kind={specimenB.evidenceKind} compact />
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {TRAIT_ROWS.map(({ key, label, glossaryTermId, Icon }) => {
              const isHighlighted = highlightedTrait === key;
              return (
                <tr key={key} className={isHighlighted ? 'bg-[var(--accent-soft)]' : undefined}>
                  <th scope="row">
                    <div className="flex flex-wrap items-center gap-2">
                      <Icon className="h-5 w-5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                      <span>{label}</span>
                      {isHighlighted && (
                        <span className="rounded-full border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-bold text-[var(--accent-primary)]">
                          En observación
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenGlossaryTerm(glossaryTermId)}
                      className="touch-target mt-2 inline-flex items-center gap-1.5 rounded-lg border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
                    >
                      <Hand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Ver seña LSEC: {label}</span>
                    </button>
                  </th>
                  <td>{readingLevel === 'infantil' ? specimenA.kidTraits[key] : specimenA.traits[key]}</td>
                  <td>{readingLevel === 'infantil' ? specimenB.kidTraits[key] : specimenB.traits[key]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
