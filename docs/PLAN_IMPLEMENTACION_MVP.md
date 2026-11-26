# Plan de Implementación del MVP — Entorno Inmersivo 3D/WebAR Inclusivo sobre Evolución Humana

**Institución académica:** Universidad de las Fuerzas Armadas – ESPE, Sede Latacunga  
**Carrera y nivel:** Ingeniería de Software · 8.º Nivel  
**Asignatura:** Desarrollo de Software Aplicado al Dominio de la Interculturalidad (DSWADI)  
**Institución de contexto:** Unidad Educativa Especializada Cotopaxi (UEEC) – Latacunga (Área de Discapacidad Auditiva)  
**Docente:** Lucas Rogerio Garcés Guayta  
**Equipo:** Grupo 2 — Cristopher Carrión · `[Completar nombre Integrante 2]` · `[Completar nombre Integrante 3]`  
**Fecha del plan:** Noviembre de 2026  
**Referencias base:** Laboratorio 4 (SRS ISO/IEC/IEEE 29148) y Laboratorio 5 (Diseño de escena inmersiva accesible)

---

## 1. Estrategia Dual y Alcance Acordado

El proyecto adopta un **enfoque dual** que articula la entrega inmediata del **Laboratorio 5** con el calendario completo del **Laboratorio 4** hasta el **29 de enero de 2027** (162 horas totales estimadas para 3 integrantes):

1. **Horizonte 1 — Sprint 0 (MVP Vertical Slice para Laboratorio 5):**  
   Construir una escena inmersiva accesible 100 % funcional, desplegada bajo HTTPS en Vercel, centrada en el **Módulo 3 (Comparador Anatómico 3D/WebAR)**. Este vertical slice entrega evidencia real funcionando para el Laboratorio 5 y establece la base técnica reutilizable para el resto del prototipo.
2. **Horizonte 2 — Sprints 1 a 4 (Hoja de ruta completa de Laboratorio 4, 30 nov 2026 – 29 ene 2027):**  
   Completar la colección de 4–6 modelos GLB, incorporar los Módulos 1 y 2 (Línea de tiempo y Árbol evolutivo SVG), activar el caché offline (PWA), integrar la barra de personalización dinámica (`RF-09`), consolidar la Guía Docente (`RF-08`), incorporar clips en LSEC validados según disponibilidad de la UEEC y ejecutar la validación técnica y formativa con protocolos éticos.

### Matriz de alcance: MVP (Lab 5) vs. Iteraciones posteriores (Lab 4)

| Componente / Requisito | En MVP Vertical Slice (Lab 5) | En Sprints 1–4 (dic 2026 – ene 2027) |
| :--- | :--- | :--- |
| **RF-01** Visor 3D universal (GLB, rotación, zoom, vistas, centrar por tacto/ratón/teclado) | **Sí (completo)** con 2–3 modelos fósiles/herramientas optimizados (< 5 MB) | Ampliar a 4–6 modelos 3D científicos curados |
| **RF-02** Activación controlada de WebAR + retorno inmediato al visor 3D | **Sí (completo)** mediante `<model-viewer>` (`webxr scene-viewer quick-look`) | Pruebas de campo en celulares reales disponibles en la UEEC |
| **RF-03** Módulo 1 — Línea de tiempo interactiva | Stub de navegación preparado en arquitectura | **Sprint 1** (entrega objetivo: 23 dic 2026) |
| **RF-04** Módulo 2 — Árbol evolutivo ramificado (SVG) | Stub de navegación preparado en arquitectura | **Sprint 2** (entrega objetivo: 30 dic 2026) |
| **RF-05** Módulo 3 — Comparador anatómico lado a lado (fósil vs. reconstrucción) | **Sí (escena protagonista completa)** | Refinamiento tras diagnóstico docente en UEEC |
| **RF-06** Glosario en español claro + pictogramas + reproductor modular LSEC | **Sí (obligatorio)**: términos del Módulo 3 + pictogramas abiertos + reproductor LSEC con estado transparente *"Pendiente de validación en LSEC con la UEEC"* | Ampliar términos de Módulos 1–2 e integrar 3–5 clips LSEC grabados/validados con colaboradores UEEC |
| **RF-07** Actividades guiadas con retroalimentación visual y háptica opcional | **Sí (1 actividad de 3 retos cortos)** integrada al comparador, sin audio ni penalización | Completar 2–3 actividades (añadir retos de Línea de tiempo y Árbol) |
| **RF-08** Acceso modular y Guía rápida docente multigrado | Navegación modular plana lista en cabecera | Redacción y validación de Guía Docente rápida (entrega: 25 ene 2027) |
| **RF-09** Barra dinámica de personalización (tamaño fuente, alto contraste, etiquetas, fondo) | **Diferido a enero (Prioridad Baja)**; arquitectura CSS con variables preparada desde v1 | Implementación de barra en vivo en Sprint 3 (~6 h, 11 ene 2027) |
| **RF-10 / RNF-06** Sin cuentas, sin datos clínicos, aviso local de cámara WebAR | **Sí (obligatorio desde v1)** con modal accesible antes de invocar `activateAR()` | Protocolos de aval institucional, consentimiento y asentimiento en enero |
| **RNF-01 / RNF-02** WCAG 2.2 AA por defecto, cero audio, baja carga cognitiva | **Sí (obligatorio desde v1)**: contraste >= 4.5:1, botones >= 44×44 px, teclado completo, máx. 3–4 acciones por vista | Auditoría formal automatizada + pruebas de usabilidad en UEEC (15–22 ene 2027) |
| **RNF-03 / RNF-04** GLB < 5 MB, carga diferida, HTTPS multiplataforma, PWA | Despliegue HTTPS continuo en **Vercel** + `lazy loading` + Draco/WebP | Activar caché offline con `vite-plugin-pwa` antes de pruebas en UEEC |

