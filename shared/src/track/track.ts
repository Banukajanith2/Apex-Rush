import { clamp, loopDelta, wrapS } from '../math.js';
import { hashString, Rng } from '../rng.js';
import { CAR_HALF_WIDTH, GRAVITY } from '../constants.js';
import { PointFlag, runLayout, type AuthorFeature, type Layout, type RawPoint } from './builder.js';

export const TrackFlag = {
  OPEN_EDGE: 1,
  LOOP: 2,
  GAP: 4,
  RAMP: 8,
  /** Inside a tunnel (a building over the road): no lamps, gantries or side features. */
  TUNNEL: 16,
} as const;

export type ThemeId = 'skyline' | 'neon' | 'sunset' | 'downtown' | 'winter';
export type TimeOfDay = 'day' | 'dusk' | 'night';

export interface TrackDef {
  id: string;
  name: string;
  theme: ThemeId;
  defaultTime: TimeOfDay;
  layout: Layout;
  /** Buildings line the road (street scenery: kerbs, pavements, a tunnel). Barriers hold on every track. */
  solidWalls?: boolean;
}

export interface Jump {
  /** Arc length of the lip. */
  s: number;
  length: number;
  height: number;
  /** Side kicker: lateral span of the ramp (d0 < d1). Absent on full-width kickers. */
  d0?: number;
  d1?: number;
}
/** A pickup placed on (or above) the track: nitro bottle or mystery box. */
export interface Pickup {
  s: number;
  d: number;
  /** Height of its centre above the base surface. */
  y: number;
}
/** A row of concrete roadblocks closing the road between d0 and d1 (one side, wall to near the centre line). */
export interface Roadblock {
  s: number;
  d0: number;
  d1: number;
}
export interface Range {
  s0: number;
  s1: number;
}
export interface BoostPad {
  s: number;
  d: number;
  w: number;
}
export interface Coin {
  s: number;
  d: number;
  y: number;
}
export interface Hazard {
  s: number;
  d: number;
}

export interface BuildOptions {
  reversed?: boolean;
  /** 0..1, fraction of authored hazard spots that become barrels. */
  hazardDensity?: number;
  seed?: number;
}

/** Fields per lookup-table sample. */
const STRIDE = 15;
const F_PX = 0, F_PY = 1, F_PZ = 2, F_TX = 3, F_TY = 4, F_TZ = 5, F_UX = 6, F_UY = 7, F_UZ = 8;
const F_RX = 9, F_RY = 10, F_RZ = 11, F_W = 12, F_CR = 13, F_CU = 14;

export interface Track {
  id: string;
  name: string;
  theme: ThemeId;
  reversed: boolean;
  length: number;
  spacing: number;
  count: number;
  /** Interleaved frame data, STRIDE floats per sample. */
  data: Float64Array;
  flags: Uint8Array;
  jumps: Jump[];
  gaps: Range[];
  loops: Range[];
  /** Stretches that run through a building. */
  tunnels: Range[];
  /** See TrackDef.solidWalls. */
  solidWalls: boolean;
  boosts: BoostPad[];
  coins: Coin[];
  /** Nitro bottles off the racing line (inside of tight bends, kicker edges, side-kicker arcs). */
  bottles: Pickup[];
  /** Mystery boxes for the optional catch-up items (rows across the road). */
  boxes: Pickup[];
  /** Concrete roadblock rows (staggered lane closures on straights); only on tracks built with hazards. */
  roadblocks: Roadblock[];
  hazards: Hazard[];
  /** Snowmen at the road edges (winter tracks): visual only, cars drive through and burst them (render/snowmen.ts). */
  snowmen: Hazard[];
  checkpoints: number[];
  tutorial: { s: number; key: string }[];
}

export interface TrackSample {
  px: number; py: number; pz: number;
  tx: number; ty: number; tz: number;
  ux: number; uy: number; uz: number;
  rx: number; ry: number; rz: number;
  width: number;
  /** Signed lateral curvature: positive when the track bends right. */
  curvR: number;
  /** Curvature along the surface normal: positive in valleys and loops, negative on crests. */
  curvU: number;
  flags: number;
}

export function createSample(): TrackSample {
  return { px: 0, py: 0, pz: 0, tx: 1, ty: 0, tz: 0, ux: 0, uy: 1, uz: 0, rx: 0, ry: 0, rz: 1, width: 18, curvR: 0, curvU: 0, flags: 0 };
}

