import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, Rng, sampleTrack, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';
import type { QualityProfile } from './renderer';
import { canvas, finish, haloTexture } from './textures';
import { TrackField } from './terrain';
import { addWetStreaks, WATER_STREAKS, type WetLight } from './wetStreaks';
import { addBeacons, addTowers } from './scenery';

/**
 * The harbour (Neon Circuit): the elevated circuit runs over a container port at sea level. Built from a 20 m grid,
 * so the coast is a man-made line of quays: land inside the lap and towards the city (south and west), open water to
 * the north and east and in the bay inside the L of the lap. On the quays: container yards (stacks kept under the
 * deck near the road), ship-to-shore cranes along the long quay edges with container ships moored under them,
 * floodlight masts, warehouses; ships at anchor offshore and the city skyline behind. After dusk the masts, the
 * cranes' floodlights and warning lights and the ships' lights burn, and each light streaks across the water
 * (`wetStreaks` in water mode).
 */
const S = createSample();
type Disp = { dispose(): void }[];

const CELL = 20;
const RED = new THREE.Color(0xb3322a);
const WHITE = new THREE.Color(0xdedcd6);
const DARK = new THREE.Color(0x2a2d31);
const GLASS = new THREE.Color(0x16202a);
const CONTAINER_COLS = [0x8e2a22, 0x1f4f8a, 0x2f6a45, 0x6d7278, 0xd0cfc8, 0xc7652a, 0x1e7173, 0x5a1d1d, 0xc9a227, 0x3b3f8a, 0x8a8f96, 0xa33a2c];

export interface Harbour {
  waterY: number;
  /** Ground under a world point: the quay top, or the sea bed for a car that falls in. */
  groundAt(x: number, z: number): number;
  update(time: number): void;
  dispose(): void;
}

interface Box {
  x: number;
  y: number;
  z: number;
  yaw: number;
  color: number;
}

/** A box between two points (cross-section w x h), with a vertex colour. */
function beam(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, color: THREE.Color): THREE.BufferGeometry {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const g = new THREE.BoxGeometry(w, h, len);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
  return paint(g, color);
}

/** An axis-aligned box from its min corner to its max corner. */
function block(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, color: THREE.Color): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return paint(g, color);
}

/** Non-indexed copy (or the geometry itself), so every part can be merged together. */
function flat(g: THREE.BufferGeometry): THREE.BufferGeometry {
  if (!g.index) return g;
  const f = g.toNonIndexed();
  g.dispose();
  return f;
}

