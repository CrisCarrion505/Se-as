/**
 * Generador reproducible de activos MVP (Día 1 — Plan de contingencia + Pictogramas + Pósters).
 * Genera 3 archivos .glb glTF 2.0 binarios válidos y anatómicamente diferenciados en public/models/,
 * 3 pósters ligeros SVG en public/posters/ y 9 pictogramas SVG de alto contraste en public/pictograms/.
 *
 * Licencia de los activos generados: CC0 1.0 (Dominio Público — Grupo 2 ESPE Latacunga).
 * Cuando se descarguen escaneos reales de AfricanFossils / MorphoSource / Sketchfab, reemplazar
 * los archivos .glb optimizándolos con @gltf-transform/cli y actualizar docs/MATRIZ_LICENCIAS_ACTIVOS.md.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const modelsDir = resolve(root, 'public', 'models');
const postersDir = resolve(root, 'public', 'posters');
const pictogramsDir = resolve(root, 'public', 'pictograms');

mkdirSync(modelsDir, { recursive: true });
mkdirSync(postersDir, { recursive: true });
mkdirSync(pictogramsDir, { recursive: true });

// ---------------------------------------------------------------------------
// Minimal, spec-compliant glTF 2.0 binary (.glb) builder with PBR materials
// ---------------------------------------------------------------------------
class MeshAccumulator {
  constructor() {
    this.primitives = [];
  }

  addGeometry({ positions, normals, indices, materialIndex }) {
    this.primitives.push({
      positions: Float32Array.from(positions),
      normals: Float32Array.from(normals),
      indices: Uint32Array.from(indices),
      materialIndex,
    });
  }
}

function normalize3(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

function computeSmoothNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const ia = indices[i] * 3;
    const ib = indices[i + 1] * 3;
    const ic = indices[i + 2] * 3;

    const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
    const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
    const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
    normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
    normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
  }

  for (let i = 0; i < normals.length; i += 3) {
    const [nx, ny, nz] = normalize3(normals[i], normals[i + 1], normals[i + 2]);
    normals[i] = nx;
    normals[i + 1] = ny;
    normals[i + 2] = nz;
  }
  return normals;
}

function computeFlatGeometry(rawPositions, rawIndices) {
  const positions = [];
  const normals = [];
  const indices = [];

  for (let i = 0; i < rawIndices.length; i += 3) {
    const ia = rawIndices[i] * 3;
    const ib = rawIndices[i + 1] * 3;
    const ic = rawIndices[i + 2] * 3;

    const ax = rawPositions[ia], ay = rawPositions[ia + 1], az = rawPositions[ia + 2];
    const bx = rawPositions[ib], by = rawPositions[ib + 1], bz = rawPositions[ib + 2];
    const cx = rawPositions[ic], cy = rawPositions[ic + 1], cz = rawPositions[ic + 2];

    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    const [nx, ny, nz] = normalize3(
      e1y * e2z - e1z * e2y,
      e1z * e2x - e1x * e2z,
      e1x * e2y - e1y * e2x,
    );

    const base = positions.length / 3;
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    indices.push(base, base + 1, base + 2);
  }

  return { positions, normals, indices };
}

function createDeformedSphere({
  rx,
  ry,
  rz,
  cx = 0,
  cy = 0,
  cz = 0,
  widthSegments = 28,
  heightSegments = 20,
  deform = null,
  flat = false,
}) {
  const positions = [];
  const indices = [];

  for (let y = 0; y <= heightSegments; y++) {
    const v = y / heightSegments;
    const theta = v * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);

    for (let x = 0; x <= widthSegments; x++) {
      const u = x / widthSegments;
      const phi = u * Math.PI * 2;
      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);

      const ux = sinTheta * sinPhi;
      const uy = cosTheta;
      const uz = sinTheta * cosPhi;

      let px = ux * rx;
      let py = uy * ry;
      let pz = uz * rz;

      if (deform) {
        const res = deform(px, py, pz, ux, uy, uz);
        px = res[0];
        py = res[1];
        pz = res[2];
      }

      positions.push(px + cx, py + cy, pz + cz);
    }
  }

  const row = widthSegments + 1;
  for (let y = 0; y < heightSegments; y++) {
    for (let x = 0; x < widthSegments; x++) {
      const a = y * row + x;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;

      if (y !== 0) indices.push(a, c, b);
      if (y !== heightSegments - 1) indices.push(b, c, d);
    }
  }

  if (flat) {
    return computeFlatGeometry(positions, indices);
  }
  const normals = computeSmoothNormals(positions, indices);
  return { positions, normals, indices };
}

function createTorus({
  majorRadius,
  minorRadius,
  cx = 0,
  cy = 0,
  cz = 0,
  axis = 'y',
  radialSegments = 12,
  tubularSegments = 24,
}) {
  const positions = [];
  const indices = [];

  for (let j = 0; j <= radialSegments; j++) {
    const v = (j / radialSegments) * Math.PI * 2;
    const cosV = Math.cos(v);
    const sinV = Math.sin(v);

    for (let i = 0; i <= tubularSegments; i++) {
      const u = (i / tubularSegments) * Math.PI * 2;
      const cosU = Math.cos(u);
      const sinU = Math.sin(u);

      const ring = majorRadius + minorRadius * cosV;
      let x = ring * cosU;
      let y = minorRadius * sinV;
      let z = ring * sinU;

      if (axis === 'z') {
        const tmpY = y;
        y = z;
        z = tmpY;
      }

      positions.push(x + cx, y + cy, z + cz);
    }
  }

  const stride = tubularSegments + 1;
  for (let j = 0; j < radialSegments; j++) {
    for (let i = 0; i < tubularSegments; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const normals = computeSmoothNormals(positions, indices);
  return { positions, normals, indices };
}

function exportGLB({ name, materials, meshAccumulator }) {
  const chunks = [];
  let byteOffset = 0;

  const bufferViews = [];
  const accessors = [];
  const gltfPrimitives = [];

  function appendBuffer(typedArray, target) {
    const pad = (4 - (byteOffset % 4)) % 4;
    if (pad > 0) {
      chunks.push(Buffer.alloc(pad));
      byteOffset += pad;
    }
    const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const viewIndex = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: raw.byteLength,
      target,
    });
    chunks.push(raw);
    byteOffset += raw.byteLength;
    return viewIndex;
  }

  for (const prim of meshAccumulator.primitives) {
    const posView = appendBuffer(prim.positions, 34962); // ARRAY_BUFFER
    const normView = appendBuffer(prim.normals, 34962);
    const idxView = appendBuffer(prim.indices, 34963); // ELEMENT_ARRAY_BUFFER

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < prim.positions.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const val = prim.positions[i + k];
        if (val < min[k]) min[k] = val;
        if (val > max[k]) max[k] = val;
      }
    }

    const posAccessor = accessors.length;
    accessors.push({
      bufferView: posView,
      componentType: 5126, // FLOAT
      count: prim.positions.length / 3,
      type: 'VEC3',
      min,
      max,
    });

    const normAccessor = accessors.length;
    accessors.push({
      bufferView: normView,
      componentType: 5126,
      count: prim.normals.length / 3,
      type: 'VEC3',
    });

    const idxAccessor = accessors.length;
    accessors.push({
      bufferView: idxView,
      componentType: 5125, // UNSIGNED_INT
      count: prim.indices.length,
      type: 'SCALAR',
    });

    gltfPrimitives.push({
      attributes: {
        POSITION: posAccessor,
        NORMAL: normAccessor,
      },
      indices: idxAccessor,
      material: prim.materialIndex,
    });
  }

  // Pad binary chunk to 4-byte boundary
  const binPad = (4 - (byteOffset % 4)) % 4;
  if (binPad > 0) {
    chunks.push(Buffer.alloc(binPad));
    byteOffset += binPad;
  }
  const binBuffer = Buffer.concat(chunks);

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'ESPE-UEEC Evolucion Humana MVP Asset Builder (CC0 1.0)',
      copyright: 'CC0 1.0 Public Domain - Modelo didactico temporal Sprint 0',
    },
    scene: 0,
    scenes: [{ name, nodes: [0] }],
    nodes: [{ name, mesh: 0 }],
    meshes: [{ name, primitives: gltfPrimitives }],
    materials,
    buffers: [{ byteLength: binBuffer.byteLength }],
    bufferViews,
    accessors,
  };

  const jsonStr = JSON.stringify(gltf);
  const jsonRaw = Buffer.from(jsonStr, 'utf8');
  const jsonPad = (4 - (jsonRaw.byteLength % 4)) % 4;
  const jsonChunkData = Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]); // spaces

  const totalLength = 12 + 8 + jsonChunkData.byteLength + 8 + binBuffer.byteLength;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // "glTF"
  header.writeUInt32LE(2, 4); // version 2
  header.writeUInt32LE(totalLength, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonChunkData.byteLength, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4); // "JSON"

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuffer.byteLength, 0);
  binHeader.writeUInt32LE(0x004e4942, 4); // "BIN\0"

  return Buffer.concat([header, jsonHeader, jsonChunkData, binHeader, binBuffer]);
}

// ---------------------------------------------------------------------------
// 1. Australopithecus afarensis (cráneo fósil compacto + prognatismo + base reconstruida)
// ---------------------------------------------------------------------------
function buildAustralopithecus() {
  const mesh = new MeshAccumulator();
  const materials = [
    {
      name: 'FossilBoneWarm',
      pbrMetallicRoughness: { baseColorFactor: [0.76, 0.66, 0.52, 1], metallicFactor: 0.02, roughnessFactor: 0.86 },
    },
    {
      name: 'FossilShadowRecess',
      pbrMetallicRoughness: { baseColorFactor: [0.34, 0.27, 0.2, 1], metallicFactor: 0.0, roughnessFactor: 0.95 },
    },
    {
      name: 'PartialReconstructionBase',
      pbrMetallicRoughness: { baseColorFactor: [0.64, 0.69, 0.74, 1], metallicFactor: 0.04, roughnessFactor: 0.78 },
    },
    {
      name: 'EnamelTeeth',
      pbrMetallicRoughness: { baseColorFactor: [0.87, 0.82, 0.71, 1], metallicFactor: 0.05, roughnessFactor: 0.55 },
    },
  ];

  // Bóveda craneal más compacta y frente baja (~430 cm3)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.062,
      ry: 0.055,
      rz: 0.076,
      cx: 0,
      cy: 0.032,
      cz: -0.016,
      deform: (x, y, z, ux, uy, uz) => {
        // Frente baja inclinada hacia atrás y leve estrechamiento postorbital
        let ny = y;
        let nx = x;
        let nz = z;
        if (uz > 0.15 && uy > 0.1) {
          ny -= 0.011 * uz * uy;
          nx *= 1 - 0.14 * uz;
        }
        // Cresta sagital sutil y textura orgánica suave
        const ripple = 0.0012 * Math.sin(ux * 10) * Math.cos(uz * 10);
        return [nx + ripple, ny + ripple, nz];
      },
    }),
    materialIndex: 0,
  });

  // Arco supraorbital moderado
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.048,
      ry: 0.011,
      rz: 0.016,
      cx: 0,
      cy: 0.036,
      cz: 0.045,
      widthSegments: 20,
      heightSegments: 12,
      deform: (x, y, z, ux) => [x, y + 0.004 * Math.cos(ux * Math.PI), z - 0.012 * ux * ux],
    }),
    materialIndex: 0,
  });

  // Bloques faciales y pómulos (arcos cigomáticos pronunciados)
  for (const side of [-1, 1]) {
    // Pómulo / cigomático
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.022,
        ry: 0.022,
        rz: 0.034,
        cx: side * 0.044,
        cy: 0.004,
        cz: 0.028,
        widthSegments: 16,
        heightSegments: 12,
      }),
      materialIndex: 0,
    });
    // Cavidad orbital oscura
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.016,
        ry: 0.015,
        rz: 0.012,
        cx: side * 0.024,
        cy: 0.017,
        cz: 0.047,
        widthSegments: 16,
        heightSegments: 12,
      }),
      materialIndex: 1,
    });
  }

  // Maxilar proyectado hacia adelante (prognatismo facial marcado)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.042,
      ry: 0.03,
      rz: 0.044,
      cx: 0,
      cy: -0.021,
      cz: 0.045,
      widthSegments: 22,
      heightSegments: 14,
      deform: (x, y, z, _ux, uy, uz) => [
        x * (1 - 0.15 * Math.max(0, uz)),
        y,
        z + (uy < 0 ? 0.014 * Math.max(0, uz) : 0),
      ],
    }),
    materialIndex: 0,
  });

  // Abertura nasal
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.011,
      ry: 0.015,
      rz: 0.01,
      cx: 0,
      cy: -0.002,
      cz: 0.068,
      widthSegments: 14,
      heightSegments: 10,
    }),
    materialIndex: 1,
  });

  // Arcada dental simplificada
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.033,
      ry: 0.01,
      rz: 0.028,
      cx: 0,
      cy: -0.046,
      cz: 0.056,
      widthSegments: 18,
      heightSegments: 10,
    }),
    materialIndex: 3,
  });

  // Base craneal parcialmente reconstruida + anillo del foramen magno (posición inferior = bipedismo)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.045,
      ry: 0.018,
      rz: 0.048,
      cx: 0,
      cy: -0.025,
      cz: -0.024,
      widthSegments: 18,
      heightSegments: 12,
    }),
    materialIndex: 2,
  });

  mesh.addGeometry({
    ...createTorus({
      majorRadius: 0.015,
      minorRadius: 0.004,
      cx: 0,
      cy: -0.041,
      cz: -0.022,
      axis: 'y',
    }),
    materialIndex: 1,
  });

  return exportGLB({
    name: 'Australopithecus_afarensis_MVP',
    materials,
    meshAccumulator: mesh,
  });
}

// ---------------------------------------------------------------------------
// 2. Homo neanderthalensis (bóveda craneal amplia y alargada + arco supraorbital prominente)
// ---------------------------------------------------------------------------
function buildNeanderthal() {
  const mesh = new MeshAccumulator();
  const materials = [
    {
      name: 'NeanderthalFossilBone',
      pbrMetallicRoughness: { baseColorFactor: [0.71, 0.62, 0.49, 1], metallicFactor: 0.02, roughnessFactor: 0.84 },
    },
    {
      name: 'FossilRecess',
      pbrMetallicRoughness: { baseColorFactor: [0.28, 0.23, 0.18, 1], metallicFactor: 0.0, roughnessFactor: 0.95 },
    },
    {
      name: 'EnamelTeeth',
      pbrMetallicRoughness: { baseColorFactor: [0.85, 0.8, 0.69, 1], metallicFactor: 0.05, roughnessFactor: 0.55 },
    },
  ];

  // Neurocráneo de gran volumen (~1450 cm3) con alargamiento occipital ("moño occipital")
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.077,
      ry: 0.068,
      rz: 0.1,
      cx: 0,
      cy: 0.038,
      cz: -0.022,
      widthSegments: 32,
      heightSegments: 22,
      deform: (x, y, z, ux, uy, uz) => {
        let nx = x;
        let ny = y;
        let nz = z;
        // Moño occipital característico en la parte posterior baja
        if (uz < -0.55 && Math.abs(uy) < 0.45) {
          nz -= 0.015 * Math.pow(-uz - 0.55, 1.3) * 3;
        }
        // Bóveda relativamente ancha y ligeramente aplanada arriba
        if (uy > 0.6) {
          ny *= 0.96;
        }
        const organic = 0.0012 * Math.sin(ux * 9) * Math.cos(uz * 8);
        return [nx + organic, ny, nz];
      },
    }),
    materialIndex: 0,
  });

  // Arco supraorbital prominente en doble arco
  for (const side of [-1, 1]) {
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.034,
        ry: 0.014,
        rz: 0.02,
        cx: side * 0.026,
        cy: 0.043,
        cz: 0.062,
        widthSegments: 18,
        heightSegments: 12,
        deform: (x, y, z, ux) => [x, y + 0.004 * Math.cos(ux * Math.PI), z - 0.008 * Math.abs(ux)],
      }),
      materialIndex: 0,
    });
  }

  // Glabela (puente entre ambos arcos)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.018,
      ry: 0.013,
      rz: 0.017,
      cx: 0,
      cy: 0.041,
      cz: 0.065,
      widthSegments: 14,
      heightSegments: 10,
    }),
    materialIndex: 0,
  });

  // Órbitas amplias y pómulos suavemente inclinados hacia atrás
  for (const side of [-1, 1]) {
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.02,
        ry: 0.019,
        rz: 0.014,
        cx: side * 0.031,
        cy: 0.018,
        cz: 0.059,
        widthSegments: 16,
        heightSegments: 12,
      }),
      materialIndex: 1,
    });
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.023,
        ry: 0.025,
        rz: 0.034,
        cx: side * 0.051,
        cy: 0.0,
        cz: 0.033,
        widthSegments: 16,
        heightSegments: 12,
      }),
      materialIndex: 0,
    });
  }

  // Región mediofacial y cavidad nasal ancha (adaptación craneofacial documentada)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.046,
      ry: 0.035,
      rz: 0.038,
      cx: 0,
      cy: -0.024,
      cz: 0.048,
      widthSegments: 22,
      heightSegments: 14,
    }),
    materialIndex: 0,
  });

  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.017,
      ry: 0.02,
      rz: 0.013,
      cx: 0,
      cy: -0.002,
      cz: 0.074,
      widthSegments: 16,
      heightSegments: 12,
    }),
    materialIndex: 1,
  });

  // Arcada dental
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.036,
      ry: 0.011,
      rz: 0.027,
      cx: 0,
      cy: -0.054,
      cz: 0.053,
      widthSegments: 18,
      heightSegments: 10,
    }),
    materialIndex: 2,
  });

  // Foramen magno centrado inferiormente
  mesh.addGeometry({
    ...createTorus({
      majorRadius: 0.017,
      minorRadius: 0.0045,
      cx: 0,
      cy: -0.034,
      cz: -0.024,
      axis: 'y',
    }),
    materialIndex: 1,
  });

  return exportGLB({
    name: 'Homo_neanderthalensis_MVP',
    materials,
    meshAccumulator: mesh,
  });
}

// ---------------------------------------------------------------------------
// 3. Herramienta lítica (Bifaz achelense tallado con facetas de lascado)
// ---------------------------------------------------------------------------
function buildLithicTool() {
  const mesh = new MeshAccumulator();
  const materials = [
    {
      name: 'FlakedFlintStone',
      pbrMetallicRoughness: { baseColorFactor: [0.43, 0.46, 0.49, 1], metallicFactor: 0.06, roughnessFactor: 0.76 },
    },
    {
      name: 'NaturalStoneCortex',
      pbrMetallicRoughness: { baseColorFactor: [0.59, 0.53, 0.45, 1], metallicFactor: 0.02, roughnessFactor: 0.92 },
    },
  ];

  // Cuerpo principal del bifaz: forma almendrada simétrica con caras facetadas (lascado)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.052,
      ry: 0.086,
      rz: 0.024,
      cx: 0,
      cy: 0.004,
      cz: 0,
      widthSegments: 14,
      heightSegments: 12,
      flat: true,
      deform: (x, y, z, ux, uy, uz) => {
        // Estrechar hacia la punta superior (uy > 0) y ensanchar suavemente hacia la base
        const taper = uy > 0 ? 1 - 0.72 * Math.pow(uy, 1.35) : 1 - 0.16 * Math.abs(uy);
        let nx = x * taper;
        // Perfil lenticular afilado en los bordes laterales
        const edgeSharpness = Math.pow(Math.max(0.08, 1 - Math.abs(ux)), 0.7);
        let nz = z * edgeSharpness * (uy > 0 ? 1 - 0.45 * uy : 1);
        // Facetas geométricas simulando negativos de lascado intencional
        const flakeScar = 0.0028 * Math.sin(uy * 11 + ux * 7) * Math.cos(uz * 5);
        nx += flakeScar * Math.sign(ux || 1);
        nz += flakeScar * 0.8;
        return [nx, y, nz];
      },
    }),
    materialIndex: 0,
  });

  // Talón / base con corteza natural para sujeción manual
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.04,
      ry: 0.024,
      rz: 0.021,
      cx: 0,
      cy: -0.064,
      cz: 0,
      widthSegments: 12,
      heightSegments: 8,
      flat: true,
    }),
    materialIndex: 1,
  });

  return exportGLB({
    name: 'Herramienta_Litica_Bifaz_MVP',
    materials,
    meshAccumulator: mesh,
  });
}

// ---------------------------------------------------------------------------
// 4. Homo habilis (bóveda intermedia ~650 cm³, rostro menos proyectado)
// ---------------------------------------------------------------------------
function buildHomoHabilis() {
  const mesh = new MeshAccumulator();
  const materials = [
    {
      name: 'HabilisFossilBone',
      pbrMetallicRoughness: { baseColorFactor: [0.78, 0.67, 0.52, 1], metallicFactor: 0.02, roughnessFactor: 0.85 },
    },
    {
      name: 'FossilRecess',
      pbrMetallicRoughness: { baseColorFactor: [0.27, 0.22, 0.17, 1], metallicFactor: 0.0, roughnessFactor: 0.95 },
    },
    {
      name: 'EnamelTeeth',
      pbrMetallicRoughness: { baseColorFactor: [0.87, 0.82, 0.72, 1], metallicFactor: 0.04, roughnessFactor: 0.55 },
    },
  ];

  // Neurocráneo más redondeado que Australopithecus (~650 cm³)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.064,
      ry: 0.06,
      rz: 0.078,
      cx: 0,
      cy: 0.036,
      cz: -0.015,
      widthSegments: 28,
      heightSegments: 20,
      deform: (x, y, z, ux, uy, uz) => {
        const organic = 0.0011 * Math.sin(ux * 10) * Math.cos(uz * 9);
        return [x + organic, y * (uy > 0.3 ? 1.03 : 1), z];
      },
    }),
    materialIndex: 0,
  });

  // Reborde supraorbital moderado
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.046,
      ry: 0.01,
      rz: 0.014,
      cx: 0,
      cy: 0.035,
      cz: 0.052,
      widthSegments: 18,
      heightSegments: 10,
    }),
    materialIndex: 0,
  });

  // Órbitas y pómulos
  for (const side of [-1, 1]) {
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.017,
        ry: 0.016,
        rz: 0.012,
        cx: side * 0.026,
        cy: 0.014,
        cz: 0.051,
        widthSegments: 14,
        heightSegments: 10,
      }),
      materialIndex: 1,
    });
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.019,
        ry: 0.022,
        rz: 0.028,
        cx: side * 0.043,
        cy: -0.002,
        cz: 0.03,
        widthSegments: 14,
        heightSegments: 10,
      }),
      materialIndex: 0,
    });
  }

  // Maxilar moderado (menor prognatismo)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.038,
      ry: 0.028,
      rz: 0.035,
      cx: 0,
      cy: -0.02,
      cz: 0.042,
      widthSegments: 20,
      heightSegments: 12,
    }),
    materialIndex: 0,
  });

  // Abertura nasal + arcada dental + foramen magno
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.012,
      ry: 0.016,
      rz: 0.01,
      cx: 0,
      cy: -0.003,
      cz: 0.062,
      widthSegments: 14,
      heightSegments: 10,
    }),
    materialIndex: 1,
  });
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.032,
      ry: 0.01,
      rz: 0.025,
      cx: 0,
      cy: -0.046,
      cz: 0.049,
      widthSegments: 16,
      heightSegments: 10,
    }),
    materialIndex: 2,
  });
  mesh.addGeometry({
    ...createTorus({
      majorRadius: 0.015,
      minorRadius: 0.004,
      cx: 0,
      cy: -0.032,
      cz: -0.02,
      axis: 'y',
    }),
    materialIndex: 1,
  });

  return exportGLB({
    name: 'Homo_habilis_MVP',
    materials,
    meshAccumulator: mesh,
  });
}

// ---------------------------------------------------------------------------
// 5. Homo sapiens (bóveda globular alta, frente vertical y rostro reducido)
// ---------------------------------------------------------------------------
function buildHomoSapiens() {
  const mesh = new MeshAccumulator();
  const materials = [
    {
      name: 'SapiensFossilReferenceBone',
      pbrMetallicRoughness: { baseColorFactor: [0.83, 0.77, 0.67, 1], metallicFactor: 0.02, roughnessFactor: 0.8 },
    },
    {
      name: 'FossilRecess',
      pbrMetallicRoughness: { baseColorFactor: [0.24, 0.2, 0.17, 1], metallicFactor: 0.0, roughnessFactor: 0.95 },
    },
    {
      name: 'EnamelTeeth',
      pbrMetallicRoughness: { baseColorFactor: [0.9, 0.87, 0.79, 1], metallicFactor: 0.04, roughnessFactor: 0.5 },
    },
  ];

  // Bóveda globular alta y frente vertical
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.072,
      ry: 0.075,
      rz: 0.088,
      cx: 0,
      cy: 0.044,
      cz: -0.014,
      widthSegments: 30,
      heightSegments: 22,
      deform: (x, y, z, ux, uy, uz) => {
        let ny = y;
        let nz = z;
        // Frente vertical elevada
        if (uz > 0.35 && uy > 0.15) {
          nz += 0.006 * uy;
          ny += 0.006 * uz;
        }
        const subtle = 0.0009 * Math.sin(ux * 9) * Math.cos(uz * 8);
        return [x + subtle, ny, nz];
      },
    }),
    materialIndex: 0,
  });

  // Órbitas y pómulos suaves
  for (const side of [-1, 1]) {
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.018,
        ry: 0.017,
        rz: 0.012,
        cx: side * 0.028,
        cy: 0.016,
        cz: 0.056,
        widthSegments: 16,
        heightSegments: 12,
      }),
      materialIndex: 1,
    });
    mesh.addGeometry({
      ...createDeformedSphere({
        rx: 0.02,
        ry: 0.022,
        rz: 0.026,
        cx: side * 0.044,
        cy: -0.001,
        cz: 0.036,
        widthSegments: 14,
        heightSegments: 10,
      }),
      materialIndex: 0,
    });
  }

  // Rostro retraído bajo la frente + abertura nasal estrecha
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.038,
      ry: 0.029,
      rz: 0.032,
      cx: 0,
      cy: -0.021,
      cz: 0.042,
      widthSegments: 20,
      heightSegments: 14,
    }),
    materialIndex: 0,
  });
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.011,
      ry: 0.016,
      rz: 0.01,
      cx: 0,
      cy: -0.002,
      cz: 0.064,
      widthSegments: 14,
      heightSegments: 10,
    }),
    materialIndex: 1,
  });

  // Mandíbula inferior con mentón definido (rasgo característico de H. sapiens)
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.034,
      ry: 0.015,
      rz: 0.028,
      cx: 0,
      cy: -0.052,
      cz: 0.046,
      widthSegments: 18,
      heightSegments: 12,
      deform: (x, y, z, _ux, uy, uz) => [x, y, z + (uz > 0.4 && uy < 0 ? 0.008 : 0)],
    }),
    materialIndex: 0,
  });
  mesh.addGeometry({
    ...createDeformedSphere({
      rx: 0.03,
      ry: 0.009,
      rz: 0.022,
      cx: 0,
      cy: -0.043,
      cz: 0.05,
      widthSegments: 16,
      heightSegments: 10,
    }),
    materialIndex: 2,
  });

  // Foramen magno centrado en la base
  mesh.addGeometry({
    ...createTorus({
      majorRadius: 0.016,
      minorRadius: 0.004,
      cx: 0,
      cy: -0.034,
      cz: -0.02,
      axis: 'y',
    }),
    materialIndex: 1,
  });

  return exportGLB({
    name: 'Homo_sapiens_MVP',
    materials,
    meshAccumulator: mesh,
  });
}

// ---------------------------------------------------------------------------
// Pósters SVG livianos (cargan al instante antes del WebGL)
// ---------------------------------------------------------------------------
function makePosterSVG({ title, subtitle, badge, accent, shapeMarkup }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img" aria-label="${title}">
  <rect width="640" height="420" fill="#f4f6f8"/>
  <rect x="20" y="20" width="600" height="380" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="44" y="42" width="230" height="32" rx="16" fill="${accent}"/>
  <text x="159" y="63" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#ffffff">${badge}</text>
  <g transform="translate(320, 200)">${shapeMarkup}</g>
  <text x="320" y="340" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#0f172a">${title}</text>
  <text x="320" y="368" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" fill="#334155">${subtitle} · Cargando modelo 3D…</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 9 Pictogramas educativos SVG de alto contraste (CC0 1.0)
// ---------------------------------------------------------------------------
const pictograms = {
  'fosil.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M24 94 C26 52 54 28 84 30 C102 32 108 50 100 68 C94 82 78 86 68 78 C60 72 62 58 72 56 C80 54 84 62 78 68" fill="none" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
    <path d="M22 98 H106" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    <circle cx="42" cy="84" r="4" fill="#92400e"/><circle cx="58" cy="48" r="4" fill="#92400e"/>
  </svg>`,
  'reconstruccion.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M64 26 C40 26 28 46 28 66 C28 84 40 98 64 98 Z" fill="#fef3c7" stroke="#92400e" stroke-width="5"/>
    <path d="M64 26 C88 26 100 46 100 66 C100 84 88 98 64 98 Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width="5" stroke-dasharray="7 5"/>
    <line x1="64" y1="20" x2="64" y2="106" stroke="#1e293b" stroke-width="4"/>
  </svg>`,
  'capacidad-craneal.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M34 78 C28 52 44 28 68 28 C92 28 102 48 96 72 C92 86 84 96 72 98 H46 L42 84 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="5"/>
    <path d="M48 56 H84 M66 38 V74" stroke="#0f766e" stroke-width="5" stroke-linecap="round"/>
    <path d="M52 50 L46 56 L52 62 M80 50 L86 56 L80 62" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'arco-supraorbital.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <circle cx="44" cy="70" r="14" fill="#cbd5e1" stroke="#0f172a" stroke-width="4"/>
    <circle cx="84" cy="70" r="14" fill="#cbd5e1" stroke="#0f172a" stroke-width="4"/>
    <path d="M24 52 Q44 38 64 48 Q84 38 104 52" fill="none" stroke="#b45309" stroke-width="9" stroke-linecap="round"/>
    <path d="M64 22 V36 M57 29 L64 36 L71 29" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'prognatismo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M36 96 V52 C36 32 54 24 72 28 C84 30 88 44 88 56 L102 74 L94 94 H54 Z" fill="#fef3c7" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/>
    <line x1="88" y1="24" x2="88" y2="102" stroke="#1d4ed8" stroke-width="4" stroke-dasharray="6 4"/>
    <path d="M88 74 H108 M102 68 L108 74 L102 80" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'bipedismo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <circle cx="64" cy="28" r="11" fill="#0f766e"/>
    <path d="M64 40 V74 M64 48 L46 64 M64 48 L82 60 M64 74 L48 104 M64 74 L80 104" fill="none" stroke="#0f172a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="28" y1="108" x2="100" y2="108" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
  'herramienta-litica.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M64 20 L92 64 C96 86 84 104 64 104 C44 104 32 86 36 64 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/>
    <path d="M64 24 L54 62 L74 74 L60 100 M44 68 L64 56 L84 68" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round"/>
  </svg>`,
  'hominino.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M64 102 V62 M64 62 L36 38 M64 62 L92 38 M64 78 L42 66" fill="none" stroke="#0f766e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="36" cy="34" r="9" fill="#f59e0b" stroke="#0f172a" stroke-width="3"/>
    <circle cx="92" cy="34" r="9" fill="#0f766e" stroke="#0f172a" stroke-width="3"/>
    <circle cx="42" cy="64" r="8" fill="#3b82f6" stroke="#0f172a" stroke-width="3"/>
  </svg>`,
  'evidencia-cientifica.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <circle cx="56" cy="56" r="24" fill="#e0f2fe" stroke="#0369a1" stroke-width="6"/>
    <line x1="74" y1="74" x2="100" y2="100" stroke="#0f172a" stroke-width="8" stroke-linecap="round"/>
    <path d="M46 56 L53 63 L67 48" fill="none" stroke="#047857" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'hola.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#ecfdf5" stroke="#047857" stroke-width="4"/>
    <path d="M46 88 V44 C46 39 53 39 53 44 V62 M53 60 V34 C53 29 61 29 61 34 V60 M61 58 V32 C61 27 69 27 69 32 V60 M69 60 V40 C69 35 77 35 77 40 V74 C77 88 68 98 56 98 C44 98 36 89 36 76 V64 C36 59 44 59 44 64" fill="#fde68a" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M88 34 Q98 44 92 56 M96 28 Q108 42 100 60" fill="none" stroke="#047857" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
  'pregunta.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="4"/>
    <path d="M46 46 C46 32 58 26 68 28 C80 30 86 42 78 52 C72 60 64 62 64 74" fill="none" stroke="#1d4ed8" stroke-width="10" stroke-linecap="round"/>
    <circle cx="64" cy="94" r="7" fill="#1d4ed8"/>
  </svg>`,
  'entendi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#ecfdf5" stroke="#047857" stroke-width="4"/>
    <circle cx="64" cy="64" r="38" fill="#d1fae5" stroke="#047857" stroke-width="6"/>
    <path d="M44 65 L58 79 L86 49" fill="none" stroke="#065f46" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'otra-vez.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#fffbeb" stroke="#b45309" stroke-width="4"/>
    <path d="M92 64 A28 28 0 1 1 82 42" fill="none" stroke="#b45309" stroke-width="9" stroke-linecap="round"/>
    <path d="M84 26 L88 46 L68 46" fill="none" stroke="#b45309" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'ayuda.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#fef2f2" stroke="#be123c" stroke-width="4"/>
    <path d="M32 82 H96 L88 96 H40 Z" fill="#fecdd3" stroke="#881337" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M64 30 V74 M48 48 L64 30 L80 48" fill="none" stroke="#be123c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  'tiempo-evolutivo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <line x1="22" y1="74" x2="106" y2="74" stroke="#0f5c57" stroke-width="7" stroke-linecap="round"/>
    <circle cx="32" cy="74" r="9" fill="#f59e0b" stroke="#0f172a" stroke-width="3.5"/>
    <circle cx="64" cy="74" r="9" fill="#0f766e" stroke="#0f172a" stroke-width="3.5"/>
    <circle cx="96" cy="74" r="9" fill="#1d4ed8" stroke="#0f172a" stroke-width="3.5"/>
    <circle cx="64" cy="38" r="16" fill="#e6f4f1" stroke="#0f5c57" stroke-width="4"/>
    <path d="M64 28 V38 L72 42" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
  'antepasado-comun.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="16" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <circle cx="64" cy="96" r="12" fill="#0f5c57" stroke="#0f172a" stroke-width="4"/>
    <path d="M64 84 V60 L34 36 M64 60 L94 36" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="24" y="24" width="20" height="20" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="4"/>
    <polygon points="94,22 106,44 82,44" fill="#dbeafe" stroke="#1d4ed8" stroke-width="4"/>
  </svg>`,
};

// Write GLB models
const outputs = [
  ['australopithecus-afarensis.glb', buildAustralopithecus()],
  ['homo-habilis.glb', buildHomoHabilis()],
  ['herramienta-litica.glb', buildLithicTool()],
  ['homo-neanderthalensis.glb', buildNeanderthal()],
  ['homo-sapiens.glb', buildHomoSapiens()],
];

for (const [filename, buffer] of outputs) {
  const outPath = resolve(modelsDir, filename);
  writeFileSync(outPath, buffer);
  console.log(`Generado GLB: public/models/${filename} (${(buffer.byteLength / 1024).toFixed(1)} KB)`);
}

// Write lightweight SVG posters
writeFileSync(
  resolve(postersDir, 'australopithecus-afarensis.svg'),
  makePosterSVG({
    title: 'Australopithecus afarensis',
    subtitle: 'Cráneo fósil (~3,9 – 2,9 Ma)',
    badge: 'EVIDENCIA FÓSIL',
    accent: '#92400e',
    shapeMarkup:
      '<ellipse cx="0" cy="-16" rx="58" ry="50" fill="#d6c09e" stroke="#5c462e" stroke-width="3"/><ellipse cx="12" cy="30" rx="34" ry="26" fill="#c7ad87" stroke="#5c462e" stroke-width="3"/><circle cx="-18" cy="-8" r="13" fill="#473524"/><circle cx="20" cy="-8" r="13" fill="#473524"/>',
  }),
);
writeFileSync(
  resolve(postersDir, 'homo-neanderthalensis.svg'),
  makePosterSVG({
    title: 'Homo neanderthalensis',
    subtitle: 'Cráneo fósil (~400 – 40 ka)',
    badge: 'EVIDENCIA FÓSIL',
    accent: '#92400e',
    shapeMarkup:
      '<ellipse cx="-4" cy="-18" rx="74" ry="56" fill="#cbb595" stroke="#4f3e2c" stroke-width="3"/><path d="M-42 -18 Q0 -34 42 -18" fill="none" stroke="#856b4c" stroke-width="10" stroke-linecap="round"/><circle cx="-22" cy="-2" r="15" fill="#3d3023"/><circle cx="22" cy="-2" r="15" fill="#3d3023"/><ellipse cx="0" cy="30" rx="34" ry="24" fill="#c0a988" stroke="#4f3e2c" stroke-width="3"/>',
  }),
);
writeFileSync(
  resolve(postersDir, 'herramienta-litica.svg'),
  makePosterSVG({
    title: 'Bifaz lítico achelense',
    subtitle: 'Artefacto arqueológico (~1,7 – 0,3 Ma)',
    badge: 'ARTEFACTO ARQUEOLÓGICO',
    accent: '#0f766e',
    shapeMarkup:
      '<path d="M0 -76 L46 6 C52 46 32 72 0 72 C-32 72 -52 46 -46 6 Z" fill="#7c8794" stroke="#1e293b" stroke-width="3"/><path d="M0 -72 L-14 6 L16 28 L-4 68 M-34 18 L0 -6 L34 18" fill="none" stroke="#334155" stroke-width="2.5"/>',
  }),
);
writeFileSync(
  resolve(postersDir, 'homo-habilis.svg'),
  makePosterSVG({
    title: 'Homo habilis',
    subtitle: 'Cráneo fósil (~2,4 – 1,4 Ma)',
    badge: 'EVIDENCIA FÓSIL',
    accent: '#92400e',
    shapeMarkup:
      '<ellipse cx="0" cy="-16" rx="64" ry="54" fill="#d9c09d" stroke="#5c462e" stroke-width="3"/><ellipse cx="6" cy="28" rx="33" ry="24" fill="#cbb18c" stroke="#5c462e" stroke-width="3"/><circle cx="-19" cy="-6" r="13" fill="#473524"/><circle cx="19" cy="-6" r="13" fill="#473524"/>',
  }),
);
writeFileSync(
  resolve(postersDir, 'homo-sapiens.svg'),
  makePosterSVG({
    title: 'Homo sapiens',
    subtitle: 'Referencia fósil (~300 ka – presente)',
    badge: 'EVIDENCIA FÓSIL',
    accent: '#92400e',
    shapeMarkup:
      '<ellipse cx="0" cy="-22" rx="68" ry="62" fill="#e2d3ba" stroke="#574736" stroke-width="3"/><ellipse cx="0" cy="30" rx="31" ry="26" fill="#d6c5a9" stroke="#574736" stroke-width="3"/><circle cx="-20" cy="-4" r="13" fill="#3f3328"/><circle cx="20" cy="-4" r="13" fill="#3f3328"/>',
  }),
);
console.log('Generados 5 pósters SVG en public/posters/');

// Write pictograms
for (const [name, svg] of Object.entries(pictograms)) {
  writeFileSync(resolve(pictogramsDir, name), svg);
}
console.log(`Generados ${Object.keys(pictograms).length} pictogramas SVG en public/pictograms/`);
