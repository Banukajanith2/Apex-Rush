import { loopDelta } from '../math.js';
import type { Track, TrackSample } from './track.js';

/**
 * Wall ride (Downtown tunnel, user 2026-12-09). The tunnel is unchanged: the road and its roadblocks on the floor,
 * walkways at the sides and the vaulted roof (superellipse, rising straight up from the walkway). Two one-lane
 * support ramps (`track.wallRamps`) curve up from the road onto the vault: one to get on the wall, one to get off.
 * Up there a car rides the vault round, over the ceiling and down the other side: lateral `d` runs on round the
 * cross section and wraps at the crown. Bots never leave the road.
 *
 * Right half of the cross section, in the road frame (x right, y up); the left is mirrored:
 *  - the vault: x = A cos(t)^e, y = H sin(t)^e (t 0..pi/2), A = road half width + walkway;
 *  - without a ramp the drivable wall starts at the vault's foot (x = A, y = 0); the road ends at its kerb (hw);
 *  - a ramp fills the whole outer lane (user, after a photo of a banked wooden berm): a deck from the lane line
 *    (x = tubeLaneLine(hw), flat there on the road) banking up across the lane to the vault, which it meets along
 *    the vault's own slope. Its strength k eases 0 -> 1 -> 0 along the ramp: the deck lies flat on the road at its
 *    ends (no edges, the lane stays open) and joins the vault TUBE_JOIN m up in the middle. The deck is nearly
 *    straight across (short handles), like the berm's planks.
 */
export const TUBE_WALKWAY = 1.4;
export const TUBE_VAULT_H = 7.6;
export const TUBE_VAULT_EXP = 0.75;
/** A support ramp is one lane wide. */
/** A support ramp fills the outer one of the road's three lanes, from the lane line (a third of the half width
 * out: the road texture paints its lane lines at a third and two thirds of the width). */
export const tubeLaneLine = (hw: number): number => hw / 3;
const TUBE_JOIN = 4.6;
/** A support ramp rises to full height over this many metres at each end. */
export const TUBE_RAMP_EASE = 20;
/** The ride starts and ends this far inside its tunnel. */
export const TUBE_INSET = 20;
/** The walls become drivable over this many metres from each end of the ride (all the way up only in between). */
export const TUBE_RAMP = 25;

const STEP = 0.1;
const KQ = 40;
interface Table {
  /** Floor out to here (|d|), then the surface below. */
  foot: number;
  /** |d| where a ramp's curve meets the vault (= foot without a ramp). */
  join: number;
  len: number;
  x: Float64Array;
  y: Float64Array;
  th: Float64Array;
}
const cache = new Map<number, Table>();

const vaultAt = (A: number, t: number): [number, number] => [A * Math.pow(Math.cos(t), TUBE_VAULT_EXP), TUBE_VAULT_H * Math.pow(Math.sin(t), TUBE_VAULT_EXP)];

/** Surface table for road half width hw and ramp step kq (0..KQ), or kq < 0 for no ramp. */
function table(hw: number, kq: number): Table {
  const key = Math.round(hw * 100) * 100 + kq + 1;
  const hit = cache.get(key);
  if (hit) return hit;
  const A = hw + TUBE_WALKWAY;
  const px: number[] = [];
  const py: number[] = [];
  let t0 = 0;
  let foot = A;
  let rampPts = 0;
  if (kq > 0) {
    const join = TUBE_JOIN * (kq / KQ);
    // Vault angle at the join height: H sin(t)^e = join.
    t0 = Math.asin(Math.pow(join / TUBE_VAULT_H, 1 / TUBE_VAULT_EXP));
    foot = tubeLaneLine(hw);
    const [jx, jy] = vaultAt(A, t0);
    const [ax, ay] = vaultAt(A, t0 + 1e-4);
    const tl = Math.hypot(ax - jx, ay - jy);
    const tx = (ax - jx) / tl, ty = (ay - jy) / tl;
    const chord = Math.hypot(jx - foot, jy);
    // Handle lengths near a circle's (0.55 of the chord) keep the curvature even: the car tilts at a steady rate.
    const c0 = chord * 0.2, c1 = chord * 0.3;
    const p1x = foot + c0, p1y = 0;
    const p2x = jx - tx * c1, p2y = jy - ty * c1;
    for (let i = 0; i < 60; i++) {
      const u = i / 60, v = 1 - u;
      px.push(v * v * v * foot + 3 * v * v * u * p1x + 3 * v * u * u * p2x + u * u * u * jx);
      py.push(3 * v * v * u * p1y + 3 * v * u * u * p2y + u * u * u * jy);
    }
    rampPts = 60;
  }
  for (let i = 0; i <= 500; i++) {
    const [x, y] = vaultAt(A, t0 + (i / 500) * (Math.PI / 2 - t0));
    px.push(x);
    py.push(y);
  }
  const cum = [0];
  for (let i = 1; i < px.length; i++) cum.push(cum[i - 1]! + Math.hypot(px[i]! - px[i - 1]!, py[i]! - py[i - 1]!));
  const len = cum[cum.length - 1]!;
  const n = Math.ceil(len / STEP) + 1;
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const th = new Float64Array(n);
  let j = 0;
  for (let q = 0; q < n; q++) {
    const w = Math.min(len, q * STEP);
    while (j < cum.length - 2 && cum[j + 1]! < w) j++;
    const t = (w - cum[j]!) / Math.max(1e-9, cum[j + 1]! - cum[j]!);
    x[q] = px[j]! + (px[j + 1]! - px[j]!) * t;
    y[q] = py[j]! + (py[j + 1]! - py[j]!) * t;
    th[q] = Math.atan2(py[j + 1]! - py[j]!, px[j + 1]! - px[j]!);
  }
  th[n - 1] = Math.PI;
  const tab = { foot, join: foot + cum[rampPts]!, len, x, y, th };
  cache.set(key, tab);
  return tab;
}

