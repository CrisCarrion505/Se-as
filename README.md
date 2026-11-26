# Evolución en Señas 3D — Entorno Inclusivo LSEC, CAA y 3D/WebAR (ESPE Latacunga · UEEC)

Entorno web educativo bilingüe-bicultural (**WCAG 2.2 AA**, 100 % visual sin audio ni habla obligatoria) diseñado conforme al **Laboratorio 4 (ISO/IEC/IEEE 29148)** para estudiantes con discapacidad auditiva y/o del habla de distintas edades de la **Unidad Educativa Especializada Cotopaxi (UEEC – Latacunga)**.

## Módulos y funcionalidades implementadas en el MVP completo

- **Taller de Señas LSEC y Comunicación Visual (protagonista):**
  - **Vocabulario visual en LSEC (14 términos de aula y ciencias):** guía visual paso a paso en 4 parámetros reales de lengua de señas (*forma de mano, ubicación, movimiento y expresión facial*), pictogramas de alto contraste, deletreo visual y enlace directo a los modelos 3D.
  - **Alfabeto dactilológico interactivo (A–Z + Ñ):** explorador de letras y deletreador visual paso a paso (`ritmo lento` / `normal`) para practicar palabras científicas o el propio nombre.
  - **Práctica visual de señas (3 retos sin audio ni penalización):** incluye asociación de señas, situaciones de comunicación en aula y armado interactivo de la palabra `F-O-S-I-L` en dactilología.
  - **Reproductor modular de clips LSEC reales (`RF-06`):** soporta `0.75x`, `1x`, bucle y **vista previa local para docentes UEEC** (`.mp4`/`.webm` 100 % local en el navegador, sin envíos ni traducción automática).
- **Tablero de Comunicación Visual (CAA + Señas) para niños con discapacidad del habla:** accesible con un toque desde cualquier módulo (`Comunicar`) para armar mensajes de 1 a 4 tarjetas visuales (*Hola, Sí entendí, Otra vez, Tengo pregunta, Necesito ayuda, Fósil, Cráneo…*) y mostrarlos en **pantalla grande** a docentes, compañeros o familia.
- **Módulo 1 · Línea de tiempo interactiva (`RF-03`):** escala cronológica de 5 hitos (`~3,9 Ma` a hoy) vinculada a modelos 3D, señas LSEC, notas de convivencia temporal y mini-reto formativo.
- **Módulo 2 · Árbol evolutivo ramificado SVG (`RF-04`):** diagrama accesible diferenciado por **forma, trazo y etiqueta** (WCAG 1.4.1) que muestra antepasados comunes y la convivencia de *Homo neanderthalensis* y *Homo sapiens*, con preguntas guiadas.
- **Módulo 3 · Comparador Anatómico 3D/WebAR (`RF-01`, `RF-02`, `RF-05`, `RF-07`):** 5 modelos GLB optimizados (`< 200 KB` cada uno, muy por debajo del límite de `5 MB`), controles motrices/teclado (`>= 44×44 px`), 1 único contexto WebGL simultáneo en móvil (`< 1024 px`), aviso local obligatorio antes de WebAR (`RF-10` / `RNF-06`), tabla comparativa y 3 retos cortos.
- **Personalización visual, niveles por edad y Guía Docente (`RF-08`, `RF-09`):** modo **Niños · Fácil** y **Jóvenes · Detallado** para aulas multigrado, tamaño de letra, alto contraste AAA, fondo claro/oscuro en 3D, visibilidad de puntos 3D y guía rápida docente.

## Comandos principales

```bash
# Instalar dependencias
npm install

# Regenerar los 5 modelos 3D (.glb), 5 pósters y 16 pictogramas SVG
npm run generate:assets

# Verificar presupuesto estricto de modelos GLB (< 5 MB, RNF-03)
npm run check:budgets

# Ejecutar servidor local de desarrollo
npm run dev

# Ejecutar pruebas automatizadas (funcionales + axe-core WCAG 2.2 AA)
npm test

# Compilar para producción (verifica presupuestos 3D + TypeScript + Vite)
npm run build
```