/** Interpolated frame at arc length s. Allocation-free. */
export function sampleTrack(track: Track, s: number, out: TrackSample): TrackSample {
  const f = wrapS(s, track.length) / track.spacing;
  let i0 = Math.floor(f);
  const t = f - i0;
  if (i0 >= track.count) i0 -= track.count;
  let i1 = i0 + 1;
  if (i1 >= track.count) i1 = 0;
  const d = track.data;
  const a = i0 * STRIDE;
  const b = i1 * STRIDE;
  const u = 1 - t;
  out.px = d[a + F_PX]! * u + d[b + F_PX]! * t;
  out.py = d[a + F_PY]! * u + d[b + F_PY]! * t;
  out.pz = d[a + F_PZ]! * u + d[b + F_PZ]! * t;
  out.tx = d[a + F_TX]! * u + d[b + F_TX]! * t;
  out.ty = d[a + F_TY]! * u + d[b + F_TY]! * t;
  out.tz = d[a + F_TZ]! * u + d[b + F_TZ]! * t;
  out.ux = d[a + F_UX]! * u + d[b + F_UX]! * t;
  out.uy = d[a + F_UY]! * u + d[b + F_UY]! * t;
  out.uz = d[a + F_UZ]! * u + d[b + F_UZ]! * t;
  out.rx = d[a + F_RX]! * u + d[b + F_RX]! * t;
  out.ry = d[a + F_RY]! * u + d[b + F_RY]! * t;
  out.rz = d[a + F_RZ]! * u + d[b + F_RZ]! * t;
  out.width = d[a + F_W]! * u + d[b + F_W]! * t;
  out.curvR = d[a + F_CR]! * u + d[b + F_CR]! * t;
  out.curvU = d[a + F_CU]! * u + d[b + F_CU]! * t;
  out.flags = track.flags[t < 0.5 ? i0 : i1]!;
  // Renormalise the frame (lerp shortens vectors slightly).
  let l = 1 / Math.sqrt(out.tx * out.tx + out.ty * out.ty + out.tz * out.tz);
  out.tx *= l; out.ty *= l; out.tz *= l;
  l = 1 / Math.sqrt(out.ux * out.ux + out.uy * out.uy + out.uz * out.uz);
  out.ux *= l; out.uy *= l; out.uz *= l;
  l = 1 / Math.sqrt(out.rx * out.rx + out.ry * out.ry + out.rz * out.rz);
  out.rx *= l; out.ry *= l; out.rz *= l;
  return out;
}

/** A car this far past a side kicker's edge still rides it (most of the car is on it). */
export const SIDE_RAMP_RIDE = 0.5;
/** A car down on the road keeps its centre this far outside a side kicker: the flank is a wall. */
export const SIDE_RAMP_FLANK = 1.0;

/** Height of the drivable surface above the base spline at (s, d) (kicker ramps; side kickers only over their span). */
export function surfaceHeight(track: Track, s: number, d = 0): number {
  const jumps = track.jumps;
  for (let i = 0; i < jumps.length; i++) {
    const j = jumps[i]!;
    const into = loopDelta(j.s - j.length, s, track.length);
    if (into >= 0 && into < j.length) {
      if (j.d0 !== undefined && (d < j.d0 - SIDE_RAMP_RIDE || d > j.d1! + SIDE_RAMP_RIDE)) continue;
      const u = into / j.length;
      return j.height * u * u;
    }
  }
  return 0;
}

/**
 * Side kickers stand up out of the road: a car beside one and below its deck (by more than half a metre) must
 * stay outside its flank. Returns the lateral position the car's centre is pushed back to, or NaN when clear.
 */
export function rampFlank(track: Track, s: number, d: number, y: number): number {
  const jumps = track.jumps;
  for (let i = 0; i < jumps.length; i++) {
    const j = jumps[i]!;
    if (j.d0 === undefined) continue;
    const into = loopDelta(j.s - j.length, s, track.length);
    if (into < 0 || into >= j.length) continue;
    const u = into / j.length;
    if (j.height * u * u < y + 0.5) continue;
    const a = j.d0 - SIDE_RAMP_FLANK;
    const b = j.d1! + SIDE_RAMP_FLANK;
    if (d > a && d < b) return d - a < b - d ? a : b;
  }
  return NaN;
}

export function hasSurface(track: Track, s: number): boolean {
  const gaps = track.gaps;
  for (let i = 0; i < gaps.length; i++) {
    const g = gaps[i]!;
    const into = loopDelta(g.s0, s, track.length);
    if (into >= 0 && into <= g.s1 - g.s0) return false;
  }
  return true;
}