---

## 2. Arquitectura Técnica y Stack Confirmado

### 2.1. Stack tecnológico

| Capa | Tecnología | Justificación técnica y de accesibilidad |
| :--- | :--- | :--- |
| **Framework UI** | **React + Vite + TypeScript** | Modularización limpia por módulos didácticos, tipado estricto de los JSON científicos y excelente ecosistema de pruebas WCAG. |
| **Estilos** | **Tailwind CSS + Variables CSS (`:root`)** | Consistencia visual WCAG 2.2 AA (>= 4.5:1), tamaños táctiles mínimos (`min-h-11 min-w-11` = 44×44 px) y preparación sin refactor para `RF-09`. |
| **Motor 3D y WebAR** | **Google `<model-viewer>`** (`@google/model-viewer`) | Basado en Three.js; soporte nativo de GLB con Draco, hotspots accesibles en el DOM, control programático de cámara (`cameraOrbit`) y WebAR multiplataforma (`webxr` en Android Chrome, `scene-viewer` respaldo Android, `quick-look` en iOS Safari). |
| **Iconografía y Pictogramas** | **Lucide React** (UI) + **ARASAAC / SVG propios** (Glosario) | Iconos consistentes acompañados siempre de etiqueta textual; pictogramas con atribución abierta (CC BY-NC-SA). |
| **Pipeline 3D** | **`@gltf-transform/cli`** (Node.js) | Compresión reproducible Draco + WebP + simplificación de malla para garantizar `< 5 MB` sin depender de Blender en `PATH`. |
| **Datos** | **Archivos JSON estáticos locales** (`src/data/*.json`) | Cero backend, cero cuentas, cero recolección de datos personales (`RF-10`) y despliegue instantáneo. |
| **Despliegue y Offline** | **Vercel (HTTPS)** + **`vite-plugin-pwa`** (Sprint 3) | HTTPS automático obligatorio para WebAR, URLs de preview por rama para probar en celulares reales y soporte offline en aula posteriormente. |
| **Calidad / Accesibilidad** | **Vitest + `@axe-core/playwright` + Lighthouse** | Detección automatizada de regresiones WCAG 2.2 AA antes de cada entrega. |

### 2.2. Diagrama de arquitectura desacoplada

