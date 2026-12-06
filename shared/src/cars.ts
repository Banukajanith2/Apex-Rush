/** Car roster, stats and physical conversion. */
import { SPEEDO_SCALE } from './constants.js';

export type CarId = 'rookie' | 'sprinter' | 'drifter' | 'bruiser' | 'phantom' | 'apex';

export interface CarRating {
  /** 1..10 ratings shown in the garage. */
  speed: number;
  accel: number;
  handling: number;
  nitro: number;
}

export interface CarDef {
  id: CarId;
  name: string;
  price: number;
  tagline: string;
  /** Fully upgraded ratings. A newly bought car starts lower (see `upgradeSteps`). */
  rating: CarRating;
  /** Mass factor: >1 loses less speed on impacts. */
  mass: number;
}

export interface CarStats {
  topSpeed: number;
  accel: number;
  handling: number;
  nitroSeconds: number;
  mass: number;
}

export const CARS: readonly CarDef[] = [
  { id: 'rookie', name: 'Rookie', price: 0, tagline: 'Forgiving all-rounder', rating: { speed: 5, accel: 5, handling: 6, nitro: 5 }, mass: 1 },
  { id: 'sprinter', name: 'Sprinter', price: 1000, tagline: 'Explosive off the line', rating: { speed: 5, accel: 9, handling: 5, nitro: 4 }, mass: 0.9 },
  { id: 'drifter', name: 'Drifter', price: 2200, tagline: 'Lives sideways', rating: { speed: 6, accel: 6, handling: 9, nitro: 5 }, mass: 0.95 },
  { id: 'bruiser', name: 'Bruiser', price: 3800, tagline: 'Shrugs off hits, huge tank', rating: { speed: 7, accel: 4, handling: 4, nitro: 10 }, mass: 1.5 },
  { id: 'phantom', name: 'Phantom', price: 6000, tagline: 'Slippery top speed', rating: { speed: 9, accel: 6, handling: 6, nitro: 6 }, mass: 0.95 },
  { id: 'apex', name: 'Apex', price: 9000, tagline: 'Peak pace, twitchy', rating: { speed: 10, accel: 8, handling: 5, nitro: 6 }, mass: 1 },
];

export const PAINTS: readonly { name: string; hex: number }[] = [
  { name: 'Racing Red', hex: 0xe8303a },
  { name: 'Volt Yellow', hex: 0xf5c518 },
  { name: 'Sky Blue', hex: 0x2d8cf0 },
  { name: 'Mint', hex: 0x2ed3a0 },
  { name: 'Ultraviolet', hex: 0x8b4dff },
  { name: 'Sunset Orange', hex: 0xff7a1a },
  { name: 'Pearl White', hex: 0xf0f2f5 },
  { name: 'Carbon', hex: 0x2a2d34 },
];

/**
 * Nitro flame colours (index 0, blue, is what every car comes with). `flame` tints the exhaust cones, `core` the hot
 * particles at the nozzle and `tail` the particles trailing behind. `glow` is the cone's brightness: tone mapping
 * washes a very bright pure red out to peach, so red burns dimmer than the others and gets a hot inner cone
 * (`inner`) instead, the way blue reads hot by going white in the middle.
 */
export const NITRO_COLORS: readonly { name: string; flame: number; core: number; tail: number; glow: number; inner?: number }[] = [
  { name: 'Blue', flame: 0x4fc3ff, core: 0x9fdcff, tail: 0xff7a2a, glow: 3 },
  { name: 'Red', flame: 0xff1a0a, core: 0xff6a4a, tail: 0xe8140a, glow: 1.1, inner: 0xffa030 },
  { name: 'Green', flame: 0x34ff6a, core: 0xc2ffcf, tail: 0x1fd85a, glow: 3 },
  { name: 'Orange', flame: 0xff8a1a, core: 0xffd896, tail: 0xff560e, glow: 3 },
];

/** A nitro colour index from the save or the network (anything else: blue). */
export function cleanNitro(v: unknown): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < NITRO_COLORS.length ? v : 0;
}

