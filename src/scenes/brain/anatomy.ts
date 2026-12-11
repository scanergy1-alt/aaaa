import * as THREE from 'three';
import { createNoise3D } from '../../utils/noise';
import type { RegionId } from '../../content/explanations/brain-regions';

/**
 * Procedural, approximate brain geometry.
 * Coordinate frame: +z = anterior (front), +y = superior (up).
 * The RIGHT hemisphere is at negative x (a head facing +z has its right side at -x).
 *
 * This is an educational approximation, not an anatomical atlas: lobe
 * boundaries are simplified and sizes are not to scale.
 */

const HEMI_CENTER = 0.41;
const RX = 0.42;
const RY = 0.62;
const RZ = 1.0;

/** Mirroring a mesh (x → -x) flips triangle winding; swap it back so faces point outward. */
function fixWinding(geo: THREE.BufferGeometry, side: 1 | -1) {
  if (side === 1 || !geo.index) return;
  const idx = geo.index.array as Uint16Array | Uint32Array;
  for (let i = 0; i < idx.length; i += 3) {
    const t = idx[i + 1];
    idx[i + 1] = idx[i + 2];
    idx[i + 2] = t;
  }
  geo.index.needsUpdate = true;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Classify a point on/near the cortex into a surface region. */
export function classifySurface(x: number, y: number, z: number): RegionId | null {
  const lat = Math.abs(x);
  const fissureY = -0.13 - 0.25 * z;
  if (z < -0.78) return 'occipital';
  if (lat > 0.2 && z > -0.62 && z < 0.55 && y < fissureY) return 'temporal';
  if (x < -0.25 && z > 0.3 && z < 0.78 && y > -0.28 && y < 0.14) return 'rifg';
  const zc = 0.05 - 0.25 * y; // approximate central sulcus
  if (z > zc + 0.3) return 'pfc';
  if (z > zc && y > -0.05) return 'premotor';
  if (z <= zc && y > 0.02) return 'parietal';
  if (z <= zc) return 'temporal';
  return null;
}

/** Base ellipsoid point for a unit-sphere direction (hemisphere-local, +x lateral). */
function baseShape(ux: number, uy: number, uz: number) {
  let px = ux * RX;
  let py = uy * RY;
  const pz = uz * RZ;
  // slightly flatter underside
  if (py < -0.22) py = -0.22 + (py + 0.22) * 0.6;
  // wider towards the back
  px *= 1 + 0.1 * -uz;
  // flatten the medial wall
  if (px < -0.37) px = -0.37 + (px + 0.37) * 0.2;
  // lower the frontal pole slightly
  py -= 0.06 * smoothstep(0.5, 1, uz);
  return { px, py, pz };
}

export function buildHemisphere(side: 1 | -1, segments = 200) {
  const noise = createNoise3D(side === 1 ? 11 : 23);
  const geo = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.75));
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const regionIds: (RegionId | null)[] = [];
  const depth = new Float32Array(pos.count);
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const { px, py, pz } = baseShape(v.x, v.y, v.z);
    const wx = side * (HEMI_CENTER + px);
    const wy = py;
    const wz = pz;

    regionIds.push(classifySurface(wx, wy, wz));

    // approximate outward normal of the ellipsoid
    n.set(px / (RX * RX), py / (RY * RY), pz / (RZ * RZ)).normalize();
    n.x *= side;

    // Sulci: thin grooves along zero-crossings of noise, broad gyri between.
    const s = 5.2;
    // domain warp gives the meandering look of gyri
    const wxp = wx + 0.08 * noise(wx * 2 + 5, wy * 2, wz * 2);
    const wyp = wy + 0.08 * noise(wx * 2, wy * 2 + 5, wz * 2);
    const n1 = Math.abs(noise(wxp * s, wyp * s, wz * s));
    const n2 = Math.abs(noise(wxp * s * 1.7 + 10, wyp * s * 1.7, wz * s * 1.7));
    let d = -0.045 * Math.pow(1 - n1, 7) - 0.014 * Math.pow(1 - n2, 7) + 0.01 * Math.sqrt(n1);

    // central sulcus
    const zc = 0.05 - 0.25 * wy;
    d -= 0.05 * Math.exp(-(((wz - zc) / 0.022) ** 2)) * smoothstep(-0.05, 0.15, wy);
    // lateral (Sylvian) fissure
    const fy = -0.13 - 0.25 * wz;
    d -=
      0.07 *
      Math.exp(-(((wy - fy) / 0.028) ** 2)) *
      smoothstep(0.15, 0.4, Math.abs(wx)) *
      smoothstep(-0.65, -0.4, wz) *
      (1 - smoothstep(0.45, 0.6, wz));
    // medial wall stays smooth
    const medial = 1 - smoothstep(0.02, 0.12, Math.abs(wx));
    d *= 1 - medial;

    depth[i] = d;
    pos.setXYZ(i, wx + n.x * d, wy + n.y * d, wz + n.z * d);
  }
  fixWinding(geo, side);
  geo.computeVertexNormals();
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
  return { geometry: geo, regionIds, depth };
}

