import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, sampleTrack, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';
import type { QualityProfile } from './renderer';
import { fbm2, ridged } from './scenery';
import { envPackIfReady, envTexture, loadEnvPack, type EnvPack } from './envPack';
import { buildCanyonFlora, canyonGroundMaterial, canyonLand, placeCanyon } from './canyon';
import { iceMaterial, winterGroundMaterial } from './winterGround';
import { addSnowLighting, type SnowLamps } from './snowLight';

/**
 * A valley around a raised highway (Skyline): a height field that stays under the deck near the road and climbs into
 * hills and snowy mountains further out, a lake in the low ground, pine and aspen forest, boulders and rock faces.
 * Textures are Poly Haven scans (CC0), trees come from the baked pack (ez-tree, MIT): see public/env/ and tools/envbake.ts.
 */

const S = createSample();
type Disp = { dispose(): void }[];
/** Distance from the centre line where the embankment's flat top ends: half the road, the barrier and a 1 m shoulder. */
const EMBANK_EDGE = 9 + 0.5 + 1;
/** The grass verge between the road and the woods (no trees nearer than this to the centre line). */
const VERGE = 21;
/** Trees this far past the verge count as the front row for pass-by whooshes. */
const NEAR_TREE = 6;
/** Trees nearer the road's centre line than this are its front rows (Frostpeak's bulb pines crowd there). */
const FRONT_ROW = 34;

const smooth = (x: number, a: number, b: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Polynomial smooth minimum: no crease where the road cap meets the hills. */
const smin = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/** Distance to the track's centre line and the road height there, on a grid around the track. */
export class TrackField {
  private readonly dist: Float32Array;
  private readonly y: Float32Array;
  private readonly nx: number;
  private readonly nz: number;
  /** `only`: a TrackFlag mask; when set, only road samples with one of those flags count (e.g. the open-edge stretches). */
  constructor(track: Track, private readonly x0: number, private readonly z0: number, x1: number, z1: number, private readonly cell: number, reach: number, step = 3, only = 0) {
    this.nx = Math.ceil((x1 - x0) / cell) + 1;
    this.nz = Math.ceil((z1 - z0) / cell) + 1;
    this.dist = new Float32Array(this.nx * this.nz).fill(1e6);
    this.y = new Float32Array(this.nx * this.nz);
    const r = Math.ceil(reach / cell);
    for (let s = 0; s < track.length; s += step) {
      sampleTrack(track, s, S);
      if (only && !(S.flags & only)) continue;
      const ci = Math.round((S.px - x0) / cell);
      const cj = Math.round((S.pz - z0) / cell);
      for (let j = Math.max(0, cj - r); j <= Math.min(this.nz - 1, cj + r); j++) {
        for (let i = Math.max(0, ci - r); i <= Math.min(this.nx - 1, ci + r); i++) {
          const dx = x0 + i * cell - S.px;
          const dz = z0 + j * cell - S.pz;
          const d = Math.sqrt(dx * dx + dz * dz);
          const k = j * this.nx + i;
          if (d < this.dist[k]!) {
            this.dist[k] = d;
            // The road's lower edge (banked bends dip up to ~1.3 m on the inside), so ground fitted to it stays under.
            this.y[k] = S.py - Math.abs(S.ry) * (S.width / 2 + 0.5);
          }
        }
      }
    }
  }
  /** Bilinear distance (m) and the road's (lower edge) height; far from the road: dist 1e6. */
  at(x: number, z: number, out: { d: number; y: number }): void {
    const fx = (x - this.x0) / this.cell;
    const fz = (z - this.z0) / this.cell;
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= this.nx - 1 || j >= this.nz - 1) {
      out.d = 1e6;
      out.y = 0;
      return;
    }
    const u = fx - i;
    const v = fz - j;
    const k = j * this.nx + i;
    const D = this.dist;
    const Y = this.y;
    out.d = (D[k]! * (1 - u) + D[k + 1]! * u) * (1 - v) + (D[k + this.nx]! * (1 - u) + D[k + this.nx + 1]! * u) * v;
    // Road height: the lowest of the corners that saw the same stretch of road (within 15 m of the nearest one). One
    // corner alone was up to 1.8 m off on the steep descent, and heights do not blend across two road parts.
    const best = Math.min(D[k]!, D[k + 1]!, D[k + this.nx]!, D[k + this.nx + 1]!);
    out.y = Infinity;
    for (const kk of [k, k + 1, k + this.nx, k + this.nx + 1]) if (D[kk]! < best + 15) out.y = Math.min(out.y, Y[kk]!);
  }
}

export interface Terrain {
  /** Ground height (m) at a world point, for things that fall off the road. */
  heightAt(x: number, z: number): number;
  waterY: number;
  /** Direction (radians) of the valley opening, where the far city sits. */
  cityAngle: number;
  /** Winter: the trees of the front row (nearest the road), for the pass-by whooshes. */
  nearTrees: { x: number; y: number; z: number }[];
  update(time: number, cameraPos: THREE.Vector3): void;
  dispose(): void;
}

/** The ground before anything stands on it: lets the grandstands pick dry, wooded sites before trees are placed. */
export interface GroundProbe {
  heightAt(x: number, z: number): number;
  /** Woods density 0..1. */
  forestAt(x: number, z: number): number;
  waterY: number;
}

/** What the stands ask of the terrain: ground kept clear, and pads where the land is raised to road level. */
export interface GroundUse {
  keepOut: (x: number, z: number) => boolean;
  /** 0..1: how far the ground is pulled up to just under the road here (1 = a level pad at the road's foot). */
  pad?: (x: number, z: number) => number;
  /** A level shelf (the Frostpeak village's plots): weight 0..1 and height to level to, cutting or filling (d = distance to the road). */
  level?: (x: number, z: number, d: number, out: { w: number; y: number }, cell: number) => void;
}

