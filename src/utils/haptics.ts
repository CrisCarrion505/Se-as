/**
 * Retroalimentación háptica suave y estrictamente opcional (RF-07 / RNF-01).
 * Nunca sustituye a las señales visuales ni falla en navegadores sin Vibration API.
 */
export function triggerHapticFeedback(pattern: number | number[] = 40): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Algunos navegadores bloquean vibrate sin gesto reciente; se ignora sin error.
  }
}
