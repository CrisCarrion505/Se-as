import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, within, fireEvent, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import App from '../App';

function mockViewport(isDesktop: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: query.includes('min-width: 1024px') ? isDesktop : !isDesktop,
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

afterEach(() => {
  cleanup();
  mockViewport(true);
  delete document.documentElement.dataset.contrast;
  delete document.documentElement.dataset.viewerBg;
  document.documentElement.style.removeProperty('--font-scale');
});

async function expectZeroAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // jsdom no calcula colores computados para color-contrast
      'color-contrast': { enabled: false },
    },
  });
  expect(results.violations).toEqual([]);
}

describe('MVP Completo — Evolución en Señas 3D (LSEC, CAA y 3D/WebAR · UEEC)', () => {
  it('inicia en el Taller de Señas LSEC en modo infantil con guía en 4 parámetros, dactilología, práctica visual y cero violaciones axe-core', async () => {
    mockViewport(true);
    const user = userEvent.setup();
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Aprende y usa Señas para explorar la Evolución/i }),
    ).toBeInTheDocument();

    const main = within(screen.getByRole('main'));

    // Visor 3D/WebAR inmersivo de la mano articulada en Vocabulario LSEC
    const vocabViewer = container.querySelector('model-viewer');
    expect(vocabViewer).not.toBeNull();
    expect(vocabViewer?.getAttribute('src')).toBe('/models/signs/sena-hola.glb');
    expect(vocabViewer?.getAttribute('animation-name')).toBe('sign_loop');
    expect(vocabViewer?.getAttribute('ar-modes')).toBe('webxr scene-viewer quick-look');

    // Guía visual en 4 parámetros + transparencia ética LSEC (RF-06)
    expect(main.getByText(/1\. Forma de mano/i)).toBeInTheDocument();
    expect(main.getAllByText(/Pendiente de validación en LSEC con la UEEC/i).length).toBeGreaterThanOrEqual(1);
    expect(main.getByText(/no utiliza traducción automática/i)).toBeInTheDocument();

    await expectZeroAxeViolations(container);

    // Pestaña 2: Alfabeto y Deletreo Dactilológico con mano 3D interactiva (27 letras)
    await user.click(main.getByRole('tab', { name: /Alfabeto y Deletreo/i }));
    expect(main.getByText(/Deletreador visual paso a paso/i)).toBeInTheDocument();
    await user.click(main.getByRole('button', { name: 'FOSIL' }));
    expect(main.getByText(/Letra 1 de 5/i)).toBeInTheDocument();
    const alphaViewer = container.querySelector('model-viewer');
    expect(alphaViewer?.getAttribute('src')).toBe('/models/signs/alfabeto-mano-3d.glb');
    expect(alphaViewer?.getAttribute('animation-name')).toBe('letter_F');

    // Pestaña 3: Práctica visual de señas (incluye deletrear FOSIL)
    await user.click(main.getByRole('tab', { name: /Practicar Señas/i }));
    await user.click(main.getByRole('button', { name: /Bipedismo \(caminar en 2 pies\)/i }));
    expect(main.getByText(/1 de 3 logrados/i)).toBeInTheDocument();

    // Ir al reto 3 de deletreo manual (F-O-S-I-L)
    await user.click(main.getByRole('button', { name: /Reto 3/i }));
    for (const letter of ['F', 'O', 'S', 'I', 'L']) {
      await user.click(main.getByRole('button', { name: `Elegir mano de la letra ${letter}` }));
    }
    expect(main.getByText(/Deletreaste F-O-S-I-L/i)).toBeInTheDocument();
  });

  it('permite a niños con discapacidad del habla usar el Tablero CAA desde cualquier vista y mostrar su mensaje en grande', async () => {
    mockViewport(true);
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Comunicar' }));
    const heading = screen.getByRole('heading', { level: 1, name: /Tablero de Comunicación Visual/i });
    expect(heading).toBeInTheDocument();

    const dialogEl = heading.closest('dialog') as HTMLElement;
    const dialogScope = within(dialogEl);

    await user.click(dialogScope.getByRole('button', { name: /Tengo pregunta/i }));
    await user.click(dialogScope.getByRole('button', { name: /^Fósil/i }));
    await user.click(dialogScope.getByRole('button', { name: /Mostrar en grande/i }));

    expect(dialogScope.getByText(/Mi mensaje visual \(sin voz\)/i)).toBeInTheDocument();
    await expectZeroAxeViolations(container);
  });

  it('renderiza el Comparador 3D en escritorio con 2 visores, 5 especímenes, tabla, 3 retos y cero violaciones axe-core (RF-01, RF-05, RF-07)', async () => {
    mockViewport(true);
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Comparador 3D' }));

    const viewers = container.querySelectorAll('model-viewer');
    expect(viewers.length).toBe(2);
    viewers.forEach((v) => {
      expect(v.getAttribute('loading')).toBe('lazy');
      expect(v.getAttribute('ar-modes')).toBe('webxr scene-viewer quick-look');
    });

    // Verifica que existan los 5 especímenes del requisito RF-01 (4-6 modelos 3D)
    const selectA = screen.getByLabelText('Espécimen A');
    expect(within(selectA).getAllByRole('option').length).toBe(5);

    // Distinción explícita evidencia fósil vs reconstrucción + acceso directo a seña LSEC
    expect(screen.getAllByText('Evidencia fósil').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByRole('button', { name: /Seña LSEC/i }).length).toBeGreaterThanOrEqual(2);

    await expectZeroAxeViolations(container);

    // Resolver los 3 retos con pistas formativas sin penalización
    await user.click(screen.getByRole('tab', { name: /3 Retos de observación/i }));
    const retosSection = document.getElementById('retos-guiados') as HTMLElement;
    const scope = within(retosSection);

    await user.click(scope.getByRole('button', { name: /Cabeza más pequeña/i }));
    expect(scope.getByText(/Pista formativa/i)).toBeInTheDocument();

    await user.click(scope.getByRole('button', { name: /Cabeza más grande/i }));
    expect(scope.getByText(/¡Correcto!/i)).toBeInTheDocument();

    await user.click(scope.getByRole('button', { name: /Continuar al Reto 2/i }));
    await user.click(scope.getByRole('button', { name: /La ficha y la etiqueta del punto 3/i }));
    expect(scope.getByText(/¡Excelente!/i)).toBeInTheDocument();

    await user.click(scope.getByRole('button', { name: /Continuar al Reto 3/i }));
    await user.click(scope.getByRole('button', { name: /Fue tallada con manos libres/i }));
    expect(scope.getByText(/¡Completaste los 3 retos de observación científica!/i)).toBeInTheDocument();
  });

  it('en móvil (< 1024px) monta un único visor WebGL simultáneamente e intercepta WebAR con aviso de privacidad (RNF-03, RF-02, RF-10)', async () => {
    mockViewport(false);
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Comparador 3D' }));
    expect(container.querySelectorAll('model-viewer').length).toBe(1);

    // Interceptar WebAR con modal de privacidad
    const viewer = container.querySelector('model-viewer');
    expect(viewer).not.toBeNull();
    if (!viewer) return;

    const activateARSpy = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(viewer, 'canActivateAR', { value: true, configurable: true });
    Object.defineProperty(viewer, 'activateAR', { value: activateARSpy, configurable: true });

    fireEvent(viewer, new Event('load'));
    const arButton = await screen.findByRole('button', { name: /Ver en Realidad Aumentada/i });
    await user.click(arButton);

    expect(activateARSpy).not.toHaveBeenCalled();
    expect(
      screen.getByRole('heading', { level: 1, name: /Aviso de privacidad antes de abrir la cámara/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Seguir en visor 3D/i }));
    expect(activateARSpy).not.toHaveBeenCalled();

    await user.click(arButton);
    await user.click(screen.getByRole('button', { name: /Entiendo, abrir en Realidad Aumentada/i }));
    expect(activateARSpy).toHaveBeenCalledTimes(1);

    // Cambiar de pestaña móvil desmonta el visor A y mantiene 1 único WebGL
    await user.click(screen.getByRole('tab', { name: 'Espécimen B' }));
    expect(container.querySelectorAll('model-viewer').length).toBe(1);

    await user.click(screen.getByRole('tab', { name: 'Tabla comparativa' }));
    expect(container.querySelectorAll('model-viewer').length).toBe(0);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('implementa los Módulos 1 (Línea de tiempo) y 2 (Árbol evolutivo ramificado) completos y accesibles (RF-03, RF-04)', async () => {
    mockViewport(true);
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Módulo 1: Línea de tiempo
    await user.click(screen.getByRole('button', { name: 'Línea de tiempo' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Viaje en el Tiempo con Fósiles y Señas/i }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll('model-viewer').length).toBe(1);

    await user.click(screen.getByRole('button', { name: /Australopithecus afarensis \(~3,9 millones/i }));
    expect(screen.getByText(/es el más antiguo de los 5 hitos/i)).toBeInTheDocument();
    await expectZeroAxeViolations(container);

    // Módulo 2: Árbol evolutivo ramificado SVG
    await user.click(screen.getByRole('button', { name: 'Árbol evolutivo' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Árbol con Ramas de Nuestra Familia Evolutiva/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/¡CONVIVIERON EN EL TIEMPO!/i)).toBeInTheDocument();

    const treeMain = within(screen.getByRole('main'));
    await user.click(
      treeMain.getByRole('button', { name: /Son ramas hermanas que vivieron al mismo tiempo/i }),
    );
    expect(treeMain.getByText(/la evolución funciona como un árbol con ramas/i)).toBeInTheDocument();
    await expectZeroAxeViolations(container);
  });

  it('aplica en vivo la barra de personalización visual, cambio de edad/nivel y Guía Docente (RF-08, RF-09)', async () => {
    mockViewport(true);
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('button', { name: /Ajustes · Niños/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Accesibilidad, Edad y Guía Docente/i }),
    ).toBeInTheDocument();

    // Cambiar a Jóvenes · Detallado, Muy grande, Alto contraste y Fondo oscuro
    await user.click(screen.getByRole('button', { name: /Jóvenes · Detallado/i }));
    await user.click(screen.getByRole('button', { name: 'Muy grande' }));
    await user.click(screen.getByRole('button', { name: 'Alto contraste (AAA)' }));
    await user.click(screen.getByRole('button', { name: 'Oscuro neutro' }));

    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1.3');
    expect(document.documentElement.dataset.contrast).toBe('high');
    expect(document.documentElement.dataset.viewerBg).toBe('dark');
    expect(screen.getByText(/Guía rápida docente/i)).toBeInTheDocument();

    await expectZeroAxeViolations(container);
  });
});
