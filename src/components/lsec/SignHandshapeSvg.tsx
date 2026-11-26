import type { HandshapeIconKind } from '../../types/domain';

interface SignHandshapeSvgProps {
  kind: HandshapeIconKind;
  className?: string;
}

/**
 * Ilustraciones vectoriales de alto contraste (CC0) para los 4 parámetros visuales de una seña.
 * Son guías visuales didácticas complementarias (nunca traducción automática ni avatares sintéticos).
 */
export function SignHandshapeSvg({ kind, className = 'h-16 w-16' }: SignHandshapeSvgProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="4"
        y="4"
        width="88"
        height="88"
        rx="16"
        fill="var(--bg-surface)"
        stroke="var(--accent-primary)"
        strokeWidth="3.5"
      />
      {kind === 'wave' && (
        <>
          <path
            d="M34 68 V34 C34 30 40 30 40 34 V49 M40 48 V26 C40 22 47 22 47 26 V48 M47 47 V24 C47 20 54 20 54 24 V48 M54 48 V31 C54 27 61 27 61 31 V57 C61 69 53 76 43 76 C33 76 26 68 26 58 V49 C26 45 33 45 33 49"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M68 26 Q76 34 71 44 M75 22 Q84 34 78 48"
            fill="none"
            stroke="#0f5c57"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'point' && (
        <>
          <path
            d="M44 50 V22 C44 17 52 17 52 22 V48 C58 48 63 52 63 58 V63 C63 72 56 78 46 78 C36 78 30 71 30 62 V54 C30 49 36 47 44 50 Z"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M62 24 C70 24 74 30 68 37"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <polygon points="64,39 73,39 69,31" fill="#1d4ed8" />
        </>
      )}
      {kind === 'two-fingers' && (
        <>
          <path
            d="M34 30 C34 23 44 20 52 22 C60 24 64 31 64 38 V48 H34 Z"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M42 48 L35 72 M54 48 L62 72"
            stroke="#0f172a"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M22 76 H74"
            stroke="#0f5c57"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'fist' && (
        <>
          <rect
            x="28"
            y="34"
            width="40"
            height="34"
            rx="12"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.5"
          />
          <path
            d="M38 34 V50 M48 34 V50 M58 34 V50 M28 52 H58"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M48 25 V14 M41 20 L48 13 L55 20"
            fill="none"
            stroke="#0f5c57"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {kind === 'cup' && (
        <>
          <path
            d="M24 38 C20 58 32 72 48 72 C64 72 76 58 72 38"
            fill="none"
            stroke="#0f172a"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle
            cx="48"
            cy="44"
            r="14"
            fill="#e6f4f1"
            stroke="#0f5c57"
            strokeWidth="3.5"
            strokeDasharray="5 4"
          />
          <path
            d="M26 24 L18 32 M70 24 L78 32"
            stroke="#0f5c57"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === 'pinch' && (
        <>
          <path
            d="M28 66 C30 48 42 36 56 36 C65 36 70 43 66 50 C62 56 54 56 48 52"
            fill="none"
            stroke="#0f172a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="52" cy="48" r="7" fill="#fef3c7" stroke="#92400e" strokeWidth="3.5" />
          <path d="M22 72 H74" stroke="#0f5c57" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {kind === 'flat' && (
        <>
          <rect
            x="22"
            y="42"
            width="52"
            height="16"
            rx="8"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.5"
          />
          <path
            d="M48 24 H72 M65 18 L73 24 L65 30"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {kind === 'ok' && (
        <>
          <circle cx="48" cy="48" r="24" fill="#d1fae5" stroke="#047857" strokeWidth="4.5" />
          <path
            d="M36 49 L44 57 L62 39"
            fill="none"
            stroke="#065f46"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {kind === 'tree' && (
        <>
          <path
            d="M48 76 V52 M48 54 L26 30 M48 52 L38 24 M48 52 L48 20 M48 52 L58 24 M48 54 L70 30"
            fill="none"
            stroke="#0f5c57"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx="26" cy="28" r="5" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="48" cy="20" r="5" fill="#0f5c57" stroke="#0f172a" strokeWidth="2.5" />
          <circle cx="70" cy="28" r="5" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2.5" />
        </>
      )}
      {kind === 'open' && (
        <>
          <path
            d="M32 68 V34 M42 66 V24 M52 66 V22 M62 68 V30 M24 54 L34 62"
            stroke="#0f172a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect
            x="30"
            y="50"
            width="36"
            height="24"
            rx="10"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.5"
          />
        </>
      )}
    </svg>
  );
}

export interface ManualLetterInfo {
  letter: string;
  cue: string;
  fingers: [number, number, number, number, number]; // [pulgar, índice, medio, anular, meñique] 0=cerrado, 1=curvo, 2=extendido
  special?: 'pinch' | 'o' | 'v' | 'l' | 'c' | 'y' | 'w' | 'wave';
}

export const MANUAL_ALPHABET: ManualLetterInfo[] = [
  { letter: 'A', cue: 'Puño cerrado con el pulgar estirado al costado.', fingers: [2, 0, 0, 0, 0] },
  { letter: 'B', cue: 'Cuatro dedos estirados juntos hacia arriba; pulgar doblado en la palma.', fingers: [0, 2, 2, 2, 2] },
  { letter: 'C', cue: 'Todos los dedos curvos formando una letra C.', fingers: [1, 1, 1, 1, 1], special: 'c' },
  { letter: 'D', cue: 'Índice arriba; los otros dedos tocan el pulgar en círculo.', fingers: [1, 2, 1, 1, 1] },
  { letter: 'E', cue: 'Dedos doblados suavemente hacia la palma, pulgar debajo.', fingers: [0, 1, 1, 1, 1] },
  { letter: 'F', cue: 'Pulgar e índice unidos en círculo; tres dedos estirados arriba.', fingers: [1, 1, 2, 2, 2], special: 'pinch' },
  { letter: 'G', cue: 'Índice y pulgar paralelos señalando hacia el lado.', fingers: [2, 2, 0, 0, 0] },
  { letter: 'H', cue: 'Índice y medio juntos señalando hacia el costado.', fingers: [0, 2, 2, 0, 0] },
  { letter: 'I', cue: 'Puño suave con el dedo meñique estirado hacia arriba.', fingers: [0, 0, 0, 0, 2] },
  { letter: 'J', cue: 'Como la I, trazando una curva suave de J con el meñique.', fingers: [0, 0, 0, 0, 2], special: 'wave' },
  { letter: 'K', cue: 'Índice y medio arriba en V con el pulgar entre ambos.', fingers: [2, 2, 2, 0, 0], special: 'v' },
  { letter: 'L', cue: 'Pulgar e índice estirados formando una L clara.', fingers: [2, 2, 0, 0, 0], special: 'l' },
  { letter: 'M', cue: 'Tres dedos doblados sobre el pulgar hacia abajo.', fingers: [0, 1, 1, 1, 0] },
  { letter: 'N', cue: 'Dos dedos (índice y medio) doblados sobre el pulgar.', fingers: [0, 1, 1, 0, 0] },
  { letter: 'Ñ', cue: 'Igual que la N, con un movimiento corto de lado a lado.', fingers: [0, 1, 1, 0, 0], special: 'wave' },
  { letter: 'O', cue: 'Todas las yemas se juntan con el pulgar formando una O.', fingers: [1, 1, 1, 1, 1], special: 'o' },
  { letter: 'P', cue: 'Índice y medio hacia adelante/abajo con pulgar al centro.', fingers: [2, 2, 1, 0, 0] },
  { letter: 'Q', cue: 'Pulgar e índice apuntando suavemente hacia abajo.', fingers: [1, 1, 0, 0, 0] },
  { letter: 'R', cue: 'Dedos índice y medio cruzados hacia arriba.', fingers: [0, 2, 2, 0, 0] },
  { letter: 'S', cue: 'Puño cerrado firme con el pulgar cruzado al frente.', fingers: [0, 0, 0, 0, 0] },
  { letter: 'T', cue: 'Puño cerrado con el pulgar asomando entre índice y medio.', fingers: [1, 0, 0, 0, 0] },
  { letter: 'U', cue: 'Índice y medio estirados y pegados hacia arriba.', fingers: [0, 2, 2, 0, 0] },
  { letter: 'V', cue: 'Índice y medio estirados y separados en forma de V.', fingers: [0, 2, 2, 0, 0], special: 'v' },
  { letter: 'W', cue: 'Tres dedos (índice, medio y anular) estirados en W.', fingers: [0, 2, 2, 2, 0], special: 'w' },
  { letter: 'X', cue: 'Dedo índice doblado en forma de gancho.', fingers: [0, 1, 0, 0, 0] },
  { letter: 'Y', cue: 'Pulgar y meñique estirados; los tres dedos del medio cerrados.', fingers: [2, 0, 0, 0, 2], special: 'y' },
  { letter: 'Z', cue: 'Dedo índice dibuja una Z en el aire.', fingers: [0, 2, 0, 0, 0], special: 'wave' },
];

export const MANUAL_ALPHABET_MAP: Record<string, ManualLetterInfo> = Object.fromEntries(
  MANUAL_ALPHABET.map((entry) => [entry.letter, entry]),
);

interface ManualLetterSvgProps {
  letter: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Representación visual esquemática de la configuración manual de una letra (dactilología).
 * Usa formas de alto contraste + badge de letra para facilitar el aprendizaje infantil sin audio.
 */
export function ManualLetterSvg({ letter, size = 'md' }: ManualLetterSvgProps) {
  const normalized = letter.toUpperCase();
  const info = MANUAL_ALPHABET_MAP[normalized] ?? MANUAL_ALPHABET_MAP.A;
  const [thumb, idx, mid, ring, pinky] = info.fingers;

  const sizeClass =
    size === 'sm' ? 'h-14 w-14' : size === 'lg' ? 'h-28 w-28' : 'h-20 w-20';

  const fingerHeight = (state: number, maxLen: number) =>
    state === 2 ? maxLen : state === 1 ? Math.round(maxLen * 0.55) : 10;

  return (
    <svg viewBox="0 0 96 96" className={sizeClass} aria-hidden="true" focusable="false">
      <rect
        x="3"
        y="3"
        width="90"
        height="90"
        rx="16"
        fill="var(--bg-surface)"
        stroke="var(--border-strong)"
        strokeWidth="3"
      />

      {/* Insignia de letra en la esquina superior izquierda */}
      <rect x="8" y="8" width="26" height="24" rx="7" fill="var(--accent-primary)" />
      <text
        x="21"
        y="25"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill="#ffffff"
        fontFamily="system-ui, sans-serif"
      >
        {info.letter}
      </text>

      {info.special === 'o' || info.special === 'c' ? (
        <g transform="translate(8, 6)">
          <path
            d={
              info.special === 'o'
                ? 'M50 30 C64 30 70 42 70 52 C70 66 60 74 48 74 C36 74 28 65 28 52 C28 39 36 30 50 30 Z'
                : 'M64 34 C54 26 34 30 30 50 C26 68 42 78 64 70'
            }
            fill={info.special === 'o' ? '#fde68a' : 'none'}
            stroke="#0f172a"
            strokeWidth={info.special === 'o' ? '5' : '9'}
            strokeLinecap="round"
          />
          {info.special === 'o' && (
            <circle cx="49" cy="52" r="10" fill="var(--bg-surface)" stroke="#0f172a" strokeWidth="3.5" />
          )}
        </g>
      ) : (
        <g transform="translate(8, 4)">
          {/* Palma base */}
          <rect
            x="28"
            y="48"
            width="38"
            height="32"
            rx="12"
            fill="#fde68a"
            stroke="#0f172a"
            strokeWidth="3.2"
          />

          {/* Pulgar */}
          {thumb === 2 ? (
            <path
              d={info.special === 'l' || info.special === 'y' ? 'M30 62 L13 54' : 'M30 60 L18 48'}
              stroke="#0f172a"
              strokeWidth="8"
              strokeLinecap="round"
            />
          ) : thumb === 1 ? (
            <circle cx="32" cy="56" r="5.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.5" />
          ) : (
            <line x1="30" y1="62" x2="50" y2="62" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
          )}

          {/* 4 dedos principales (índice, medio, anular, meñique) */}
          {[
            { state: idx, x: 34, max: 30, spread: info.special === 'v' || info.special === 'w' ? -4 : 0 },
            { state: mid, x: 43, max: 33, spread: info.special === 'v' ? 4 : 0 },
            { state: ring, x: 52, max: 30, spread: info.special === 'w' ? 4 : 0 },
            { state: pinky, x: 61, max: 25, spread: info.special === 'y' ? 6 : 0 },
          ].map((f, i) => {
            const len = fingerHeight(f.state, f.max);
            const yTop = 50 - len;
            return (
              <line
                key={i}
                x1={f.x}
                y1={50}
                x2={f.x + f.spread}
                y2={yTop}
                stroke={f.state === 0 ? '#92400e' : '#0f172a'}
                strokeWidth={f.state === 2 ? '7' : '6'}
                strokeLinecap="round"
              />
            );
          })}

          {info.special === 'pinch' && (
            <circle cx="31" cy="48" r="7" fill="none" stroke="#0f5c57" strokeWidth="3.5" />
          )}

          {info.special === 'wave' && (
            <path
              d="M66 20 Q76 26 68 34"
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}
    </svg>
  );
}
