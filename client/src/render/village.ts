import * as THREE from 'three';
import { createSample, inRange, Rng, sampleTrack, type Range, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';
import { envPackIfReady, envTexture, loadEnvPack, type EnvPack } from './envPack';

/**
 * Frostpeak's village (user, 2026-12-10): the road runs through a few snowy houses on the flat high run between the
 * second hairpin and the gallery. Wooden fences stand on both road edges in place of the concrete barrier (the
 * physical wall is unchanged), with gates to the houses, some open, some closed. Houses and fences are Sketchfab
 * CC-BY models baked by tools/villagebake.ts (see CREDITS.md): iGauravRajput's old rusty-roof houses (snow added on
 * their roofs here), trentspi's and Chitts's wooden fences. The terrain levels a shelf on each side for the plots.
 */

const S = createSample();
type Disp = { dispose(): void }[];
const smooth = (x: number, a: number, b: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Length of the village along the road, ending 6 m before the gallery (forward). */
const LEN = 330;
/** Fence line: this far outside the road edge (the old barrier's foot is at the edge). */
const FENCE_OUT = 0.75;
/** The plots' ground: this far under the road surface at its edge. */
const SHELF = 0.35;

/** The village's lap range, or null (Frostpeak only). Reversed, it is the same stretch of road, entered from the gallery. */
export function villageSpan(track: Track): Range | null {
  if (track.id !== 'frostpeak' || !track.tunnels.length) return null;
  const t = track.tunnels[0]!;
  return track.reversed ? { s0: t.s1 + 6, s1: t.s1 + 6 + LEN } : { s0: t.s0 - 6 - LEN, s1: t.s0 - 6 };
}

export function inVillage(track: Track, s: number, margin = 0): boolean {
  const v = villageSpan(track);
  return !!v && inRange(track, [v], s, margin);
}

type HouseKind = 'house_a' | 'house_b' | 'house_c' | 'house_d' | 'house_f';
interface HouseDef {
  tex: string;
  normal: boolean;
  /** The model's front direction (x, z). */
  front: [number, number];
  /** Footprint: across the front, front to back (m). */
  width: number;
  depth: number;
  /** Sunk into the ground. */
  sink: number;
  /** No snow on its roof yet: the up-facing snow shader adds it. */
  snow: boolean;
}
const HOUSES: Record<HouseKind, HouseDef> = {
  house_a: { tex: 'winter/v-house-a', normal: true, front: [0, -1], width: 8.8, depth: 11, sink: 0, snow: true },
  house_b: { tex: 'winter/v-house-b', normal: true, front: [1, 0], width: 11, depth: 9.2, sink: 0, snow: true },
  house_c: { tex: 'winter/v-house-c', normal: true, front: [0, 1], width: 11, depth: 9.2, sink: 0, snow: true },
  // Two storeys with an outhouse: the farm (it gets the big gateway).
  house_d: { tex: 'winter/v-house-d', normal: true, front: [1, 0], width: 12, depth: 10.1, sink: 0, snow: true },
  house_f: { tex: 'winter/v-house-f', normal: true, front: [1, 0], width: 9.9, depth: 10.8, sink: 0, snow: true },
};

/**
 * The plots, in forward lap distance from the village start and forward side (+1 right), so the village is the same
 * stretch of road both ways round: [offset, side, kind, front yard (m)].
 */
const PLOTS: [number, number, HouseKind, number][] = [
  [34, 1, 'house_c', 8],
  [72, -1, 'house_b', 9],
  [128, 1, 'house_d', 9],
  [168, -1, 'house_c', 10],
  [222, 1, 'house_a', 8],
  [262, -1, 'house_f', 9],
  [302, 1, 'house_b', 8],
];

interface House {
  kind: HouseKind;
  x: number;
  z: number;
  yaw: number;
  /** Lap position of its gate and its side of the road. */
  s: number;
  side: number;
}
interface Gate {
  s: number;
  side: number;
  /** The farm gateway (trentspi's fence-and-gate piece) or a pair of swinging leaves. */
  wide: boolean;
  /** Leaf angles (radians into the yard; 0 = closed). */
  open: [number, number];
}
interface Sample {
  s: number;
  x: number;
  y: number;
  z: number;
  rx: number;
  rz: number;
  /** Road surface rise per metre to the right (banking). */
  ry: number;
  hw: number;
}

export interface VillagePlan {
  span: Range;
  houses: House[];
  gates: Gate[];
  samples: Sample[];
  keepOut(x: number, z: number): boolean;
  /** The level shelf for the plots: weight 0..1 and the height to level to (d = distance to the nearest road). */
  level(x: number, z: number, d: number, out: { w: number; y: number }): void;
}

export function planVillage(track: Track): VillagePlan | null {
  const span = villageSpan(track);
  if (!span) return null;
  const L = track.length;
  const wrap = (s: number): number => ((s % L) + L) % L;
  const rng = new Rng(4711);
  // Forward offset -> this direction's lap position and side.
  const at = (off: number, side: number): [number, number] => (track.reversed ? [wrap(span.s1 - off), -side] : [wrap(span.s0 + off), side]);

  const samples: Sample[] = [];
  for (let s = span.s0 - 70; s <= span.s1 + 70; s += 3) {
    sampleTrack(track, wrap(s), S);
    const h = Math.hypot(S.rx, S.rz);
    samples.push({ s, x: S.px, y: S.py, z: S.pz, rx: S.rx / h, rz: S.rz / h, ry: S.ry / h, hw: S.width / 2 });
  }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of samples) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z);
  }
  const REACH = 90;
  const nearest = (x: number, z: number): { p: Sample; d2: number } | null => {
    if (x < x0 - REACH || x > x1 + REACH || z < z0 - REACH || z > z1 + REACH) return null;
    let best: Sample | null = null;
    let bd = Infinity;
    for (const p of samples) {
      const d2 = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d2 < bd) { bd = d2; best = p; }
    }
    return best && bd < REACH * REACH ? { p: best, d2: bd } : null;
  };

  const houses: House[] = [];
  const gates: Gate[] = [];
  for (const [off, fside, kind, yard] of PLOTS) {
    const [s, side] = at(off, fside);
    const def = HOUSES[kind];
    sampleTrack(track, s, S);
    const h = Math.hypot(S.rx, S.rz);
    const rx = S.rx / h, rz = S.rz / h;
    const d = S.width / 2 + FENCE_OUT + yard + def.depth / 2;
    const x = S.px + rx * d * side;
    const z = S.pz + rz * d * side;
    // Face the road (a little skew so the row doesn't look drawn with a ruler).
    const fx = -rx * side, fz = -rz * side;
    const yaw = Math.atan2(fx, fz) - Math.atan2(def.front[0], def.front[1]) + rng.range(-0.12, 0.12);
    houses.push({ kind, x, z, yaw, s, side });
    const wide = kind === 'house_d';
    const opened = rng.chance(0.55);
    const one = rng.chance(0.4);
    gates.push({
      s,
      side,
      wide,
      open: opened ? [rng.range(1.2, 1.75), one ? rng.range(0, 0.08) : rng.range(1.2, 1.75)] : [rng.range(0, 0.06), rng.range(0, 0.06)],
    });
  }

  const inSpan = (s: number, m: number): boolean => s > span.s0 - m && s < span.s1 + m;
  return {
    span,
    houses,
    gates,
    samples,
    keepOut(x, z) {
      for (const hs of houses) {
        const def = HOUSES[hs.kind];
        const dx = x - hs.x, dz = z - hs.z;
        const c = Math.cos(hs.yaw), sn = Math.sin(hs.yaw);
        // Into the model's frame (the footprint's extents along its own axes).
        const lx = dx * c - dz * sn;
        const lz = dx * sn + dz * c;
        const front = def.front[0] !== 0;
        const hx = (front ? def.depth : def.width) / 2 + 4;
        const hz = (front ? def.width : def.depth) / 2 + 4;
        if (Math.abs(lx) < hx && Math.abs(lz) < hz) return true;
      }
      // Front yards and the fence line: no trees or rocks.
      const n = nearest(x, z);
      if (!n) return false;
      const lat = Math.abs((x - n.p.x) * n.p.rx + (z - n.p.z) * n.p.rz);
      return inSpan(n.p.s, 10) && lat < n.p.hw + 14;
    },
    level(x, z, d, out) {
      out.w = 0;
      const n = nearest(x, z);
      if (!n) return;
      const p = n.p;
      const lat = (x - p.x) * p.rx + (z - p.z) * p.rz;
      const along = 1 - smooth(Math.max(span.s0 - p.s, p.s - span.s1), 15, 60);
      const across = 1 - smooth(Math.abs(lat), 48, 80);
      // Another road part nearer than the village's own: leave its ground alone.
      const own = 1 - smooth(Math.sqrt(n.d2) - d, 3, 15);
      out.w = along * across * own;
      out.y = p.y + p.ry * Math.max(-p.hw, Math.min(p.hw, lat)) - SHELF;
    },
  };
}