export function buildTerrain(
  scene: THREE.Scene,
  track: Track,
  sky: SkyStyle,
  quality: QualityProfile,
  center: THREE.Vector3,
  radius: number,
  rand: () => number,
  /** Given the ground, returns what to keep clear of trees, rocks and grass (the grandstands it places there). */
  keepOutFrom: (ground: GroundProbe) => GroundUse = () => ({ keepOut: () => false }),
  /** 'valley' (Skyline: forest, lakes, mountains), 'canyon' (Sunset: desert, see canyon.ts) or 'winter' (Frostpeak:
   * the valley's shape under snow, snow banks on the verges, see winterGround.ts). */
  biome: 'valley' | 'canyon' | 'winter' = 'valley',
  /** December: some of Frostpeak's pines carry lit bulbs. */
  festive = false,
  /** Frostpeak: lamp pools and glitter on the snow (snowLight.ts). */
  snowLamps?: SnowLamps,
): Terrain {
  const canyon = biome === 'canyon';
  const winter = biome === 'winter';
  const disp: Disp = [];
  let minY = Infinity;
  let maxY = -Infinity;
  const tb = new THREE.Box3();
  for (let s = 0; s < track.length; s += 10) {
    sampleTrack(track, s, S);
    minY = Math.min(minY, S.py);
    maxY = Math.max(maxY, S.py);
    tb.expandByPoint(new THREE.Vector3(S.px, S.py, S.pz));
  }
  // The canyon has no water: its "water" sits far under everything, so the checks against it never fire.
  // Winter: the frozen lake sits just under the lowest road (the start straight runs along it), so it shows from the
  // road; 15 m down, as in the valley, it hid behind the barrier and the roadside trees (user, 2026-12-10).
  const waterY = canyon ? minY - 200 : winter ? minY - 4 : minY - 15;
  const cityAngle = rand() * Math.PI * 2;
  // Fine grid near the road (cap, tree band), coarse one out to the mountains (hills grow with distance).
  const fine = new TrackField(track, tb.min.x - 320, tb.min.z - 320, tb.max.x + 320, tb.max.z + 320, 10, 280);
  const coarse = new TrackField(track, tb.min.x - 1300, tb.min.z - 1300, tb.max.x + 1300, tb.max.z + 1300, 25, 1250, 12);
  const field = {
    at(x: number, z: number, out: { d: number; y: number }): void {
      fine.at(x, z, out);
      if (out.d > 260) coarse.at(x, z, out);
    },
  };
  const fd = { d: 0, y: 0 };

  // Lakes: a noise mask whose threshold is set so about a fifth of the lap crosses open water.
  const lakeNoise = (x: number, z: number): number => fbm2(x / 380 + 7.7, z / 380 - 3.1, 640, 3);
  const along: number[] = [];
  for (let s = 0; s < track.length; s += 20) {
    sampleTrack(track, s, S);
    along.push(lakeNoise(S.px, S.pz));
  }
  along.sort((a, b) => a - b);
  const lakeCut = along[Math.floor(along.length * 0.8)]!;
  // Winter: no lake round the start/finish (user: the start straight looked out over an empty snowfield going forward;
  // reversed it had woods). Within ~300 m of the line the ground is lifted to just under the road and wooded.
  sampleTrack(track, 0, S);
  const startX = S.px;
  const startZ = S.pz;
  const startArea = (x: number, z: number): number => (winter ? 1 - smooth(Math.hypot(x - startX, z - startZ), 300, 450) : 0);
  const lakeAt = (x: number, z: number): number => smooth(lakeNoise(x, z), lakeCut - 0.035, lakeCut + 0.03) * (1 - startArea(x, z));
  const land = canyon ? canyonLand(track, minY, center, radius, tb) : null;

  /**
   * Hills and mountains before the road is cut in. Near the road (d = distance to it) the land stays low and rolling,
   * so the view goes over the roadside trees to the mountains instead of into a bare hillside.
   */
  const natural = (x: number, z: number, d: number, roadY: number): number => {
    if (land) return land.natural(x, z, d, roadY);
    const tall = smooth(d, 320, 1200);
    const hills = (fbm2(x / 620 + 11.3, z / 620 - 7.1, 501, 4) - 0.5) * (34 + 106 * tall) + (fbm2(x / 160, z / 160, 502, 3) - 0.5) * 18;
    const dx = x - center.x;
    const dz = z - center.z;
    const rc = Math.sqrt(dx * dx + dz * dz);
    let da = Math.atan2(dz, dx) - cityAngle;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    // The valley opens towards its city; the winter pass has mountains all round.
    const open = winter ? 0 : Math.exp(-(da * da) / 0.22);
    // Mountains stand back from the road everywhere, also where the lap runs along the edge of the map.
    const m = smooth(rc, radius + 150, radius + 1700) * (1 - 0.85 * open) * smooth(d, 300, 1100);
    const peaks = m * (220 + 1000 * ridged(x / 1400 + 3.7, z / 1400 - 1.9, 503));
    // Near the road the land rises with it: on the high sections the roadside woods would otherwise sit 30 m down,
    // their tops hidden behind the barrier.
    const lake = lakeAt(x, z) * (1 - smooth(d, 350, 700));
    const lift = (roadY - minY) * (1 - smooth(d, 120, 450)) * (1 - lake);
    return minY - 4 + lift + hills + peaks - lake * 34 + startArea(x, z) * 8;
  };
  /**
   * Final ground height. Where the land lies within ~10 m of the road, the road sits on it: the ground meets the
   * barrier foot (0.8 m under the deck), with a fill slope down from the verge and a cutting up into higher ground.
   * Where the road crosses a valley or the lake it stays a bridge: the ground keeps 8.5 m under the deck there.
   */
  const R = radius + 4200;
  const res = quality.scenery >= 1 ? 460 : quality.scenery >= 0.8 ? 380 : 300;
  // The cutting starts one grid cell (diagonal) past the verge: a triangle with one corner at the barrier foot and one
  // up the cutting slope otherwise rose through the road edge (0.8 m over the deck at Skyline 2780-2910).
  const cutFrom = EMBANK_EDGE + ((R * 0.44) / res) * 1.5;
  // Cuttings: ~33 degrees through the valley's hills, ~58 through the canyon's rock.
  const cutSlope = canyon ? 1.6 : 0.65;
  // Set once the stands are planned (they probe the natural ground first).
  let pad: ((x: number, z: number) => number) | null = null;
  let level: GroundUse['level'] | null = null;
  const lv = { w: 0, y: 0 };
  const heightAt = (x: number, z: number): number => {
    field.at(x, z, fd);
    const n = fd.d > 5e5 ? natural(x, z, 2000, minY) : natural(x, z, fd.d, fd.y);
    if (fd.d > 5e5) return n;
    const cap = fd.y - 8.5 + Math.max(0, fd.d - 22) * 0.8;
    const bridge = smin(n, cap, 10);
    const verge = fd.y - 0.8;
    const e = Math.max(0, fd.d - EMBANK_EDGE);
    const c = Math.max(0, fd.d - cutFrom);
    // Clamp the land between the fill slope (1 in 2) and the cutting slope (about 33 degrees). The soft edge is kept
    // small: a smooth max overshoots by up to k / 4, and with k = 4 the verge rose above the road.
    const emb = -smin(-smin(n, verge + (land ? land.cut(x, z, c) : c * cutSlope), 1), -(verge - e * 0.5), 1);
    const w = 1 - smooth(fd.y - n, 9, 18);
    let h = bridge + (emb - bridge) * w;
    if (land) h = land.carve(x, z, h);
    // Winter: a ploughed snow bank piled along the barrier foot where the road sits on the ground (not on bridges).
    if (winter && w > 0) h += snowBank(fd.d, x, z) * w;
    const p = pad ? pad(x, z) : 0;
    // A pad: filled ground at the road's foot (the main grandstand stands on it even where the road crosses water).
    if (p > 0) h += (Math.max(h, fd.y - 0.9) - h) * p;
    if (level) {
      level(x, z, fd.d, lv, cutFrom - EMBANK_EDGE);
      if (lv.w > 0) h += (lv.y - h) * lv.w;
    }
    return h;
  };
  /**
   * Woods (0..1): only in a band along the road, like the Downtown buildings. From the deck you see the trees on
   * both sides, the water and rocks in the gaps, and the mountains behind; nobody can tell the hills beyond are bare.
   * Clusters leave clearings so the lake and the mountains show through.
   */
  const forestAt = (x: number, z: number): number => {
    field.at(x, z, fd);
    if (land) return land.scrubAt(x, z, fd.d);
    // A grass verge along the road, then the woods.
    const band = (1 - smooth(fd.d, 80, 170)) * smooth(fd.d, VERGE - 4, VERGE + 6);
    if (band <= 0) return 0;
    return band * (0.3 + 0.7 * smooth(fbm2(x / 200 + 40, z / 200, 610, 3), 0.36, 0.52));
  };
  // Winter: snow over dirt by the road (spray from the traffic) and under the trees, broken up by noise.
  const slushAt = (x: number, z: number): number => {
    const forest = forestAt(x, z);
    const n = fbm2(x / 23, z / 23, 630, 2);
    const road = 1 - smooth(fd.d + (n - 0.5) * 8, 13, 21);
    return Math.max(road, forest * smooth(n, 0.45, 0.7) * 0.7);
  };
  // The canyon's stands only need dry, level ground (rock and scrub behind them everywhere): the woods rule is the valley's.
  const use = keepOutFrom({ heightAt, forestAt: canyon ? () => 1 : forestAt, waterY });
  const keepOut = use.keepOut;
  pad = use.pad ?? null;
  level = use.level ?? null;

  // ---- Ground mesh: a grid warped so vertices crowd towards the middle (5-6 m spacing on the track, ~60 m at the rim).
  const warp = (u: number): number => R * (0.22 * u + 0.78 * u * u * u);
  const nv = res + 1;
  const pos = new Float32Array(nv * nv * 3);
  const aux = new Float32Array(nv * nv * 2);
  for (let j = 0; j < nv; j++) {
    const z = center.z + warp((j / res) * 2 - 1);
    for (let i = 0; i < nv; i++) {
      const x = center.x + warp((i / res) * 2 - 1);
      const k = j * nv + i;
      pos[k * 3] = x;
      pos[k * 3 + 1] = heightAt(x, z);
      pos[k * 3 + 2] = z;
      aux[k * 2] = land ? land.bedAt(x, z) : winter ? slushAt(x, z) : forestAt(x, z);
      aux[k * 2 + 1] = fbm2(x / 90, z / 90, 620, 3);
    }
  }
  const idx = new Uint32Array(res * res * 6);
  let o = 0;
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const a = j * nv + i;
      idx.set([a, a + nv, a + 1, a + 1, a + nv, a + nv + 1], o);
      o += 6;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aux', new THREE.BufferAttribute(aux, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  const lowGround = quality.scenery < 0.8;
  const groundMat = canyon ? canyonGroundMaterial(lowGround) : winter ? winterGroundMaterial(lowGround) : groundMaterial(waterY, lowGround);
  if (winter && snowLamps) addSnowLighting(groundMat, snowLamps, lowGround ? 'gl' : 'g', !lowGround);
  const ground = new THREE.Mesh(geo, groundMat);
  ground.receiveShadow = true;
  ground.frustumCulled = false;
  scene.add(ground);
  disp.push(geo, ground.material as THREE.Material);

  // The rendered ground: the grid smooths the canyon's sharp terrace edges, so props there must sit on this, not on
  // heightAt (a rock placed on a ledge top by heightAt floated over the lower triangle drawn there).
  const meshHeight = (x: number, z: number): number => {
    // Invert the warp (Newton) to find the grid cell, then interpolate on the same triangle split as the mesh.
    const inv = (v: number): number => {
      let u = v / R / 0.6;
      for (let k = 0; k < 6; k++) u -= (0.22 * u + 0.78 * u * u * u - v / R) / (0.22 + 2.34 * u * u);
      return ((u + 1) / 2) * res;
    };
    const fx = inv(x - center.x);
    const fz = inv(z - center.z);
    const i = Math.min(res - 1, Math.max(0, Math.floor(fx)));
    const j = Math.min(res - 1, Math.max(0, Math.floor(fz)));
    const u = fx - i;
    const v = fz - j;
    const a = j * nv + i;
    const h00 = pos[a * 3 + 1]!, h10 = pos[(a + 1) * 3 + 1]!, h01 = pos[(a + nv) * 3 + 1]!, h11 = pos[(a + nv + 1) * 3 + 1]!;
    return u + v <= 1 ? h00 + u * (h10 - h00) + v * (h01 - h00) : h11 + (1 - u) * (h01 - h11) + (1 - v) * (h10 - h11);
  };

  // ---- Lake (frozen in winter).
  const water = canyon ? null : new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2), winter ? iceMaterial(!sky.sky, lowGround) : waterMaterial(sky));
  if (water) {
    water.position.set(center.x, waterY, center.z);
    water.frustumCulled = false;
    scene.add(water);
    disp.push(water.geometry, water.material as THREE.Material);
  }

  // ---- Trees and rocks: placed now, meshes added when the pack is in (usually already, it preloads on the title screen).
  const slope = (x: number, z: number): { ny: number; gx: number; gz: number } => {
    const e = 3;
    const gx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e);
    const gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
    return { ny: 1 / Math.sqrt(1 + gx * gx + gz * gz), gx, gz };
  };
  const treeLine = maxY + 260;
  const trees: TreeSpot[] = [];
  const nearTrees: { x: number; y: number; z: number }[] = [];
  const meshSlope = (x: number, z: number): { ny: number; gx: number; gz: number } => {
    const e = 3;
    const gx = (meshHeight(x + e, z) - meshHeight(x - e, z)) / (2 * e);
    const gz = (meshHeight(x, z + e) - meshHeight(x, z - e)) / (2 * e);
    return { ny: 1 / Math.sqrt(1 + gx * gx + gz * gz), gx, gz };
  };
  const canyonSpots = land ? placeCanyon(tb, field, meshHeight, meshSlope, land, quality.scenery, rand, keepOut) : null;
  const spacing = 6.5 / Math.sqrt(Math.max(0.4, quality.scenery));
  for (let z = tb.min.z - 180; !canyon && z < tb.max.z + 180; z += spacing) {
    for (let x = tb.min.x - 180; x < tb.max.x + 180; x += spacing) {
      const px = x + (rand() - 0.5) * spacing * 0.9;
      const pz = z + (rand() - 0.5) * spacing * 0.9;
      const forest = forestAt(px, pz);
      if (forest <= 0 || rand() > forest) continue;
      field.at(px, pz, fd);
      if (fd.d < VERGE || keepOut(px, pz)) continue;
      const h = heightAt(px, pz);
      // Winter keeps an open snowy shore round the ice, so the lake is seen past the woods.
      // (Only along the lake itself: the start area's low ground is wooded right down.)
      if (h < waterY + (winter && lakeAt(px, pz) > 0.02 ? 7 + rand() * 4 : 2.2) || h > treeLine - rand() * 60) continue;
      const sl = slope(px, pz);
      if (sl.ny < 0.78) continue;
      const low = h < waterY + 26;
      const aspen = !winter && rand() < (low ? 0.45 : 0.08);
      const variant = winter ? winterTree(rand, festive, fd.d < FRONT_ROW) : aspen ? 4 + Math.floor(rand() * 2) : Math.floor(rand() * 4);
      const height = (aspen ? 13 : 15) + rand() * (aspen ? 7 : 13);
      // On the drawn ground (the grid rounds off sharp edges, so the formula's height can float a tree there, up to 6 m
      // on Frostpeak); where the two disagree a lot (a cut edge) no tree at all.
      const mh = meshHeight(px, pz);
      if (Math.abs(mh - h) > 2.5) continue;
      trees.push({ x: px, y: Math.min(h, mh) - 0.4, z: pz, variant, height, yaw: rand() * Math.PI * 2 });
      if (winter && fd.d < VERGE + NEAR_TREE) nearTrees.push({ x: px, y: Math.min(h, mh), z: pz });
    }
  }

  const rocks: RockSpot[] = [];
  const rockStep = 20 / Math.sqrt(Math.max(0.4, quality.scenery));
  for (let z = tb.min.z - 280; !canyon && z < tb.max.z + 280; z += rockStep) {
    for (let x = tb.min.x - 280; x < tb.max.x + 280; x += rockStep) {
      const px = x + (rand() - 0.5) * rockStep;
      const pz = z + (rand() - 0.5) * rockStep;
      field.at(px, pz, fd);
      // Only where they can be made out from the road; the ground texture does the rest.
      if (fd.d < 14 || fd.d > 260 || keepOut(px, pz)) continue;
      const ha = heightAt(px, pz);
      const mh = meshHeight(px, pz);
      // Rocks on the drawn ground too (a boulder floated 12 m over a rounded-off edge on Frostpeak).
      if (Math.abs(mh - ha) > 3) continue;
      const h = Math.min(ha, mh);
      if (h < waterY - 1) continue;
      const sl = slope(px, pz);
      const shore = h < waterY + 3;
      const steep = sl.ny < 0.8;
      // Rock faces only on natural hillsides: within ~45 m of the road "steep" is the road's own embankment, where a
      // cliff piece stood up beside the barrier like a slab coming out of the ground (user, Frostpeak start).
      if (steep && fd.d > 45 && rand() < 0.55) {
        // Rock face turned to look down the slope, tilted back into it, set on the drawn ground.
        rocks.push({ x: px, y: h - 1.5, z: pz, kind: 6, scale: 2.4 + rand() * 3.2, yaw: Math.atan2(-sl.gx, -sl.gz) + (rand() - 0.5) * 0.6, tilt: (rand() - 0.5) * 0.3 });
      } else if (rand() < (shore ? 0.5 : steep ? 0.5 : 0.1)) {
        const scale = 0.8 + rand() * rand() * 3.6;
        // The whole boulder stays clear of the barrier, not just its centre (a big one reached the road edge).
        if (fd.d - scale * 1.8 < 12) continue;
        // Ground under its whole footprint, not just its centre: on the edge of a cutting (Frostpeak's village shelf)
        // a big boulder's centre sat on the ground while the rest hung over the drop.
        const rr = scale * 1.1;
        if ([[rr, 0], [-rr, 0], [0, rr], [0, -rr]].some(([ox, oz]) => meshHeight(px + ox, pz + oz) < h - 0.25 - scale * 0.3)) continue;
        rocks.push({ x: px, y: h - 0.35, z: pz, kind: Math.floor(rand() * 6), scale, yaw: rand() * Math.PI * 2, tilt: (rand() - 0.5) * 0.5 });
      }
    }
  }

  let flora: Flora | null = null;
  let disposed = false;
  // Every tree is a billboard, near ones too (user's choice, 2026-12-06): with real meshes within 90 m the trees
  // changed brightness as they swapped, most visibly in the menu's orbit. The mesh path stays for a radius > 0
  // (it fades in with a dithered crossfade and its leaves are toned to the billboards).
  const nearR = 0;
  const attach = (pack: EnvPack): void => {
    if (disposed) return;
    // Tree shadows only on High: the shadow pass draws every near tree again.
    flora = canyonSpots
      ? buildCanyonFlora(scene, pack, canyonSpots, sky, quality.shadowSize > 0, quality.scenery < 0.8)
      : buildFlora(scene, pack, trees, rocks, sky, nearR, quality.shadowSize > 0, quality.shadowSize >= 2048, winter);
      if (winter) flora = withWinterTrees(flora, scene, trees, sky);
  };
  const packName = canyon ? 'canyon' : 'env';
  const pack = envPackIfReady(packName);
  if (pack) attach(pack);
  else void loadEnvPack(packName).then(attach, (e: unknown) => console.warn('Environment pack failed to load', e));

  // ---- Grass on the verges and the forest floor, on the rendered ground triangles (meshHeight, above).
  const grass = quality.scenery >= 0.8 && !winter ? buildGrass(scene, field, meshHeight, tb, waterY, quality.scenery >= 1, rand, keepOut, canyon) : null;

  return {
    // The rendered surface (cars that fall off land on what you see).
    heightAt: meshHeight,
    waterY,
    cityAngle,
    nearTrees,
    update(time, cam) {
      const wt = water ? (water.material as THREE.Material).userData['time'] : null;
      if (wt) wt.value = time;
      flora?.update(cam, time);
      grass?.update(time, cam);
    },
    dispose() {
      disposed = true;
      flora?.dispose();
      grass?.dispose();
      for (const d of disp) d.dispose();
    },
  };
}

