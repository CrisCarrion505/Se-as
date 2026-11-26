# Clips de Video en Lengua de Señas Ecuatoriana (LSEC)

Esta carpeta alojará únicamente clips de video (`.mp4` / `.webm`, sin dependencia de audio) grabados y validados por personas sordas usuarias de LSEC o intérpretes/docentes avalados por la **Unidad Educativa Especializada Cotopaxi (UEEC)**.

## Cómo habilitar un video validado sin cambiar código React

1. Guardar el video optimizado en esta carpeta (ej. `public/lsec/fosil.mp4`).
2. Actualizar la entrada correspondiente en `src/data/glossary.json`:
   ```json
   "lsecVideo": {
     "status": "validado_ueec",
     "url": "/lsec/fosil.mp4",
     "durationSeconds": 6,
     "reviewerNote": "Validado con docente/intérprete de la UEEC el DD/MM/2027."
   }
   ```
3. Registrar consentimiento de imagen y licencia en `docs/MATRIZ_LICENCIAS_ACTIVOS.md`.