```mermaid
flowchart TB
    subgraph Browser["Navegador Web (Celular Android/iOS o PC UEEC — HTTPS)"]
        UI["Interfaz React + TypeScript + Tailwind\n(WCAG 2.2 AA · Cero audio · Teclado + Táctil)"]
        Store["Estado Local Efímero\n(Espécimen A/B, Reto activo, Glosario)\nSin cuentas · Sin datos clínicos"]
        JSON["Datos Científicos Estructurados\n(specimens.json, glossary.json, activities.json)"]
        Viewer["Componente AccessibleModelViewer\n(@google/model-viewer + Controles Motrices)"]
        Privacy["Modal de Privacidad Local (RF-10)\nAviso antes de cámara"]
        WebAR["Sesión WebAR Local\n(WebXR / Scene Viewer / Quick Look)\nProcesamiento 100% en dispositivo"]
        Fallback["Respaldo 3D Universal\n(Equivalencia pedagógica 100%)"]
    end

    CDN["Vercel Static Hosting (HTTPS)\nBundle + GLB < 5 MB (Draco/WebP) + Pictogramas + Videos LSEC"]

    CDN -->|Carga diferida / Lazy loading| Browser
    JSON --> UI
    UI <--> Store
    UI --> Viewer
    Viewer -->|Siempre disponible| Fallback
    Viewer -->|Si canActivateAR = true| Privacy
    Privacy -->|Confirmación explícita| WebAR
    WebAR -->|Salida / Error / Denegación| Fallback
```

### 2.3. Estructura de carpetas escalable

```text
C:\Users\User\Documents\labo\
├── docs/
│   ├── PLAN_IMPLEMENTACION_MVP.md
│   ├── LABORATORIO_5_BOCETO_ESCENA.md
│   └── MATRIZ_LICENCIAS_ACTIVOS.md        # RNF-05: fuentes y licencias verificadas
├── public/
│   ├── models/                            # GLB optimizados (< 5 MB, Draco + WebP)
│   │   ├── australopithecus-afarensis.glb
│   │   ├── homo-neanderthalensis.glb
│   │   └── herramienta-litica.glb
│   ├── posters/                           # Imágenes WebP livianas mientras carga el 3D
│   ├── pictograms/                        # Pictogramas SVG/WebP (ARASAAC / propios)
│   └── lsec/                              # Clips MP4/WebM validados por UEEC (cuando existan)
├── scripts/
│   └── check-model-budgets.mjs            # Verifica que ningún GLB supere 5 MB
├── src/
│   ├── types/
│   │   ├── model-viewer.d.ts              # Declaración JSX + ref ModelViewerElement
│   │   └── domain.ts                      # Interfaces Specimen, GlossaryTerm, ActivityChallenge
│   ├── data/
│   │   ├── specimens.json                 # Datos científicos + hotspots + vistas predefinidas
│   │   ├── glossary.json                  # Términos en español claro + pictograma + slot LSEC
│   │   └── activities.json                # 3 retos formativos del Módulo 3
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx              # Navegación plana (máx. 4 destinos) + Skip link
│   │   │   └── ComingSoonBanner.tsx       # Indicador claro para Módulos 1 y 2 en MVP
│   │   ├── viewer3d/
│   │   │   ├── AccessibleModelViewer.tsx  # Wrapper de <model-viewer> + controles motrices/teclado
│   │   │   ├── CameraPresetsBar.tsx       # Botones >= 44px: Frontal, Lateral, Craneal, Centrar
│   │   │   └── EvidenceBadge.tsx          # Distinción explícita: Evidencia fósil vs. Reconstrucción
│   │   ├── privacy/
│   │   │   └── WebARPrivacyDialog.tsx     # Modal <dialog> local previo a activateAR()
│   │   └── feedback/
│   │       └── VisualToast.tsx            # Alertas 100% visuales (role="status", aria-live)
│   ├── modules/
│   │   ├── comparador/                    # MÓDULO 3 (MVP PROTAGONISTA)
│   │   │   ├── ComparatorPage.tsx         # 2 paneles en PC / 1 panel intercambiable en móvil
│   │   │   ├── TraitComparisonTable.tsx   # Tabla de cráneo, bipedismo y herramientas
│   │   │   └── GuidedChallengesPanel.tsx  # 3 retos cortos con pistas y háptica opcional
│   │   ├── glosario/                      # RF-06 (ACTIVO EN MVP)
│   │   │   ├── GlossaryDrawer.tsx         # Panel consultable sin perder el visor 3D
│   │   │   └── LsecVideoPlayer.tsx        # Reproductor modular (0.75x/1x, loop, estado pendiente)
│   │   ├── linea-tiempo/                  # MÓDULO 1 (Sprint 1 — stub en MVP)
│   │   └── arbol-evolutivo/               # MÓDULO 2 (Sprint 2 — stub en MVP)
│   ├── styles/
│   │   └── tokens.css                     # Variables CSS listas para RF-09 en enero
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 3. Contratos de Datos JSON Tipados

Separar completamente los datos científicos del código React permite que docentes de Ciencias Naturales e intérpretes/colaboradores de LSEC revisen textos, definiciones y licencias sin tocar lógica de programación (`RNF-05`).

### 3.1. Interfaces TypeScript (`src/types/domain.ts`)

```typescript
export type EvidenceKind = 'evidencia_fosil' | 'reconstruccion_ilustrativa' | 'artefacto_arqueologico';

