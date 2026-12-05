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
  { id: 'sprinter', name: 'Sprinter', price: 150, tagline: 'Explosive off the line', rating: { speed: 5, accel: 9, handling: 5, nitro: 4 }, mass: 0.9 },
  { id: 'drifter', name: 'Drifter', price: 350, tagline: 'Lives sideways', rating: { speed: 6, accel: 6, handling: 9, nitro: 5 }, mass: 0.95 },
  { id: 'bruiser', name: 'Bruiser', price: 700, tagline: 'Shrugs off hits, huge tank', rating: { speed: 7, accel: 4, handling: 4, nitro: 10 }, mass: 1.5 },
  { id: 'phantom', name: 'Phantom', price: 1200, tagline: 'Slippery top speed', rating: { speed: 9, accel: 6, handling: 6, nitro: 6 }, mass: 0.95 },
  { id: 'apex', name: 'Apex', price: 2000, tagline: 'Peak pace, twitchy', rating: { speed: 10, accel: 8, handling: 5, nitro: 6 }, mass: 1 },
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

export function getCarDef(id: CarId): CarDef {
  const c = CARS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown car ${id}`);
  return c;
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

export function carStats(id: CarId, balanced = false): CarStats {
  const d = getCarDef(id);
  if (!balanced) return statsFromRating(d.rating, d.mass);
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
