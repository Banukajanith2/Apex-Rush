/**
 * Multiplayer record: how many online races a player won, came 2nd and 3rd, and a simple points ladder.
 * A win is +1 point, 2nd place keeps the points, 3rd (or leaving a race) is -1, never below 0. Tiers come from
 * the current points, so a losing run drops you back down.
 *
 * The same rules are enforced by the Firebase database rules (`firebase/database.rules.json`), which only
 * accept one valid step per race and at most one race per STATS_MIN_GAP_MS.
 */

import type { RaceConfig } from '../race.js';

export interface MpStats {
  races: number;
  first: number;
  second: number;
  third: number;
  points: number;
  /** Wins in a row right now, and the longest run ever. */
  streak: number;
  best: number;
}

/** Races not won (2nd, 3rd or left). */
export function lossesOf(s: MpStats): number {
  return s.races - s.first;
}

/** Share of races won, 0..1. */
export function winRate(s: MpStats): number {
  return s.races ? s.first / s.races : 0;
}

/** 1, 2, 3 = finishing place; 0 = left the race (or no place counted): a loss. */
export type MpOutcome = 0 | 1 | 2 | 3;

export const EMPTY_STATS: Readonly<MpStats> = { races: 0, first: 0, second: 0, third: 0, points: 0, streak: 0, best: 0 };

/** The database refuses a second result within this long of the last one (a race takes longer). */
export const STATS_MIN_GAP_MS = 45_000;

export type TierId = 'bronze' | 'silver' | 'gold' | 'platinum' | 'apex';

export interface Tier {
  id: TierId;
  name: string;
  /** Points needed. */
  min: number;
}

export const TIERS: readonly Tier[] = [
  { id: 'bronze', name: 'Bronze', min: 0 },
  { id: 'silver', name: 'Silver', min: 10 },
  { id: 'gold', name: 'Gold', min: 20 },
  { id: 'platinum', name: 'Platinum', min: 50 },
  { id: 'apex', name: 'Apex', min: 100 },
];

export function tierOf(points: number): Tier {
  let t = TIERS[0]!;
  for (const x of TIERS) if (points >= x.min) t = x;
  return t;
}

/** The next tier up and the points still needed, or null at Apex. */
export function nextTier(points: number): { tier: Tier; need: number } | null {
  const t = TIERS.find((x) => x.min > points);
  return t ? { tier: t, need: t.min - points } : null;
}

/** Human players in a race config (bots, including the host's network bots, don't count). */
export function humansIn(cfg: Pick<RaceConfig, 'racers'>): number {
  return cfg.racers.filter((r) => r.kind !== 'bot' && !r.netBot).length;
}

/** Does this race count? Only online races with at least two human players (bots don't make it a match). */
export function countsForStats(humans: number): boolean {
  return humans >= 2;
}

/** The record after one more race. */
export function applyOutcome(s: MpStats, place: MpOutcome): MpStats {
  return {
    races: s.races + 1,
    first: s.first + (place === 1 ? 1 : 0),
    second: s.second + (place === 2 ? 1 : 0),
    third: s.third + (place === 3 ? 1 : 0),
    points: place === 1 ? s.points + 1 : place === 2 ? s.points : Math.max(0, s.points - 1),
    streak: place === 1 ? s.streak + 1 : 0,
    best: place === 1 ? Math.max(s.best, s.streak + 1) : s.best,
  };
}

/** Finishing position to outcome: places past 3rd (not possible with 3 cars today) count as a plain loss. */
export function outcomeOf(position: number): MpOutcome {
  return position === 1 || position === 2 || position === 3 ? position : 0;
}

function count(v: unknown): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1e7 ? v : null;
}

/** A record from the network or the database, or null if it isn't a sane one. */
export function cleanStats(x: unknown): MpStats | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const races = count(o.races), first = count(o.first), second = count(o.second), third = count(o.third), points = count(o.points);
  const streak = count(o.streak), best = count(o.best);
  if (races === null || first === null || second === null || third === null || points === null || streak === null || best === null) return null;
  if (first + second + third > races || points > first || streak > best || best > first) return null;
  return { races, first, second, third, points, streak, best };
}
