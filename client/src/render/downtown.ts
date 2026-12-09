import * as THREE from 'three';
import { createSample, GRID_FRONT, GRID_SPACING, inRange, loopDelta, Rng, sampleTrack, TrackFlag, type Track, type TrackSample } from '@apex/shared';
import type { QualityProfile } from './renderer';
import type { SkyStyle, ThemeStyle } from './themes';
import { SIGN_KINDS, signAtlas } from './cityTextures';
import {
  AWNING0,
  layer as layerIndex,
  cityMaterial,
  FACADES,
  releaseCityArrays,
  ROOF_LAYERS,
  ROOF_METRES,
  STORE0,
  STORE_H,
  STORE_W,
  STORES,
  themeKit,
  TUN_CROWN,
  TUN_PORTAL,
  TUN_SHOT,
  TUN_TILE_HI,
  TUN_TILE_LO,
  TUNNEL_THEME,
  shopUnit,
} from './cityFacades';
import { REAL_SHOPS, SHOP_COUNT } from './cityShops';
import { FLOOD_TILT, furniturePieces, FURN_DIST, FURN_DIST_LOW, GlowGeo, LIGHT_ARM, LIGHT_H, packLayers, TOWER_H, TOWER_HEADS, TOWER_TILT } from './cityFurniture';
import { addTowers, type PassBy } from './scenery';
import { decalMaterial, kerbMaterial, PAVE_TILE, KERB_TILE, pavementMaterial, TACTILE_TILE, tactileMaterial } from './cityStreet';
import { haloTexture, softDotTexture } from './textures';
import { dressWall, DRESS_DIST, DRESS_DIST_LOW, type DressBuilding, type DressWall } from './cityDress';
import { envPackIfReady } from './envPack';
import { DISTRICTS, districtAt, districtBlend, districtDesigns, type PaveKind } from './cityDistricts';

/**
 * Downtown: a street circuit between buildings. Kerbs and pavements line the road, buildings stand shoulder to
 * shoulder on both sides (front, sides and roof only: nobody sees the back or the bottom), the road runs through a
 * building in a tunnel, and lanterns, signs, trees and street furniture fill the pavements.
 *
 * Draw cost: every facade is one quad per face (the atlas shader repeats the window module inside the quad), all
 * buildings share one material, and they are merged into ~180 m map cells: one draw call per cell, skipped by
 * frustum culling and beyond CULL_DIST from the camera (the fog has hidden them by then).
 */

/** Pavement width (kerb included), and inside the tunnel. */
const SIDEWALK = 4.2;
const SIDEWALK_TUNNEL = 1.4;
const KERB_H = 0.15;
const KERB_W = 0.3;
/** Tunnel: crown height and the block built over it (how far it reaches out from the road edge, and its height). */
const TUNNEL_H = 7.6;
const TUNNEL_EXP = 0.75;
const MEGA_OUT = 26;
/** Heritage lantern (Poly Haven street_lamp_01, 3.87 m) scaled up for a street, and its glass box (scaled units). */
const LANTERN_SCALE = 1.2;
const LANTERN_GLASS_Y = 3.33;
const LANTERN_GLASS_R = 0.178;
const LANTERN_GLASS_W = 0.3;
const LANTERN_GLASS_H = 0.34;
const CELL = 180;
const CULL_DIST = 760;

type V3 = THREE.Vector3;
const v3 = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);

const NO_KIT = [1, -1, 1] as const;
const _v = new THREE.Vector3();
const _nm = new THREE.Matrix3();

/** Geometry for the building shader: position, normal, uv (in modules), tile and seed per vertex. */
class CityGeo {
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  tile: number[] = [];
  seed: number[] = [];
  kitA: number[] = [];
  /** Per-vertex [variants, wall layer, wall metres] for the next quads (cityFacades.themeKit); NO_KIT for plain tiles. */
  kit: readonly [number, number, number] = NO_KIT;
  idx: number[] = [];
  private n = v3();
  private a = v3();
  private b = v3();

  /** Quad from corners counter-clockwise seen from the front. If `want` is given, the winding is flipped to face it. */
  quad(p: V3[], uv: number[][], tile: number, seed: number, want?: V3): void {
    this.a.subVectors(p[1]!, p[0]!);
    this.b.subVectors(p[3]!, p[0]!);
    this.n.crossVectors(this.a, this.b);
    if (this.n.lengthSq() < 1e-10) {
      this.a.subVectors(p[2]!, p[1]!);
      this.b.subVectors(p[0]!, p[1]!);
      this.n.crossVectors(this.a, this.b);
    }
    this.n.normalize();
    let order = [0, 1, 2, 3];
    if (want && this.n.dot(want) < 0) {
      order = [3, 2, 1, 0];
      this.n.negate();
    }
    const i0 = this.pos.length / 3;
    for (const k of order) {
      const q = p[k]!;
      this.pos.push(q.x, q.y, q.z);
      this.nor.push(this.n.x, this.n.y, this.n.z);
      this.uv.push(uv[k]![0]!, uv[k]![1]!);
      this.tile.push(tile);
      this.seed.push(seed);
      this.kitA.push(this.kit[0], this.kit[1], this.kit[2]);
    }
    this.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }

  tri(p: V3[], uv: number[][], tile: number, seed: number, want?: V3): void {
    this.quad([p[0]!, p[1]!, p[2]!, p[2]!], [uv[0]!, uv[1]!, uv[2]!, uv[2]!], tile, seed, want);
  }

