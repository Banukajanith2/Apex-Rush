import * as THREE from 'three';
import { layer, type FacadeTheme } from './cityFacades';

/**
 * Downtown facade dressing (step 4 of the Downtown overhaul): Poly Haven CC0 models baked by e2e/citydress.mjs
 * (public/env/city/dress.*), textured from the building texture arrays (layers `dress-*`, tools/citytex.py), so they
 * draw with the building material. Only on walls a driver sees (addBox's `seen` test), only low on the building (the
 * chase camera looks along the street), merged per map cell and drawn within DRESS_DIST.
 * AC units sit beside the windows (never over glass), downpipes at a wall end, fire escapes on some apartment fronts,
 * security cameras and floodlights at shop and factory fronts, utility boxes at the foot of plain walls.
 */
export const DRESS_DIST = 220;
export const DRESS_DIST_LOW = 140;

/** A piece to merge: pack mesh, texture layer per material group, world matrix. */
export type PutDress = (mesh: string, layers: readonly number[], m: THREE.Matrix4) => void;

/** One seen wall: `a` -> `c` along the ground (counter-clockwise from the front), `out` its outward normal. */
export interface DressWall {
  a: THREE.Vector3;
  c: THREE.Vector3;
  len: number;
  out: THREE.Vector3;
  front: boolean;
}

/** What the dressing needs to know about a building. */
export interface DressBuilding {
  theme: FacadeTheme;
  /** Ground floor top (shop band) or 0. */
  y0: number;
  h: number;
  shop: boolean;
  /** Position hash, so the dressing never consumes the city's random sequence (the layout stays as it was). */
  hash: number;
}

// Window spans (metres across a 3 m module) of each kit family, measured from the baked glass masks.
const WINDOWS: Record<string, [number, number]> = {
  'apt-small': [1.18, 1.82],
  'apt-offset': [1.93, 2.57],
  'apt-large': [0.68, 2.32],
  'apt-double': [0.43, 2.57],
  'apt-balcony': [0.43, 1.07],
  'fac-large': [0.54, 2.46],
  'fac-medium': [0.86, 2.14],
  'fac-double': [0.43, 2.57],
  'fac-small': [1.18, 1.82],
};
const FAMILY_ORDER = ['apt-small', 'apt-offset', 'apt-large', 'apt-double', 'apt-balcony', 'fac-large', 'fac-medium', 'fac-double', 'fac-small'];

/** The theme's kit families (its n layers run through consecutive families, three layers each). */
function families(f: FacadeTheme): string[] {
  const first = f.layer.replace(/-\d+$/, '');
  const i = FAMILY_ORDER.indexOf(first);
  if (i < 0) return [];
  return FAMILY_ORDER.slice(i, i + Math.max(1, Math.round(f.n / 3)));
}

/** Middle of the widest wall gap between windows (module metres, may run past 3 into the next module), or null. */
function acSpot(f: FacadeTheme): number | null {
  const spans = families(f).map((k) => WINDOWS[k]!);
  if (!spans.length) return null;
  // Free intervals on the 3 m circle: the gap after each window's right edge up to the next left edge.
  const edges = spans.flatMap(([l, r]) => [[l, r], [l + 3, r + 3]] as [number, number][]).sort((p, q) => p[0] - q[0]);
  let best = 0;
  let mid = 0;
  for (const [, r] of edges) {
    if (r >= 3) continue;
    const next = Math.min(...edges.filter(([l]) => l >= r).map(([l]) => l));
    const covered = edges.some(([l, rr]) => l < r + 0.01 && rr > r + 0.01);
    if (covered) continue;
    if (next - r > best) {
      best = next - r;
      mid = (r + next) / 2;
    }
  }
  // A unit is 0.8 m wide and the window surrounds reach ~0.15 m past the glass.
  return best >= 1.3 ? mid : null;
}

class Rnd {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 1;
  }
  next(): number {
    this.s ^= this.s << 13;
    this.s ^= this.s >>> 17;
    this.s ^= this.s << 5;
    return (this.s >>> 0) / 4294967296;
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
}

const UP = new THREE.Vector3(0, 1, 0);
const _x = new THREE.Vector3();
const _p = new THREE.Vector3();
const _t = new THREE.Vector3();
const _m = new THREE.Matrix4();

/** Matrix for a piece in the wall's frame: x across (right-handed with up and out), y up, z out from the wall. */
function wallMatrix(w: DressWall, along: number, y: number, out: number, local = new THREE.Matrix4()): THREE.Matrix4 {
  _x.crossVectors(UP, w.out);
  _t.subVectors(w.c, w.a).normalize();
  _p.copy(w.a).addScaledVector(_t, along);
  _p.y = w.a.y + y;
  _p.addScaledVector(w.out, out);
  _m.makeBasis(_x, UP, w.out).setPosition(_p);
  return _m.clone().multiply(local);
}

let L: Record<string, number> | null = null;
function layers(): Record<string, number> {
  L ??= Object.fromEntries(['ac', 'ac-rust', 'gutter', 'gutter-flat', 'fe-flat', 'camera', 'light', 'ubox-a', 'ubox-b'].map((k) => [k, layer('dress-' + k)]));
  return L;
}

