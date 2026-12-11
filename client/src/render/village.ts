import * as THREE from 'three';
import type { SnowLight } from './snowfall';
import type { PassBy } from './scenery';
import { createSample, inRange, Rng, sampleTrack, villageRange, type Range, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';
import { envPackIfReady, envTexture, loadEnvPack, type EnvPack } from './envPack';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { haloTexture, smokeAtlasTexture } from './textures';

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
/** Fence line: this far outside the road edge (the old barrier's foot is at the edge). */
const FENCE_OUT = 0.75;
/** Village street lamps: one every this many metres, both sides in turn. */
const LAMP_STEP = 26;
/** The plots' ground: this far under the road surface at its edge. */
const SHELF = 0.35;

/** The village's lap range, or null (Frostpeak only); shared, so the road-edge snowmen keep out of it. */
export function villageSpan(track: Track): Range | null {
  return villageRange(track);
}

/**
 * Snowmen in the front yards (user: in the village they stand behind the fences, in front of the houses, out of reach):
 * four of the seven houses get one beside the gate path, about halfway between the fence and the house, facing the road.
 */
export function yardSnowmen(track: Track, plan: VillagePlan, heightAt: (x: number, z: number) => number): { pos: THREE.Vector3; yaw: number }[] {
  const out: { pos: THREE.Vector3; yaw: number }[] = [];
  const rng = new Rng(0x5a0e1);
  plan.houses.forEach((h, i) => {
    if (i % 2 === 1 && i !== 5) return;
    const along = (rng.chance(0.5) ? 1 : -1) * rng.range(3.2, 4.6);
    sampleTrack(track, ((h.s + along) % track.length + track.length) % track.length, S);
    const n = Math.hypot(S.rx, S.rz);
    const d = (S.width / 2 + FENCE_OUT + rng.range(3, 4.5)) * h.side;
    const x = S.px + (S.rx / n) * d, z = S.pz + (S.rz / n) * d;
    const yaw = Math.atan2(-(S.rx / n) * h.side, -(S.rz / n) * h.side) + rng.range(-0.5, 0.5);
    out.push({ pos: new THREE.Vector3(x, heightAt(x, z) - 0.05, z), yaw });
  });
  return out;
}

type PropKind = 'swing' | 'picnic' | 'bench' | 'well' | 'lantern' | 'gift_1' | 'gift_2' | 'gift_3' | 'gift_4' | 'xtree';
/** Baked pieces per yard thing (they share one frame), and the half footprint (x, z) round its origin. */
const PROP_PIECES: Record<PropKind, string[]> = {
  swing: ['swing'], picnic: ['picnic'], bench: ['bench'], lantern: ['lantern'],
  well: ['well_stone', 'well_rim', 'well_roof', 'well_wood', 'well_rope', 'well_crank'],
  gift_1: ['gift_1'], gift_2: ['gift_2'], gift_3: ['gift_3'], gift_4: ['gift_4'],
  // The branches and the decorations are drawn by buildVillage (cut-out leaf cards, lights).
  xtree: ['xtree_bark'],
};
const PROP_HALF: Record<PropKind, [number, number]> = {
  swing: [0.68, 1.8], picnic: [0.79, 0.86], bench: [1.02, 0.36], well: [1.12, 1.1], lantern: [0.15, 0.18],
  gift_1: [0.21, 0.21], gift_2: [0.22, 0.22], gift_3: [0.28, 0.25], gift_4: [0.28, 0.28],
  // Flat ground is needed only round the trunk; the crown's 1.5 m reach is kept clear by `r`.
  xtree: [0.7, 0.7],
};
/** Pieces that get a snow crust on top. */
/** The bench seat's middle, front to back, in the baked bench's frame (its seat faces +z). */
const SEAT_Z = 0.08;
const PROP_SNOW: Partial<Record<PropKind, string[]>> = { picnic: ['picnic'], bench: ['bench'], well: ['well_roof'] };
const propTex = (piece: string): string => 'winter/v-' + (piece.startsWith('gift') ? 'gifts' : piece.replace('_', '-'));
/** Yard textures with a normal map (the lantern has none). */
const PROP_TEX = new Set(Object.values(PROP_PIECES).flat().filter((p) => p !== 'lantern').map(propTex));

export interface YardProp {
  kind: PropKind;
  pos: THREE.Vector3;
  yaw: number;
  /** A lantern standing on a bench's seat: the bench's position and yaw, and the spot in the bench's frame. */
  seat?: { bench: THREE.Vector3; yaw: number; lx: number; lz: number };
  /** Ground normal to lean on (gifts on the snow mound's slope); upright when missing. */
  tilt?: THREE.Vector3;
}

/**
 * Yard things beside the houses (user, 2026-12-11): 1-3 per house from a swing, picnic tables, benches and wells,
 * plus a pile of gifts with the decorations. Each is placed in the tree-free strip next to the house, clear of the
 * fence, the gate path, the house and its snow mound, the lamps, the yard snowmen and each other, and only where the
 * drawn ground under its whole footprint is flat (within 12 cm); it stands on the lowest point (no floating).
 */
export function yardProps(track: Track, plan: VillagePlan, heightAt: (x: number, z: number) => number, festive: boolean, lamps: THREE.Vector3[]): YardProp[] {
  const out: YardProp[] = [];
  const rng = new Rng(0x7a4d5);
  const men = yardSnowmen(track, plan, heightAt).map((m) => m.pos);
  const placed: { x: number; z: number; r: number }[] = [];
  const corners = (x: number, z: number, yaw: number, [hx, hz]: [number, number]): [number, number][] => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pts: [number, number][] = [[x, z]];
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const lx = u * hx, lz = v * hz;
      pts.push([x + lx * c + lz * s, z - lx * s + lz * c]);
    }
    return pts;
  };
  const nearest = (x: number, z: number): (typeof plan.samples)[number] => {
    let best = plan.samples[0]!;
    let bd = Infinity;
    for (const p of plan.samples) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  };
  /** Ground height to stand on, or null if (x, z) with this footprint is a bad spot. */
  const fits = (x: number, z: number, yaw: number, half: [number, number], r: number, gap: number): number | null => {
    const n = nearest(x, z);
    if (n.s < plan.span.s0 + 8 || n.s > plan.span.s1 - 8) return null;
    const lat = Math.abs((x - n.x) * n.rx + (z - n.z) * n.rz) - n.hw - FENCE_OUT;
    // Behind the fence, inside the tree-free strip.
    if (lat < 1.3 + r || lat > 12.6 - r) return null;
    for (const hs of plan.houses) {
      const def = HOUSES[hs.kind];
      const dx = x - hs.x, dz = z - hs.z;
      const c = Math.cos(hs.yaw), sn = Math.sin(hs.yaw);
      const lx = dx * c - dz * sn, lz = dx * sn + dz * c;
      const front = def.front[0] !== 0;
      const hx = (front ? def.depth : def.width) / 2 + 0.5;
      const hz = (front ? def.width : def.depth) / 2 + 0.5;
      // Off the house and its snow mound.
      if (Math.hypot(Math.max(Math.abs(lx) - hx, 0), Math.max(Math.abs(lz) - hz, 0)) < 4.8 + r) return null;
      // Off the gate path (gate to the house's middle).
      sampleTrack(track, hs.s, S);
      const k = Math.hypot(S.rx, S.rz);
      const gx = S.px + (S.rx / k) * (S.width / 2) * hs.side, gz = S.pz + (S.rz / k) * (S.width / 2) * hs.side;
      const px = hs.x - gx, pz = hs.z - gz;
      const t = Math.max(0, Math.min(1, ((x - gx) * px + (z - gz) * pz) / (px * px + pz * pz)));
      if (Math.hypot(x - gx - px * t, z - gz - pz * t) < 2.2 + r) return null;
    }
    for (const m of men) if (Math.hypot(m.x - x, m.z - z) < r + 1.1) return null;
    for (const l of lamps) if (Math.hypot(l.x - x, l.z - z) < r + 0.9) return null;
    for (const p of placed) if (Math.hypot(p.x - x, p.z - z) < r + p.r + gap) return null;
    let lo = Infinity, hi = -Infinity;
    for (const [cx, cz] of corners(x, z, yaw, half)) {
      if (!plan.keepOut(cx, cz)) return null;
      const h = heightAt(cx, cz);
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
    return hi - lo > 0.12 ? null : lo - 0.02;
  };
  let swings = 0, wells = 0, benches = 0;
  // Each house's first thing, so the village always has its wells and swing sets; the rest are drawn.
  const FIRST: PropKind[] = ['well', 'swing', 'bench', 'picnic', 'well', 'swing', 'bench'];
  for (const hs of plan.houses) {
    sampleTrack(track, hs.s, S);
    const k = Math.hypot(S.rx, S.rz);
    const tl = Math.hypot(S.tx, S.tz);
    const tx = S.tx / tl, tz = S.tz / tl;
    const nx = (S.rx / k) * hs.side, nz = (S.rz / k) * hs.side;
    const fx = S.px + nx * (S.width / 2 + FENCE_OUT), fz = S.pz + nz * (S.width / 2 + FENCE_OUT);
    const toRoad = Math.atan2(-nx, -nz);
    const count = 1 + Math.floor(rng.next() * 3);
    for (let i = 0; i < count; i++) {
      const bag: PropKind[] = ['picnic'];
      if (benches < 4) bag.push('bench', 'bench');
      if (swings < 2) bag.push('swing');
      if (wells < 2) bag.push('well');
      const drawn = bag[Math.floor(rng.next() * bag.length)]!;
      const first = FIRST[plan.houses.indexOf(hs) % FIRST.length]!;
      const kind = i === 0 && bag.includes(first) ? first : drawn;
      const half = PROP_HALF[kind];
      const r = Math.hypot(half[0], half[1]);
      for (let tries = 0; tries < 60; tries++) {
        const a = rng.range(-22, 22), o = rng.range(1.5, 12.5);
        const x = fx + tx * a + nx * o, z = fz + tz * a + nz * o;
        const yaw = kind === 'swing' ? Math.atan2(tx, tz) + rng.range(-0.3, 0.3)
          : kind === 'bench' ? toRoad + rng.range(-0.35, 0.35)
          : rng.range(0, Math.PI * 2);
        const y = fits(x, z, yaw, half, r, 0.8);
        if (y === null) continue;
        out.push({ kind, pos: new THREE.Vector3(x, y, z), yaw });
        placed.push({ x, z, r });
        if (kind === 'swing') swings++;
        if (kind === 'well') wells++;
        if (kind === 'bench') benches++;
        // One ground lantern beside each bench (at one end), well (outside the roof edge) and swing set (past an
        // A-frame, out of the seats' path) (user, 2026-12-11), standing on its own lowest ground point.
        const spot: [number, number] | null = kind === 'bench' ? [(rng.chance(0.5) ? 1 : -1) * rng.range(1.3, 1.45), rng.range(-0.1, 0.25)]
          : kind === 'well' ? [1.1, (rng.chance(0.5) ? 1 : -1) * rng.range(0.7, 1.0)]
          : kind === 'swing' ? [rng.range(-0.4, 0.4), (rng.chance(0.5) ? 1 : -1) * rng.range(2.1, 2.3)]
          : null;
        if (kind === 'bench' && benches === 1) {
          // The first bench carries its lantern on the seat (user); buildVillage sets the height from the model.
          const lx = (rng.chance(0.5) ? 1 : -1) * rng.range(0.55, 0.75);
          const c = Math.cos(yaw), sn = Math.sin(yaw);
          out.push({ kind: 'lantern', pos: new THREE.Vector3(x + lx * c + SEAT_Z * sn, y, z - lx * sn + SEAT_Z * c), yaw: yaw + rng.range(-0.4, 0.4), seat: { bench: new THREE.Vector3(x, y, z), yaw, lx, lz: SEAT_Z } });
        } else if (spot) {
          const c = Math.cos(yaw), sn = Math.sin(yaw);
          const gx = x + spot[0] * c + spot[1] * sn, gz = z - spot[0] * sn + spot[1] * c;
          const lyaw = rng.range(0, Math.PI * 2);
          let lo = Infinity;
          for (const [cx, cz] of corners(gx, gz, lyaw, PROP_HALF.lantern)) lo = Math.min(lo, heightAt(cx, cz));
          out.push({ kind: 'lantern', pos: new THREE.Vector3(gx, lo - 0.01, gz), yaw: lyaw });
        }
        break;
      }
    }
    if (!festive || rng.next() > 0.7) continue;
    // A pile of gifts (user: close to the house): 3-4 boxes on the snow mound's flat top a metre in front of the
    // house, to one side of the steps; one maybe stacked on the big one.
    const def = HOUSES[hs.kind];
    const [ffx, ffz] = def.front;
    const c = Math.cos(hs.yaw), sn = Math.sin(hs.yaw);
    const toWorld = (lx: number, lz: number): [number, number] => [hs.x + lx * c + lz * sn, hs.z - lx * sn + lz * c];
    let x = 0, z = 0, ok = false;
    for (let tries = 0; tries < 8 && !ok; tries++) {
      const off = (rng.chance(0.5) ? 1 : -1) * rng.range(2, Math.min(3.6, def.width / 2 - 0.6));
      const out1 = def.depth / 2 + 1.1;
      [x, z] = toWorld(ffx * out1 - ffz * off, ffz * out1 + ffx * off);
      ok = men.every((m) => Math.hypot(m.x - x, m.z - z) > 1.7) && lamps.every((l) => Math.hypot(l.x - x, l.z - z) > 1.4);
    }
    if (!ok) continue;
    {
      const kinds: PropKind[] = ['gift_3', 'gift_1', 'gift_4', 'gift_2'];
      const n = 3 + (rng.chance(0.5) ? 1 : 0);
      const ang0 = rng.range(0, Math.PI * 2);
      let big: YardProp | null = null;
      for (let j = 0; j < n; j++) {
        const kind = kinds[j]!;
        const ang = ang0 + (j * Math.PI * 2) / n;
        const d = j === 0 ? 0 : 0.55 + rng.range(0, 0.1);
        const gx = x + Math.cos(ang) * d, gz = z + Math.sin(ang) * d;
        const yaw = rng.range(0, Math.PI * 2);
        // The mound slopes here: lean the box on the ground's plane (standing at its lowest corner sank the uphill
        // side up to 13 cm into the snow, user).
        const e = 0.3;
        const tilt = new THREE.Vector3(heightAt(gx - e, gz) - heightAt(gx + e, gz), 2 * e, heightAt(gx, gz - e) - heightAt(gx, gz + e)).normalize();
        const tq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tilt);
        const rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).premultiply(tq);
        let sink = -Infinity;
        const [hx, hz] = PROP_HALF[kind];
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
          const cp = new THREE.Vector3(u * hx, 0, v * hz).applyQuaternion(rot);
          sink = Math.max(sink, heightAt(gx + cp.x, gz + cp.z) - cp.y);
        }
        const g: YardProp = { kind, pos: new THREE.Vector3(gx, sink - 0.012, gz), yaw, tilt };
        out.push(g);
        if (j === 0) big = g;
      }
      if (big && rng.chance(0.6)) {
        const up = big.tilt ?? new THREE.Vector3(0, 1, 0);
        out.push({ kind: 'gift_1', pos: big.pos.clone().addScaledVector(up, 0.332), yaw: big.yaw + rng.range(0.3, 1.2), tilt: up });
      }
    }
  }
  if (festive) {
    // Decorated Christmas trees in some front yards (with the decorations): after everything else, on their own random
    // stream, so the yards keep the same layout with the decorations on or off. Near the fence, where drivers see them.
    const trng = new Rng(0x3c7ee);
    const lanterns = out.filter((p) => p.kind === 'lantern').map((p) => p.pos);
    const gifts = out.filter((p) => p.kind.startsWith('gift')).map((p) => p.pos);
    let trees = 0;
    for (const hs of plan.houses) {
      if (trees >= 4 || !trng.chance(0.65)) continue;
      sampleTrack(track, hs.s, S);
      const k = Math.hypot(S.rx, S.rz);
      const tl = Math.hypot(S.tx, S.tz);
      const tx = S.tx / tl, tz = S.tz / tl;
      const nx = (S.rx / k) * hs.side, nz = (S.rz / k) * hs.side;
      const fx = S.px + nx * (S.width / 2 + FENCE_OUT), fz = S.pz + nz * (S.width / 2 + FENCE_OUT);
      for (let tries = 0; tries < 80; tries++) {
        const a = trng.range(-16, 16), o = trng.range(3, 7.5);
        const x = fx + tx * a + nx * o, z = fz + tz * a + nz * o;
        if (lanterns.some((l) => Math.hypot(l.x - x, l.z - z) < 2.2) || gifts.some((g) => Math.hypot(g.x - x, g.z - z) < 2.4)) continue;
        const y = fits(x, z, 0, PROP_HALF.xtree, 1.6, 0.6);
        if (y === null) continue;
        out.push({ kind: 'xtree', pos: new THREE.Vector3(x, y, z), yaw: trng.range(0, Math.PI * 2) });
        placed.push({ x, z, r: 1.6 });
        trees++;
        break;
      }
    }
  }
  return out;
}

