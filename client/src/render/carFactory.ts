import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CarId } from '@apex/shared';
import { carFontsReady, grilleTexture, plateTexture } from './carTextures';

/** A renderable car. Forward is -Z, right +X, up +Y; origin at ground level between the axles. */
export interface CarModel {
  root: THREE.Group;
  /** Child that carries body lean (pitch/roll) without moving the wheels' contact. */
  body: THREE.Group;
  wheels: THREE.Object3D[];
  /** Pivots for steering the front wheels. */
  steer: THREE.Object3D[];
  wheelRadius: number;
  paint: THREE.MeshPhysicalMaterial;
  tail: THREE.MeshBasicMaterial;
  flames: THREE.Mesh[];
  /** Local positions of the rear wheels' contact patches (for smoke/sparks/trails). */
  rearContacts: THREE.Vector3[];
  exhausts: THREE.Vector3[];
  setColor(hex: number): void;
  setGhost(on: boolean): void;
  dispose(): void;
}

export interface CarFactory {
  create(id: CarId, color: number): CarModel;
}

// ---------------------------------------------------------------------------------------------
// Designs. The body is a loft of cross-sections along the car; each key gives, at fraction t of
// the length (0 = nose, 1 = tail): bottom height, shoulder (beltline) height, centre-top height
// and half width. Wheel arches and fender flares are added on top of the keys.
// ---------------------------------------------------------------------------------------------

type BodyKey = [t: number, yb: number, ys: number, yt: number, hw: number];
/** Greenhouse keys: t, roof height, half width at the base, half width of the roof. */
type GlassKey = [t: number, roofY: number, bw: number, rw: number];
type Wing = 'lip' | 'duck' | 'roof' | 'gt' | 'big';
type Livery = 'twotone' | 'twin' | 'blade' | 'muscle' | 'pin' | 'chevron';
/** Headlight signature: twin projectors, slim swept unit, halo rings, round pair, LED slit, chevron DRL. */
type HeadStyle = 'twin' | 'slim' | 'rings' | 'round' | 'slit' | 'arrow';
/** Tail lamp signature: stacked bars, thin full-width bar, quad rounds, segmented panel, light line, chevrons. */
type TailStyle = 'bars' | 'thin' | 'quad' | 'segments' | 'line' | 'chevron';

interface Design {
  length: number;
  /** Moves the body rearward relative to the axles (front overhang shorter). */
  shift: number;
  wheelR: number;
  wheelBase: number;
  track: number;
  tireW: number;
  flare: number;
  fenderLift: number;
  body: BodyKey[];
  glass: GlassKey[];
  /** t range of the painted roof panel. */
  roof: [number, number];
  wing: Wing;
  splitter: number;
  vents?: boolean;
  scoop?: boolean;
  fin?: boolean;
  intakes?: boolean;
  fenderVents?: boolean;
  rim: number;
  spokes: number;
  caliper: number;
  livery: Livery;
  number: string;
  head: number;
  headStyle: HeadStyle;
  tailStyle: TailStyle;
  /** Name on the licence plates. */
  plate: string;
}

const DESIGNS: Record<CarId, Design> = {
  // Compact hot hatch: short nose, tall glasshouse, roof spoiler.
  rookie: {
    length: 4.05, shift: -0.04, wheelR: 0.33, wheelBase: 2.44, track: 1.56, tireW: 0.24, flare: 0.04, fenderLift: 0,
    body: [[0, 0.16, 0.5, 0.55, 0.74], [0.04, 0.15, 0.62, 0.68, 0.84], [0.2, 0.17, 0.7, 0.78, 0.86], [0.33, 0.17, 0.76, 0.86, 0.87],
      [0.6, 0.17, 0.82, 0.9, 0.87], [0.85, 0.19, 0.86, 0.92, 0.86], [0.96, 0.24, 0.86, 0.9, 0.82], [1, 0.32, 0.82, 0.84, 0.76]],
    glass: [[0.31, 0.86, 0.78, 0.6], [0.47, 1.32, 0.76, 0.62], [0.76, 1.3, 0.74, 0.6], [0.94, 0.92, 0.72, 0.58]],
    roof: [0.465, 0.78], wing: 'roof', splitter: 0.03,
    rim: 0xc9cdd6, spokes: 6, caliper: 0x3a3d45, livery: 'twotone', number: '11', head: 0.3, headStyle: 'twin', tailStyle: 'bars', plate: 'ROOKIE',
  },
  // Front-engine GT: long hood, fastback, ducktail.
  sprinter: {
    length: 4.4, shift: 0.06, wheelR: 0.34, wheelBase: 2.6, track: 1.64, tireW: 0.27, flare: 0.06, fenderLift: 0.02,
    body: [[0, 0.14, 0.46, 0.5, 0.78], [0.04, 0.13, 0.58, 0.62, 0.88], [0.2, 0.15, 0.66, 0.7, 0.9], [0.4, 0.15, 0.74, 0.82, 0.92],
      [0.6, 0.15, 0.78, 0.86, 0.92], [0.82, 0.16, 0.82, 0.9, 0.91], [0.95, 0.22, 0.86, 0.95, 0.88], [1, 0.32, 0.84, 0.9, 0.8]],
    glass: [[0.39, 0.8, 0.8, 0.6], [0.53, 1.24, 0.76, 0.58], [0.66, 1.24, 0.74, 0.56], [0.9, 0.93, 0.72, 0.56]],
    roof: [0.52, 0.67], wing: 'duck', splitter: 0.06, vents: true,
    rim: 0x4a4f5a, spokes: 5, caliper: 0xd8262e, livery: 'twin', number: '07', head: 0.36, headStyle: 'slim', tailStyle: 'thin', plate: 'SPRINTER',
  },
  // Widebody tuner coupe: big flares, GT wing on uprights, louvred hood.
  drifter: {
    length: 4.5, shift: 0, wheelR: 0.35, wheelBase: 2.62, track: 1.74, tireW: 0.3, flare: 0.11, fenderLift: 0.03,
    body: [[0, 0.13, 0.5, 0.54, 0.8], [0.04, 0.12, 0.6, 0.66, 0.9], [0.2, 0.14, 0.68, 0.74, 0.9], [0.37, 0.14, 0.74, 0.82, 0.9],
      [0.6, 0.14, 0.78, 0.86, 0.9], [0.84, 0.15, 0.8, 0.88, 0.89], [0.97, 0.2, 0.8, 0.87, 0.86], [1, 0.3, 0.78, 0.82, 0.8]],
    glass: [[0.36, 0.8, 0.78, 0.6], [0.5, 1.27, 0.74, 0.6], [0.68, 1.27, 0.72, 0.58], [0.88, 0.89, 0.7, 0.56]],
    roof: [0.49, 0.69], wing: 'gt', splitter: 0.14, vents: true, fenderVents: true,
    rim: 0xb58a3c, spokes: 6, caliper: 0xf2c230, livery: 'blade', number: '26', head: 0.34, headStyle: 'rings', tailStyle: 'quad', plate: 'DRIFTER',
  },
  // Muscle GT: tall, broad shoulders, hood scoop, ducktail.
  bruiser: {
    length: 4.75, shift: 0.05, wheelR: 0.4, wheelBase: 2.84, track: 1.86, tireW: 0.34, flare: 0.1, fenderLift: 0.02,
    body: [[0, 0.17, 0.62, 0.66, 0.84], [0.04, 0.16, 0.74, 0.78, 0.94], [0.2, 0.18, 0.82, 0.88, 0.96], [0.38, 0.18, 0.88, 0.96, 0.97],
      [0.6, 0.18, 0.9, 0.98, 0.97], [0.84, 0.2, 0.92, 1.0, 0.96], [0.96, 0.26, 0.94, 1.02, 0.92], [1, 0.36, 0.9, 0.96, 0.86]],
    glass: [[0.37, 0.94, 0.82, 0.64], [0.5, 1.42, 0.78, 0.62], [0.66, 1.42, 0.76, 0.6], [0.88, 1.02, 0.74, 0.6]],
    roof: [0.49, 0.67], wing: 'duck', splitter: 0.08, scoop: true,
    rim: 0x1c1d22, spokes: 5, caliper: 0xff7a1a, livery: 'muscle', number: '88', head: 0.4, headStyle: 'round', tailStyle: 'segments', plate: 'BRUISER',
  },
  // Mid-engine supercar: cab-forward, low nose, side intakes.
  phantom: {
    length: 4.6, shift: 0.1, wheelR: 0.35, wheelBase: 2.7, track: 1.72, tireW: 0.3, flare: 0.08, fenderLift: 0.02,
    body: [[0, 0.13, 0.44, 0.46, 0.8], [0.04, 0.12, 0.52, 0.56, 0.9], [0.2, 0.14, 0.6, 0.62, 0.92], [0.3, 0.14, 0.64, 0.68, 0.93],
      [0.55, 0.14, 0.7, 0.78, 0.95], [0.8, 0.15, 0.74, 0.84, 0.95], [0.95, 0.2, 0.76, 0.86, 0.92], [1, 0.3, 0.72, 0.8, 0.84]],
    glass: [[0.28, 0.68, 0.78, 0.52], [0.42, 1.14, 0.7, 0.52], [0.54, 1.14, 0.66, 0.5], [0.8, 0.84, 0.58, 0.44]],
    roof: [0.41, 0.55], wing: 'lip', splitter: 0.08, intakes: true,
    rim: 0x7d838f, spokes: 10, caliper: 0xe8e8ea, livery: 'pin', number: '00', head: 0.3, headStyle: 'slit', tailStyle: 'line', plate: 'PHANTOM',
  },
  // Hypercar: very low, bubble canopy, shark fin, big wing.
  apex: {
    length: 4.8, shift: 0.1, wheelR: 0.36, wheelBase: 2.82, track: 1.78, tireW: 0.32, flare: 0.1, fenderLift: 0.02,
    body: [[0, 0.12, 0.4, 0.4, 0.82], [0.04, 0.11, 0.48, 0.46, 0.92], [0.2, 0.12, 0.56, 0.52, 0.94], [0.3, 0.12, 0.6, 0.6, 0.95],
      [0.55, 0.12, 0.66, 0.7, 0.96], [0.8, 0.13, 0.7, 0.76, 0.96], [0.95, 0.18, 0.72, 0.78, 0.94], [1, 0.28, 0.68, 0.72, 0.86]],
    glass: [[0.27, 0.6, 0.62, 0.42], [0.41, 1.06, 0.56, 0.42], [0.52, 1.06, 0.52, 0.4], [0.74, 0.76, 0.46, 0.32]],
    roof: [0.4, 0.53], wing: 'big', splitter: 0.16, fin: true, intakes: true, fenderVents: true,
    rim: 0x16171b, spokes: 10, caliper: 0x36e2ff, livery: 'chevron', number: '01', head: 0.32, headStyle: 'arrow', tailStyle: 'chevron', plate: 'APEX',
  },
};