export interface CameraPreset {
  id: 'frontal' | 'lateral' | 'craneal' | 'detalle';
  label: string;
  orbit: string;   // Ej: "0deg 75deg 105%"
  target?: string; // Ej: "0m 0.1m 0m"
}

export interface AnatomyHotspot {
  id: string;
  label: string;
  traitCategory: 'craneo' | 'bipedismo' | 'herramientas';
  evidenceKind: EvidenceKind;
  position: string;       // Coordenada 3D "x y z"
  normal: string;         // Normal "nx ny nz"
  plainExplanation: string;
  glossaryTermId?: string;
}

export interface Specimen {
  id: string;
  scientificName: string;
  commonLabel: string;
  approxTimeRange: string;
  evidenceKind: EvidenceKind;
  evidenceNote: string;   // Explica qué parte es fósil real y qué parte es reconstrucción
  modelUrl: string;       // Ruta en /models/*.glb (< 5 MB)
  posterUrl: string;      // Imagen liviana WebP
  altText: string;        // Descripción accesible del modelo 3D
  traits: {
    craneo: string;
    bipedismo: string;
    herramientas: string;
  };
  presets: CameraPreset[];
  hotspots: AnatomyHotspot[];
  attribution: {
    sourceName: string;
    repositoryUrl: string;
    license: string;      // Ej: "CC BY-NC-SA 4.0"
    scientificValidationStatus: 'borrador_revision_docente' | 'validado_ueec';
  };
}

export interface GlossaryTerm {
  id: string;
  term: string;
  plainDefinition: string; // Máx. 2–3 oraciones breves en español claro
  exampleInScene: string;
  pictogramUrl: string;
  pictogramAlt: string;
  pictogramLicense: string;
  lsecVideo: {
    status: 'pendiente_validacion_ueec' | 'validado_ueec';
    url?: string;
    durationSeconds?: number;
    reviewerNote: string;
  };
}