export function inRange(track: Track, ranges: Range[], s: number, margin = 0): boolean {
  for (let i = 0; i < ranges.length; i++) {
    const r = ranges[i]!;
    const into = loopDelta(r.s0 - margin, s, track.length);
    if (into >= 0 && into <= r.s1 - r.s0 + margin * 2) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Building
// ---------------------------------------------------------------------------

function catmull(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

interface LayoutResult {
  points: RawPoint[];
  features: AuthorFeature[];
  total: number;
}
const layoutCache = new Map<string, LayoutResult>();

function getLayout(def: TrackDef): LayoutResult {
  const hit = layoutCache.get(def.id);
  if (hit) return hit;
  const b = runLayout(def.layout);
  const res = { points: b.points, features: b.features, total: b.dist };
  layoutCache.set(def.id, res);
  return res;
}

export function buildTrack(def: TrackDef, opts: BuildOptions = {}): Track {
  const reversed = !!opts.reversed;
  const src = getLayout(def);
  const totalDist = src.total;
  const fd = (d: number): number => (reversed ? totalDist - d : d);

  // Control points in driving order, starting at the same start line.
  let pts: RawPoint[];
  if (!reversed) {
    pts = src.points;
  } else {
    pts = [src.points[0]!];
    for (let i = src.points.length - 1; i >= 1; i--) pts.push(src.points[i]!);
    pts = pts.map((p) => ({ ...p, bank: -p.bank, dist: p.dist === 0 ? 0 : totalDist - p.dist }));
  }
  const n = pts.length;
  const P = (i: number): RawPoint => pts[((i % n) + n) % n]!;

  // 1) Dense Catmull-Rom sampling with cumulative arc length.
  const SUB = 8;
  const denseN = n * SUB;
  const dx = new Float64Array(denseN + 1);
  const dy = new Float64Array(denseN + 1);
  const dz = new Float64Array(denseN + 1);
  const du = new Float64Array(denseN + 1);
  const darc = new Float64Array(denseN + 1);
  const ctrlArc = new Float64Array(n + 1);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let j = 0; j < SUB; j++) {
      const t = j / SUB;
      dx[k] = catmull(p0.x, p1.x, p2.x, p3.x, t);
      dy[k] = catmull(p0.y, p1.y, p2.y, p3.y, t);
      dz[k] = catmull(p0.z, p1.z, p2.z, p3.z, t);
      du[k] = i + t;
      k++;
    }
  }
  dx[denseN] = dx[0]!;
  dy[denseN] = dy[0]!;
  dz[denseN] = dz[0]!;
  du[denseN] = n;
  darc[0] = 0;
  for (let i = 1; i <= denseN; i++) {
    darc[i] = darc[i - 1]! + Math.hypot(dx[i]! - dx[i - 1]!, dy[i]! - dy[i - 1]!, dz[i]! - dz[i - 1]!);
    if (i % SUB === 0) ctrlArc[i / SUB] = darc[i]!;
  }
  const length = darc[denseN]!;

  // 2) Resample at ~1 m spacing.
  const count = Math.round(length);
  const spacing = length / count;
  const data = new Float64Array(count * STRIDE);
  const flags = new Uint8Array(count);
  const bankArr = new Float64Array(count);
  let cursor = 0;
  for (let i = 0; i < count; i++) {
    const s = i * spacing;
    while (cursor < denseN - 1 && darc[cursor + 1]! < s) cursor++;
    const seg = darc[cursor + 1]! - darc[cursor]!;
    const t = seg > 0 ? (s - darc[cursor]!) / seg : 0;
    const o = i * STRIDE;
    data[o + F_PX] = dx[cursor]! + (dx[cursor + 1]! - dx[cursor]!) * t;
    data[o + F_PY] = dy[cursor]! + (dy[cursor + 1]! - dy[cursor]!) * t;
    data[o + F_PZ] = dz[cursor]! + (dz[cursor + 1]! - dz[cursor]!) * t;
    const u = du[cursor]! + (du[cursor + 1]! - du[cursor]!) * t;
    const ci = Math.floor(u);
    const ct = u - ci;
    const c0 = P(ci), c1 = P(ci + 1);
    data[o + F_W] = c0.width + (c1.width - c0.width) * ct;
    bankArr[i] = c0.bank + (c1.bank - c0.bank) * ct;
    const near = ct < 0.5 ? c0 : c1;
    flags[i] = near.flags & PointFlag.OPEN_EDGE ? TrackFlag.OPEN_EDGE : 0;
  }

  // Builder distance -> arc length, piecewise linear over control points.
  const distToS = (dist: number): number => {
    const dd = ((dist % totalDist) + totalDist) % totalDist;
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (P(mid).dist <= dd) lo = mid;
      else hi = mid;
    }
    const d0 = P(lo).dist;
    const d1 = hi >= n ? totalDist : P(hi).dist;
    const t = d1 > d0 ? (dd - d0) / (d1 - d0) : 0;
    return ctrlArc[lo]! + (ctrlArc[hi]! - ctrlArc[lo]!) * t;
  };

  // 3) Features (mapped, mirrored when reversed, derived ones added).
  const jumps: Jump[] = [];
  const gaps: Range[] = [];
  const loops: Range[] = [];
  const tunnels: Range[] = [];
  const boosts: BoostPad[] = [];
  const coins: Coin[] = [];
  const hazardSpots: Hazard[] = [];
  const chicanes: number[] = [];
  const tutorial: { s: number; key: string }[] = [];
  const side = reversed ? -1 : 1;
  const range = (d0: number, d1: number): Range => {
    let a = distToS(fd(d0));
    let b = distToS(fd(d1));
    if (reversed) [a, b] = [b, a];
    if (b < a) b += length;
    return { s0: a, s1: b };
  };
  for (const f of src.features) {
    switch (f.type) {
      case 'jump':
        jumps.push({ s: distToS(fd(f.dist)), length: f.length, height: f.height });
        break;
      case 'gap':
        gaps.push(range(f.d0, f.d1));
        break;
      case 'loop':
        loops.push(range(f.d0, f.d1));
        break;
      case 'tunnel':
        tunnels.push(range(f.d0, f.d1));
        break;
      case 'boost':
        boosts.push({ s: distToS(fd(f.dist)), d: f.d * side, w: f.w });
        break;
      case 'coins': {
        const r = range(f.d0, f.d1);
        const cnt = Math.max(2, Math.round((r.s1 - r.s0) / f.spacing) + 1);
        for (let i = 0; i < cnt; i++) {
          const t = i / (cnt - 1);
          const lat = reversed ? f.lat1 + (f.lat0 - f.lat1) * t : f.lat0 + (f.lat1 - f.lat0) * t;
          coins.push({ s: wrapS(r.s0 + (r.s1 - r.s0) * t, length), d: lat * side, y: 0.9 });
        }
        break;
      }
      case 'hazard':
        hazardSpots.push({ s: distToS(fd(f.dist)), d: f.d * side });
        break;
      case 'chicane':
        // The first row in driving order: reversed, that is the author's second row.
        chicanes.push(distToS(fd(reversed ? f.dist + ROADBLOCK.stagger : f.dist)));
        break;
      case 'tutorial':
        if (!reversed) tutorial.push({ s: distToS(fd(f.dist)), key: f.key });
        break;
    }
  }
  // Kicker in front of every gap, boost pad in front of every loop.
  for (const g of gaps) jumps.push({ s: g.s0, length: 26, height: 3.6 });
  for (const l of loops) boosts.push({ s: wrapS(l.s0 - 55, length), d: 0, w: 16 });
  // Coin arcs over every jump, following a nominal trajectory.
  for (const j of jumps) {
    const v = 38;
    const vy = (v * 2 * j.height) / j.length;
    const T = (vy + Math.sqrt(vy * vy + 2 * GRAVITY * j.height)) / GRAVITY;
    for (let i = 1; i <= 5; i++) {
      const t = (i / 6) * T;
      coins.push({ s: wrapS(j.s + v * t, length), d: 0, y: j.height + vy * t - 0.5 * GRAVITY * t * t + 0.9 });
    }
  }
  jumps.sort((a, b) => a.s - b.s);
  boosts.sort((a, b) => a.s - b.s);
  coins.sort((a, b) => a.s - b.s);

  // Flags from features.
  for (let i = 0; i < count; i++) {
    const s = i * spacing;
    let fl = flags[i]!;
    for (const g of gaps) if (loopDelta(g.s0, s, length) >= 0 && loopDelta(g.s0, s, length) <= g.s1 - g.s0) fl |= TrackFlag.GAP;
    for (const l of loops) {
      const into = loopDelta(l.s0, s, length);
      if (into >= -4 && into <= l.s1 - l.s0 + 4) fl |= TrackFlag.LOOP;
    }
    for (const j of jumps) {
      const into = loopDelta(j.s - j.length, s, length);
      if (into >= 0 && into <= j.length) fl |= TrackFlag.RAMP;
    }
    for (const t of tunnels) {
      const into = loopDelta(t.s0, s, length);
      if (into >= -2 && into <= t.s1 - t.s0 + 2) fl |= TrackFlag.TUNNEL;
    }
    flags[i] = fl;
  }

  // Hazards: deterministic subset, kept away from the start grid and features.
  const rng = new Rng((opts.seed ?? 1) ^ 0x5bd1e995);
  const density = clamp(opts.hazardDensity ?? 0, 0, 1);
  const hazards: Hazard[] = [];
  for (const h of hazardSpots) {
    if (!rng.chance(density)) continue;
    if (h.s < 80 || h.s > length - 30) continue;
    hazards.push(h);
  }
  hazards.sort((a, b) => a.s - b.s);

  // 4) Frames: tangents, parallel-transported up vectors with gentle re-levelling.
  computeFrames(data, flags, bankArr, count, spacing);

  // 5) Checkpoints: 8 per lap, nudged out of jumps, gaps and loops.
  const checkpoints: number[] = [];
  const track: Track = {
    id: def.id,
    name: def.name,
    theme: def.theme,
    reversed,
    length,
    spacing,
    count,
    data,
    flags,
    jumps,
    gaps,
    loops,
    tunnels,
    solidWalls: !!def.solidWalls,
    boosts,
    coins,
    bottles: [],
    boxes: [],
    roadblocks: [],
    hazards,
    snowmen: [],
    checkpoints,
    tutorial,
  };
  fitBoostsToLanes(track);
  // 6) Side routes and pickups, placed on the finished frames in driving order (reversed layouts get their own).
  placeSideRoutes(track, hazardSpots, density > 0, chicanes);
  settlePickups(track);
  clearPickupLines(track);
  clearGrid(track);
  if (def.theme === 'winter') placeSnowmen(track);
  for (let i = 0; i < count; i++) {
    for (const j of jumps) {
      if (j.d0 === undefined) continue;
      const into = loopDelta(j.s - j.length, i * spacing, length);
      if (into >= 0 && into <= j.length) flags[i]! |= TrackFlag.RAMP;
    }
  }
  for (let c = 1; c < 8; c++) {
    let s = (c * length) / 8;
    for (let guard = 0; guard < 40; guard++) {
      const fl = flags[Math.floor(s / spacing) % count]!;
      if (fl & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.RAMP | TrackFlag.OPEN_EDGE) || !hasSurface(track, s)) s += 10;
      else break;
    }
    checkpoints.push(s);
  }
  return track;
}

