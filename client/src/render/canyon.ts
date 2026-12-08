import * as THREE from 'three';
import { createSample, sampleTrack, TrackFlag, type Track } from '@apex/shared';
import { fbm2, ridged } from './scenery';
import { envTexture, type EnvPack } from './envPack';
import { billboards, TrackField } from './terrain';
import type { SkyStyle } from './themes';

/**
 * Sunset as a desert canyon: the land shape, the ground shader and what grows and lies on it. The terrain builder
 * (terrain.ts) does the shared work (grid mesh, the road cut into the land, grass, the pack hand-off); this file only
 * says what the land looks like.
 *
 * The lap climbs onto a mesa (the high stretches sit on a plateau with cliff edges), crosses a slot canyon at the gap
 * jump, runs along a rock fin on the open-edge stretch (sheer drops on both sides: cars that leave the road fall), and
 * comes down into canyon floors between red rock walls. Buttes stand on the plain and a ring of mesas closes the view.
 * Textures and props are Poly Haven scans (CC0), see public/env/canyon/ and tools/canyonbake.ts.
 */

const S = createSample();

const smooth = (x: number, a: number, b: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Rock layers: ledges with steep risers between them (cliffs read as stacked strata, not smooth slopes). */
const STEP = 13;
function terrace(t: number): number {
  if (t <= 0) return 0;
  const v = t / STEP;
  const i = Math.floor(v);
  return (i + smooth(v - i, 0.5, 0.95)) * STEP;
}

export interface CanyonLand {
  /** Land before the road is cut in (d = distance to the road, roadY its height there). */
  natural(x: number, z: number, d: number, roadY: number): number;
  /** After the road is cut in: the rock fin under the open-edge stretch and the slot canyon under the gap. */
  carve(x: number, z: number, h: number): number;
  /** The road's cutting through rock (h above the verge): steeper in places, stepped into ledges. */
  cut(x: number, z: number, c: number): number;
  /** Dry riverbed (0..1): a shallow wash of cracked mud. */
  bedAt(x: number, z: number): number;
  /** Scrub density (0..1), d = distance to the road. */
  scrubAt(x: number, z: number, d: number): number;
}

export function canyonLand(track: Track, minY: number, center: THREE.Vector3, radius: number, tb: THREE.Box3): CanyonLand {
  // Distance to the open-edge stretches (no barriers), for the rock fin.
  const open = new TrackField(track, tb.min.x - 200, tb.min.z - 200, tb.max.x + 200, tb.max.z + 200, 5, 200, 2, TrackFlag.OPEN_EDGE);
  const od = { d: 0, y: 0 };
  // The open stretch's road is narrower: the fin's top edge sits just past it.
  let openHalf = 9;
  for (let s = 0; s < track.length; s += 10) {
    sampleTrack(track, s, S);
    if (S.flags & TrackFlag.OPEN_EDGE) openHalf = Math.min(openHalf, S.width / 2);
  }
  // Slot canyons across the gaps: centre, direction along the road, and half the gap's length.
  const slots = track.gaps.map((g) => {
    const len = (g.s1 - g.s0 + track.length) % track.length;
    sampleTrack(track, (g.s0 + len / 2) % track.length, S);
    const t = Math.hypot(S.tx, S.tz);
    return { x: S.px, z: S.pz, tx: S.tx / t, tz: S.tz / t, half: len / 2, y: S.py };
  });

  // Canyon walls along the low stretches: a noise mask, its threshold set so about half of them run in a gorge.
  const gorgeNoise = (x: number, z: number): number => fbm2(x / 520 + 3.3, z / 520 - 8.1, 650, 3);
  const bedNoise = (x: number, z: number): number => ridged(x / 900 + 1.9, z / 900 - 4.2, 660);
  const low: number[] = [];
  const beds: number[] = [];
  for (let s = 0; s < track.length; s += 20) {
    sampleTrack(track, s, S);
    if (S.py - minY < 4) low.push(gorgeNoise(S.px, S.pz));
    beds.push(bedNoise(S.px, S.pz));
  }
  low.sort((a, b) => a - b);
  beds.sort((a, b) => a - b);
  const gorgeCut = low.length ? low[Math.floor(low.length * 0.5)]! : 0.5;
  // Washes: the ridged noise's crest lines; about an eighth of the lap crosses one.
  const bedCut = beds[Math.floor(beds.length * 0.87)]!;
  const gorgeAt = (x: number, z: number): number => smooth(gorgeNoise(x, z), gorgeCut - 0.03, gorgeCut + 0.03);
  const bedAt = (x: number, z: number): number => smooth(bedNoise(x, z), bedCut - 0.02, bedCut + 0.025);

  const natural = (x: number, z: number, d: number, roadY: number): number => {
    const floor = minY - 3 + (fbm2(x / 420 + 5.1, z / 420 - 2.7, 701, 4) - 0.5) * 10 + (fbm2(x / 90, z / 90, 702, 2) - 0.5) * 2.5;
    const rise = Math.max(0, roadY - minY);
    open.at(x, z, od);
    const nearOpen = 1 - smooth(od.d, 25, 70);
    // The mesa under the high stretches: flat at the road's height, ending in a cliff 80-150 m out.
    const edge = 80 + 70 * fbm2(x / 260, z / 260, 711, 2);
    const plateau = rise * (1 - smooth(d, edge, edge + 14)) * (1 - nearOpen);
    // Walls along the low stretches, 26-50 m from the road, 40-115 m tall.
    const g = gorgeAt(x, z) * (1 - smooth(rise, 4, 12));
    const wallD = 26 + 24 * fbm2(x / 240 + 2.2, z / 240, 703, 2);
    const wall = g * smooth(d, wallD, wallD + 20) * (40 + 75 * fbm2(x / 380 + 9, z / 380, 704, 3));
    // Buttes on the plain, and a ring of mesas around the map.
    const butte = smooth(fbm2(x / 600 + 1.7, z / 600 + 4.4, 705, 3), 0.56, 0.6) * smooth(d, 200, 360) * (60 + 140 * fbm2(x / 900, z / 900, 706, 2));
    const rc = Math.hypot(x - center.x, z - center.z);
    const ring = smooth(rc, radius + 200, radius + 1300) * smooth(d, 280, 800) * (150 + 240 * fbm2(x / 1100 - 3, z / 1100, 707, 3));
    const tall = terrace(Math.max(wall, butte, ring));
    const bed = bedAt(x, z) * (1 - smooth(d, 150, 400)) * 4;
    return floor + Math.max(plateau, tall) - bed;
  };

  const carve = (x: number, z: number, h: number): number => {
    let out = h;
    // Rock fin: the ground meets the road's edge and falls away on both sides, sheer at the top, flaring into a talus
    // slope lower down; the top edge and the steepness wander so the fin is not a wall.
    open.at(x, z, od);
    if (od.d < 90) {
      const t = Math.max(0, od.d - openHalf - 1.2 - 3 * fbm2(x / 35, z / 35, 731, 2));
      const k = 2.2 + 1.6 * fbm2(x / 60 + 3, z / 60, 732, 2);
      const drop = t < 10 ? t * k : 10 * k + (t - 10) * 0.85;
      out = Math.max(out, od.y - 0.8 - terrace(drop * 1.05) * 0.95);
    }
    // Slot canyon: a cut across the mesa exactly as long as the gap, its walls nearly sheer.
    for (const sl of slots) {
      const dx = x - sl.x;
      const dz = z - sl.z;
      const a = Math.abs(dx * sl.tx + dz * sl.tz);
      const l = Math.abs(dx * sl.tz - dz * sl.tx);
      if (l > 420 || a > sl.half + 60) continue;
      // The rims wander and the walls lean back a little (a V, not a trench); exactly the gap's length at the road.
      const wob = 7 * (fbm2(l / 45 + 11, sl.x / 50, 733, 2) - 0.5) * smooth(l, 12, 40);
      const bottom = minY - 8 + Math.max(0, a - sl.half - wob) * (2.4 + 1.4 * fbm2(l / 30, a / 30, 734, 2));
      out = Math.min(out, bottom + (out - bottom) * smooth(l, 300, 420));
    }
    return out;
  };

  const scrubAt = (x: number, z: number, d: number): number => {
    const band = (1 - smooth(d, 150, 260)) * smooth(d, 12, 20);
    if (band <= 0) return 0;
    // Patchy, and thicker along the washes (water runs there when it rains).
    const patch = smooth(fbm2(x / 160 + 40, z / 160, 720, 3), 0.42, 0.6);
    return band * Math.min(1, 0.12 + 0.5 * patch + 0.7 * bedAt(x, z));
  };

  const cut = (x: number, z: number, c: number): number => {
    const slope = 1.6 * (0.7 + 0.7 * fbm2(x / 150 + 7, z / 150, 730, 2));
    return terrace(c * slope * 1.08) * 0.93;
  };

  return { natural, carve, cut, bedAt, scrubAt };
}

// ---------------------------------------------------------------------------------------------
// Ground shading
// ---------------------------------------------------------------------------------------------

/**
 * Desert splat: red soil with stones and a sandy gravel at a second scale (mixed by noise against tiling), red sand
 * drifted into the low flat ground, cracked mud in the washes, and on steep ground layered rock projected from the side
 * and tinted in bands by height (red, rust, cream) so the walls read as strata. Low quality drops the normal maps, the
 * gravel layer and the cliff's second scale.
 */
export function canyonGroundMaterial(low: boolean): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.35 });
  if (low) mat.defines = { TERRAIN_LOW: '' };
  const t = (f: string): { value: THREE.Texture } => ({ value: envTexture(`canyon/${f}`) });
  const uniforms = {
    tSoil: t('ground-soil.jpg'),
    nSoil: t('ground-soil-n.jpg'),
    tGravel: t('ground-gravel.jpg'),
    tSand: t('ground-sand.jpg'),
    tBed: t('ground-bed.jpg'),
    nBed: t('ground-bed-n.jpg'),
    tCliff: t('ground-cliff.jpg'),
    nCliff: t('ground-cliff-n.jpg'),
    tCliff2: t('ground-cliff2.jpg'),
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
        uniform sampler2D tSoil, nSoil, tGravel, tSand, tBed, nBed, tCliff, nCliff, tCliff2;
        varying vec3 vTW; varying vec3 vTN; varying vec2 vAux;
        vec3 gN; float gRough;
        vec4 tg(sampler2D s, vec2 uv, vec2 dx, vec2 dy) { return textureGrad(s, uv, dx, dy); }
        vec3 ng(sampler2D s, vec2 uv, vec2 dx, vec2 dy) { return textureGrad(s, uv, dx, dy).xyz * 2.0 - 1.0; }
        // Strata: colour bands by height, wavy so they don't look ruled.
        vec3 strata(float y, float n) {
          float b = y * 0.085 + n * 2.2;
          float k = 0.5 + 0.5 * sin(b) * 0.7 + 0.5 * sin(b * 2.7 + 1.3) * 0.3;
          vec3 red = vec3(0.62, 0.27, 0.16), rust = vec3(0.78, 0.45, 0.25), cream = vec3(0.86, 0.72, 0.55);
          vec3 c = mix(red, rust, smoothstep(0.25, 0.6, k));
          return mix(c, cream, smoothstep(0.78, 0.95, k));
        }`,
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
          float steep = smoothstep(0.8, 0.64, N.y);
          float bed = vAux.x * (1.0 - steep);
          // Sand drifts in the flat ground, in patches.
          float sand = smoothstep(0.52, 0.66, vAux.y) * smoothstep(0.86, 0.97, N.y) * (1.0 - bed);
          vec3 col = tg(tSoil, p / 15.0, dX.xz / 15.0, dY.xz / 15.0).rgb;
          #ifndef TERRAIN_LOW
          float gv = smoothstep(0.35, 0.6, vAux.y);
          if (gv > 0.01) col = mix(col, tg(tGravel, p / 21.0 + 0.37, dX.xz / 21.0, dY.xz / 21.0).rgb, gv * 0.75);
          #endif
          col *= 0.88 + vAux.y * 0.24;
          vec3 nn = vec3(0.0, 0.0, 1.0);
          if (detail > 0.01) nn = ng(nSoil, p / 15.0, dX.xz / 15.0, dY.xz / 15.0);
          if (sand > 0.01) {
            col = mix(col, tg(tSand, p / 7.0, dX.xz / 7.0, dY.xz / 7.0).rgb, sand);
            nn = mix(nn, vec3(0.0, 0.0, 1.0), sand * 0.8);
          }
          if (bed > 0.01) {
            col = mix(col, tg(tBed, p / 11.0, dX.xz / 11.0, dY.xz / 11.0).rgb * vec3(1.0, 0.92, 0.84), bed);
            if (detail > 0.01) nn = mix(nn, ng(nBed, p / 11.0, dX.xz / 11.0, dY.xz / 11.0), bed);
          }
          vec3 nWorld = N + detail * 0.9 * (1.0 - steep) * vec3(nn.x, 0.0, -nn.y);
          if (steep > 0.01) {
            vec2 wxz = abs(N.xz) + 0.001; wxz /= (wxz.x + wxz.y);
            vec2 ua = vTW.zy / 24.0, ub = vTW.xy / 24.0;
            vec2 uax = dX.zy / 24.0, uay = dY.zy / 24.0, ubx = dX.xy / 24.0, uby = dY.xy / 24.0;
            vec3 rock = vec3(0.0);
            #ifdef TERRAIN_LOW
            // Low: one projection, the one the face looks along (half the texture reads on the walls).
            wxz = wxz.x > wxz.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
            #endif
            if (wxz.x > 0.05) {
              rock += tg(tCliff, ua, uax, uay).rgb * wxz.x;
              if (detail > 0.01) { vec3 c = ng(nCliff, ua, uax, uay); nWorld += detail * 0.9 * steep * wxz.x * vec3(0.0, c.y, c.x); }
            }
            if (wxz.y > 0.05) {
              rock += tg(tCliff, ub, ubx, uby).rgb * wxz.y;
              if (detail > 0.01) { vec3 c = ng(nCliff, ub, ubx, uby); nWorld += detail * 0.9 * steep * wxz.y * vec3(c.x, c.y, 0.0); }
            }
            #ifndef TERRAIN_LOW
            // A second scan at a larger scale so whole walls do not repeat.
            vec3 big = tg(tCliff2, (wxz.x > wxz.y ? ua : ub) / 3.0 + 0.5, (wxz.x > wxz.y ? uax : ubx) / 3.0, (wxz.x > wxz.y ? uay : uby) / 3.0).rgb;
            rock = rock * 0.6 + big * 0.4;
            #endif
            // Keep the scan's light and dark (with more contrast), take the colour from the strata.
            float rl = dot(rock, vec3(0.299, 0.587, 0.114));
            rock = strata(vTW.y, vAux.y) * (0.22 + rl * 1.75);
            #ifndef TERRAIN_LOW
            // Desert varnish: dark streaks running down the walls (the second scan stretched 12x vertically).
            vec2 sv = (wxz.x > wxz.y ? vTW.zy : vTW.xy) * vec2(1.0 / 9.0, 1.0 / 110.0);
            float vn = dot(tg(tCliff2, sv, vec2(0.0), vec2(0.0)).rgb, vec3(0.333));
            rock *= 1.0 - 0.38 * smoothstep(0.42, 0.62, vn) * detail;
            #endif
            col = mix(col, rock, steep);
          }
          gN = normalize(nWorld);
          gRough = 0.95;
          diffuseColor.rgb *= col;
        }`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);');
  };
  return mat;
}

