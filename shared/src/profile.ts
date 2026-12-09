/**
 * Player profile: experience and levels from every race, a career tally, and titles earned from it (the player wears
 * one under their name). Pure data; the client keeps it in the save.
 */

import type { RaceMode } from './race.js';

/** What the player did in one race (counted on the client while it runs). */
export interface RaceFeats {
  mode: RaceMode;
  /** Final place, 0 = did not finish. */
  position: number;
  laps: number;
  driftTime: number;
  drifts: number;
  overtakes: number;
  closePasses: number;
  tricks: number;
  slingshots: number;
  nitroTime: number;
  coins: number;
  /** Seconds in the air off kickers and crests (not falling). */
  airTime?: number;
  /** Straight, clean landings after real air (CarEvent.LAND_PERFECT). */
  perfectLandings?: number;
  /** Campaign rival beaten (its name), if any. */
  rivalBeaten: string | null;
  personalBest: boolean;
}

export interface Career {
  races: number;
  wins: number;
  podiums: number;
  driftTime: number;
  drifts: number;
  overtakes: number;
  closePasses: number;
  tricks: number;
  slingshots: number;
  nitroTime: number;
  coins: number;
  airTime: number;
  perfectLandings: number;
  /** Time trial personal bests set. */
  bests: number;
  /** Campaign rivals beaten at least once (names). */
  rivals: string[];
}

export interface Profile {
  xp: number;
  /** Worn title id. */
  title: string;
  career: Career;
  /** Titles already announced (so a title is "new" once). */
  seen: string[];
  /** Profile picture: a driver portrait (0..AVATAR_COUNT-1) or AVATAR_ACCOUNT (the signed-in Google account's picture). */
  avatar: number;
}

/** How many driver portraits there are to pick from. */
export const AVATAR_COUNT = 5;
/** The profile picture of the Google account the player signed in with (falls back to driver 1 when signed out). */
export const AVATAR_ACCOUNT = AVATAR_COUNT;

export const EMPTY_CAREER: Career = {
  races: 0, wins: 0, podiums: 0, driftTime: 0, drifts: 0, overtakes: 0, closePasses: 0, tricks: 0, slingshots: 0, nitroTime: 0, coins: 0, airTime: 0, perfectLandings: 0, bests: 0, rivals: [],
};

export const MAX_LEVEL = 60;

/** XP from level n to n + 1: 200 at level 1, +40 a level (a race pays ~250-450). */
export function xpToNext(level: number): number {
  return 200 + 40 * (level - 1);
}

export interface LevelInfo {
  level: number;
  /** XP into the current level. */
  into: number;
  /** XP the current level needs (0 at the cap). */
  need: number;
}

export function levelOf(xp: number): LevelInfo {
  let level = 1;
  let left = Math.max(0, Math.floor(xp));
  while (level < MAX_LEVEL && left >= xpToNext(level)) {
    left -= xpToNext(level);
    level++;
  }
  return level >= MAX_LEVEL ? { level: MAX_LEVEL, into: 0, need: 0 } : { level, into: left, need: xpToNext(level) };
}

export interface XpPart {
  label: string;
  xp: number;
}

/** The XP a race pays, item by item (zero items left out). */
export function raceXp(f: RaceFeats): XpPart[] {
  const parts: XpPart[] = [];
  const add = (label: string, xp: number): void => {
    const v = Math.round(xp);
    if (v > 0) parts.push({ label, xp: v });
  };
  const finished = f.position > 0 || f.mode === 'timetrial';
  if (finished) add('Race finished', 50 + 25 * f.laps);
  if (f.mode !== 'timetrial') add(f.position === 1 ? 'Victory' : 'Podium', f.position === 1 ? 100 : f.position === 2 ? 60 : f.position === 3 ? 30 : 0);
  add('Drifting', f.driftTime * 4 + f.drifts * 5);
  add('Overtakes', f.overtakes * 15 + f.closePasses * 10);
  add('Tricks', f.tricks * 25);
  add('Air time', (f.airTime ?? 0) * 8 + (f.perfectLandings ?? 0) * 15);
  add('Slingshots', f.slingshots * 10);
  add('Coins', f.coins * 2);
  if (f.rivalBeaten) add(`${f.rivalBeaten} defeated`, 150);
  if (f.personalBest) add('Personal best', 50);
  if (f.mode === 'multiplayer' && finished) add('Online race', 50);
  return parts;
}

export function addFeats(c: Career, f: RaceFeats): Career {
  const rivals = f.rivalBeaten && !c.rivals.includes(f.rivalBeaten) ? [...c.rivals, f.rivalBeaten] : c.rivals;
  return {
    races: c.races + 1,
    wins: c.wins + (f.mode !== 'timetrial' && f.position === 1 ? 1 : 0),
    podiums: c.podiums + (f.mode !== 'timetrial' && f.position >= 1 && f.position <= 3 ? 1 : 0),
    driftTime: c.driftTime + f.driftTime,
    drifts: c.drifts + f.drifts,
    overtakes: c.overtakes + f.overtakes,
    closePasses: c.closePasses + f.closePasses,
    tricks: c.tricks + f.tricks,
    slingshots: c.slingshots + f.slingshots,
    nitroTime: c.nitroTime + f.nitroTime,
    coins: c.coins + f.coins,
    airTime: c.airTime + (f.airTime ?? 0),
    perfectLandings: c.perfectLandings + (f.perfectLandings ?? 0),
    bests: c.bests + (f.personalBest && f.mode === 'timetrial' ? 1 : 0),
    rivals,
  };
}

/** What titles are judged on besides the career. */
export interface TitleCtx {
  career: Career;
  level: number;
  /** Campaign stars. */
  stars: number;
  /** Online wins. */
  mpWins: number;
}