/**
 * Ground-level pickups sit on what is under them: coins and boxes on a kicker ramp ride its surface (authored at road
 * height they sank into it), and pickups beside a side kicker move out so a car taking them clears its flank.
 */
function settlePickups(track: Track): void {
  const L = track.length;
  const S = createSample();
  for (const list of [track.coins, track.boxes]) for (const p of list) if (p.y < 2) p.y += surfaceHeight(track, p.s, p.d);
  const clearance = CAR_HALF_WIDTH + 0.3;
  for (const p of [...track.coins, ...track.boxes, ...track.bottles]) {
    if (p.y - surfaceHeight(track, p.s, p.d) > 2) continue; // in the air (kicker arcs)
    for (const j of track.jumps) {
      if (j.d0 === undefined || j.d1 === undefined) continue;
      const into = loopDelta(j.s - j.length, p.s, L);
      if (into < -2 || into > j.length + 2) continue;
      if (p.d >= j.d0 - SIDE_RAMP_RIDE && p.d <= j.d1 + SIDE_RAMP_RIDE) continue; // on the deck
      const d = p.d < j.d0 ? Math.min(p.d, j.d0 - clearance) : Math.max(p.d, j.d1 + clearance);
      const edge = sampleTrack(track, p.s, S).width / 2 - CAR_HALF_WIDTH - 0.15;
      p.d = clamp(d, -edge, edge);
    }
  }
}

/**
 * The start grid (race.ts: cars from GRID_FRONT = 20 m before the line, GRID_SPACING = 9 m apart, 3 a race) stays
 * clear: a coin line on it put a coin inside a car on the grid (user). Nothing small stands in the last GRID_CLEAR
 * metres before the line, in either direction.
 */
export const GRID_CLEAR = 60;
function clearGrid(track: Track): void {
  const L = track.length;
  const onGrid = (p: { s: number }): boolean => {
    const d = loopDelta(0, p.s, L);
    return d > -GRID_CLEAR - 1 && d < 2;
  };
  track.coins = track.coins.filter((p) => !onGrid(p));
  track.bottles = track.bottles.filter((p) => !onGrid(p));
  track.boxes = track.boxes.filter((p) => !onGrid(p));
  track.hazards = track.hazards.filter((p) => !onGrid(p));
}