/** Where the floor ends and the drivable surface starts (|d|), for ramp strength k (< 0: no ramp). */
export const tubeFoot = (hw: number, k: number): number => (k > 0 ? tubeLaneLine(hw) : hw + TUBE_WALKWAY);

/** Ramp strength k (0..1, or < 0 for no ramp) as two neighbouring table steps and the blend between them: the
 * surface is interpolated between steps, so it changes smoothly along a ramp's rising ends. */
function steps(k: number): [number, number, number] {
  if (k < 0) return [-1, -1, 0];
  const f = Math.min(1, k) * KQ;
  const a = Math.floor(f);
  return [a, Math.min(KQ, a + 1), f - a];
}

/** Where a ramp's curve meets the vault (|d|), for ramp strength k. */
export function tubeJoin(hw: number, k: number): number {
  const [a, b, t] = steps(k);
  return table(hw, a).join + (table(hw, b).join - table(hw, a).join) * t;
}

/** Lateral distance from the road's centre line, round the surface, to the middle of the ceiling (one half). */
export function tubeHalfLen(hw: number, k: number): number {
  const [a, b, t] = steps(k);
  const ta = table(hw, a), tb = table(hw, b);
  return ta.foot + ta.len + (tb.foot + tb.len - ta.foot - ta.len) * t;
}

/** Where lateral `d` sits on the cross section: offset along the road's right (x) and up (y) vectors, and the
 * surface's tilt `a` about the road's tangent (0 on the floor, +pi/2 on the right wall, pi on the crown, -pi/2 on
 * the left wall). The surface normal is up*cos(a) - right*sin(a). `k` is the ramp strength on d's side. */
export interface TubePoint {
  x: number;
  y: number;
  a: number;
}

const _pa: TubePoint = { x: 0, y: 0, a: 0 };
export function tubePoint(hw: number, k: number, d: number, out: TubePoint): TubePoint {
  const [ka, kb, kt] = steps(k);
  pointOn(table(hw, ka), d, out);
  if (kt > 0) {
    pointOn(table(hw, kb), d, _pa);
    out.x += (_pa.x - out.x) * kt;
    out.y += (_pa.y - out.y) * kt;
    out.a += (_pa.a - out.a) * kt;
  }
  return out;
}

function pointOn(t: Table, d: number, out: TubePoint): TubePoint {
  const ad = Math.abs(d);
  const side = d < 0 ? -1 : 1;
  if (ad <= t.foot) {
    out.x = d;
    out.y = 0;
    out.a = 0;
    return out;
  }
  const f = Math.min(ad - t.foot, t.len) / STEP;
  const i = Math.min(t.x.length - 2, Math.floor(f));
  const u = f - i;
  out.x = side * (t.x[i]! + (t.x[i + 1]! - t.x[i]!) * u);
  out.y = t.y[i]! + (t.y[i + 1]! - t.y[i]!) * u;
  out.a = side * (t.th[i]! + (t.th[i + 1]! - t.th[i]!) * u);
  return out;
}

/** Ramp strength at s on one side: -1 with no ramp, else 0 at the ramp's ends rising to 1 over TUBE_RAMP_EASE. */
export function tubeRampK(track: Track, s: number, side: number): number {
  let k = -1;
  for (const w of track.wallRamps) {
    if (w.side !== side) continue;
    const inside = Math.min(loopDelta(w.s0, s, track.length), loopDelta(s, w.s1, track.length));
    if (inside < 0) continue;
    const u = Math.min(1, inside / TUBE_RAMP_EASE);
    k = Math.max(k, u * u * (3 - 2 * u));
  }
  return k;
}

/** 0 outside any wall ride, rising to 1 over TUBE_RAMP m inside each end: how far up the walls a car may ride. */
export function tubeReach(track: Track, s: number): number {
  let r = 0;
  for (const t of track.tubes) {
    const inside = Math.min(loopDelta(t.s0, s, track.length), loopDelta(s, t.s1, track.length));
    if (inside <= 0) continue;
    const u = Math.min(1, inside / TUBE_RAMP);
    r = Math.max(r, u * u * (3 - 2 * u));
  }
  return r;
}

const _tp: TubePoint = { x: 0, y: 0, a: 0 };
/** World position of (s, d, y) from a frame sampled at s, following the walls past the floor of a wall ride. */
export function surfacePoint(track: Track, f: TrackSample, s: number, d: number, y: number, out: { x: number; y: number; z: number }): TubePoint {
  const hw = f.width / 2;
  if (!(f.flags & 32 /* TrackFlag.TUBE */) || Math.abs(d) <= tubeLaneLine(hw)) {
    _tp.x = d;
    _tp.y = 0;
    _tp.a = 0;
  } else tubePoint(hw, tubeRampK(track, s, d < 0 ? -1 : 1), d, _tp);
  const c = Math.cos(_tp.a);
  const sn = Math.sin(_tp.a);
  // Normal = up*cos(a) - right*sin(a).
  const nx = f.ux * c - f.rx * sn, ny = f.uy * c - f.ry * sn, nz = f.uz * c - f.rz * sn;
  out.x = f.px + f.rx * _tp.x + f.ux * _tp.y + nx * y;
  out.y = f.py + f.ry * _tp.x + f.uy * _tp.y + ny * y;
  out.z = f.pz + f.rz * _tp.x + f.uz * _tp.y + nz * y;
  return _tp;
}