// ---------------------------------------------------------------------------------------------
// Shape sampling
// ---------------------------------------------------------------------------------------------

const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const sstep = (e0: number, e1: number, x: number): number => {
  const u = clamp((x - e0) / (e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
};

/** Monotone cubic interpolation of column `col` of `keys` at `t` (keys sorted by column 0). */
function interp(keys: readonly (readonly number[])[], col: number, t: number): number {
  const n = keys.length;
  const k = (i: number, c: number): number => keys[i]![c]!;
  if (t <= k(0, 0)) return k(0, col);
  if (t >= k(n - 1, 0)) return k(n - 1, col);
  let i = 0;
  while (k(i + 1, 0) < t) i++;
  const slope = (a: number): number => (k(a + 1, col) - k(a, col)) / (k(a + 1, 0) - k(a, 0));
  const tan = (a: number): number => {
    if (a <= 0) return slope(0);
    if (a >= n - 1) return slope(n - 2);
    const s0 = slope(a - 1);
    const s1 = slope(a);
    return s0 * s1 <= 0 ? 0 : 2 / (1 / s0 + 1 / s1);
  };
  const h = k(i + 1, 0) - k(i, 0);
  const u = (t - k(i, 0)) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k(i, col) + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * k(i + 1, col) + (u3 - u2) * h * tan(i + 1);
}

interface Sec {
  t: number;
  z: number;
  yb: number;
  ys: number;
  yt: number;
  hw: number;
}

const archRadius = (d: Design): number => d.wheelR + 0.05;
const zAt = (d: Design, t: number): number => -d.length / 2 + t * d.length + d.shift;
const tAt = (d: Design, z: number): number => (z + d.length / 2 - d.shift) / d.length;

function section(d: Design, t: number): Sec {
  const k = d.body;
  let yb = interp(k, 1, t);
  let ys = interp(k, 2, t);
  const yt = interp(k, 3, t);
  let hw = interp(k, 4, t);
  const z = zAt(d, t);
  const archR = archRadius(d);
  for (const zA of [-d.wheelBase / 2, d.wheelBase / 2]) {
    const dz = Math.abs(z - zA);
    const bump = 1 - sstep(archR * 0.8, archR + 0.5, dz);
    hw += d.flare * bump;
    const fender = d.wheelR + archR + 0.05 + d.fenderLift;
    if (fender > ys) ys += (fender - ys) * bump;
    if (dz < archR) yb = Math.max(yb, d.wheelR + Math.sqrt(archR * archR - dz * dz));
  }
  yb = Math.min(yb, ys - 0.08);
  return { t, z, yb, ys, yt, hw };
}

/** Height of the body's top surface at lateral offset x (superellipse crown). */
function crownY(s: Sec, x: number): number {
  const xs = s.hw * 0.983;
  if (x >= xs) return s.ys;
  const th = Math.acos(Math.pow(Math.max(0, x) / xs, 1 / 0.45));
  return s.ys + (s.yt - s.ys) * Math.pow(Math.sin(th), 0.45);
}

interface GlassSec {
  z: number;
  base: number;
  roofY: number;
  bw: number;
  rw: number;
}

function glassSection(d: Design, t: number): GlassSec {
  const s = section(d, t);
  const g = d.glass;
  const bw = Math.min(interp(g, 2, t), s.hw * 0.95);
  const rw = Math.min(interp(g, 3, t), bw);
  const base = crownY(s, bw) - 0.03;
  return { z: s.z, base, roofY: Math.max(interp(g, 1, t), base + 0.012), bw, rw };
}

// ---------------------------------------------------------------------------------------------
// Loft geometry
// ---------------------------------------------------------------------------------------------

interface Ring {
  z: number;
  u: number;
  pts: [number, number][];
  vs: number[];
}

/**
 * Builds a skin through `rings` (ordered along +z). Faces go into groups chosen by `group`
 * (0 or 1); optional end caps go into group 2. Returns one geometry per group, sharing normals.
 */
function loft(rings: Ring[], opts: { caps?: boolean; group?: (i: number, j: number) => number }): THREE.BufferGeometry[] {
  const pos: number[] = [];
  const uv: number[] = [];
  const n = rings[0]!.pts.length;
  for (const r of rings) {
    for (let j = 0; j < n; j++) {
      pos.push(r.pts[j]![0], r.pts[j]![1], r.z);
      uv.push(r.u, r.vs[j]!);
    }
  }
  const idx: number[][] = [[], [], []];
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j;
      const b = (i + 1) * n + j;
      const c = (i + 1) * n + j + 1;
      const e = i * n + j + 1;
      idx[opts.group ? opts.group(i, j) : 0]!.push(a, c, b, a, e, c);
    }
  }
  if (opts.caps) {
    for (const front of [true, false]) {
      const r = rings[front ? 0 : rings.length - 1]!;
      const base = pos.length / 3;
      let cy = 0;
      for (const p of r.pts) {
        pos.push(p[0], p[1], r.z);
        uv.push(r.u, 0.125);
        cy += p[1];
      }
      pos.push(0, cy / n, r.z + (front ? -0.012 : 0.012));
      uv.push(r.u, 0.125);
      const m = base + n;
      for (let j = 0; j < n - 1; j++) {
        if (front) idx[2]!.push(m, base + j + 1, base + j);
        else idx[2]!.push(m, base + j, base + j + 1);
      }
    }
  }
  const full = new THREE.BufferGeometry();
  full.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  full.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  full.setIndex([...idx[0]!, ...idx[1]!, ...idx[2]!]);
  full.computeVertexNormals();
  return idx.map((list) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', full.getAttribute('position'));
    g.setAttribute('normal', full.getAttribute('normal'));
    g.setAttribute('uv', full.getAttribute('uv'));
    g.setIndex(list);
    return g.toNonIndexed();
  });
}

const CROWN_PTS = 9;

/** Texture v for the sides (by height) and the top (by distance from the centre line). */
interface UvMap {
  ysMax: number;
  hwMax: number;
}
const vSide = (m: UvMap, y: number): number => 0.25 * clamp(y / m.ysMax, 0, 1);
const vTop = (m: UvMap, x: number): number => 0.25 + 0.25 * (1 - clamp(x / m.hwMax, 0, 1));