export function buildSmoothHemisphere(side: 1 | -1) {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const { px, py, pz } = baseShape(v.x, v.y, v.z);
    pos.setXYZ(i, side * (HEMI_CENTER + px), py, pz);
  }
  fixWinding(geo, side);
  geo.computeVertexNormals();
  return geo;
}

export function buildCerebellum() {
  const geo = new THREE.SphereGeometry(1, 96, 64);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const angle = Math.atan2(v.y, v.z);
    const folia = 0.03 * Math.pow(Math.abs(Math.sin(angle * 22)), 0.5);
    const r = 1 + folia;
    // two lobes with a shallow midline notch
    const notch = 1 - 0.18 * Math.exp(-((v.x / 0.12) ** 2)) * Math.max(0, v.y);
    pos.setXYZ(i, v.x * 0.5 * r, v.y * 0.24 * r * notch, v.z * 0.3 * r);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface DeepStructure {
  id: RegionId;
  shape: 'ellipsoid' | 'arc';
  /** Positions of the paired structures (or one for midline). */
  positions: [number, number, number][];
  scale: [number, number, number];
  /** For arcs: [radius, tube, arc start, arc length]. */
  arc?: [number, number, number, number];
}

export const deepStructures: DeepStructure[] = [
  { id: 'basalGanglia', shape: 'ellipsoid', positions: [[0.2, -0.02, 0.12], [-0.2, -0.02, 0.12]], scale: [0.07, 0.12, 0.2] },
  { id: 'thalamus', shape: 'ellipsoid', positions: [[0.085, -0.06, -0.12], [-0.085, -0.06, -0.12]], scale: [0.07, 0.08, 0.12] },
  { id: 'amygdala', shape: 'ellipsoid', positions: [[0.26, -0.3, 0.2], [-0.26, -0.3, 0.2]], scale: [0.055, 0.05, 0.065] },
  { id: 'insula', shape: 'ellipsoid', positions: [[0.37, -0.06, 0.1], [-0.37, -0.06, 0.1]], scale: [0.025, 0.09, 0.13] },
  { id: 'acc', shape: 'arc', positions: [[0.07, 0.02, 0.0], [-0.07, 0.02, 0.0]], scale: [1, 1, 1], arc: [0.32, 0.035, -0.45, 2.0] },
  { id: 'pcc', shape: 'arc', positions: [[0.07, 0.02, 0.0], [-0.07, 0.02, 0.0]], scale: [1, 1, 1], arc: [0.32, 0.035, 1.65, 1.35] },
];

/** Representative node positions (right hemisphere side) for labels and networks. */
export const regionAnchors: Record<RegionId, [number, number, number]> = {
  pfc: [-0.36, 0.3, 0.78],
  rifg: [-0.62, -0.06, 0.52],
  premotor: [-0.38, 0.55, 0.18],
  parietal: [-0.4, 0.5, -0.42],
  temporal: [-0.74, -0.3, 0.02],
  occipital: [-0.28, 0.02, -0.96],
  acc: [-0.07, 0.21, 0.27],
  insula: [-0.37, -0.06, 0.1],
  basalGanglia: [-0.2, -0.02, 0.12],
  thalamus: [-0.085, -0.06, -0.12],
  amygdala: [-0.26, -0.3, 0.2],
  pcc: [-0.07, 0.26, -0.21],
  cerebellum: [-0.3, -0.52, -0.72],
};

export const CEREBELLUM_POSITION: [number, number, number] = [0, -0.44, -0.7];