/** Frostpeak's village (render/village.ts): the stretch before the gallery, ending 6 m from its mouth. */
export const VILLAGE_LEN = 330;
/** The village's lap range, or null (Frostpeak only). Reversed, it is the same stretch of road, entered from the gallery. */
export function villageRange(track: Track): Range | null {
  if (track.id !== 'frostpeak' || !track.tunnels.length) return null;
  const t = track.tunnels[0]!;
  return track.reversed ? { s0: t.s1 + 6, s1: t.s1 + 6 + VILLAGE_LEN } : { s0: t.s0 - 6 - VILLAGE_LEN, s1: t.s0 - 6 };
}

/** Snowmen stand this far in from the road edge (their middle), on the edge snow by the barrier. */
export const SNOWMAN_IN = 1.3;

/**
 * Snowmen (Frostpeak step 8, user: "Christmas snowmen to hit"): at random places along the left or right road edge,
 * by the barrier, never mid-lane. Visual only (no physics). Own seed per track and direction, so every client and race
 * has the same ones. They keep clear of the start, tunnels, gaps, loops, open edges, ramps (and their landings),
 * boost pads, roadblock rows, barrels and pickups near their edge (itemClashes checks them as 'snowman').
 */
function placeSnowmen(track: Track): void {
  const L = track.length;
  const rng = new Rng(hashString(track.id + (track.reversed ? ':r' : ':f') + ':snowmen'));
  const S = createSample();
  const near = (a: number, b: number, before: number, after: number): boolean => {
    const d = loopDelta(a, b, L);
    return d > -before && d < after;
  };
  const village = villageRange(track);
  const out: Hazard[] = [];
  for (let s = 160 + rng.range(0, 60); s < L - GRID_CLEAR - 40; s += rng.range(70, 170)) {
    const side = rng.chance(0.5) ? 1 : -1;
    sampleTrack(track, s, S);
    const d = side * (S.width / 2 - SNOWMAN_IN);
    const flagsNear = [-8, 0, 8].some((o) => sampleTrack(track, wrapS(s + o, L), S).flags & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.OPEN_EDGE | TrackFlag.RAMP | TrackFlag.TUNNEL));
    if (flagsNear || !hasSurface(track, s)) continue;
    if (track.tunnels.some((t) => near(t.s0, s, 0, t.s1 - t.s0 + 20) || near(s, t.s0, 0, 20))) continue;
    // The village's snowmen stand in the front yards behind the fences instead (user), out of reach.
    if (village && near(village.s0, s, 10, village.s1 - village.s0 + 10)) continue;
    if (track.jumps.some((j) => near(j.s - j.length, s, 12, j.length + 45))) continue;
    if (track.boosts.some((p) => near(p.s, s, 10, 16))) continue;
    if (track.roadblocks.some((r) => near(r.s, s, 14, 14))) continue;
    if (track.hazards.some((h) => near(h.s, s, 12, 12))) continue;
    const pickNear = (p: { s: number; d: number; y: number }): boolean => near(p.s, s, 6, 6) && Math.abs(p.d - d) < 2.5;
    if ([...track.coins, ...track.bottles, ...track.boxes].some(pickNear)) continue;
    out.push({ s, d });
  }
  track.snowmen = out;
}

/** Pickups from this far before a barrel to this far after it count as its line (following them leads into it). */
const PICKUPS_BEFORE = 40;
const PICKUPS_AFTER = 10;
/** Sideways clearance between a barrel and a pickup line, and from a roadblock row or side kicker. */
const PICKUP_LINE_GAP = 3.2;

/**
 * Small hazards (barrels, cones) never stand in a line of coins or nitro bottles: mixed in with them they are too
 * hard to spot. A barrel in a line slides sideways to the nearest clear lane (still on the road, clear of roadblock
 * rows and side kickers); with no clear lane it is left out.
 */
function clearPickupLines(track: Track): void {
  const L = track.length;
  const pickups = [...track.coins, ...track.bottles].filter((p) => p.y < 3);
  const S = createSample();
  const near = (h: Hazard, before: number, after: number) => (s: number): boolean => {
    const ds = loopDelta(h.s, s, L);
    return ds > -before && ds < after;
  };
  const kept: Hazard[] = [];
  for (const h of track.hazards) {
    const inWindow = near(h, PICKUPS_BEFORE, PICKUPS_AFTER);
    const lines = pickups.filter((p) => inWindow(p.s)).map((p) => p.d);
    const blocked: [number, number][] = [];
    const close = near(h, 20, 20);
    for (const r of track.roadblocks) if (close(r.s)) blocked.push([r.d0, r.d1]);
    for (const j of track.jumps) if (j.d0 !== undefined && j.d1 !== undefined && loopDelta(j.s - j.length - 15, h.s, L) >= 0 && loopDelta(h.s, j.s + 10, L) >= 0) blocked.push([j.d0, j.d1]);
    const clear = (d: number): boolean =>
      lines.every((x) => Math.abs(x - d) >= PICKUP_LINE_GAP) && blocked.every(([a, b]) => d < a - PICKUP_LINE_GAP / 2 || d > b + PICKUP_LINE_GAP / 2);
    if (clear(h.d)) {
      kept.push(h);
      continue;
    }
    sampleTrack(track, h.s, S);
    const edge = S.width / 2 - CAR_HALF_WIDTH - 0.6;
    let best = NaN;
    for (let k = 1; k <= 40; k++) {
      for (const sign of [1, -1]) {
        const d = h.d + sign * k * 0.25;
        if (Math.abs(d) <= edge && clear(d) && Number.isNaN(best)) best = d;
      }
      if (!Number.isNaN(best)) break;
    }
    if (!Number.isNaN(best)) kept.push({ s: h.s, d: best });
  }
  track.hazards = kept;
}

