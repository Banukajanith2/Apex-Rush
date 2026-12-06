/**
 * Coin payout rules. Car prices and upgrades (cars.ts) cost about 44k in all: a normal campaign run affords the
 * Sprinter and the Drifter; the rest takes replays and quick races (npx tsx scripts/economy.ts).
 */
export const PLACEMENT_BONUS = [50, 30, 15] as const;
export const STAR_BONUS = [20, 20, 25] as const;
export const STAR_LABELS = ['Finish in the top 2', 'Collect 70% of coins', 'Land a trick'] as const;
export const COIN_STAR_FRACTION = 0.7;
export const TIME_TRIAL_PB_BONUS = 25;

export interface RaceOutcome {
  position: number;
  coinsCollected: number;
  coinsTotal: number;
  tricksLanded: number;
  /** For rival races the player must beat the boss to progress. */
  beatRival: boolean | null;
}

/** Stars earned in this race as a 3-bit mask. */
export function starsFor(o: RaceOutcome): number {
  let m = 0;
  if (o.position <= 2) m |= 1;
  if (o.coinsTotal > 0 && o.coinsCollected >= Math.ceil(o.coinsTotal * COIN_STAR_FRACTION)) m |= 2;
  if (o.tricksLanded > 0) m |= 4;
  return m;
}

export function passed(o: RaceOutcome): boolean {
  if (o.beatRival !== null) return o.beatRival && o.position <= 2;
  return o.position <= 2;
}

export interface Payout {
  coins: number;
  placement: number;
  stars: number;
  total: number;
  newStars: number;
}

/** Stars only pay the first time they are earned on a level. */
export function payout(o: RaceOutcome, previousStars: number): Payout {
  const earned = starsFor(o);
  const newStars = earned & ~previousStars;
  let stars = 0;
  for (let i = 0; i < 3; i++) if (newStars & (1 << i)) stars += STAR_BONUS[i]!;
  const placement = PLACEMENT_BONUS[o.position - 1] ?? 0;
  return { coins: o.coinsCollected, placement, stars, total: o.coinsCollected + placement + stars, newStars };
}

export function countStars(mask: number): number {
  return (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
}

/** Repainting a car you own (the first paint of a new car is chosen with the purchase, free). */
export const PAINT_COST = 50;

/** Changing the nitro flame colour of a car you own: more than paint, well under a body design (1500+). */
export const NITRO_COST = 400;
