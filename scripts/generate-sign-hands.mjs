/**
 * Generador reproducible de modelos 3D articulados y animados de señas manuales (glTF 2.0 .glb).
 * Produce:
 *  - public/models/signs/alfabeto-mano-3d.glb (1 mano articulada con 27 animaciones: letter_A..Z + letter_Ñ)
 *  - 12 modelos animados de señas LSEC (1 mano y 2 manos) en public/models/signs/*.glb
 *  - Pósters ligeros SVG en public/posters/signs/*.svg
 *
 * Licencia: CC0 1.0 (Dominio Público — Grupo 2 ESPE Latacunga).
 * Regla ética (Lab 4): modelos didácticos de apoyo visual en revisión con docentes sordos UEEC;
 * complementan (nunca sustituyen) a los videos reales en LSEC ni a la mediación humana.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const signsModelsDir = resolve(root, 'public', 'models', 'signs');
const signsPostersDir = resolve(root, 'public', 'posters', 'signs');

mkdirSync(signsModelsDir, { recursive: true });
mkdirSync(signsPostersDir, { recursive: true });

// ---------------------------------------------------------------------------
// Math helpers (vectors, smooth normals, unit quaternions)
// ---------------------------------------------------------------------------
function normalize3(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

const DEG = Math.PI / 180;

function quatFromEulerXYZ(rxDeg = 0, ryDeg = 0, rzDeg = 0) {
  const hx = (rxDeg * DEG) / 2;
  const hy = (ryDeg * DEG) / 2;
  const hz = (rzDeg * DEG) / 2;
  const cx = Math.cos(hx), sx = Math.sin(hx);
  const cy = Math.cos(hy), sy = Math.sin(hy);
  const cz = Math.cos(hz), sz = Math.sin(hz);

  // Intrinsic XYZ = qx * qy * qz
  return quatMul(
    quatMul([sx, 0, 0, cx], [0, sy, 0, cy]),
    [0, 0, sz, cz],
  );
}

function quatMul(a, b) {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  const q = [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
  const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
}

function alignQuatHemisphere(prev, curr) {
  const dot = prev[0] * curr[0] + prev[1] * curr[1] + prev[2] * curr[2] + prev[3] * curr[3];
  return dot < 0 ? [-curr[0], -curr[1], -curr[2], -curr[3]] : curr;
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

// ---------------------------------------------------------------------------
// Procedural organic geometry builders (capsules, spheres, cylinders, cones)
// ---------------------------------------------------------------------------
function createEllipsoid({
  rx,
  ry,
  rz,
  cx = 0,
  cy = 0,
  cz = 0,
  wSeg = 16,
  hSeg = 12,
  deform = null,
}) {
  const positions = [];
  const indices = [];

  for (let y = 0; y <= hSeg; y++) {
    const theta = (y / hSeg) * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    for (let x = 0; x <= wSeg; x++) {
      const phi = (x / wSeg) * Math.PI * 2;
      const ux = sinT * Math.sin(phi);
      const uy = cosT;
      const uz = sinT * Math.cos(phi);
      let px = ux * rx;
      let py = uy * ry;
      let pz = uz * rz;
      if (deform) {
        [px, py, pz] = deform(px, py, pz, ux, uy, uz);
      }
      positions.push(px + cx, py + cy, pz + cz);
    }
  }

  const row = wSeg + 1;
  for (let y = 0; y < hSeg; y++) {
    for (let x = 0; x < wSeg; x++) {
      const a = y * row + x;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      if (y !== 0) indices.push(a, c, b);
      if (y !== hSeg - 1) indices.push(b, c, d);
    }
  }

  return {
    positions: Float32Array.from(positions),
    normals: computeSmoothNormals(positions, indices),
    indices: Uint32Array.from(indices),
  };
}

/**
 * Cápsula orgánica a lo largo de +Y desde y = 0 hasta y = length (con radios superior e inferior).
 */