/**
 * Concrete roadblocks (jersey barriers): each block `block` m long across the road, `depth` m deep, `height` m tall.
 * A row closes one side from the wall to `gap`/2 from the centre line, so a car can weave through a chicane or
 * thread the `gap` down the middle.
 */
export const ROADBLOCK = { block: 3.0, depth: 0.8, height: 1.0, gap: 3.2, stagger: 40 } as const;

/** Side kicker: a short, narrow ramp against the wall on a straight. */
export const SIDE_KICKER = { length: 16, height: 1.8 } as const;
/** Width of the kerb (rumble strip) on each road edge; the painted lanes lie between them. Street tracks have none. */
export const ROAD_KERB = 0.7;
/** Distance of the outer dashed lane line from the centre: three equal lanes between the kerbs. */
export function laneLineD(width: number, street: boolean): number {
  return (width - 2 * (street ? 0 : ROAD_KERB)) / 6;
}
/**
 * Boost pads fill whole lanes (user, 2026-12-10): a pad sits in the lane nearest its authored offset and runs from one
 * lane line to the other (the outer lanes from the edge line to the dashed line); a pad authored wider than two lanes
 * covers the whole road between the edge lines. Authored offsets and widths were rough (e.g. Downtown's pad hung off
 * the road on the right, Neon's crossed a lane line).
 */
function fitBoostsToLanes(track: Track): void {
  const S = createSample();
  for (const b of track.boosts) {
    sampleTrack(track, b.s, S);
    const lane = laneLineD(S.width, !!track.solidWalls);
    if (b.w > 4 * lane) {
      b.d = 0;
      b.w = 6 * lane;
    } else {
      b.d = Math.max(-1, Math.min(1, Math.round(b.d / (2 * lane)))) * 2 * lane;
      b.w = 2 * lane;
    }
  }
}
/** Nominal take-off speed used to lay pickups along kicker arcs. */
const ARC_SPEED = 38;

function arcPoint(height: number, length: number, t: number): { ds: number; y: number } {
  const vy = (ARC_SPEED * 2 * height) / length;
  return { ds: ARC_SPEED * t, y: height + vy * t - 0.5 * GRAVITY * t * t };
}
function arcTime(height: number, length: number): number {
  const vy = (ARC_SPEED * 2 * height) / length;
  return (vy + Math.sqrt(vy * vy + 2 * GRAVITY * height)) / GRAVITY;
}

/**
 * Risk-for-reward routes, generated from the track's shape so every track and direction gets them:
 * - side kickers against the wall on the two best straights, with nitro bottles along their arcs;
 * - bottles on the inside edge at the apex of the three tightest bends (a wall or a fall away);
 * - bottles on both edges of every gap kicker, right before the lip;
 * - rows of mystery boxes at three points per lap (used only when catch-up items are on);
 * - with hazards on: two roadblock chicanes per lap (one side closed, then the other ROADBLOCK.stagger metres on).
 */
