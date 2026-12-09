import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, inRange, loopDelta, Rng, sampleTrack, TrackFlag, tubeFoot, tubeHalfLen, tubeJoin, tubePoint, tubeRampK, type Track, type TrackSample, type TubePoint } from '@apex/shared';
import type { QualityProfile } from './renderer';
import type { SkyStyle, ThemeStyle } from './themes';
import {
  AWNING0,
  cityAtlas,
  FACADES,
  FACADES_N,
  kerbTexture,
  pavementTexture,
  releaseCityAtlas,
  ROOF0,
  SIGN_KINDS,
  signAtlas,
  STORE0,
  STORE_H,
  STORE_W,
  STORES,
  TILE_CONCRETE,
  TILE_ROOF_CONCRETE,
  TILE_TUNNEL_CEIL,
  TILE_TUNNEL_WALL,
} from './cityTextures';
import { addTowers, type PassBy } from './scenery';
import { softDotTexture } from './textures';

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
const CELL = 180;
const CULL_DIST = 760;

type V3 = THREE.Vector3;
const v3 = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0);
const _tl = v3();
const _tl2 = v3();

/** Wall-ride ramp deck: smooth grey concrete with faint seams across it, amber lines along both edges (v runs from
 * the lane line, 0, to the wall, 1). */
function rampTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#7c7f84';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = 100 + Math.random() * 70;
    g.fillStyle = `rgba(${v},${v},${v + 3},0.3)`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  g.fillStyle = 'rgba(40,42,46,0.35)';
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 3, 256);
  g.fillStyle = '#ffb21a';
  g.fillRect(0, 238, 256, 14); // inner edge (canvas bottom = v 0)
  g.fillRect(0, 4, 256, 8); // top edge, at the wall
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}