// ---------------------------------------------------------------------------------------------
// What grows and lies on it
// ---------------------------------------------------------------------------------------------

/** A plant billboard: an atlas tile by name (tools/canyonbake.ts), its height in metres. */
interface PlantSpot {
  x: number;
  y: number;
  z: number;
  tile: string;
  h: number;
}

/** A prop mesh from the pack (CANYON_PROPS), placed with a scale, a heading and a small tilt. */
interface PropSpot {
  kind: (typeof PROPS)[number];
  x: number;
  y: number;
  z: number;
  scale: number;
  yaw: number;
  tilt: number;
}

export interface CanyonSpots {
  plants: PlantSpot[];
  props: PropSpot[];
}

const PROPS = ['cliff_a', 'cliff_b', 'boulder_a', 'boulder_b', 'boulder_c', 'boulder_d', 'boulder_e', 'log_a', 'log_b', 'snag', 'stump', 'branches'] as const;
const BOULDERS = ['boulder_a', 'boulder_b', 'boulder_c', 'boulder_d', 'boulder_e'] as const;
/** Plant tiles by kind (the shrub scans hold several plants each; the quiver trees are seen from two sides). */
const SMALL = ['rooibosA', 'rooibosB'];
const MEDIUM = ['lucidaA', 'lucidaB', 'lucidaC', 'lucidaD'];
const LARGE = ['burchA', 'burchB', 'burchC'];
const QUIVER = ['quiver1', 'quiver1b', 'quiver2', 'quiver2b'];