/** Snow on the faces that look up (roofs, porch rails, fence rails), ragged with world-space noise. */
function snowOnTop(mat: THREE.MeshStandardMaterial, key: string, amount: number): void {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSnowW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSnowW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSnowW;')
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
        {
          float up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          vec2 q = vSnowW.xz * 1.7;
          float nz = fract(sin(dot(floor(q), vec2(12.9898, 78.233))) * 43758.5453);
          float nz2 = fract(sin(dot(floor(q * 3.1), vec2(39.346, 11.135))) * 24634.6345);
          float cap = smoothstep(0.32, 0.6, up + (nz * 0.6 + nz2 * 0.4 - 0.5) * 0.35) * ${amount.toFixed(2)};
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.97), cap);
          roughnessFactor = mix(roughnessFactor, 0.8, cap);
        }`,
      );
  };
  mat.customProgramCacheKey = () => 'villagesnow-' + key;
}

export interface Village {
  dispose(): void;
}

/** Fence pieces: mesh, scale, length of one repeat (posts overlap), texture stem. */
const RAIL = { mesh: 'fence_rail', scale: 0.85, len: 4.18 - 0.23, tex: 'winter/v-fence-rail' };
const SPLIT = { mesh: 'fence_split', scale: 1.4, len: 2.09 - 0.16, tex: 'winter/v-fence-split' };
const LEAF = 0.98 * 1.4;
const GATEWAY = { scale: 0.85, len: 17.11 };

export function buildVillage(scene: THREE.Scene, track: Track, plan: VillagePlan, heightAt: (x: number, z: number) => number, _sky: SkyStyle, shadows: boolean, disp: Disp): Village {
  const group = new THREE.Group();
  group.name = 'village';
  scene.add(group);
  const own: Disp = [];
  let dead = false;
  const build = (pack: EnvPack): void => {
    if (dead) return;
    const mats = new Map<string, THREE.MeshStandardMaterial>();
    const material = (tex: string, normal: boolean, snow: number): THREE.MeshStandardMaterial => {
      const key = tex + snow;
      let m = mats.get(key);
      if (!m) {
        const file = tex.endsWith('.jpg') ? tex : tex + '.jpg';
        m = new THREE.MeshStandardMaterial({ map: envTexture(file), roughness: 0.88, metalness: 0, envMapIntensity: 0.5 });
        if (normal) m.normalMap = envTexture(tex + '-n.jpg');
        if (snow > 0) snowOnTop(m, key, snow);
        mats.set(key, m);
        own.push(m);
      }
      return m;
    };
    const L = track.length;
    const wrap = (s: number): number => ((s % L) + L) % L;
    const P = (s: number, side: number, out: THREE.Vector3): THREE.Vector3 => {
      sampleTrack(track, wrap(s), S);
      const h = Math.hypot(S.rx, S.rz);
      const d = (S.width / 2 + FENCE_OUT) * side;
      out.set(S.px + (S.rx / h) * d, 0, S.pz + (S.rz / h) * d);
      out.y = heightAt(out.x, out.z);
      return out;
    };
    /** The lap position a chord of `len` metres from s ends at (on this side's fence line). */
    const A = new THREE.Vector3();
    const B = new THREE.Vector3();
    const advance = (s: number, len: number, side: number): number => {
      P(s, side, A);
      let s1 = s + len;
      for (let k = 0; k < 3; k++) {
        const c = Math.hypot(P(s1, side, B).x - A.x, B.z - A.z);
        s1 = s + (s1 - s) * (Math.abs(len) / Math.max(0.1, c));
      }
      return s1;
    };

    const lists = new Map<string, THREE.Matrix4[]>();
    const put = (mesh: string, tex: string, m: THREE.Matrix4): void => {
      const k = mesh + '|' + tex;
      let l = lists.get(k);
      if (!l) lists.set(k, (l = []));
      l.push(m);
    };
    const Q = new THREE.Quaternion();
    const Y = new THREE.Vector3(0, 1, 0);
    /** A piece centred between two fence-line points, its x along the line, scaled to span them. */
    const between = (a: THREE.Vector3, b: THREE.Vector3, scale: number, len: number, dy = 0): THREE.Matrix4 => {
      const dx = b.x - a.x, dz = b.z - a.z;
      const chord = Math.hypot(dx, dz);
      Q.setFromAxisAngle(Y, Math.atan2(-dz, dx));
      const y = Math.min(a.y, b.y) + dy;
      return new THREE.Matrix4().compose(new THREE.Vector3((a.x + b.x) / 2, y, (a.z + b.z) / 2), Q, new THREE.Vector3(chord / len, scale, scale));
    };

    // Gate openings along each side (forward order of lap positions on that side).
    const span = plan.span;
    for (const side of [1, -1]) {
      const gates = plan.gates.filter((g) => g.side === side).sort((a, b) => a.s - b.s);
      const segs: [number, number][] = [];
      let s = span.s0;
      for (const g of gates) {
        const half = (g.wide ? GATEWAY.len * GATEWAY.scale : LEAF * 2 + 0.3) / 2;
        // Gate edges: chords of `half` either side of the gate's centre.
        const g0 = advance(g.s, -half, side);
        const g1 = advance(g.s, half, side);
        segs.push([s, g0]);
        P(g0, side, A);
        const a = A.clone();
        P(g1, side, B);
        const b = B.clone();
        if (g.wide) {
          put('gateway', 'winter/v-fence-rail', between(a, b, GATEWAY.scale, GATEWAY.len));
        } else {
          // Two posts and two leaves hinged on them, swinging into the yard.
          const dx = b.x - a.x, dz = b.z - a.z;
          const ang = Math.atan2(-dz, dx);
          const yardYaw = side; // the yard is on this side: + turns the leaf's free end towards it
          for (const [p, dir, open] of [[a, 0, g.open[0]], [b, Math.PI, g.open[1]]] as const) {
            Q.setFromAxisAngle(Y, ang);
            put('gate_post', SPLIT.tex, new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y, p.z), Q, new THREE.Vector3(1.6, 1.65, 1.6)));
            // Leaf: hinge at its origin (near end), runs along +x; the far leaf is turned round.
            const turn = dir + (dir === 0 ? -1 : 1) * yardYaw * open;
            Q.setFromAxisAngle(Y, ang + turn);
            put('gate_leaf', SPLIT.tex, new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y, p.z), Q, new THREE.Vector3(1.4, 1.4, 1.4)));
          }
        }
        group.userData.gates = [...(group.userData.gates ?? []), [(a.x + b.x) / 2, a.y, (a.z + b.z) / 2, g.s, side]];
        s = g1;
      }
      segs.push([s, span.s1]);
      // Fences between the gates: one style per stretch, alternating.
      segs.forEach(([s0, s1], i) => {
        const f = (i + (side > 0 ? 0 : 1)) % 2 === 0 ? SPLIT : RAIL;
        const step = f.len * f.scale;
        let a = s0;
        while (a < s1 - 0.3) {
          let b = advance(a, step, side);
          if (b > s1) b = s1;
          P(a, side, A);
          P(b, side, B);
          put(f.mesh, f.tex, between(A, B, f.scale, f.len));
          a = b;
        }
      });
    }

    for (const [k, list] of lists) {
      const [mesh, tex] = k.split('|') as [string, string];
      const im = new THREE.InstancedMesh(pack.geometry(mesh), material(tex, tex.endsWith('split'), 0.85), list.length);
      list.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = shadows;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      group.add(im);
      own.push(im.geometry);
    }

    // Houses.
    for (const hs of plan.houses) {
      const def = HOUSES[hs.kind];
      const mat = material(def.tex, def.normal, def.snow ? 1 : 0);
      const geo = pack.geometry(hs.kind);
      own.push(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(hs.x, heightAt(hs.x, hs.z) - def.sink, hs.z);
      m.rotation.y = hs.yaw;
      m.castShadow = shadows;
      m.receiveShadow = true;
      // For test shots: which way the road is.
      m.userData.toRoad = [-Math.sign(hs.side), hs.s];
      group.add(m);
    }
  };
  const ready = envPackIfReady('village');
  if (ready) build(ready);
  else void loadEnvPack('village').then(build, () => undefined);
  const v: Village = {
    dispose() {
      dead = true;
      scene.remove(group);
      for (const d of own) d.dispose();
    },
  };
  disp.push(v);
  return v;
}
