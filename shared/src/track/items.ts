import { loopDelta } from '../math.js';
import { GRID_CLEAR, ROADBLOCK, createSample, sampleTrack, type Track } from './track.js';

/**
 * Overlap audit for everything placed on a track. Each item is a box in track space: s along the road, d across it,
 * y above the road. Returns one line per clash ("coin @812 d1.2 vs barrel @813 d0.9"), empty when nothing overlaps.
 * Used by the unit test and `scripts/track-items.ts`; run it after changing any placement.
 */

/** Space kept between solid things and anything else (m). */
const MARGIN = 0.4;

interface Box {
  kind: string;
  s0: number;
  s1: number;
  d0: number;
  d1: number;
  y0: number;
  y1: number;
  /** Ramps rise along s: y1 is the height at s1, 0 at s0. */
  ramp?: boolean;
}

const at = (b: Box): string => `${b.kind} @${((b.s0 + b.s1) / 2).toFixed(0)} d${((b.d0 + b.d1) / 2).toFixed(1)}`;

export function itemClashes(track: Track): string[] {
  const L = track.length;
  const S = createSample();
  const width = (s: number): number => sampleTrack(track, s, S).width;
  const pick = (kind: string, p: { s: number; d: number; y: number }, r: number, h: number): Box => ({
    kind, s0: p.s - r, s1: p.s + r, d0: p.d - r, d1: p.d + r, y0: p.y - h, y1: p.y + h,
  });
  const pickups: Box[] = [
    ...track.coins.map((c) => pick('coin', c, 0.6, 0.6)),
    ...track.bottles.map((b) => pick('bottle', b, 0.4, 0.55)),
    ...track.boxes.map((b) => pick('box', b, 0.65, 0.65)),
  ];
  const solids: Box[] = [
    ...track.hazards.map((h) => ({ kind: 'barrel', s0: h.s - 0.5, s1: h.s + 0.5, d0: h.d - 0.5, d1: h.d + 0.5, y0: 0, y1: 1.1 })),
    // Visual only, but kept clear of everything else (a coin inside a snowman, a snowman in a roadblock row).
    ...track.snowmen.map((h) => ({ kind: 'snowman', s0: h.s - 0.9, s1: h.s + 0.9, d0: h.d - 0.9, d1: h.d + 0.9, y0: 0, y1: 2.8 })),
    ...track.roadblocks.map((r) => ({ kind: 'roadblock', s0: r.s - ROADBLOCK.depth / 2, s1: r.s + ROADBLOCK.depth / 2, d0: r.d0, d1: r.d1, y0: 0, y1: ROADBLOCK.height })),
    ...track.jumps.map((j) => {
      const half = width(j.s) / 2;
      return { kind: j.d0 === undefined ? 'kicker' : 'side kicker', s0: j.s - j.length, s1: j.s, d0: j.d0 ?? -half, d1: j.d1 ?? half, y0: 0, y1: j.height, ramp: true };
    }),
  ];
  // Flat things only clash with solids (a coin may float over a boost pad, not a barrel stand on one).
  const flats: Box[] = [
    ...track.boosts.map((p) => ({ kind: 'boost pad', s0: p.s - 1, s1: p.s + 6, d0: p.d - p.w / 2, d1: p.d + p.w / 2, y0: 0, y1: 0.05 })),
    ...track.gaps.map((g) => ({ kind: 'gap', s0: g.s0, s1: g.s1, d0: -99, d1: 99, y0: -99, y1: 1.5 })),
    ...track.loops.map((l) => ({ kind: 'loop', s0: l.s0, s1: l.s1, d0: -99, d1: 99, y0: 0, y1: 99 })),
  ];

  const sOverlap = (a: Box, b: Box, m: number): boolean => {
    // Overlap of two s-ranges on the wrapped lap.
    const da = loopDelta(a.s0, b.s0, L);
    const lenA = a.s1 - a.s0;
    const lenB = b.s1 - b.s0;
    return (da > -lenB - m && da < lenA + m);
  };
  const clash = (a: Box, b: Box, m: number): boolean => {
    if (!sOverlap(a, b, m)) return false;
    if (a.d1 + m <= b.d0 || b.d1 + m <= a.d0) return false;
    if (a.ramp && !b.ramp) {
      // Height of the ramp under b: anything resting above the deck (pickups on kicker arcs) is fine.
      // Kicker ramps rise as u^2 (surfaceHeight); sample the highest point under b.
      const u = Math.min(1, Math.max(0, loopDelta(a.s0, b.s1, L) / (a.s1 - a.s0)));
      const top = a.y1 * u * u;
      return b.y0 < top && b.y1 > a.y0; // pickups float just over the deck by design: no vertical margin
    }
    if (b.ramp && !a.ramp) return clash(b, a, m);
    return a.y0 < b.y1 + m && b.y0 < a.y1 + m;
  };

  const out: string[] = [];
  const check = (as: Box[], bs: Box[], m: number, same: boolean): void => {
    for (let i = 0; i < as.length; i++) {
      for (let j = same ? i + 1 : 0; j < bs.length; j++) {
        const a = as[i]!;
        const b = bs[j]!;
        if (clash(a, b, m)) out.push(`${at(a)} vs ${at(b)}`);
      }
    }
  };
  check(pickups, pickups, 0, true);
  check(solids, pickups, MARGIN, false);
  check(solids, solids, MARGIN, true);
  // A full kicker's lip meets the gap it jumps by design.
  const lipMeetsGap = (a: Box, b: Box): boolean => a.kind === 'kicker' && b.kind === 'gap' && Math.abs(loopDelta(a.s1, b.s0, L)) < 1;
  for (const a of solids) for (const b of flats) if (!lipMeetsGap(a, b) && clash(a, b, MARGIN)) out.push(`${at(a)} vs ${at(b)}`);
  // The start grid: cars stand there from the first frame (nothing may sit inside one).
  const grid: Box = { kind: 'start grid', s0: L - GRID_CLEAR, s1: L, d0: -99, d1: 99, y0: -99, y1: 3 };
  for (const b of [...pickups, ...solids.filter((x) => x.kind === 'barrel' || x.kind === 'roadblock' || x.kind === 'snowman')]) if (clash(grid, b, 0)) out.push(`${at(grid)} vs ${at(b)}`);
  // Pickups low over a gap have no road under them.
  check(flats.filter((f) => f.kind === 'gap'), pickups.filter((p) => p.y0 < 1.5), 0, false);
  return out;
}
