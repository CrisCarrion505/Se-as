# LABORATORIO 5 – DSWADI
## Diseño de una escena o actividad inmersiva accesible

**Universidad:** Universidad de las Fuerzas Armadas – ESPE, Sede Latacunga  
**Carrera y nivel:** Ingeniería de Software · 8.º Nivel  
**Asignatura:** Desarrollo de Software Aplicado al Dominio de la Interculturalidad (DSWADI)  
**Institución de contexto:** Unidad Educativa Especializada Cotopaxi (UEEC) – Latacunga  
**Docente:** Lucas Rogerio Garcés Guayta  
**Equipo de trabajo:** Grupo 2 — Cristopher Carrión · `[Completar nombre Integrante 2]` · `[Completar nombre Integrante 3]`  
**Fecha:** Noviembre de 2026  
**Versión Word oficial con imágenes integradas:** [LABORATORIO_5_DSWADI_ESPE_Grupo2.docx](./LABORATORIO_5_DSWADI_ESPE_Grupo2.docx)

---

## 1. Introducción y propósito de la práctica

La presente práctica traduce la matriz de necesidades y requisitos priorizados en el **Laboratorio 4** (estándar ISO/IEC/IEEE 29148) en el diseño y prototipado funcional del entorno web inclusivo **«Evolución en Señas 3D»**, orientado a estudiantes con discapacidad auditiva y del habla de distintas edades de la **Unidad Educativa Especializada Cotopaxi (UEEC)**, en Latacunga.

En coherencia con el **Modelo Educativo Nacional Bilingüe Bicultural** (Ministerio de Educación del Ecuador, 2019), el diseño prioriza el uso activo de la **Lengua de Señas Ecuatoriana (LSEC)** con manos 3D articuladas y animadas, el **Tablero de Comunicación Visual (CAA)** para niños sin habla y la exploración 3D/WebAR de evidencias fósiles en Ciencias Naturales sin dependencia sonora ni hardware especializado.

---

## 2. Desarrollo de las Fases del Laboratorio 5

### Fase 1: Revisión de necesidades (Trazabilidad con Laboratorio 4)
- **RF-01 / RNF-03:** 5 modelos 3D científicos (`.glb`, `0.04–0.15 MB`) + 14 modelos 3D animados de señas y alfabeto dactilológico (`0.33–0.52 MB`), todos muy por debajo del límite de `5 MB`.
- **RF-02 / RNF-04:** Activación progresiva de WebAR sobre `<model-viewer>` con respaldo 3D universal multiplataforma bajo HTTPS.
- **RF-03, RF-04 y RF-05:** Módulos interactivos completos de **Línea de tiempo (5 hitos)**, **Árbol evolutivo ramificado SVG** (destacando convivencia entre *Homo neanderthalensis* y *Homo sapiens*) y **Comparador Anatómico 3D** con distinción explícita entre *Evidencia fósil*, *Reconstrucción ilustrativa* y *Artefacto arqueológico*.
- **RF-06 / RNF-05:** **Taller de Señas LSEC** protagonista (14 términos de aula y ciencias, manos 3D animadas de 1 y 2 manos, alfabeto dactilológico 3D A–Z + Ñ, guía en 4 parámetros y reproductor modular con vista previa local para docentes UEEC sin traducción automática).
- **RF-07, RF-08, RF-09 y RF-10 / RNF-06:** Actividades guiadas con pistas sin penalización, niveles por edad (`Niños · Fácil` y `Jóvenes · Detallado`), barra de personalización visual en vivo (tamaño de fuente, alto contraste AAA, fondo 3D, etiquetas), Guía Rápida Docente multigrado, Tablero CAA visual sin habla, cero cuentas/datos clínicos y modal obligatorio de privacidad local previo a WebAR.

### Fases 2 a 7 y Anexo Oficial (Formato Tabla)
El desarrollo íntegro de las Fases 2 a 7, las **8 capturas reales del prototipo funcional**, el **espacio reservado para la fotografía física WebAR en celular**, las tablas de verificación (`19/19 GLB`, `6/6` pruebas `Vitest + axe-core` con 0 violaciones WCAG), referencias APA 7 y el **ANEXO — Plantilla para el boceto de la escena inmersiva (Formato Tabla)** completo con firmas se encuentran maquetados en formato académico ESPE en:

- [docs/LABORATORIO_5_DSWADI_ESPE_Grupo2.docx](./LABORATORIO_5_DSWADI_ESPE_Grupo2.docx)