/** Geometry for the atlas shader: position, normal, uv (in modules), tile and seed per vertex. */
class CityGeo {
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  tile: number[] = [];
  seed: number[] = [];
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
    }
    this.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }

  tri(p: V3[], uv: number[][], tile: number, seed: number, want?: V3): void {
    this.quad([p[0]!, p[1]!, p[2]!, p[2]!], [uv[0]!, uv[1]!, uv[2]!, uv[2]!], tile, seed, want);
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
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

/** The atlas material: wraps uv inside the vertex's tile, lights a hashed share of window modules at night. */
function cityMaterial(sky: SkyStyle): THREE.MeshStandardMaterial {
  const atlas = cityAtlas();
  const night = sky.lampsOn ? (sky.sky ? 0.8 : 1.5) : 0;
  const litShare = { value: sky.lampsOn ? (sky.sky ? 0.42 : 0.55) : 0 };
  const mat = new THREE.MeshStandardMaterial({
    map: atlas.map,
    roughnessMap: atlas.pbr,
    metalnessMap: atlas.pbr,
    emissiveMap: atlas.emissive,
    emissive: new THREE.Color(0xffffff).multiplyScalar(night),
    roughness: 1,
    metalness: 1,
    side: THREE.DoubleSide,
    envMapIntensity: 0.9,
  });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms['litShare'] = litShare;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float tile;\nattribute float seed;\nvarying vec2 vMod;\nvarying float vTile;\nvarying float vSeed;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMod = uv; vTile = tile; vSeed = seed;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vMod;
varying float vTile;
varying float vSeed;
uniform float litShare;
vec2 cityUv() {
  vec2 f = clamp(fract(vMod), 0.004, 0.996);
  float ti = floor(vTile + 0.5);
  float r = floor((ti + 0.5) / 8.0);
  float c = ti - r * 8.0;
  return vec2((c + f.x) / 8.0, (3.0 - r + f.y) / 4.0);
}`,
      )
      .replace(
        '#include <map_fragment>',
        `vec2 cUv = cityUv();
vec2 cGx = dFdx(vMod) / vec2(8.0, 4.0);
vec2 cGy = dFdy(vMod) / vec2(8.0, 4.0);
diffuseColor *= textureGrad(map, cUv, cGx, cGy);`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * textureGrad(roughnessMap, cUv, cGx, cGy).g;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * textureGrad(metalnessMap, cUv, cGx, cGy).b;')
      .replace(
        '#include <emissivemap_fragment>',
        `{
  float ti = floor(vTile + 0.5);
  // Integer inputs only: an interpolated seed differs in the last bits across a face, and sin() of a large
  // argument turns that into per-pixel noise.
  vec2 cell = mod(floor(vec2(vMod.x / 3.0, vMod.y)), 64.0) + floor(vSeed + 0.5);
  float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
  float lit = (ti >= ${STORE0}.0 && ti < ${STORE0 + STORES}.0) ? 1.0 : step(h, litShare);
  totalEmissiveRadiance *= textureGrad(emissiveMap, cUv, cGx, cGy).rgb * lit;
}`,
      );
  };
  mat.customProgramCacheKey = () => 'apex-city-atlas';
  return mat;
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
  back: boolean;
  awning: number;
  cornice: boolean;
}

/** Front, left, right, top (and back for free-standing blocks); storefront band, cornice and awning on the front. */
function addBox(g: CityGeo, b: BoxSpec): void {
  const f = FACADES[b.design]!;
  const vr = v3(-b.n.z, 0, b.n.x);
  const FL = b.o.clone().addScaledVector(vr, -b.w / 2);
  const FR = b.o.clone().addScaledVector(vr, b.w / 2);
  const BL = FL.clone().addScaledVector(b.n, b.d);
  const BR = FR.clone().addScaledVector(b.n, b.d);
  const up = (p: V3, y: number): V3 => p.clone().addScaledVector(UP, y);
  const y0 = b.store >= 0 ? STORE_H : 0;
  const floors = (b.h - y0) / f.mh;
  const wall = (a: V3, c: V3, len: number): void => {
    const nu = Math.max(1, Math.round(len / f.mw));
    g.quad([up(a, y0), up(c, y0), up(c, b.h), up(a, b.h)], [[0, 0], [nu, 0], [nu, floors], [0, floors]], b.design, b.seed);
    if (b.store >= 0) {
      const ns = Math.max(1, Math.round(len / STORE_W));
      g.quad([a, c, up(c, y0), up(a, y0)], [[0, 0], [ns, 0], [ns, 0.999], [0, 0.999]], b.store, b.seed);
    }
  };
  wall(FL, FR, b.w);
  wall(FR, BR, b.d);
  wall(BL, FL, b.d);
  if (b.back) wall(BR, BL, b.w);
  const roofTile = b.h > 60 ? ROOF0 + 1 : b.seed % 2 === 0 ? ROOF0 : TILE_ROOF_CONCRETE;
  g.quad([up(FL, b.h), up(FR, b.h), up(BR, b.h), up(BL, b.h)], [[0, 0], [b.w / 8, 0], [b.w / 8, b.d / 8], [0, b.d / 8]], roofTile, b.seed);
  if (b.cornice) {
    // Stone ledge 0.6 m out from the top of the front.
    const out = b.n.clone().multiplyScalar(-0.6);
    const a = up(FL, b.h - 0.8).addScaledVector(vr, -0.3);
    const c = up(FR, b.h - 0.8).addScaledVector(vr, 0.3);
    const a2 = a.clone().add(out);
    const c2 = c.clone().add(out);
    const L = (b.w + 0.6) / 4;
    g.quad([a2, c2, up(c2, 0.8), up(a2, 0.8)], [[0, 0], [L, 0], [L, 0.2], [0, 0.2]], TILE_CONCRETE, b.seed, b.n.clone().negate());
    g.quad([a, c, c2, a2], [[0, 0], [L, 0], [L, 0.15], [0, 0.15]], TILE_CONCRETE, b.seed, v3(0, -1, 0));
    g.quad([up(a2, 0.8), up(c2, 0.8), up(c, 0.8), up(a, 0.8)], [[0, 0], [L, 0], [L, 0.15], [0, 0.15]], TILE_CONCRETE, b.seed, UP);
  }
  if (b.awning >= 0 && b.store >= 0) {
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
  /** Roof points for the red obstruction beacons. */
  roofs: V3[];
  update(camera: V3): void;
  dispose(): void;
}

export function buildDowntown(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, quality: QualityProfile, pass: PassBy[] = []): Downtown {
  const disp: { dispose(): void }[] = [];
  const S = createSample();
  const rng = new Rng(Math.round(track.length) * 31 + 5);
  const L = track.length;
  const index = new TrackIndex(track);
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
    const pave = { pos: [] as number[], uv: [] as number[], idx: [] as number[] };
    const kerb = { pos: [] as number[], uv: [] as number[], idx: [] as number[] };
    const step = 2;
    const n = Math.ceil(L / step);
    // Cross sections (d0, y0) -> (d1, y1) for the right side; mirrored for the left.
    const kerbSecs: ((hw: number, sw: number) => [number, number, number, number])[] = [
      (hw) => [hw - 0.45, 0.006, hw, 0.006], // gutter
      (hw) => [hw, 0, hw, KERB_H], // kerb face
      (hw) => [hw, KERB_H, hw + KERB_W, KERB_H], // kerb top
      (hw, sw) => [hw + sw, KERB_H, hw + sw, -0.4], // outer edge (seen in gaps between buildings)
    ];
    const paveSec = (hw: number, sw: number): [number, number, number, number] => [hw + KERB_W, KERB_H, hw + sw, KERB_H];
    // The walkway and kerb make way for wall-ride ramps (3 m either side of one on their side).
    const rampHere = (s: number, side: number): boolean =>
      track.wallRamps.some((w) => w.side === side && Math.min(loopDelta(w.s0, s, L), loopDelta(s, w.s1, L)) > -3);
    const strip = (gb: typeof pave, sec: (hw: number, sw: number) => [number, number, number, number], side: number, uScale: number, vScale: number, metricU: boolean): void => {
      let prev = -1;
      for (let i = 0; i <= n; i++) {
        const s = (i * L) / n;
        if (rampHere(s % L, side)) {
          prev = -1;
          continue;
        }
        const f = flatFrame(track, s % L, S);
        const sw = sidewalkAt(s % L);
        const [d0, y0, d1, y1] = sec(f.hw, sw);
        const a = f.p.clone().addScaledVector(f.r, side * d0).addScaledVector(UP, y0);
        const b = f.p.clone().addScaledVector(f.r, side * d1).addScaledVector(UP, y1);
        const v = s / vScale;
        const i0 = gb.pos.length / 3;
        gb.pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
        const u0 = metricU ? (side * d0) / uScale : 0;
        const u1 = metricU ? (side * d1) / uScale : 1;
        gb.uv.push(u0, v, u1, v);
        if (prev >= 0) gb.idx.push(prev, prev + 1, i0 + 1, prev, i0 + 1, i0);
        prev = i0;
      }
    };
    for (const side of [1, -1]) {
      for (const sec of kerbSecs) strip(kerb, sec, side, 1, 4, false);
      strip(pave, paveSec, side, 4.8, 4.8, true);
    }
    const mk = (gb: typeof pave): THREE.BufferGeometry => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(gb.pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(gb.uv, 2));
      g.setIndex(gb.idx);
      g.computeVertexNormals();
      return g;
    };
    const paveTex = pavementTexture();
    const kerbTex = kerbTexture();
    const paveMat = new THREE.MeshStandardMaterial({ map: paveTex, roughness: sky.lampsOn && !sky.sky ? 0.55 : 0.9, side: THREE.DoubleSide, envMapIntensity: 0.5 });
    const kerbMat = new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.5 });
    const pg = mk(pave);
    const kg = mk(kerb);
    const pm = new THREE.Mesh(pg, paveMat);
    const km = new THREE.Mesh(kg, kerbMat);
    pm.receiveShadow = km.receiveShadow = true;
    scene.add(pm, km);
    disp.push(paveTex, kerbTex, paveMat, kerbMat, pg, kg);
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
  const roofs: V3[] = [];
  // Designs in a shuffled bag so neighbours differ and every design shows up around the lap.
  let bag: number[] = [];
  let last = -1;
  const nextDesign = (): number => {
    if (!bag.length) {
      bag = Array.from({ length: FACADES_N }, (_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = rng.int(i + 1);
        [bag[i], bag[j]] = [bag[j]!, bag[i]!];
      }
      if (bag[bag.length - 1] === last) bag.reverse();
    }
    last = bag.pop()!;
    return last;
  };
  const spec = (o: V3, n: V3, w: number, d: number, design: number, free: boolean): BoxSpec => {
    const f = FACADES[design]!;
    const store = !free && !f.lobby && !f.dark ? STORE0 + rng.int(STORES) : -1;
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
      back: free,
      awning: store >= 0 && rng.chance(0.35) ? AWNING0 + rng.int(2) : -1,
      cornice: !!f.cornice,
    };
  };
  const place = (b: BoxSpec): void => {
    const g = cellOf(b.o.x + b.n.x * b.d * 0.5, b.o.z + b.n.z * b.d * 0.5);
    addBox(g, b);
    const f = FACADES[b.design]!;
    // Set-back crown on some towers.
    if (b.h > 55 && rng.chance(0.45) && b.w > 14 && b.d > 14) {
      const o2 = b.o.clone().addScaledVector(b.n, 3).addScaledVector(UP, b.h);
      const h2 = Math.round(rng.range(2, 6)) * f.mh;
      addBox(g, { ...b, o: o2, w: b.w - 6, d: b.d - 6, h: h2, store: -1, awning: -1, cornice: false });
      roofs.push(o2.clone().addScaledVector(b.n, (b.d - 6) / 2).addScaledVector(UP, h2));
    } else if (b.h > 45) roofs.push(b.o.clone().addScaledVector(b.n, b.d / 2).addScaledVector(UP, b.h));
  };

  // Street frontage, both sides.
  for (const side of [1, -1]) {
    let s = rng.range(0, 8);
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
      place(spec(o, n, w + 0.4, d, nextDesign(), false));
      s += w;
      if (rng.chance(0.06)) s += rng.range(2.5, 4); // an alley now and then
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
        place(spec(o, n, w, d, nextDesign(), true));
      }
    }
  }

  // ---------------------------------------------------------------------------------------------
  // The tunnel: a block over the road with portals, a vaulted tube inside, ceiling lights
  // ---------------------------------------------------------------------------------------------
  const lightMats: THREE.Matrix4[] = [];
  const tunnelGlow: V3[] = [];
  const tunnelPools: THREE.Matrix4[] = [];
  const tunnelGeo = new CityGeo();
  for (const t of tunnels) {
    pass.push({ s: t.s0, d: 0, size: 2 }, { s: t.s1 % L, d: 0, size: 2 });
    const design = 4; // art deco limestone
    const fd = FACADES[design]!;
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
    // Inner surface from the shared wall-ride profile (track/tube.ts), so cars riding the vault sit on what is drawn:
    // the floor from the road edge, then the vault (support ramps are their own deck, built further down).
    // Each half is sampled by arc from its foot to the crown: index 0 the road edge, 1 the foot, NH + 1 the crown.
    const NH = 24;
    const tp: TubePoint = { x: 0, y: 0, a: 0 };
    const profile = (s: number, f: ReturnType<typeof flatFrame>): { p: V3[]; v: number[] } => {
      const p: V3[] = [];
      const v: number[] = [];
      for (const side of [1, -1]) {
        const k = -1;
        const foot = tubeFoot(f.hw, k);
        const half = tubeHalfLen(f.hw, k);
        const pts: V3[] = [at(f, side * Math.min(f.hw, foot), 0)];
        const vs: number[] = [0];
        for (let j = 0; j <= NH; j++) {
          const d = foot + (j / NH) * (half - foot);
          tubePoint(f.hw, k, side * d, tp);
          pts.push(at(f, tp.x, tp.y));
          vs.push(Math.min(0.999, j / NH));
        }
        if (side < 0) {
          pts.reverse();
          vs.reverse();
          pts.shift(); // the crown is already there from the right half
          vs.shift();
        }
        p.push(...pts);
        v.push(...vs);
      }
      return { p, v };
    };
    let prev: { f: ReturnType<typeof flatFrame>; s: number; prof: { p: V3[]; v: number[] } } | null = null;
    for (let i = 0; i <= steps; i++) {
      const s = (t.s0 + (i / steps) * len) % L;
      const f = flatFrame(track, s, S);
      const A = f.hw + SIDEWALK_TUNNEL;
      const W = f.hw + SIDEWALK + MEGA_OUT;
      const prof = profile(s, f);
      if (prev) {
        const pf = prev.f;
        const pW = pf.hw + SIDEWALK + MEGA_OUT;
        const u0 = prev.s / 4;
        const u1 = (prev.s + len / steps) / 4;
        // Vault, facing in.
        const ctr = at(f, 0, TUNNEL_H * 0.4);
        const pp = prev.prof;
        for (let k = 0; k < prof.p.length - 1; k++) {
          const q = [pp.p[k]!, pp.p[k + 1]!, prof.p[k + 1]!, prof.p[k]!];
          if (q[0]!.distanceToSquared(q[1]!) < 1e-6 && q[3]!.distanceToSquared(q[2]!) < 1e-6) continue;
          const mid = q[0]!.clone().add(q[2]!).multiplyScalar(0.5);
          const tile = mid.y - f.p.y > TUNNEL_H - 1 ? TILE_TUNNEL_CEIL : TILE_TUNNEL_WALL;
          g4(tunnelGeo, q, [[u0, pp.v[k]!], [u0, pp.v[k + 1]!], [u1, prof.v[k + 1]!], [u1, prof.v[k]!]], tile, ctr.clone().sub(mid));
        }
        // Outer side walls and roof of the block.
        for (const side of [1, -1]) {
          const a = at(pf, side * pW, 0);
          const b = at(f, side * W, 0);
          const nu0 = prev.s / fd.mw;
          const nu1 = (prev.s + len / steps) / fd.mw;
          const fl = H / fd.mh;
          g4(tunnelGeo, [a, b, b.clone().setY(b.y + H), a.clone().setY(a.y + H)], [[nu0, 0], [nu1, 0], [nu1, fl], [nu0, fl]], design, f.r.clone().multiplyScalar(side));
        }
        const r0 = at(pf, -pW, H);
        const r1 = at(pf, pW, H);
        const r2 = at(f, W, H);
        const r3 = at(f, -W, H);
        g4(tunnelGeo, [r0, r1, r2, r3], [[0, prev.s / 8], [pW / 4, prev.s / 8], [W / 4, (prev.s + 2) / 8], [0, (prev.s + 2) / 8]], ROOF0 + 1, UP);
      }
      // Ceiling lights: one row down the middle, a fitting every 12 m (user: few, spaced apart), each with a soft
      // yellow pool on the road below.
      if (i % 6 === 3 && i < steps) {
        const [d, y] = arch(A - 0.15, TUNNEL_H - 0.15, K / 2);
        const m = new THREE.Matrix4().makeBasis(f.r, UP, f.t.clone().negate()).setPosition(at(f, d, y));
        lightMats.push(m);
        tunnelGlow.push(at(f, d, y - 0.12));
        tunnelPools.push(new THREE.Matrix4().makeTranslation(at(f, d, 0.035)));
      }
      prev = { f, s: (i / steps) * len, prof };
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
        g4(tunnelGeo, [P(d0, y0), P(d1, y1), P(o1x, o1y), P(o0x, o0y)], [[fu(d0), fv(y0)], [fu(d1), fv(y1)], [fu(o1x), fv(o1y)], [fu(o0x), fv(o0y)]], design, out);
        const e0 = edge(o0x);
        const e1 = edge(o1x);
        if (e0 !== e1) {
          const cx = e0 === 0 || e1 === 0 ? W : -W;
          tunnelGeo.tri([P(o0x, o0y), P(cx, H), P(o1x, o1y)], [[fu(o0x), fv(o0y)], [fu(cx), fv(H)], [fu(o1x), fv(o1y)]], design, 0, out);
        }
        // Concrete portal frame, 1.1 m wide, standing 0.5 m proud of the face.
        const [g0, h0] = arch(A + 1.1, TUNNEL_H + 1.0, k);
        const [g1, h1] = arch(A + 1.1, TUNNEL_H + 1.0, k + 1);
        const Q = (d: number, y: number, o: number): V3 => at(f, d, y).addScaledVector(out, o);
        const len01 = Math.hypot(d1 - d0, y1 - y0) / 4;
        const uvq = [[0, 0], [len01, 0], [len01, 0.28], [0, 0.28]];
        g4(tunnelGeo, [Q(d0, y0, 0.5), Q(d1, y1, 0.5), Q(g1, h1, 0.5), Q(g0, h0, 0.5)], uvq, TILE_CONCRETE, out);
        const centre = at(f, 0, TUNNEL_H * 0.4);
        const mid = Q((d0 + d1) / 2, (y0 + y1) / 2, 0.25);
        g4(tunnelGeo, [Q(d0, y0, 0), Q(d1, y1, 0), Q(d1, y1, 0.5), Q(d0, y0, 0.5)], uvq, TILE_CONCRETE, centre.clone().sub(mid));
        const mid2 = Q((g0 + g1) / 2, (h0 + h1) / 2, 0.25);
        g4(tunnelGeo, [Q(g0, h0, 0), Q(g1, h1, 0), Q(g1, h1, 0.5), Q(g0, h0, 0.5)], uvq, TILE_CONCRETE, mid2.sub(centre));
      }
      roofs.push(at(f, 0, H));
    }
  }

  // ---------------------------------------------------------------------------------------------
  // Wall ride (shared track/tube.ts): the one-lane support ramps from the road onto the vault, and steady light
  // strips half way up the vault on both sides (continuous lines: rings strobed at speed, user).
  // ---------------------------------------------------------------------------------------------
  const tubeRuns: { a: V3; b: V3 }[] = [];
  {
    const tp: TubePoint = { x: 0, y: 0, a: 0 };
    /** A point on the drivable surface at (s, d), lifted along its normal. */
    const onSurf = (s: number, d: number, k: number, lift: number): V3 => {
      sampleTrack(track, s, S);
      tubePoint(S.width / 2, k, d, tp);
      const r = v3(S.rx, S.ry, S.rz);
      const u = v3(S.ux, S.uy, S.uz);
      const n = u.clone().multiplyScalar(Math.cos(tp.a)).addScaledVector(r, -Math.sin(tp.a));
      return v3(S.px, S.py, S.pz).addScaledVector(r, tp.x).addScaledVector(u, tp.y).addScaledVector(n, lift);
    };
    // Ramps: a concrete deck over the whole outer lane, from the lane line (flat on the road) banking up to the vault,
    // with an amber line along its inner edge; the deck's ends lie flat on the road.
    const N = 16;
    const deck = { pos: [] as number[], uv: [] as number[], idx: [] as number[] };
    for (const w of track.wallRamps) {
      const span = loopDelta(w.s0, w.s1, L);
      const steps = Math.ceil(span);
      for (let i = 0; i <= steps; i++) {
        const s = (w.s0 + (i * span) / steps) % L;
        sampleTrack(track, s, S);
        const hw = S.width / 2;
        const k = Math.max(1e-3, tubeRampK(track, s, w.side));
        const foot = tubeFoot(hw, k);
        const join = tubeJoin(hw, k);
        const i0 = deck.pos.length / 3;
        // The deck ends just short of where it merges into the vault (tangent there: the two would flicker against
        // each other), and stands a few centimetres clear of the road and wall it lies along.
        const top = Math.max(foot + 0.5, join - 0.35);
        for (let j = 0; j <= N; j++) {
          const e = foot + (j / N) * (top - foot);
          const p = onSurf(s, w.side * e, k, 0.07);
          deck.pos.push(p.x, p.y, p.z);
          deck.uv.push(s / 8, j / N);
        }
        if (i > 0) {
          const p0 = i0 - (N + 1);
          for (let j = 0; j < N; j++) deck.idx.push(p0 + j, p0 + j + 1, i0 + j + 1, p0 + j, i0 + j + 1, i0 + j);
        }
      }
    }
    if (deck.pos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(deck.pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(deck.uv, 2));
      g.setIndex(deck.idx);
      g.computeVertexNormals();
      const tex = rampTexture();
      const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.35,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      const mesh = new THREE.Mesh(g, m);
      mesh.receiveShadow = true;
      scene.add(mesh);
      disp.push(g, m, tex);
    }
    // Light strips on the vault, half way up its arc, the length of the ride.
    const strip = { pos: [] as number[], idx: [] as number[] };
    for (const t of track.tubes) {
      const span = loopDelta(t.s0, t.s1, L);
      const n = Math.ceil(span / 2);
      for (const side of [1, -1]) {
        for (let k = 0; k <= n; k++) {
          const s = (t.s0 + (k * span) / n) % L;
          sampleTrack(track, s, S);
          const hw = S.width / 2;
          const mid = (tubeFoot(hw, -1) + tubeHalfLen(hw, -1)) / 2;
          const a = onSurf(s, side * (mid - 0.14), -1, 0.04);
          const b = onSurf(s, side * (mid + 0.14), -1, 0.04);
          const i0 = strip.pos.length / 3;
          strip.pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
          if (k > 0) strip.idx.push(i0 - 2, i0 - 1, i0 + 1, i0 - 2, i0 + 1, i0);
        }
      }
      sampleTrack(track, t.s0, S);
      const a = v3(S.px, S.py, S.pz);
      sampleTrack(track, t.s1 % L, S);
      tubeRuns.push({ a, b: v3(S.px, S.py, S.pz) });
    }
    if (strip.pos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(strip.pos, 3));
      g.setIndex(strip.idx);
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xcfe6ff).multiplyScalar(sky.lampsOn ? 1.6 : 1), toneMapped: false,
        side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
      scene.add(new THREE.Mesh(g, m));
      disp.push(g, m);
    }
  }
  // After dusk one light rides with the camera while it is up the walls of a wall ride, where the road's ceiling
  // lamps are out of reach (always in the scene, at 0 elsewhere: no light-count change, no shader recompile).
  const tubeLight = tubeRuns.length && sky.lampsOn ? new THREE.PointLight(0xffe2b8, 0, 42, 1) : null;
  if (tubeLight) scene.add(tubeLight);

  // One mesh per map cell (plus the tunnel block), all on the shared atlas material.
  const cityMat = cityMaterial(sky);
  disp.push(cityMat, { dispose: releaseCityAtlas });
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
  // Tunnel ceiling lamps only at dusk and night (user): by day the tunnel has none.
  if (lightMats.length && sky.lampsOn) {
    const geo = new THREE.BoxGeometry(0.5, 0.1, 2.4);
    // Warm yellow tunnel lamps (sodium-like), not white floodlights: the fittings, a small glow each, and soft
    // pools of yellow light on the road below.
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc04a).multiplyScalar(1.9), toneMapped: false });
    const inst = new THREE.InstancedMesh(geo, mat, lightMats.length);
    lightMats.forEach((m, i) => inst.setMatrixAt(i, m));
    scene.add(inst);
    disp.push(geo, mat);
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
    roofs.push(...addTowers(scene, rng, spots, -0.03, sky.lampsOn ? 0.35 : 0.03, sky.lampsOn ? 1.3 : 0, disp));
  }

  // ---------------------------------------------------------------------------------------------
  // Street furniture
  // ---------------------------------------------------------------------------------------------
  const taken: { s: number; side: number; r: number }[] = [];
  const free = (s: number, side: number, r: number): boolean => {
    if (inTunnel(s, 6)) return false;
    if (Math.abs(loopDelta(0, s, L)) < 12) return false;
    for (const c of track.checkpoints) if (Math.abs(loopDelta(c, s, L)) < 4) return false;
    for (const t of taken) if (t.side === side && Math.abs(loopDelta(t.s, s, L)) < t.r + r) return false;
    return true;
  };
  const take = (s: number, side: number, r: number): void => {
    taken.push({ s, side, r });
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
  const dark = new THREE.MeshStandardMaterial({ color: theme.steel, metalness: 0.6, roughness: 0.5 });
  const galv = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.7, roughness: 0.45 });
  disp.push(dark, galv);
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
      for (const side of [1, -1]) take(c, side, 6);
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

  // Lanterns: both sides, staggered, every 30 m.
  const lampMats: THREE.Matrix4[] = [];
  const glow: V3[] = [];
  const pools: THREE.Matrix4[] = [];
  for (const side of [1, -1]) {
    for (let s = side > 0 ? 8 : 23; s < L - 6; s += 30) {
      if (!free(s, side, 2)) continue;
      take(s, side, 2);
      const hw = hwAt(s);
      const m = at(s, side * (hw + 0.75));
      lampMats.push(m);
      pass.push({ s, d: side * (hw + 0.75), size: 0 });
      glow.push(v3(0, 4.35, 0).applyMatrix4(m));
      pools.push(at(s, side * (hw - 1.2), 0.03));
    }
  }
  {
    const post = mergeGeometries([
      new THREE.CylinderGeometry(0.17, 0.22, 0.7, 10).translate(0, 0.35, 0),
      new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8).translate(0, 2.4, 0),
      new THREE.CylinderGeometry(0.12, 0.07, 0.18, 8).translate(0, 4.08, 0),
      new THREE.CylinderGeometry(0.06, 0.34, 0.3, 4).rotateY(Math.PI / 4).translate(0, 4.78, 0),
      new THREE.SphereGeometry(0.06, 8, 6).translate(0, 4.98, 0),
    ])!;
    const lantern = new THREE.CylinderGeometry(0.27, 0.17, 0.5, 4, 1).rotateY(Math.PI / 4).translate(0, 4.4, 0);
    const on = sky.lampsOn;
    const glass = new THREE.MeshStandardMaterial({
      color: on ? 0xffffff : 0xcfd4d6,
      emissive: on ? new THREE.Color(0xffc274).multiplyScalar(4) : new THREE.Color(0x000000),
      roughness: 0.15,
      metalness: 0.1,
      transparent: !on,
      opacity: on ? 1 : 0.75,
    });
    disp.push(glass);
    instanced(post, dark, lampMats);
    instanced(lantern, glass, lampMats, false);
    if (on && glow.length) {
      const dot = softDotTexture();
      const g = new THREE.BufferGeometry().setFromPoints(glow);
      const m = new THREE.PointsMaterial({ color: new THREE.Color(0xffc98a).multiplyScalar(1.4), map: dot, size: 2.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      scene.add(new THREE.Points(g, m));
      const pg = new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2);
      const pm = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0xffc07a).multiplyScalar(0.32), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
      const pi = instanced(pg, pm, pools, false);
      if (pi) pi.renderOrder = 1;
      disp.push(dot, g, m, pm);
    }
  }

  // Road signs.
  const signs: THREE.Matrix4[][] = Array.from({ length: SIGN_KINDS }, () => []);
  const signPosts: THREE.Matrix4[] = [];
  const addSign = (s: number, side: number, kinds: number[]): void => {
    const hw = hwAt(s);
    const d = side * (hw + 0.5);
    signPosts.push(at(s, d));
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
        g.translate(0, 0, mirror ? -0.012 : 0.012);
        return g;
      };
      instanced(plane(false), fm, signs[k]!);
      instanced(plane(true), bm, signs[k]!);
    }
    instanced(new THREE.CylinderGeometry(0.035, 0.035, 2.75, 6).translate(0, 1.375, 0), galv, signPosts);
  }

  // Traffic lights at the crossings (showing green, of course).
  {
    const posts: THREE.Matrix4[] = [];
    const heads: THREE.Matrix4[] = [];
    for (const c of crossings) {
      for (const side of [1, -1]) {
        const hw = hwAt(c);
        posts.push(at(c - 3.5, side * (hw + 0.6)));
        heads.push(at(c - 3.5, side * (hw + 0.6), KERB_H + 3.1));
      }
    }
    instanced(new THREE.CylinderGeometry(0.06, 0.07, 3.3, 8).translate(0, 1.65, 0), dark, posts);
    instanced(new THREE.BoxGeometry(0.34, 1.0, 0.26), dark, heads);
    const lens = (y: number, color: number, k: number): void => {
      const g = new THREE.CircleGeometry(0.1, 14).translate(0, y, 0.135);
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: k <= 1 });
      disp.push(m);
      instanced(g, m, heads, false);
    };
    lens(0.3, 0x3a0d0b, 1);
    lens(0, 0x3a2a08, 1);
    lens(-0.3, 0x36ff8a, 2.4);
  }

  // Trees in planters, bins, bollards, hydrants and benches.
  {
    const trees: THREE.Matrix4[] = [];
    const bins: THREE.Matrix4[] = [];
    const bollards: THREE.Matrix4[] = [];
    const hydrants: THREE.Matrix4[] = [];
    const benches: THREE.Matrix4[] = [];
    for (const side of [1, -1]) {
      let s = rng.range(5, 30);
      while (s < L - 5) {
        const hw = hwAt(s);
        const sw = sidewalkAt(s);
        const roll = rng.next();
        if (roll < 0.34 && free(s, side, 2.5)) {
          take(s, side, 2.5);
          trees.push(at(s, side * (hw + 2.0), KERB_H, rng.range(0, 6.28), rng.range(0.85, 1.15)));
          pass.push({ s, d: side * (hw + 2.0), size: 0.5 });
        } else if (roll < 0.52 && free(s, side, 0.6)) {
          take(s, side, 0.6);
          bins.push(at(s, side * (hw + 0.75)));
        } else if (roll < 0.66 && free(s, side, 3.5)) {
          take(s, side, 3.5);
          for (let k = -1.5; k <= 1.5; k += 1.5) bollards.push(at(s + k, side * (hw + 0.45)));
        } else if (roll < 0.76 && free(s, side, 0.6)) {
          take(s, side, 0.6);
          hydrants.push(at(s, side * (hw + 0.6)));
        } else if (roll < 0.9 && free(s, side, 1.2)) {
          take(s, side, 1.2);
          // Back to the buildings, facing the street.
          benches.push(at(s, side * (hw + sw - 0.7), KERB_H, side > 0 ? -Math.PI / 2 : Math.PI / 2));
        }
        s += rng.range(8, 22);
      }
    }
    const planter = new THREE.BoxGeometry(1.3, 0.5, 1.3).translate(0, 0.25, 0);
    const trunk = new THREE.CylinderGeometry(0.1, 0.15, 2.8, 7).translate(0, 1.9, 0);
    const crown = mergeGeometries([
      new THREE.IcosahedronGeometry(1.45, 1).scale(1, 1.15, 1).translate(0, 4.3, 0),
      new THREE.IcosahedronGeometry(1.0, 1).translate(0.7, 3.7, 0.3),
      new THREE.IcosahedronGeometry(0.9, 1).translate(-0.6, 3.8, -0.4),
    ])!;
    const leaf = new THREE.MeshStandardMaterial({ color: sky.lampsOn ? 0x2a3d22 : 0x4d6d35, roughness: 0.9, flatShading: true });
    const bark = new THREE.MeshStandardMaterial({ color: 0x4a3b2e, roughness: 0.95 });
    const stone = new THREE.MeshStandardMaterial({ color: 0x9d9990, roughness: 0.92 });
    const green = new THREE.MeshStandardMaterial({ color: 0x24402e, roughness: 0.5, metalness: 0.4 });
    const red = new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: 0.45, metalness: 0.3 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x7a5534, roughness: 0.8 });
    disp.push(leaf, bark, stone, green, red, wood);
    instanced(planter, stone, trees);
    instanced(trunk, bark, trees);
    instanced(crown, leaf, trees);
    instanced(new THREE.CylinderGeometry(0.3, 0.27, 0.95, 12).translate(0, 0.475, 0), green, bins);
    instanced(new THREE.CylinderGeometry(0.09, 0.11, 0.95, 8).translate(0, 0.475, 0), dark, bollards);
    instanced(
      mergeGeometries([
        new THREE.CylinderGeometry(0.15, 0.18, 0.62, 10).translate(0, 0.31, 0),
        new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.62, 0),
        new THREE.CylinderGeometry(0.06, 0.06, 0.42, 6).rotateZ(Math.PI / 2).translate(0, 0.42, 0),
      ])!,
      red,
      hydrants,
    );
    instanced(
      mergeGeometries([
        new THREE.BoxGeometry(1.7, 0.07, 0.48).translate(0, 0.46, 0),
        new THREE.BoxGeometry(1.7, 0.42, 0.06).translate(0, 0.74, 0.24),
      ])!,
      wood,
      benches,
    );
    instanced(
      mergeGeometries([new THREE.BoxGeometry(0.08, 0.46, 0.5).translate(-0.75, 0.23, 0), new THREE.BoxGeometry(0.08, 0.46, 0.5).translate(0.75, 0.23, 0)])!,
      dark,
      benches,
    );
  }

  const _c = v3();
  return {
    roofs,
    update(camera: V3) {
      if (tubeLight) {
        // Inside when near the ride's run (a chord between its ends: the tunnel bends only gently) and up off the road.
        let inside = 0;
        for (const t of tubeRuns) {
          const ab = _tl.copy(t.b).sub(t.a);
          const k = THREE.MathUtils.clamp(_tl2.copy(camera).sub(t.a).dot(ab) / ab.lengthSq(), 0, 1);
          const dist = _tl2.copy(t.a).addScaledVector(ab, k).distanceTo(camera);
          const along = Math.min(k, 1 - k) * ab.length();
          inside = Math.max(inside, THREE.MathUtils.clamp(1 - (dist - 18) / 6, 0, 1) * THREE.MathUtils.clamp((along + 10) / 20, 0, 1));
        }
        tubeLight.intensity = 30 * inside;
        tubeLight.position.copy(camera);
      }
      // Cells far from the camera are fogged out: skip them (frustum culling handles what is behind or beside).
      for (const c of chunks) {
        _c.set(c.cx, camera.y, c.cz);
        c.mesh.visible = Math.max(0, _c.distanceTo(camera) - c.r) < CULL_DIST;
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