  /** A baked mesh (facade dressing) placed by `m`, one texture layer per material group. */
  addMesh(src: THREE.BufferGeometry, layers: readonly number[], m: THREE.Matrix4): void {
    const p = src.getAttribute('position') as THREE.BufferAttribute;
    const n = src.getAttribute('normal') as THREE.BufferAttribute;
    const uv = src.getAttribute('uv') as THREE.BufferAttribute;
    const idx = src.getIndex()!;
    const layerOfVertex = new Float32Array(p.count).fill(layers[0]!);
    src.groups.forEach((g, gi) => {
      for (let k = g.start; k < g.start + g.count; k++) layerOfVertex[idx.getX(k)] = layers[gi] ?? layers[0]!;
    });
    const nm = _nm.getNormalMatrix(m);
    const flip = m.determinant() < 0;
    const i0 = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(m);
      this.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      this.nor.push(_v.x, _v.y, _v.z);
      this.uv.push(uv.getX(i), uv.getY(i));
      this.tile.push(layerOfVertex[i]!);
      this.seed.push(0);
      this.kitA.push(NO_KIT[0], NO_KIT[1], NO_KIT[2]);
    }
    for (let k = 0; k < idx.count; k += 3) {
      const a = i0 + idx.getX(k);
      const b = i0 + idx.getX(k + 1);
      const c = i0 + idx.getX(k + 2);
      if (flip) this.idx.push(a, c, b);
      else this.idx.push(a, b, c);
    }
  }

  get empty(): boolean {
    return this.idx.length === 0;
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('tile', new THREE.Float32BufferAttribute(this.tile, 1));
    g.setAttribute('seed', new THREE.Float32BufferAttribute(this.seed, 1));
    g.setAttribute('kit', new THREE.Float32BufferAttribute(this.kitA, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

interface BoxSpec {
  /** Front-bottom centre, unit outward normal (away from the street), size. */
  o: V3;
  n: V3;
  w: number;
  d: number;
  h: number;
  design: number;
  /** Storefront tile, or -1 (the facade starts at the ground). */
  store: number;
  seed: number;
  awning: number;
  cornice: boolean;
}

/** Whether a wall at `centre` facing `out` (unit, horizontal) has any road in front of it within view. */
type Seen = (centre: V3, out: V3) => boolean;

/** First texture layer of a theme. */
const layerOf = (f: (typeof FACADES)[number]): number => FACADE_LAYERS[FACADES.indexOf(f)]!;
const FACADE_LAYERS = FACADES.map((f) => layerIndex(f.layer));

/**
 * The walls the driver can see (a wall whose plane has no road in front of it is never seen), storefront bands, and
 * the cornice and awning on the front. No roofs: from the road (flat, ~3 m eye height) nobody sees them, and shadows
 * on the street come from the walls.
 */
function addBox(g: CityGeo, b: BoxSpec, seen: Seen, dress?: (w: DressWall, i: number) => void): void {
  const f = FACADES[b.design]!;
  const vr = v3(-b.n.z, 0, b.n.x);
  const FL = b.o.clone().addScaledVector(vr, -b.w / 2);
  const FR = b.o.clone().addScaledVector(vr, b.w / 2);
  const BL = FL.clone().addScaledVector(b.n, b.d);
  const BR = FR.clone().addScaledVector(b.n, b.d);
  const up = (p: V3, y: number): V3 => p.clone().addScaledVector(UP, y);
  const y0 = b.store >= 0 ? STORE_H : 0;
  // uv in tiles: kit modules are one bay and one floor, office tiles several (whole bays at the corners, and each
  // building starts at its own bay so neighbours don't match).
  const bays = f.bays ?? 1;
  const tv = (b.h - y0) / (f.kind === 'office' ? f.mw : f.mh);
  const u0 = f.kind === 'office' ? (b.seed % bays) / bays : 0;
  const tile = layerOf(f);
  const vs = f.kind === 'office' ? f.mw : f.mh;
  // Shops only on the front; the sides run the facade down to the ground (same floor lines as the front).
  let wi = 0;
  const wall = (a: V3, c: V3, len: number, front = false): void => {
    const out = v3(a.z - c.z, 0, c.x - a.x).normalize();
    const i = wi++;
    if (!seen(a.clone().add(c).multiplyScalar(0.5), out)) return;
    dress?.({ a, c, len, out, front }, i);
    const nu = Math.max(1, Math.round((len / f.mw) * bays)) / bays;
    const yb = front ? y0 : 0;
    const vb = (yb - y0) / vs;
    g.kit = themeKit(f);
    g.quad([up(a, yb), up(c, yb), up(c, b.h), up(a, b.h)], [[u0, vb], [u0 + nu, vb], [u0 + nu, tv], [u0, tv]], tile, b.seed);
    g.kit = NO_KIT;
    if (b.store >= 0 && front) {
      const ns = Math.max(1, Math.round(len / STORE_W));
      // One shop per unit, picked per unit by the shader (variants = every shop design).
      g.kit = [STORES, -1, 1];
      g.quad([a, c, up(c, y0), up(a, y0)], [[0, 0], [ns, 0], [ns, 0.999], [0, 0.999]], b.store, b.seed);
      g.kit = NO_KIT;
    }
  };
  wall(FL, FR, b.w, true);
  wall(FR, BR, b.d);
  wall(BL, FL, b.d);
  wall(BR, BL, b.w);
  const front = seen(b.o.clone(), b.n.clone().negate());
  if (b.cornice && front) {
    // Stone ledge 0.6 m out from the top of the front.
    const out = b.n.clone().multiplyScalar(-0.6);
    const a = up(FL, b.h - 0.8).addScaledVector(vr, -0.3);
    const c = up(FR, b.h - 0.8).addScaledVector(vr, 0.3);
    const a2 = a.clone().add(out);
    const c2 = c.clone().add(out);
    const cm = ROOF_METRES[1]!;
    const L = (b.w + 0.6) / cm;
    const cl = ROOF_LAYERS[1]!;
    g.quad([a2, c2, up(c2, 0.8), up(a2, 0.8)], [[0, 0], [L, 0], [L, 0.8 / cm], [0, 0.8 / cm]], cl, b.seed, b.n.clone().negate());
    g.quad([a, c, c2, a2], [[0, 0], [L, 0], [L, 0.6 / cm], [0, 0.6 / cm]], cl, b.seed, v3(0, -1, 0));
  }
  if (b.awning >= 0 && b.store >= 0 && front) {
    // Striped canvas sloping out over the pavement.
    const inset = b.w * 0.08;
    const wl = up(FL, STORE_H - 0.3).addScaledVector(vr, inset).addScaledVector(b.n, -0.05);
    const wr = up(FR, STORE_H - 0.3).addScaledVector(vr, -inset).addScaledVector(b.n, -0.05);
    const ol = wl.clone().addScaledVector(b.n, -1.7).addScaledVector(UP, -0.85);
    const or = wr.clone().addScaledVector(b.n, -1.7).addScaledVector(UP, -0.85);
    const nu = Math.max(1, Math.round((b.w - 2 * inset) / 2.6));
    g.quad([ol, or, wr, wl], [[0, 0.05], [nu, 0.05], [nu, 0.95], [0, 0.95]], b.awning, b.seed, UP);
  }
}

/** Nearest-track-point queries on a grid (horizontal distance). */
class TrackIndex {
  private cells = new Map<string, number[]>();
  private pts: number[] = [];
  constructor(track: Track, private readonly cell = 24) {
    const S = createSample();
    for (let s = 0; s < track.length; s += 3) {
      sampleTrack(track, s, S);
      const i = this.pts.length / 3;
      this.pts.push(S.px, S.pz, s);
      const k = this.key(Math.floor(S.px / cell), Math.floor(S.pz / cell));
      let a = this.cells.get(k);
      if (!a) this.cells.set(k, (a = []));
      a.push(i);
    }
  }
  private key(i: number, j: number): string {
    return `${i},${j}`;
  }
  /** Distance to the road centre line, capped at `max`. */
  dist(x: number, z: number, max = 72): number {
    const r = Math.ceil(max / this.cell);
    const ci = Math.floor(x / this.cell);
    const cj = Math.floor(z / this.cell);
    let best = max * max;
    for (let i = ci - r; i <= ci + r; i++) {
      for (let j = cj - r; j <= cj + r; j++) {
        const a = this.cells.get(this.key(i, j));
        if (!a) continue;
        for (const k of a) {
          const dx = this.pts[k * 3]! - x;
          const dz = this.pts[k * 3 + 1]! - z;
          const d = dx * dx + dz * dz;
          if (d < best) best = d;
        }
      }
    }
    return Math.sqrt(best);
  }
}

/** Horizontal frame at s: position, unit tangent and right vectors on the ground plane. */
function flatFrame(track: Track, s: number, S: TrackSample): { p: V3; t: V3; r: V3; hw: number } {
  sampleTrack(track, s, S);
  const t = v3(S.tx, 0, S.tz).normalize();
  const r = v3(S.rx, 0, S.rz).normalize();
  return { p: v3(S.px, S.py, S.pz), t, r, hw: S.width / 2 };
}

export interface Downtown {
  update(camera: V3): void;
  dispose(): void;
}

export function buildDowntown(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, quality: QualityProfile, pass: PassBy[] = []): Downtown {
  const disp: { dispose(): void }[] = [];
  const S = createSample();
  const rng = new Rng(Math.round(track.length) * 31 + 5);
  const L = track.length;
  const index = new TrackIndex(track);
  // Road points every 8 m for the "can a driver see this wall" test (CULL_DIST: farther walls are fogged out).
  const roadPts: number[] = [];
  for (let s = 0; s < L; s += 8) {
    sampleTrack(track, s, S);
    roadPts.push(S.px, S.pz);
  }
  const seen: Seen = (c, out) => {
    for (let i = 0; i < roadPts.length; i += 2) {
      const dx = roadPts[i]! - c.x;
      const dz = roadPts[i + 1]! - c.z;
      if (dx * out.x + dz * out.z > 1 && dx * dx + dz * dz < CULL_DIST * CULL_DIST) return true;
    }
    return false;
  };
  const tunnels = track.tunnels;
  const inTunnel = (s: number, margin = 0): boolean => inRange(track, tunnels, s, margin);
  // Pavement width along the track: narrow walkways inside the tunnel, eased over 8 m at each end.
  const sidewalkAt = (s: number): number => {
    let k = 0;
    for (const t of tunnels) {
      const a = loopDelta(t.s0, s, L);
      const b = loopDelta(s, t.s1, L);
      const inside = Math.min(a, b);
      k = Math.max(k, THREE.MathUtils.clamp((inside + 4) / 8, 0, 1));
    }
    return THREE.MathUtils.lerp(SIDEWALK, SIDEWALK_TUNNEL, k);
  };

  // ---------------------------------------------------------------------------------------------
  // Kerbs and pavements
  // ---------------------------------------------------------------------------------------------
  {
    type Strip = { pos: number[]; uv: number[]; col: number[]; idx: number[] };
    const kerb = { pos: [] as number[], uv: [] as number[], col: [] as number[], idx: [] as number[] };
    const step = 2;
    const n = Math.ceil(L / step);
    // Cross sections (d0, y0) -> (d1, y1) for the right side; mirrored for the left.
    // Each with its shade: the gutter collects dirt, the kerb face less, the cut edge is in shadow.
    const kerbSecs: [(hw: number, sw: number) => [number, number, number, number], number][] = [
      [(hw) => [hw - 0.45, 0.006, hw, 0.006], 0.5], // gutter
      [(hw) => [hw, 0, hw, KERB_H], 0.78], // kerb face
      [(hw) => [hw, KERB_H, hw + KERB_W, KERB_H], 1], // kerb top
      [(hw, sw) => [hw + sw, KERB_H, hw + sw, -0.4], 0.7], // outer edge (seen in gaps between buildings)
    ];
    const paveSec = (hw: number, sw: number): [number, number, number, number] => [hw + KERB_W, KERB_H, hw + sw, KERB_H];
    // uvs in tiles of the scan's real size: u across (from the centre line), v along the street.
    const strip = (gb: Strip, sec: (hw: number, sw: number) => [number, number, number, number], side: number, tile: number, shade: number): void => {
      let prev = -1;
      for (let i = 0; i <= n; i++) {
        const s = (i * L) / n;
        const f = flatFrame(track, s % L, S);
        const sw = sidewalkAt(s % L);
        const [d0, y0, d1, y1] = sec(f.hw, sw);
        const a = f.p.clone().addScaledVector(f.r, side * d0).addScaledVector(UP, y0);
        const b = f.p.clone().addScaledVector(f.r, side * d1).addScaledVector(UP, y1);
        const v = s / tile;
        const i0 = gb.pos.length / 3;
        gb.pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
        // Vertical pieces (kerb face, cut edge) take their height as u.
        const u0 = (side * d0 + y0) / tile;
        const u1 = (side * d1 + y1) / tile;
        gb.uv.push(u0, v, u1, v);
        gb.col.push(shade, shade, shade, shade, shade, shade);
        if (prev >= 0) gb.idx.push(prev, prev + 1, i0 + 1, prev, i0 + 1, i0);
        prev = i0;
      }
    };
    // Pavements: each district lays its own paving (cityDistricts.ts); the kind changes at a slab joint on the border.
    const paves = new Map<PaveKind, Strip>();
    const paveStrip = (side: number): void => {
      for (let i = 0; i < n; i++) {
        const sa = (i * L) / n;
        const sb = ((i + 1) * L) / n;
        const kind = DISTRICTS[districtAt((sa + sb) / 2, L)]!.pave;
        let gb = paves.get(kind);
        if (!gb) paves.set(kind, (gb = { pos: [], uv: [], col: [], idx: [] }));
        const i0 = gb.pos.length / 3;
        for (const s of [sa, sb]) {
          const f = flatFrame(track, s % L, S);
          const [d0, y0, d1, y1] = paveSec(f.hw, sidewalkAt(s % L));
          const a = f.p.clone().addScaledVector(f.r, side * d0).addScaledVector(UP, y0);
          const b = f.p.clone().addScaledVector(f.r, side * d1).addScaledVector(UP, y1);
          gb.pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
          gb.uv.push((side * d0) / PAVE_TILE, s / PAVE_TILE, (side * d1) / PAVE_TILE, s / PAVE_TILE);
          gb.col.push(1, 1, 1, 1, 1, 1);
        }
        gb.idx.push(i0, i0 + 1, i0 + 3, i0, i0 + 3, i0 + 2);
      }
    };
    for (const side of [1, -1]) {
      for (const [sec, shade] of kerbSecs) strip(kerb, sec, side, KERB_TILE, shade);
      paveStrip(side);
    }
    const mk = (gb: Strip): THREE.BufferGeometry => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(gb.pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(gb.uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(gb.col, 3));
      g.setIndex(gb.idx);
      g.computeVertexNormals();
      return g;
    };
    for (const [kind, gb] of paves) {
      const paveMat = pavementMaterial(sky, kind);
      const pg = mk(gb);
      const pm = new THREE.Mesh(pg, paveMat);
      pm.receiveShadow = true;
      scene.add(pm);
      disp.push(paveMat, pg);
    }
    const kerbMat = kerbMaterial(sky);
    const kg = mk(kerb);
    const km = new THREE.Mesh(kg, kerbMat);
    km.receiveShadow = true;
    scene.add(km);
    disp.push(kerbMat, kg);
  }

  // ---------------------------------------------------------------------------------------------
  // Buildings
  // ---------------------------------------------------------------------------------------------
  const cells = new Map<string, { geo: CityGeo; cx: number; cz: number }>();
  const cellOf = (x: number, z: number): CityGeo => {
    const i = Math.floor(x / CELL);
    const j = Math.floor(z / CELL);
    const k = `${i},${j}`;
    let c = cells.get(k);
    if (!c) cells.set(k, (c = { geo: new CityGeo(), cx: (i + 0.5) * CELL, cz: (j + 0.5) * CELL }));
    return c.geo;
  };
  // Districts (cityDistricts.ts): each picks its designs from its own shuffled bag, so neighbours differ and every
  // design of the district shows up; near a border the neighbour district's bag is used now and then.
  const bags: number[][] = DISTRICTS.map(() => []);
  const lasts: number[] = DISTRICTS.map(() => -1);
  const nextDesign = (k: number): number => {
    let bag = bags[k]!;
    if (!bag.length) {
      bag = bags[k] = [...districtDesigns(k)];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [bag[i], bag[j]] = [bag[j]!, bag[i]!];
      }
      if (bag[bag.length - 1] === lasts[k]) bag.reverse();
    }
    lasts[k] = bag.pop()!;
    return lasts[k]!;
  };
  // Nearest road distance s for a point (fill blocks take the district of the street they stand behind).
  const nearestS = (x: number, z: number): number => {
    let best = Infinity;
    let bs = 0;
    for (let i = 0; i < roadPts.length; i += 2) {
      const dx = roadPts[i]! - x;
      const dz = roadPts[i + 1]! - z;
      const d = dx * dx + dz * dz;
      if (d < best) {
        best = d;
        bs = (i / 2) * 8;
      }
    }
    return bs;
  };
  const spec = (o: V3, n: V3, w: number, d: number, design: number, free: boolean, shops = 0.5): BoxSpec => {
    const f = FACADES[design]!;
    // The shop design is picked per unit in the shader. The district's share of street buildings gets a shop floor,
    // decided by a position hash.
    const shopOk = !free && !f.lobby && !f.dark;
    if (shopOk) rng.int(6);
    const pick = hash01(Math.floor(o.x * 3.7), Math.floor(o.z * 6.1));
    const store = shopOk && pick < shops ? STORE0 : -1;
    const y0 = store >= 0 ? STORE_H : 0;
    const fl = Math.round(rng.range(f.floors[0], f.floors[1] + 0.99));
    return {
      o,
      n,
      w,
      d,
      h: y0 + Math.max(2, fl) * f.mh,
      design,
      store,
      seed: rng.int(64),
      awning: shopOk && rng.chance(0.35) ? (store >= 0 ? AWNING0 : -100) + rng.int(2) : -1,
      cornice: !!f.cornice,
    };
  };
  // Facade dressing (cityDress.ts): its own meshes per map cell, drawn only near the camera.
  const dressPack = envPackIfReady('dress');
  const dressGeos = new Map<string, THREE.BufferGeometry>();
  const dressCells = new Map<string, CityGeo>();
  // Dev builds: where each piece went (the scratch shot tools aim at them through window.__dress).
  const dressLog: [string, number, number, number, number, number][] = [];
  if (import.meta.env.DEV) (window as unknown as { __dress: typeof dressLog }).__dress = dressLog;
  const dressOf = (x: number, z: number): CityGeo => {
    const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    let g = dressCells.get(k);
    if (!g) dressCells.set(k, (g = new CityGeo()));
    return g;
  };
  // Pieces wait until every building stands: one inside a neighbour (a side wall the next building covers) is dropped.
  const footprints: BoxSpec[] = [];
  const pendingDress: { geo: CityGeo; name: string; layers: readonly number[]; m: THREE.Matrix4; owner: number }[] = [];
  // Street furniture (cityFurniture.ts): merged per map cell like the dressing, lit parts in a glow mesh per cell.
  const pendingFurn: { name: string; m: THREE.Matrix4 }[] = [];
  const putF = (name: string, m: THREE.Matrix4): void => {
    pendingFurn.push({ name, m });
  };
  const glowCells = new Map<string, GlowGeo>();
  const glowOf = (p: V3): GlowGeo => {
    const k = `${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`;
    let g = glowCells.get(k);
    if (!g) glowCells.set(k, (g = new GlowGeo()));
    return g;
  };
  /** Pavement taken by pieces at the building line (cafe tables, plants, alley bins): kerb pieces may stand beside them. */
  const wallTaken: { s: number; side: number; r: number }[] = [];
  const hash01 = (a: number, b: number): number => {
    let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663)) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
  /**
   * Cafe tables in front of the cafes and restaurants, potted plants beside some shops and entrances (the unit kinds are
   * the ones the shader shows: shopUnit). Only where the front stands at the pavement (fronts pushed back on the
   * inside of bends have no pavement in front).
   */
  const shopFront = (b: BoxSpec, side: number, sc: number, f: { p: V3; t: V3; hw: number }): void => {
    if (b.o.clone().sub(f.p).dot(b.n) > f.hw + SIDEWALK + 0.7) return;
    const vr = v3(-b.n.z, 0, b.n.x);
    const out = b.n.clone().negate();
    const zAx = v3().crossVectors(out, UP);
    const ns = Math.max(1, Math.round(b.w / STORE_W));
    const uw = b.w / ns;
    const at2 = (along: number, off: number, yaw: number): THREE.Matrix4 => {
      const p = b.o.clone().addScaledVector(vr, -b.w / 2 + along).addScaledVector(out, off);
      p.y = b.o.y + KERB_H;
      return new THREE.Matrix4().makeBasis(out, UP, zAx).multiply(new THREE.Matrix4().makeRotationY(yaw)).setPosition(p);
    };
    const sOf = (along: number): number => (sc + b.o.clone().addScaledVector(vr, -b.w / 2 + along).sub(f.p).dot(f.t) + L) % L;
    for (let i = 0; i < ns; i++) {
      const k = shopUnit(i, b.seed);
      const h = hash01(b.seed * 131 + i, Math.round(b.o.x * 7) ^ Math.round(b.o.z * 13));
      const mid = (i + 0.5) * uw;
      if (k <= 2) {
        // Cafe and restaurants: one or two table sets, chairs along the wall.
        const sets = uw > 6.5 ? [mid - uw / 4, mid + uw / 4] : [mid];
        for (const a of sets) putF('terrace', at2(a, 1.05, (h - 0.5) * 0.3));
        wallTaken.push({ s: sOf(mid), side, r: uw / 2 });
      } else if ((k < REAL_SHOPS && h < 0.25) || (k === SHOP_COUNT - 2 && h < 0.4)) {
        for (const a of [i * uw + 0.45, (i + 1) * uw - 0.45]) putF('plant', at2(a, 0.42, h * 40 + a));
        wallTaken.push({ s: sOf(mid), side, r: uw / 2 });
      }
    }
  };
  const alleys: { s: number; side: number }[] = [];
  const place = (b: BoxSpec): void => {
    const g = cellOf(b.o.x + b.n.x * b.d * 0.5, b.o.z + b.n.z * b.d * 0.5);
    const owner = footprints.push(b) - 1;
    let dress: ((w: DressWall, i: number) => void) | undefined;
    if (dressPack) {
      const dg = dressOf(b.o.x + b.n.x * b.d * 0.5, b.o.z + b.n.z * b.d * 0.5);
      const info: DressBuilding = {
        theme: FACADES[b.design]!,
        y0: b.store >= 0 ? STORE_H : 0,
        h: b.h,
        shop: b.store >= 0,
        hash: Math.abs(Math.floor(b.o.x * 31.7) * 73856093 ^ Math.floor(b.o.z * 17.3) * 19349663),
      };
      // Dressing is drawn within DRESS_DIST of the camera, which rides the road: only walls by the road get it.
      dress = (w, i) =>
        index.dist((w.a.x + w.c.x) / 2, (w.a.z + w.c.z) / 2) < 40 &&
        dressWall(info, w, i, (name, layers, m) => pendingDress.push({ geo: dg, name, layers, m, owner }));
    }
    addBox(g, b, seen, dress);
    const f = FACADES[b.design]!;
    // Set-back crown on some towers.
    if (b.h > 55 && rng.chance(0.45) && b.w > 14 && b.d > 14) {
      const o2 = b.o.clone().addScaledVector(b.n, 3).addScaledVector(UP, b.h);
      const h2 = Math.round(rng.range(2, 6)) * f.mh;
      addBox(g, { ...b, o: o2, w: b.w - 6, d: b.d - 6, h: h2, store: -1, awning: -1, cornice: false }, seen);
    }
  };

  // Street frontage, both sides.
  for (const side of [1, -1]) {
    let s = rng.range(0, 8);
    let k = 0;
    while (s < L - 4) {
      let w = rng.range(11, 28);
      // Stop at the tunnel block (it is built on its own) and continue after it.
      const t = tunnels.find((r) => loopDelta(r.s0, s + w, L) > -1 && loopDelta(s, r.s1, L) > -1);
      if (t) {
        const room = loopDelta(s, t.s0, L) - 0.5;
        if (room < 7) {
          s = s + Math.max(0, loopDelta(s, t.s1, L)) + 0.5;
          continue;
        }
        w = room;
      }
      if (s + w > L) w = L - s;
      if (w < 5) break;
      const sc = s + w / 2;
      const f = flatFrame(track, sc, S);
      const D = f.hw + SIDEWALK + 0.15;
      const n = f.r.clone().multiplyScalar(side);
      const o = f.p.clone().addScaledVector(n, D);
      o.y = f.p.y;
      const vr = v3(-n.z, 0, n.x);
      // Push the front back until no part of it stands on the pavement (inside of bends).
      for (let k = 0; k < 4; k++) {
        const a = o.clone().addScaledVector(vr, -w / 2);
        const c = o.clone().addScaledVector(vr, w / 2);
        const m = Math.min(index.dist(a.x, a.z), index.dist(c.x, c.z), index.dist(o.x, o.z));
        if (m >= D - 0.25) break;
        o.addScaledVector(n, D - m);
      }
      // Shorten the depth until the back stays clear of every other part of the road.
      let d = rng.range(14, 30);
      for (; d > 6; d -= 2) {
        const bl = o.clone().addScaledVector(vr, -w / 2).addScaledVector(n, d);
        const br = o.clone().addScaledVector(vr, w / 2).addScaledVector(n, d);
        const bm = o.clone().addScaledVector(n, d);
        if (Math.min(index.dist(bl.x, bl.z), index.dist(br.x, br.z), index.dist(bm.x, bm.z)) >= D) break;
      }
      // Neighbours overlap by 0.4 m (no gaps on bends): every other front stands 0.15 m back, else the two
      // coplanar fronts z-fight in the overlap (user: "between some buildings some areas look like glitching").
      if (k++ % 2) o.addScaledVector(n, 0.15);
      const dk = districtBlend(sc, L, hash01(Math.round(sc * 10), side + 7));
      const b = spec(o, n, w + 0.4, d, nextDesign(dk), false, DISTRICTS[dk]!.shops);
      place(b);
      if (b.store >= 0) shopFront(b, side, sc, f);
      s += w;
      if (rng.chance(0.06)) {
        // An alley now and then (a bin or two stands at its mouth).
        const gap = rng.range(2.5, 4);
        alleys.push({ s: (s + gap / 2) % L, side });
        s += gap;
      }
    }
  }

  // Blocks filling the space between and around the streets, so the gaps and the views over low roofs show city.
  {
    const box = new THREE.Box3();
    for (let s = 0; s < L; s += 20) {
      sampleTrack(track, s, S);
      box.expandByPoint(v3(S.px, 0, S.pz));
    }
    box.expandByScalar(300);
    const gap = 38;
    for (let x = box.min.x; x < box.max.x; x += gap) {
      for (let z = box.min.z; z < box.max.z; z += gap) {
        if (!rng.chance(0.85 * Math.min(1, quality.scenery + 0.3))) continue;
        const cx = x + rng.range(-5, 5);
        const cz = z + rng.range(-5, 5);
        const w = rng.range(18, 32);
        const d = rng.range(18, 32);
        if (index.dist(cx, cz, 90) < 14 + SIDEWALK + 30 + Math.hypot(w, d) / 2) continue;
        const a = rng.range(-0.25, 0.25) + (rng.chance(0.5) ? 0 : Math.PI / 2);
        const n = v3(Math.cos(a), 0, Math.sin(a));
        const o = v3(cx, 0, cz).addScaledVector(n, -d / 2);
        const ns = nearestS(cx, cz);
        place(spec(o, n, w, d, nextDesign(districtBlend(ns, L, hash01(Math.round(cx), Math.round(cz)))), true));
      }
    }
  }

  // ---------------------------------------------------------------------------------------------
  // The tunnel: a block over the road with portals, a vaulted tube inside, ceiling lights
  // ---------------------------------------------------------------------------------------------
  const tunnelGlow: V3[] = [];
  const tunnelLens = sky.lampsOn ? new THREE.Color(1.0, 0.78, 0.42).multiplyScalar(1.6) : new THREE.Color(0.55, 0.55, 0.52);
  const bulkLens = new THREE.Color(1.0, 0.86, 0.6).multiplyScalar(sky.lampsOn ? 1.2 : 0.8);
  const exitGreen = new THREE.Color(0.1, 0.95, 0.35).multiplyScalar(1.1);
  const tunnelPools: THREE.Matrix4[] = [];
  const tunnelGeo = new CityGeo();
  for (const t of tunnels) {
    pass.push({ s: t.s0, d: 0, size: 2 }, { s: t.s1 % L, d: 0, size: 2 });
    const fd = FACADES[TUNNEL_THEME]!;
    const design = layerOf(fd);
    const H = 9 * fd.mh;
    const len = loopDelta(t.s0, t.s1, L);
    const K = 18;
    const arch = (A: number, B: number, k: number): [number, number] => {
      const th = (k / K) * Math.PI;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      return [A * Math.sign(c) * Math.pow(Math.abs(c), TUNNEL_EXP), B * Math.pow(Math.abs(sn), TUNNEL_EXP)];
    };
    const at = (f: { p: V3; r: V3 }, d: number, y: number): V3 => f.p.clone().addScaledVector(f.r, d).addScaledVector(UP, y);
    const steps = Math.ceil(len / 2);
    let prev: { f: ReturnType<typeof flatFrame>; s: number } | null = null;
    for (let i = 0; i <= steps; i++) {
      const s = (t.s0 + (i / steps) * len) % L;
      const f = flatFrame(track, s, S);
      const A = f.hw + SIDEWALK_TUNNEL;
      const W = f.hw + SIDEWALK + MEGA_OUT;
      if (prev) {
        const pf = prev.f;
        const pA = pf.hw + SIDEWALK_TUNNEL;
        const pW = pf.hw + SIDEWALK + MEGA_OUT;
        // Vault, facing in. Bands by height (the same on both sides): tiles from the walkway to ~2 m (grime at the
        // foot), tiles to ~3.4 m (blue stripe, dark trim), sprayed concrete, then a dark crown. Tiles are mapped by
        // height inside their band, concrete by arc length from the walkway (uv in layer widths, i.e. metres / m).
        const yk = (kk: number): number => arch(A, TUNNEL_H, kk)[1];
        const arcTo = (kk: number): number => {
          const j = Math.min(kk, K - kk);
          let a = 0;
          for (let i = 0; i < j; i++) {
            const [x0, h0] = arch(A, TUNNEL_H, i);
            const [x1, h1] = arch(A, TUNNEL_H, i + 1);
            a += Math.hypot(x1 - x0, h1 - h0);
          }
          return a;
        };
        for (let k = 0; k < K; k++) {
          const [d0, y0] = arch(pA, TUNNEL_H, k);
          const [d1, y1] = arch(pA, TUNNEL_H, k + 1);
          const [e0, z0] = arch(A, TUNNEL_H, k);
          const [e1, z1] = arch(A, TUNNEL_H, k + 1);
          const ctr = at(f, 0, TUNNEL_H * 0.4);
          const q = [at(pf, d0, y0), at(pf, d1, y1), at(f, e1, z1), at(f, e0, z0)];
          const mid = q[0]!.clone().add(q[2]!).multiplyScalar(0.5);
          const band = Math.min(k, K - 1 - k);
          const [tile, m] = band === 0 ? [TUN_TILE_LO, 2] : band === 1 ? [TUN_TILE_HI, 2] : band < 6 ? [TUN_SHOT, 2.5] : [TUN_CROWN, 2.5];
          const vv = (kk: number): number =>
            band === 0 ? Math.min(0.999, yk(kk) / yk(1)) : band === 1 ? Math.min(0.999, (yk(kk) - yk(1)) / (yk(2) - yk(1))) : arcTo(kk) / m;
          const u0 = prev.s / m;
          const u1 = (prev.s + len / steps) / m;
          g4(tunnelGeo, q, [[u0, vv(k)], [u0, vv(k + 1)], [u1, vv(k + 1)], [u1, vv(k)]], tile, ctr.sub(mid));
        }
        // Outer side walls and roof of the block.
        for (const side of [1, -1]) {
          const a = at(pf, side * pW, 0);
          const b = at(f, side * W, 0);
          const nu0 = prev.s / fd.mw;
          const nu1 = (prev.s + len / steps) / fd.mw;
          const fl = H / fd.mh;
          if (!seen(a.clone().add(b).multiplyScalar(0.5), f.r.clone().multiplyScalar(side))) continue;
          tunnelGeo.kit = themeKit(fd);
          g4(tunnelGeo, [a, b, b.clone().setY(b.y + H), a.clone().setY(a.y + H)], [[nu0, 0], [nu1, 0], [nu1, fl], [nu0, fl]], design, f.r.clone().multiplyScalar(side));
          tunnelGeo.kit = NO_KIT;
        }
      }
      // Ceiling lights: one row down the middle, a caged linear luminaire every 12 m (user: few, spaced apart),
      // always there, lit at dusk and night with a soft yellow pool on the road below each.
      const base = new THREE.Matrix4().makeBasis(f.r, UP, f.t.clone().negate());
      if (i % 6 === 3 && i < steps) {
        const [d, y] = arch(A - 0.05, TUNNEL_H - 0.05, K / 2);
        const m = base.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)).setPosition(at(f, d, y));
        putF('tunnel-lamp', m);
        const lens = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.7, 0));
        glowOf(at(f, d, y)).quadXZ(lens, 0.95, 0.12, tunnelLens, true);
        tunnelGlow.push(at(f, d, y - 0.74));
        tunnelPools.push(new THREE.Matrix4().makeTranslation(at(f, d, 0.035)));
      }
      if (i < steps) {
        // The vault wall at height h on one side: the point and the matrix facing into the tunnel (+z inward).
        const wallAt = (side: number, h: number, out = 0): THREE.Matrix4 => {
          const th = Math.asin(Math.pow(Math.min(1, h / TUNNEL_H), 1 / TUNNEL_EXP));
          const d = side * (A * Math.pow(Math.cos(th), TUNNEL_EXP) - out);
          const inward = f.r.clone().multiplyScalar(-side);
          const x = UP.clone().cross(inward);
          return new THREE.Matrix4().makeBasis(x, UP, inward).setPosition(at(f, d, h));
        };
        // Cable trays along both walls at 4.6 m, continuous.
        for (const side of [1, -1]) putF('tray', base.clone().setPosition(at(f, side * (A * Math.pow(Math.cos(Math.asin(Math.pow(4.6 / TUNNEL_H, 1 / TUNNEL_EXP))), TUNNEL_EXP) - 0.2), 4.6)));
        // Bulkhead lamps every 24 m, staggered (always lit, dim: emergency lighting).
        const j = i % 12;
        if (j === 0 || j === 6) {
          const side = j === 0 ? 1 : -1;
          const m = wallAt(side, 2.7, 0.02);
          putF('bulkhead', m);
          glowOf(at(f, 0, 2.7)).quadZ(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.135)), 0.16, 0.3, bulkLens);
        }
        // Emergency exit signs every 50 m on alternate sides, at 2.3 m, lit green day and night.
        if (i % 25 === 12) {
          const side = (i / 25) % 2 < 1 ? 1 : -1;
          const m = wallAt(side, 2.3, 0.02);
          putF('exit-sign', m);
          glowOf(at(f, 0, 2.3)).quadZ(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.074)), 0.58, 0.26, exitGreen);
        }
        // Jet fan pairs at a third and two thirds of the way through, hung either side of the crown.
        if (i === Math.round(steps / 3) || i === Math.round((2 * steps) / 3)) {
          for (const side of [1, -1]) {
            const d = side * 2.3;
            const th = Math.acos(Math.pow(Math.abs(d) / A, 1 / TUNNEL_EXP));
            const top = TUNNEL_H * Math.pow(Math.sin(th), TUNNEL_EXP) - 0.05;
            putF('jetfan', base.clone().setPosition(at(f, d, top)));
          }
        }
      }
      prev = { f, s: (i / steps) * len };
    }
    // Portals at both ends: the block's face with the vault cut out, and a concrete frame around the opening.
    for (const [s, outward] of [
      [t.s0, -1],
      [t.s1, 1],
    ] as const) {
      const f = flatFrame(track, s % L, S);
      const A = f.hw + SIDEWALK_TUNNEL;
      const W = f.hw + SIDEWALK + MEGA_OUT;
      const out = f.t.clone().multiplyScalar(outward);
      const fu = (d: number): number => d / fd.mw;
      const fv = (y: number): number => y / fd.mh;
      const rectHit = (d: number, y: number): [number, number] => {
        // Ray from (0, 0) through (d, y) to the block outline [-W, W] x [0, H].
        const kx = Math.abs(d) > 1e-6 ? W / Math.abs(d) : Infinity;
        const ky = y > 1e-6 ? H / y : Infinity;
        const k = Math.min(kx, ky);
        return [d * k, y * k];
      };
      const edge = (d: number): number => (Math.abs(Math.abs(d) - W) < 1e-3 ? (d > 0 ? 0 : 2) : 1);
      for (let k = 0; k < K; k++) {
        const [d0, y0] = arch(A, TUNNEL_H, k);
        const [d1, y1] = arch(A, TUNNEL_H, k + 1);
        const [o0x, o0y] = rectHit(d0, y0);
        const [o1x, o1y] = rectHit(d1, y1);
        const P = (d: number, y: number): V3 => at(f, d, y);
        tunnelGeo.kit = themeKit(fd);
        g4(tunnelGeo, [P(d0, y0), P(d1, y1), P(o1x, o1y), P(o0x, o0y)], [[fu(d0), fv(y0)], [fu(d1), fv(y1)], [fu(o1x), fv(o1y)], [fu(o0x), fv(o0y)]], design, out);
        const e0 = edge(o0x);
        const e1 = edge(o1x);
        if (e0 !== e1) {
          const cx = e0 === 0 || e1 === 0 ? W : -W;
          tunnelGeo.tri([P(o0x, o0y), P(cx, H), P(o1x, o1y)], [[fu(o0x), fv(o0y)], [fu(cx), fv(H)], [fu(o1x), fv(o1y)]], design, 0, out);
        }
        tunnelGeo.kit = NO_KIT;
        // Concrete portal frame, 1.1 m wide, standing 0.5 m proud of the face.
        const [g0, h0] = arch(A + 1.1, TUNNEL_H + 1.0, k);
        const [g1, h1] = arch(A + 1.1, TUNNEL_H + 1.0, k + 1);
        const Q = (d: number, y: number, o: number): V3 => at(f, d, y).addScaledVector(out, o);
        const len01 = Math.hypot(d1 - d0, y1 - y0) / 2;
        const uvq = [[0, 0], [len01, 0], [len01, 0.55], [0, 0.55]];
        g4(tunnelGeo, [Q(d0, y0, 0.5), Q(d1, y1, 0.5), Q(g1, h1, 0.5), Q(g0, h0, 0.5)], uvq, TUN_PORTAL, out);
        const centre = at(f, 0, TUNNEL_H * 0.4);
        const mid = Q((d0 + d1) / 2, (y0 + y1) / 2, 0.25);
        g4(tunnelGeo, [Q(d0, y0, 0), Q(d1, y1, 0), Q(d1, y1, 0.5), Q(d0, y0, 0.5)], uvq, TUN_PORTAL, centre.clone().sub(mid));
        const mid2 = Q((g0 + g1) / 2, (h0 + h1) / 2, 0.25);
        g4(tunnelGeo, [Q(g0, h0, 0), Q(g1, h1, 0), Q(g1, h1, 0.5), Q(g0, h0, 0.5)], uvq, TUN_PORTAL, mid2.sub(centre));
      }
    }
  }

  if (dressPack) {
    const inside = (x: number, z: number, skip: number): boolean =>
      footprints.some((f, i) => {
        if (i === skip) return false;
        const dx = x - f.o.x;
        const dz = z - f.o.z;
        const across = Math.abs(dx * -f.n.z + dz * f.n.x);
        const depth = dx * f.n.x + dz * f.n.z;
        return across < f.w / 2 && depth > -0.05 && depth < f.d;
      });
    for (const p of pendingDress) {
      const e = p.m.elements;
      if (inside(e[12]!, e[14]!, p.owner)) continue;
      let src = dressGeos.get(p.name);
      if (!src) dressGeos.set(p.name, (src = dressPack.geometry(p.name)));
      p.geo.addMesh(src, p.layers, p.m);
      if (import.meta.env.DEV) dressLog.push([p.name, e[12]!, e[13]!, e[14]!, e[8]!, e[10]!]);
    }
  }

  // One mesh per map cell (plus the tunnel block), all on the shared building material.
  // Colour layers at 512 px on Medium/High, 256 on Low (GPU memory on integrated graphics).
  const cityMat = cityMaterial(sky, quality.scenery >= 0.8 ? 512 : 256, quality.scenery >= 0.8);
  disp.push(cityMat, { dispose: releaseCityArrays });
  const chunks: { mesh: THREE.Mesh; cx: number; cz: number; r: number }[] = [];
  for (const c of cells.values()) {
    if (c.geo.empty) continue;
    const g = c.geo.build();
    const m = new THREE.Mesh(g, cityMat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    scene.add(m);
    disp.push(g);
    const bb = g.boundingBox!;
    const ctr = bb.getCenter(v3());
    chunks.push({ mesh: m, cx: ctr.x, cz: ctr.z, r: Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 });
  }
  if (!tunnelGeo.empty) {
    const g = tunnelGeo.build();
    const m = new THREE.Mesh(g, cityMat);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    disp.push(g);
  }
  // Tunnel lamps lit at dusk and night only: a small glow each and soft pools of yellow light on the road below
  // (the fittings are furniture, always there).
  if (tunnelGlow.length && sky.lampsOn) {
    const dot = softDotTexture();
    const gg = new THREE.BufferGeometry().setFromPoints(tunnelGlow);
    const gm = new THREE.PointsMaterial({ color: new THREE.Color(0xffb236).multiplyScalar(0.9), map: dot, size: 2.4, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    scene.add(new THREE.Points(gg, gm));
    const pg = new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0xffc455).multiplyScalar(0.24), transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const pi = new THREE.InstancedMesh(pg, pm, tunnelPools.length);
    tunnelPools.forEach((m, i) => pi.setMatrixAt(i, m));
    pi.renderOrder = 1;
    pi.frustumCulled = false;
    scene.add(pi);
    disp.push(dot, gg, gm, pg, pm);
  }

  // Ground between everything (seen through alleys and gaps).
  {
    const c = v3();
    for (let s = 0; s < L; s += 50) {
      sampleTrack(track, s, S);
      c.x += S.px;
      c.z += S.pz;
    }
    c.multiplyScalar(50 / L);
    const g = new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2).translate(c.x, -0.03, c.z);
    const m = new THREE.MeshStandardMaterial({ color: sky.lampsOn ? 0x2b2c2e : 0x55575a, roughness: 1 });
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = true;
    scene.add(mesh);
    disp.push(g, m);

    // A ring of distant towers for the skyline over the rooftops.
    const spots = [];
    const box = new THREE.Box3();
    for (let s = 0; s < L; s += 20) {
      sampleTrack(track, s, S);
      box.expandByPoint(v3(S.px, 0, S.pz));
    }
    const R = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
    for (let i = 0; i < Math.round(70 * quality.scenery) + 12; i++) {
      const a = rng.range(0, Math.PI * 2);
      const r = R + rng.range(420, 1100);
      const w = rng.range(26, 48);
      spots.push({ x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, h: rng.range(90, 300), w, d: w * rng.range(0.7, 1.3) });
    }
    addTowers(scene, rng, spots, -0.03, sky.lampsOn ? 0.35 : 0.03, sky.lampsOn ? 1.3 : 0, disp);
  }

  // ---------------------------------------------------------------------------------------------
  // Street furniture
  // ---------------------------------------------------------------------------------------------
  // Zones across the pavement: kerb pieces (lights, signs, bins, bollards, hydrants, planters) and pieces at the
  // building line (benches, cafe tables, plants) may share a stretch; 'all' (crossings) keeps both clear.
  type Zone = 'kerb' | 'wall' | 'all';
  const taken: { s: number; side: number; r: number; zone: Zone }[] = wallTaken.map((t) => ({ ...t, zone: 'wall' as Zone }));
  const free = (s: number, side: number, r: number, zone: Zone = 'kerb'): boolean => {
    if (inTunnel(s, 6)) return false;
    if (Math.abs(loopDelta(0, s, L)) < 12) return false;
    for (const c of track.checkpoints) if (Math.abs(loopDelta(c, s, L)) < 4) return false;
    for (const t of taken) {
      if (t.side !== side || (t.zone !== zone && t.zone !== 'all' && zone !== 'all')) continue;
      if (Math.abs(loopDelta(t.s, s, L)) < t.r + r) return false;
    }
    return true;
  };
  const take = (s: number, side: number, r: number, zone: Zone = 'kerb'): void => {
    taken.push({ s, side, r, zone });
  };
  const m4 = new THREE.Matrix4();
  /** Matrix at (s, d) on the pavement facing `facing` (1 = towards oncoming cars, i.e. -tangent). */
  const at = (s: number, d: number, y = KERB_H, rotY = 0, scale = 1): THREE.Matrix4 => {
    const f = flatFrame(track, s, S);
    const m = new THREE.Matrix4().makeBasis(f.r, UP, f.t.clone().negate());
    if (rotY) m.multiply(m4.makeRotationY(rotY));
    if (scale !== 1) m.scale(v3(scale, scale, scale));
    return m.setPosition(f.p.clone().addScaledVector(f.r, d).addScaledVector(UP, y));
  };
  const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[], cast = true): THREE.InstancedMesh | null => {
    disp.push(geo);
    if (!mats.length) return null;
    const inst = new THREE.InstancedMesh(geo, mat, mats.length);
    mats.forEach((m, i) => inst.setMatrixAt(i, m));
    inst.castShadow = cast;
    inst.receiveShadow = true;
    scene.add(inst);
    return inst;
  };
  const hwAt = (s: number): number => {
    sampleTrack(track, s, S);
    return S.width / 2;
  };

  // Crossings: zebra stripes on gentle stretches, with crossing signs and traffic lights beside them.
  const crossings: number[] = [];
  for (let s = 140; s < L - 140 && crossings.length < 5; s += 37) {
    sampleTrack(track, s, S);
    if (Math.abs(S.curvR) > 0.004 || inTunnel(s, 30) || S.flags & TrackFlag.RAMP) continue;
    if (track.jumps.some((j) => Math.abs(loopDelta(j.s, s, L)) < 60)) continue;
    if (crossings.some((c) => Math.abs(loopDelta(c, s, L)) < 380)) continue;
    crossings.push(s);
  }
  {
    const zebra = { pos: [] as number[], idx: [] as number[] };
    for (const c of crossings) {
      const hw = hwAt(c);
      for (let d = -hw + 0.9; d < hw - 0.6; d += 1.1) {
        const i0 = zebra.pos.length / 3;
        for (const [ds, dd] of [
          [-1.6, 0],
          [-1.6, 0.55],
          [1.6, 0.55],
          [1.6, 0],
        ] as const) {
          const f = flatFrame(track, c + ds, S);
          const p = f.p.clone().addScaledVector(f.r, d + dd).addScaledVector(UP, 0.014);
          zebra.pos.push(p.x, p.y, p.z);
        }
        zebra.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
      }
      for (const side of [1, -1]) take(c, side, 6, 'all');
    }
    if (zebra.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(zebra.pos, 3));
      g.setIndex(zebra.idx);
      g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({ color: 0xd9d7d0, roughness: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      scene.add(mesh);
      disp.push(g, m);
    }
  }

  // Street surface details: tactile paving at the crossings, drain grates in the gutters, manhole covers on the road.
  {
    // Tactile paving: a 0.9 m strip at the kerb, as wide as the zebra, on both pavements.
    const tac = { pos: [] as number[], uv: [] as number[], idx: [] as number[] };
    for (const c of crossings) {
      for (const side of [1, -1]) {
        const i0 = tac.pos.length / 3;
        for (const [ds, dd] of [[-1.6, 0], [-1.6, 0.9], [1.6, 0.9], [1.6, 0]] as const) {
          const f = flatFrame(track, c + ds, S);
          const d = f.hw + KERB_W + 0.05 + dd;
          const p = f.p.clone().addScaledVector(f.r, side * d).addScaledVector(UP, KERB_H + 0.004);
          tac.pos.push(p.x, p.y, p.z);
          tac.uv.push(dd / TACTILE_TILE, ds / TACTILE_TILE);
        }
        tac.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
      }
    }
    if (tac.idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(tac.pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(tac.uv, 2));
      g.setIndex(tac.idx);
      g.computeVertexNormals();
      // The normal map needs tangents that agree with the uvs; up-facing either way round.
      const nor = g.getAttribute('normal') as THREE.BufferAttribute;
      for (let i = 0; i < nor.count; i++) nor.setXYZ(i, 0, 1, 0);
      const m = tactileMaterial(sky);
      m.side = THREE.DoubleSide;
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      scene.add(mesh);
      disp.push(g, m);
    }

    const nearCrossing = (s: number, r: number): boolean => crossings.some((c) => Math.abs(loopDelta(c, s, L)) < r);
    const onFeature = (s: number, r: number): boolean => {
      for (let o = -r; o <= r; o += 1) {
        sampleTrack(track, (s + o + L) % L, S);
        if (S.flags & (TrackFlag.GAP | TrackFlag.RAMP | TrackFlag.LOOP)) return true;
      }
      if (track.jumps.some((j) => Math.abs(loopDelta(j.s, s, L)) < j.length + r + 4)) return true;
      if (track.roadblocks.some((b) => Math.abs(loopDelta(b.s, s, L)) < r + 4)) return true;
      if (track.boosts.some((b) => Math.abs(loopDelta(b.s, s, L)) < r + 6)) return true;
      return Math.abs(loopDelta(0, s, L)) < 20;
    };
    const flat = (s: number, d: number, y: number, yaw: number): THREE.Matrix4 => {
      const f = flatFrame(track, s, S);
      const m = new THREE.Matrix4().makeBasis(f.r, UP, f.t.clone().negate());
      if (yaw) m.multiply(m4.makeRotationY(yaw));
      return m.setPosition(f.p.clone().addScaledVector(f.r, d).addScaledVector(UP, y));
    };
    // Drain grates in the gutter every 30-45 m on each side.
    const grates: THREE.Matrix4[] = [];
    for (const side of [1, -1]) {
      for (let s = rng.range(6, 30); s < L - 6; s += rng.range(30, 45)) {
        if (nearCrossing(s, 5) || onFeature(s, 1)) continue;
        grates.push(flat(s, side * (hwAt(s) - 0.24), 0.012, 0));
      }
    }
    // Manhole covers in the lanes, now and then.
    const holes: THREE.Matrix4[] = [];
    for (let s = rng.range(40, 120); s < L - 20; s += rng.range(90, 190)) {
      if (nearCrossing(s, 6) || onFeature(s, 2)) continue;
      const hw = hwAt(s);
      const lane = (rng.int(3) - 1) * (hw * 2 - 1.4) / 3;
      holes.push(flat(s, lane + rng.range(-0.8, 0.8), 0.016, rng.range(-0.15, 0.15)));
    }
    // Sizes match the cropped scans (grate 1.57:1, long side along the kerb; cover nearly square).
    const grateGeo = new THREE.PlaneGeometry(0.66, 0.42).rotateX(-Math.PI / 2).rotateY(Math.PI / 2);
    const holeGeo = new THREE.PlaneGeometry(0.76, 0.78).rotateX(-Math.PI / 2);
    const grateMat = decalMaterial('city/grate.png', 0.5, 0.6);
    const holeMat = decalMaterial('city/manhole.png', 0.4, 0.6);
    // The cover's concrete infill is lighter than the asphalt around it: tone it into the road.
    holeMat.color.setScalar(0.62);
    disp.push(grateMat, holeMat);
    for (const inst of [instanced(grateGeo, grateMat, grates, false), instanced(holeGeo, holeMat, holes, false)]) if (inst) inst.castShadow = false;
  }

  // Start area at night: LED floodlights under the start gantry's top beam and a mobile lighting tower on each side of
  // the grid, plus two floodlights on the back of the gantry facing the line. Real spot lights light the area (user:
  // painted pools lit random patches; the whole start/finish area should read, cars included, but not glaring): a wide
  // soft beam from the gantry down the grid, one from the back of the gantry over the line, one from each tower on
  // the road beside it. No shadows. Off by day (grey lenses). `START_LUX` = light on the aimed point.
  const START_LUX = 2.1;
  const startGlow: V3[] = [];
  const floodCol = sky.lampsOn ? new THREE.Color(1.0, 0.97, 0.9).multiplyScalar(0.9) : new THREE.Color(0.5, 0.52, 0.55);
  const pt = (s: number, d: number, y: number): V3 => v3().setFromMatrixPosition(at((s + L) % L, d, y));
  const lensAt = (m: THREE.Matrix4, w: number, h: number): void => {
    const lens = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.056));
    const lp = v3().setFromMatrixPosition(lens);
    glowOf(lp).quadZ(lens, w, h, floodCol);
    startGlow.push(lp);
  };
  // Decay 2: the headlight dimming on car bodies skips these (`HEADLIGHT_ONLY`).
  const spot = (from: V3, to: V3, lux: number, angle: number, extra = 10, soft = 0.85): void => {
    if (!sky.lampsOn) return;
    const d = from.distanceTo(to);
    const l = new THREE.SpotLight(0xfff3e2, lux * d * d, d + extra, angle, soft, 2);
    l.position.copy(from);
    l.target.position.copy(to);
    scene.add(l, l.target);
  };
  {
    const ghw = hwAt(0) + 0.36;
    const xs = ghw - 1.6 > 5.2 ? [ghw - 0.7, ghw - 1.6] : [ghw - 0.7];
    for (const sx of [-1, 1]) {
      for (const x of xs) {
        for (const yaw of [0, Math.PI]) {
          const m = at(0, sx * x, 8.2 + 0.65, yaw);
          putF('flood', m);
          lensAt(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.5, 0.25)).multiply(new THREE.Matrix4().makeRotationX(FLOOD_TILT)), 0.4, 0.26);
        }
      }
    }
    spot(pt(-0.6, 0, 8.4), pt(-28, 0, 0), START_LUX, 0.5, 22);
    // The line itself: one beam per back floodlight, set 1.2 m ahead so the gantry's lower beam stays out of the cone
    // (it burned white 1.6 m under a light over the beam).
    for (const sx of [-1, 1]) spot(pt(1.2, sx * (ghw - 0.7), 8.35), pt(0, sx * ghw * 0.45, 0), START_LUX * 3, 0.5, 8, 0.5);
    const towerS = -GRID_FRONT - GRID_SPACING * 1.1;
    // The towers are brought in for night races only (user): none by day or at dusk.
    for (const [s0, side] of sky.lampsOn && !sky.sky ? ([[towerS, 1], [towerS, -1]] as const) : []) {
      const s = (s0 + L) % L;
      const hw = hwAt(s);
      const m = at(s, side * (hw + 2.3), KERB_H, side > 0 ? Math.PI : 0);
      take(s, side, 1.6, 'all');
      putF('tower', m);
      for (const [y, z] of TOWER_HEADS) {
        const hm = m.clone()
          .multiply(new THREE.Matrix4().makeTranslation(0.22, y, z))
          .multiply(new THREE.Matrix4().makeRotationZ(-TOWER_TILT))
          .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
          .multiply(new THREE.Matrix4().makeRotationX(FLOOD_TILT));
        lensAt(hm, 0.4, 0.26);
      }
      spot(pt(s0, side * (hw + 2.1), KERB_H + TOWER_H), pt(s0 - 6, side * 1.5, 0), START_LUX * 0.8, 0.5, 6);
    }
  }
  if (sky.lampsOn && startGlow.length) {
    const halo = haloTexture();
    const g = new THREE.BufferGeometry().setFromPoints(startGlow);
    const m = new THREE.PointsMaterial({ color: new THREE.Color(0xfff2dc).multiplyScalar(0.28), map: halo, size: 1.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    scene.add(new THREE.Points(g, m));
    disp.push(halo, g, m);
  }

  // Modern street lights: both sides, staggered, every 30 m, the arm reaching out over the road. The old town has
  // heritage lanterns instead (user: only there; cityDistricts.ts), closer together and lower.
  const glow: V3[] = [];
  const pools: THREE.Matrix4[] = [];
  const on = sky.lampsOn;
  const lensCol = on ? new THREE.Color(1.0, 0.88, 0.7).multiplyScalar(1.7) : new THREE.Color(0.5, 0.52, 0.55);
  const heritage = (s: number): boolean => !!dressPack && DISTRICTS[districtAt(s, L)]!.heritage;
  const lanternGlow: V3[] = [];
  const lanternPools: THREE.Matrix4[] = [];
  const lanternCol = new THREE.Color(1.0, 0.74, 0.42).multiplyScalar(1.5);
  for (const side of [1, -1]) {
    for (let s = side > 0 ? 6 : 17; s < L - 6; s += 22) {
      if (!heritage(s) || !free(s, side, 1.5)) continue;
      const toLine = loopDelta(0, s, L);
      if (toLine > -70 && toLine < 30) continue;
      take(s, side, 1.5);
      const hw = hwAt(s);
      const m = at(s, side * (hw + 0.6), KERB_H, 0, LANTERN_SCALE);
      putF('lantern', m);
      pass.push({ s, d: side * (hw + 0.6), size: 0 });
      const c = v3(0, LANTERN_GLASS_Y, 0).applyMatrix4(m);
      if (on) {
        // The lit glass: a quad just outside each of the four panes.
        for (let k = 0; k < 4; k++) {
          const q = m.clone().multiply(new THREE.Matrix4().makeRotationY((k * Math.PI) / 2)).multiply(new THREE.Matrix4().makeTranslation(0, LANTERN_GLASS_Y, LANTERN_GLASS_R));
          glowOf(c).quadZ(q, LANTERN_GLASS_W, LANTERN_GLASS_H, lanternCol);
        }
        lanternGlow.push(c);
        lanternPools.push(at(s, side * (hw - 1.4), 0.03));
      }
    }
  }
  if (lanternGlow.length) {
    const halo = haloTexture();
    const g = new THREE.BufferGeometry().setFromPoints(lanternGlow);
    const m = new THREE.PointsMaterial({ color: new THREE.Color(0xffc488).multiplyScalar(0.5), map: halo, size: 1.7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    scene.add(new THREE.Points(g, m));
    const pg = new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: halo, color: new THREE.Color(0xffb870).multiplyScalar(0.38), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const pi = instanced(pg, pm, lanternPools, false);
    if (pi) pi.renderOrder = 1;
    disp.push(halo, g, m, pm);
  }
  for (const side of [1, -1]) {
    for (let s = side > 0 ? 8 : 23; s < L - 6; s += 30) {
      if (heritage(s) || !free(s, side, 2)) continue;
      // None by the start: the gantry and the towers light it (a warm street light there clashed, user).
      const toLine = loopDelta(0, s, L);
      if (toLine > -70 && toLine < 30) continue;
      take(s, side, 2);
      const hw = hwAt(s);
      // Local +x points at the road.
      const m = at(s, side * (hw + 0.75), KERB_H, side > 0 ? Math.PI : 0);
      putF('light', m);
      pass.push({ s, d: side * (hw + 0.75), size: 0 });
      const lens = m.clone().multiply(new THREE.Matrix4().makeTranslation(LIGHT_ARM - 0.1, LIGHT_H + 0.035, 0));
      const lp = v3().setFromMatrixPosition(lens);
      glowOf(lp).quadXZ(lens, 0.66, 0.24, lensCol, true);
      glow.push(lp.clone().setY(lp.y - 0.08));
      pools.push(at(s, side * (hw + 0.75 - LIGHT_ARM + 0.1), 0.03));
    }
  }
  if (on && glow.length) {
    const g = new THREE.BufferGeometry().setFromPoints(glow);
    // A slight soft halo under the LED head (gaussian, no hard rim) and a light pool on the road below it.
    const halo = haloTexture();
    disp.push(halo);
    const m = new THREE.PointsMaterial({ color: new THREE.Color(0xffd6a0).multiplyScalar(0.55), map: halo, size: 2.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    scene.add(new THREE.Points(g, m));
    const pg = new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: halo, color: new THREE.Color(0xffcf96).multiplyScalar(0.42), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const pi = instanced(pg, pm, pools, false);
    if (pi) pi.renderOrder = 1;
    disp.push(g, m, pm);
  }

  // Road signs.
  const signs: THREE.Matrix4[][] = Array.from({ length: SIGN_KINDS }, () => []);
  const addSign = (s: number, side: number, kinds: number[]): void => {
    const hw = hwAt(s);
    const d = side * (hw + 0.5);
    putF('sign-post', at(s, d));
    kinds.forEach((k, i) => signs[k]!.push(at(s, d, KERB_H + 2.3 - i * 0.78)));
  };
  for (const c of crossings) for (const side of [1, -1]) addSign(c - 8, side, [6]);
  for (const side of [1, -1]) {
    let s = rng.range(10, 40);
    while (s < L - 10) {
      if (free(s, side, 1.5)) {
        take(s, side, 1.5);
        // A bend warning before tight corners, otherwise a random city sign; now and then two on one post.
        sampleTrack(track, (s + 40) % L, S);
        const bend = Math.abs(S.curvR) > 0.011;
        const k = bend && rng.chance(0.6) ? 4 : [0, 1, 2, 3, 3, 5, 7][rng.int(7)]!;
        const kinds = [k];
        if (rng.chance(0.22)) kinds.push([0, 1, 3, 5][rng.int(4)]!);
        addSign(s, side, kinds);
      }
      s += rng.range(24, 60);
    }
  }
  {
    const back = signAtlas(true);
    const front = signAtlas(false);
    const fm = new THREE.MeshStandardMaterial({ map: front, alphaTest: 0.5, roughness: 0.45, metalness: 0.1, emissive: new THREE.Color(0xffffff), emissiveMap: front, emissiveIntensity: sky.lampsOn ? 0.12 : 0 });
    const bm = new THREE.MeshStandardMaterial({ map: back, alphaTest: 0.5, roughness: 0.6, metalness: 0.4 });
    disp.push(back, front, fm, bm);
    for (let k = 0; k < SIGN_KINDS; k++) {
      const col = k % 4;
      const row = Math.floor(k / 4);
      const plane = (mirror: boolean): THREE.BufferGeometry => {
        const g = new THREE.PlaneGeometry(0.72, 0.72);
        const uv = g.attributes['uv'] as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) {
          const u = mirror ? 1 - uv.getX(i) : uv.getX(i);
          uv.setXY(i, (col + u) / 4, (1 - row + uv.getY(i)) / 2);
        }
        if (mirror) g.rotateY(Math.PI);
        // Both faces in front of the post (radius 0.038), which then stands behind the plate.
        g.translate(0, 0, mirror ? 0.046 : 0.058);
        return g;
      };
      instanced(plane(false), fm, signs[k]!);
      instanced(plane(true), bm, signs[k]!);
    }
  }

  // Traffic lights at the crossings (showing green, of course): hooded heads on a backboard, the lenses glow.
  {
    const lenses: [number, THREE.Color][] = [
      [0.8, new THREE.Color(0x3a0d0b)],
      [0.5, new THREE.Color(0x3a2a08)],
      [0.2, new THREE.Color(0x36ff8a).multiplyScalar(2.4)],
    ];
    for (const c of crossings) {
      for (const side of [1, -1]) {
        const hw = hwAt(c);
        putF('signal-pole', at(c - 3.5, side * (hw + 0.6)));
        const head = at(c - 3.5, side * (hw + 0.6), KERB_H + 2.6);
        putF('signal-head', head);
        for (const [y, col] of lenses) {
          const lm = head.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0.135));
          glowOf(v3().setFromMatrixPosition(lm)).disc(lm, 0.1, col);
        }
      }
    }
  }

  // Trees in planters, bins, bollards, hydrants and benches; bins at the alley mouths.
  {
    for (const side of [1, -1]) {
      let s = rng.range(5, 30);
      while (s < L - 5) {
        const hw = hwAt(s);
        const sw = sidewalkAt(s);
        const roll = rng.next();
        const h = hash01(Math.round(s * 10), side + 5);
        if (roll < 0.34 && free(s, side, 2.5)) {
          take(s, side, 2.5);
          const yaw0 = rng.range(0, 6.28);
          const sc = rng.range(0.85, 1.15);
          // Street trees (two scans, trunk and leaf-card crown; cityFurniture), trunk base in the planter's soil. The
          // crowns lean (tree A by ~1 m along its z): turned so the lean runs along the street, not into a facade.
          const tree = h < 0.65 ? 'tree-a' : 'tree-b';
          const yaw = (yaw0 < 3.14 ? 0 : Math.PI) + (yaw0 % 1 - 0.5) * 0.6;
          const tm = at(s, side * (hw + 2.0), KERB_H + 0.36, yaw, sc);
          putF(`${tree}-wood`, tm);
          putF(`${tree}-crown`, tm);
          putF(h < 0.6 ? 'planter-concrete' : 'planter-corten', at(s, side * (hw + 2.0), KERB_H, Math.round(yaw / (Math.PI / 2)) * (Math.PI / 2)));
          pass.push({ s, d: side * (hw + 2.0), size: 0.5 });
        } else if (roll < 0.52 && free(s, side, 0.6)) {
          take(s, side, 0.6);
          putF('bin', at(s, side * (hw + 0.75), KERB_H, h * 6.28));
        } else if (roll < 0.66 && free(s, side, 3.5)) {
          take(s, side, 3.5);
          for (let k = -1.5; k <= 1.5; k += 1.5) putF('bollard', at(s + k, side * (hw + 0.45)));
        } else if (roll < 0.76 && free(s, side, 0.6)) {
          take(s, side, 0.6);
          putF(h < 0.5 ? 'hydrant' : 'hydrant-aged', at(s, side * (hw + 0.6), KERB_H, side > 0 ? Math.PI / 2 : -Math.PI / 2));
        } else if (roll < 0.9 && free(s, side, 1.2, 'wall')) {
          take(s, side, 1.2, 'wall');
          // Back to the buildings, facing the street (the slats' back is on their -z; local +z must point at the road,
          // i.e. -side: the first version had them facing the wall, user).
          const m = at(s, side * (hw + sw - 0.7), KERB_H, side > 0 ? -Math.PI / 2 : Math.PI / 2);
          putF('bench-frame', m);
          putF('bench', m.clone().multiply(new THREE.Matrix4().makeTranslation(1.16, 0, 0)));
        }
        s += rng.range(8, 22);
      }
    }
    for (const a of alleys) {
      if (!free(a.s, a.side, 1.2, 'wall')) continue;
      take(a.s, a.side, 1.2, 'wall');
      const d = a.side * (hwAt(a.s) + sidewalkAt(a.s) - 0.45);
      const h = hash01(Math.round(a.s * 10), a.side + 9);
      const n = h < 0.5 ? 2 : 1;
      for (let k = 0; k < n; k++) putF(h * 7 % 1 < 0.5 ? 'can-rust' : 'can', at(a.s + (k - (n - 1) / 2) * 0.75, d, KERB_H, h * 40 + k * 2));
    }
  }

  // Furniture cells (own pieces and the scanned ones from the dress pack) and their glow meshes.
  const furnDist = quality.scenery >= 0.8 ? FURN_DIST : FURN_DIST_LOW;
  const furnChunks: typeof chunks = [];
  {
    const pieces = furniturePieces();
    const pl = packLayers();
    const furnCells = new Map<string, CityGeo>();
    // Potted plants and tree crowns (leaf cards with a cutout) draw with their own material variant.
    const cutCells = new Map<string, CityGeo>();
    for (const p of pendingFurn) {
      const e = p.m.elements;
      let src: THREE.BufferGeometry;
      let layers: readonly number[];
      const own = pieces[p.name];
      if (own) {
        src = own.geo;
        layers = own.layers;
      } else {
        if (!dressPack) continue;
        let g = dressGeos.get(p.name);
        if (!g) dressGeos.set(p.name, (g = dressPack.geometry(p.name)));
        src = g;
        layers = pl[p.name]!;
      }
      const k = `${Math.floor(e[12]! / CELL)},${Math.floor(e[14]! / CELL)}`;
      const cells = p.name === 'plant' || p.name.endsWith('-crown') ? cutCells : furnCells;
      let c = cells.get(k);
      if (!c) cells.set(k, (c = new CityGeo()));
      c.addMesh(src, layers, p.m);
      if (import.meta.env.DEV) dressLog.push([p.name, e[12]!, e[13]!, e[14]!, e[8]!, e[10]!]);
    }
    const add = (mesh: THREE.Mesh, g: THREE.BufferGeometry): void => {
      mesh.matrixAutoUpdate = false;
      scene.add(mesh);
      disp.push(g);
      const bb = g.boundingBox!;
      const ctr = bb.getCenter(v3());
      furnChunks.push({ mesh, cx: ctr.x, cz: ctr.z, r: Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 });
    };
    const cutMat = cutCells.size ? cityMaterial(sky, quality.scenery >= 0.8 ? 512 : 256, false, true) : null;
    if (cutMat) disp.push(cutMat, { dispose: releaseCityArrays });
    for (const [cells, mat] of [[furnCells, cityMat], [cutCells, cutMat]] as const) {
      if (!mat) continue;
      for (const c of cells.values()) {
        const g = c.build();
        const m = new THREE.Mesh(g, mat);
        m.castShadow = mat === cityMat;
        m.receiveShadow = true;
        add(m, g);
      }
    }
    const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    disp.push(glowMat);
    for (const c of glowCells.values()) {
      if (c.empty) continue;
      const g = c.build();
      add(new THREE.Mesh(g, glowMat), g);
    }
  }

  // Dressing cells on the same material: they add no shader, only triangles near the camera.
  const dressDist = quality.scenery >= 0.8 ? DRESS_DIST : DRESS_DIST_LOW;
  const dressChunks: typeof chunks = [];
  for (const g0 of dressCells.values()) {
    if (g0.empty) continue;
    const g = g0.build();
    const m = new THREE.Mesh(g, cityMat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    scene.add(m);
    disp.push(g);
    const bb = g.boundingBox!;
    const ctr = bb.getCenter(v3());
    dressChunks.push({ mesh: m, cx: ctr.x, cz: ctr.z, r: Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 });
  }

  const _c = v3();
  return {
    update(camera: V3) {
      // Cells far from the camera are fogged out: skip them (frustum culling handles what is behind or beside).
      for (const c of chunks) {
        _c.set(c.cx, camera.y, c.cz);
        c.mesh.visible = Math.max(0, _c.distanceTo(camera) - c.r) < CULL_DIST;
      }
      for (const c of dressChunks) {
        _c.set(c.cx, camera.y, c.cz);
        c.mesh.visible = Math.max(0, _c.distanceTo(camera) - c.r) < dressDist;
      }
      for (const c of furnChunks) {
        _c.set(c.cx, camera.y, c.cz);
        c.mesh.visible = Math.max(0, _c.distanceTo(camera) - c.r) < furnDist;
      }
    },
    dispose() {
      for (const d of disp) d.dispose();
    },
  };
}

/** Quad facing `want` (tunnel and portal pieces are built from both sides). */
function g4(g: CityGeo, p: V3[], uv: number[][], tile: number, want: V3): void {
  g.quad(p, uv, tile, 0, want);
}
