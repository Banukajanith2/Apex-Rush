import * as THREE from 'three';
import { addSnowLighting, type SnowLamps } from './snowLight';
import { createSample, hasSurface, inRange, sampleTrack, ROAD_KERB, TrackFlag, type Track } from '@apex/shared';
import { envTexture } from './envPack';
import { inTyreRun, tyreWallRuns } from './tyreWalls';
import { villageSpan } from './village';
import type { SkyStyle } from './themes';

/**
 * Frostpeak step 7: snow along the road edges (visual only; the drivable road and physics are unchanged).
 * - An overlay strip on each edge, from the barrier inwards: over the kerb and a varying width of the road (wider on
 *   the inside of bends), a ragged inner border that turns to grey slush; the lane paint fades under it.
 * - Snow banks at the barrier foot (height and width from noise) and small caps on the barrier crests.
 * - `snowAt(s, d)`: whether a point of the road is in the edge snow (the effects kick up snow spray there).
 * Nothing inside the gallery (it tapers out at the mouths), none under the jump ramps; no crest caps where tyre walls
 * or the village's fences stand instead of the barrier.
 */

const STEP = 2;
/** Barrier: top height, crest width (as trackMesh.ts). */
const BAR_H = 0.9;
const BAR_T = 0.5;
/** Overlay height over the road / over the kerb. */
const LIFT = 0.012;
const KERB_Y = 0.025;

export interface RoadSnow {
  /** Is (s, d) in the edge snow? */
  snowAt(s: number, d: number): boolean;
  dispose(): void;
}

/** Smooth 1D value noise over a wrapped array of random values. */
function noise1(seed: number, n: number): (x: number) => number {
  let h = seed >>> 0;
  const vals = Array.from({ length: n }, () => {
    h = (Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return (h & 0xffff) / 0xffff;
  });
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = vals[((i % n) + n) % n]!;
    const b = vals[(((i + 1) % n) + n) % n]!;
    return a + (b - a) * f * f * (3 - 2 * f);
  };
}

