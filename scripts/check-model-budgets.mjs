import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const MAX_MODEL_BYTES = 5 * 1024 * 1024; // 5 MB strict RNF-03 budget
const RECOMMENDED_BYTES = 2.5 * 1024 * 1024; // 2.5 MB engineering target for basic UEEC phones
const modelsDir = resolve(process.cwd(), 'public', 'models');

function collectGlbFiles(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...collectGlbFiles(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.glb')) {
      found.push(full);
    }
  }
  return found;
}

let files;
try {
  files = collectGlbFiles(modelsDir);
} catch (error) {
  console.error(`[check-model-budgets] No se encontró el directorio ${modelsDir}:`, error.message);
  process.exit(1);
}

if (files.length === 0) {
  console.error('[check-model-budgets] Error: no hay archivos .glb en public/models/.');
  process.exit(1);
}

let hasFailure = false;

console.log('=== Verificación de presupuesto 3D (RNF-03: < 5 MB por archivo GLB) ===');
for (const fullPath of files) {
  const rel = relative(modelsDir, fullPath).replaceAll('\\', '/');
  const bytes = statSync(fullPath).size;
  const mb = (bytes / (1024 * 1024)).toFixed(3);

  if (bytes > MAX_MODEL_BYTES) {
    console.error(`  [FALLO] ${rel}: ${mb} MB supera el límite estricto de 5.000 MB.`);
    hasFailure = true;
  } else if (bytes > RECOMMENDED_BYTES) {
    console.warn(`  [AVISO] ${rel}: ${mb} MB (cumple < 5 MB, supera meta recomendada de 2.5 MB).`);
  } else {
    console.log(`  [OK]    ${rel}: ${mb} MB (< 2.5 MB recomendado)`);
  }
}

if (hasFailure) {
  console.error('\nOptimiza los modelos con @gltf-transform/cli (Draco + WebP) antes de compilar.');
  process.exit(1);
}

console.log(`Verificación completada: ${files.length} modelo(s) GLB dentro del presupuesto.`);