type Field = { at(x: number, z: number, out: { d: number; y: number }): void };
type Slope = (x: number, z: number) => { ny: number; gx: number; gz: number };

/**
 * Everything is placed up front (one pass over the map, like the valley's trees and rocks), only within sight of the
 * road: scrub in clumps, thicker along the washes; quiver trees here and there on the rises; boulders, more of them at
 * the foot of the walls (rock that fell); cliff pieces on the steep ground near the road for real overhangs and ledges;
 * dead wood (logs, snags, stumps, branches) in the open. Lower quality thins the scrub and the boulders.
 */
/** Rocks and dead wood only on ground at most this far above the nearest road (m). */
const ROCK_MAX_RISE = 10;

export function placeCanyon(
  tb: THREE.Box3,
  field: Field,
  heightAt: (x: number, z: number) => number,
  slope: Slope,
  land: CanyonLand,
  scenery: number,
  rand: () => number,
  keepOut: (x: number, z: number) => boolean,
): CanyonSpots {
  const fd = { d: 0, y: 0 };
  const plants: PlantSpot[] = [];
  const props: PropSpot[] = [];
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
  const dens = Math.sqrt(Math.max(0.4, scenery));

  // Scrub.
  const step = 6.5 / dens;
  for (let z = tb.min.z - 260; z < tb.max.z + 260; z += step) {
    for (let x = tb.min.x - 260; x < tb.max.x + 260; x += step) {
      const px = x + (rand() - 0.5) * step;
      const pz = z + (rand() - 0.5) * step;
      field.at(px, pz, fd);
      const s = land.scrubAt(px, pz, fd.d);
      if (s <= 0 || rand() > s * 0.6 || keepOut(px, pz)) continue;
      if (slope(px, pz).ny < 0.82) continue;
      const wash = land.bedAt(px, pz) > 0.4;
      const r = rand();
      const y = heightAt(px, pz) - 0.15;
      if (wash ? r < 0.45 : r < 0.12) plants.push({ x: px, y, z: pz, tile: pick(LARGE), h: 2.2 + rand() * 1.6 });
      else if (r < 0.55) plants.push({ x: px, y, z: pz, tile: pick(MEDIUM), h: 1.4 + rand() * 1.4 });
      else plants.push({ x: px, y, z: pz, tile: pick(SMALL), h: 0.7 + rand() * 0.7 });
    }
  }

  // Quiver trees: few, standing alone on the rises and the rocky ground.
  for (let z = tb.min.z - 220; z < tb.max.z + 220; z += 34) {
    for (let x = tb.min.x - 220; x < tb.max.x + 220; x += 34) {
      if (rand() > 0.16) continue;
      const px = x + (rand() - 0.5) * 30;
      const pz = z + (rand() - 0.5) * 30;
      field.at(px, pz, fd);
      if (fd.d < 18 || fd.d > 220 || keepOut(px, pz) || slope(px, pz).ny < 0.75) continue;
      const tile = pick(QUIVER);
      plants.push({ x: px, y: heightAt(px, pz) - 0.2, z: pz, tile, h: tile.startsWith('quiver1') ? 5 + rand() * 3 : 3.6 + rand() * 2 });
    }
  }

  // Rocks: cliff pieces on steep ground near the road, boulders everywhere in sight and piled at the wall feet.
  const rockStep = 15 / dens;
  for (let z = tb.min.z - 280; z < tb.max.z + 280; z += rockStep) {
    for (let x = tb.min.x - 280; x < tb.max.x + 280; x += rockStep) {
      const px = x + (rand() - 0.5) * rockStep;
      const pz = z + (rand() - 0.5) * rockStep;
      field.at(px, pz, fd);
      if (fd.d < 13 || fd.d > 280 || keepOut(px, pz)) continue;
      const h = heightAt(px, pz);
      // Not up on the ledges and rims: nobody sees them from the road there, they only show as specks on the skyline.
      if (h > fd.y + ROCK_MAX_RISE) continue;
      const sl = slope(px, pz);
      if (sl.ny < 0.8) continue;
      // Talus: within a few metres of steep ground, boulders lie thick, with the odd big outcrop among them.
      const foot = slope(px + sl.gx * 8, pz + sl.gz * 8).ny < 0.8 || slope(px - sl.gx * 8, pz - sl.gz * 8).ny < 0.8;
      if (foot && fd.d > 22 && rand() < 0.14) {
        props.push({ kind: rand() < 0.6 ? 'cliff_a' : 'cliff_b', x: px, y: h - 1.2, z: pz, scale: 0.5 + rand() * 0.6, yaw: rand() * Math.PI * 2, tilt: (rand() - 0.5) * 0.15 });
        continue;
      }
      if (rand() < (foot ? 0.6 : 0.09)) {
        props.push({ kind: pick(BOULDERS), x: px, y: h - 0.3, z: pz, scale: (foot ? 1.2 : 0.8) + rand() * rand() * 2.6, yaw: rand() * Math.PI * 2, tilt: (rand() - 0.5) * 0.4 });
      }
    }
  }

  // Dead wood in the open.
  for (let z = tb.min.z - 160; z < tb.max.z + 160; z += 22) {
    for (let x = tb.min.x - 160; x < tb.max.x + 160; x += 22) {
      if (rand() > 0.2) continue;
      const px = x + (rand() - 0.5) * 20;
      const pz = z + (rand() - 0.5) * 20;
      field.at(px, pz, fd);
      if (fd.d < 14 || fd.d > 150 || keepOut(px, pz) || slope(px, pz).ny < 0.85) continue;
      const y = heightAt(px, pz);
      if (y > fd.y + ROCK_MAX_RISE) continue;
      const r = rand();
      const yaw = rand() * Math.PI * 2;
      if (r < 0.3) props.push({ kind: rand() < 0.5 ? 'log_a' : 'log_b', x: px, y: y - 0.12, z: pz, scale: 1 + rand() * 0.6, yaw, tilt: (rand() - 0.5) * 0.1 });
      else if (r < 0.55) props.push({ kind: 'snag', x: px, y: y - 0.1, z: pz, scale: 1.7 + rand() * 1.2, yaw, tilt: (rand() - 0.5) * 0.2 });
      else if (r < 0.75) props.push({ kind: 'stump', x: px, y: y - 0.1, z: pz, scale: 1 + rand() * 0.5, yaw, tilt: 0 });
      else props.push({ kind: 'branches', x: px, y: y - 0.05, z: pz, scale: 2.5 + rand() * 1.5, yaw, tilt: (rand() - 0.5) * 0.2 });
    }
  }
  return { plants, props };
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

/** Rock scans are dark grey-brown: lifted and warmed (linear, may exceed 1) towards the canyon's red sandstone. */
const ROCK_TINT = new THREE.Color().setRGB(1.45, 1.0, 0.78);

export function buildCanyonFlora(scene: THREE.Scene, pack: EnvPack, spots: CanyonSpots, sky: SkyStyle, shadows: boolean, low: boolean): { update(cam: THREE.Vector3): void; dispose(): void } {
  const disp: { dispose(): void }[] = [];
  const group = new THREE.Group();
  group.name = 'canyon-flora';
  scene.add(group);
  const night = !sky.sky;

  // Plants: square billboard tiles (see the bake), drawn h * aspect on each side.
  const tiles = pack.manifest.impostors.trees;
  const count = Object.keys(tiles).length;
  const bb = billboards(
    spots.plants.flatMap((p) => {
      const t = tiles[p.tile];
      return t ? [{ x: p.x, y: p.y, z: p.z, tile: t.tile, w: p.h * t.aspect, h: p.h * t.aspect }] : [];
    }),
    envTexture('canyon/plants.webp'), count, night ? 0x8a929e : 0xffffff,
  );
  group.add(bb.mesh);
  disp.push(bb);

  for (const kind of PROPS) {
    const list = spots.props.filter((p) => p.kind === kind);
    if (!list.length) continue;
    const rock = kind.startsWith('cliff') || kind.startsWith('boulder');
    const mat = new THREE.MeshStandardMaterial({
      map: envTexture(`canyon/${kind}.jpg`),
      // Low: no normal maps on the props (as on the ground).
      normalMap: low ? null : envTexture(`canyon/${kind}-n.jpg`),
      roughness: rock ? 0.9 : 0.95,
      color: rock ? ROCK_TINT : 0xffffff,
      side: kind.startsWith('cliff') ? THREE.DoubleSide : THREE.FrontSide,
    });
    const g = pack.geometry(kind);
    const mesh = new THREE.InstancedMesh(g, mat, list.length);
    list.forEach((r, i) => {
      _q.setFromEuler(_e.set(r.tilt, r.yaw, r.tilt * 0.5));
      mesh.setMatrixAt(i, _m.compose(_p.set(r.x, r.y, r.z), _q, _s.setScalar(r.scale)));
    });
    mesh.castShadow = shadows && rock;
    mesh.receiveShadow = shadows;
    group.add(mesh);
    disp.push(g, mat);
  }
  return {
    update() {},
    dispose() {
      scene.remove(group);
      for (const d of disp) d.dispose();
    },
  };
}