/**
 * Grass clumps: dense on the verge between the road and the woods, sparser on the forest floor. Every clump is placed
 * up front (cells of 25 m); the ones within reach of the camera go into one instanced mesh, re-picked as it moves, and
 * they shrink into the ground towards the edge of the reach. Lit with an upward normal, like the ground under them,
 * so a clump never stands out brighter or darker than its patch of ground.
 */
function buildGrass(
  scene: THREE.Scene,
  field: { at(x: number, z: number, out: { d: number; y: number }): void },
  groundY: (x: number, z: number) => number,
  tb: THREE.Box3,
  waterY: number,
  high: boolean,
  rand: () => number,
  keepOut: (x: number, z: number) => boolean,
  /** Desert: sparse dry tufts in straw and rust colours instead of the valley's green verges. */
  dry = false,
): { update(time: number, cam: THREE.Vector3): void; dispose(): void } {
  const reach = high ? 150 : 95;
  const CAP = high ? 16000 : 7000;
  const CELL = 25;
  const fd = { d: 0, y: 0 };
  // Clumps: x, y, z, scale, yaw.
  const data: number[] = [];
  const cells = new Map<number, number[]>();
  const key = (i: number, j: number): number => (i + 4096) * 8192 + (j + 4096);
  const step = high ? 1.3 : 1.7;
  for (let z = tb.min.z - 70; z < tb.max.z + 70; z += step) {
    for (let x = tb.min.x - 70; x < tb.max.x + 70; x += step) {
      const px = x + (rand() - 0.5) * step;
      const pz = z + (rand() - 0.5) * step;
      field.at(px, pz, fd);
      if (fd.d < EMBANK_EDGE - 0.4 || fd.d > 62 || keepOut(px, pz)) continue;
      // Thick on the verge, patchy under the trees.
      const p = dry ? 0.22 * (1 - (fd.d - EMBANK_EDGE) / 52) : fd.d < VERGE + 3 ? 0.85 : 0.32 * (1 - (fd.d - VERGE) / 50);
      if (rand() > p) continue;
      const y = groundY(px, pz);
      if (y < waterY + 0.5 || y > fd.y + 30) continue;
      const k = key(Math.floor(px / CELL), Math.floor(pz / CELL));
      let list = cells.get(k);
      if (!list) cells.set(k, (list = []));
      list.push(data.length / 5);
      const big = dry ? 0.75 : fd.d < VERGE + 3 ? 1 : 0.8;
      data.push(px, y - 0.05, pz, (0.55 + rand() * 0.6) * big, rand() * Math.PI);
    }
  }
  const clumps = new Float32Array(data);

  // Three crossed cards, 1 m wide and tall; normals straight up.
  const cards: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++) cards.push(new THREE.PlaneGeometry(1.3, 1).translate(0, 0.5, 0).rotateY((k * Math.PI) / 3));
  const geo = mergeGeometries(cards)!;
  const nrm = geo.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
  const tex = grassTexture(dry);
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.25 });
  const timeU = { value: 0 };
  const reachU = { value: reach };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms['gTime'] = timeU;
    sh.uniforms['gReach'] = reachU;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float gTime; uniform float gReach; varying float vBase;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 gO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        // Shrink into the ground towards the edge of the reach, and sway the tips in the wind.
        transformed *= 1.0 - smoothstep(gReach * 0.6, gReach * 0.95, distance(gO, cameraPosition));
        float gw = sin(gTime * 1.7 + gO.x * 0.21 + gO.z * 0.17) + 0.5 * sin(gTime * 3.1 + gO.z * 0.4);
        transformed.xz += vec2(0.07, 0.05) * gw * position.y * position.y;
        vBase = position.y;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBase;')
      // Darker at the roots, where the blades shade each other.
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(0.75, 1.0, smoothstep(0.0, 0.6, vBase));');
  };
  const mesh = new THREE.InstancedMesh(geo, mat, CAP);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const pp = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  let last = new THREE.Vector3(1e9, 0, 0);
  const pick = (cam: THREE.Vector3): void => {
    const r = Math.ceil(reach / CELL);
    const ci = Math.floor(cam.x / CELL);
    const cj = Math.floor(cam.z / CELL);
    const r2 = reach * reach;
    let n = 0;
    for (let j = cj - r; j <= cj + r && n < CAP; j++) {
      for (let i = ci - r; i <= ci + r && n < CAP; i++) {
        for (const c of cells.get(key(i, j)) ?? []) {
          const o = c * 5;
          const dx = clumps[o]! - cam.x;
          const dz = clumps[o + 2]! - cam.z;
          if (dx * dx + dz * dz > r2) continue;
          const s = clumps[o + 3]!;
          m.compose(pp.set(clumps[o]!, clumps[o + 1]!, clumps[o + 2]!), q.setFromAxisAngle(up, clumps[o + 4]!), sc.set(s, s, s));
          mesh.setMatrixAt(n++, m);
          if (n >= CAP) break;
        }
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    last = cam.clone();
  };
  return {
    update(time, cam) {
      timeU.value = time;
      if (cam.distanceToSquared(last) > 100) pick(cam);
    },
    dispose() {
      scene.remove(mesh);
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}

/** Grass blades on a transparent card: tapered strokes in the ground grass's olive greens, lighter at the tips. */
function grassTexture(dry = false): THREE.CanvasTexture {
  const W = 256;
  const H = 192;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let seed = 7;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 120; i++) {
    const x0 = 12 + rnd() * (W - 24);
    const h = H * (0.45 + rnd() * 0.55);
    const lean = (rnd() - 0.5) * 70;
    const w = 3 + rnd() * 4;
    const t = rnd();
    const gr = g.createLinearGradient(0, H, 0, H - h);
    if (dry) {
      // Straw and rust, a few greyed blades.
      gr.addColorStop(0, `rgb(${Math.round(104 + t * 20)},${Math.round(80 + t * 14)},${Math.round(48 + t * 8)})`);
      gr.addColorStop(1, `rgb(${Math.round(206 + t * 30)},${Math.round(176 + t * 26)},${Math.round(118 + t * 20)})`);
    } else {
      gr.addColorStop(0, `rgb(${Math.round(92 + t * 20)},${Math.round(90 + t * 20)},${Math.round(30 + t * 10)})`);
      gr.addColorStop(1, `rgb(${Math.round(165 + t * 35)},${Math.round(165 + t * 30)},${Math.round(64 + t * 22)})`);
    }
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x0 - w, H);
    g.quadraticCurveTo(x0 + lean * 0.3, H - h * 0.55, x0 + lean, H - h);
    g.quadraticCurveTo(x0 + lean * 0.3 + w * 0.4, H - h * 0.5, x0 + w, H);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------------------------------------
// Ground and water shading
// ---------------------------------------------------------------------------------------------

/**
 * Splat material: grass (two scales against tiling), cliff rock on steep ground (projected from the side), forest
 * floor under the woods, sand along the shore, snow up high. Normal maps perturb the world normal directly.
 */
function groundMaterial(waterY: number, low: boolean): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.35 });
  // Low quality: one grass scale, no normal maps (the ground was the single biggest cost on an Intel iGPU).
  if (low) mat.defines = { TERRAIN_LOW: '' };
  const t = (f: string): { value: THREE.Texture } => ({ value: envTexture(f) });
  const uniforms = {
    tGrass: t('ground-grass.jpg'),
    nGrass: t('ground-grass-n.jpg'),
    tCliff: t('ground-cliff.jpg'),
    nCliff: t('ground-cliff-n.jpg'),
    tForest: t('ground-forest.jpg'),
    nForest: t('ground-forest-n.jpg'),
    tSand: t('ground-sand.jpg'),
    nSand: t('ground-sand-n.jpg'),
    waterY: { value: waterY },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aux;\nvarying vec3 vTW;\nvarying vec3 vTN;\nvarying vec2 vAux;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTW = (modelMatrix * vec4(position, 1.0)).xyz;\nvTN = normalize(mat3(modelMatrix) * normal);\nvAux = aux;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform sampler2D tGrass, nGrass, tCliff, nCliff, tForest, nForest, tSand, nSand;
        uniform float waterY;
        varying vec3 vTW; varying vec3 vTN; varying vec2 vAux;
        vec3 gN; float gRough;
        // Explicit gradients: the layers below are only sampled where they show (branches), and implicit
        // derivatives are undefined inside non-uniform control flow.
        vec4 tg(sampler2D s, vec2 uv, vec2 dx, vec2 dy) { return textureGrad(s, uv, dx, dy); }
        vec3 ng(sampler2D s, vec2 uv, vec2 dx, vec2 dy) { return textureGrad(s, uv, dx, dy).xyz * 2.0 - 1.0; }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        {
          vec3 N = normalize(vTN);
          vec3 dX = dFdx(vTW);
          vec3 dY = dFdy(vTW);
          float dist = length(vTW - cameraPosition);
          #ifdef TERRAIN_LOW
          float detail = 0.0;
          #else
          float detail = 1.0 - smoothstep(250.0, 1400.0, dist);
          #endif
          vec2 p = vTW.xz;
          float steep = smoothstep(0.82, 0.68, N.y);
          float wet = 1.0 - smoothstep(waterY + 0.6, waterY + 3.2 + vAux.y * 2.0, vTW.y);
          float wood = vAux.x * (1.0 - steep) * (1.0 - wet);
          float snow = smoothstep(380.0, 470.0, vTW.y + (vAux.y - 0.5) * 90.0) * smoothstep(0.55, 0.8, N.y);
          // Grass, and a second scale so the repeats do not line up; a slow tint on top.
          vec3 col = tg(tGrass, p / 17.0, dX.xz / 17.0, dY.xz / 17.0).rgb;
          #ifndef TERRAIN_LOW
          col = mix(col, tg(tGrass, p / 67.0 + 0.37, dX.xz / 67.0, dY.xz / 67.0).rgb, 0.45);
          #endif
          col *= 0.85 + vAux.y * 0.3;
          vec3 nn = vec3(0.0, 0.0, 1.0);
          if (detail > 0.01) nn = ng(nGrass, p / 17.0, dX.xz / 17.0, dY.xz / 17.0);
          if (wood > 0.01) {
            col = mix(col, tg(tForest, p / 9.0, dX.xz / 9.0, dY.xz / 9.0).rgb * 0.9, wood);
            if (detail > 0.01) nn = mix(nn, ng(nForest, p / 9.0, dX.xz / 9.0, dY.xz / 9.0), wood);
          }
          if (wet > 0.01) {
            col = mix(col, tg(tSand, p / 8.0, dX.xz / 8.0, dY.xz / 8.0).rgb * (1.0 - wet * 0.35), wet);
            if (detail > 0.01) nn = mix(nn, ng(nSand, p / 8.0, dX.xz / 8.0, dY.xz / 8.0), wet);
          }
          vec3 nWorld = N + detail * 0.9 * (1.0 - steep) * vec3(nn.x, 0.0, -nn.y);
          if (steep > 0.01) {
            // Cliff: projected along x and z so steep faces are not smeared.
            vec2 wxz = abs(N.xz) + 0.001; wxz /= (wxz.x + wxz.y);
            vec2 ua = vTW.zy / 33.0, ub = vTW.xy / 33.0;
            vec2 uax = dX.zy / 33.0, uay = dY.zy / 33.0, ubx = dX.xy / 33.0, uby = dY.xy / 33.0;
            vec3 cliff = vec3(0.0);
            if (wxz.x > 0.05) {
              cliff += tg(tCliff, ua, uax, uay).rgb * wxz.x;
              if (detail > 0.01) { vec3 c = ng(nCliff, ua, uax, uay); nWorld += detail * 0.9 * steep * wxz.x * vec3(0.0, c.y, c.x); }
            }
            if (wxz.y > 0.05) {
              cliff += tg(tCliff, ub, ubx, uby).rgb * wxz.y;
              if (detail > 0.01) { vec3 c = ng(nCliff, ub, ubx, uby); nWorld += detail * 0.9 * steep * wxz.y * vec3(c.x, c.y, 0.0); }
            }
            #ifndef TERRAIN_LOW
            // A larger scale over it so whole mountainsides do not repeat.
            vec3 big = tg(tCliff, (wxz.x > wxz.y ? ua : ub) / 4.0 + 0.5, (wxz.x > wxz.y ? uax : ubx) / 4.0, (wxz.x > wxz.y ? uay : uby) / 4.0).rgb;
            cliff = (cliff + big) * 0.5;
            #endif
            // The scan has orange sediment bands: pull it towards grey granite so big slopes do not stripe.
            float cl = dot(cliff, vec3(0.299, 0.587, 0.114));
            cliff = mix(vec3(cl), cliff, 0.35) * vec3(0.98, 0.96, 0.93) * (0.8 + vAux.y * 0.4);
            col = mix(col, cliff, steep);
          }
          col = mix(col, vec3(0.86, 0.9, 0.95), snow);
          nWorld = mix(nWorld, N, snow * 0.7);
          gN = normalize(nWorld);
          gRough = mix(0.96, 0.6, wet * wet) * (1.0 - snow * 0.4);
          diffuseColor.rgb *= col;
        }`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);');
  };
  return mat;
}

/** Lake: dark, glossy, reflecting the sky through the environment map, with moving ripples. */
function waterMaterial(sky: SkyStyle): THREE.MeshStandardMaterial {
  const night = !sky.sky;
  const mat = new THREE.MeshStandardMaterial({ color: night ? 0x04070a : 0x0f2228, roughness: 0.12, metalness: 0.0, envMapIntensity: night ? 0.7 : 1.0 });
  const time = { value: 0 };
  mat.userData['time'] = time;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms['wTime'] = time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float wTime; varying vec3 vWW;
        float wHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        float wNoise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(wHash(i), wHash(i + vec2(1, 0)), u.x), mix(wHash(i + vec2(0, 1)), wHash(i + vec2(1, 1)), u.x), u.y);
        }
        float wh(vec2 p) { return wNoise(p + vec2(wTime * 0.35, wTime * 0.2)) + 0.5 * wNoise(p * 2.3 - vec2(wTime * 0.5, -wTime * 0.3)); }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `{
          vec2 p = vWW.xz * 0.22;
          float e = 0.2;
          float d = length(vWW - cameraPosition);
          float k = 0.05 * (1.0 - smoothstep(40.0, 420.0, d));
          vec3 n = normalize(vec3(-(wh(p + vec2(e, 0.0)) - wh(p - vec2(e, 0.0))) * k / e, 1.0, -(wh(p + vec2(0.0, e)) - wh(p - vec2(0.0, e))) * k / e));
          normal = normalize((viewMatrix * vec4(n, 0.0)).xyz);
        }`,
      );
  };
  return mat;
}

// ---------------------------------------------------------------------------------------------
// Trees (near meshes + far billboards) and rocks
// ---------------------------------------------------------------------------------------------

interface TreeSpot {
  x: number;
  y: number;
  z: number;
  variant: number;
  height: number;
  yaw: number;
}

interface RockSpot {
  x: number;
  y: number;
  z: number;
  /** 0-5 boulders, 6 rock face. */
  kind: number;
  scale: number;
  yaw: number;
  tilt: number;
}

interface Flora {
  update(cam: THREE.Vector3, time?: number): void;
  dispose(): void;
}

const TREE_IDS = ['pine1', 'pine2', 'pine3', 'pine4', 'aspen1', 'aspen2'];
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

/** Billboard shading: a rounded crown (centre at this share of the tree's height, normals biased up by CROWN_UP). */
const CROWN_Y = 0.58;
const CROWN_UP = 0.25;
/** Trees swap between billboard and mesh over this many metres inside nearR, with a dithered crossfade. */
const SWAP_BAND = 30;
/** Interleaved gradient noise: the per-pixel threshold of the crossfade (billboard and mesh use the same one). */
const IGN = 'float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }';
/** Near leaves toned down (linear multiplier) to the billboards' colour: they were brighter and more yellow up close. */
const LEAF_MATCH = new THREE.Color().setRGB(0.5, 0.48, 0.53);
/** Aspens: their dense crowns shade themselves in the billboard bake, so the mesh leaves go darker still. */
const ASPEN_MATCH = new THREE.Color().setRGB(0.34, 0.33, 0.37);

/**
 * Near-tree materials fade in across the swap band (pixels the billboard leaves out), so a tree changes from picture
 * to mesh over ~30 m instead of popping at nearR.
 */
function swapFade(mat: THREE.MeshStandardMaterial, nearU: { value: number }, crown = false): void {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms['nearR'] = nearU;
    if (crown) {
      // Leaves are lit as one rounded crown, like the billboard: the normal points from the crown's centre out
      // through the vertex, the same on both faces of a card. Each card's own (double-sided) normal kept the tree
      // lit from every side, while the billboard went dark looking into the sun: the swap showed as a brightness jump.
      sh.vertexShader = sh.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `vec3 objectNormal = normalize(normalize(position - vec3(0.0, ${CROWN_Y}, 0.0)) + vec3(0.0, ${CROWN_UP}, 0.0));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif`,
      );
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float nearR; varying float vSwap;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vSwap = smoothstep(nearR - ${SWAP_BAND}.0, nearR, length(cameraPosition - (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz));`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vSwap;\n${IGN}`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (ign(gl_FragCoord.xy) < vSwap) discard;');
  };
}

/** A billboard per spot: an atlas tile on a quad w x h (base at the spot), turned to the camera about its vertical axis. */
export interface BillboardSpot {
  x: number;
  y: number;
  z: number;
  tile: number;
  w: number;
  h: number;
}

/**
 * Instanced billboards from a one-row atlas, lit as a rounded crown (the picture is the front half of it, so each pixel
 * gets the normal of that point; one flat normal left it darker and flatter). Within nearR of the camera they hide
 * (dithered, for the valley's old mesh swap; nearR 0 = always billboards).
 */
export function billboards(
  spots: BillboardSpot[], atlas: THREE.Texture, tiles: number, color: number, nearU: { value: number } = { value: 0 },
  /** Atlas rows (tiles counts across one row; tile n is column n % tiles, row n / tiles from the top). */
  rows = 1,
  /** Bulb glow: an atlas laid out like the colour one, its level, and a clock for the twinkle. */
  glow?: { map: THREE.Texture; level: number; time: { value: number } },
): { mesh: THREE.InstancedMesh; dispose(): void } {
  atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping;
  const bbGeo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const tile = new Float32Array(Math.max(1, spots.length));
  const bbMat = new THREE.MeshStandardMaterial({ map: atlas, alphaTest: 0.45, roughness: 1, metalness: 0, envMapIntensity: 0.25, color });
  if (glow) {
    glow.map.wrapS = glow.map.wrapT = THREE.ClampToEdgeWrapping;
    bbMat.emissiveMap = glow.map;
    bbMat.emissive.set(0xffffff);
    bbMat.emissiveIntensity = glow.level;
  }
  bbMat.onBeforeCompile = (sh) => {
    sh.uniforms['nearR'] = nearU;
    sh.uniforms['uTwinkle'] = glow?.time ?? { value: 0 };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aTile; uniform float nearR;
        varying vec3 vBbFwd; varying vec3 vBbRight; varying vec2 vBbLocal; varying float vSwap; varying float vPhase;
        vec3 bbOrigin() { return (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; }
        vec3 bbPos() {
          vec3 o = bbOrigin();
          vec3 toCam = cameraPosition - o;
          float hide = step(length(toCam), nearR - ${SWAP_BAND}.0);
          vSwap = smoothstep(nearR - ${SWAP_BAND}.0, nearR, length(toCam));
          vec3 right = normalize(vec3(toCam.z, 0.0, -toCam.x) + 1e-5);
          float sx = length(instanceMatrix[0].xyz); float sy = length(instanceMatrix[1].xyz);
          return o + (right * position.x * sx + vec3(0.0, position.y * sy, 0.0)) * (1.0 - hide);
        }`,
      )
      .replace(
        '#include <defaultnormal_vertex>',
        `vec3 bbToCam = cameraPosition - bbOrigin(); bbToCam.y = 0.0;
        vBbFwd = normalize(bbToCam + 1e-5);
        vBbRight = vec3(vBbFwd.z, 0.0, -vBbFwd.x);
        vBbLocal = position.xy;
        vec3 transformedNormal = normalize((viewMatrix * vec4(vBbFwd, 0.0)).xyz);`,
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        float bbCol = mod(aTile, ${tiles}.0); float bbRow = floor(aTile / ${tiles}.0 + 0.001);
        vMapUv = vec2((bbCol + vMapUv.x) / ${tiles}.0, (${rows - 1}.0 - bbRow + vMapUv.y) / ${rows}.0);
        #ifdef USE_EMISSIVEMAP
        vEmissiveMapUv = vMapUv;
        #endif
        vPhase = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;`,
      )
      .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4(bbPos(), 1.0);\ngl_Position = projectionMatrix * mvPosition;');
    // Lit as a rounded crown: the picture is the front half of it, so each pixel gets the normal of the point on it
    // (one flat normal lit the whole picture alike and left it darker and flatter than the mesh it swaps with).
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vBbFwd; varying vec3 vBbRight; varying vec2 vBbLocal; varying float vSwap; varying float vPhase; uniform float uTwinkle;\n${IGN}`)
      // Bulbs twinkle slowly, each tree on its own phase, and in two sets across the picture.
      .replace(
        '#include <emissivemap_fragment>',
        `#ifdef USE_EMISSIVEMAP
        {
          // Bulbs (user: glow like the Snow House's, big saturated yellow): each baked bulb is only a few texels, so
          // it is grown into a round dot with a soft rim (the brightest of two rings of taps), then tinted yellow.
          vec2 tx = vec2(1.0 / float(textureSize(emissiveMap, 0).x));
          float core = 0.0, rim = 0.0;
          for (int k = 0; k < 8; k++) {
            float a = float(k) * 0.7854;
            vec2 d = vec2(cos(a), sin(a));
            core = max(core, dot(texture2D(emissiveMap, vEmissiveMapUv + d * tx * 2.8).rgb, vec3(0.333)));
            rim = max(rim, dot(texture2D(emissiveMap, vEmissiveMapUv + d * tx * 5.5).rgb, vec3(0.333)));
          }
          core = max(core, dot(texture2D(emissiveMap, vEmissiveMapUv).rgb, vec3(0.333)));
          float bulb = max(smoothstep(0.15, 0.6, core), 0.35 * smoothstep(0.2, 0.7, rim));
          totalEmissiveRadiance *= vec3(1.0, 0.86, 0.0) * bulb * 1.5;
        }
        #endif
        totalEmissiveRadiance *= 0.6 + 0.4 * sin(uTwinkle * 1.7 + vPhase + step(0.5, fract(vMapUv.x * 97.0 + vMapUv.y * 53.0)) * 2.6);`,
      )
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (ign(gl_FragCoord.xy) >= vSwap) discard;')
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        {
          vec2 q = vec2(vBbLocal.x * 2.0, (vBbLocal.y - ${CROWN_Y}) / ${1 - CROWN_Y});
          float z = sqrt(max(0.0, 1.0 - min(dot(q, q), 1.0)));
          vec3 wn = normalize(normalize(vBbRight * q.x + vec3(0.0, q.y, 0.0) + vBbFwd * z) + vec3(0.0, ${CROWN_UP}, 0.0));
          normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
        }`,
      );
  };
  const bb = new THREE.InstancedMesh(bbGeo, bbMat, Math.max(1, spots.length));
  spots.forEach((t, i) => {
    tile[i] = t.tile;
    bb.setMatrixAt(i, _m.compose(_p.set(t.x, t.y, t.z), _q.identity(), _s.set(t.w, t.h, 1)));
  });
  bbGeo.setAttribute('aTile', new THREE.InstancedBufferAttribute(tile, 1));
  bb.count = spots.length;
  bb.frustumCulled = false;
  return {
    mesh: bb,
    dispose() {
      bbGeo.dispose();
      bbMat.dispose();
    },
  };
}

function buildFlora(scene: THREE.Scene, pack: EnvPack, trees: TreeSpot[], rocks: RockSpot[], sky: SkyStyle, nearR: number, shadows: boolean, treeShadows: boolean, snowy = false): Flora {
  const disp: Disp = [];
  const group = new THREE.Group();
  group.name = 'flora';
  scene.add(group);
  const night = !sky.sky;

  // Far trees: one instanced billboard per tree, turned to the camera around its own vertical axis.
  const nearU = { value: nearR };
  // Debug/test handle: set to 0 to force billboards everywhere and compare them with the near meshes.
  group.userData['nearR'] = nearU;
  // Winter: its own snowy atlas (withWinterTrees).
  if (!snowy) {
    const atlas = envTexture('trees-impostor.png');
    const aspects = TREE_IDS.map((id) => pack.manifest.impostors.trees[id]?.aspect ?? 0.5);
    const bb = billboards(
      trees.map((t) => ({ x: t.x, y: t.y, z: t.z, tile: t.variant, w: t.height * aspects[t.variant]!, h: t.height })),
      atlas, TREE_IDS.length, night ? 0x9aa4b0 : 0xffffff, nearU,
    );
    group.add(bb.mesh);
    disp.push(bb);
  }

  // Near trees: real meshes within nearR of the camera (picked from a grid a few times a second).
  const barkPine = new THREE.MeshStandardMaterial({ map: envTexture('bark-pine.jpg'), normalMap: envTexture('bark-pine-n.jpg'), roughness: 0.95 });
  const barkBirch = new THREE.MeshStandardMaterial({ map: envTexture('bark-birch.jpg'), normalMap: envTexture('bark-birch-n.jpg'), roughness: 0.9 });
  const leafPine = new THREE.MeshStandardMaterial({ map: envTexture('leaves-pine.png'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.25, color: night ? 0x8a95a0 : 0xffffff });
  const leafAspen = new THREE.MeshStandardMaterial({ map: envTexture('leaves-aspen.png'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.25, color: night ? 0x7a8a70 : 0xa8d878 });
  leafPine.color.multiply(LEAF_MATCH);
  leafAspen.color.multiply(ASPEN_MATCH);
  for (const m of [barkPine, barkBirch]) swapFade(m, nearU);
  for (const m of [leafPine, leafAspen]) swapFade(m, nearU, true);
  disp.push(barkPine, barkBirch, leafPine, leafAspen);
  const CAP = 120;
  const near: THREE.InstancedMesh[] = [];
  if (nearR > 0) {
    TREE_IDS.forEach((id, v) => {
      const g = pack.geometry('tree_' + id);
      const aspen = v >= 4;
      const mesh = new THREE.InstancedMesh(g, [aspen ? barkBirch : barkPine, aspen ? leafAspen : leafPine], CAP);
      mesh.count = 0;
      mesh.castShadow = treeShadows;
      mesh.frustumCulled = false;
      group.add(mesh);
      near.push(mesh);
      disp.push(g);
    });
  }
  const CELL = 60;
  const grid = new Map<number, number[]>();
  const key = (i: number, j: number): number => (i + 4096) * 8192 + (j + 4096);
  trees.forEach((t, i) => {
    const k = key(Math.floor(t.x / CELL), Math.floor(t.z / CELL));
    let list = grid.get(k);
    if (!list) grid.set(k, (list = []));
    list.push(i);
  });
  let lastPick = new THREE.Vector3(1e9, 0, 0);
  const pick = (cam: THREE.Vector3): void => {
    for (const m of near) m.count = 0;
    // A little past the billboards' cut-off, so the camera can move 8 m between picks without a gap.
    const reach = nearR + 10;
    const r = Math.ceil(reach / CELL);
    const ci = Math.floor(cam.x / CELL);
    const cj = Math.floor(cam.z / CELL);
    const r2 = reach * reach;
    for (let j = cj - r; j <= cj + r; j++) {
      for (let i = ci - r; i <= ci + r; i++) {
        for (const ti of grid.get(key(i, j)) ?? []) {
          const t = trees[ti]!;
          const dx = t.x - cam.x;
          const dz = t.z - cam.z;
          if (dx * dx + dz * dz > r2) continue;
          const m = near[t.variant]!;
          if (m.count >= CAP) continue;
          _q.setFromEuler(_e.set(0, t.yaw, 0));
          m.setMatrixAt(m.count++, _m.compose(_p.set(t.x, t.y, t.z), _q, _s.setScalar(t.height)));
        }
      }
    }
    for (const m of near) m.instanceMatrix.needsUpdate = true;
    lastPick = cam.clone();
  };

  // Rocks: six mossy boulders and a rock face, instanced per shape.
  // Winter: no moss; grey rock with snow on whatever faces up.
  const rockMat = snowy
    ? new THREE.MeshStandardMaterial({ map: envTexture('rock-face.jpg'), normalMap: envTexture('rock-face-n.jpg'), roughness: 0.92, color: 0xb4bac2 })
    : new THREE.MeshStandardMaterial({ map: envTexture('rock-moss.jpg'), normalMap: envTexture('rock-moss-n.jpg'), roughness: 0.92 });
  const faceMat = new THREE.MeshStandardMaterial({ map: envTexture('rock-face.jpg'), normalMap: envTexture('rock-face-n.jpg'), roughness: 0.9, side: THREE.DoubleSide, color: snowy ? 0xb4bac2 : 0xffffff });
  if (snowy) {
    snowCap(rockMat);
    snowCap(faceMat);
  }
  disp.push(rockMat, faceMat);
  for (let kind = 0; kind <= 6; kind++) {
    const list = rocks.filter((r) => r.kind === kind);
    if (!list.length) continue;
    const g = pack.geometry(kind === 6 ? 'cliff_0' : `rock_${kind}`);
    const mesh = new THREE.InstancedMesh(g, kind === 6 ? faceMat : rockMat, list.length);
    list.forEach((r, i) => {
      _q.setFromEuler(_e.set(r.tilt, r.yaw, r.tilt * 0.5));
      mesh.setMatrixAt(i, _m.compose(_p.set(r.x, r.y, r.z), _q, _s.setScalar(r.scale)));
    });
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    group.add(mesh);
    disp.push(g);
  }

  return {
    update(cam) {
      if (near.length && cam.distanceToSquared(lastPick) > 64) pick(cam);
    },
    dispose() {
      scene.remove(group);
      for (const d of disp) d.dispose();
    },
  };
}

/** Winter rocks: snow lies on the faces that look up (after the normal map, so it follows the rock's relief). */
function snowCap(mat: THREE.MeshStandardMaterial): void {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      /* glsl */ `#include <normal_fragment_maps>
      {
        float up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
        float cap = smoothstep(0.38, 0.62, up);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.91, 0.96), cap);
        roughnessFactor = mix(roughnessFactor, 0.85, cap);
      }`,
    );
  };
  mat.customProgramCacheKey = () => 'snowcap';
}

/**
 * Height (m) of the ploughed snow bank at distance d from the road's centre line: it rises against the barrier foot,
 * crests ~1.5 m out at about road height and tapers into the verge; its height wanders along the road.
 */
function snowBank(d: number, x: number, z: number): number {
  if (d < EMBANK_EDGE - 0.6 || d > EMBANK_EDGE + 8) return 0;
  const u = d - (EMBANK_EDGE - 0.6);
  const shape = u < 2.1 ? smooth(u, 0, 2.1) : 1 - smooth(u, 2.1, 8.6);
  const vary = 0.7 + 0.5 * (Math.sin(x * 0.041 + z * 0.023) * 0.5 + 0.5) + 0.2 * Math.sin(x * 0.17 - z * 0.13);
  return 0.95 * shape * vary;
}

/**
 * Frostpeak's trees (tools/winterbake.ts, 4 x 4 atlas): six fir-pack firs with snow, a scanned snowy fir from two
 * sides, three Snow House pines and, for December, two of those pines with their bulbs (only those tiles glow).
 */
const WINTER_ATLAS_COLS = 4;
const WINTER_ATLAS_ROWS = 4;
/** Tile picks: firs 0-5, scan 6-7, Snow House pines 8, 9, 11 (9 and 11 have lit twins 10 and 12). */
function winterTree(rand: () => number, festive: boolean, front: boolean): number {
  // The front rows by the road get many more of the bulb pines, so drivers see them (user); the woods behind keep the mix.
  if (front && rand() < 0.4) {
    const pine = rand() < 0.5 ? 9 : 11;
    return festive ? pine + 1 : pine;
  }
  const r = rand();
  if (r < 0.5) return Math.floor(rand() * 6);
  if (r < 0.62) return 6 + Math.floor(rand() * 2);
  const pine = [8, 9, 11][Math.floor(rand() * 3)]!;
  // With the decorations every bulb-carrying pine is lit (user: glow like the Snow House's pines).
  return festive && pine !== 8 ? pine + 1 : pine;
}

/** The winter billboards (buildFlora skips the summer ones on snowy ground; it still makes the rocks). */
function withWinterTrees(flora: Flora, scene: THREE.Scene, trees: TreeSpot[], sky: SkyStyle): Flora {
  const group = scene.getObjectByName('flora');
  const night = !sky.sky;
  const time = { value: 0 };
  const lamps = sky.lampsOn ? (night ? 1.2 : 0.7) : 0;
  const bb = billboards(
    // The pictures fill the square tile edge to edge in height (aspect 1.02 for every tile).
    trees.map((t) => ({ x: t.x, y: t.y, z: t.z, tile: t.variant, w: t.height * 1.02, h: t.height })),
    envTexture('winter/trees.webp'), WINTER_ATLAS_COLS, night ? 0x9aa4b0 : 0xffffff, { value: 0 }, WINTER_ATLAS_ROWS,
    lamps > 0 ? { map: envTexture('winter/trees-glow.webp'), level: lamps, time } : undefined,
  );
  (group ?? scene).add(bb.mesh);
  return {
    update(cam, t) {
      time.value = t ?? 0;
      flora.update(cam, t);
    },
    dispose() {
      bb.dispose();
      flora.dispose();
    },
  };
}
