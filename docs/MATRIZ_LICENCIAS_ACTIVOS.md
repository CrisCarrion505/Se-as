# Matriz de Licencias y Procedencia de Activos 3D, Pictogramas y LSEC (`RNF-05`)

**Proyecto:** Entorno Inmersivo 3D/WebAR Inclusivo sobre Evolución Humana y Apoyo en LSEC (ESPE Latacunga – UEEC)  
**Última actualización:** Noviembre de 2026 (MVP Completo — 4 Módulos Activos + Apoyo LSEC/CAA)

> **Criterio de honestidad científica y ética (`RNF-05`):** Ningún recurso se incorpora sin licencia documentada ni distinción explícita entre *Evidencia fósil*, *Reconstrucción ilustrativa* y *Artefacto arqueológico*. Los 5 modelos geométricos anatómicos didácticos (`CC0 1.0`, generados de forma reproducible mediante `scripts/generate-mvp-assets.mjs`) garantizan funcionamiento inmediato `< 5 MB` (RF-01: 4–6 modelos 3D); la tabla indica también los repositorios científicos abiertos seleccionados para su sustitución por escaneos reales optimizados con `@gltf-transform/cli`.

---

## 1. Modelos 3D (`.glb`) en `public/models/`

| Espécimen / Objeto | Archivo local | Tipo científico | Estado actual | Autor / Fuente | Licencia | Fuente científica abierta objetivo para reemplazo con escaneo real |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ***Australopithecus afarensis*** (cráneo temprano + base reconstruida) | `public/models/australopithecus-afarensis.glb` | **Evidencia fósil** *(con reconstrucción parcial señalada)* | Modelo geométrico didáctico (CC0) | Grupo 2 — ESPE Latacunga | **CC0 1.0** | [AfricanFossils.org](https://africanfossils.org) / [MorphoSource.org](https://www.morphosource.org) |
| ***Homo habilis*** (cráneo intermedio redondeado) | `public/models/homo-habilis.glb` | **Evidencia fósil** | Modelo geométrico didáctico (CC0) | Grupo 2 — ESPE Latacunga | **CC0 1.0** | [AfricanFossils.org](https://africanfossils.org) (KNM-ER 1813, CC BY-NC-SA) |
| **Bifaz lítico achelense** (herramienta de piedra tallada por ambas caras) | `public/models/herramienta-litica.glb` | **Artefacto arqueológico** | Modelo geométrico didáctico (CC0) | Grupo 2 — ESPE Latacunga | **CC0 1.0** | [Museum of Stone Tools](https://stonetoolsmuseum.com) / [Sketchfab](https://sketchfab.com) (CC0 / CC-BY) |
| ***Homo neanderthalensis*** (cráneo amplio + arco supraorbital prominente) | `public/models/homo-neanderthalensis.glb` | **Evidencia fósil** | Modelo geométrico didáctico (CC0) | Grupo 2 — ESPE Latacunga | **CC0 1.0** | [MorphoSource.org](https://www.morphosource.org) / [Sketchfab](https://sketchfab.com) |
| ***Homo sapiens*** (referencia fósil temprana y anatomía moderna) | `public/models/homo-sapiens.glb` | **Evidencia fósil** | Modelo geométrico didáctico (CC0) | Grupo 2 — ESPE Latacunga | **CC0 1.0** | [MorphoSource.org](https://www.morphosource.org) / [Sketchfab](https://sketchfab.com) |

---

## 2. Modelos 3D Articulados y Animados de Manos para Señas (`public/models/signs/`)

| Activo 3D de seña | Archivo local | Animaciones glTF 2.0 | Autor / Fuente | Licencia | Nota pedagógica / reemplazo opcional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Alfabeto Dactilológico 3D (A–Z + Ñ)** | `public/models/signs/alfabeto-mano-3d.glb` | 27 clips (`letter_A`…`letter_Z`, `letter_Ñ`) | Grupo 2 — ESPE Latacunga (`scripts/generate-sign-hands.mjs`) | **CC0 1.0** | Mano articulada por falanges (`~0.52 MB`). Compatible con reemplazo por mano riggeada CC0/CC-BY de Sketchfab exportada en Blender. |
| **12 Señas 3D animadas (1 y 2 manos)** | `public/models/signs/sena-*.glb` (`hola`, `pregunta`, `entendi`, `otra-vez`, `ayuda`, `fosil`, `craneo`, `bipedismo`, `herramienta`, `arbol`, `ceja`, `proyeccion`, `observar`) | Bucle animado (`sign_loop`) con velocidad `0.5x / 0.75x / 1x` y WebAR | Grupo 2 — ESPE Latacunga (`scripts/generate-sign-hands.mjs`) | **CC0 1.0** | Modelos didácticos de postura y movimiento (`~0.34 MB` c/u, cumplen `< 5 MB`). En proceso de revisión con docentes sordos UEEC; complementan (nunca sustituyen) los videos reales en LSEC. |

---

## 3. Pictogramas Educativos y de Comunicación CAA en `public/pictograms/`

Todos los pictogramas SVG de alto contraste (`>= 4.5:1`) fueron creados por el Grupo 2 — ESPE Latacunga bajo licencia **CC0 1.0** y son compatibles con reemplazo por pictogramas [ARASAAC](https://arasaac.org) (`CC BY-NC-SA`, Sergio Palao – Gobierno de Aragón) si la docente de la UEEC lo prefiere:

- **Ciencias y Evolución:** `fosil.svg`, `reconstruccion.svg`, `capacidad-craneal.svg`, `arco-supraorbital.svg`, `prognatismo.svg`, `bipedismo.svg`, `herramienta-litica.svg`, `hominino.svg`, `evidencia-cientifica.svg`, `tiempo-evolutivo.svg`, `antepasado-comun.svg`.
- **Comunicación en Aula (CAA / LSEC):** `hola.svg`, `pregunta.svg`, `entendi.svg`, `otra-vez.svg`, `ayuda.svg`.

---

## 3. Recursos de Lengua de Señas Ecuatoriana (LSEC) en `public/lsec/`

| Recurso | Estado | Licencia / Consentimiento | Responsable de validación |
| :--- | :--- | :--- | :--- |
| Guías visuales en 4 parámetros y dactilología didáctica (14 términos) | **Borrador didáctico visual en proceso de revisión con UEEC** | CC0 1.0 (ilustraciones vectoriales propias) | Docentes sordos, intérpretes y docentes de Ciencias Naturales de la UEEC Latacunga. |
| Clips de video reales en LSEC (`public/lsec/*.mp4` / `.webm`) | **Pendiente de validación en LSEC con la UEEC** *(soporte de vista previa local habilitado para pruebas en aula)* | Requerirá consentimiento informado de imagen y validación lingüística. | Docente / colaborador sordo o intérprete avalado por la UEEC Latacunga. |

> **Regla ética obligatoria:** Está prohibido generar traducciones automáticas de español a LSEC o emplear avatares sintéticos. Las guías visuales y la dactilología son apoyos didácticos transparentes que acompañan —nunca sustituyen— a los videos reales y a la mediación humana en LSEC.