function paint(g: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const n = g.getAttribute('position').count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(c, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

/**
 * Ship-to-shore crane in its own frame: x across the quay (+x over the water, the quay edge at x = 0), y up, z along
 * the quay. Portal legs on the quay, a boom 55 m back and 58 m out at 49 m, an A-frame to 78 m with stays, the
 * machinery house on the backreach, cab and trolley with a spreader. Red legs and A-frame, white boom.
 */
function craneGeometry(): THREE.BufferGeometry {
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  const parts: THREE.BufferGeometry[] = [];
  for (const z of [-9, 9]) {
    for (const x of [-4, -32]) parts.push(beam(V(x, 0, z), V(x, 47, z), 1.7, 1.7, RED));
    parts.push(beam(V(-4, 46, z), V(-32, 46, z), 1.6, 2.2, RED));
    parts.push(beam(V(-4, 13, z), V(-32, 13, z), 1.2, 1.6, RED));
    // Bogies on the rails.
    for (const x of [-4, -32]) parts.push(block(x - 1.2, 0, z - 3, x + 1.2, 1.4, z + 3, DARK));
  }
  for (const x of [-4, -32]) parts.push(beam(V(x, 46, -9), V(x, 46, 9), 1.6, 2.2, RED));
  // Boom: two girders, cross members, a red tip.
  for (const z of [-4.5, 4.5]) {
    parts.push(beam(V(-55, 49.5, z), V(52, 49.5, z), 1.2, 3.2, WHITE));
    parts.push(beam(V(52, 49.5, z), V(58, 49.5, z), 1.2, 3.2, RED));
  }
  for (let x = -50; x <= 55; x += 9) parts.push(beam(V(x, 48.2, -4.5), V(x, 48.2, 4.5), 0.5, 0.5, WHITE));
  // A-frame and stays.
  for (const z of [-4.5, 4.5]) {
    const apex = V(-18, 78, z * 0.8);
    parts.push(beam(V(-4, 51, z * 1.25), apex, 1.3, 1.3, RED));
    parts.push(beam(V(-32, 51, z * 1.25), apex, 1.3, 1.3, RED));
    for (const tip of [V(26, 51, z), V(56, 51, z), V(-54, 51, z)]) parts.push(beam(apex, tip, 0.28, 0.28, DARK));
  }
  parts.push(beam(V(-18, 78, -3.8), V(-18, 78, 3.8), 1.3, 1.3, RED));
  parts.push(block(-54, 51, -5.5, -37, 57, 5.5, WHITE));
  parts.push(block(-53.5, 57, -4.5, -42, 58.2, 4.5, DARK));
  // Cab under the boom on the water side, trolley and spreader.
  parts.push(block(4, 43.5, -2, 8, 47.5, 2, GLASS));
  parts.push(block(18, 46.6, -4, 26, 48.6, 4, DARK));
  parts.push(block(16, 27, -1.4, 28, 28.4, 1.4, new THREE.Color(0xd8a21c)));
  for (const [x, z] of [[19, -1], [25, -1], [19, 1], [25, 1]] as const) parts.push(beam(V(x, 28.4, z), V(x, 46.6, z), 0.08, 0.08, DARK));
  const g = mergeGeometries(parts.map(flat))!;
  for (const p of parts) p.dispose();
  return g;
}

/** Light points of a crane (its frame): red warning lights, white floodlights under the boom and the portal. */
const CRANE_RED: [number, number, number][] = [[-18, 79.6, 0], [58.5, 51.6, 0], [-55, 51.6, 0]];
const CRANE_FLOOD: [number, number, number][] = [[12, 47.4, 0], [34, 47.4, 0], [50, 47.4, 0], [-18, 44.6, 0]];

/** Corrugated steel container side: ribs, a frame, grime. Greyscale; the instance colour tints it. */
function containerTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 64);
  g.fillStyle = '#d8d8d8';
  g.fillRect(0, 0, 256, 64);
  for (let x = 4; x < 252; x += 6) {
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(x, 4, 2, 56);
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(x + 2, 4, 1, 56);
  }
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.fillRect(0, 0, 256, 4);
  g.fillRect(0, 60, 256, 4);
  g.fillRect(0, 0, 4, 64);
  g.fillRect(252, 0, 4, 64);
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(60,40,20,0)');
  gr.addColorStop(1, 'rgba(60,40,20,0.3)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 64);
  return finish(c, true, false);
}

/** Yard paving: worn concrete slabs with painted container slots (white) and lane lines (yellow). World uv: 96 m. */
function yardTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#7c7a76';
  g.fillRect(0, 0, 512, 512);
  const rnd = new Rng(91);
  for (let i = 0; i < 4000; i++) {
    const v = 100 + Math.floor(rnd.next() * 40);
    g.fillStyle = `rgba(${v},${v},${v - 4},0.25)`;
    g.fillRect(rnd.next() * 512, rnd.next() * 512, 2 + rnd.next() * 4, 2 + rnd.next() * 4);
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd.next() * 512;
    const y = rnd.next() * 512;
    const r = 20 + rnd.next() * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(30,28,26,0.28)');
    gr.addColorStop(1, 'rgba(30,28,26,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Slab joints every 6 m.
  g.fillStyle = 'rgba(40,38,36,0.35)';
  for (let k = 0; k < 512; k += 32) {
    g.fillRect(k, 0, 1, 512);
    g.fillRect(0, k, 512, 1);
  }
  g.fillStyle = 'rgba(225,222,210,0.55)';
  for (let y = 40; y < 512; y += 72) for (let x = 20; x < 500; x += 70) g.fillRect(x, y, 66, 2);
  g.fillStyle = 'rgba(232,186,40,0.6)';
  g.fillRect(0, 250, 512, 4);
  g.fillRect(250, 0, 4, 512);
  return finish(c);
}

/** Ripple normals for the sea: a few long swells and short chop, tiling. */
function waterNormalTexture(): THREE.CanvasTexture {
  const N = 256;
  const hgt = new Float32Array(N * N);
  const rnd = new Rng(7);
  const waves: [number, number, number, number][] = [];
  for (let i = 0; i < 14; i++) {
    const kx = Math.round((rnd.next() - 0.5) * (i < 4 ? 6 : 22));
    const ky = Math.round((rnd.next() - 0.5) * (i < 4 ? 6 : 22)) || 1;
    waves.push([kx, ky, rnd.next() * Math.PI * 2, i < 4 ? 1 : 0.35]);
  }
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let h = 0;
      for (const [kx, ky, ph, a] of waves) h += a * Math.sin(((kx * x + ky * y) / N) * Math.PI * 2 + ph);
      hgt[y * N + x] = h;
    }
  }
  const [c, g] = canvas(N, N);
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = hgt[y * N + ((x + 1) % N)]! - hgt[y * N + ((x + N - 1) % N)]!;
      const dy = hgt[((y + 1) % N) * N + x]! - hgt[((y + N - 1) % N) * N + x]!;
      const n = new THREE.Vector3(-dx * 0.35, -dy * 0.35, 1).normalize();
      const k = (y * N + x) * 4;
      img.data[k] = (n.x * 0.5 + 0.5) * 255;
      img.data[k + 1] = (n.y * 0.5 + 0.5) * 255;
      img.data[k + 2] = (n.z * 0.5 + 0.5) * 255;
      img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return finish(c, false);
}

/** Ship windows / warehouse window band: dark panes, some lit at night. */
function windowTexture(lit: boolean): THREE.CanvasTexture {
  const [c, g] = canvas(128, 32);
  g.fillStyle = '#e8e6e0';
  g.fillRect(0, 0, 128, 32);
  const rnd = new Rng(17);
  for (let x = 4; x < 124; x += 10) {
    const on = lit && rnd.next() < 0.6;
    g.fillStyle = on ? '#ffd9a0' : '#1b2430';
    g.fillRect(x, 10, 7, 12);
  }
  return finish(c);
}