export interface ActivityChallenge {
  id: string;
  order: 1 | 2 | 3;
  prompt: string;
  relatedSpecimenIds: string[];
  targetTrait: 'craneo' | 'evidencia' | 'herramientas';
  options: Array<{
    id: string;
    label: string;
    iconName: string;
    isCorrect: boolean;
    hintIfWrong?: string;
  }>;
  successMessage: string;
  scientificTakeaway: string;
}
```

---

## 4. Diseño Técnico de Componentes Clave

### 4.1. Integración segura de `<model-viewer>` y privacidad WebAR (`RF-01`, `RF-02`, `RF-10`, `RNF-06`)

1. **Ocultar el botón AR nativo por defecto:**  
   Se coloca un botón oculto en `slot="ar-button"` para evitar que el usuario abra la cámara sin leer el aviso ético y de privacidad.
2. **Detección progresiva (`canActivateAR`):**  
   Al dispararse el evento `load` del `<model-viewer>`, el componente verifica `viewer.canActivateAR`.
   - Si es `true`: muestra el botón accesible **"Ver en Realidad Aumentada"** (`>= 44×44 px`, ícono + texto).
   - Si es `false` (ej. PC de aula o celular básico sin ARCore/ARKit): oculta el disparador AR y muestra una etiqueta informativa neutra *"Visor 3D activo — contenido completo disponible"* (Principio 1: Uso equitativo).
3. **Interceptación con modal de privacidad local (`WebARPrivacyDialog`):**  
   Al pulsar **"Ver en Realidad Aumentada"**, se abre un `<dialog>` accesible por teclado que explica en español claro e íconos:
   - La cámara se procesa **únicamente en este dispositivo**.
   - **No se graban, guardan ni envían fotos ni video** a internet.
   - **No se usa reconocimiento facial ni datos personales**.
   - Recomendación de seguridad física: usar en un espacio despejado y por sesiones cortas; siempre puedes volver al visor 3D con un toque.
   - Solo al pulsar **"Entiendo, abrir en Realidad Aumentada"** se invoca `await viewer.activateAR()`.
4. **Retorno tolerante al error (`ar-status`):**  
   El componente escucha el evento `ar-status`. Si el estado es `failed` o el usuario deniega el permiso de cámara, se muestra un aviso visual claro (`VisualToast` sin audio) y el usuario permanece operando normalmente en el visor 3D.

### 4.2. Adaptación responsive del Comparador Anatómico (PC vs. celular básico UEEC)

- **Pantallas amplias (`>= 1024px`, computadoras/tablets en aula):**  
  Dos instancias de `AccessibleModelViewer` lado a lado (Espécimen A y Espécimen B) con controles motrices dedicados debajo de cada visor y la tabla comparativa sincronizada de rasgos (`Cráneo`, `Bipedismo`, `Herramientas`).
- **Pantallas móviles (`< 1024px`, celulares de gama básica):**  
  Se renderiza **un solo contexto WebGL activo a la vez** con pestañas grandes de 1 toque (`Espécimen A` | `Espécimen B` | `Tabla comparativa`) para evitar cierres por memoria RAM en Android básico (`RNF-03`), mantener un máximo de 3–4 acciones principales visibles (`RNF-02`) y respetar objetivos táctiles `>= 44×44 px` (`RNF-01`).

### 4.3. Operación motriz, teclado y cero dependencia sonora (`RNF-01`)

- **Controles visibles en pantalla para cada visor 3D:**
  - `Rotar izquierda (-30°)` / `Rotar derecha (+30°)` (modificando `cameraOrbit` por incremento programático).
  - `Acercar (+)` / `Alejar (-)` (ajustando el radio de `cameraOrbit` o `fieldOfView`).
  - Vistas anatómicas predefinidas: `Frontal`, `Lateral`, `Craneal` y botón permanente `Centrar / Reiniciar vista`.
- **Operación 100 % por teclado:**  
  `Tab` / `Shift+Tab` navegan por controles, hotspots y retos con anillo de foco de alto contraste (`outline: 3px solid`), `Enter` / `Space` activan acciones y `Escape` cierra el glosario o el modal de privacidad devolviendo el foco al botón de origen.
- **Retroalimentación no sonora (`RF-07`):**  
  Toda acción (acierto, pista formativa, cambio de vista, aviso AR) se comunica mediante ícono + forma/borde distintivo (no solo color) + texto breve en español claro + `navigator.vibrate?.([40])` opcional en móviles Android compatibles.
- **Variables CSS preparadas para `RF-09` (enero):**  
  En `src/styles/tokens.css`, todos los colores, contraste, tamaño base de tipografía (`--font-scale: 1`) y fondo del visor (`--viewer-bg: #f4f6f8`) se definen como custom properties. Así, implementar la barra dinámica en Sprint 3 requerirá únicamente conectar controles de estado a dichas variables (~6 h).

---

## 5. Curaduría y Optimización de Activos 3D (< 5 MB) y Pictogramas

### 5.1. Repositorios científicos recomendados (verificados)

| Fuente | Qué aporta al proyecto | Licencia típica | Nota importante |
| :--- | :--- | :--- | :--- |
| **AfricanFossils.org** (National Museums of Kenya / Turkana Basin Institute) | Fósiles de homininos (*Homo habilis*, *Homo erectus*, *Paranthropus*) y herramientas líticas de la Edad de Piedra descargables. | **CC BY-NC-SA** | Excelente para uso educativo público no comercial (UEEC); registrar atribución exacta. |
| **MorphoSource.org** (Duke University) | Escaneos de grado científico (*Homo naledi*, neandertales, réplicas de *Australopithecus*). | **Por dataset** (revisar licencia individual) | Algunas piezas requieren registro gratuito; convertir `.stl`/`.ply` a `.glb` si aplica. |
| **Sketchfab** (cuentas de museos/universidades con filtro *Downloadable*) | Cráneos y herramientas en formato `.glb` directo con texturas. | **CC0 / CC-BY / CC-BY-NC** | Verificar siempre autoría institucional y licencia en cada ficha antes de descargar. |
| **Smithsonian 3D Hominin Fossils** (`3d.si.edu`) | Referencia visual científica para redactar fichas y verificar rasgos. | **Restringida para descarga 3D** | **Advertencia:** los archivos 3D fósiles de homininos pertenecen a museos socios y generalmente **no son descargables** libremente. No depender de Smithsonian para obtener los `.glb`. |
| **ARASAAC** (`arasaac.org`) | Pictogramas educativos claros para el glosario en español claro. | **CC BY-NC-SA** | Incluir atribución institucional en `MATRIZ_LICENCIAS_ACTIVOS.md`. |