function bodyRing(s: Sec, m: UvMap): Ring {
  const right: [number, number][] = [
    [0, s.yb],
    [s.hw * 0.9, s.yb],
    [s.hw * 0.975, s.yb + 0.035],
  ];
  const y0 = s.yb + 0.035;
  for (const f of [0.3, 0.6, 0.85, 1]) right.push([s.hw * (0.975 + 0.025 * Math.sin(Math.PI * f * 0.9)), y0 + (s.ys - y0) * f]);
  const sideCount = right.length;
  const xs = right[sideCount - 1]![0];
  for (let k = 1; k <= CROWN_PTS; k++) {
    const th = (k / CROWN_PTS) * (Math.PI / 2);
    right.push([k === CROWN_PTS ? 0 : xs * Math.pow(Math.cos(th), 0.45), s.ys + (s.yt - s.ys) * Math.pow(Math.sin(th), 0.45)]);
  }
  const vs = right.map(([x, y], i) => (i < sideCount ? vSide(m, y) : vTop(m, x)));
  const pts = [...right];
  const vAll = [...vs];
  for (let i = right.length - 2; i >= 0; i--) {
    pts.push([-right[i]![0], right[i]![1]]);
    vAll.push(1 - vs[i]!);
  }
  return { z: s.z, u: s.t, pts, vs: vAll };
}

function shrinkRing(r: Ring, k: number, dz: number): Ring {
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of r.pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  const cy = (lo + hi) / 2;
  return { z: r.z + dz, u: r.u, vs: r.vs, pts: r.pts.map(([x, y]) => [x * k, cy + (y - cy) * k]) };
}

function glassRing(gs: GlassSec, t: number, hwAt: number, m: UvMap): Ring {
  const h = gs.roofY - gs.base;
  const q = clamp(h / 0.2, 0, 1);
  const p2y = gs.roofY - 0.045 * q;
  const right: [number, number][] = [
    [gs.bw, gs.base],
    [gs.bw * 0.5 + gs.rw * 0.5 + 0.03 * q, gs.base + (p2y - gs.base) * 0.55],
    [gs.rw, p2y],
    [gs.rw * 0.72, gs.roofY - 0.014 * q],
    [gs.rw * 0.36, gs.roofY - 0.003 * q],
    [0, gs.roofY],
  ];
  const map: UvMap = { ysMax: m.ysMax, hwMax: Math.max(m.hwMax, hwAt) };
  const vs = right.map(([x]) => vTop(map, x));
  const pts = [...right];
  const vAll = [...vs];
  for (let i = right.length - 2; i >= 0; i--) {
    pts.push([-right[i]![0], right[i]![1]]);
    vAll.push(1 - vs[i]!);
  }
  return { z: gs.z, u: t, pts, vs: vAll };
}

// ---------------------------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------------------------

type PartMat = 'livery' | 'paint' | 'glass' | 'dark' | 'gloss' | 'head' | 'tail' | 'metal' | 'lens' | 'amber' | 'rev' | 'grille' | 'plate' | 'cabin';

class PartList {
  readonly lists = new Map<PartMat, THREE.BufferGeometry[]>();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();

  add(mat: PartMat, geo: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): void {
    this.e.set(rx, ry, rz, 'YXZ');
    this.q.setFromEuler(this.e);
    this.m.compose(new THREE.Vector3(x, y, z), this.q, new THREE.Vector3(1, 1, 1));
    geo.applyMatrix4(this.m);
    const g = geo.index ? geo.toNonIndexed() : geo;
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    let l = this.lists.get(mat);
    if (!l) this.lists.set(mat, (l = []));
    l.push(g);
  }

  box(mat: PartMat, w: number, h: number, l: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): void {
    this.add(mat, new THREE.BoxGeometry(w, h, l), x, y, z, rx, ry, rz);
  }

  /** A box whose faces tile a repeating texture every `cell` metres (grille mesh). */
  tiledBox(mat: PartMat, w: number, h: number, l: number, x: number, y: number, z: number, cell: number): void {
    this.add(mat, tiled(w, h, l, cell), x, y, z);
  }

  merged(): Map<PartMat, THREE.BufferGeometry> {
    const out = new Map<PartMat, THREE.BufferGeometry>();
    for (const [k, list] of this.lists) {
      const g = mergeGeometries(list, false);
      if (g) out.set(k, g);
      for (const part of list) part.dispose();
    }
    return out;
  }
}

/** Thin airfoil along X (span), chord along +Z with the leading edge at z = 0. */
function airfoil(span: number, chord: number, thick: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    const y = thick * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.7)), 0.8) * (1 - x * 0.35);
    if (i === 0) shape.moveTo(0, 0);
    else shape.lineTo(x * chord, y);
  }
  for (let i = N - 1; i > 0; i--) {
    const x = i / N;
    shape.lineTo(x * chord, -thick * 0.35 * Math.sin(Math.PI * x));
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: span, bevelEnabled: false, curveSegments: 1 });
  geo.rotateY(-Math.PI / 2);
  geo.translate(span / 2, 0, 0);
  return geo;
}

/** A flat plate from a 2D outline in the (z, y) plane, extruded across X. */
function sidePlate(outline: [number, number][], thick: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(z, y)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.rotateY(-Math.PI / 2);
  geo.translate(thick / 2, 0, 0);
  return geo;
}

interface BuiltDesign {
  geos: Map<PartMat, THREE.BufferGeometry>;
  exhausts: THREE.Vector3[];
  uv: UvMap;
  ysAt: (t: number) => number;
  wheel: WheelGeo;
}

/** Box geometry whose faces tile a repeating texture every `cell` metres. */
function tiled(w: number, h: number, l: number, cell: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, l);
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / cell), uv.getY(i) * (h / cell));
  return g;
}

