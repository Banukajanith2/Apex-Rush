/** Car roster, stats and physical conversion. */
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

/** Upgrade level per stat, 0 (stock) to `upgradeSteps(car, stat)` (the rating in CARS). */
export type CarUpgrades = Record<StatKey, number>;

/** Share of each maxed rating that is bought back with upgrades (Rookie speed 5: stock 3, two upgrades). */
export const UPGRADE_SHARE = 0.4;

export function upgradeSteps(id: CarId, k: StatKey): number {
  return Math.max(1, Math.round(getCarDef(id).rating[k] * UPGRADE_SHARE));
}

export function stockUpgrades(): CarUpgrades {
  return { speed: 0, accel: 0, handling: 0, nitro: 0 };
}

export function maxUpgrades(id: CarId): CarUpgrades {
  return { speed: upgradeSteps(id, 'speed'), accel: upgradeSteps(id, 'accel'), handling: upgradeSteps(id, 'handling'), nitro: upgradeSteps(id, 'nitro') };
}

/** Upgrades at a share (0..1) of every stat's steps, for bots that get better through the campaign. */
export function upgradesAt(id: CarId, share: number): CarUpgrades {
  const f = Math.max(0, Math.min(1, share));
  const u = stockUpgrades();
  for (const k of STAT_KEYS) u[k] = Math.round(upgradeSteps(id, k) * f);
  return u;
}

/** Valid upgrade levels from untrusted data (a save, a ghost); missing stats are stock. */
export function cleanUpgrades(id: CarId, raw: unknown): CarUpgrades {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const u = stockUpgrades();
  for (const k of STAT_KEYS) {
    const v = o[k];
    u[k] = typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(upgradeSteps(id, k), Math.floor(v))) : 0;
  }
  return u;
}

/** Ratings with these upgrades; no upgrades given means fully upgraded. */
export function upgradedRating(id: CarId, upg?: CarUpgrades): CarRating {
  const r = getCarDef(id).rating;
  if (!upg) return { ...r };
  const out = { ...r };
  for (const k of STAT_KEYS) out[k] = r[k] - upgradeSteps(id, k) + Math.max(0, Math.min(upgradeSteps(id, k), upg[k]));
  return out;
}

export function isMaxed(id: CarId, upg: CarUpgrades): boolean {
  return STAT_KEYS.every((k) => upg[k] >= upgradeSteps(id, k));
}

/** Price of one step per car: grows with the car's price. */
function upgradeBase(id: CarId): number {
  return 100 + getCarDef(id).price * 0.04;
}

/** Cost of buying upgrade level `level + 1` of a stat (each further step costs half the first one more). */
export function upgradeCost(id: CarId, level: number): number {
  return Math.round((upgradeBase(id) * (1 + 0.5 * level)) / 10) * 10;
}

/** Everything a car's upgrades cost from stock to max. */
export function totalUpgradeCost(id: CarId): number {
  let t = 0;
  for (const k of STAT_KEYS) for (let l = 0; l < upgradeSteps(id, k); l++) t += upgradeCost(id, l);
  return t;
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