export function buildRoadSnow(scene: THREE.Scene, track: Track, sky: SkyStyle, quality: number, lamps?: SnowLamps): RoadSnow {
  const L = track.length;
  const n = Math.ceil(L / STEP);
  const step = L / n;
  const S = createSample();
  const S2 = createSample();
  const village = villageSpan(track);
  const tyres = tyreWallRuns(track);
  const nW = [noise1(101, 997), noise1(202, 997)];
  const nB = [noise1(303, 997), noise1(404, 997)];
  const nB2 = [noise1(505, 997), noise1(606, 997)];

  // Per row and side (0 right, 1 left): snow width from the barrier face inwards (0 = none), bank height.
  const width = [new Float32Array(n), new Float32Array(n)];
  const bank = [new Float32Array(n), new Float32Array(n)];
  // Village share per row (0..1, eased over 6 m at its ends): the banks there meet fences, not a barrier.
  const vil = new Float32Array(n);
  if (village) {
    for (let i = 0; i < n; i++) {
      const s = i * step;
      const a = (((s - village.s0) % L) + L) % L;
      const len = (((village.s1 - village.s0) % L) + L) % L;
      vil[i] = a > len ? 0 : THREE.MathUtils.smoothstep(Math.min(a, len - a), 0, 6);
    }
  }
  const rampOn = (s: number, side: number): boolean =>
    track.jumps.some((j) => {
      const js = side === 0 ? 1 : -1;
      if (j.d0 !== undefined && Math.sign(j.d0 + j.d1!) !== js) return false;
      const a = j.s - j.length - 3;
      return inRange(track, [{ s0: a, s1: j.s + 2 }], s);
    });
  for (let i = 0; i < n; i++) {
    const s = i * step;
    sampleTrack(track, s, S);
    sampleTrack(track, (s + 2) % L, S2);
    // Signed curvature towards +right, from the tangent's change.
    const k = ((S2.tx - S.tx) * S.rx + (S2.ty - S.ty) * S.ry + (S2.tz - S.tz) * S.rz) / 2;
    // Gallery: none inside, tapering out over 6 m past each mouth... measured from the nearest mouth.
    let cover = 1;
    for (const t of track.tunnels) {
      if (inRange(track, [t], s)) cover = 0;
      else {
        const dd = Math.min(Math.abs(((s - t.s0 + L * 1.5) % L) - L / 2), Math.abs(((s - t.s1 + L * 1.5) % L) - L / 2));
        cover = Math.min(cover, THREE.MathUtils.smoothstep(dd, 0, 8));
      }
    }
    if (!hasSurface(track, s) || S.flags & (TrackFlag.OPEN_EDGE | TrackFlag.LOOP | TrackFlag.GAP)) cover = 0;
    for (let side = 0; side < 2; side++) {
      // Inside of the bend: the side the road turns towards.
      const inside = side === 0 ? Math.max(0, k) : Math.max(0, -k);
      const w = ROAD_KERB + 0.15 + nW[side]!(s / 23) * 1.1 + Math.min(1.7, inside * 110);
      width[side]![i] = w * cover;
      bank[side]![i] = rampOn(s, side) ? 0 : cover * (0.14 + nB[side]!(s / 9) * 0.3 + nB2[side]!(s / 2.7) * 0.06 + Math.min(0.16, inside * 10));
    }
  }
  // Smooth the widths along the road (no steps where a bend starts).
  for (const arr of [...width, ...bank]) {
    const c = Float32Array.from(arr);
    for (let i = 0; i < n; i++) arr[i] = (c[(i - 2 + n) % n]! + 2 * c[(i - 1 + n) % n]! + 3 * c[i]! + 2 * c[(i + 1) % n]! + c[(i + 2) % n]!) / 9;
  }

  // ---- Geometry: three builders (overlay, banks, crests).
  const mk = () => ({ pos: [] as number[], uv: [] as number[], e: [] as number[], idx: [] as number[] });
  const over = mk();
  const banks = mk();
  const crest = mk();
  type B = ReturnType<typeof mk>;
  const P = new THREE.Vector3();
  const put = (b: B, d: number, y: number, s: number, e: number): number => {
    P.set(S.px + S.rx * d + S.ux * y, S.py + S.ry * d + S.uy * y, S.pz + S.rz * d + S.uz * y);
    b.pos.push(P.x, P.y, P.z);
    b.uv.push(d / 3, s / 3);
    b.e.push(e);
    return b.pos.length / 3 - 1;
  };
  /** One strip along the road: section(i, side) gives [d, y, e][] outward (right side) or null for a gap. */
  const strip = (b: B, side: number, section: (i: number, hw: number) => [number, number, number][] | null, include: (i: number) => boolean): void => {
    const sg = side === 0 ? 1 : -1;
    let prev: number[] | null = null;
    for (let j = 0; j <= n; j++) {
      const i = j % n;
      const s = i * step;
      sampleTrack(track, s, S);
      const hw = S.width / 2;
      const sec = include(i) || (j > 0 && include((j - 1) % n)) ? section(i, hw) : null;
      if (!sec) {
        prev = null;
        continue;
      }
      const ids = sec.map(([d, y, e]) => put(b, sg * d, y, j * step, e));
      if (prev && prev.length === ids.length && include((j - 1 + n) % n)) {
        for (let c = 0; c < ids.length - 1; c++) {
          const a0 = prev[c]!, a1 = prev[c + 1]!, b0 = ids[c]!, b1 = ids[c + 1]!;
          // Winding facing up on both sides.
          if (side === 0) b.idx.push(a0, b0, b1, a0, b1, a1);
          else b.idx.push(a0, a1, b1, a0, b1, b0);
        }
      }
      prev = ids;
    }
  };
  for (let side = 0; side < 2; side++) {
    const W = width[side]!;
    const H = bank[side]!;
    const sideSign = side === 0 ? 1 : -1;
    const has = (i: number): boolean => W[i]! > 0.05;
    // Overlay: from a little inside the snow's inner edge (the ragged border fades there) to the barrier.
    strip(over, side, (i, hw) => {
      const w = W[i]!;
      const kerb = hw - ROAD_KERB;
      const d0 = Math.max(0, hw - w - 0.45);
      const eAt = (d: number): number => (hw - d) / w;
      return [
        [d0, LIFT, eAt(d0)],
        [(d0 + kerb) / 2, LIFT, eAt((d0 + kerb) / 2)],
        [kerb, LIFT, eAt(kerb)],
        [kerb, KERB_Y + LIFT, eAt(kerb)],
        [hw, KERB_Y + LIFT, 0],
      ];
    }, has);
    // Bank against the barrier foot (the foot slopes up 0.28 m over 0.14 m).
    strip(banks, side, (i, hw) => {
      const h = H[i]!;
      // Concave, like snow drifted against a wall (user: "a bump, not a bank; curve it the other way"): flat at the
      // road, rising steeply into the barrier.
      const bw = 0.3 + h * 1.3;
      const wall: [number, number, number][] = [
        [hw - bw, KERB_Y, 1],
        [hw - bw * 0.62, KERB_Y + h * 0.1, 0.7],
        [hw - bw * 0.34, KERB_Y + h * 0.3, 0.45],
        [hw - bw * 0.14, KERB_Y + h * 0.6, 0.2],
        [hw - 0.02, KERB_Y + h, 0.05],
        [hw + 0.13, Math.max(KERB_Y + h, 0.27) + 0.03, 0],
      ];
      const v = vil[i]!;
      if (v <= 0) return wall;
      // Village (no barrier, wooden fences 0.75 m out, the yards 0.35 m under the road; user: "a gap at the fences"):
      // a low verge drift over the slab edge that buries the fence feet and runs down into the yard snow.
      // User: "the fences look too covered": low (5-14 cm over the slab) and down to the yard before the fence line.
      const hv = 0.05 + h * 0.2;
      const fence: [number, number, number][] = [
        [hw - 0.3 - h * 0.4, KERB_Y, 1],
        [hw - 0.1 - h * 0.2, KERB_Y + hv * 0.4, 0.6],
        [hw + 0.15, KERB_Y + hv, 0.3],
        [hw + 0.45, KERB_Y + hv * 0.7, 0.1],
        [hw + 0.85, -0.28, 0],
        [hw + 2.0, -0.6, 0],
      ];
      return wall.map((p, c) => [p[0] + (fence[c]![0] - p[0]) * v, p[1] + (fence[c]![1] - p[1]) * v, p[2] + (fence[c]![2] - p[2]) * v]);
    }, (i) => H[i]! > 0.06);
    // Crest caps: on the barrier top, where there is a barrier.
    const nc = noise1(707 + side, 997);
    strip(crest, side, (i, hw) => {
      const c = 0.05 + nc((i * step) / 6) * 0.09;
      return [
        [hw + 0.2, BAR_H, 1],
        [hw + 0.24, BAR_H + c * 0.7, 0.5],
        [hw + 0.35, BAR_H + c, 0],
        [hw + 0.46, BAR_H + c * 0.7, 0.5],
        [hw + BAR_T, BAR_H, 1],
      ];
    }, (i) => {
      const s = i * step;
      if (W[i]! <= 0.05) return false;
      if (village && inRange(track, [village], s)) return false;
      return !inTyreRun(tyres, L, s, sideSign);
    });
  }

  // ---- Materials.
  const tex = envTexture('winter/ground-snow.jpg');
  const nrm = envTexture('winter/ground-snow-n.jpg');
  const snowCol = new THREE.Color(1.6, 1.63, 1.7);
  const dispose: { dispose(): void }[] = [];
  const meshes: THREE.Mesh[] = [];
  const build = (b: B, mat: THREE.Material, order = 0): void => {
    if (!b.idx.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    g.setAttribute('snowE', new THREE.Float32BufferAttribute(b.e, 1));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    m.renderOrder = order;
    scene.add(m);
    meshes.push(m);
    dispose.push(g);
  };
  // The overlay: ragged inner border, slush (grey, wetter) along it.
  const overMat = new THREE.MeshStandardMaterial({
    map: tex,
    normalMap: quality > 0.5 ? nrm : null,
    color: snowCol,
    roughness: 0.82,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  overMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float snowE; varying float vSnowE; varying vec2 vSnowP;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvSnowE = snowE; vSnowP = uv * 3.0;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vSnowE; varying vec2 vSnowP;
        float rsH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float rsN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(rsH(i), rsH(i + vec2(1.0, 0.0)), f.x), mix(rsH(i + vec2(0.0, 1.0)), rsH(i + 1.0), f.x), f.y); }
        float rsF(vec2 p) { return rsN(p) * 0.55 + rsN(p * 2.3 + 5.1) * 0.3 + rsN(p * 5.7 + 1.7) * 0.15; }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float rsn = rsF(vSnowP * vec2(1.6, 0.55));
        float re = vSnowE + (rsn - 0.5) * 0.55 + (rsN(vSnowP * 7.0) - 0.5) * 0.12;
        // Slush along the inner border: grey, darker, wet.
        float slush = smoothstep(0.38, 0.82, re);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.37, 0.39) * (0.8 + 0.4 * rsn), slush * 0.85);
        diffuseColor.a *= 1.0 - smoothstep(0.9, 1.12, re);
        // Packed and dirty near the kerb's road edge (tyres brush it).
        diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(0.3, 0.6, re) * (1.0 - slush);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.35, slush);',
      );
  };
  overMat.customProgramCacheKey = () => 'roadSnowOverlay';
  const bankMat = new THREE.MeshStandardMaterial({ map: tex, normalMap: quality > 0.5 ? nrm : null, color: snowCol, roughness: 0.88, side: THREE.DoubleSide });
  // Road spray greys the bank's road side a little.
  bankMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float snowE; varying float vSnowE;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvSnowE = snowE;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSnowE;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.72, smoothstep(0.55, 1.0, vSnowE));');
  };
  bankMat.customProgramCacheKey = () => 'roadSnowBank';
  // Lamp pools and headlight glitter (the banks are the snow the headlights reach first).
  if (lamps) {
    addSnowLighting(overMat, lamps, 'over', quality > 0.5);
    addSnowLighting(bankMat, lamps, 'bank', quality > 0.5);
  }
  dispose.push(overMat, bankMat);
  build(over, overMat, 1);
  build(banks, bankMat);
  build(crest, bankMat);
  void sky;

  return {
    snowAt(s, d) {
      const f = (((s % L) + L) % L) / step;
      const i = Math.floor(f) % n;
      sampleTrack(track, s, S);
      const w = width[d >= 0 ? 0 : 1]![i]!;
      return w > 0.05 && Math.abs(d) > S.width / 2 - w + 0.1;
    },
    dispose() {
      for (const m of meshes) scene.remove(m);
      for (const x of dispose) x.dispose();
    },
  };
}