function buildDesign(d: Design): BuiltDesign {
  const parts = new PartList();
  const L = d.length;
  const archR = archRadius(d);

  // Stations: uniform plus a pair either side of each arch edge so the cut-out is crisp.
  const ts: number[] = [];
  for (let i = 0; i <= 84; i++) ts.push(i / 84);
  for (const zA of [-d.wheelBase / 2, d.wheelBase / 2]) {
    for (const e of [-archR, archR]) for (const o of [-0.004, 0.004]) ts.push(tAt(d, zA + e + o));
  }
  ts.sort((a, b) => a - b);
  const stations = ts.filter((t, i) => t >= 0 && t <= 1 && (i === 0 || t - ts[i - 1]! > 0.0005));
  const secs = stations.map((t) => section(d, t));
  const uv: UvMap = { ysMax: Math.max(...secs.map((s) => s.ys)), hwMax: Math.max(...secs.map((s) => s.hw)) };

  // Body skin with rounded ends.
  const rings = secs.map((s) => bodyRing(s, uv));
  const first = rings[0]!;
  const last = rings[rings.length - 1]!;
  const skin = loft(
    [shrinkRing(first, 0.84, -0.05), shrinkRing(first, 0.95, -0.025), ...rings, shrinkRing(last, 0.95, 0.025), shrinkRing(last, 0.84, 0.05)],
    { caps: true },
  );
  parts.add('livery', skin[0]!);
  parts.add('livery', skin[2]!);
  skin[1]!.dispose();

  // Greenhouse: glass with a painted roof panel.
  const g0 = d.glass[0]![0];
  const g1 = d.glass[d.glass.length - 1]![0];
  const gts: number[] = [];
  for (let i = 0; i <= 40; i++) gts.push(g0 + ((g1 - g0) * i) / 40);
  const gRings = gts.map((t) => glassRing(glassSection(d, t), t, section(d, t).hw, uv));
  const green = loft(gRings, {
    group: (i, j) => {
      const tm = (gts[i]! + gts[i + 1]!) / 2;
      return j >= 2 && j < 8 && tm >= d.roof[0] && tm <= d.roof[1] ? 1 : 0;
    },
  });
  parts.add('glass', green[0]!);
  parts.add('livery', green[1]!);
  green[2]!.dispose();

  // Cabin seen through the tinted glass: a dark floor over the painted crown, seat backs with headrests,
  // the dash and a steering wheel (left-hand drive).
  const cabinRings: Ring[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = g0 + ((g1 - g0) * i) / 24;
    const sc = section(d, t);
    const gs = glassSection(d, t);
    const pts: [number, number][] = [];
    for (let k = 0; k <= 8; k++) {
      const x = gs.bw * 0.98 * (1 - (2 * k) / 8);
      pts.push([x, crownY(sc, Math.abs(x)) + 0.006]);
    }
    cabinRings.push({ z: sc.z, u: t, pts, vs: pts.map(() => 0) });
  }
  const cab = loft(cabinRings, {});
  parts.add('cabin', cab[0]!);
  cab[1]!.dispose();
  cab[2]!.dispose();
  const tSeat = d.roof[0] + (d.roof[1] - d.roof[0]) * 0.55;
  const sSeat = section(d, tSeat);
  const gSeat = glassSection(d, tSeat);
  const headroom = gSeat.roofY - sSeat.yt;
  const seatX = Math.min(0.4, gSeat.bw * 0.48);
  const hb = headroom * 0.5;
  for (const sx of [-1, 1]) {
    parts.box('cabin', 0.44, hb + 0.25, 0.09, sx * seatX, sSeat.yt + (hb - 0.25) / 2, sSeat.z + 0.1, 0.2);
    parts.box('cabin', 0.24, 0.12, 0.1, sx * seatX, sSeat.yt + hb + 0.05, sSeat.z + 0.1 + Math.sin(0.2) * hb * 0.9);
  }
  const tDash = g0 + (d.roof[0] - g0) * 0.6;
  const sDash = section(d, tDash);
  const gDash = glassSection(d, tDash);
  const dashTop = Math.min(sDash.yt + 0.1, gDash.roofY - 0.04);
  parts.box('cabin', gDash.bw * 1.84, dashTop - sDash.yt + 0.1, 0.3, 0, (dashTop + sDash.yt - 0.1) / 2, sDash.z + 0.14);
  parts.add('dark', new THREE.TorusGeometry(0.15, 0.02, 6, 20), -seatX, dashTop + 0.03, sDash.z + 0.36, -0.5);
  parts.add('dark', new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12).rotateX(Math.PI / 2), -seatX, dashTop + 0.03, sDash.z + 0.37, -0.5);

  const S = (t: number): Sec => section(d, t);
  const front = S(0);
  const rear = S(1);
  const zFront = front.z - 0.062;
  const zRear = rear.z + 0.062;

  // Chassis tub fills the space between the wheels under the body.
  const tubW = d.track - d.tireW - 0.14;
  parts.box('dark', tubW, 0.34, L * 0.92, 0, 0.3, d.shift);

  // A lamp unit: local x across the car (+x = car's right), y up, `o` outwards from the unit's face; the unit is
  // centred at (cx, cy, cz), turned by `ry` about Y, and faces -Z (front, face -1) or +Z (rear, face 1).
  type Put = (mat: PartMat, geo: THREE.BufferGeometry, lx: number, ly: number, o: number, rz?: number) => void;
  const lampUnit = (cx: number, cy: number, cz: number, ry: number, face: -1 | 1): Put => (mat, geo, lx, ly, o, rz = 0) => {
    if (face < 0) geo.rotateY(Math.PI);
    const c = Math.cos(ry);
    const sn = Math.sin(ry);
    const lz = face * o;
    parts.add(mat, geo, cx + lx * c + lz * sn, cy + ly, cz - lx * sn + lz * c, 0, ry, rz);
  };
  const slab = (w: number, h: number, dep = 0.01): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, dep);
  const disc = (r: number): THREE.BufferGeometry => new THREE.CircleGeometry(r, 22);
  const ring = (r: number, tube: number): THREE.BufferGeometry => new THREE.TorusGeometry(r, tube, 6, 26);
  /** A thin bar from (x0, y0) to (x1, y1) in the unit's face plane. */
  const bar = (put: Put, mat: PartMat, x0: number, y0: number, x1: number, y1: number, thick: number, o: number): void => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    put(mat, slab(len + thick, thick, 0.008), (x0 + x1) / 2, (y0 + y1) / 2, o, Math.atan2(y1 - y0, x1 - x0));
  };

  // Front: grille (hex mesh in a gloss surround), lower intakes, licence plate, headlights, splitter.
  parts.box('gloss', front.hw * 1.12, 0.16, 0.05, 0, front.yb + 0.13, zFront + 0.03);
  parts.tiledBox('grille', front.hw * 1.05, 0.13, 0.06, 0, front.yb + 0.13, zFront + 0.02, 0.075);
  for (const sx of [-1, 1]) {
    parts.box('gloss', 0.27, 0.12, 0.05, sx * front.hw * 0.74, front.yb + 0.1, zFront + 0.04, 0, -sx * 0.25);
    parts.add('grille', tiled(0.24, 0.1, 0.06, 0.06), sx * front.hw * 0.74, front.yb + 0.1, zFront + 0.03, 0, -sx * 0.25);
  }
  const plateW = 0.52;
  const plateH = 0.112;
  const plateFace = (rear: boolean): THREE.BufferGeometry => {
    const g = new THREE.PlaneGeometry(plateW, plateH);
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (rear ? 0 : 0.5) + uv.getY(i) * 0.5);
    if (!rear) g.rotateY(Math.PI);
    return g;
  };
  const plateY = front.yb + 0.125;
  parts.box('gloss', plateW + 0.03, plateH + 0.024, 0.014, 0, plateY, zFront - 0.018);
  parts.add('plate', plateFace(false), 0, plateY, zFront - 0.026);

  for (const sx of [-1, 1]) {
    const W = d.head;
    const H = 0.085;
    // Slightly forward of the old units and turned less, so the outer end clears the fender.
    const put = lampUnit(sx * front.hw * 0.54, front.ys - 0.035, zFront + 0.018, -sx * 0.14, -1);
    const housing = (w: number, h: number): void => {
      put('gloss', slab(w + 0.08, h, 0.07), 0, 0, 0);
      put('metal', slab(w + 0.03, h - 0.022, 0.004), 0, 0, 0.036);
    };
    switch (d.headStyle) {
      case 'twin':
        housing(W, H);
        for (const k of [-1, 1]) {
          put('metal', ring(0.029, 0.007), k * W * 0.22, 0.006, 0.04);
          put('head', disc(0.021), k * W * 0.22, 0.006, 0.043);
        }
        put('head', slab(W * 0.95, 0.011), 0, -H / 2 + 0.016, 0.04);
        put('amber', slab(W * 0.14, H * 0.5, 0.008), sx * W * 0.5, 0.006, 0.039);
        break;
      case 'slim':
        housing(W, H * 0.7);
        put('head', slab(W, 0.012), 0, H * 0.35 - 0.014, 0.041);
        put('metal', ring(0.022, 0.006), -sx * W * 0.3, -0.006, 0.04);
        put('head', disc(0.016), -sx * W * 0.3, -0.006, 0.043);
        put('head', slab(W * 0.42, 0.016, 0.008), sx * W * 0.12, -0.008, 0.04);
        put('amber', slab(W * 0.12, 0.016, 0.008), sx * W * 0.46, -0.008, 0.039);
        break;
      case 'rings':
        housing(W, H);
        for (const k of [-1, 1]) {
          put('metal', disc(0.03), k * W * 0.24, 0.006, 0.038);
          put('head', ring(0.033, 0.0055), k * W * 0.24, 0.006, 0.043);
          put('head', disc(0.011), k * W * 0.24, 0.006, 0.044);
        }
        put('amber', slab(W * 0.8, 0.01, 0.008), 0, -H / 2 + 0.012, 0.04);
        break;
      case 'round':
        housing(W + 0.02, H + 0.035);
        for (const k of [-1, 1]) {
          put('metal', disc(0.045), k * W * 0.25, 0, 0.039);
          put('head', ring(0.04, 0.0045), k * W * 0.25, 0, 0.044);
          put('head', disc(0.017), k * W * 0.25, 0, 0.045);
        }
        break;
      case 'slit':
        housing(W, H * 0.55);
        put('head', slab(W * 1.02, 0.01), 0, H * 0.275 - 0.01, 0.041);
        for (let i = 0; i < 3; i++) put('head', slab(0.035, 0.014, 0.008), (i - 1) * W * 0.3, -0.006, 0.04);
        put('amber', slab(W * 0.6, 0.006, 0.008), -sx * W * 0.15, -H * 0.275 + 0.008, 0.039);
        break;
      case 'arrow':
        housing(W, H);
        bar(put, 'head', sx * W * 0.5, -0.004, -sx * W * 0.02, 0.026, 0.011, 0.042);
        bar(put, 'head', sx * W * 0.5, -0.004, -sx * W * 0.02, -0.03, 0.011, 0.042);
        for (const k of [0.2, 0.36]) put('head', slab(0.03, 0.022, 0.008), -sx * W * k, -0.002, 0.04);
        put('amber', slab(W * 0.12, 0.008, 0.008), sx * W * 0.12, 0.034, 0.039);
        break;
    }
  }
  const tSplit = 0.07;
  const lip = d.splitter * 0.45;
  const spLen = zAt(d, tSplit) - (zFront - lip);
  parts.box('dark', front.hw * 1.9, 0.025, spLen, 0, front.yb - 0.02, zFront - lip + spLen / 2);
  if (d.splitter > 0.1) {
    for (const sx of [-1, 1]) parts.box('dark', 0.02, 0.07, spLen * 0.7, sx * front.hw * 0.95, front.yb + 0.02, zFront - lip + spLen * 0.45);
  }

  // Side skirts between the wheels.
  const mid = S(tAt(d, 0));
  const skirtLen = d.wheelBase - archR * 2 - 0.06;
  for (const sx of [-1, 1]) parts.box('dark', 0.07, 0.07, skirtLen, sx * (mid.hw + 0.005), 0.16, 0);

  // Mirrors.
  const tm = g0 + 0.07;
  const gm = glassSection(d, tm);
  for (const sx of [-1, 1]) {
    parts.box('dark', 0.14, 0.025, 0.05, sx * (gm.bw + 0.06), gm.base + 0.06, gm.z + 0.02, 0, 0, sx * 0.3);
    // Rounded cap facing forward, mirror glass at the back.
    parts.add('paint', new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-Math.PI / 2).scale(0.95, 0.5, 0.85), sx * (gm.bw + 0.15), gm.base + 0.11, gm.z + 0.03);
    parts.box('gloss', 0.16, 0.08, 0.008, sx * (gm.bw + 0.15), gm.base + 0.11, gm.z + 0.035);
  }

  // Rear: black fascia band, tail lamps (smoked lens, LED light guides, reverse and indicator lenses), plate,
  // dark panel, diffuser, exhausts.
  parts.box('gloss', rear.hw * 1.8, 0.15, 0.03, 0, rear.ys - 0.07, zRear - 0.005);
  const rFace = zRear + 0.01;
  const center = lampUnit(0, rear.ys - 0.07, rFace, 0, 1);
  for (const sx of [-1, 1]) {
    const put = lampUnit(sx * rear.hw * 0.66, rear.ys - 0.085, rFace, 0, 1);
    switch (d.tailStyle) {
      case 'bars':
        put('gloss', slab(0.36, 0.11, 0.02), 0, 0, 0.004);
        put('lens', slab(0.34, 0.09), 0, 0, 0.011);
        put('tail', slab(0.3, 0.014, 0.008), 0, 0.022, 0.017);
        put('tail', slab(0.3, 0.014, 0.008), 0, -0.004, 0.017);
        put('rev', slab(0.08, 0.022, 0.008), -sx * 0.1, -0.03, 0.017);
        put('amber', slab(0.08, 0.016, 0.008), sx * 0.1, -0.03, 0.017);
        break;
      case 'thin':
        put('lens', slab(0.33, 0.055), 0, -0.004, 0.011);
        bar(put, 'tail', -sx * 0.14, 0.016, sx * 0.14, 0.016, 0.009, 0.017);
        bar(put, 'tail', -sx * 0.02, -0.018, sx * 0.14, -0.018, 0.009, 0.017);
        bar(put, 'tail', sx * 0.14, -0.018, sx * 0.14, 0.016, 0.009, 0.017);
        put('rev', slab(0.08, 0.016, 0.008), -sx * 0.09, -0.017, 0.016);
        break;
      case 'quad':
        put('gloss', slab(0.34, 0.12, 0.02), 0, 0, 0.004);
        for (const k of [-1, 1]) {
          const x = k * 0.08;
          put('lens', disc(0.05), x, 0, 0.015);
          put('tail', ring(0.04, 0.007), x, 0, 0.018);
          put(k === -sx ? 'rev' : 'tail', disc(0.015), x, 0, 0.019);
        }
        break;
      case 'segments':
        for (let i = 0; i < 3; i++) put('tail', slab(0.085, 0.06, 0.008), sx * (i - 1) * 0.1, 0.008, 0.018);
        put('rev', slab(0.07, 0.03, 0.008), -sx * 0.21, 0.008, 0.018);
        break;
      case 'line':
        put('rev', slab(0.12, 0.012, 0.008), -sx * 0.1, -0.028, 0.016);
        break;
      case 'chevron':
        put('lens', slab(0.34, 0.085), 0, 0, 0.011);
        for (const [k, o] of [[0, 0.018], [0.07, 0.018]] as [number, number][]) {
          bar(put, 'tail', sx * (0.15 - k), 0, -sx * (0.04 + k), 0.03, 0.01, o);
          bar(put, 'tail', sx * (0.15 - k), 0, -sx * (0.04 + k), -0.03, 0.01, o);
        }
        put('rev', slab(0.05, 0.014, 0.008), -sx * 0.14, -0.03, 0.017);
        break;
    }
  }
  if (d.tailStyle === 'thin') {
    center('lens', slab(rear.hw * 1.64, 0.03), 0, 0.025, 0.011);
    center('tail', slab(rear.hw * 1.6, 0.008, 0.008), 0, 0.025, 0.016);
  } else if (d.tailStyle === 'segments') {
    center('lens', slab(rear.hw * 1.7, 0.1), 0, -0.012, 0.011);
    center('metal', slab(0.12, 0.03, 0.008), 0, -0.012, 0.017);
  } else if (d.tailStyle === 'line') {
    center('lens', slab(rear.hw * 1.76, 0.05), 0, 0.004, 0.011);
    center('tail', slab(rear.hw * 1.72, 0.012, 0.008), 0, 0.004, 0.017);
  } else if (d.tailStyle === 'chevron') {
    center('tail', slab(rear.hw * 0.62, 0.006, 0.008), 0, 0.04, 0.016);
  }
  // Rear plate between the lamps and the diffuser.
  const rPlateY = Math.max(0.4, (rear.yb + rear.ys - 0.16) / 2);
  parts.box('gloss', plateW + 0.03, plateH + 0.024, 0.014, 0, rPlateY, zRear - 0.002);
  parts.add('plate', plateFace(true), 0, rPlateY, zRear + 0.006);
  const lowH = rear.yb - 0.14;
  if (lowH > 0.02) parts.box('dark', rear.hw * 1.7, lowH, 0.05, 0, 0.14 + lowH / 2, zRear - 0.01);
  parts.box('dark', rear.hw * 1.6, 0.025, 0.5, 0, 0.16, zRear - 0.2);
  for (let i = 0; i < 5; i++) parts.box('dark', 0.02, 0.13, 0.42, (i - 2) * rear.hw * 0.32, 0.22, zRear - 0.18);
  const exhausts: THREE.Vector3[] = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Vector3(sx * rear.hw * 0.42, 0.27, zRear + 0.03);
    parts.add('metal', new THREE.CylinderGeometry(0.058, 0.052, 0.16, 14, 1, true).rotateX(Math.PI / 2), p.x, p.y, p.z - 0.05);
    parts.add('gloss', new THREE.CircleGeometry(0.052, 14), p.x, p.y, p.z - 0.06);
    exhausts.push(p);
  }

  // Aero.
  const deckT = 0.93;
  const deck = S(deckT);
  if (d.wing === 'lip') parts.box('paint', rear.hw * 1.7, 0.03, 0.2, 0, S(0.975).yt + 0.015, zAt(d, 0.975), -0.22);
  if (d.wing === 'duck') parts.box('dark', rear.hw * 1.6, 0.03, 0.07, 0, S(0.99).yt + 0.025, zAt(d, 0.99), -0.35);
  if (d.wing === 'roof') {
    const gs = glassSection(d, d.roof[1]);
    parts.box('paint', gs.rw * 2.1, 0.03, 0.3, 0, gs.roofY + 0.005, gs.z + 0.12, 0.14);
    for (const sx of [-1, 1]) parts.box('paint', 0.03, 0.06, 0.3, sx * gs.rw * 1.03, gs.roofY - 0.01, gs.z + 0.12);
    // High-level brake light under the spoiler's trailing edge.
    parts.box('tail', gs.rw * 0.7, 0.014, 0.012, 0, gs.roofY - 0.008, gs.z + 0.27);
  }
  if (d.wing === 'gt' || d.wing === 'big') {
    const big = d.wing === 'big';
    const chord = big ? 0.42 : 0.34;
    const span = rear.hw * (big ? 2.1 : 1.9);
    const h = big ? 0.42 : 0.32;
    const wy = deck.yt + h;
    const wz = deck.z - chord * 0.3;
    parts.add('gloss', airfoil(span, chord, 0.055), 0, wy, wz, -0.16);
    if (big) parts.add('gloss', airfoil(span * 0.96, chord * 0.5, 0.03), 0, wy + 0.09, wz + chord * 0.85, -0.42);
    for (const sx of [-1, 1]) {
      parts.add('dark', sidePlate([[-0.06, -0.12], [chord + 0.12, -0.08], [chord + 0.12, 0.2], [0.04, 0.1]], 0.018), sx * span / 2, wy, wz);
      parts.box('dark', 0.03, h + 0.04, 0.1, sx * span * 0.27, deck.yt + h / 2, wz + chord * 0.45, -0.12);
    }
  }
  if (d.fin) {
    const gs = glassSection(d, d.roof[1]);
    parts.add('paint', sidePlate([[gs.z, gs.roofY - 0.04], [deck.z + 0.1, deck.yt + 0.36], [deck.z + 0.1, deck.yt], [gs.z + 0.2, gs.roofY - 0.25]], 0.02));
  }

  // Hood louvres.
  if (d.vents) {
    for (let k = 0; k < 5; k++) {
      const t = 0.12 + k * 0.016;
      const s = S(t);
      const slope = Math.atan2(S(t + 0.01).yt - S(t - 0.01).yt, d.length * 0.02);
      for (const sx of [-1, 1]) {
        const x = sx * s.hw * 0.42;
        parts.box('gloss', 0.34, 0.03, 0.04, x, crownY(s, Math.abs(x)) + 0.004, s.z, -slope + 0.25);
      }
    }
  }
  if (d.scoop) {
    const t = 0.24;
    const s = S(t);
    const slope = Math.atan2(S(t + 0.02).yt - S(t - 0.02).yt, d.length * 0.04);
    parts.box('paint', 0.66, 0.12, 0.85, 0, s.yt + 0.03, s.z, -slope);
    parts.box('gloss', 0.56, 0.07, 0.04, 0, s.yt + 0.055, s.z - 0.42, -slope);
  }
  if (d.intakes) {
    const s = S(0.57);
    for (const sx of [-1, 1]) {
      parts.box('gloss', 0.06, 0.2, 0.72, sx * s.hw * 0.985, (s.yb + s.ys) / 2 + 0.05, s.z, 0, sx * 0.05, sx * 0.1);
    }
  }
  if (d.fenderVents) {
    const t = tAt(d, -d.wheelBase / 2 + archR + 0.12);
    const s = S(t);
    for (let k = 0; k < 3; k++) {
      for (const sx of [-1, 1]) parts.box('gloss', 0.04, 0.22, 0.025, sx * s.hw * 0.99, s.ys - 0.2, s.z + k * 0.07, 0.3, 0, 0);
    }
  }

  return { geos: parts.merged(), exhausts, uv, ysAt: (t) => section(d, t).ys, wheel: buildWheel(d) };
}