/**
 * A thin crust of snow on a mesh's up-facing triangles: those triangles lifted 2-4 cm (a little more in the middle of
 * a patch, by a vertex hash), with walls down to the surface along the patch's open edges.
 */
function snowCap(src: THREE.BufferGeometry, minUp = 0.5, thick = 0.03): THREE.BufferGeometry {
  const g = src.index ? src.toNonIndexed() : src;
  const pos = g.getAttribute('position');
  const key = (i: number): string => `${Math.round(pos.getX(i) * 500)},${Math.round(pos.getY(i) * 500)},${Math.round(pos.getZ(i) * 500)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const keep: number[] = [];
  const edges = new Map<string, number>();
  const ek = (p: string, q: string): string => (p < q ? p + '|' + q : q + '|' + p);
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const l = n.length();
    if (l < 1e-9 || n.y / l < minUp) continue;
    keep.push(i);
    const k = [key(i), key(i + 1), key(i + 2)];
    for (let e = 0; e < 3; e++) {
      const id = ek(k[e]!, k[(e + 1) % 3]!);
      edges.set(id, (edges.get(id) ?? 0) + 1);
    }
  }
  const lift = (i: number): number => {
    const h = Math.abs(Math.sin(pos.getX(i) * 91.7 + pos.getZ(i) * 47.3 + pos.getY(i) * 13.1) * 43758.5) % 1;
    return thick * (0.7 + 0.6 * h);
  };
  const out: number[] = [];
  for (const i of keep) {
    for (let v = 0; v < 3; v++) out.push(pos.getX(i + v), pos.getY(i + v) + lift(i + v), pos.getZ(i + v));
    for (let e = 0; e < 3; e++) {
      const p = i + e, q = i + ((e + 1) % 3);
      if (edges.get(ek(key(p), key(q))) !== 1) continue;
      const px = pos.getX(p), py = pos.getY(p), pz = pos.getZ(p);
      const qx = pos.getX(q), qy = pos.getY(q), qz = pos.getZ(q);
      const pt = py + lift(p), qt = qy + lift(q);
      out.push(px, py, pz, qx, qy, qz, qx, qt, qz, px, py, pz, qx, qt, qz, px, pt, pz);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  geo.computeVertexNormals();
  return geo;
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
  /** The enclosed rooms (model space, min x y z, max x y z) and the lamp inside them (x y z). */
  room: [number, number, number, number, number, number];
  lamp: [number, number, number];
  /** Chimney top (model space), if it has one. */
  chimney?: [number, number, number];
  /** Porch lamp beside the front door: across the front (right as you face it) and height, on the front wall. */
  porch?: [number, number];
  /** Snow drifted under the house (m above the yard): the baked posts end at different heights (user: "the houses
   * look like they float, the back beams don't reach the ground"), so the ground rises under the floor to bury their
   * ends, kept under the floor beams' height. */
  mound: number;
}
const HOUSES: Record<HouseKind, HouseDef> = {
  // Rooms, lamps and chimneys read off orthographic elevations of the baked models (scratch e2e/_helev.mjs).
  house_a: { tex: 'winter/v-house-a', normal: true, front: [0, -1], width: 8.8, depth: 11, sink: 0, snow: true,
    room: [-3.5, 1.1, -2.3, 2.2, 6.6, 4.9], lamp: [-0.6, 2.9, 1.3], porch: [1.1, 3.2], mound: 1.0 },
  house_b: { tex: 'winter/v-house-b', normal: true, front: [1, 0], width: 11, depth: 9.2, sink: 0, snow: true,
    room: [-3.5, 1.6, -3.9, 1.9, 5.2, 4.3], lamp: [-0.8, 3.2, 0.2], mound: 1.15 },
  house_c: { tex: 'winter/v-house-c', normal: true, front: [0, 1], width: 11, depth: 9.2, sink: 0, snow: true,
    room: [-4.8, 1.0, -3.8, 3.8, 5.6, 1.0], lamp: [-0.5, 2.8, -1.4], chimney: [2.5, 6.95, -2.1], porch: [-1.45, 2.9], mound: 0.45 },
  // Two storeys with an outhouse: the farm (it gets the big gateway).
  house_d: { tex: 'winter/v-house-d', normal: true, front: [1, 0], width: 12, depth: 10.1, sink: 0, snow: true,
    room: [-3.8, 2.0, -3.2, 3.2, 7.4, 2.4], lamp: [-0.3, 4.0, -0.4], chimney: [-1.3, 8.35, 1.8], porch: [-0.6, 3.9], mound: 0.5 },
  house_f: { tex: 'winter/v-house-f', normal: true, front: [1, 0], width: 9.9, depth: 10.8, sink: 0, snow: true,
    room: [-3.5, 1.4, -4, 2.3, 4.8, 4], lamp: [-0.6, 2.8, 0], porch: [0.75, 3.2], mound: 1.15 },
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
  /** The yard's level (the model's y = 0); the snow mound under the house rises above it. */
  y: number;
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

/** How far past the village's bounding sphere the camera may be and still draw it (m). */
const VILLAGE_VIEW = 550;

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
    houses.push({ kind, x, z, yaw, s, side, y: 0 });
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
  // The yard level at each house (the shelf height there, before its mound).
  const shelfY = (x: number, z: number): number => {
    const n = nearest(x, z);
    if (!n) return 0;
    const p = n.p;
    const lat = (x - p.x) * p.rx + (z - p.z) * p.rz;
    return p.y + p.ry * Math.max(-p.hw, Math.min(p.hw, lat)) - SHELF;
  };
  for (const hs of houses) hs.y = shelfY(hs.x, hs.z);
  /** Height of the snow mounds above the yard at (x, z): flat under the floor, easing out over 4 m round it (the ground grid is coarse there). */
  const mound = (x: number, z: number): number => {
    let best = 0;
    for (const hs of houses) {
      const def = HOUSES[hs.kind];
      const dx = x - hs.x, dz = z - hs.z;
      const c = Math.cos(hs.yaw), sn = Math.sin(hs.yaw);
      const lx = dx * c - dz * sn;
      const lz = dx * sn + dz * c;
      // The whole footprint (posts stand out to its edges), and a little past it, so the edge posts stand on the flat top.
      const front = def.front[0] !== 0;
      const hx = (front ? def.depth : def.width) / 2 + 0.5;
      const hz = (front ? def.width : def.depth) / 2 + 0.5;
      const ox = Math.max(Math.abs(lx) - hx, 0);
      const oz = Math.max(Math.abs(lz) - hz, 0);
      const out = Math.hypot(ox, oz);
      if (out < 4.5) best = Math.max(best, def.mound * (1 - smooth(out, 0.5, 4.5)));
    }
    return best;
  };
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
      out.y = p.y + p.ry * Math.max(-p.hw, Math.min(p.hw, lat)) - SHELF + mound(x, z);
    },
  };
}

/** Snow on the faces that look up (roofs, porch rails, fence rails), ragged with world-space noise. */
export function snowOnTop(mat: THREE.MeshStandardMaterial, key: string, amount: number): void {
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

/** Bauble and bulb colours of the yard trees. */
const XT_BAUBLES = [0xb3121a, 0xd49a1c, 0xc5c9d0, 0x1b4fa8, 0xb3121a, 0xd49a1c, 0x7a1430];
const XT_BULBS = [0xffb84a, 0xffb84a, 0xffd27a, 0xff3a2a, 0x3ad26a, 0x4a8cff];

/**
 * The yard Christmas trees (decorations on): LOLIPOP's fir with snow on its up-facing branch cards, baubles hung in the
 * crown, a string of twinkling bulbs wound up it and a gold star on top. The decorations follow the crown's real shape:
 * its radius per height band is measured from the baked branch mesh. Bulbs and star glow softly by day, more at dusk,
 * full at night (with a warm pool on the snow).
 */
function yardTrees(group: THREE.Group, pack: EnvPack, trees: YardProp[], sky: SkyStyle, shadows: boolean, own: Disp, snowLights: SnowLight[]): { value: number } {
  const time = { value: 0 };
  const branchGeo = pack.geometry('xtree_branch');
  const mats: THREE.Matrix4[] = trees.map((p) => new THREE.Matrix4().compose(p.pos, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw), new THREE.Vector3(1, 1, 1)));
  const branch = new THREE.MeshStandardMaterial({
    map: envTexture('winter/v-xtree-branch.webp'), normalMap: envTexture('winter/v-xtree-branch-n.jpg'),
    alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9, metalness: 0, envMapIntensity: 0.5,
  });
  snowOnTop(branch, 'xtree', 0.85);
  own.push(branch);
  const im = new THREE.InstancedMesh(branchGeo, branch, trees.length);
  mats.forEach((m, i) => im.setMatrixAt(i, m));
  im.castShadow = shadows;
  im.receiveShadow = true;
  im.computeBoundingSphere();
  group.add(im);

  // The crown's profile: outer radius (80th percentile) per 0.25 m band.
  const pos = branchGeo.getAttribute('position');
  branchGeo.computeBoundingBox();
  const bb = branchGeo.boundingBox!;
  const BAND = 0.25;
  const nb = Math.ceil(bb.max.y / BAND) + 1;
  const bands: number[][] = Array.from({ length: nb }, () => []);
  for (let i = 0; i < pos.count; i++) bands[Math.floor(pos.getY(i) / BAND)]!.push(Math.hypot(pos.getX(i), pos.getZ(i)));
  const radius = bands.map((b) => (b.length ? b.sort((u, v) => u - v)[Math.floor(b.length * 0.8)]! : 0));
  const rAt = (y: number): number => {
    const f = y / BAND - 0.5;
    const i = Math.max(0, Math.min(nb - 2, Math.floor(f)));
    const t = Math.max(0, Math.min(1, f - i));
    return radius[i]! * (1 - t) + radius[i + 1]! * t;
  };
  let low = 0;
  while (low < nb - 1 && radius[low]! < 0.35) low++;
  const y0 = low * BAND + 0.15, y1 = bb.max.y - 0.45;
  const rng = new Rng(0x7ee5);
  const lvl = !sky.lampsOn ? 0 : sky.sky ? 0.55 : 1;
  const lit = 0.55 + 2.6 * lvl;

  const balls: THREE.Matrix4[] = [], ballCols: THREE.Color[] = [];
  const bulbs: THREE.Matrix4[] = [], bulbCols: THREE.Color[] = [];
  const V = new THREE.Vector3(), I = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
  for (const m of mats) {
    for (let k = 0; k < 34; k++) {
      const y = y0 + (y1 - y0) * Math.sqrt(rng.next()) ** 0.8 * 0.98;
      const a = rng.range(0, Math.PI * 2);
      const r = rAt(y) * rng.range(0.78, 0.92);
      V.set(Math.cos(a) * r, y - 0.06, Math.sin(a) * r).applyMatrix4(m);
      const sc = rng.range(0.8, 1.25);
      balls.push(new THREE.Matrix4().compose(V.clone(), I, new THREE.Vector3(sc, sc, sc)));
      ballCols.push(new THREE.Color(XT_BAUBLES[rng.int(XT_BAUBLES.length)]!));
    }
    // A string wound up the crown, about 5 turns, a bulb every ~30 cm, weaving in and out of the branches (a bulb
    // every 17 cm on a clean helix read as a neon tube).
    const turns = 5.2;
    const a0 = rng.range(0, Math.PI * 2);
    let prev = new THREE.Vector3(rAt(y0), y0, 0);
    let run = 0;
    for (let t = 0; t <= 1; t += 0.0015) {
      const y = y0 + (y1 - y0) * t;
      const a = a0 + t * turns * Math.PI * 2;
      const r = rAt(y) * (0.86 + 0.08 * Math.sin(t * 97 + a0));
      const p = new THREE.Vector3(Math.cos(a) * r, y + 0.07 * Math.sin(t * 61), Math.sin(a) * r);
      run += p.distanceTo(prev);
      prev = p;
      if (run < 0.3) continue;
      run = 0;
      p.x *= rng.range(0.9, 1.03);
      p.z *= rng.range(0.9, 1.03);
      bulbs.push(new THREE.Matrix4().compose(p.applyMatrix4(m), I, ONE));
      bulbCols.push(new THREE.Color(XT_BULBS[rng.int(XT_BULBS.length)]!));
    }
  }
  const ballGeo = new THREE.SphereGeometry(0.075, 10, 7);
  const ballMat = new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.65, envMapIntensity: 0.9 });
  const bulbGeo = new THREE.SphereGeometry(0.04, 6, 4);
  const bulbMat = new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: 0xffffff });
  bulbMat.onBeforeCompile = (sh) => {
    sh.uniforms['xtTime'] = time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float xtTime;\nvarying float vTw;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 xO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float xPh = fract(sin(dot(xO.xz + xO.y * 3.1, vec2(12.9898, 78.233))) * 43758.5453);
        vTw = 0.25 + 0.75 * smoothstep(-0.4, 0.4, sin(xtTime * (1.3 + 1.4 * xPh) + xPh * 6.2832));`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTw;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance = vColor.rgb * ${lit.toFixed(2)} * vTw;`);
  };
  bulbMat.customProgramCacheKey = () => 'xtree-bulb-' + lit.toFixed(2);
  own.push(ballGeo, ballMat, bulbGeo, bulbMat);
  const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, ms: THREE.Matrix4[], cs: THREE.Color[]): void => {
    const m = new THREE.InstancedMesh(geo, mat, ms.length);
    ms.forEach((x, i) => { m.setMatrixAt(i, x); m.setColorAt(i, cs[i]!); });
    m.computeBoundingSphere();
    group.add(m);
  };
  inst(ballGeo, ballMat, balls, ballCols);
  inst(bulbGeo, bulbMat, bulbs, bulbCols);

  // The star: five points, a little depth, gold, glowing; it faces the way the tree was turned.
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.09 : 0.23;
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 1 }).translate(0, 0, -0.02);
  const starMat = new THREE.MeshStandardMaterial({ color: 0xffd257, metalness: 0.6, roughness: 0.3, emissive: 0xffc23a, emissiveIntensity: 0.4 + 2.6 * lvl });
  own.push(starGeo, starMat);
  const stars = new THREE.InstancedMesh(starGeo, starMat, trees.length);
  trees.forEach((p, i) => stars.setMatrixAt(i, new THREE.Matrix4().compose(V.set(0, bb.max.y + 0.17, 0).applyMatrix4(mats[i]!), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw), ONE)));
  stars.computeBoundingSphere();
  group.add(stars);

  if (lvl > 0) {
    // A warm pool on the snow round each tree; flakes passing it catch the light.
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const pool = new THREE.MeshBasicMaterial({
      map: haloTexture(), color: new THREE.Color(1, 0.7, 0.4).multiplyScalar(0.26 * lvl),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
    });
    own.push(flat, pool);
    for (const p of trees) {
      const f = new THREE.Mesh(flat, pool);
      f.position.set(p.pos.x, p.pos.y + 0.03, p.pos.z);
      f.scale.setScalar(5);
      group.add(f);
      snowLights.push({ pos: p.pos.clone().setY(p.pos.y + 2), color: new THREE.Color(1, 0.75, 0.45).multiplyScalar(0.5 * lvl), radius: 3 });
    }
  }
  return time;
}

/** One fence piece along the road: its two end posts on the ground, the fence's top height, the way to the road. */
export interface FenceSpan {
  a: THREE.Vector3;
  b: THREE.Vector3;
  top: number;
  toRoad: THREE.Vector3;
}

export interface Village {
  /** The fence pieces (filled once the village is built; Christmas lights hang along them). */
  fences: FenceSpan[];
  update(time: number, cameraPos?: THREE.Vector3): void;
  dispose(): void;
}

/**
 * A lamp on inside each house at dusk and night (user, 2026-12-10: "a realistic lamp inside, so the house glows
 * naturally"). Real point lights would light the whole scene's shaders and shine through the walls (no shadows), so
 * it is faked: the house drawn again with only its inside faces (BackSide), lit by a warm lamp falling off with
 * distance and kept to the rooms (no glow under the eaves). It shows through the gaps, broken panes and doorways.
 */
function interiorMaterial(map: THREE.Texture, def: HouseDef, gain: number): THREE.ShaderMaterial {
  const [x0, y0, z0, x1, y1, z1] = def.room;
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      map: { value: map },
      uMin: { value: new THREE.Vector3(x0, y0, z0) },
      uMax: { value: new THREE.Vector3(x1, y1, z1) },
      uLamp: { value: new THREE.Vector3(...def.lamp) },
      uColor: { value: new THREE.Color(1, 0.6, 0.28).multiplyScalar(gain) },
    }]),
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vLocal;
      #include <fog_pars_vertex>
      void main() {
        vUv = uv;
        vLocal = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec3 uMin, uMax, uLamp, uColor;
      varying vec2 vUv;
      varying vec3 vLocal;
      #include <fog_pars_fragment>
      void main() {
        // The room box plus the walls' thickness round it (the walls' inner faces are what glows).
        vec3 m = vec3(0.8, 0.2, 0.8);
        vec3 a = smoothstep(uMin - m, uMin - m + 0.4, vLocal) * (1.0 - smoothstep(uMax + m - 0.4, uMax + m, vLocal));
        float inside = a.x * a.y * a.z;
        if (inside < 0.01) discard;
        vec3 d = vLocal - uLamp;
        float fall = 1.0 / (1.0 + dot(d, d) * 0.07);
        vec3 tex = texture2D(map, vUv).rgb;
        gl_FragColor = vec4(tex * uColor * (0.15 + fall) * inside, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

const UP = new THREE.Vector3(0, 1, 0);
const DOWN = new THREE.Vector3(0, -1, 0);

/** Chimney smoke: puffs from the atlas rising, growing and drifting downwind, all moved in the vertex shader. */
const PUFFS = 14;
function chimneySmoke(tops: THREE.Vector3[], sky: SkyStyle): THREE.Points {
  const n = tops.length * PUFFS;
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const rng = new Rng(77);
  tops.forEach((t, i) => {
    for (let k = 0; k < PUFFS; k++) {
      const j = i * PUFFS + k;
      pos.set([t.x, t.y, t.z], j * 3);
      seed[j] = (k + rng.next() * 0.6) / PUFFS;
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  geo.boundingSphere = new THREE.Sphere(tops[0].clone(), 400);
  const night = !sky.sky;
  const tone = night ? new THREE.Color(0.2, 0.2, 0.23) : sky.lampsOn ? new THREE.Color(0.62, 0.55, 0.55) : new THREE.Color(0.86, 0.87, 0.9);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uScale: { value: 800 }, map: { value: smokeAtlasTexture() }, uColor: { value: tone } },
    vertexShader: `
      attribute float seed;
      uniform float uTime, uScale;
      varying float vAlpha;
      varying float vSeed;
      void main() {
        float t = fract(uTime * 0.075 + seed);
        vec3 p = position;
        p.y += t * 7.5 + t * t * 2.0;
        p.x += t * t * 5.0 + sin(uTime * 0.7 + seed * 40.0) * 0.25 * t;
        p.z += t * t * 2.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.7 + t * 3.8) * uScale / -mv.z;
        vAlpha = smoothstep(0.0, 0.07, t) * pow(1.0 - t, 1.6) * 0.5;
        vSeed = seed;
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec3 uColor;
      varying float vAlpha;
      varying float vSeed;
      void main() {
        float a = vSeed * 37.0;
        vec2 c = gl_PointCoord - 0.5;
        c = mat2(cos(a), -sin(a), sin(a), cos(a)) * c + 0.5;
        if (c.x < 0.0 || c.y < 0.0 || c.x > 1.0 || c.y > 1.0) discard;
        float tile = floor(fract(vSeed * 7.3) * 4.0);
        vec2 uv = (c + vec2(mod(tile, 2.0), floor(tile / 2.0))) * 0.5;
        vec4 s = texture2D(map, uv);
        gl_FragColor = vec4(uColor * s.rgb, s.a * vAlpha);
        #include <colorspace_fragment>
      }`,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.onBeforeRender = (r, _s, cam) => {
    mat.uniforms.uScale.value = (r.getRenderTarget()?.height ?? r.domElement.height) * (cam as THREE.PerspectiveCamera).projectionMatrix.elements[5] * 0.5;
  };
  return pts;
}

/** Fence pieces: mesh, scale, length of one repeat (posts overlap), texture stem. */
const RAIL = { mesh: 'fence_rail', scale: 0.85, len: 4.18 - 0.23, tex: 'winter/v-fence-rail' };
const SPLIT = { mesh: 'fence_split', scale: 1.4, len: 2.09 - 0.16, tex: 'winter/v-fence-split' };
const LEAF = 0.98 * 1.4;

/**
 * Farm-gate leaf and post (user, 2026-12-10: "where are the gates?": leaves cut from the Chitts fence looked just
 * like more fence when closed). A framed leaf a little taller than the fence, two stiles, three rails, pickets and
 * the diagonal brace from the hinge foot to the latch top, so it reads as a gate from the road; a thick post with a
 * cap. Leaf: hinge at the origin, running along +x. Wood shades per part as vertex colours.
 */
const GATE_H = 1.3;
function gateLeafGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, shade: number, rot = 0): void => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rot) g.rotateZ(rot);
    g.translate(x, y, z);
    const c = new Float32Array(g.attributes.position.count * 3).fill(shade);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    parts.push(g);
  };
  const L = LEAF;
  box(0.09, GATE_H, 0.07, 0.06, GATE_H / 2, 0, 0.9);
  box(0.08, GATE_H - 0.05, 0.07, L - 0.05, (GATE_H - 0.05) / 2, 0, 0.9);
  for (const y of [0.2, 0.7, GATE_H - 0.08]) box(L - 0.04, 0.11, 0.055, L / 2, y, 0.04, 1);
  for (const f of [0.28, 0.5, 0.72]) box(0.075, GATE_H * 0.86, 0.03, L * f, GATE_H * 0.45, -0.035, 0.8);
  const bx0 = 0.12, by0 = 0.24, bx1 = L - 0.12, by1 = GATE_H - 0.14;
  box(Math.hypot(bx1 - bx0, by1 - by0), 0.1, 0.05, (bx0 + bx1) / 2, (by0 + by1) / 2, 0.085, 1.08, Math.atan2(by1 - by0, bx1 - bx0));
  const g = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return g;
}
function gatePostGeometry(): THREE.BufferGeometry {
  const post = new THREE.BoxGeometry(0.17, 1.95, 0.17).translate(0, 1.95 / 2 - 0.35, 0);
  const cap = new THREE.BoxGeometry(0.23, 0.06, 0.23).translate(0, 1.6 + 0.03, 0);
  for (const [g, shade] of [[post, 0.85], [cap, 0.7]] as const) {
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(shade), 3));
  }
  const g = mergeGeometries([post, cap])!;
  post.dispose();
  cap.dispose();
  return g;
}
const GATEWAY = { scale: 0.85, len: 17.11 };

export function buildVillage(scene: THREE.Scene, track: Track, plan: VillagePlan, heightAt: (x: number, z: number) => number, sky: SkyStyle, shadows: boolean, disp: Disp, snowLights: SnowLight[] = [], festive = false, passBys: PassBy[] = []): Village {
  const fences: FenceSpan[] = [];
  const group = new THREE.Group();
  group.name = 'village';
  scene.add(group);
  const own: Disp = [];
  let dead = false;
  let smoke: THREE.Points | null = null;
  let treeTime: { value: number } | null = null;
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

    const gateLeaves: THREE.Matrix4[] = [];
    const gatePosts: THREE.Matrix4[] = [];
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
            gatePosts.push(new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y, p.z), Q, new THREE.Vector3(1, 1, 1)));
            // Leaf: hinge at its origin (near end), runs along +x; the far leaf is turned round.
            const turn = dir + (dir === 0 ? -1 : 1) * yardYaw * open;
            Q.setFromAxisAngle(Y, ang + turn);
            gateLeaves.push(new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y + 0.06, p.z), Q, new THREE.Vector3(1, 1, 1)));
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
          sampleTrack(track, wrap((a + b) / 2), S);
          const rh = Math.hypot(S.rx, S.rz) || 1;
          fences.push({ a: A.clone(), b: B.clone(), top: f === RAIL ? 1.28 : 1.15, toRoad: new THREE.Vector3((-S.rx / rh) * side, 0, (-S.rz / rh) * side) });
          a = b;
        }
      });
    }

    // Village street lamps (user, 2026-12-11: the road's steel lamps and gantries don't match the village; scenery.ts
    // leaves them out here): danatomashevych's lantern post just outside the fence, both sides in turn, clear of the
    // gates. Lit like the road lamps on Frostpeak: off by day, softer at dusk, full at night. Its wreath shows with
    // the Christmas decorations.
    const lampSpots: { pos: THREE.Vector3; road: THREE.Vector3 }[] = [];
    if (pack.manifest.meshes.vlamp) {
      const len = wrap(span.s1 - span.s0);
      for (let k = 0, side = 1; k * LAMP_STEP + 8 < len; k++, side = -side) {
        const s = span.s0 + 8 + k * LAMP_STEP;
        if (plan.gates.some((g) => g.side === side && Math.abs(wrap(g.s - s + L / 2) - L / 2) < 7)) continue;
        sampleTrack(track, wrap(s), S);
        const h = Math.hypot(S.rx, S.rz);
        const d = (S.width / 2 + FENCE_OUT + 0.55) * side;
        const pos = new THREE.Vector3(S.px + (S.rx / h) * d, 0, S.pz + (S.rz / h) * d);
        pos.y = heightAt(pos.x, pos.z) - 0.1;
        const dr = (S.width / 2 - 2.5) * side;
        passBys.push({ s: wrap(s), d, size: 0 });
        lampSpots.push({ pos, road: new THREE.Vector3(S.px + (S.rx / h) * dr, S.py + S.ry * dr / h, S.pz + (S.rz / h) * dr) });
        const m = new THREE.Matrix4().compose(pos, Q.setFromAxisAngle(Y, Math.atan2(S.tx, S.tz) + (side > 0 ? 0 : Math.PI)), new THREE.Vector3(1, 1, 1));
        put('vlamp', 'winter/v-lamp', m);
        if (festive) put('vlamp_wreath', 'winter/v-lamp-wreath', m);
      }
    }

    // Yard things (user, 2026-12-11: the houses felt empty): a swing, picnic tables, benches, wells and, with the
    // decorations, gift piles, beside the houses inside the tree-free strip. Each stands on flat drawn ground only.
    const yards = yardProps(track, plan, heightAt, festive, lampSpots.map((l) => l.pos));
    // For test shots: where each yard thing stands.
    group.userData.yards = yards.map((p) => [p.kind, p.pos.x, p.pos.y, p.pos.z, p.yaw, p.tilt?.toArray()]);
    let capMat: THREE.MeshStandardMaterial | null = null;
    const capMaterial = (): THREE.MeshStandardMaterial => {
      if (!capMat) {
        capMat = new THREE.MeshStandardMaterial({ color: 0xe8edf4, roughness: 0.82, metalness: 0, envMapIntensity: 0.5, side: THREE.DoubleSide });
        own.push(capMat);
      }
      return capMat;
    };
    // A lantern on a bench stands on the seat's snow: the seat top found by casting down at the bench model.
    for (const p of yards) {
      if (!p.seat) continue;
      const probeMesh = new THREE.Mesh(pack.geometry('bench'), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      const hits = new THREE.Raycaster(new THREE.Vector3(p.seat.lx, 0.7, p.seat.lz), new THREE.Vector3(0, -1, 0)).intersectObject(probeMesh);
      const top = hits.find((h) => h.point.y < 0.65)?.point.y ?? 0.45;
      p.pos.y = p.seat.bench.y + top + 0.025;
      (probeMesh.material as THREE.Material).dispose();
    }
    for (const p of yards) {
      Q.setFromAxisAngle(Y, p.yaw);
      if (p.tilt) Q.premultiply(new THREE.Quaternion().setFromUnitVectors(Y, p.tilt));
      const m = new THREE.Matrix4().compose(p.pos, Q, new THREE.Vector3(1, 1, 1));
      for (const piece of PROP_PIECES[p.kind]) put(piece, propTex(piece), m);
      if (p.kind in PROP_SNOW) for (const piece of PROP_SNOW[p.kind]!) put(piece + '#snow', '', m);
    }
    const xtrees = yards.filter((p) => p.kind === 'xtree');
    if (xtrees.length) treeTime = yardTrees(group, pack, xtrees, sky, shadows, own, snowLights);
    const lanterns = yards.filter((p) => p.kind === 'lantern');
    if (lanterns.length) {
      // Their panes: off by day, half at dusk, full at night (user), with a soft glow round them and a warm pool on the
      // snow; falling flakes catch the light.
      const lvl = !sky.lampsOn ? 0 : sky.sky ? 0.5 : 1;
      const tex = envTexture('winter/v-lantern-light.jpg');
      const pane = new THREE.MeshBasicMaterial({ map: tex, color: lvl > 0 ? new THREE.Color(1, 0.86, 0.66).multiplyScalar(0.8 + 2.4 * lvl) : new THREE.Color(0.22, 0.21, 0.2) });
      const im = new THREE.InstancedMesh(pack.geometry('lantern_light'), pane, lanterns.length);
      const M = new THREE.Matrix4();
      lanterns.forEach((p, i) => im.setMatrixAt(i, M.compose(p.pos, Q.setFromAxisAngle(Y, p.yaw), new THREE.Vector3(1, 1, 1))));
      im.computeBoundingSphere();
      group.add(im);
      own.push(pane);
      if (lvl > 0) {
        const halo = new THREE.MeshBasicMaterial({
          map: haloTexture(), color: new THREE.Color(1, 0.7, 0.38).multiplyScalar(0.22 * lvl),
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
        });
        const pool = new THREE.MeshBasicMaterial({
          map: haloTexture(), color: new THREE.Color(1, 0.66, 0.34).multiplyScalar(0.3 * lvl),
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
        });
        const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
        own.push(halo, pool, flat);
        for (const p of lanterns) {
          const c = p.pos.clone().setY(p.pos.y + 0.24);
          const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo.map, color: halo.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
          own.push(g.material);
          g.position.copy(c);
          g.scale.setScalar(1.1);
          group.add(g);
          const f = new THREE.Mesh(flat, pool);
          // On the ground round its foot; a lantern on a bench lights the snow under the bench instead.
          f.position.set(p.pos.x, p.seat ? heightAt(p.pos.x, p.pos.z) + 0.02 : Math.max(p.pos.y + 0.005, heightAt(p.pos.x, p.pos.z) + 0.02), p.pos.z);
          f.scale.setScalar(3.2);
          group.add(f);
          snowLights.push({ pos: c, color: new THREE.Color(1, 0.75, 0.45).multiplyScalar(0.6 * lvl), radius: 2.5 });
        }
      }
    }

    for (const [k, list] of lists) {
      const [mesh, tex] = k.split('|') as [string, string];
      if (mesh.endsWith('#snow')) {
        // A thin crust of snow on the up-facing parts (user: on the well roof, the table top and the bench).
        const geo = snowCap(pack.geometry(mesh.slice(0, -5)));
        const im = new THREE.InstancedMesh(geo, capMaterial(), list.length);
        list.forEach((m, i) => im.setMatrixAt(i, m));
        im.castShadow = shadows;
        im.receiveShadow = true;
        im.computeBoundingSphere();
        group.add(im);
        own.push(geo);
        continue;
      }
      const im = new THREE.InstancedMesh(pack.geometry(mesh), material(tex, tex.endsWith('split') || PROP_TEX.has(tex), 0.85), list.length);
      list.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = shadows;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      group.add(im);
      own.push(im.geometry);
    }

    if (lampSpots.length) {
      // Lantern glass: warm and lit at dusk (softer) and night, pale by day; road and snow pools, no glow sprite.
      const lvl = !sky.lampsOn ? 0 : sky.sky ? 0.45 : 1;
      const glass = new THREE.MeshBasicMaterial({ color: lvl > 0 ? new THREE.Color(1, 0.8, 0.45).multiplyScalar(1.2 + 2.2 * lvl) : new THREE.Color(0.55, 0.55, 0.52) });
      const im = new THREE.InstancedMesh(pack.geometry('vlamp_glass'), glass, lampSpots.length);
      lists.get('vlamp|winter/v-lamp')!.forEach((m, i) => im.setMatrixAt(i, m));
      im.computeBoundingSphere();
      group.add(im);
      own.push(glass);
      if (lvl > 0) {
        const pool = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
        const roadMat = new THREE.MeshBasicMaterial({
          map: haloTexture(), color: new THREE.Color(1, 0.74, 0.4).multiplyScalar(0.34 * lvl),
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3,
        });
        const snowMat = roadMat.clone();
        snowMat.color.multiplyScalar(0.7);
        own.push(pool, roadMat, snowMat);
        for (const l of lampSpots) {
          const r = new THREE.Mesh(pool, roadMat);
          r.position.copy(l.road).setY(l.road.y + 0.04);
          r.scale.setScalar(11);
          group.add(r);
          const sn = new THREE.Mesh(pool, snowMat);
          sn.position.set(l.pos.x, l.pos.y + 0.15, l.pos.z);
          sn.scale.setScalar(7);
          group.add(sn);
          snowLights.push({ pos: l.pos.clone().setY(l.pos.y + 3.7), color: new THREE.Color(1, 0.8, 0.45).multiplyScalar(lvl), radius: 7 });
        }
      }
    }

    if (gateLeaves.length) {
      // Weathered grey-brown boards with snow on the rails (vertex colours shade the parts).
      const wood = new THREE.MeshStandardMaterial({ color: 0x6e5d4b, vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.5 });
      snowOnTop(wood, 'gate-wood', 0.85);
      own.push(wood);
      for (const [geo, list] of [[gateLeafGeometry(), gateLeaves], [gatePostGeometry(), gatePosts]] as const) {
        const im = new THREE.InstancedMesh(geo, wood, list.length);
        list.forEach((m, i) => im.setMatrixAt(i, m));
        im.castShadow = shadows;
        im.receiveShadow = true;
        im.computeBoundingSphere();
        group.add(im);
        own.push(geo);
      }
    }

    // Houses. Their lights (the lamp inside, porch lamps) follow the time of day only, never the Christmas
    // decorations option (user, 2026-12-10): people light their homes all winter.
    const night = !sky.sky;
    const lampGain = night ? 9 : sky.lampsOn ? 3.5 : 0;
    const interiors = new Map<HouseKind, THREE.ShaderMaterial>();
    const smokeTops: THREE.Vector3[] = [];
    const porches: { pos: THREE.Vector3; floor: THREE.Vector3; n: THREE.Vector3; yaw: number }[] = [];
    const ray = new THREE.Raycaster();
    const probes = new Map<THREE.BufferGeometry, THREE.Mesh>();
    const probe = (g: THREE.BufferGeometry): THREE.Mesh => {
      let pm = probes.get(g);
      if (!pm) {
        pm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
        probes.set(g, pm);
      }
      return pm;
    };
    const poolGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({
      map: haloTexture(), color: new THREE.Color(1, 0.62, 0.3).multiplyScalar(night ? 0.22 : 0.09),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    });
    own.push(poolGeo, poolMat);
    for (const hs of plan.houses) {
      const def = HOUSES[hs.kind];
      const mat = material(def.tex, def.normal, def.snow ? 1 : 0);
      const geo = pack.geometry(hs.kind);
      own.push(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(hs.x, hs.y - def.sink, hs.z);
      m.rotation.y = hs.yaw;
      m.castShadow = shadows;
      m.receiveShadow = true;
      // For test shots: which way the road is.
      m.userData.toRoad = [-Math.sign(hs.side), hs.s];
      m.userData.kind = hs.kind;
      group.add(m);
      m.updateMatrixWorld();
      if (def.porch) {
        // Find the front wall under the lamp's spot (and the porch floor under it) by casting at the model.
        const [fx, fz] = def.front;
        const n = new THREE.Vector3(fx, 0, fz);
        const local = new THREE.Vector3(fz, 0, -fx).multiplyScalar(def.porch[0]).setY(def.porch[1]).addScaledVector(n, 20);
        ray.set(local, n.clone().negate());
        const hit = ray.intersectObject(probe(geo), false)[0];
        if (hit) {
          const lp = hit.point.clone().addScaledVector(n, 0.02);
          ray.set(lp.clone().addScaledVector(n, 0.5), DOWN);
          const fl = ray.intersectObject(probe(geo), false)[0];
          const floor = fl ? fl.point : lp.clone().setY(0);
          porches.push({
            pos: lp.applyMatrix4(m.matrixWorld),
            floor: floor.applyMatrix4(m.matrixWorld),
            n: n.transformDirection(m.matrixWorld),
            yaw: hs.yaw + Math.atan2(fx, fz),
          });
        }
      }
      if (def.chimney) smokeTops.push(new THREE.Vector3(...def.chimney).applyMatrix4(m.matrixWorld));
      if (lampGain > 0) {
        // The lamp inside, and a faint warm spill on the snow round the house.
        let im = interiors.get(hs.kind);
        if (!im) {
          im = interiorMaterial(mat.map!, def, lampGain);
          interiors.set(hs.kind, im);
          own.push(im);
        }
        m.add(new THREE.Mesh(geo, im));
        const pool = new THREE.Mesh(poolGeo, poolMat);
        pool.position.set(hs.x, m.position.y + 0.06, hs.z);
        pool.scale.setScalar(Math.max(def.width, def.depth) + 7);
        group.add(pool);
      }
    }
    // Porch lamps (user, 2026-12-10): a small lantern on the wall beside the front door, yellow, lit at dusk and
    // night: its glass, a wash on the wall round it, a pool on the porch floor and one on the snow before the steps.
    if (porches.length) {
      const metal = new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.55, metalness: 0.6 });
      const glass = new THREE.MeshBasicMaterial({ color: lampGain > 0 ? new THREE.Color(1, 0.78, 0.3).multiplyScalar(night ? 3.2 : 2) : new THREE.Color(0.42, 0.38, 0.28) });
      const parts = { cap: new THREE.BoxGeometry(0.22, 0.05, 0.22), cage: new THREE.BoxGeometry(0.2, 0.04, 0.2), arm: new THREE.BoxGeometry(0.04, 0.04, 0.2), glass: new THREE.BoxGeometry(0.15, 0.24, 0.15) };
      own.push(metal, glass, ...Object.values(parts));
      const caps = new THREE.InstancedMesh(parts.cap, metal, porches.length);
      const cages = new THREE.InstancedMesh(parts.cage, metal, porches.length);
      const arms = new THREE.InstancedMesh(parts.arm, metal, porches.length);
      const glows = new THREE.InstancedMesh(parts.glass, glass, porches.length);
      const M = new THREE.Matrix4();
      const Q = new THREE.Quaternion();
      const one = new THREE.Vector3(1, 1, 1);
      const washMat = lampGain > 0 ? new THREE.MeshBasicMaterial({
        map: haloTexture(), color: new THREE.Color(1, 0.72, 0.25).multiplyScalar(night ? 0.55 : 0.3),
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
      }) : null;
      const snowMat = washMat?.clone() ?? null;
      snowMat?.color.multiplyScalar(0.4);
      if (washMat && snowMat) own.push(washMat, snowMat);
      porches.forEach((pl, i) => {
        // Falling snow catches the lamp (render/snowfall.ts).
        if (lampGain > 0) snowLights.push({ pos: pl.pos.clone().addScaledVector(pl.n, 0.3), color: new THREE.Color(1, 0.8, 0.4).multiplyScalar(night ? 1.2 : 0.7), radius: 4.5 });
        Q.setFromAxisAngle(UP, pl.yaw);
        const at = (dy: number, out: number): THREE.Vector3 => pl.pos.clone().addScaledVector(pl.n, out).setY(pl.pos.y + dy);
        caps.setMatrixAt(i, M.compose(at(0.16, 0.13), Q, one));
        cages.setMatrixAt(i, M.compose(at(-0.14, 0.13), Q, one));
        arms.setMatrixAt(i, M.compose(at(0.1, 0.05), Q, one));
        glows.setMatrixAt(i, M.compose(at(0, 0.13), Q, one));
        if (!washMat) return;
        const wall = new THREE.Mesh(poolGeo, washMat);
        wall.position.copy(at(-0.1, 0.02));
        wall.quaternion.setFromUnitVectors(UP, pl.n);
        wall.scale.setScalar(2.6);
        group.add(wall);
        const floor = new THREE.Mesh(poolGeo, washMat);
        floor.position.copy(pl.floor).setY(pl.floor.y + 0.03);
        floor.scale.setScalar(3.6);
        group.add(floor);
        const snow = new THREE.Mesh(poolGeo, snowMat!);
        const sx = pl.pos.x + pl.n.x * 2, sz = pl.pos.z + pl.n.z * 2;
        snow.position.set(sx, heightAt(sx, sz) + 0.06, sz);
        snow.scale.setScalar(8);
        group.add(snow);
      });
      for (const im of [caps, cages, arms, glows]) {
        im.computeBoundingSphere();
        group.add(im);
      }
    }
    if (smokeTops.length) {
      smoke = chimneySmoke(smokeTops, sky);
      group.add(smoke);
      own.push(smoke.geometry, smoke.material as THREE.Material);
    }
    new THREE.Box3().setFromObject(group).getBoundingSphere(reach);
  };
  // The whole village is hidden when the camera is far from it (~0.75M triangles, ~200 draws on Low otherwise drawn
  // from anywhere on the lap that looks its way); past VILLAGE_VIEW the fog has nearly swallowed it anyway.
  const reach = new THREE.Sphere(new THREE.Vector3(), -1);
  const ready = envPackIfReady('village');
  if (ready) build(ready);
  else void loadEnvPack('village').then(build, () => undefined);
  const v: Village = {
    fences,
    update(time: number, cameraPos?: THREE.Vector3) {
      if (cameraPos && reach.radius > 0) group.visible = cameraPos.distanceTo(reach.center) < reach.radius + VILLAGE_VIEW;
      if (smoke) (smoke.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
      if (treeTime) treeTime.value = time;
    },
    dispose() {
      dead = true;
      scene.remove(group);
      for (const d of own) d.dispose();
    },
  };
  disp.push(v);
  return v;
}
