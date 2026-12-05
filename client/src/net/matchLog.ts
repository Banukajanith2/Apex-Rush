import { tierOf, type CarId, type MpOutcome, type MpStats, type PlayerCard, type TierId } from '@apex/shared';

/**
 * The details behind the multiplayer record, kept in this browser only (the online record holds just the counts):
 * recent matches, and all-time totals per car, per track and per opponent.
 */

export interface MatchOpponent {
  name: string;
  /** Player id, or "n:<name>" when unknown; bots get "bot". */
  key: string;
  /** Finishing place (1-based), 0 = left the race. */
  place: number;
  bot: boolean;
  color: number;
  /** Their rank when the race started (players only). */
  tier: TierId | null;
}

export interface MatchEntry {
  /** Date.now() at the end. */
  t: number;
  track: string;
  rev: boolean;
  laps: number;
  car: CarId;
  /** Your place, 0 = left. */
  place: MpOutcome;
  of: number;
  /** Race time and best lap in seconds (null if you didn't finish). */
  time: number | null;
  best: number | null;
  pts: number;
  coins: number;
  opp: MatchOpponent[];
}

export interface MpLog {
  history: MatchEntry[];
  cars: Record<string, { races: number; wins: number }>;
  tracks: Record<string, { races: number; wins: number; best: number | null }>;
  rivals: Record<string, { name: string; races: number; ahead: number; behind: number; last: number; tier: TierId | null }>;
}

export const HISTORY_LENGTH = 30;

export function emptyLog(): MpLog {
  return { history: [], cars: {}, tracks: {}, rivals: {} };
}

/** A log from the save, with anything malformed dropped. */
export function cleanLog(x: unknown): MpLog {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<MpLog>;
  const obj = <T>(v: unknown): Record<string, T> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, T>) : {});
  return {
    history: Array.isArray(o.history) ? o.history.filter((m) => m && typeof m.t === 'number' && Array.isArray(m.opp)).slice(0, HISTORY_LENGTH) : [],
    cars: obj(o.cars),
    tracks: obj(o.tracks),
    rivals: obj(o.rivals),
  };
}

/** Racer row as the results (or the race config, when leaving) give it. */
export interface MatchRow {
  id: string;
  name: string;
  color: number;
  bot: boolean;
  me: boolean;
}

/** Build the entry for a finished (or left) race. `rows` are in finishing order. */
export function makeEntry(o: {
  track: string;
  rev: boolean;
  laps: number;
  car: CarId;
  place: MpOutcome;
  time: number | null;
  best: number | null;
  pts: number;
  coins: number;
  rows: MatchRow[];
  cards: ReadonlyMap<string, PlayerCard>;
  left: boolean;
}): MatchEntry {
  return {
    t: Date.now(),
    track: o.track,
    rev: o.rev,
    laps: o.laps,
    car: o.car,
    place: o.place,
    of: o.rows.length,
    time: o.time,
    best: o.best,
    pts: o.pts,
    coins: o.coins,
    opp: o.rows.flatMap((r, i) => {
      if (r.me) return [];
      const card = o.cards.get(r.id);
      const stats: MpStats | null = card?.stats ?? null;
      return [{
        name: r.name,
        key: r.bot ? 'bot' : card?.uid ?? `n:${r.name}`,
        place: o.left ? 0 : i + 1,
        bot: r.bot,
        color: r.color,
        tier: stats ? tierOf(stats.points).id : null,
      }];
    }),
  };
}

export function addMatch(log: MpLog, m: MatchEntry): void {
  log.history.unshift(m);
  log.history.length = Math.min(log.history.length, HISTORY_LENGTH);
  const won = m.place === 1;
  const car = (log.cars[m.car] ??= { races: 0, wins: 0 });
  car.races++;
  if (won) car.wins++;
  const tr = (log.tracks[m.track] ??= { races: 0, wins: 0, best: null });
  tr.races++;
  if (won) tr.wins++;
  if (m.best !== null && isFinite(m.best) && (tr.best === null || m.best < tr.best)) tr.best = m.best;
  for (const p of m.opp) {
    if (p.bot) continue;
    const r = (log.rivals[p.key] ??= { name: p.name, races: 0, ahead: 0, behind: 0, last: 0, tier: null });
    r.name = p.name;
    r.races++;
    r.last = m.t;
    r.tier = p.tier;
    // Ahead of them: you placed better, or they left and you didn't.
    const meAhead = m.place !== 0 && (p.place === 0 || m.place < p.place);
    if (meAhead) r.ahead++;
    else r.behind++;
  }
}

/** The key with the most races in a table, or null. */
export function topBy<T extends { races: number }>(table: Record<string, T>): [string, T] | null {
  let best: [string, T] | null = null;
  for (const e of Object.entries(table)) if (!best || e[1].races > best[1].races) best = e;
  return best;
}