// ---------------------------------------------------------------------------------------------
// Wheels
// ---------------------------------------------------------------------------------------------

interface WheelGeo {
  tire: THREE.BufferGeometry;
  rim: THREE.BufferGeometry;
  barrel: THREE.BufferGeometry;
  disc: THREE.BufferGeometry;
  caliper: THREE.BufferGeometry;
}

/** Wheel geometry with the axle along X and the outer face towards +X. */
function buildWheel(d: Design): WheelGeo {
  const R = d.wheelR;
  const w = d.tireW;
  const rimR = R * 0.7;
  const prof: THREE.Vector2[] = [
    [rimR, -w / 2],
    [R * 0.9, -w / 2],
    [R * 0.975, -w * 0.46],
    [R, -w * 0.32],
    [R, w * 0.32],
    [R * 0.975, w * 0.46],
    [R * 0.9, w / 2],
    [rimR, w / 2],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const tire = new THREE.LatheGeometry(prof, 30).rotateZ(-Math.PI / 2);

  const rimParts: THREE.BufferGeometry[] = [];
  const face = w * 0.3;
  const hubR = rimR * 0.24;
  const spokeLen = rimR - hubR - 0.01;
  const spokeW = d.spokes >= 10 ? 0.032 : d.spokes === 6 ? 0.06 : 0.075;
  for (let i = 0; i < d.spokes; i++) {
    const g = new THREE.BoxGeometry(0.035, spokeLen, spokeW);
    g.translate(0, hubR + spokeLen / 2, 0);
    g.rotateZ(-0.14);
    g.rotateX((i / d.spokes) * Math.PI * 2);
    g.translate(face, 0, 0);
    rimParts.push(g);
  }
  rimParts.push(new THREE.TorusGeometry(rimR - 0.012, 0.018, 6, 36).rotateY(Math.PI / 2).translate(w * 0.36, 0, 0));
  rimParts.push(new THREE.CylinderGeometry(hubR, hubR * 1.1, 0.07, 18).rotateZ(Math.PI / 2).translate(face + 0.01, 0, 0));
  const rim = mergeGeometries(rimParts.map((g) => (g.index ? g.toNonIndexed() : g)), false)!;
  for (const g of rimParts) g.dispose();

  const barrelParts = [
    new THREE.CylinderGeometry(rimR - 0.004, rimR - 0.004, w * 0.8, 30, 1, true).rotateZ(Math.PI / 2),
    new THREE.CircleGeometry(rimR, 30).rotateY(Math.PI / 2).translate(-w * 0.3, 0, 0),
  ];
  const barrel = mergeGeometries(barrelParts.map((g) => (g.index ? g.toNonIndexed() : g)), false)!;
  for (const g of barrelParts) g.dispose();

  const disc = new THREE.CylinderGeometry(rimR * 0.8, rimR * 0.8, 0.028, 28).rotateZ(Math.PI / 2).translate(w * 0.06, 0, 0);
  const caliper = new THREE.BoxGeometry(0.07, 0.11, rimR * 0.55);
  return { tire, rim, barrel, disc, caliper };
}

// ---------------------------------------------------------------------------------------------
// Livery (canvas texture). u = t along the car, v: right side 0..0.25 by height, top 0.25..0.5
// towards the centre line, mirrored for the left side.
// ---------------------------------------------------------------------------------------------

const LW = 1024;
const LH = 512;

function hexToCss(hex: number): string {
  return '#' + hex.toString(16).padStart(6, '0');
}

function hsl(hex: number): { h: number; s: number; l: number; lum: number } {
  const r = ((hex >> 16) & 255) / 255;
  const g = ((hex >> 8) & 255) / 255;
  const b = (hex & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const dd = max - min;
    s = l > 0.5 ? dd / (2 - max - min) : dd / (max + min);
    if (max === r) h = (g - b) / dd + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / dd + 2;
    else h = (r - g) / dd + 4;
    h /= 6;
  }
  return { h, s, l, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b };
}

class LiveryPainter {
  readonly canvas = document.createElement('canvas');
  readonly tex: THREE.CanvasTexture;
  private readonly g: CanvasRenderingContext2D;

  constructor(
    private readonly d: Design,
    private readonly b: BuiltDesign,
  ) {
    this.canvas.width = LW;
    this.canvas.height = LH;
    this.g = this.canvas.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.flipY = false;
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
  }

  private poly(pts: [number, number][], v: (a: number) => number, color: string): void {
    const g = this.g;
    g.fillStyle = color;
    for (const mirror of [false, true]) {
      g.beginPath();
      pts.forEach(([t, a], i) => {
        const vv = v(a);
        const y = (mirror ? 1 - vv : vv) * LH;
        if (i === 0) g.moveTo(t * LW, y);
        else g.lineTo(t * LW, y);
      });
      g.closePath();
      g.fill();
    }
  }

  /** Polygon on both sides, points as (t, height in metres). */
  private side(pts: [number, number][], color: string): void {
    this.poly(pts, (y) => vSide(this.b.uv, y), color);
  }

  /** Polygon over the top, points as (t, distance from centre line in metres), mirrored. */
  private top(pts: [number, number][], color: string): void {
    this.poly(pts, (x) => vTop(this.b.uv, x), color);
  }

  private sideRect(t0: number, t1: number, y0: number, y1: number, color: string): void {
    this.side([[t0, y0], [t1, y0], [t1, y1], [t0, y1]], color);
  }

  private topRect(t0: number, t1: number, x0: number, x1: number, color: string): void {
    this.top([[t0, x0], [t1, x0], [t1, x1], [t0, x1]], color);
  }

  /** Draws `fn` on each side, in a frame where 1 unit = 1 m horizontally and upright when viewed. */
  private onSides(t: number, y: number, fn: (g: CanvasRenderingContext2D) => void): void {
    const g = this.g;
    const pxH = LW / this.d.length;
    const pxV = (0.25 * LH) / this.b.uv.ysMax;
    for (const right of [true, false]) {
      const v = vSide(this.b.uv, y);
      g.save();
      g.translate(t * LW, (right ? v : 1 - v) * LH);
      if (right) g.scale(-pxH, pxV);
      else g.scale(pxH, -pxV);
      g.scale(1, -1);
      fn(g);
      g.restore();
    }
  }

  private roundel(t: number, y: number, r: number, num: string, fill: string, ink: string): void {
    this.onSides(t, y, (g) => {
      g.fillStyle = fill;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink;
      g.font = `italic 900 ${r * 1.15}px "Exo 2", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(num, 0, r * 0.06);
    });
  }

  private text(t: number, y: number, size: number, str: string, color: string): void {
    this.onSides(t, y, (g) => {
      g.fillStyle = color;
      g.font = `italic 800 ${size}px "Exo 2", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(str, 0, 0);
    });
  }

  draw(hex: number): void {
    const g = this.g;
    const d = this.d;
    const c = hsl(hex);
    const base = hexToCss(hex);
    const contrast = c.lum > 0.5 ? '#17181d' : '#f2f3f6';
    const dark = c.lum < 0.1 ? '#3b3e48' : '#16171c';
    const neonHue = c.s < 0.25 ? 190 : ((c.h + 0.5) % 1) * 360;
    const neon = `hsl(${neonHue.toFixed(0)} 100% 56%)`;
    g.fillStyle = base;
    g.fillRect(0, 0, LW, LH);
    switch (d.livery) {
      case 'twotone':
        this.sideRect(0, 1, 0, 0.42, dark);
        this.sideRect(0, 1, 0.44, 0.47, contrast);
        this.text(0.7, 0.3, 0.1, 'APEX RUSH', contrast);
        break;
      case 'twin':
        this.topRect(0, 1, 0.08, 0.18, contrast);
        this.sideRect(0.08, 0.92, 0.22, 0.28, contrast);
        this.roundel(0.5, 0.5, 0.15, d.number, contrast, base);
        break;
      case 'blade':
        this.sideRect(0, 1, 0, 0.26, dark);
        this.side([[0.0, 0.28], [0.3, 0.28], [0.8, 0.58], [1, 0.62], [1, 0.7], [0.76, 0.67], [0.26, 0.37], [0.0, 0.37]], neon);
        this.top([[0.02, 0.1], [0.08, 0.1], [0.3, 0.62], [0.24, 0.62]], neon);
        this.topRect(0, 1, 0, 0.035, contrast);
        this.roundel(0.48, 0.48, 0.16, d.number, '#f2f3f6', '#17181d');
        this.text(0.75, 0.32, 0.075, 'DRIFT LINE', contrast);
        break;
      case 'muscle':
        this.topRect(0, 1, 0, 0.18, contrast);
        this.topRect(0, 1, 0.23, 0.27, contrast);
        this.sideRect(0, 1, 0, 0.26, dark);
        this.roundel(0.47, 0.56, 0.2, d.number, contrast, base);
        break;
      case 'pin': {
        this.sideRect(0, 1, 0, 0.24, dark);
        const up: [number, number][] = [];
        const down: [number, number][] = [];
        for (let i = 0; i <= 50; i++) {
          const t = i / 50;
          const ys = this.b.ysAt(t);
          up.push([t, ys - 0.09]);
          down.unshift([t, ys - 0.11]);
        }
        this.side([...up, ...down], neon);
        this.topRect(d.roof[0] - 0.02, d.roof[1] + 0.02, 0, 3, dark);
        this.text(0.82, 0.32, 0.07, 'PHANTOM', contrast);
        break;
      }
      case 'chevron':
        for (let k = 0; k < 3; k++) {
          const t0 = 0.03 + k * 0.065;
          this.top([[t0, 0], [t0 + 0.03, 0], [t0 + 0.13, 0.7], [t0 + 0.1, 0.7]], neon);
        }
        this.side([[0.7, 0], [1, 0], [1, 1.5], [0.6, 1.5], [0.66, 0.5]], dark);
        this.topRect(0.74, 1, 0, 3, dark);
        this.sideRect(0.02, 0.62, 0.17, 0.2, neon);
        this.roundel(0.35, 0.42, 0.13, d.number, '#f2f3f6', '#17181d');
        break;
    }
    this.details();
    this.tex.needsUpdate = true;
  }

  /** A path on both sides (or over the top), mirrored like `poly`. */
  private stroke(pts: [number, number][], v: (a: number) => number, color: string, width: number, du = 0): void {
    const g = this.g;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const mirror of [false, true]) {
      g.beginPath();
      pts.forEach(([t, a], i) => {
        const vv = v(a);
        const y = (mirror ? 1 - vv : vv) * LH;
        if (i === 0) g.moveTo(t * LW + du, y);
        else g.lineTo(t * LW + du, y);
      });
      g.stroke();
    }
  }

  /** A panel gap: dark groove with a faint lit edge. */
  private seam(pts: [number, number][], top: boolean): void {
    const v = top ? (x: number): number => vTop(this.b.uv, x) : (y: number): number => vSide(this.b.uv, y);
    this.stroke(pts, v, 'rgba(0, 0, 0, 0.6)', 2.4);
    this.stroke(pts, v, 'rgba(255, 255, 255, 0.13)', 1, 2);
  }

  /** Shading, panel gaps, door handles, fuel cap and side markers over any livery. */
  private details(): void {
    const g = this.g;
    const d = this.d;
    const S = (t: number): Sec => section(d, t);
    // Darker towards the sills.
    for (const mirror of [false, true]) {
      const y0 = (mirror ? 1 : 0) * LH;
      const y1 = (mirror ? 1 - vSide(this.b.uv, this.b.uv.ysMax * 0.45) : vSide(this.b.uv, this.b.uv.ysMax * 0.45)) * LH;
      const grad = g.createLinearGradient(0, y0, 0, y1);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.32)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grad;
      g.fillRect(0, Math.min(y0, y1), LW, Math.abs(y1 - y0));
    }
    const g0 = d.glass[0]![0];
    const g1 = d.glass[d.glass.length - 1]![0];
    const tA = g0 + 0.012;
    const tB = g0 + (g1 - g0) * 0.55;
    const sill = (t: number): number => S(t).yb + 0.085;
    // Door: front and rear shut lines up to the beltline, and the lower edge.
    this.seam([[tA, sill(tA)], [tA + 0.004, S(tA).ys - 0.01]], false);
    this.seam([[tB, sill(tB)], [tB - 0.006, S(tB).ys - 0.01]], false);
    const lower: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const t = tA + ((tB - tA) * i) / 10;
      lower.push([t, sill(t)]);
    }
    this.seam(lower, false);
    // Bonnet: across at the cowl, and both sides back to the nose.
    const tH = g0 - 0.015;
    const hood: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const t = 0.03 + ((tH - 0.03) * i) / 10;
      hood.push([t, S(t).hw * 0.84]);
    }
    this.seam([...hood, [tH, 0]], true);
    // Boot lid or tailgate.
    const tT = g1 + 0.012;
    if (tT < 0.97) {
      const boot: [number, number][] = [[tT, 0]];
      for (let i = 0; i <= 8; i++) {
        const t = tT + ((0.985 - tT) * i) / 8;
        boot.push([t, S(t).hw * 0.84]);
      }
      this.seam(boot, true);
    }
    // Door handle: dark recess with a chrome pull.
    const hy = S(tB).ys - 0.075;
    this.side([[tB - 0.036, hy - 0.014], [tB - 0.01, hy - 0.014], [tB - 0.01, hy + 0.014], [tB - 0.036, hy + 0.014]], 'rgba(0, 0, 0, 0.55)');
    this.side([[tB - 0.033, hy - 0.004], [tB - 0.013, hy - 0.004], [tB - 0.013, hy + 0.006], [tB - 0.033, hy + 0.006]], '#b9bec7');
    // Fuel cap.
    const tf = tB + (g1 - tB) * 0.62;
    this.onSides(tf, S(tf).ys - 0.12, (c) => {
      c.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      c.lineWidth = 0.008;
      c.beginPath();
      c.arc(0, 0, 0.045, 0, Math.PI * 2);
      c.stroke();
    });
    // Side markers: amber at the front, red at the back.
    const fm = S(0.035).ys - 0.11;
    this.side([[0.024, fm], [0.048, fm], [0.048, fm + 0.025], [0.024, fm + 0.025]], '#ff9426');
    const rm = S(0.965).ys - 0.11;
    this.side([[0.952, rm], [0.976, rm], [0.976, rm + 0.025], [0.952, rm + 0.025]], '#c3121f');
  }

  dispose(): void {
    this.tex.dispose();
  }
}

