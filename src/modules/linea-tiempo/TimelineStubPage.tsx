import { ComingSoonBanner } from '../../components/layout/ComingSoonBanner';

interface TimelineStubPageProps {
  onBackToComparator: () => void;
}

export function TimelineStubPage({ onBackToComparator }: TimelineStubPageProps) {
  return (
    <ComingSoonBanner
      moduleCode="Módulo 1 (RF-03)"
      title="Línea de Tiempo Interactiva"
      targetSprint="Sprint 1"
      targetDate="23 de diciembre de 2026"
      summary="Recorrido cronológico visual y navegable por teclado que situará entre 4 y 6 modelos 3D científicos (fósiles y herramientas) en sus rangos temporales aproximados sin narrativas lineales de superioridad."
      highlights={[
        'Escala temporal clara en español sencillo vinculada directamente al visor 3D universal.',
        'Ampliación de la colección a 4–6 modelos GLB optimizados (< 5 MB) con licencias documentadas.',
        'Reto corto adicional de ubicación temporal sin audio ni límites de tiempo.',
      ]}
      onBackToComparator={onBackToComparator}
    />
  );
}
