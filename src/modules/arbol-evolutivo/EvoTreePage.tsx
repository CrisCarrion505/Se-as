import { useState } from 'react';
import {
  Box,
  CheckCircle2,
  GitBranch,
  Hand,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type { EvoTreeNode, EvoTreeQuestion, ReadingLevel } from '../../types/domain';
import { triggerHapticFeedback } from '../../utils/haptics';

interface EvoTreePageProps {
  nodes: EvoTreeNode[];
  questions: EvoTreeQuestion[];
  readingLevel: ReadingLevel;
  onOpenGlossaryTerm: (termId: string) => void;
  onCompareSpecimen: (specimenId: string) => void;
  onNotify: (toast: { tone: 'info' | 'success'; title: string; body: string }) => void;
}

const SHAPE_LABELS: Record<EvoTreeNode['shape'], string> = {
  circle: 'Círculo · Antepasado común',
  square: 'Cuadrado · Rama fósil / Homo sapiens',
  diamond: 'Rombo · Homo habilis',
  triangle: 'Triángulo · Rama hermana (Neandertal)',
};

function renderNodeShape(node: EvoTreeNode, isSelected: boolean) {
  const fill = isSelected
    ? 'var(--accent-primary)'
    : node.coexistenceGroup
      ? 'var(--badge-recon-bg)'
      : 'var(--bg-surface)';
  const stroke = isSelected ? 'var(--focus-ring)' : 'var(--text-primary)';
  const strokeWidth = isSelected ? 4 : 3;

  if (node.shape === 'circle') {
    return <circle cx={node.x} cy={node.y} r="18" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
  }
  if (node.shape === 'square') {
    return (
      <rect
        x={node.x - 16}
        y={node.y - 16}
        width="32"
        height="32"
        rx="6"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  }
  if (node.shape === 'diamond') {
    return (
      <polygon
        points={`${node.x},${node.y - 19} ${node.x + 19},${node.y} ${node.x},${node.y + 19} ${node.x - 19},${node.y}`}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  }
  return (
    <polygon
      points={`${node.x},${node.y - 19} ${node.x + 19},${node.y + 15} ${node.x - 19},${node.y + 15}`}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
    />
  );
}

export function EvoTreePage({
  nodes,
  questions,
  readingLevel,
  onOpenGlossaryTerm,
  onCompareSpecimen,
  onNotify,
}: EvoTreePageProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('rama-neandertal');
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const handleSelectAnswer = (q: EvoTreeQuestion, optionId: string, isCorrect: boolean) => {
    setAnswers((prev) => ({ ...prev, [q.id]: optionId }));
    if (isCorrect) {
      triggerHapticFeedback([35, 40, 35]);
      onNotify({
        tone: 'success',
        title: '¡Comprensión del árbol lograda!',
        body: q.successMessage,
      });
    } else {
      triggerHapticFeedback(20);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5">
      <section className="rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
          <GitBranch className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Módulo 2 (RF-04) · Diversidad y Parentesco</span>
        </p>
        <h1
          id="contenido-principal"
          tabIndex={-1}
          className="mt-1 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl"
        >
          {readingLevel === 'infantil'
            ? 'Árbol con Ramas de Nuestra Familia Evolutiva'
            : 'Árbol Evolutivo Ramificado: Antepasados Comunes y Convivencia'}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {readingLevel === 'infantil'
            ? 'La evolución NO es una fila recta: es un árbol con varias ramas que vivieron al mismo tiempo. Toca cualquier figura para descubrirla.'
            : 'Diagrama SVG accesible diferenciado por forma, trazo y etiqueta (WCAG 1.4.1). Explora antepasados comunes y la coexistencia entre Homo neanderthalensis y Homo sapiens.'}
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        {/* Columna izquierda: Diagrama SVG ramificado + botones de acceso directo por teclado */}
        <section
          aria-label="Diagrama interactivo del árbol evolutivo ramificado"
          className="space-y-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5"
        >
          <div className="overflow-x-auto rounded-xl border-2 border-[var(--border-subtle)] bg-[var(--bg-page)] p-2">
            <svg
              viewBox="0 0 760 305"
              role="group"
              aria-label="Árbol evolutivo ramificado que muestra antepasados comunes, Australopithecus afarensis, Homo habilis, y la convivencia temporal entre Homo neanderthalensis y Homo sapiens"
              className="min-w-[600px] w-full h-auto"
            >
              {/* Zona destacada de convivencia temporal (forma + trazo punteado + texto) */}
              <rect
                x="535"
                y="18"
                width="212"
                height="215"
                rx="16"
                fill="var(--badge-recon-bg)"
                fillOpacity="0.55"
                stroke="var(--badge-recon-border)"
                strokeWidth="2.5"
                strokeDasharray="8 5"
              />
              <text
                x="641"
                y="37"
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="var(--badge-recon-text)"
              >
                ¡CONVIVIERON EN EL TIEMPO!
              </text>

              {/* Eje inferior de tiempo */}
              <line
                x1="50"
                y1="280"
                x2="720"
                y2="280"
                stroke="var(--border-strong)"
                strokeWidth="3"
              />
              <polygon points="720,274 734,280 720,286" fill="var(--border-strong)" />
              <text x="55" y="298" fontSize="12" fontWeight="700" fill="var(--text-secondary)">
                Más antiguo (&gt; 4 Ma)
              </text>
              <text
                x="715"
                y="298"
                textAnchor="end"
                fontSize="12"
                fontWeight="700"
                fill="var(--text-secondary)"
              >
                Más reciente (Hoy)
              </text>

              {/* Ramas conectoras (sólidas y punteadas para diferenciación redundante) */}
              {nodes.map((node) => {
                if (!node.parentId) return null;
                const parent = nodeById[node.parentId];
                if (!parent) return null;
                const midX = (parent.x + node.x) / 2;
                return (
                  <path
                    key={`branch-${node.id}`}
                    d={`M ${parent.x} ${parent.y} C ${midX} ${parent.y}, ${midX} ${node.y}, ${node.x} ${node.y}`}
                    fill="none"
                    stroke={node.dashedBranch ? 'var(--badge-recon-border)' : 'var(--accent-primary)'}
                    strokeWidth="4.5"
                    strokeDasharray={node.dashedBranch ? '9 6' : undefined}
                  />
                );
              })}

              {/* Nodos interactivos diferenciados por forma + etiqueta */}
              {nodes.map((node) => {
                const isSelected = node.id === activeNode.id;
                const shortLabel =
                  node.id === 'ancestro-comun'
                    ? 'Antepasado común'
                    : node.id === 'ancestro-homo-tardio'
                      ? 'Rama común Homo'
                      : node.label.replace(' (humanos actuales)', '');

                return (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${node.label}, ${node.timeRange}`}
                    onClick={() => setSelectedNodeId(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(node.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {renderNodeShape(node, isSelected)}
                    <text
                      x={node.x}
                      y={node.y + 34}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="800"
                      fill="var(--text-primary)"
                    >
                      {shortLabel}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 49}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill="var(--text-secondary)"
                    >
                      {node.timeRange}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Botones accesibles espejo de los nodos (ideales para pantallas pequeñas y teclado) */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--text-secondary)]">
              También puedes elegir una rama aquí:
            </p>
            <div className="flex flex-wrap gap-2">
              {nodes.map((node) => {
                const selected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`touch-target rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    {readingLevel === 'infantil' ? node.kidLabel : node.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Columna derecha: Ficha de la rama seleccionada + 2 preguntas guiadas */}
        <div className="space-y-4">
          <article className="space-y-4 rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-extrabold text-[var(--accent-primary)]">
                {SHAPE_LABELS[activeNode.shape]}
              </span>
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                {activeNode.timeRange}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
                {readingLevel === 'infantil' ? activeNode.kidLabel : activeNode.label}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-primary)] sm:text-base">
                {readingLevel === 'infantil' ? activeNode.kidSummary : activeNode.juvenilSummary}
              </p>
            </div>

            {activeNode.coexistenceGroup && (
              <div className="rounded-xl border-2 border-dashed border-[var(--badge-recon-border)] bg-[var(--badge-recon-bg)] p-3 text-xs font-bold text-[var(--badge-recon-text)]">
                <Sparkles className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                Esta rama convivió en el tiempo con su linaje hermano: la evolución se ramifica, no es una escalera.
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenGlossaryTerm(activeNode.glossaryTermId)}
                className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--text-inverse)]"
              >
                <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ver seña LSEC</span>
              </button>

              {activeNode.relatedSpecimenId && (
                <button
                  type="button"
                  onClick={() => onCompareSpecimen(activeNode.relatedSpecimenId!)}
                  className="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
                >
                  <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Ver su modelo 3D</span>
                </button>
              )}
            </div>
          </article>

          {/* Preguntas guiadas de interpretación (RF-04) */}
          <section
            aria-labelledby="preguntas-arbol-heading"
            className="space-y-4 rounded-2xl border-2 border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm"
          >
            <h2 id="preguntas-arbol-heading" className="text-base font-extrabold text-[var(--text-primary)]">
              Preguntas guiadas sobre el árbol
            </h2>

            {questions.map((q, idx) => {
              const selectedOptId = answers[q.id];
              const chosenOpt = q.options.find((o) => o.id === selectedOptId);
              return (
                <div
                  key={q.id}
                  className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3 first:border-t-0 first:pt-0"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {idx + 1}. {readingLevel === 'infantil' ? q.kidPrompt : q.prompt}
                  </p>
                  <div className="grid gap-2">
                    {q.options.map((opt) => {
                      const chosen = selectedOptId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={chosen}
                          onClick={() => handleSelectAnswer(q, opt.id, opt.isCorrect)}
                          className={`touch-target rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold transition-colors ${
                            chosen && opt.isCorrect
                              ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]'
                              : chosen && !opt.isCorrect
                                ? 'border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] text-[var(--status-hint-text)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div role="status" aria-live="polite">
                    {chosenOpt && chosenOpt.isCorrect && (
                      <p className="flex items-center gap-2 rounded-xl border-2 border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-2.5 text-xs font-bold text-[var(--status-success-text)]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{q.successMessage}</span>
                      </p>
                    )}
                    {chosenOpt && !chosenOpt.isCorrect && (
                      <p className="flex items-center gap-2 rounded-xl border-2 border-dashed border-[var(--status-hint-border)] bg-[var(--status-hint-bg)] p-2.5 text-xs font-semibold text-[var(--status-hint-text)]">
                        <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{chosenOpt.hintIfWrong}</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