/** Glass texture per design: dark tint (partly see-through), black pillars, frit borders and the roof rail trim. */
function glassTexture(d: Design, b: BuiltDesign): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = LW;
  canvas.height = LH;
  const g = canvas.getContext('2d')!;
  g.fillStyle = 'rgba(12, 17, 26, 0.66)';
  g.fillRect(0, 0, LW, LH);
  const fill = (pts: [number, number][], color: string): void => {
    g.fillStyle = color;
    for (const mirror of [false, true]) {
      g.beginPath();
      pts.forEach(([t, x], i) => {
        const v = vTop(b.uv, x);
        const y = (mirror ? 1 - v : v) * LH;
        if (i === 0) g.moveTo(t * LW, y);
        else g.lineTo(t * LW, y);
      });
      g.closePath();
      g.fill();
    }
  };
  /** Band between two lateral offsets (functions of t) over [t0, t1]. */
  const band = (t0: number, t1: number, xa: (t: number) => number, xb: (t: number) => number, color: string): void => {
    const top: [number, number][] = [];
    const bot: [number, number][] = [];
    for (let i = 0; i <= 16; i++) {
      const t = t0 + ((t1 - t0) * i) / 16;
      top.push([t, xa(t)]);
      bot.unshift([t, xb(t)]);
    }
    fill([...top, ...bot], color);
  };
  const rw = (t: number): number => glassSection(d, t).rw;
  const bw = (t: number): number => glassSection(d, t).bw;
  const g0 = d.glass[0]![0];
  const g1 = d.glass[d.glass.length - 1]![0];
  const [r0, r1] = d.roof;
  const tB = g0 + (g1 - g0) * 0.55;
  const black = '#060709';
  band(g0, r0 + 0.004, (t) => rw(t) * 0.86, (t) => rw(t) * 1.12, black); // A-pillars
  band(r1 - 0.004, g1, (t) => rw(t) * 0.78, (t) => bw(t) * 1.05, black); // C-pillars / sail panels
  band(tB - 0.011, tB + 0.011, (t) => rw(t) * 0.97, (t) => bw(t) * 1.05, black); // B-pillars
  band(g0, g1, (t) => bw(t) * 0.95, (t) => bw(t) * 1.05, black); // frit along the window bottoms
  band(g0, g0 + 0.016, () => 0, (t) => bw(t) * 1.05, black); // windscreen base
  band(r0 - 0.014, r0 + 0.002, () => 0, (t) => rw(t), black); // windscreen top
  band(r1 - 0.002, r1 + 0.012, () => 0, (t) => rw(t), black); // rear glass top
  band(g1 - 0.014, g1, () => 0, (t) => bw(t) * 1.05, black); // rear glass base
  band(r0, r1, (t) => rw(t) * 0.94, (t) => rw(t) * 1.03, '#2a2c31'); // roof rail trim
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------------------------

const tireMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.92 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x18191e, roughness: 0.55, metalness: 0.25 });
const glossMat = new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.2, metalness: 0.6 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0xc3c7cf, roughness: 0.22, metalness: 0.95 });
const discMat = new THREE.MeshStandardMaterial({ color: 0x80838a, roughness: 0.38, metalness: 0.85 });
const barrelMat = new THREE.MeshStandardMaterial({ color: 0x232429, roughness: 0.5, metalness: 0.6, side: THREE.DoubleSide });
const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf4f8ff).multiplyScalar(3), toneMapped: false });
const lensMat = new THREE.MeshStandardMaterial({ color: 0x3c0508, roughness: 0.12, metalness: 0.35, emissive: 0x6a000c });
const amberMat = new THREE.MeshStandardMaterial({ color: 0xff8f1f, roughness: 0.16, metalness: 0.2, emissive: 0x3a1600 });
const revMat = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, roughness: 0.08, metalness: 0.55 });
const cabinMat = new THREE.MeshStandardMaterial({ color: 0x1b1c21, roughness: 0.85, metalness: 0.05 });
let grilleMat: THREE.MeshStandardMaterial | null = null;
const flameGeo = new THREE.ConeGeometry(0.16, 1.3, 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.65);

const built = new Map<CarId, BuiltDesign>();
const designMats = new Map<CarId, { glass: THREE.MeshPhysicalMaterial; plate: THREE.MeshStandardMaterial }>();

