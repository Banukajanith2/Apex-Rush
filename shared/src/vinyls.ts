import type { CarId } from './cars.js';
import { TIERS, type TierId } from './net/stats.js';

/**
 * Body graphics (vinyls) laid over the paint. Index 0 is the car's own factory livery (always owned); the rest
 * replace it and are unlocked per car with coins (expensive on purpose: they are long-term goals).
 * The client draws them (render/vinyls.ts); this list is shared so saves, configs and the lobby can check them.
 * Keep the order: saves and the lobby store indices.
 */
export const VINYLS = [
  { id: 'factory', name: 'Factory livery', price: 0 },
  { id: 'stripes', name: 'Le Mans stripes', price: 1500 },
  { id: 'tribal', name: 'Tribal', price: 2800 },
  { id: 'flames', name: 'Inferno', price: 3200 },
  { id: 'shards', name: 'Shards', price: 2500 },
  { id: 'comet', name: 'Comet', price: 2000 },
  { id: 'circuit', name: 'Circuit', price: 2400 },
  { id: 'camo', name: 'Pixel camo', price: 3000 },
  { id: 'wings', name: 'Phoenix', price: 4000 },
  { id: 'checker', name: 'Checkered', price: 1800 },
  { id: 'lightning', name: 'Lightning', price: 2600 },
  { id: 'waves', name: 'Great wave', price: 3400 },
  { id: 'splatter', name: 'Splatter', price: 2200 },
  { id: 'hex', name: 'Hex grid', price: 2400 },
  { id: 'retro', name: 'Retro wave', price: 3500 },
  { id: 'endurance', name: 'Endurance', price: 3000 },
  // Rank skins (multiplayer): not for sale; worn only while the player's current rank is high enough, so they
  // lock again when the rank drops. Only on the high-end cars listed.
  { id: 'gilded', name: 'Gilded', price: 0, rank: 'gold', cars: ['bruiser', 'phantom', 'apex'], finish: 0x0e0d0b },
  { id: 'platinum', name: 'Platinum Edge', price: 0, rank: 'platinum', cars: ['phantom', 'apex'], finish: 0xdfe3e9 },
  { id: 'predator', name: 'Apex Predator', price: 0, rank: 'apex', cars: ['apex'], finish: 0x09090b },
] as const satisfies readonly VinylDef[];

export interface VinylDef {
  id: string;
  name: string;
  price: number;
  /** Rank skin: the multiplayer tier needed to wear it. */
  rank?: TierId;
  /** Rank skin: the cars that have it. */
  cars?: readonly CarId[];
  /** Rank skin: fixed body colour for the plain painted parts (fins, mirror caps), whatever the paint. */
  finish?: number;
}

const def = (i: number): VinylDef | undefined => VINYLS[i] as VinylDef | undefined;

/** Designs for sale (the factory livery and the rank skins excluded); bots pick from these too. */
export const SHOP_VINYLS: number[] = VINYLS.map((_, i) => i).filter((i) => i > 0 && !def(i)!.rank);

/** The fixed body colour of a design, or null when it follows the paint. */
export function vinylFinish(i: number): number | null {
  return def(i)?.finish ?? null;
}

/** Rank skin index -> its required tier, or null for an ordinary design. */
export function vinylRank(i: number): TierId | null {
  return def(i)?.rank ?? null;
}

/** Every design a car can wear, in display order: factory, rank skins for this car, then the shop designs. */
export function vinylsFor(carId: CarId): number[] {
  const rank = VINYLS.map((_, i) => i).filter((i) => def(i)!.rank && def(i)!.cars?.includes(carId));
  return [0, ...rank, ...SHOP_VINYLS];
}

/** A rank skin's rank requirement is met with `points` (current multiplayer points). */
export function rankSkinOpen(i: number, carId: CarId, points: number): boolean {
  const d = def(i);
  if (!d?.rank || !d.cars?.includes(carId)) return false;
  const need = TIERS.find((t) => t.id === d.rank)!;
  return points >= need.min;
}

/** A valid vinyl index (anything else is the factory livery). */
export function cleanVinyl(v: unknown): number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < VINYLS.length ? v : 0;
}