export function buildHarbour(
  scene: THREE.Scene,
  track: Track,
  sky: SkyStyle,
  quality: QualityProfile,
  /** Street lamps along the road: they reflect in the water under the bridges too. */
  roadLamps: WetLight[],
): Harbour {
  const disp: Disp = [];
  const rng = new Rng(Math.round(track.length) + 401);
  const night = sky.lampsOn;
  const sc = quality.scenery;

  // ---- Bounds and levels.
  let minY = Infinity;
  const tb = new THREE.Box3();
  const lap: [number, number][] = [];
  for (let s = 0; s < track.length; s += 10) {
    sampleTrack(track, s, S);
    minY = Math.min(minY, S.py);
    tb.expandByPoint(new THREE.Vector3(S.px, S.py, S.pz));
    lap.push([S.px, S.pz]);
  }
  const waterY = minY - 12;
  const quayY = waterY + 2.5;
  const field = new TrackField(track, tb.min.x - 340, tb.min.z - 340, tb.max.x + 340, tb.max.z + 340, 10, 320);
  const fd = { d: 0, y: 0 };
  const roadAt = (x: number, z: number): { d: number; y: number } => {
    field.at(x, z, fd);
    return fd;
  };
  const insideLap = (x: number, z: number): boolean => {
    let inside = false;
    for (let i = 0, j = lap.length - 1; i < lap.length; j = i++) {
      const [xi, zi] = lap[i]!;
      const [xj, zj] = lap[j]!;
      if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  };
  const hash = (a: number, b: number): number => {
    const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return h - Math.floor(h);
  };
  // Land: inside the lap, the city side (west, south), and a strip along the road whose width changes in blocks.
  const cityLand = (x: number, z: number): boolean => x < tb.min.x - 160 || z > tb.max.z + 140;
  const landAt = (x: number, z: number): boolean => {
    if (cityLand(x, z) || insideLap(x, z)) return true;
    const margin = [-6, 18, 40, 70][Math.floor(hash(Math.floor(x / 140), Math.floor(z / 140)) * 4)]!;
    return roadAt(x, z).d < margin;
  };

  // ---- Land grid.
  const gx0 = Math.floor((tb.min.x - 700) / CELL) * CELL;
  const gz0 = Math.floor((tb.min.z - 700) / CELL) * CELL;
  const nx = Math.ceil((tb.max.x + 700 - gx0) / CELL);
  const nz = Math.ceil((tb.max.z + 700 - gz0) / CELL);
  const land = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) land[j * nx + i] = landAt(gx0 + (i + 0.5) * CELL, gz0 + (j + 0.5) * CELL) ? 1 : 0;
  const isLand = (i: number, j: number): boolean => {
    if (i < 0) return true;
    if (j >= nz) return true;
    if (i >= nx || j < 0) return false;
    return land[j * nx + i] === 1;
  };
  const cellOf = (x: number, z: number): [number, number] => [Math.floor((x - gx0) / CELL), Math.floor((z - gz0) / CELL)];
  const landXZ = (x: number, z: number): boolean => {
    const [i, j] = cellOf(x, z);
    return isLand(i, j);
  };

  // ---- Quays: top surface (row runs) and walls where land meets water; the far city land as two big slabs.
  {
    const pos: number[] = [];
    const nrm: number[] = [];
    const uv: number[] = [];
    const quad = (a: number[], b: number[], c: number[], d: number[], n: number[]): void => {
      for (const p of [a, b, c, a, c, d]) {
        pos.push(p[0]!, p[1]!, p[2]!);
        nrm.push(n[0]!, n[1]!, n[2]!);
        // Walls take u along their length, v up; the top world xz.
        if (n[1] === 1) uv.push(p[0]! / 96, p[2]! / 96);
        else uv.push((p[0]! + p[2]!) / 12, (p[1]! - waterY) / 12);
      }
    };
    for (let j = 0; j < nz; j++) {
      let i = 0;
      while (i < nx) {
        if (!land[j * nx + i]) {
          i++;
          continue;
        }
        const i0 = i;
        while (i < nx && land[j * nx + i]) i++;
        const x0 = gx0 + i0 * CELL;
        const x1 = gx0 + i * CELL;
        const z0 = gz0 + j * CELL;
        const z1 = z0 + CELL;
        quad([x0, quayY, z1], [x1, quayY, z1], [x1, quayY, z0], [x0, quayY, z0], [0, 1, 0]);
      }
    }
    // Far land beyond the grid (west, south).
    const FAR = 6000;
    quad([gx0 - FAR, quayY, gz0 + nz * CELL + FAR], [gx0, quayY, gz0 + nz * CELL + FAR], [gx0, quayY, gz0 - FAR], [gx0 - FAR, quayY, gz0 - FAR], [0, 1, 0]);
    quad([gx0, quayY, gz0 + nz * CELL + FAR], [gx0 + nx * CELL + FAR, quayY, gz0 + nz * CELL + FAR], [gx0 + nx * CELL + FAR, quayY, gz0 + nz * CELL], [gx0, quayY, gz0 + nz * CELL], [0, 1, 0]);
    const topGeo = new THREE.BufferGeometry();
    topGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos.splice(0), 3));
    topGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm.splice(0), 3));
    topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv.splice(0), 2));
    const yard = yardTexture();
    yard.anisotropy = 8;
    // At night the whole port glows faintly under its sodium floodlights (otherwise the yards are black between the pools).
    const topMat = new THREE.MeshStandardMaterial({ map: yard, roughness: 0.82, envMapIntensity: 0.4, emissive: night ? 0xffd2a0 : 0x000000, emissiveMap: yard, emissiveIntensity: 0.075 });
    const top = new THREE.Mesh(topGeo, topMat);
    top.receiveShadow = true;
    scene.add(top);
    disp.push(topGeo, topMat, yard);

    const lo = waterY - 4;
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        if (!land[j * nx + i]) continue;
        const x0 = gx0 + i * CELL;
        const x1 = x0 + CELL;
        const z0 = gz0 + j * CELL;
        const z1 = z0 + CELL;
        if (!isLand(i + 1, j)) quad([x1, quayY, z1], [x1, lo, z1], [x1, lo, z0], [x1, quayY, z0], [1, 0, 0]);
        if (!isLand(i - 1, j)) quad([x0, quayY, z0], [x0, lo, z0], [x0, lo, z1], [x0, quayY, z1], [-1, 0, 0]);
        if (!isLand(i, j + 1)) quad([x0, quayY, z1], [x0, lo, z1], [x1, lo, z1], [x1, quayY, z1], [0, 0, 1]);
        if (!isLand(i, j - 1)) quad([x1, quayY, z0], [x1, lo, z0], [x0, lo, z0], [x0, quayY, z0], [0, 0, -1]);
      }
    }
    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    wallGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    wallGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x5b5a57, roughness: 0.9, envMapIntensity: 0.3 });
    scene.add(new THREE.Mesh(wallGeo, wallMat));
    disp.push(wallGeo, wallMat);
  }

  // ---- Quay edges: runs of edge cells per direction, for cranes, ships, fenders and bollards.
  interface Run {
    /** Edge line position (x for +-x edges, z for +-z edges), the run's extent along it, and the water direction. */
    at: number;
    a0: number;
    a1: number;
    dx: number;
    dz: number;
  }
  const runs: Run[] = [];
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dz] of dirs) {
    const alongX = dz !== 0;
    const outer = alongX ? nz : nx;
    const inner = alongX ? nx : nz;
    for (let o = 0; o < outer; o++) {
      let k = 0;
      while (k < inner) {
        const ci = alongX ? k : o;
        const cj = alongX ? o : k;
        const edge = isLand(ci, cj) && !isLand(ci + dx, cj + dz) && ci >= 0 && ci < nx && cj >= 0 && cj < nz;
        if (!edge) {
          k++;
          continue;
        }
        const k0 = k;
        while (k < inner) {
          const ii = alongX ? k : o;
          const jj = alongX ? o : k;
          if (!(isLand(ii, jj) && !isLand(ii + dx, jj + dz))) break;
          k++;
        }
        const at = alongX ? gz0 + (o + (dz > 0 ? 1 : 0)) * CELL : gx0 + (o + (dx > 0 ? 1 : 0)) * CELL;
        const a0 = (alongX ? gx0 : gz0) + k0 * CELL;
        const a1 = (alongX ? gx0 : gz0) + k * CELL;
        runs.push({ at, a0, a1, dx, dz });
      }
    }
  }
  const edgePoint = (r: Run, a: number, out: number): [number, number] => (r.dz !== 0 ? [a, r.at + r.dz * out] : [r.at + r.dx * out, a]);

  // Bollards along every quay edge (instanced), skipped under the road.
  {
    const pts: [number, number][] = [];
    for (const r of runs) for (let a = r.a0 + 6; a < r.a1 - 3; a += 18) pts.push(edgePoint(r, a, -1.2));
    const geo = new THREE.CylinderGeometry(0.28, 0.34, 0.8, 10).translate(0, 0.4, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.6, metalness: 0.4 });
    const inst = new THREE.InstancedMesh(geo, mat, Math.max(1, pts.length));
    const m = new THREE.Matrix4();
    pts.forEach(([x, z], i) => inst.setMatrixAt(i, m.makeTranslation(x, quayY, z)));
    inst.count = pts.length;
    scene.add(inst);
    disp.push(geo, mat);
  }

  // ---- Clearance tests against the road.
  const clearOf = (pts: [number, number][], d: number): boolean => pts.every(([x, z]) => roadAt(x, z).d > d);
  const allWater = (pts: [number, number][]): boolean => pts.every(([x, z]) => !landXZ(x, z));

  // ---- Cranes and moored ships along the long quay edges.
  const containers: Box[] = [];
  const cranes: { x: number; z: number; yaw: number }[] = [];
  const ships: { x: number; z: number; yaw: number; len: number }[] = [];
  const MAX_CRANES = Math.round(14 * Math.max(0.6, sc));
  const sorted = [...runs].sort((a, b) => b.a1 - b.a0 - (a.a1 - a.a0));
  for (const r of sorted) {
    const len = r.a1 - r.a0;
    if (len < 140 || cranes.length >= MAX_CRANES) continue;
    // Crane frame: +x towards the water.
    const yaw = Math.atan2(-r.dz, r.dx);
    const n = Math.min(4, Math.floor((len - 40) / 46) + 1, MAX_CRANES - cranes.length);
    const span = (n - 1) * 46;
    const mid = (r.a0 + r.a1) / 2;
    const placed: { x: number; z: number }[] = [];
    for (let k = 0; k < n; k++) {
      const a = mid - span / 2 + k * 46;
      // The whole crane (legs, boom over the water, backreach, A-frame) must keep clear of the road.
      const foot: [number, number][] = [];
      for (let o = -56; o <= 60; o += 8) for (const w of [-10, 10]) foot.push(edgePoint(r, a + w, o));
      if (!clearOf(foot, 26)) continue;
      const [x, z] = edgePoint(r, a, 0);
      placed.push({ x, z });
    }
    if (placed.length < 2) continue;
    for (const p of placed) cranes.push({ ...p, yaw });
    // A ship alongside, under the booms.
    if (ships.length < 4 && len >= 200) {
      const sl = Math.min(len - 20, rng.range(170, 230));
      const beamW = 32;
      const off = 3 + beamW / 2;
      const hull: [number, number][] = [];
      for (let a = -sl / 2; a <= sl / 2; a += 10) for (const w of [-beamW / 2, 0, beamW / 2]) hull.push(edgePoint(r, mid + a, off + w));
      if (allWater(hull) && clearOf(hull, 26)) {
        const [x, z] = edgePoint(r, mid, off);
        // Ship frame: +x towards the bow, along the quay.
        ships.push({ x, z, yaw: r.dz !== 0 ? 0 : Math.PI / 2, len: sl });
      }
    }
  }
  // Ships at anchor offshore (open water, well away from the road).
  for (let k = 0, tries = 0; k < 3 && tries < 200; tries++) {
    const ang = rng.range(0, Math.PI * 2);
    const rad = rng.range(420, 900);
    const cx = (tb.min.x + tb.max.x) / 2 + Math.cos(ang) * (rad + (tb.max.x - tb.min.x) / 2);
    const cz = (tb.min.z + tb.max.z) / 2 + Math.sin(ang) * (rad + (tb.max.z - tb.min.z) / 2);
    const yaw = rng.range(0, Math.PI);
    const sl = rng.range(150, 220);
    const pts: [number, number][] = [];
    for (let a = -sl / 2; a <= sl / 2; a += 20) for (const w of [-18, 18]) pts.push([cx + Math.cos(yaw) * a - Math.sin(yaw) * w, cz - Math.sin(yaw) * a - Math.cos(yaw) * w]);
    if (!allWater(pts) || !clearOf(pts, 120)) continue;
    if (ships.some((s) => Math.hypot(s.x - cx, s.z - cz) < 260)) continue;
    ships.push({ x: cx, z: cz, yaw, len: sl });
    k++;
  }

  const lightsRed: THREE.Vector3[] = [];
  const lightsWhite: { p: THREE.Vector3; pool: boolean }[] = [];
  const lightsWarm: THREE.Vector3[] = [];

  // Crane meshes (one instanced draw) and their lights.
  if (cranes.length) {
    const geo = craneGeometry();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 });
    const inst = new THREE.InstancedMesh(geo, mat, cranes.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    cranes.forEach((c, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw);
      m.compose(new THREE.Vector3(c.x, quayY, c.z), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, m);
      for (const p of CRANE_RED) lightsRed.push(new THREE.Vector3(...p).applyMatrix4(m));
      for (const p of CRANE_FLOOD) lightsWhite.push({ p: new THREE.Vector3(...p).applyMatrix4(m), pool: true });
    });
    inst.castShadow = true;
    scene.add(inst);
    disp.push(geo, mat);
  }

  // Ships: hull, accommodation block, funnel; containers on deck; deck and mast lights.
  {
    const parts: THREE.BufferGeometry[] = [];
    const winParts: THREE.BufferGeometry[] = [];
    const hullCols = [0x1f2a36, 0x5d1d1d, 0x1d3a2a, 0x23262b];
    for (const sh of ships) {
      const L = sh.len;
      const B = 32;
      const hullCol = new THREE.Color(hullCols[rng.int(hullCols.length)]!);
      const shape = new THREE.Shape();
      // Plan outline (x along, y = across): square stern, parallel body, a rounded bow.
      shape.moveTo(-L / 2, -B / 2 + 2);
      shape.lineTo(-L / 2 + 3, -B / 2);
      shape.lineTo(L / 2 - 45, -B / 2);
      shape.bezierCurveTo(L / 2 - 15, -B / 2, L / 2, -6, L / 2, 0);
      shape.bezierCurveTo(L / 2, 6, L / 2 - 15, B / 2, L / 2 - 45, B / 2);
      shape.lineTo(-L / 2 + 3, B / 2);
      shape.lineTo(-L / 2, B / 2 - 2);
      shape.closePath();
      const hull = new THREE.ExtrudeGeometry(shape, { depth: 15, bevelEnabled: false, curveSegments: 10 });
      // Shape plane (x, y) -> (x, z); extrusion along +z -> down, then lift so the deck sits at +12.
      hull.rotateX(Math.PI / 2).translate(0, 12, 0);
      const local: THREE.BufferGeometry[] = [paint(flat(hull), hullCol)];
      hull.dispose();
      const boot = new THREE.ExtrudeGeometry(shape, { depth: 1.4, bevelEnabled: false, curveSegments: 10 });
      boot.rotateX(Math.PI / 2).scale(1.004, 1, 1.02).translate(0, 0.6, 0);
      local.push(paint(flat(boot), new THREE.Color(0x8a2a22)));
      boot.dispose();
      // Accommodation block at the stern, bridge wings, funnel.
      const ax0 = -L / 2 + 6;
      const ax1 = ax0 + 16;
      local.push(block(ax0, 12, -B * 0.38, ax1, 34, B * 0.38, WHITE));
      local.push(block(ax0 + 2, 34, -B / 2, ax1 - 4, 36.5, B / 2, WHITE));
      local.push(block(ax0 - 4, 30, -2.5, ax0 + 1, 42, 2.5, new THREE.Color(rng.chance(0.5) ? 0x1d4fa8 : 0xc7652a)));
      for (let y = 15; y < 34; y += 3.2) {
        const w = block(ax1 + 0.05, y, -B * 0.34, ax1 + 0.15, y + 1.4, B * 0.34, WHITE);
        winParts.push(w.applyMatrix4(new THREE.Matrix4().makeRotationY(sh.yaw).setPosition(sh.x, waterY, sh.z)));
      }
      const mm = new THREE.Matrix4().makeRotationY(sh.yaw).setPosition(sh.x, waterY, sh.z);
      for (const g of local) parts.push(flat(g).applyMatrix4(mm));
      // Containers on deck: bays from the accommodation to the bow, rows across, tiers.
      for (let a = ax1 + 4; a < L / 2 - 30; a += 12.8) {
        const halfB = a > L / 2 - 60 ? B / 2 - 6 : B / 2 - 2;
        for (let w = -halfB + 1.3; w <= halfB - 1.3; w += 2.55) {
          const tiers = rng.int(5) + (rng.chance(0.2) ? 0 : 1);
          const col = CONTAINER_COLS[rng.int(CONTAINER_COLS.length)]!;
          for (let t = 0; t < tiers; t++) {
            const p = new THREE.Vector3(a, 12 + 1.3 + t * 2.6, w).applyMatrix4(mm);
            containers.push({ x: p.x, y: p.y, z: p.z, yaw: sh.yaw, color: t === tiers - 1 ? col : CONTAINER_COLS[rng.int(CONTAINER_COLS.length)]! });
          }
        }
      }
      // Lights: mast top (white), deck lights, side lights.
      lightsWhite.push({ p: new THREE.Vector3(ax0 + 8, 40, 0).applyMatrix4(mm), pool: false });
      lightsWhite.push({ p: new THREE.Vector3(L / 2 - 8, 22, 0).applyMatrix4(mm), pool: false });
      for (let a = ax1 + 20; a < L / 2 - 20; a += 40) lightsWarm.push(new THREE.Vector3(a, 28, 0).applyMatrix4(mm));
      lightsRed.push(new THREE.Vector3(ax0 + 8, 36.8, -B / 2).applyMatrix4(mm));
    }
    if (parts.length) {
      const geo = mergeGeometries(parts)!;
      for (const p of parts) p.dispose();
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      scene.add(mesh);
      disp.push(geo, mat);
    }
    if (winParts.length) {
      const geo = mergeGeometries(winParts)!;
      for (const p of winParts) p.dispose();
      const tex = windowTexture(night);
      tex.wrapS = THREE.RepeatWrapping;
      const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: night ? 0.9 : 0, roughness: 0.4 });
      scene.add(new THREE.Mesh(geo, mat));
      disp.push(geo, mat, tex);
    }
  }

  // ---- Container yards and warehouses on the land near the circuit.
  const blocked = (x: number, z: number): boolean =>
    cranes.some((c) => Math.abs((x - c.x) * Math.cos(c.yaw) - (z - c.z) * Math.sin(c.yaw)) < 45 && Math.hypot(x - c.x, z - c.z) < 70);
  const warehouses: THREE.BufferGeometry[] = [];
  const masts: { x: number; z: number }[] = [];
  const BX = 112;
  const BZ = 30;
  for (let z = tb.min.z - 300; z < tb.max.z + 300; z += BZ) {
    for (let x = tb.min.x - 340; x < tb.max.x + 340; x += BX) {
      const cx = x + BX / 2;
      const cz = z + BZ / 2;
      const corners: [number, number][] = [[x + 4, z + 4], [x + BX - 4, z + 4], [x + 4, z + BZ - 4], [x + BX - 4, z + BZ - 4], [cx, cz]];
      if (!corners.every(([a, b]) => landXZ(a, b))) continue;
      if (corners.some(([a, b]) => blocked(a, b))) continue;
      const near = Math.min(...corners.map(([a, b]) => roadAt(a, b).d));
      if (near < 16) continue;
      // Within reach of the road the stacks stay under the deck.
      const roadY = Math.min(...corners.map(([a, b]) => roadAt(a, b).y));
      const cap = near < 40 ? Math.floor((roadY - quayY - 3.5) / 2.6) : 5;
      if (cap < 1) continue;
      if (rng.chance(0.18) && near > 30 && cap >= 4) {
        // Warehouse: a long shed with a shallow ridge.
        const h = rng.range(10, 14);
        const col = new THREE.Color([0x8b9198, 0x6f7b86, 0xa9a49a, 0x5f6b5e][rng.int(4)]!);
        warehouses.push(block(x + 6, quayY, z + 3, x + BX - 6, quayY + h, z + BZ - 3, col));
        warehouses.push(block(x + 6, quayY + h, cz - 3, x + BX - 6, quayY + h + 1.6, cz + 3, col.clone().multiplyScalar(0.8)));
        continue;
      }
      // 8 bays of 40 ft along x, 6 rows across, random tiers.
      const fill = rng.range(0.55, 0.95);
      for (let b = 0; b < 8; b++) {
        for (let r = 0; r < 6; r++) {
          if (rng.next() > fill) continue;
          const tiers = Math.min(cap, 1 + rng.int(4));
          const px = x + 8 + b * 12.6 + 6.1;
          const pz = z + 6 + r * 2.9;
          for (let t = 0; t < tiers; t++) {
            containers.push({ x: px, y: quayY + 1.3 + t * 2.6, z: pz, yaw: 0, color: CONTAINER_COLS[rng.int(CONTAINER_COLS.length)]! });
          }
        }
      }
      if (rng.chance(0.5)) masts.push({ x: x + 2, z: z + BZ - 2 });
    }
  }
  // Masts along the quay edges too (they light the berths), clear of the cranes and the road.
  for (const r of runs) {
    for (let a = r.a0 + 30; a < r.a1 - 10; a += 90) {
      const [x, z] = edgePoint(r, a, -14);
      if (blocked(x, z) || roadAt(x, z).d < 14) continue;
      masts.push({ x, z });
    }
  }

  if (warehouses.length) {
    const geo = mergeGeometries(warehouses.map(flat))!;
    for (const g of warehouses) g.dispose();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.3 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    disp.push(geo, mat);
  }

  // Containers: one instanced draw.
  if (containers.length) {
    const geo = new THREE.BoxGeometry(12.19, 2.59, 2.44);
    const tex = containerTexture();
    tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, metalness: 0.3, envMapIntensity: 0.5, emissive: night ? 0xffe2b8 : 0x000000, emissiveIntensity: 0.13 });
    // The night glow takes each box's own colour.
    if (night) mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;');
    };
    const inst = new THREE.InstancedMesh(geo, mat, containers.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    const one = new THREE.Vector3(1, 1, 1);
    containers.forEach((c, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.yaw);
      inst.setMatrixAt(i, m.compose(new THREE.Vector3(c.x, c.y, c.z), q, one));
      inst.setColorAt(i, col.set(c.color).multiplyScalar(rng.range(0.85, 1.1)));
    });
    inst.castShadow = true;
    inst.receiveShadow = true;
    scene.add(inst);
    disp.push(geo, tex, mat);
  }

  // Floodlight masts: a pole and a ring head with six lamps.
  if (masts.length) {
    const H = 32;
    const geo = mergeGeometries([
      paint(new THREE.CylinderGeometry(0.22, 0.4, H, 8).translate(0, H / 2, 0), DARK),
      paint(new THREE.CylinderGeometry(2.2, 2.2, 0.35, 12, 1, true).translate(0, H, 0), DARK),
      ...[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 6) * Math.PI * 2;
        return paint(new THREE.BoxGeometry(0.9, 0.5, 0.7).translate(Math.cos(a) * 2.2, H - 0.4, Math.sin(a) * 2.2), new THREE.Color(night ? 0xfff1d0 : 0x9aa0a6));
      }),
    ])!;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.4, emissive: night ? 0x302010 : 0x000000 });
    const inst = new THREE.InstancedMesh(geo, mat, masts.length);
    const m = new THREE.Matrix4();
    masts.forEach((p, i) => {
      inst.setMatrixAt(i, m.makeTranslation(p.x, quayY, p.z));
      lightsWarm.push(new THREE.Vector3(p.x, quayY + H - 0.6, p.z));
    });
    scene.add(inst);
    disp.push(geo, mat);
  }

  // ---- Sea.
  const waterNrm = waterNormalTexture();
  waterNrm.repeat.set(12000 / 90, 12000 / 90);
  const waterMat = new THREE.MeshStandardMaterial({
    color: night ? 0x05090d : 0x16232b,
    roughness: 0.12,
    metalness: 0.1,
    normalMap: waterNrm,
    normalScale: new THREE.Vector2(0.28, 0.28),
    envMapIntensity: night ? 0.9 : 1.1,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000).rotateX(-Math.PI / 2), waterMat);
  water.position.set((tb.min.x + tb.max.x) / 2, waterY, (tb.min.z + tb.max.z) / 2);
  water.receiveShadow = true;
  scene.add(water);
  disp.push(water.geometry, waterMat, waterNrm);

  // ---- City skyline on the land behind the port.
  const spots: { x: number; z: number; h: number; w: number; d: number }[] = [];
  for (let i = 0, tries = 0; i < Math.round(70 * sc) && tries < 3000; tries++) {
    const x = rng.range(tb.min.x - 2200, tb.max.x + 1400);
    const z = rng.range(tb.min.z - 1200, tb.max.z + 2400);
    if (!cityLand(x, z) || roadAt(x, z).d < 600) continue;
    const w = rng.range(24, 46);
    spots.push({ x, z, h: rng.range(90, 320), w, d: w * rng.range(0.7, 1.3) });
    i++;
  }
  const roofs = addTowers(scene, rng, spots, quayY, night ? 0.3 : 0.04, night ? 1.1 : 0.1, disp);
  if (night) addBeacons(scene, roofs, disp);

  // ---- Lights after dusk: glows, pools on the quay, red warning lights blinking, reflections on the water.
  let redGlow: THREE.Points | null = null;
  let streaks: ReturnType<typeof addWetStreaks> | null = null;
  if (night) {
    const dot = haloTexture();
    disp.push(dot);
    const glow = (pts: THREE.Vector3[], color: THREE.Color, size: number): THREE.Points | null => {
      if (!pts.length) return null;
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const c = new Float32Array(pts.length * 3);
      for (let i = 0; i < pts.length; i++) color.toArray(c, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const m = new THREE.PointsMaterial({ map: dot, size, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const p = new THREE.Points(g, m);
      scene.add(p);
      disp.push(g, m);
      return p;
    };
    // These sprites are the lamps themselves (the masts and cranes carry no lit lens), so they are lamp-sized: as big
    // glows they read as round discs from across the water (user).
    const warmCol = new THREE.Color(0xffc27a).multiplyScalar(2.2);
    const whiteCol = new THREE.Color(0xf2f4ff).multiplyScalar(2.4);
    glow(lightsWarm, warmCol, 2.2);
    glow(lightsWhite.map((l) => l.p), whiteCol, 1.8);
    redGlow = glow(lightsRed, new THREE.Color(0xff2a1a).multiplyScalar(3), 1.4);
    // Pools of light on the quay under the masts and the crane floodlights.
    const poolPts = [...lightsWarm.filter((p) => landXZ(p.x, p.z)), ...lightsWhite.filter((l) => l.pool && landXZ(l.p.x, l.p.z)).map((l) => l.p)];
    if (poolPts.length) {
      const pg = new THREE.PlaneGeometry(56, 56).rotateX(-Math.PI / 2);
      const pm = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0xffc98a).multiplyScalar(0.42), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
      const pools = new THREE.InstancedMesh(pg, pm, poolPts.length);
      const m = new THREE.Matrix4();
      poolPts.forEach((p, i) => pools.setMatrixAt(i, m.makeTranslation(p.x, quayY + 0.05, p.z)));
      pools.renderOrder = 1;
      scene.add(pools);
      disp.push(pg, pm);
    }
    // Reflections: every light near the water, plus the road lamps (under the bridges).
    const wl: WetLight[] = [];
    const add = (p: THREE.Vector3, color: THREE.Color): void => {
      const foot = new THREE.Vector3(p.x, waterY, p.z);
      wl.push({ pos: p, foot, normal: new THREE.Vector3(0, 1, 0), color, center: foot, right: new THREE.Vector3(1, 0, 0), halfWidth: 1e5 });
    };
    const nearWater = (p: THREE.Vector3): boolean => {
      for (const [dx, dz] of [[0, 0], [60, 0], [-60, 0], [0, 60], [0, -60]] as const) if (!landXZ(p.x + dx, p.z + dz)) return true;
      return false;
    };
    for (const p of lightsWarm) if (nearWater(p)) add(p, new THREE.Color(0xffb35a).multiplyScalar(0.9));
    for (const l of lightsWhite) if (nearWater(l.p)) add(l.p, new THREE.Color(0xe8eeff).multiplyScalar(0.8));
    for (const p of lightsRed) if (nearWater(p)) add(p, new THREE.Color(0xff3020).multiplyScalar(0.3));
    for (const l of roadLamps) if (!landXZ(l.pos.x, l.pos.z)) add(l.pos, new THREE.Color(0xffc98a).multiplyScalar(0.7));
    if (wl.length) {
      streaks = addWetStreaks(scene, wl, WATER_STREAKS);
      disp.push(streaks);
    }
  }

  return {
    waterY,
    groundAt: (x, z) => (landXZ(x, z) ? quayY : waterY - 0.9),
    update(time: number) {
      waterNrm.offset.set((time * 0.006) % 1, (time * 0.004) % 1);
      streaks?.update(time);
      if (redGlow) {
        // Aviation warning lights: slow blink, all in step like a real port.
        const on = time % 1.6 < 0.9;
        (redGlow.material as THREE.PointsMaterial).opacity = on ? 1 : 0.12;
      }
    },
    dispose() {
      for (const d of disp) d.dispose();
    },
  };
}