export interface TitleDef {
  id: string;
  name: string;
  /** How to earn it. */
  desc: string;
  goal: number;
  /** Progress towards the goal. */
  value(t: TitleCtx): number;
  /** Shown as minutes (career seconds). */
  minutes?: boolean;
}

export const DEFAULT_TITLE = 'street-rookie';

export const TITLES: readonly TitleDef[] = [
  { id: 'street-rookie', name: 'Street Rookie', desc: 'Everyone starts somewhere', goal: 0, value: () => 0 },
  { id: 'sideways', name: 'Sideways', desc: 'Drift for 2 minutes in total', goal: 120, value: (t) => t.career.driftTime, minutes: true },
  { id: 'drift-king', name: 'Drift King', desc: 'Drift for 15 minutes in total', goal: 900, value: (t) => t.career.driftTime, minutes: true },
  { id: 'overtaker', name: 'Overtaker', desc: 'Make 50 overtakes', goal: 50, value: (t) => t.career.overtakes },
  { id: 'paint-trader', name: 'Paint Trader', desc: 'Make 40 close passes', goal: 40, value: (t) => t.career.closePasses },
  { id: 'high-flyer', name: 'High Flyer', desc: 'Land 20 tricks', goal: 20, value: (t) => t.career.tricks },
  { id: 'sky-dancer', name: 'Sky Dancer', desc: 'Land 100 tricks', goal: 100, value: (t) => t.career.tricks },
  { id: 'sky-pilot', name: 'Sky Pilot', desc: 'Spend 3 minutes in the air', goal: 180, value: (t) => t.career.airTime, minutes: true },
  { id: 'touchdown', name: 'Touchdown', desc: 'Make 50 perfect landings', goal: 50, value: (t) => t.career.perfectLandings },
  { id: 'slipstream-ace', name: 'Slipstream Ace', desc: 'Fire 30 slingshots', goal: 30, value: (t) => t.career.slingshots },
  { id: 'nitro-junkie', name: 'Nitro Junkie', desc: 'Burn 10 minutes of nitro', goal: 600, value: (t) => t.career.nitroTime, minutes: true },
  { id: 'coin-hunter', name: 'Coin Hunter', desc: 'Collect 1500 coins on track', goal: 1500, value: (t) => t.career.coins },
  { id: 'podium-regular', name: 'Podium Regular', desc: 'Finish on the podium 25 times', goal: 25, value: (t) => t.career.podiums },
  { id: 'street-king', name: 'Street King', desc: 'Win 50 races', goal: 50, value: (t) => t.career.wins },
  { id: 'road-warrior', name: 'Road Warrior', desc: 'Race 100 times', goal: 100, value: (t) => t.career.races },
  { id: 'ghost-hunter', name: 'Ghost Hunter', desc: 'Set 10 time trial personal bests', goal: 10, value: (t) => t.career.bests },
  { id: 'rival-slayer', name: 'Rival Slayer', desc: 'Beat 3 campaign rivals', goal: 3, value: (t) => t.career.rivals.length },
  { id: 'apex-legend', name: 'Apex Legend', desc: 'Beat APEX ZERO', goal: 1, value: (t) => (t.career.rivals.includes('APEX ZERO') ? 1 : 0) },
  { id: 'star-collector', name: 'Star Collector', desc: 'Earn 45 campaign stars', goal: 45, value: (t) => t.stars },
  { id: 'perfectionist', name: 'Perfectionist', desc: 'Earn all 90 campaign stars', goal: 90, value: (t) => t.stars },
  { id: 'online-ace', name: 'Online Ace', desc: 'Win 10 online races', goal: 10, value: (t) => t.mpWins },
  { id: 'veteran', name: 'Veteran', desc: 'Reach level 20', goal: 20, value: (t) => t.level },
  { id: 'living-legend', name: 'Living Legend', desc: 'Reach level 50', goal: 50, value: (t) => t.level },
];

export function titleDef(id: string): TitleDef {
  return TITLES.find((t) => t.id === id) ?? TITLES[0]!;
}

export function titleEarned(def: TitleDef, t: TitleCtx): boolean {
  return def.value(t) >= def.goal;
}

export function earnedTitles(t: TitleCtx): string[] {
  return TITLES.filter((d) => titleEarned(d, t)).map((d) => d.id);
}

export function newProfile(): Profile {
  return { xp: 0, title: DEFAULT_TITLE, career: { ...EMPTY_CAREER, rivals: [] }, seen: [DEFAULT_TITLE], avatar: 0 };
}

const num = (v: unknown): number => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0);

/** A stored profile made safe (missing or broken fields reset). */
export function cleanProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const c = (r.career && typeof r.career === 'object' ? r.career : {}) as Record<string, unknown>;
  const career: Career = { ...EMPTY_CAREER, rivals: [] };
  for (const k of Object.keys(EMPTY_CAREER) as (keyof Career)[]) if (k !== 'rivals') (career[k] as number) = num(c[k]);
  career.rivals = Array.isArray(c.rivals) ? c.rivals.filter((x): x is string => typeof x === 'string').slice(0, 20) : [];
  const title = typeof r.title === 'string' && TITLES.some((t) => t.id === r.title) ? r.title : DEFAULT_TITLE;
  const seen = Array.isArray(r.seen) ? r.seen.filter((x): x is string => typeof x === 'string' && TITLES.some((t) => t.id === x)) : [DEFAULT_TITLE];
  const avatar = Number.isInteger(r.avatar) && (r.avatar as number) >= 0 && (r.avatar as number) <= AVATAR_ACCOUNT ? (r.avatar as number) : 0;
  return { xp: num(r.xp), title, career, seen, avatar };
}