/** Glass and plate materials, shared by every car of a design (they don't depend on the paint). */
function getDesignMats(id: CarId): { glass: THREE.MeshPhysicalMaterial; plate: THREE.MeshStandardMaterial } {
  let m = designMats.get(id);
  if (!m) {
    const d = DESIGNS[id];
    m = {
      glass: new THREE.MeshPhysicalMaterial({ map: glassTexture(d, getBuilt(id)), transparent: true, metalness: 0.2, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.1 }),
      plate: new THREE.MeshStandardMaterial({ map: plateTexture(d.plate), roughness: 0.38, metalness: 0.15 }),
    };
    designMats.set(id, m);
  }
  return m;
}
const rimMats = new Map<CarId, { rim: THREE.MeshStandardMaterial; caliper: THREE.MeshStandardMaterial }>();

function getBuilt(id: CarId): BuiltDesign {
  let b = built.get(id);
  if (!b) built.set(id, (b = buildDesign(DESIGNS[id])));
  return b;
}

function getRimMats(id: CarId): { rim: THREE.MeshStandardMaterial; caliper: THREE.MeshStandardMaterial } {
  let m = rimMats.get(id);
  if (!m) {
    const d = DESIGNS[id];
    m = {
      rim: new THREE.MeshStandardMaterial({ color: d.rim, roughness: 0.28, metalness: 0.9 }),
      caliper: new THREE.MeshStandardMaterial({ color: d.caliper, roughness: 0.4, metalness: 0.3 }),
    };
    rimMats.set(id, m);
  }
  return m;
}

export class ProceduralCarFactory implements CarFactory {
  create(id: CarId, color: number): CarModel {
    const d = DESIGNS[id];
    const b = getBuilt(id);
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const livery = new LiveryPainter(d, b);
    let current = color;
    let alive = true;
    livery.draw(color);
    // Roundel numbers and livery text need the web fonts; redraw once they are loaded.
    void carFontsReady.then(() => {
      if (alive) livery.draw(current);
    });
    const paintParams = { metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 };
    const paint = new THREE.MeshPhysicalMaterial({ ...paintParams, map: livery.tex });
    const plain = new THREE.MeshPhysicalMaterial({ ...paintParams, color });
    const tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff1830).multiplyScalar(1.6), toneMapped: false });
    const owned: { dispose(): void }[] = [paint, plain, tail, livery];

    grilleMat ??= new THREE.MeshStandardMaterial({ map: grilleTexture(), roughness: 0.5, metalness: 0.45 });
    const dm = getDesignMats(id);
    const mats: Record<PartMat, THREE.Material> = {
      livery: paint,
      paint: plain,
      glass: dm.glass,
      lens: lensMat,
      amber: amberMat,
      rev: revMat,
      grille: grilleMat,
      plate: dm.plate,
      cabin: cabinMat,
      dark: darkMat,
      gloss: glossMat,
      head: headMat,
      tail,
      metal: metalMat,
    };
    for (const [k, geo] of b.geos) {
      const mesh = new THREE.Mesh(geo, mats[k]);
      mesh.castShadow = k === 'livery' || k === 'glass' || k === 'dark';
      body.add(mesh);
    }

    // Wheels.
    const rm = getRimMats(id);
    const wheels: THREE.Object3D[] = [];
    const steer: THREE.Object3D[] = [];
    const rearContacts: THREE.Vector3[] = [];
    const rimR = d.wheelR * 0.7;
    for (const zf of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const pivot = new THREE.Group();
        pivot.position.set((sx * d.track) / 2, d.wheelR, (zf * d.wheelBase) / 2);
        const wheel = new THREE.Group();
        wheel.scale.x = sx;
        const tire = new THREE.Mesh(b.wheel.tire, tireMat);
        tire.castShadow = true;
        wheel.add(tire, new THREE.Mesh(b.wheel.rim, rm.rim), new THREE.Mesh(b.wheel.barrel, barrelMat), new THREE.Mesh(b.wheel.disc, discMat));
        const cal = new THREE.Mesh(b.wheel.caliper, rm.caliper);
        const phi = 0.85;
        cal.position.set(sx * d.tireW * 0.1, Math.cos(phi) * rimR * 0.62, Math.sin(phi) * rimR * 0.62);
        cal.rotation.x = phi;
        pivot.add(wheel, cal);
        root.add(pivot);
        wheels.push(wheel);
        if (zf < 0) steer.push(pivot);
        else rearContacts.push(new THREE.Vector3((sx * d.track) / 2, 0.05, d.wheelBase / 2));
      }
    }

    // Nitro flames.
    const flames: THREE.Mesh[] = [];
    const flameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x4fc3ff).multiplyScalar(3),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    owned.push(flameMat);
    for (const p of b.exhausts) {
      const f = new THREE.Mesh(flameGeo, flameMat);
      f.position.copy(p);
      f.visible = false;
      body.add(f);
      flames.push(f);
    }

    const ownMats: THREE.Material[] = [paint, plain, tail];
    return {
      root,
      body,
      wheels,
      steer,
      wheelRadius: d.wheelR,
      paint,
      tail,
      flames,
      rearContacts,
      exhausts: b.exhausts.map((p) => p.clone()),
      setColor(hex: number) {
        current = hex;
        livery.draw(hex);
        plain.color.setHex(hex);
      },
      setGhost(on: boolean) {
        root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh || flames.includes(m)) return;
          m.castShadow = !on;
          if (on && !ownMats.includes(m.material as THREE.Material)) {
            m.material = (m.material as THREE.Material).clone();
            ownMats.push(m.material as THREE.Material);
            owned.push(m.material as THREE.Material);
          }
          const mat = m.material as THREE.Material;
          // Remember a material's own transparency (the tinted glass) to restore it.
          mat.userData.base ??= { transparent: mat.transparent, opacity: mat.opacity, depthWrite: mat.depthWrite };
          const base = mat.userData.base as { transparent: boolean; opacity: number; depthWrite: boolean };
          mat.transparent = on || base.transparent;
          mat.opacity = on ? 0.38 * base.opacity : base.opacity;
          mat.depthWrite = on ? false : base.depthWrite;
        });
      },
      dispose() {
        alive = false;
        for (const o of owned) o.dispose();
      },
    };
  }
}