/** Dresses one seen wall of a building. */
export function dressWall(b: DressBuilding, w: DressWall, wallIndex: number, put: PutDress): void {
  const f = b.theme;
  const T = layers();
  const r = new Rnd(b.hash * 7919 + wallIndex * 104729 + 17);
  const kit = f.kind === 'kit';
  const floors = Math.round((b.h - b.y0) / f.mh);
  if (w.len < 4) return;

  // Downpipe near one end of kit walls, ground to the eaves.
  if (kit && w.len > 7 && r.chance(0.45)) {
    const x = r.chance(0.5) ? 0.55 : w.len - 0.55;
    const top = b.h - 0.45;
    put('pipe-foot', [T['gutter-flat']!], wallMatrix(w, x, 0, 0.1));
    put('pipe', [T['gutter']!], wallMatrix(w, x, 0.38, 0.1, new THREE.Matrix4().makeScale(1, top - 0.38, 1)));
    put('pipe-top', [T['gutter-flat']!], wallMatrix(w, x, top, 0.12));
  }

  // AC units beside the windows of the lower floors.
  const spot = kit ? acSpot(f) : null;
  if (spot !== null) {
    const nu = Math.max(1, Math.round(w.len / f.mw));
    const mw = w.len / nu;
    for (let k = 0; k < Math.min(floors, 4); k++) {
      for (let i = 0; i < nu + 1; i++) {
        if (!r.chance(0.09)) continue;
        const x = (i + spot / 3) * mw;
        if (x < 0.7 || x > w.len - 0.7) continue;
        const y = b.y0 + k * f.mh + 0.45;
        // A box with a picture of the real unit on its front (cityDress bake), 10 triangles.
        put('aircon', [T[r.chance(0.35) ? 'ac-rust' : 'ac']!], wallMatrix(w, x, y, 0.19));
      }
    }
  }

  // Fire escape on some apartment fronts (from the first floor over the ground floor, at most 6 floors up).
  if (kit && w.front && f.layer.startsWith('apt-') && floors >= 3 && w.len >= 9 && r.chance(0.22)) {
    const nu = Math.max(1, Math.round(w.len / f.mw));
    const mw = w.len / nu;
    const col = 1 + Math.floor(r.next() * Math.max(1, nu - 2));
    const x = (col + 0.5) * mw;
    const top = Math.min(floors - 1, 5);
    const deck = (k: number): number => b.y0 + k * f.mh + 0.02;
    for (let k = 1; k <= top; k++) {
      const d = deck(k);
      put('fe-platform', [T['fe-flat']!], wallMatrix(w, x, 0, 0, new THREE.Matrix4().makeTranslation(0, d - 4.12, 0.77)));
      put('fe-railing', [T['fe-flat']!], wallMatrix(w, x, 0, 0, new THREE.Matrix4().makeTranslation(0, d - 5.12, 0.78)));
      if (k < top) {
        // Stairs up to the next platform, flights alternating left and right.
        const s = new THREE.Matrix4().makeTranslation(0, d, 0.77)
          .multiply(new THREE.Matrix4().makeScale(k % 2 ? -1 : 1, f.mh / 4.01, 1))
          .multiply(new THREE.Matrix4().makeTranslation(0, 0.9, 0));
        put('fe-stairs', [T['fe-flat']!], wallMatrix(w, x, 0, 0, s));
      }
    }
    // The drop ladder under the lowest platform, hanging to 2.4 m over the pavement (the model is 6.47 m long).
    const d1 = deck(1);
    if (d1 >= 4.5) {
      const lad = new THREE.Matrix4().makeTranslation(-1.98, d1, 0.77)
        .multiply(new THREE.Matrix4().makeScale(1, (d1 - 2.4) / 6.47, 1))
        .multiply(new THREE.Matrix4().makeTranslation(0, -4.33, 0));
      put('fe-ladder', [T['fe-flat']!], wallMatrix(w, x, 0, 0, lad));
    }
  }

  // Security camera at a shopfront end, floodlights over factory fronts.
  if (w.front && b.shop && r.chance(0.35)) {
    const x = r.chance(0.5) ? 0.6 : w.len - 0.6;
    put('camera', [T['camera']!, T['camera']!], wallMatrix(w, x, b.y0 + 0.25, 0.3));
  }
  if (w.front && f.layer.startsWith('fac-') && !b.shop) {
    for (let x = 3 + r.next() * 3; x < w.len - 2; x += 8 + r.next() * 6) {
      if (r.chance(0.6)) put('floodlight', [T['light']!, T['light']!, T['light']!], wallMatrix(w, x, 3.6, 0));
    }
  }

  // Utility box at the foot of a plain wall.
  if (!(w.front && b.shop) && w.len > 6 && r.chance(0.12)) {
    const x = 1.2 + r.next() * (w.len - 2.4);
    const box = r.chance(0.5) ? 'ubox-a' : 'ubox-b';
    put(box, [T[box]!], wallMatrix(w, x, 0, 0.23));
  }
}