### 5.2. Selección sugerida de 3 activos para el MVP (escalable a 6 en Sprint 1)

1. **Espécimen A (Evidencia fósil):** Cráneo fósil de *Australopithecus* o *Homo habilis* (ej. KNM-ER 1813 / réplica fósil de acceso abierto) — etiquetado como **Evidencia fósil** (señalando reconstrucciones parciales si las hubiera).
2. **Espécimen B (Evidencia fósil):** Cráneo de *Homo neanderthalensis* o *Homo sapiens* temprano — permite comparar volumen craneal, arco supraorbital y morfología facial **sin establecer jerarquías entre poblaciones humanas actuales**.
3. **Objeto C (Artefacto arqueológico):** Herramienta lítica (cantos tallados olduvayenses o bifaz achelense) — apoya el criterio de *uso de herramientas* (`RF-05`) y el Reto 3 de la actividad guiada.

> **Plan de contingencia en desarrollo (Día 1):** Si algún escaneo real tarda en convertirse/descargarse, se generará un `.glb` geométrico temporal liviano en `public/models/` para no bloquear al equipo de frontend, y se reemplazará antes de la entrega final del Sprint 0.

### 5.3. Pipeline reproducible de optimización GLB (sin Blender en PATH)

Una vez obtenido el archivo `.glb` fuente (si el archivo original es `.stl` o `.obj`, convertirlo primero con Blender o `obj2gltf`), ejecutar con Node.js:

```bash
# Optimizar geometría (Draco), simplificar vértices y comprimir texturas a WebP (máx. 1024 px)
npx @gltf-transform/cli optimize raw-models/specimen.glb public/models/specimen.glb \
  --compress draco \
  --texture-compress webp \
  --texture-size 1024 \
  --simplify true \
  --simplify-ratio 0.75 \
  --simplify-error 0.0001
```

- **Meta estricta (`RNF-03`):** `< 5 MB` por archivo `.glb` (meta recomendada de ingeniería: **1.0 – 2.5 MB** para celulares de gama básica en la UEEC).
- **Control automático:** `scripts/check-model-budgets.mjs` fallará el build si cualquier archivo en `public/models/` supera los 5 MB.
- **Registro obligatorio (`RNF-05`):** Toda descarga se documenta en `docs/MATRIZ_LICENCIAS_ACTIVOS.md` con: *Nombre del espécimen, Repositorio, URL exacta, Autor/Institución, Licencia, Peso original vs. optimizado (MB) y Tipo (Evidencia fósil / Reconstrucción / Artefacto)*.

---

## 6. Plan de Trabajo en Dos Horizontes (Grupo 2 — 3 Integrantes)

### 6.1. Horizonte 1 — Sprint 0: MVP Funcional para Laboratorio 5 (vertical slice inmediato)

Duración sugerida: **2 a 3 días de trabajo enfocado** (~18–24 horas acumuladas entre 3 integrantes en paralelo).