function placeSideRoutes(track: Track, hazards: Hazard[], roadblocks: boolean, chicanes: number[] = []): void {
  const L = track.length;
  const S = createSample();
  const bottles = track.bottles;
  const used: Range[] = []; // stretches taken by side kickers and box rows
  const blocked = (s0: number, s1: number, maxCurv: number, runUp = 0): boolean => {
    if (s0 < 140 || s1 > L - 140) return true; // away from the grid and the line
    for (let s = s0; s <= s1; s += 2) {
      sampleTrack(track, s, S);
      if (S.flags & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.RAMP | TrackFlag.TUNNEL) || Math.abs(S.curvR) > maxCurv || !hasSurface(track, s)) return true;
    }
    // Keep clear of the landing zones after gaps and full-width kickers.
    for (const g of track.gaps) if (loopDelta(g.s1 + 80, s0, L) < 0 && loopDelta(g.s0 - 40, s1, L) > 0) return true;
    for (const j of track.jumps) if (j.d0 === undefined && loopDelta(j.s + 70, s0, L) < 0 && loopDelta(j.s - j.length - 20, s1, L) > 0) return true;
    for (const h of hazards) if (h.s > s0 - 15 - runUp && h.s < s1 + 15) return true;
    for (const b of track.boosts) if (b.s > s0 - 20 && b.s < s1 + 20) return true;
    for (const u of used) if (u.s1 > s0 - 40 && u.s0 < s1 + 40) return true;
    return false;
  };

  // Side kickers: one per half lap on the first straight long enough for the flight, alternating sides.
  const K = SIDE_KICKER;
  const flight = ARC_SPEED * arcTime(K.height, K.length);
  let side = 1;
  for (let half = 0; half < 2; half++) {
    for (let s = Math.max(160, (half * L) / 2); s < ((half + 1) * L) / 2; s += 5) {
      if (blocked(s, s + K.length + flight + 30, 0.0035, 120)) continue; // no barrels while lining up
      const lip = s + K.length;
      sampleTrack(track, lip, S);
      const w = S.width / 2;
      // The ramp fills the outer lane: from the dashed lane line over the kerb to the barrier.
      const lane = laneLineD(S.width, track.solidWalls);
      const j: Jump = { s: lip, length: K.length, height: K.height, d0: side > 0 ? lane : -w, d1: side > 0 ? w : -lane };
      track.jumps.push(j);
      used.push({ s0: s, s1: s + K.length + flight + 30 });
      const dc = (j.d0! + j.d1!) / 2;
      const T = arcTime(K.height, K.length);
      for (let i = 1; i <= 4; i++) {
        const p = arcPoint(K.height, K.length, (i / 5) * T);
        bottles.push({ s: lip + p.ds, d: dc, y: p.y + 0.9 });
      }
      side = -side;
      break;
    }
  }
  track.jumps.sort((a, b) => a.s - b.s);

  // Roadblock chicanes: from 38% and 72% of the lap, the next straight with room to weave through.
  if (roadblocks) {
    let first = 1;
    // Authored chicanes first (they may sit in a tunnel or a bend the generator would skip).
    for (const s of chicanes) {
      for (const [k, side] of [[0, first], [1, -first]] as const) {
        const at = wrapS(s + k * ROADBLOCK.stagger, L);
        const w = sampleTrack(track, at, S).width / 2;
        track.roadblocks.push(side > 0 ? { s: at, d0: ROADBLOCK.gap / 2, d1: w } : { s: at, d0: -w, d1: -ROADBLOCK.gap / 2 });
      }
      used.push({ s0: s - 60, s1: s + ROADBLOCK.stagger + 40 });
      first = -first;
    }
    for (const f of [0.3, 0.68]) {
      for (let s = f * L; s < f * L + 900; s += 5) {
        if (blocked(s - 60, s + ROADBLOCK.stagger + 40, 0.005, 40)) continue;
        for (const [k, side] of [[0, first], [1, -first]] as const) {
          const at = s + k * ROADBLOCK.stagger;
          const w = sampleTrack(track, at, S).width / 2;
          track.roadblocks.push(side > 0 ? { s: at, d0: ROADBLOCK.gap / 2, d1: w } : { s: at, d0: -w, d1: -ROADBLOCK.gap / 2 });
        }
        used.push({ s0: s - 60, s1: s + ROADBLOCK.stagger + 40 });
        first = -first;
        break;
      }
    }
  }

  // Apexes of the tightest bends: local curvature peaks, at least 200 m apart.
  const peaks: { s: number; k: number }[] = [];
  const STEP = 2;
  const curv = new Float64Array(Math.floor(L / STEP));
  for (let i = 0; i < curv.length; i++) curv[i] = sampleTrack(track, i * STEP, S).curvR;
  for (let i = 0; i < curv.length; i++) {
    const k = Math.abs(curv[i]!);
    if (k < 0.006) continue;
    let peak = true;
    for (let o = -15; o <= 15 && peak; o++) {
      const n = Math.abs(curv[(i + o + curv.length) % curv.length]!);
      if (n > k || (n === k && o < 0)) peak = false;
    }
    if (peak) peaks.push({ s: i * STEP, k });
  }
  peaks.sort((a, b) => b.k - a.k);
  const apexes: number[] = [];
  for (const p of peaks) {
    if (apexes.length >= 3) break;
    if (apexes.some((a) => Math.abs(loopDelta(a, p.s, L)) < 200)) continue;
    if (blocked(p.s - 12, p.s + 12, Infinity)) continue;
    apexes.push(p.s);
    const inside = Math.sign(sampleTrack(track, p.s, S).curvR);
    for (const o of [-8, 0, 8]) {
      sampleTrack(track, p.s + o, S);
      bottles.push({ s: wrapS(p.s + o, L), d: inside * (S.width / 2 - CAR_HALF_WIDTH - 0.15), y: 0.9 });
    }
  }

  // Edges of every gap kicker, just before the lip: line it up on the edge and the rail is right there.
  for (const g of track.gaps) {
    for (const o of [9, 3]) {
      const s = wrapS(g.s0 - o, L);
      sampleTrack(track, s, S);
      const d = S.width / 2 - CAR_HALF_WIDTH - 0.15;
      const y = surfaceHeight(track, s) + 0.9;
      bottles.push({ s, d, y }, { s, d: -d, y });
    }
  }
  bottles.sort((a, b) => a.s - b.s);

  // Mystery box rows: from 28%, 55% and 80% of the lap, the next clear and fairly straight 40 m.
  for (const f of [0.28, 0.55, 0.8]) {
    for (let s = f * L; s < f * L + 700; s += 5) {
      if (blocked(s, s + 40, 0.009)) continue;
      if (bottles.some((b) => Math.abs(loopDelta(b.s, s + 20, L)) < 25)) continue;
      sampleTrack(track, s + 20, S);
      for (const k of [-1.5, -0.5, 0.5, 1.5]) track.boxes.push({ s: s + 20, d: (k * S.width) / 4, y: 1 });
      used.push({ s0: s, s1: s + 40 });
      break;
    }
  }
}

