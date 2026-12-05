import { clamp, loopDelta, wrapS } from '../math.js';
import { Rng } from '../rng.js';
import { GRAVITY } from '../constants.js';
import { PointFlag, runLayout, type AuthorFeature, type Layout, type RawPoint } from './builder.js';

export const TrackFlag = {
  OPEN_EDGE: 1,
  LOOP: 2,
  GAP: 4,
  RAMP: 8,
} as const;

export type ThemeId = 'skyline' | 'neon' | 'sunset';
export type TimeOfDay = 'day' | 'dusk' | 'night';

export interface TrackDef {
  id: string;
  name: string;
  theme: ThemeId;
  defaultTime: TimeOfDay;
  layout: Layout;
}

export interface Jump {
  /** Arc length of the lip. */
  s: number;
  length: number;
  height: number;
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
  boosts: BoostPad[];
  coins: Coin[];
  hazards: Hazard[];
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

/** Height of the drivable surface above the base spline (kicker ramps). */
export function surfaceHeight(track: Track, s: number): number {
  const jumps = track.jumps;
  for (let i = 0; i < jumps.length; i++) {
    const j = jumps[i]!;
    const into = loopDelta(j.s - j.length, s, track.length);
    if (into >= 0 && into < j.length) {
      const u = into / j.length;
      return j.height * u * u;
    }
  }
  return 0;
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
  const boosts: BoostPad[] = [];
  const coins: Coin[] = [];
  const hazardSpots: Hazard[] = [];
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
    boosts,
    coins,
    hazards,
    checkpoints,
    tutorial,
  };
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
  let ux = 0, uy = 1, uz = 0;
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
    let rx = ty * uz - tz * uy;
    let ry = tz * ux - tx * uz;
    let rz = tx * uy - ty * ux;
    // Apply bank: positive roll lowers the right edge.
    const b = bank[i]!;
    const cb = Math.cos(b), sb = Math.sin(b);
    const bux = ux * cb + rx * sb, buy = uy * cb + ry * sb, buz = uz * cb + rz * sb;
    const brx = rx * cb - ux * sb, bry = ry * cb - uy * sb, brz = rz * cb - uz * sb;
    data[o + F_UX] = bux; data[o + F_UY] = buy; data[o + F_UZ] = buz;
    data[o + F_RX] = brx; data[o + F_RY] = bry; data[o + F_RZ] = brz;
    rx = brx; ry = bry; rz = brz;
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