function createPhalanxCapsule({
  length,
  rBottom,
  rTop,
  wSeg = 14,
  hSeg = 10,
}) {
  const positions = [];
  const indices = [];

  for (let i = 0; i <= hSeg; i++) {
    const v = i / hSeg; // 0..1
    let y;
    let r;
    if (v <= 0.2) {
      const t = v / 0.2;
      const a = (1 - t) * (Math.PI / 2);
      y = -Math.sin(a) * rBottom * 0.7;
      r = Math.cos(a) * rBottom;
    } else if (v >= 0.8) {
      const t = (v - 0.8) / 0.2;
      const a = t * (Math.PI / 2);
      y = length + Math.sin(a) * rTop * 0.75;
      r = Math.cos(a) * rTop;
    } else {
      const t = (v - 0.2) / 0.6;
      y = t * length;
      r = rBottom + (rTop - rBottom) * t;
    }

    for (let j = 0; j <= wSeg; j++) {
      const phi = (j / wSeg) * Math.PI * 2;
      const px = Math.sin(phi) * r;
      const pz = Math.cos(phi) * r * 0.9; // ligeramente más anatómico en Z
      positions.push(px, y, pz);
    }
  }

  const row = wSeg + 1;
  for (let i = 0; i < hSeg; i++) {
    for (let j = 0; j < wSeg; j++) {
      const a = i * row + j;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  return {
    positions: Float32Array.from(positions),
    normals: computeSmoothNormals(positions, indices),
    indices: Uint32Array.from(indices),
  };
}

function createTorusArc({
  majorR,
  minorR,
  arcStart = 0,
  arcEnd = Math.PI,
  cx = 0,
  cy = 0,
  cz = 0,
  radSeg = 10,
  tubSeg = 20,
}) {
  const positions = [];
  const indices = [];

  for (let j = 0; j <= radSeg; j++) {
    const v = (j / radSeg) * Math.PI * 2;
    const cosV = Math.cos(v);
    const sinV = Math.sin(v);
    for (let i = 0; i <= tubSeg; i++) {
      const u = arcStart + (i / tubSeg) * (arcEnd - arcStart);
      const ring = majorR + minorR * cosV;
      const x = Math.cos(u) * ring + cx;
      const y = Math.sin(u) * ring + cy;
      const z = minorR * sinV + cz;
      positions.push(x, y, z);
    }
  }

  const stride = tubSeg + 1;
  for (let j = 0; j < radSeg; j++) {
    for (let i = 0; i < tubSeg; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  return {
    positions: Float32Array.from(positions),
    normals: computeSmoothNormals(positions, indices),
    indices: Uint32Array.from(indices),
  };
}

// ---------------------------------------------------------------------------
// Full glTF 2.0 Scene-Graph + Keyframe Animation Binary (.glb) Exporter
// ---------------------------------------------------------------------------
class GLTFSceneBuilder {
  constructor(name) {
    this.name = name;
    this.materials = [];
    this.meshes = [];
    this.nodes = [];
    this.rootNodes = [];
    this.animations = [];
  }

  addMaterial(mat) {
    const idx = this.materials.length;
    this.materials.push(mat);
    return idx;
  }

  addMesh(name, primitives) {
    const idx = this.meshes.length;
    this.meshes.push({ name, primitives });
    return idx;
  }

  addNode({ name, mesh, translation, rotation, scale, parent = null }) {
    const idx = this.nodes.length;
    const node = { name };
    if (mesh !== undefined) node.mesh = mesh;
    if (translation) node.translation = translation;
    if (rotation) node.rotation = rotation;
    if (scale) node.scale = scale;
    this.nodes.push(node);

    if (parent === null) {
      this.rootNodes.push(idx);
    } else {
      if (!this.nodes[parent].children) this.nodes[parent].children = [];
      this.nodes[parent].children.push(idx);
    }
    return idx;
  }

  addAnimation(name, tracks) {
    this.animations.push({ name, tracks });
  }

  exportGLB() {
    const chunks = [];
    let byteOffset = 0;
    const bufferViews = [];
    const accessors = [];

    function appendBuffer(typedArray, target = undefined) {
      const pad = (4 - (byteOffset % 4)) % 4;
      if (pad > 0) {
        chunks.push(Buffer.alloc(pad));
        byteOffset += pad;
      }
      const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
      const viewIndex = bufferViews.length;
      const bv = {
        buffer: 0,
        byteOffset,
        byteLength: raw.byteLength,
      };
      if (target !== undefined) bv.target = target;
      bufferViews.push(bv);
      chunks.push(raw);
      byteOffset += raw.byteLength;
      return viewIndex;
    }

    const gltfMeshes = this.meshes.map((m) => ({
      name: m.name,
      primitives: m.primitives.map((prim) => {
        const posView = appendBuffer(prim.positions, 34962);
        const normView = appendBuffer(prim.normals, 34962);
        const idxView = appendBuffer(prim.indices, 34963);

        const min = [Infinity, Infinity, Infinity];
        const max = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < prim.positions.length; i += 3) {
          for (let k = 0; k < 3; k++) {
            const v = prim.positions[i + k];
            if (v < min[k]) min[k] = v;
            if (v > max[k]) max[k] = v;
          }
        }

        const posAcc = accessors.length;
        accessors.push({
          bufferView: posView,
          componentType: 5126,
          count: prim.positions.length / 3,
          type: 'VEC3',
          min,
          max,
        });

        const normAcc = accessors.length;
        accessors.push({
          bufferView: normView,
          componentType: 5126,
          count: prim.normals.length / 3,
          type: 'VEC3',
        });

        const idxAcc = accessors.length;
        accessors.push({
          bufferView: idxView,
          componentType: 5125,
          count: prim.indices.length,
          type: 'SCALAR',
        });

        return {
          attributes: { POSITION: posAcc, NORMAL: normAcc },
          indices: idxAcc,
          material: prim.materialIndex,
        };
      }),
    }));

    const gltfAnimations = this.animations.map((anim) => {
      const samplers = [];
      const channels = [];

      for (const track of anim.tracks) {
        const timesArr = Float32Array.from(track.times);
        const timeView = appendBuffer(timesArr); // NO target on animation bufferViews (glTF 2.0 spec)
        const timeAcc = accessors.length;
        accessors.push({
          bufferView: timeView,
          componentType: 5126,
          count: timesArr.length,
          type: 'SCALAR',
          min: [Math.min(...track.times)],
          max: [Math.max(...track.times)],
        });

        const isQuat = track.path === 'rotation';
        let flatValues;
        if (isQuat) {
          const aligned = [];
          for (let i = 0; i < track.values.length; i++) {
            const q = i === 0 ? track.values[i] : alignQuatHemisphere(aligned[i - 1], track.values[i]);
            aligned.push(q);
          }
          flatValues = Float32Array.from(aligned.flat());
        } else {
          flatValues = Float32Array.from(track.values.flat());
        }

        const valView = appendBuffer(flatValues);
        const valAcc = accessors.length;
        accessors.push({
          bufferView: valView,
          componentType: 5126,
          count: track.values.length,
          type: isQuat ? 'VEC4' : 'VEC3',
        });

        const samplerIndex = samplers.length;
        samplers.push({
          input: timeAcc,
          interpolation: 'LINEAR',
          output: valAcc,
        });
        channels.push({
          sampler: samplerIndex,
          target: {
            node: track.node,
            path: track.path,
          },
        });
      }

      return { name: anim.name, samplers, channels };
    });

    const binPad = (4 - (byteOffset % 4)) % 4;
    if (binPad > 0) {
      chunks.push(Buffer.alloc(binPad));
      byteOffset += binPad;
    }
    const binBuffer = Buffer.concat(chunks);

    const gltf = {
      asset: {
        version: '2.0',
        generator: 'ESPE-UEEC Articulated 3D Sign Hand Builder (CC0 1.0)',
        copyright: 'CC0 1.0 Public Domain - Apoyo didactico visual LSEC UEEC',
      },
      scene: 0,
      scenes: [{ name: this.name, nodes: this.rootNodes }],
      nodes: this.nodes,
      meshes: gltfMeshes,
      materials: this.materials,
      buffers: [{ byteLength: binBuffer.byteLength }],
      bufferViews,
      accessors,
    };
    if (gltfAnimations.length > 0) {
      gltf.animations = gltfAnimations;
    }

    const jsonRaw = Buffer.from(JSON.stringify(gltf), 'utf8');
    const jsonPad = (4 - (jsonRaw.byteLength % 4)) % 4;
    const jsonChunk = Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]);

    const totalLen = 12 + 8 + jsonChunk.byteLength + 8 + binBuffer.byteLength;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546c67, 0);
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);

    const jsonHeader = Buffer.alloc(8);
    jsonHeader.writeUInt32LE(jsonChunk.byteLength, 0);
    jsonHeader.writeUInt32LE(0x4e4f534a, 4);

    const binHeader = Buffer.alloc(8);
    binHeader.writeUInt32LE(binBuffer.byteLength, 0);
    binHeader.writeUInt32LE(0x004e4942, 4);

    return Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binBuffer]);
  }
}

