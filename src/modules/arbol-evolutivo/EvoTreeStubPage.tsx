import { ComingSoonBanner } from '../../components/layout/ComingSoonBanner';

interface EvoTreeStubPageProps {
  onBackToComparator: () => void;
}

export function EvoTreeStubPage({ onBackToComparator }: EvoTreeStubPageProps) {
  return (
    <ComingSoonBanner
      moduleCode="Módulo 2 (RF-04)"
      title="Árbol Evolutivo Ramificado (SVG)"
      targetSprint="Sprint 2"
      targetDate="30 de diciembre de 2026"
      summary="Diagrama SVG interactivo y accesible que muestra la evolución humana como un árbol con ramas coexistentes (contrastando el mito de la «marcha lineal»), diferenciado mediante formas, íconos y etiquetas."
      highlights={[
        'Ramas y nodos accesibles por teclado diferenciados por forma + etiqueta (WCAG 1.4.1, nunca solo color).',
        'Conexión directa desde cada nodo del árbol hacia las fichas 3D y el Glosario LSEC.',
        'Preguntas guiadas para desmontar concepciones erróneas de jerarquía evolutiva.',
      ]}
      onBackToComparator={onBackToComparator}
    />
  );
}