| Rol / Integrante | Responsabilidades paralelas en Sprint 0 | Entregables verificables (DoD) |
| :--- | :--- | :--- |
| **Rol A — Arquitectura React, UI Accesible y Retos** *(ej. Cristopher Carrión)* | Inicializar proyecto (`Vite + React + TS + Tailwind`), definir `tokens.css` WCAG AA (>= 4.5:1), layout responsive del Comparador (`2 paneles PC / 1 panel móvil`), `TraitComparisonTable`, `GuidedChallengesPanel` (3 retos con pistas sin penalización y háptica) y despliegue en **Vercel**. | App corriendo en HTTPS Vercel; navegación 100 % teclado; 3 retos interactivos funcionales sin audio; puntaje Lighthouse Accessibility >= 95. |
| **Rol B — Visor 3D `<model-viewer>`, WebAR y Activos GLB** *(Integrante 2)* | Configurar `@google/model-viewer` y `model-viewer.d.ts`, construir `AccessibleModelViewer` con botones motrices (`>= 44×44 px`), presets de cámara y hotspots, implementar `WebARPrivacyDialog` + `canActivateAR`/`activateAR()` + manejo de `ar-status`, curar y optimizar 2–3 modelos `.glb` (< 5 MB) y llenar `MATRIZ_LICENCIAS_ACTIVOS.md`. | 2–3 modelos reales cargando con `lazy loading` (< 5 MB c/u); controles motrices operativos; WebAR probado en al menos 1 móvil real con modal previo de privacidad y retorno seguro al 3D. |
| **Rol C — Datos Científicos, Glosario/LSEC, QA WCAG y Doc Lab 5** *(Integrante 3)* | Redactar `specimens.json`, `glossary.json` (8–10 términos clave en español claro + pictogramas ARASAAC) y `activities.json`, construir `GlossaryDrawer` + `LsecVideoPlayer` (0.75x/1x, bucle y estado *"Pendiente de validación en LSEC con la UEEC"*), ejecutar checklist manual WCAG 2.2 AA y completar las capturas reales del MVP en `LABORATORIO_5_BOCETO_ESCENA.md`. | Glosario operativo sin salir del comparador; distinción explícita fósil vs. reconstrucción revisada; cero errores críticos en `axe-core`; documento de Lab 5 listo con capturas del MVP. |

#### Secuencia de integración en Sprint 0

```mermaid
flowchart LR
    D1["Día 1: Setup + Contratos\n(Repo Git, Vite/React/TS,\ndomain.ts, JSON base,\nbúsqueda de 3 GLB)"] --> D2["Día 2: Construcción en Paralelo\n(Rol A: Comparador + 3 Retos |\nRol B: model-viewer + WebAR + GLB |\nRol C: Glosario + LSEC + Pictogramas)"]
    D2 --> D3["Día 3: Integración + QA + Lab 5\n(Deploy Vercel HTTPS, prueba en móvil,\nauditoría teclado/WCAG AA,\ncapturas para Doc Lab 5)"]
```

### 6.2. Horizonte 2 — Sprints 1 a 4: Hoja de Ruta Completa de Laboratorio 4 (30 nov 2026 – 29 ene 2027)

Alineación directa con las **162 horas**, las **épicas EP-01 a EP-05** y las **fechas de la Tabla 3 y Tabla 4** del Laboratorio 4:

| Sprint y Fechas | Épicas / Requisitos | Entregables principales |
| :--- | :--- | :--- |
| **Diagnóstico previo** *(19 – 27 nov 2026)* | `EP-05` (`RF-10`, `RNF-05`, `RNF-06`) | Aval institucional UEEC, definición del grado/subnivel escolar con docente de Ciencias Naturales, relevamiento de dispositivos/conectividad reales y validación de contenidos prioritarios. |
| **Sprint 1** *(30 nov – 18 dic 2026)* | `EP-01`, `EP-02` (`RF-01`, `RF-03`, `RNF-03`, `RNF-05`) | Colección definitiva de **4–6 modelos GLB (< 5 MB)** con licencias documentadas; implementación del **Módulo 1 (Línea de tiempo interactiva)** vinculada al visor 3D; revisión docente temprana de textos en español claro. |
| **Sprint 2** *(21 dic 2026 – 6 ene 2027)* | `EP-02` (`RF-04`, `RF-05`, `RNF-05`) | Implementación del **Módulo 2 (Árbol evolutivo SVG ramificado manipulable)** con diferenciación por forma + etiqueta (no solo color) y preguntas guiadas que contrasten visiones lineales; ajuste final del Módulo 3 con los 4–6 especímenes. |
| **Sprint 3** *(7 – 15 ene 2027)* | `EP-01`, `EP-03`, `EP-04`, `EP-05` (`RF-02`, `RF-06`, `RF-07`, `RF-09`, `RNF-01`, `RNF-03`, `RNF-04`) | Completar **2–3 actividades formativas** en todos los módulos; activar **barra de personalización `RF-09`** sobre las variables CSS preparadas; incorporar **PWA offline (`vite-plugin-pwa`)**; integrar 3–5 clips LSEC validados si se concretaron grabaciones con la UEEC; auditoría técnica WCAG 2.2 AA y reporte de rendimiento (< 5 MB / tiempo de carga). |
| **Sprint 4** *(16 – 29 ene 2027)* | `EP-04`, `EP-05` (`RF-08`, `RNF-02`, `RNF-05`, `RNF-06`) | Pruebas formativas de usabilidad (y SUS si aplica) y comprensión conceptual en la UEEC **solo con aval institucional, consentimiento de representantes y asentimiento del estudiante**; correcciones prioritarias post-prueba; entrega de **Guía Docente rápida para aulas multigrado (`RF-08`)**, repositorio documentado en GitHub e informe final ESPE–UEEC. |

