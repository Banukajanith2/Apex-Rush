/**
 * Wheel customisation: rim style, rim colour, caliper colour and tyre-smoke colour. Index 0 of the rim style, rim
 * colour and caliper lists means "as the car comes from the factory" (each design has its own); smoke 0 is the
 * usual white-grey. Changing any of them on a car you own costs coins (see WHEEL_COSTS), like paint.
 */

export type RimStyleId = 'star' | 'split' | 'mesh' | 'deep' | 'turbine' | 'blade' | 'classic';

export const RIM_STYLES: readonly { name: string; style: RimStyleId | null; spokes: number }[] = [
  { name: 'Factory', style: null, spokes: 0 },
  { name: 'Star Six', style: 'star', spokes: 6 },
  { name: 'Twin Five', style: 'split', spokes: 5 },
  { name: 'Mesh', style: 'mesh', spokes: 10 },
  { name: 'Deep Dish', style: 'deep', spokes: 6 },
  { name: 'Turbine', style: 'turbine', spokes: 14 },
  { name: 'Blade', style: 'blade', spokes: 5 },
  { name: 'Classic', style: 'classic', spokes: 8 },
];

export const RIM_COLORS: readonly { name: string; hex: number | null; metal: number; rough: number }[] = [
  { name: 'Factory', hex: null, metal: 0.9, rough: 0.28 },
  { name: 'Silver', hex: 0xd4d8df, metal: 0.95, rough: 0.22 },
  { name: 'Gunmetal', hex: 0x464a52, metal: 0.9, rough: 0.3 },
  { name: 'Gloss Black', hex: 0x121317, metal: 0.6, rough: 0.18 },
  { name: 'Gold', hex: 0xc9a14a, metal: 1, rough: 0.25 },
  { name: 'Bronze', hex: 0x8a5a2b, metal: 0.95, rough: 0.32 },
  { name: 'White', hex: 0xeceef2, metal: 0.2, rough: 0.3 },
  { name: 'Red', hex: 0xc4161c, metal: 0.5, rough: 0.25 },
];

export const CALIPER_COLORS: readonly { name: string; hex: number | null }[] = [
  { name: 'Factory', hex: null },
  { name: 'Red', hex: 0xd8262e },
  { name: 'Yellow', hex: 0xf2c230 },
  { name: 'Blue', hex: 0x2d7cf0 },
  { name: 'Green', hex: 0x2ec46a },
  { name: 'Orange', hex: 0xff7a1a },
  { name: 'Black', hex: 0x1a1b1f },
  { name: 'Silver', hex: 0xc3c7cf },
];

export const SMOKE_COLORS: readonly { name: string; hex: number }[] = [
  { name: 'White', hex: 0xe8e6f0 },
  { name: 'Black', hex: 0x2a2a30 },
  { name: 'Red', hex: 0xff3b3b },
  { name: 'Blue', hex: 0x3c8cff },
  { name: 'Green', hex: 0x3cff7a },
  { name: 'Yellow', hex: 0xffd83c },
  { name: 'Purple', hex: 0xa45cff },
  { name: 'Pink', hex: 0xff5cc8 },
];

export interface WheelSetup {
  rim: number;
  rimColor: number;
  caliper: number;
  smoke: number;
}

export type WheelKey = keyof WheelSetup;
export const WHEEL_KEYS: readonly WheelKey[] = ['rim', 'rimColor', 'caliper', 'smoke'];

/** Coins to change each option on a car you own (a car you don't own yet comes with what you pick). */
export const WHEEL_COSTS: Record<WheelKey, number> = { rim: 800, rimColor: 200, caliper: 120, smoke: 300 };

const LISTS: Record<WheelKey, readonly unknown[]> = { rim: RIM_STYLES, rimColor: RIM_COLORS, caliper: CALIPER_COLORS, smoke: SMOKE_COLORS };

export function factoryWheels(): WheelSetup {
  return { rim: 0, rimColor: 0, caliper: 0, smoke: 0 };
}

/** Valid wheel options from untrusted data (a save, the network); anything else is the factory choice. */
export function cleanWheels(raw: unknown): WheelSetup {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const w = factoryWheels();
  for (const k of WHEEL_KEYS) {
    const v = o[k];
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < LISTS[k].length) w[k] = v;
  }
  return w;
}

export function isFactoryWheels(w: WheelSetup): boolean {
  return WHEEL_KEYS.every((k) => w[k] === 0);
}

export function wheelOptionCount(k: WheelKey): number {
  return LISTS[k].length;
}