function computeFrames(data: Float64Array, flags: Uint8Array, bank: Float64Array, count: number, spacing: number): void {
  const at = (i: number): number => (((i % count) + count) % count) * STRIDE;
  // Tangents by central difference.
  for (let i = 0; i < count; i++) {
    const a = at(i - 1);
    const b = at(i + 1);
    const o = at(i);
    let tx = data[b + F_PX]! - data[a + F_PX]!;
    let ty = data[b + F_PY]! - data[a + F_PY]!;
    let tz = data[b + F_PZ]! - data[a + F_PZ]!;
    const l = Math.hypot(tx, ty, tz) || 1;
    tx /= l; ty /= l; tz /= l;
    data[o + F_TX] = tx;
    data[o + F_TY] = ty;
    data[o + F_TZ] = tz;
  }
  // Start on a level frame (start lines are always on level ground).
  let ux: number, uy: number, uz: number;
  {
    const tx = data[F_TX]!, ty = data[F_TY]!, tz = data[F_TZ]!;
    const d = ty;
    ux = -tx * d; uy = 1 - ty * d; uz = -tz * d;
    const l = Math.hypot(ux, uy, uz) || 1;
    ux /= l; uy /= l; uz /= l;
  }
  let ptx = data[F_TX]!, pty = data[F_TY]!, ptz = data[F_TZ]!;
  let wasLoop = false;
  let lrx = 0, lry = 0, lrz = 1;
  for (let i = 0; i < count; i++) {
    const o = i * STRIDE;
    const tx = data[o + F_TX]!, ty = data[o + F_TY]!, tz = data[o + F_TZ]!;
    // Parallel transport: rotate up by the rotation taking prev tangent to this one.
    let ax = pty * tz - ptz * ty;
    let ay = ptz * tx - ptx * tz;
    let az = ptx * ty - pty * tx;
    const sinA = Math.hypot(ax, ay, az);
    if (sinA > 1e-10) {
      ax /= sinA; ay /= sinA; az /= sinA;
      const ang = Math.atan2(sinA, ptx * tx + pty * ty + ptz * tz);
      const c = Math.cos(ang), s = Math.sin(ang);
      const dd = (ax * ux + ay * uy + az * uz) * (1 - c);
      const cx = ay * uz - az * uy, cy = az * ux - ax * uz, cz = ax * uy - ay * ux;
      ux = ux * c + cx * s + ax * dd;
      uy = uy * c + cy * s + ay * dd;
      uz = uz * c + cz * s + az * dd;
    }
    const inLoop = (flags[i]! & TrackFlag.LOOP) !== 0;
    if (inLoop) {
      // Loops: rotate about the fixed lateral axis captured at the entry. This is the
      // transported frame of a planar loop, without the twist the sideways offset adds.
      if (!wasLoop) {
        lrx = ty * uz - tz * uy;
        lry = 0;
        lrz = tx * uy - ty * ux;
        const ll = Math.hypot(lrx, lrz) || 1;
        lrx /= ll; lrz /= ll;
      }
      ux = lry * tz - lrz * ty;
      uy = lrz * tx - lrx * tz;
      uz = lrx * ty - lry * tx;
    }
    wasLoop = inLoop;
    // Re-level outside loops to cancel holonomy drift from sloped turns.
    if (!inLoop && Math.abs(ty) < 0.95) {
      let lx = -tx * ty, ly = 1 - ty * ty, lz = -tz * ty;
      const ll = Math.hypot(lx, ly, lz) || 1;
      lx /= ll; ly /= ll; lz /= ll;
      const k = 0.06 * spacing;
      ux += (lx - ux) * k; uy += (ly - uy) * k; uz += (lz - uz) * k;
    }
    // Orthonormalise against the tangent.
    const dt = ux * tx + uy * ty + uz * tz;
    ux -= tx * dt; uy -= ty * dt; uz -= tz * dt;
    const lu = Math.hypot(ux, uy, uz) || 1;
    ux /= lu; uy /= lu; uz /= lu;
    // right = tangent x up
    const rx = ty * uz - tz * uy;
    const ry = tz * ux - tx * uz;
    const rz = tx * uy - ty * ux;
    // Apply bank: positive roll lowers the right edge.
    const b = bank[i]!;
    const cb = Math.cos(b), sb = Math.sin(b);
    const bux = ux * cb + rx * sb, buy = uy * cb + ry * sb, buz = uz * cb + rz * sb;
    const brx = rx * cb - ux * sb, bry = ry * cb - uy * sb, brz = rz * cb - uz * sb;
    data[o + F_UX] = bux; data[o + F_UY] = buy; data[o + F_UZ] = buz;
    data[o + F_RX] = brx; data[o + F_RY] = bry; data[o + F_RZ] = brz;
    ptx = tx; pty = ty; ptz = tz;
  }
  // Curvature from tangent derivative, then smoothed.
  const cr = new Float64Array(count);
  const cu = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const a = at(i - 1);
    const b = at(i + 1);
    const o = i * STRIDE;
    const kx = (data[b + F_TX]! - data[a + F_TX]!) / (2 * spacing);
    const ky = (data[b + F_TY]! - data[a + F_TY]!) / (2 * spacing);
    const kz = (data[b + F_TZ]! - data[a + F_TZ]!) / (2 * spacing);
    cr[i] = kx * data[o + F_RX]! + ky * data[o + F_RY]! + kz * data[o + F_RZ]!;
    cu[i] = kx * data[o + F_UX]! + ky * data[o + F_UY]! + kz * data[o + F_UZ]!;
  }
  const R = 3;
  for (let i = 0; i < count; i++) {
    let sr = 0, su = 0;
    for (let j = -R; j <= R; j++) {
      const idx = (((i + j) % count) + count) % count;
      sr += cr[idx]!;
      su += cu[idx]!;
    }
    data[i * STRIDE + F_CR] = sr / (2 * R + 1);
    data[i * STRIDE + F_CU] = su / (2 * R + 1);
  }
}

/** World position for a point on the track at (s, d, y). Allocation-free via `out`. */
export function trackPoint(track: Track, s: number, d: number, y: number, tmp: TrackSample, out: { x: number; y: number; z: number }): void {
  sampleTrack(track, s, tmp);
  out.x = tmp.px + tmp.rx * d + tmp.ux * y;
  out.y = tmp.py + tmp.ry * d + tmp.uy * y;
  out.z = tmp.pz + tmp.rz * d + tmp.uz * y;
}