export function getCarDef(id: CarId): CarDef {
  const c = CARS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown car ${id}`);
  return c;
}

export type StatKey = keyof CarRating;
export const STAT_KEYS: readonly StatKey[] = ['speed', 'accel', 'handling', 'nitro'];

/**
 * Garage parts. Each part has PART_LEVELS stars; every star buys back part of the ratings it feeds (`PART_FEEDS`).
 * A car with every part at full stars is the car in CARS (its `rating`); a new car has every part at 0 stars and
 * each stat sits `upgradeSteps` lower.
 */
export type PartKey = 'engine' | 'transmission' | 'turbo' | 'suspension' | 'brakes' | 'nitro' | 'tyres';
export const PART_KEYS: readonly PartKey[] = ['engine', 'transmission', 'turbo', 'suspension', 'brakes', 'nitro', 'tyres'];
export const PART_LEVELS = 5;

export const PARTS: Record<PartKey, { name: string; blurb: string }> = {
  engine: { name: 'Engine', blurb: 'Forged internals and a freer-flowing head: more top speed and pull.' },
  transmission: { name: 'Transmission', blurb: 'Closer ratios and quicker shifts: better acceleration.' },
  turbo: { name: 'Turbo', blurb: 'A bigger turbine and more boost: speed and acceleration.' },
  suspension: { name: 'Suspension', blurb: 'Stiffer coilovers and sway bars: sharper handling.' },
  brakes: { name: 'Brakes', blurb: 'Bigger discs and calipers: later braking, steadier in bends.' },
  nitro: { name: 'Nitro', blurb: 'A larger bottle and wider jets: a longer nitro burn.' },
  tyres: { name: 'Tyres', blurb: 'Softer, wider compound: grip in bends and off the line.' },
};

/** How much of each stat's upgrade range each part carries (every stat's weights add up to 1). */
export const PART_FEEDS: Record<StatKey, Partial<Record<PartKey, number>>> = {
  speed: { engine: 0.55, turbo: 0.3, transmission: 0.15 },
  accel: { transmission: 0.4, turbo: 0.25, tyres: 0.2, engine: 0.15 },
  handling: { suspension: 0.4, tyres: 0.35, brakes: 0.25 },
  nitro: { nitro: 1 },
};

/** Share of a car's whole upgrade bill each part takes (adds up to 1). */
const PART_COST_SHARE: Record<PartKey, number> = { engine: 0.2, turbo: 0.17, transmission: 0.15, suspension: 0.13, tyres: 0.12, brakes: 0.1, nitro: 0.13 };

/** Stars per part, 0 (stock) to PART_LEVELS. */
export type CarUpgrades = Record<PartKey, number>;

/** Share of each maxed rating that is bought back with upgrades (Rookie speed 5: stock 3). */
export const UPGRADE_SHARE = 0.4;

/** How many rating points the parts add to a stat from stock to fully upgraded. */
export function upgradeSteps(id: CarId, k: StatKey): number {
  return Math.max(1, Math.round(getCarDef(id).rating[k] * UPGRADE_SHARE));
}

export function stockUpgrades(): CarUpgrades {
  return { engine: 0, transmission: 0, turbo: 0, suspension: 0, brakes: 0, nitro: 0, tyres: 0 };
}

export function maxUpgrades(_id?: CarId): CarUpgrades {
  const u = stockUpgrades();
  for (const k of PART_KEYS) u[k] = PART_LEVELS;
  return u;
}

/**
 * Upgrades at a share (0..1) of all the stars, for bots that get better through the campaign: the stars are dealt
 * round the parts in order, so every stat ends up close to the same share.
 */
export function upgradesAt(_id: CarId, share: number): CarUpgrades {
  const f = Math.max(0, Math.min(1, share));
  const total = Math.round(f * PART_KEYS.length * PART_LEVELS);
  const u = stockUpgrades();
  for (let i = 0; i < total; i++) u[PART_KEYS[i % PART_KEYS.length]!]++;
  return u;
}

/** 0..1: how far a stat is upgraded with these parts. */
export function statProgress(k: StatKey, upg: CarUpgrades): number {
  let t = 0;
  for (const [p, w] of Object.entries(PART_FEEDS[k]) as [PartKey, number][]) t += (w * Math.max(0, Math.min(PART_LEVELS, upg[p]))) / PART_LEVELS;
  return Math.max(0, Math.min(1, t));
}

/** The stats a part feeds, biggest share first. */
export function partFeeds(p: PartKey): StatKey[] {
  return STAT_KEYS.filter((k) => (PART_FEEDS[k][p] ?? 0) > 0).sort((a, b) => (PART_FEEDS[b][p] ?? 0) - (PART_FEEDS[a][p] ?? 0));
}

/**
 * Valid part levels from untrusted data (a save, a ghost). Records from before parts (levels per stat: speed,
 * accel, handling, nitro) are turned into parts at the same progress; missing parts are stock.
 */
export function cleanUpgrades(id: CarId, raw: unknown): CarUpgrades {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const num = (v: unknown): number | null => (typeof v === 'number' && isFinite(v) ? v : null);
  const u = stockUpgrades();
  const legacy = !PART_KEYS.some((k) => k !== 'nitro' && k in o) && STAT_KEYS.some((k) => k !== 'nitro' && k in o);
  if (legacy) {
    const prog = {} as Record<StatKey, number>;
    for (const k of STAT_KEYS) prog[k] = Math.max(0, Math.min(1, (num(o[k]) ?? 0) / upgradeSteps(id, k)));
    for (const p of PART_KEYS) {
      let w = 0;
      let t = 0;
      for (const k of STAT_KEYS) {
        const f = PART_FEEDS[k][p] ?? 0;
        w += f;
        t += f * prog[k];
      }
      u[p] = w > 0 ? Math.round((t / w) * PART_LEVELS) : 0;
    }
    return u;
  }
  for (const k of PART_KEYS) {
    const v = num(o[k]);
    u[k] = v === null ? 0 : Math.max(0, Math.min(PART_LEVELS, Math.floor(v)));
  }
  return u;
}

/** Ratings with these upgrades (fractional between whole points); no upgrades given means fully upgraded. */
export function upgradedRating(id: CarId, upg?: CarUpgrades): CarRating {
  const r = getCarDef(id).rating;
  if (!upg) return { ...r };
  const out = { ...r };
  for (const k of STAT_KEYS) out[k] = r[k] - upgradeSteps(id, k) * (1 - statProgress(k, upg));
  return out;
}

export function isMaxed(_id: CarId, upg: CarUpgrades): boolean {
  return PART_KEYS.every((k) => upg[k] >= PART_LEVELS);
}

/** Stars across every part, 0..PART_KEYS.length * PART_LEVELS. */
export function upgradeStars(upg: CarUpgrades): number {
  return PART_KEYS.reduce((t, k) => t + Math.max(0, Math.min(PART_LEVELS, upg[k])), 0);
}

/** What the old per-stat scheme charged for one car from stock to max: the parts split the same bill. */
function upgradeBill(id: CarId): number {
  const base = 100 + getCarDef(id).price * 0.04;
  let units = 0;
  for (const k of STAT_KEYS) for (let l = 0; l < upgradeSteps(id, k); l++) units += 1 + 0.5 * l;
  return base * units;
}

/** Sum of (1 + 0.5 * level) over a part's levels: each further star costs half the first one more. */
const LEVEL_UNITS = Array.from({ length: PART_LEVELS }, (_, l) => 1 + 0.5 * l).reduce((a, b) => a + b, 0);

/** Cost of buying star `level + 1` of a part. */
export function upgradeCost(id: CarId, part: PartKey, level: number): number {
  return Math.max(10, Math.round((upgradeBill(id) * PART_COST_SHARE[part] * (1 + 0.5 * level)) / LEVEL_UNITS / 10) * 10);
}

/** Everything a car's upgrades cost from stock to max. */
export function totalUpgradeCost(id: CarId): number {
  let t = 0;
  for (const p of PART_KEYS) for (let l = 0; l < PART_LEVELS; l++) t += upgradeCost(id, p, l);
  return t;
}

/** Display numbers for the garage: top speed in km/h and 0-100-style scores (10 per rating point). */
export function statDisplay(k: StatKey, rating: number, mass = 1): number {
  if (k === 'speed') return Math.round(statsFromRating({ speed: rating, accel: 0, handling: 0, nitro: 0 }, mass).topSpeed * SPEEDO_SCALE);
  return Math.round(rating * 10);
}

export function statsFromRating(r: CarRating, mass: number): CarStats {
  return {
    topSpeed: 37 + r.speed * 1.4,
    accel: 7.5 + r.accel * 1.35,
    handling: 0.78 + r.handling * 0.045,
    nitroSeconds: 2.4 + r.nitro * 0.36,
    mass,
  };
}

/**
 * "Balanced cars" (multiplayer lobby option): every rating and the mass are pulled this far towards the roster
 * average, which leaves about 5% top speed between the slowest and the fastest car. Each car keeps its character.
 */
export const BALANCE_KEEP = 0.28;

/**
 * Physical stats. `upgrades` omitted = fully upgraded (multiplayer, old ghosts). Balanced cars ignore upgrades:
 * every car races at its full spec pulled towards the roster average.
 */
export function carStats(id: CarId, balanced = false, upgrades?: CarUpgrades): CarStats {
  const d = getCarDef(id);
  if (!balanced) return statsFromRating(upgradedRating(id, upgrades), d.mass);
  const avg = (k: keyof CarRating): number => CARS.reduce((t, c) => t + c.rating[k], 0) / CARS.length;
  const pull = (v: number, mean: number): number => mean + (v - mean) * BALANCE_KEEP;
  const r = d.rating;
  return statsFromRating(
    { speed: pull(r.speed, avg('speed')), accel: pull(r.accel, avg('accel')), handling: pull(r.handling, avg('handling')), nitro: pull(r.nitro, avg('nitro')) },
    pull(d.mass, 1),
  );
}

export function copyStats(o: CarStats, a: CarStats): CarStats {
  o.topSpeed = a.topSpeed;
  o.accel = a.accel;
  o.handling = a.handling;
  o.nitroSeconds = a.nitroSeconds;
  o.mass = a.mass;
  return o;
}