// ---------------------------------------------------------------------------
// Articulated 3D Hand Rig Factory (Right or Left Hand, shared meshes)
// ---------------------------------------------------------------------------
function createSharedHandAssets(scene) {
  const skinDominant = scene.addMaterial({
    name: 'HandSkinDominant',
    pbrMetallicRoughness: { baseColorFactor: [0.87, 0.69, 0.55, 1], metallicFactor: 0.0, roughnessFactor: 0.7 },
  });
  const skinSupport = scene.addMaterial({
    name: 'HandSkinSupport',
    pbrMetallicRoughness: { baseColorFactor: [0.78, 0.59, 0.46, 1], metallicFactor: 0.0, roughnessFactor: 0.72 },
  });
  const nailMat = scene.addMaterial({
    name: 'NailIvory',
    pbrMetallicRoughness: { baseColorFactor: [0.96, 0.91, 0.86, 1], metallicFactor: 0.02, roughnessFactor: 0.4 },
  });
  const cuffTeal = scene.addMaterial({
    name: 'CuffDominantTeal',
    pbrMetallicRoughness: { baseColorFactor: [0.06, 0.36, 0.34, 1], metallicFactor: 0.05, roughnessFactor: 0.65 },
  });
  const cuffBlue = scene.addMaterial({
    name: 'CuffSupportBlue',
    pbrMetallicRoughness: { baseColorFactor: [0.11, 0.31, 0.68, 1], metallicFactor: 0.05, roughnessFactor: 0.65 },
  });
  const accentMotion = scene.addMaterial({
    name: 'MotionCueTeal',
    pbrMetallicRoughness: { baseColorFactor: [0.06, 0.48, 0.45, 1], metallicFactor: 0.1, roughnessFactor: 0.45 },
  });
  const stoneMat = scene.addMaterial({
    name: 'LithicStone',
    pbrMetallicRoughness: { baseColorFactor: [0.46, 0.49, 0.52, 1], metallicFactor: 0.05, roughnessFactor: 0.8 },
  });

  function buildHandMeshes(skinMat, cuffMat, prefix) {
    // Palma anatómica ligeramente acopada + almohadilla tenar + puño en muñeca
    const palmGeom = createEllipsoid({
      rx: 0.044,
      ry: 0.048,
      rz: 0.015,
      cx: 0,
      cy: 0.045,
      cz: 0,
      wSeg: 18,
      hSeg: 14,
      deform: (x, y, z, ux, uy, uz) => {
        const widthTaper = uy > 0 ? 1 + 0.08 * uy : 1 - 0.18 * Math.abs(uy);
        const cup = uz > 0 ? -0.002 * (1 - Math.abs(ux)) : 0;
        return [x * widthTaper, y, z + cup];
      },
    });
    const thenarPad = createEllipsoid({
      rx: 0.02,
      ry: 0.026,
      rz: 0.014,
      cx: -0.024,
      cy: 0.025,
      cz: 0.007,
      wSeg: 12,
      hSeg: 10,
    });
    const wristGeom = createPhalanxCapsule({
      length: 0.052,
      rBottom: 0.028,
      rTop: 0.03,
      wSeg: 14,
      hSeg: 8,
    });
    // Desplazar muñeca hacia abajo (-0.055..0)
    for (let i = 1; i < wristGeom.positions.length; i += 3) {
      wristGeom.positions[i] -= 0.052;
    }

    const palmMesh = scene.addMesh(`${prefix}_Palm`, [
      { ...palmGeom, materialIndex: skinMat },
      { ...thenarPad, materialIndex: skinMat },
      { ...wristGeom, materialIndex: cuffMat },
    ]);

    function makeFingerMeshes(name, len1, len2, len3, rBase) {
      const m1 = scene.addMesh(`${prefix}_${name}_1`, [
        { ...createPhalanxCapsule({ length: len1, rBottom: rBase, rTop: rBase * 0.88 }), materialIndex: skinMat },
      ]);
      const m2 = scene.addMesh(`${prefix}_${name}_2`, [
        { ...createPhalanxCapsule({ length: len2, rBottom: rBase * 0.86, rTop: rBase * 0.78 }), materialIndex: skinMat },
      ]);
      const tipNail = createEllipsoid({
        rx: rBase * 0.52,
        ry: len3 * 0.36,
        rz: rBase * 0.25,
        cx: 0,
        cy: len3 * 0.65,
        cz: -rBase * 0.66, // uña en el dorso (-Z) para distinguir siempre palma vs dorso
        wSeg: 10,
        hSeg: 8,
      });
      const m3 = scene.addMesh(`${prefix}_${name}_3`, [
        { ...createPhalanxCapsule({ length: len3, rBottom: rBase * 0.76, rTop: rBase * 0.66 }), materialIndex: skinMat },
        { ...tipNail, materialIndex: nailMat },
      ]);
      return { m1, m2, m3, len1, len2, len3 };
    }

    return {
      palmMesh,
      thumb: makeFingerMeshes('Thumb', 0.028, 0.024, 0.02, 0.0115),
      index: makeFingerMeshes('Index', 0.036, 0.024, 0.019, 0.0095),
      middle: makeFingerMeshes('Middle', 0.04, 0.027, 0.02, 0.0098),
      ring: makeFingerMeshes('Ring', 0.037, 0.024, 0.019, 0.0092),
      pinky: makeFingerMeshes('Pinky', 0.029, 0.019, 0.016, 0.0082),
    };
  }

  return {
    dominant: buildHandMeshes(skinDominant, cuffTeal, 'Dom'),
    support: buildHandMeshes(skinSupport, cuffBlue, 'Sup'),
    materials: { accentMotion, stoneMat },
  };
}

/**
 * Monta una mano articulada completa dentro de `scene` y devuelve handles a sus nodos.
 * `mirrorX = -1` crea mano izquierda espejo de la mano derecha (`mirrorX = 1`).
 */
