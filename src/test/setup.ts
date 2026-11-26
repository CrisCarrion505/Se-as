import '@testing-library/jest-dom/vitest';

// Mock de matchMedia para pruebas responsive (PC >= 1024px vs Móvil < 1024px)
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('min-width: 1024px'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// Polyfill ligero de HTMLDialogElement.showModal / close y <form method="dialog"> para jsdom
if (typeof HTMLDialogElement !== 'undefined') {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(returnValue?: string) {
      if (returnValue !== undefined) {
        this.returnValue = returnValue;
      }
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}

if (typeof HTMLFormElement !== 'undefined') {
  HTMLFormElement.prototype.requestSubmit = function requestSubmit(submitter?: HTMLElement | null) {
    if (this.getAttribute('method')?.toLowerCase() === 'dialog') {
      const dialog = this.closest('dialog');
      if (dialog) {
        const value = (submitter as HTMLButtonElement | null)?.value ?? '';
        dialog.close(value);
      }
    }
  };
}
