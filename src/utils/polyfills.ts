/**
 * Carga condicional de polyfills siguiendo modern-web-guidance:
 * Nunca se carga incondicionalmente si el navegador ya soporta la API nativa.
 */
export function initProgressivePolyfills(): void {
  if (typeof HTMLElement === 'undefined') return;

  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    void import('@oddbird/popover-polyfill');
  }
}