function instantiateHand(scene, meshSet, { name, mirrorX = 1, translation = [0, 0, 0], rotation = [0, 0, 0, 1] }) {
  const root = scene.addNode({
    name: `${name}_Root`,
    translation,
    rotation,
    scale: [mirrorX, 1, 1],
  });
  const wrist = scene.addNode({
    name: `${name}_Wrist`,
    mesh: meshSet.palmMesh,
    parent: root,
  });

  function mountFinger(fName, fMesh, basePos, baseRotDeg = [0, 0, 0]) {
    const j1 = scene.addNode({
      name: `${name}_${fName}_J1`,
      mesh: fMesh.m1,
      translation: basePos,
      rotation: quatFromEulerXYZ(...baseRotDeg),
      parent: wrist,
    });
    const j2 = scene.addNode({
      name: `${name}_${fName}_J2`,
      mesh: fMesh.m2,
      translation: [0, fMesh.len1, 0],
      parent: j1,
    });
    const j3 = scene.addNode({
      name: `${name}_${fName}_J3`,
      mesh: fMesh.m3,
      translation: [0, fMesh.len2, 0],
      parent: j2,
    });
    return { j1, j2, j3 };
  }

  const thumb = mountFinger('Thumb', meshSet.thumb, [-0.041, 0.024, 0.008], [15, 22, 42]);
  const index = mountFinger('Index', meshSet.index, [-0.03, 0.089, 0.001], [0, 0, 4]);
  const middle = mountFinger('Middle', meshSet.middle, [-0.009, 0.093, 0.001], [0, 0, 0]);
  const ring = mountFinger('Ring', meshSet.ring, [0.012, 0.09, 0.001], [0, 0, -3]);
  const pinky = mountFinger('Pinky', meshSet.pinky, [0.031, 0.084, 0.001], [0, 0, -7]);

  return { root, wrist, thumb, index, middle, ring, pinky };
}

/**
 * Helper: convierte una descripción compacta de postura de mano en rotaciones por articulación.
 * curl: 0 (recto) .. 1 (cerrado en puño), spreadZ: grados de apertura lateral.
 */
function fingerTracksForPose(hand, times, poseFn) {
  const tracks = [];

  function addJointTrack(node, getEulerFn) {
    tracks.push({
      node,
      path: 'rotation',
      times,
      values: times.map((t) => quatFromEulerXYZ(...getEulerFn(t))),
    });
  }

  addJointTrack(hand.wrist, (t) => poseFn(t).wristRot ?? [0, 0, 0]);
  tracks.push({
    node: hand.wrist,
    path: 'translation',
    times,
    values: times.map((t) => poseFn(t).wristPos ?? [0, 0, 0]),
  });

  // Pulgar
  addJointTrack(hand.thumb.j1, (t) => {
    const p = poseFn(t).thumb ?? [15, 22, 42];
    return p;
  });
  addJointTrack(hand.thumb.j2, (t) => [poseFn(t).thumbBend ?? 10, 0, 0]);
  addJointTrack(hand.thumb.j3, (t) => [(poseFn(t).thumbBend ?? 10) * 0.7, 0, 0]);

  const fingerKeys = [
    { key: 'index', joints: hand.index, defaultZ: 4 },
    { key: 'middle', joints: hand.middle, defaultZ: 0 },
    { key: 'ring', joints: hand.ring, defaultZ: -3 },
    { key: 'pinky', joints: hand.pinky, defaultZ: -7 },
  ];

  for (const { key, joints, defaultZ } of fingerKeys) {
    addJointTrack(joints.j1, (t) => {
      const f = poseFn(t)[key] ?? { c1: 5, c2: 5, c3: 5, z: defaultZ };
      return [f.c1, 0, f.z ?? defaultZ];
    });
    addJointTrack(joints.j2, (t) => {
      const f = poseFn(t)[key] ?? { c1: 5, c2: 5, c3: 5 };
      return [f.c2, 0, 0];
    });
    addJointTrack(joints.j3, (t) => {
      const f = poseFn(t)[key] ?? { c1: 5, c2: 5, c3: 5 };
      return [f.c3, 0, 0];
    });
  }

  return tracks;
}

// Presets rápidos de dedos (c1 = nudillo base, c2 = medio, c3 = punta)
const OPEN = (z = 0) => ({ c1: 4, c2: 4, c3: 4, z });
const SLIGHT = (z = 0) => ({ c1: 24, c2: 26, c3: 20, z });
const CURVED = (z = 0) => ({ c1: 46, c2: 58, c3: 45, z });
const HOOK = (z = 0) => ({ c1: 20, c2: 72, c3: 68, z });
const CLOSED = (z = 0) => ({ c1: 88, c2: 96, c3: 75, z });