---

## 7. Plan de QA, Accesibilidad (WCAG 2.2 AA) y Gestión de Riesgos

### 7.1. Checklist obligatorio antes de cerrar el MVP (Sprint 0)

- [ ] **Cero dependencia sonora (`RNF-01`):** Usar toda la aplicación con el dispositivo en silencio absoluto; confirmar que el 100 % de instrucciones, pistas y alertas se comprenden visualmente.
- [ ] **Contraste y legibilidad (`WCAG 2.2 AA`):** Contraste de texto normal >= 4.5:1 y elementos UI/texto grande >= 3:1 verificado con `axe-core` / DevTools; ninguna información depende únicamente del color (uso redundante de ícono + etiqueta).
- [ ] **Objetivos táctiles y teclado (`RF-01`, `RNF-01`):** Todos los botones interactivos miden al menos `44×44 px`; toda la escena (selección de especímenes, rotación/zoom/vistas 3D, glosario, modal WebAR y 3 retos) es 100 % operable solo con teclado (`Tab`, `Enter`, `Space`, `Escape`) y foco visible.
- [ ] **Baja carga cognitiva (`RNF-02`):** Máximo 3 a 4 acciones principales visibles por vista; textos breves en español claro; distinción explícita con insignia entre **Evidencia fósil** y **Reconstrucción ilustrativa**.
- [ ] **Privacidad y WebAR (`RF-02`, `RF-10`, `RNF-06`):** Sin formularios de login ni datos personales; el modal de privacidad aparece **siempre antes** de solicitar cámara; denegar permiso de cámara o abrir en PC sin AR devuelve sin bloqueo al visor 3D.
- [ ] **Rendimiento (`RNF-03`):** Todos los modelos GLB pesan `< 5 MB`, cargan de forma diferida (`loading="lazy"`) y en pantalla móvil (`< 1024px`) solo existe 1 visor WebGL montado simultáneamente.

### 7.2. Riesgos técnicos y mitigaciones

| Riesgo | Impacto | Mitigación definida en el plan |
| :--- | :--- | :--- |
| **Falta de descarga directa en repositorios (ej. Smithsonian 3D)** | Retraso en Sprint 0 | Priorizar **AfricanFossils.org**, **MorphoSource** y **Sketchfab (CC)**; usar placeholder geométrico solo el Día 1 si algún archivo requiere conversión. |
| **Dos visores WebGL simultáneos ralentizan celulares básicos de la UEEC** | Bloqueo / cierre del navegador | En `< 1024px` montar un único `<model-viewer>` con pestañas rápidas de comparación; mantener los GLB en 1–2.5 MB con Draco + WebP. |
| **Demora en grabación de clips reales en LSEC con colaboradores UEEC** | Riesgo ético si se improvisa | Prohibida la traducción automática; el reproductor LSEC funciona desde el MVP con videos cargados desde JSON y muestra un estado respetuoso *"Pendiente de validación en LSEC con la UEEC"*. |
| **Incompatibilidad de WebXR en iOS Safari o celulares antiguos** | Exclusión tecnológica | Usar `ar-modes="webxr scene-viewer quick-look"` en `<model-viewer>` y garantizar 100 % de equivalencia pedagógica en el visor 3D universal. |