// ---------------------------------------------------------------------------
// 1. ALFABETO DACTILOLÓGICO 3D (27 animaciones en 1 solo GLB ~115 KB)
// ---------------------------------------------------------------------------
const ALPHABET_POSES = {
  A: () => ({ thumb: [12, 10, 12], thumbBend: 8, index: CLOSED(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  B: () => ({ thumb: [45, 58, -22], thumbBend: 48, index: OPEN(1), middle: OPEN(0), ring: OPEN(-1), pinky: OPEN(-2) }),
  C: () => ({ thumb: [35, 32, 32], thumbBend: 38, index: CURVED(2), middle: CURVED(0), ring: CURVED(-2), pinky: CURVED(-4) }),
  D: () => ({ thumb: [42, 46, 5], thumbBend: 40, index: OPEN(2), middle: CURVED(0), ring: CURVED(-2), pinky: CURVED(-4) }),
  E: () => ({ thumb: [54, 62, -26], thumbBend: 55, index: { c1: 55, c2: 95, c3: 82, z: 2 }, middle: { c1: 55, c2: 95, c3: 82, z: 0 }, ring: { c1: 55, c2: 95, c3: 82, z: -2 }, pinky: { c1: 55, c2: 95, c3: 82, z: -4 } }),
  F: () => ({ thumb: [44, 48, 8], thumbBend: 42, index: { c1: 62, c2: 68, c3: 46, z: 4 }, middle: OPEN(6), ring: OPEN(-4), pinky: OPEN(-12) }),
  G: () => ({ wristRot: [0, -30, -78], thumb: [20, 22, 24], thumbBend: 10, index: OPEN(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  H: () => ({ wristRot: [0, -25, -80], thumb: [42, 54, -14], thumbBend: 45, index: OPEN(1), middle: OPEN(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  I: () => ({ thumb: [46, 58, -24], thumbBend: 50, index: CLOSED(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: OPEN(-10) }),
  J: (t) => ({ wristRot: [Math.sin(t * Math.PI) * 18, Math.sin(t * Math.PI) * 14, -t * 28], thumb: [46, 58, -24], thumbBend: 50, index: CLOSED(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: OPEN(-10) }),
  K: () => ({ thumb: [35, 36, 12], thumbBend: 18, index: OPEN(12), middle: { c1: 28, c2: 8, c3: 5, z: -8 }, ring: CLOSED(-2), pinky: CLOSED(-4) }),
  L: () => ({ thumb: [10, 12, 68], thumbBend: 5, index: OPEN(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  M: () => ({ thumb: [52, 62, -25], thumbBend: 52, index: { c1: 82, c2: 80, c3: 65, z: 2 }, middle: { c1: 82, c2: 80, c3: 65, z: 0 }, ring: { c1: 82, c2: 80, c3: 65, z: -2 }, pinky: CLOSED(-4) }),
  N: () => ({ thumb: [50, 56, -15], thumbBend: 48, index: { c1: 82, c2: 80, c3: 65, z: 2 }, middle: { c1: 82, c2: 80, c3: 65, z: 0 }, ring: CLOSED(-2), pinky: CLOSED(-4) }),
  Ñ: (t) => ({ wristRot: [0, Math.sin(t * Math.PI * 2) * 18, Math.sin(t * Math.PI * 2) * 10], thumb: [50, 56, -15], thumbBend: 48, index: { c1: 82, c2: 80, c3: 65, z: 2 }, middle: { c1: 82, c2: 80, c3: 65, z: 0 }, ring: CLOSED(-2), pinky: CLOSED(-4) }),
  O: () => ({ thumb: [44, 42, 18], thumbBend: 44, index: { c1: 58, c2: 68, c3: 50, z: 2 }, middle: { c1: 58, c2: 68, c3: 50, z: 0 }, ring: { c1: 58, c2: 68, c3: 50, z: -2 }, pinky: { c1: 58, c2: 68, c3: 50, z: -4 } }),
  P: () => ({ wristRot: [52, -12, 0], thumb: [32, 34, 15], thumbBend: 18, index: OPEN(10), middle: { c1: 30, c2: 8, c3: 4, z: -8 }, ring: CLOSED(-2), pinky: CLOSED(-4) }),
  Q: () => ({ wristRot: [68, -10, 0], thumb: [24, 24, 30], thumbBend: 15, index: SLIGHT(4), middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  R: () => ({ thumb: [46, 56, -18], thumbBend: 46, index: { c1: 8, c2: 6, c3: 5, z: -6 }, middle: { c1: 12, c2: 8, c3: 6, z: 7 }, ring: CLOSED(-2), pinky: CLOSED(-4) }),
  S: () => ({ thumb: [55, 65, -26], thumbBend: 55, index: CLOSED(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  T: () => ({ thumb: [44, 44, -2], thumbBend: 24, index: { c1: 86, c2: 92, c3: 70, z: 2 }, middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  U: () => ({ thumb: [46, 56, -18], thumbBend: 46, index: OPEN(0), middle: OPEN(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  V: () => ({ thumb: [46, 56, -18], thumbBend: 46, index: OPEN(15), middle: OPEN(-12), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  W: () => ({ thumb: [48, 58, -22], thumbBend: 48, index: OPEN(14), middle: OPEN(0), ring: OPEN(-14), pinky: CLOSED(-4) }),
  X: () => ({ thumb: [46, 56, -18], thumbBend: 46, index: HOOK(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: CLOSED(-4) }),
  Y: () => ({ thumb: [12, 10, 62], thumbBend: 6, index: CLOSED(2), middle: CLOSED(0), ring: CLOSED(-2), pinky: OPEN(-22) }),
  Z: (t) => ({
    wristPos: [
      t < 0.33 ? -0.02 + 0.04 * (t / 0.33) : t < 0.66 ? 0.02 - 0.04 * ((t - 0.33) / 0.33) : -0.02 + 0.04 * ((t - 0.66) / 0.34),
      t < 0.33 ? 0.015 : t < 0.66 ? 0.015 - 0.03 * ((t - 0.33) / 0.33) : -0.015,
      0,
    ],
    thumb: [46, 56, -18],
    thumbBend: 46,
    index: OPEN(2),
    middle: CLOSED(0),
    ring: CLOSED(-2),
    pinky: CLOSED(-4),
  }),
};

function buildAlphabetGLB() {
  const scene = new GLTFSceneBuilder('Alfabeto_Dactilologico_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, {
    name: 'Hand',
    translation: [0, -0.055, 0],
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  for (const [letter, poseFactory] of Object.entries(ALPHABET_POSES)) {
    const tracks = fingerTracksForPose(hand, times, (timeSec) => {
      const norm = timeSec / 2.0;
      const base = poseFactory(norm);
      const gentleBreath = Math.sin(norm * Math.PI * 2) * 2.5;
      const [wx, wy, wz] = base.wristRot ?? [0, 0, 0];
      return {
        ...base,
        wristRot: [wx, wy + gentleBreath, wz],
      };
    });
    scene.addAnimation(`letter_${letter}`, tracks);
  }

  return scene.exportGLB();
}

// ---------------------------------------------------------------------------
// 2. 12 MODELOS ANIMADOS DE SEÑAS LSEC (1 MANO Y 2 MANOS)
// ---------------------------------------------------------------------------
function buildSignHola() {
  const scene = new GLTFSceneBuilder('Sena_Hola_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, { name: 'RightHand', translation: [0, -0.06, 0] });

  // Arco visual de movimiento
  const arcMesh = scene.addMesh('MotionArc', [
    { ...createTorusArc({ majorR: 0.11, minorR: 0.004, arcStart: 0.7, arcEnd: 2.45, cy: 0.03, cz: -0.02 }), materialIndex: assets.materials.accentMotion },
  ]);
  scene.addNode({ name: 'MotionCue', mesh: arcMesh });

  const times = [0, 0.45, 0.9, 1.35, 1.8];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const wave = Math.sin((t / 1.8) * Math.PI * 4) * 18;
    return {
      wristRot: [0, 0, wave],
      wristPos: [Math.sin((t / 1.8) * Math.PI * 4) * 0.014, 0, 0],
      thumb: [14, 18, 42],
      thumbBend: 8,
      index: OPEN(10),
      middle: OPEN(2),
      ring: OPEN(-5),
      pinky: OPEN(-14),
    };
  });
  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

function buildSignPregunta() {
  const scene = new GLTFSceneBuilder('Sena_Pregunta_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, { name: 'RightHand', translation: [0, -0.055, 0] });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const phase = Math.sin((t / 2.0) * Math.PI); // 0 -> 1 -> 0
    return {
      wristRot: [phase * 14, -12, 0],
      wristPos: [0, phase * 0.015, phase * 0.025],
      thumb: [46, 56, -18],
      thumbBend: 44,
      index: { c1: 8 + phase * 18, c2: 6 + phase * 68, c3: 4 + phase * 62, z: 2 },
      middle: CLOSED(0),
      ring: CLOSED(-2),
      pinky: CLOSED(-4),
    };
  });
  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

function buildSignEntendi() {
  const scene = new GLTFSceneBuilder('Sena_Entendi_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, { name: 'RightHand', translation: [0, -0.055, 0] });

  const times = [0, 0.45, 0.9, 1.4, 1.8];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const openFactor = t >= 0.45 && t <= 1.4 ? 1 : 0;
    return {
      wristRot: [openFactor * 12, -18, 0],
      wristPos: [0, openFactor * 0.014, openFactor * 0.016],
      thumb: [44, 52, -10],
      thumbBend: 36,
      index: openFactor ? OPEN(4) : CLOSED(2),
      middle: CLOSED(0),
      ring: CLOSED(-2),
      pinky: CLOSED(-4),
    };
  });
  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

function buildSignOtraVez() {
  const scene = new GLTFSceneBuilder('Sena_OtraVez_3D');
  const assets = createSharedHandAssets(scene);
  // Mano de apoyo izquierda (palma plana arriba)
  const left = instantiateHand(scene, assets.support, {
    name: 'SupportHand',
    mirrorX: -1,
    translation: [-0.045, -0.045, 0.01],
    rotation: quatFromEulerXYZ(82, 12, -15),
  });
  // Mano dominante derecha (en curva tocando la palma en arco)
  const right = instantiateHand(scene, assets.dominant, {
    name: 'DomHand',
    translation: [0.055, -0.01, 0.015],
  });

  const times = [0, 0.45, 0.9, 1.35, 1.8];
  const leftTracks = fingerTracksForPose(left, times, () => ({
    thumb: [16, 20, 36],
    thumbBend: 8,
    index: OPEN(2),
    middle: OPEN(0),
    ring: OPEN(-2),
    pinky: OPEN(-4),
  }));
  const rightTracks = fingerTracksForPose(right, times, (t) => {
    const phase = (t / 1.8) * Math.PI * 2;
    const arcY = Math.max(0, Math.sin(phase)) * 0.045;
    const arcX = -0.045 * (0.5 - 0.5 * Math.cos(phase));
    return {
      wristRot: [35 + arcY * 650, -35, 65],
      wristPos: [arcX, arcY, 0.01],
      thumb: [32, 34, 24],
      thumbBend: 30,
      index: CURVED(2),
      middle: CURVED(0),
      ring: CURVED(-2),
      pinky: CURVED(-4),
    };
  });

  scene.addAnimation('sign_loop', [...leftTracks, ...rightTracks]);
  return scene.exportGLB();
}

function buildSignAyuda() {
  const scene = new GLTFSceneBuilder('Sena_Ayuda_3D');
  const assets = createSharedHandAssets(scene);
  const left = instantiateHand(scene, assets.support, {
    name: 'SupportHand',
    mirrorX: -1,
    translation: [0, -0.06, 0],
    rotation: quatFromEulerXYZ(88, 0, 0),
  });
  const right = instantiateHand(scene, assets.dominant, {
    name: 'DomHand',
    translation: [0.01, -0.01, 0.035],
    rotation: quatFromEulerXYZ(0, -25, -80),
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const liftY = (t) => Math.sin((t / 2.0) * Math.PI) * 0.045;
  const leftTracks = fingerTracksForPose(left, times, (t) => ({
    wristPos: [0, 0, -liftY(t)], // en el frame rotado 88° en X, -Z sube en mundo +Y
    thumb: [14, 18, 34],
    thumbBend: 8,
    index: OPEN(2),
    middle: OPEN(0),
    ring: OPEN(-2),
    pinky: OPEN(-4),
  }));
  const rightTracks = fingerTracksForPose(right, times, (t) => ({
    wristPos: [-liftY(t), 0, 0], // en el frame rotado -80° en Z, -X sube en mundo +Y
    thumb: [10, 10, 48],
    thumbBend: 6,
    index: CLOSED(2),
    middle: CLOSED(0),
    ring: CLOSED(-2),
    pinky: CLOSED(-4),
  }));

  scene.addAnimation('sign_loop', [...leftTracks, ...rightTracks]);
  return scene.exportGLB();
}

function buildSignFosil() {
  const scene = new GLTFSceneBuilder('Sena_Fosil_3D');
  const assets = createSharedHandAssets(scene);
  // Mano izquierda plana = la roca sedimentaria
  const left = instantiateHand(scene, assets.support, {
    name: 'RockPalm',
    mirrorX: -1,
    translation: [-0.01, -0.055, 0],
    rotation: quatFromEulerXYZ(84, 8, -10),
  });
  // Mano derecha en pinza/garra marcando huella en la palma
  const right = instantiateHand(scene, assets.dominant, {
    name: 'FossilHand',
    translation: [0.02, 0.05, 0.04],
    rotation: quatFromEulerXYZ(150, -15, 0),
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const leftTracks = fingerTracksForPose(left, times, () => ({
    thumb: [16, 18, 36],
    thumbBend: 8,
    index: OPEN(3),
    middle: OPEN(0),
    ring: OPEN(-3),
    pinky: OPEN(-6),
  }));
  const rightTracks = fingerTracksForPose(right, times, (t) => {
    const press = Math.sin((t / 2.0) * Math.PI);
    return {
      wristPos: [0, press * 0.028, 0],
      wristRot: [0, press * 18, 0],
      thumb: [38, 42, 22],
      thumbBend: 38,
      index: CURVED(8),
      middle: CURVED(2),
      ring: CURVED(-4),
      pinky: CURVED(-10),
    };
  });

  scene.addAnimation('sign_loop', [...leftTracks, ...rightTracks]);
  return scene.exportGLB();
}

function buildSignCraneo() {
  const scene = new GLTFSceneBuilder('Sena_Craneo_3D');
  const assets = createSharedHandAssets(scene);
  const left = instantiateHand(scene, assets.support, {
    name: 'LeftCup',
    mirrorX: -1,
    translation: [-0.068, -0.05, 0],
    rotation: quatFromEulerXYZ(0, 75, -10),
  });
  const right = instantiateHand(scene, assets.dominant, {
    name: 'RightCup',
    translation: [0.068, -0.05, 0],
    rotation: quatFromEulerXYZ(0, -75, 10),
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const expand = (t) => Math.sin((t / 2.0) * Math.PI) * 0.022;
  const leftTracks = fingerTracksForPose(left, times, (t) => ({
    wristPos: [0, 0, -expand(t)],
    thumb: [34, 34, 30],
    thumbBend: 34,
    index: CURVED(3),
    middle: CURVED(0),
    ring: CURVED(-3),
    pinky: CURVED(-6),
  }));
  const rightTracks = fingerTracksForPose(right, times, (t) => ({
    wristPos: [0, 0, -expand(t)],
    thumb: [34, 34, 30],
    thumbBend: 34,
    index: CURVED(3),
    middle: CURVED(0),
    ring: CURVED(-3),
    pinky: CURVED(-6),
  }));

  scene.addAnimation('sign_loop', [...leftTracks, ...rightTracks]);
  return scene.exportGLB();
}

function buildSignBipedismo() {
  const scene = new GLTFSceneBuilder('Sena_Bipedismo_3D');
  const assets = createSharedHandAssets(scene);
  // Palma izquierda plana = suelo
  const ground = instantiateHand(scene, assets.support, {
    name: 'GroundPalm',
    mirrorX: -1,
    translation: [-0.005, -0.06, -0.015],
    rotation: quatFromEulerXYZ(88, 0, 0),
  });
  // Mano derecha invertida con índice y medio CAMINANDO alternadamente sobre la palma
  const walker = instantiateHand(scene, assets.dominant, {
    name: 'WalkingFingers',
    translation: [0.008, 0.088, 0.038],
    rotation: quatFromEulerXYZ(175, 0, 0),
  });

  const times = [0, 0.4, 0.8, 1.2, 1.6];
  const groundTracks = fingerTracksForPose(ground, times, () => ({
    thumb: [15, 20, 36],
    thumbBend: 8,
    index: OPEN(2),
    middle: OPEN(0),
    ring: OPEN(-2),
    pinky: OPEN(-4),
  }));
  const walkerTracks = fingerTracksForPose(walker, times, (t) => {
    const phase = (t / 1.6) * Math.PI * 2;
    const stepA = Math.sin(phase) * 26;
    const stepB = -Math.sin(phase) * 26;
    return {
      wristPos: [0, Math.abs(Math.sin(phase)) * 0.006, 0],
      thumb: [48, 56, -18],
      thumbBend: 48,
      index: { c1: 8 + stepA, c2: Math.max(4, stepA * 0.6), c3: 4, z: 8 },
      middle: { c1: 8 + stepB, c2: Math.max(4, stepB * 0.6), c3: 4, z: -8 },
      ring: CLOSED(-4),
      pinky: CLOSED(-8),
    };
  });

  scene.addAnimation('sign_loop', [...groundTracks, ...walkerTracks]);
  return scene.exportGLB();
}

function buildSignHerramienta() {
  const scene = new GLTFSceneBuilder('Sena_Herramienta_3D');
  const assets = createSharedHandAssets(scene);
  const left = instantiateHand(scene, assets.support, {
    name: 'LeftStoneHand',
    mirrorX: -1,
    translation: [-0.055, -0.045, 0],
    rotation: quatFromEulerXYZ(40, 55, -25),
  });
  const right = instantiateHand(scene, assets.dominant, {
    name: 'RightHammerHand',
    translation: [0.055, -0.02, 0.015],
    rotation: quatFromEulerXYZ(20, -60, 25),
  });

  // Pequeña piedra lítica en la mano izquierda
  const stoneMesh = scene.addMesh('StonePebble', [
    { ...createEllipsoid({ rx: 0.024, ry: 0.018, rz: 0.014, wSeg: 10, hSeg: 8 }), materialIndex: assets.materials.stoneMat },
  ]);
  scene.addNode({ name: 'StoneCore', mesh: stoneMesh, translation: [0, 0.048, 0.032], parent: left.wrist });

  const times = [0, 0.4, 0.8, 1.2, 1.6];
  const leftTracks = fingerTracksForPose(left, times, () => ({
    thumb: [38, 42, 16],
    thumbBend: 36,
    index: CURVED(2),
    middle: CURVED(0),
    ring: CURVED(-2),
    pinky: CURVED(-4),
  }));
  const rightTracks = fingerTracksForPose(right, times, (t) => {
    const tap = Math.sin((t / 1.6) * Math.PI * 2);
    return {
      wristPos: [0, tap * 0.018, -tap * 0.018],
      wristRot: [tap * 18, 0, 0],
      thumb: [48, 56, -18],
      thumbBend: 48,
      index: CLOSED(2),
      middle: CLOSED(0),
      ring: CLOSED(-2),
      pinky: CLOSED(-4),
    };
  });

  scene.addAnimation('sign_loop', [...leftTracks, ...rightTracks]);
  return scene.exportGLB();
}

function buildSignArbol() {
  const scene = new GLTFSceneBuilder('Sena_Arbol_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, {
    name: 'TreeHand',
    translation: [0, -0.06, 0],
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const sway = Math.sin((t / 2.0) * Math.PI * 2) * 14;
    const bloom = 0.5 + 0.5 * Math.sin((t / 2.0) * Math.PI * 2);
    return {
      wristRot: [0, sway, sway * 0.35],
      thumb: [12, 18, 46 + bloom * 14],
      thumbBend: 6,
      index: OPEN(16 + bloom * 6),
      middle: OPEN(3),
      ring: OPEN(-10 - bloom * 4),
      pinky: OPEN(-22 - bloom * 6),
    };
  });

  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

function buildSignCeja() {
  const scene = new GLTFSceneBuilder('Sena_ArcoSupraorbital_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, {
    name: 'BrowHand',
    translation: [-0.03, -0.055, 0],
  });

  // Arco óseo de referencia sobre las órbitas
  const browMesh = scene.addMesh('BrowReferenceArc', [
    { ...createTorusArc({ majorR: 0.065, minorR: 0.0055, arcStart: 0.55, arcEnd: 2.6, cy: 0.05, cz: -0.025 }), materialIndex: assets.materials.accentMotion },
  ]);
  scene.addNode({ name: 'BrowGuide', mesh: browMesh });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const sweep = Math.sin((t / 2.0) * Math.PI); // 0 -> 1 -> 0
    return {
      wristPos: [sweep * 0.06, Math.sin(sweep * Math.PI) * 0.012, 0.015],
      wristRot: [12, -24, -15],
      thumb: [46, 56, -18],
      thumbBend: 44,
      index: OPEN(2),
      middle: CLOSED(0),
      ring: CLOSED(-2),
      pinky: CLOSED(-4),
    };
  });

  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

function buildSignProyeccion() {
  const scene = new GLTFSceneBuilder('Sena_Proyeccion_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, {
    name: 'FlatHand',
    translation: [0, -0.04, -0.02],
    rotation: quatFromEulerXYZ(75, -18, 0),
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const push = Math.sin((t / 2.0) * Math.PI) * 0.045;
    return {
      wristPos: [0, push, 0], // en el frame rotado 75° en X, +Y avanza hacia +Z
      thumb: [16, 20, 26],
      thumbBend: 8,
      index: OPEN(1),
      middle: OPEN(0),
      ring: OPEN(-1),
      pinky: OPEN(-2),
    };
  });

  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

function buildSignObservar() {
  const scene = new GLTFSceneBuilder('Sena_EvidenciaObservar_3D');
  const assets = createSharedHandAssets(scene);
  const hand = instantiateHand(scene, assets.dominant, {
    name: 'LookHand',
    translation: [0, -0.045, -0.015],
    rotation: quatFromEulerXYZ(65, 0, 0),
  });

  const times = [0, 0.5, 1.0, 1.5, 2.0];
  const tracks = fingerTracksForPose(hand, times, (t) => {
    const reach = Math.sin((t / 2.0) * Math.PI) * 0.038;
    return {
      wristPos: [0, reach, 0],
      thumb: [46, 56, -18],
      thumbBend: 46,
      index: OPEN(14),
      middle: OPEN(-12),
      ring: CLOSED(-2),
      pinky: CLOSED(-4),
    };
  });

  scene.addAnimation('sign_loop', tracks);
  return scene.exportGLB();
}

// ---------------------------------------------------------------------------
// Póster ligero SVG mientras carga el modelo 3D de la mano
// ---------------------------------------------------------------------------
function makeSignPosterSVG(title, subtitle) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img" aria-label="${title}">
  <rect width="640" height="420" fill="#eef3f7"/>
  <rect x="20" y="20" width="600" height="380" rx="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="44" y="42" width="235" height="32" rx="16" fill="#0f5c57"/>
  <text x="161" y="63" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" fill="#ffffff">MODELO 3D DE SEÑA</text>
  <g transform="translate(320, 195)">
    <circle cx="0" cy="0" r="76" fill="#e6f4f1" stroke="#0f5c57" stroke-width="3" stroke-dasharray="7 5"/>
    <path d="M-24 44 V-12 C-24 -18 -14 -18 -14 -12 V8 M-14 6 V-32 C-14 -38 -3 -38 -3 -32 V6 M-3 4 V-36 C-3 -42 8 -42 8 -36 V6 M8 6 V-22 C8 -28 19 -28 19 -22 V24 C19 44 6 56 -10 56 C-26 56 -38 44 -38 26 V10 C-38 4 -26 4 -26 10" fill="#fde68a" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="320" y="336" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${title}</text>
  <text x="320" y="365" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="15" fill="#334155">${subtitle} · Cargando mano 3D…</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// Exportar todos los GLB y pósters SVG
// ---------------------------------------------------------------------------
const signOutputs = [
  ['alfabeto-mano-3d', 'Alfabeto Dactilológico 3D', '27 letras articuladas (A–Z + Ñ)', buildAlphabetGLB],
  ['sena-hola', 'Seña 3D: Hola', 'Saludo con mano abierta', buildSignHola],
  ['sena-pregunta', 'Seña 3D: Pregunta', 'Índice curvo con gesto curioso', buildSignPregunta],
  ['sena-entendi', 'Seña 3D: Entendí', 'Confirmación visual clara', buildSignEntendi],
  ['sena-otra-vez', 'Seña 3D: Otra vez / Repetir', 'Dos manos en arco sobre palma', buildSignOtraVez],
  ['sena-ayuda', 'Seña 3D: Ayuda', 'Dos manos elevándose juntas', buildSignAyuda],
  ['sena-fosil', 'Seña 3D: Fósil', 'Huella en la palma (roca)', buildSignFosil],
  ['sena-craneo', 'Seña 3D: Capacidad craneal', 'Dos manos en copa midiendo volumen', buildSignCraneo],
  ['sena-bipedismo', 'Seña 3D: Bipedismo', 'Dos dedos caminando sobre la palma', buildSignBipedismo],
  ['sena-herramienta', 'Seña 3D: Herramienta lítica', 'Dos manos tallando piedra', buildSignHerramienta],
  ['sena-arbol', 'Seña 3D: Hominino / Árbol', 'Ramas evolutivas con dedos abiertos', buildSignArbol],
  ['sena-ceja', 'Seña 3D: Arco supraorbital', 'Trazo sobre la línea de cejas', buildSignCeja],
  ['sena-proyeccion', 'Seña 3D: Proyección / Reconstrucción', 'Mano plana hacia adelante', buildSignProyeccion],
  ['sena-observar', 'Seña 3D: Evidencia científica', 'Observar con atención', buildSignObservar],
];

for (const [slug, title, subtitle, builder] of signOutputs) {
  const glb = builder();
  writeFileSync(resolve(signsModelsDir, `${slug}.glb`), glb);
  writeFileSync(resolve(signsPostersDir, `${slug}.svg`), makeSignPosterSVG(title, subtitle));
  console.log(`Generado GLB seña 3D: public/models/signs/${slug}.glb (${(glb.byteLength / 1024).toFixed(1)} KB)`);
}
console.log(`Total generados: ${signOutputs.length} modelos 3D animados de señas y pósters SVG.`);
