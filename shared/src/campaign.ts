import { NITRO_COLORS, upgradesAt, type CarId, type CarUpgrades } from './cars.js';
import { CALIPER_COLORS, RIM_COLORS, RIM_STYLES, SMOKE_COLORS, factoryWheels, type WheelSetup } from './wheels.js';
import { SHOP_VINYLS } from './vinyls.js';
import type { RaceConfig, RacerConfig } from './race.js';
import type { TimeOfDay } from './track/track.js';

export interface LevelDef {
  level: number;
  trackId: 'skyline' | 'neon' | 'sunset';
  reversed: boolean;
  laps: number;
  timeOfDay: TimeOfDay;
  /** Bot skill 0..1. */
  botSkill: number;
  hazardDensity: number;
  rival: RivalDef | null;
  tutorial: boolean;
}

export interface RivalDef {
  name: string;
  carId: CarId;
  color: number;
  skill: number;
}

const RIVALS: RivalDef[] = [
  { name: 'VEX', carId: 'sprinter', color: 0xff2e88, skill: 0.62 },
  { name: 'MARROW', carId: 'drifter', color: 0x18e0ff, skill: 0.7 },
  { name: 'KANE', carId: 'bruiser', color: 0xc6ff1a, skill: 0.78 },
  { name: 'NOCTIS', carId: 'phantom', color: 0x7a2cff, skill: 0.86 },
  { name: 'HALO', carId: 'phantom', color: 0xffffff, skill: 0.93 },
  { name: 'APEX ZERO', carId: 'apex', color: 0xffb000, skill: 1.0 },
];

type Row = [LevelDef['trackId'], boolean, number, TimeOfDay, number];
// track, reversed, laps, time of day, hazard density
const LEVELS_TOTAL = 30;
/** Final rival top speed / acceleration over his maxed Apex: 1% above the player's maxed Apex. scripts/rival30.ts: a skill-1 driver wins 36/40, skill 0.8 25/40. */
export const FINAL_RIVAL_PACE = 1.01;
const ROWS: Row[] = [
  ['skyline', false, 1, 'day', 0],
  ['skyline', false, 1, 'day', 0.2],
  ['skyline', true, 1, 'day', 0.3],
  ['skyline', false, 2, 'dusk', 0.3],
  ['skyline', false, 2, 'day', 0.4], // rival 1
  ['neon', false, 1, 'night', 0.2],
  ['neon', false, 2, 'night', 0.3],
  ['skyline', true, 2, 'night', 0.4],
  ['neon', true, 1, 'night', 0.4],
  ['neon', false, 2, 'night', 0.5], // rival 2
  ['skyline', false, 3, 'dusk', 0.4],
  ['neon', true, 2, 'dusk', 0.5],
  ['skyline', true, 2, 'day', 0.6],
  ['sunset', false, 1, 'dusk', 0.4],
  ['sunset', false, 2, 'dusk', 0.5], // rival 3
  ['neon', false, 3, 'night', 0.5],
  ['sunset', true, 1, 'dusk', 0.5],
  ['skyline', false, 2, 'night', 0.7],
  ['sunset', false, 2, 'day', 0.6],
  ['neon', true, 2, 'night', 0.7], // rival 4
  ['sunset', true, 2, 'dusk', 0.7],
  ['skyline', true, 3, 'dusk', 0.7],
  ['neon', false, 2, 'dusk', 0.8],
  ['sunset', false, 3, 'night', 0.7],
  ['skyline', false, 3, 'day', 0.8], // rival 5
  ['neon', true, 3, 'night', 0.8],
  ['sunset', true, 2, 'night', 0.9],
  ['skyline', true, 3, 'night', 0.9],
  ['neon', false, 3, 'night', 1],
  ['sunset', false, 3, 'dusk', 1], // rival 6 (final)
];

export const LEVELS: readonly LevelDef[] = ROWS.map(([trackId, reversed, laps, timeOfDay, hazardDensity], i) => {
  const level = i + 1;
  const rivalIdx = level % 5 === 0 ? level / 5 - 1 : -1;
  return {
    level,
    trackId,
    reversed,
    laps,
    timeOfDay,
    hazardDensity,
    botSkill: Math.min(0.92, 0.18 + (level - 1) * 0.024 + (level > 20 ? 0.03 : 0)),
    rival: rivalIdx >= 0 ? RIVALS[rivalIdx]! : null,
    tutorial: level === 1,
  };
});

export const CAMPAIGN_LENGTH = LEVELS.length;

/** Track unlocks through campaign progress (level the track first appears). */
export const TRACK_UNLOCK_LEVEL: Record<string, number> = { skyline: 1, neon: 6, sunset: 14 };

const BOT_NAMES = ['Rex', 'Juno', 'Piston', 'Nova', 'Blaze', 'Echo', 'Dash', 'Mika', 'Turbo', 'Sol', 'Riva', 'Zed'];
const BOT_CARS: CarId[] = ['rookie', 'sprinter', 'drifter', 'bruiser', 'phantom', 'apex'];
const BOT_COLORS = [0x2d8cf0, 0xf5c518, 0x2ed3a0, 0xff7a1a, 0x8b4dff, 0xe8303a, 0xf0f2f5];

/**
 * Bots' upgrade share at a campaign level: stock cars early, ramping up late to 90% by level 30. The player starts
 * on stock cars too, and with the coins of a normal run owns cheaper cars than the field at any level.
 */
export function botUpgradeShare(level: number): number {
  const t = Math.max(0, Math.min(1, (level - 1) / 29));
  return t * t * 0.9;
}

export function botRacer(index: number, level: number, skill: number, avoidColor: number): RacerConfig {
  const name = BOT_NAMES[(level * 3 + index * 5) % BOT_NAMES.length]!;
  const carTier = Math.min(BOT_CARS.length - 1, Math.floor((level - 1) / 6) + (index % 2));
  let color = BOT_COLORS[(level + index * 2) % BOT_COLORS.length]!;
  if (color === avoidColor) color = BOT_COLORS[(level + index * 2 + 1) % BOT_COLORS.length]!;
  const carId = BOT_CARS[carTier]!;
  // Bots wear a mix of factory liveries and vinyls, so the field doesn't look the same every race.
  const vinyl = (level * 7 + index * 3) % 3 === 0 ? 0 : SHOP_VINYLS[(level * 5 + index * 4) % SHOP_VINYLS.length]!;
  // Half the field runs aftermarket wheels (any style and colours), the rest the factory set.
  const seed = level * 11 + index * 7;
  const wheels: WheelSetup = seed % 2 === 0
    ? { rim: 1 + (seed % (RIM_STYLES.length - 1)), rimColor: (seed * 3) % RIM_COLORS.length, caliper: (seed * 5) % CALIPER_COLORS.length, smoke: (seed * 3) % SMOKE_COLORS.length }
    : factoryWheels();
  return { id: `bot${index}`, name, carId, color, kind: 'bot', skill, vinyl, nitro: (level * 3 + index * 2) % NITRO_COLORS.length, wheels, upgrades: upgradesAt(carId, botUpgradeShare(level)) };
}

export interface PlayerChoice {
  name: string;
  carId: CarId;
  color: number;
  upgrades?: CarUpgrades;
  vinyl?: number;
  nitro?: number;
  wheels?: WheelSetup;
}

export function levelRaceConfig(def: LevelDef, player: PlayerChoice, seed: number): RaceConfig {
  const racers: RacerConfig[] = [];
  const bot0 = botRacer(0, def.level, def.botSkill, player.color);
  if (def.rival) {
    const r = def.rival;
    // Rivals have the field's upgrades; the final one is fully upgraded.
    const final = def.level >= LEVELS_TOTAL;
    const share = final ? 1 : botUpgradeShare(def.level);
    // The final rival drives a maxed Apex with the best line, but no pace bonus over it (user: a player with a maxed
    // Apex must be able to beat him; with the skill/boss factor he had 6.5% more top speed than the car allows).
    racers.push({ id: 'rival', name: r.name, carId: r.carId, color: r.color, kind: 'bot', skill: r.skill, boss: true, upgrades: upgradesAt(r.carId, share), ...(final ? { pace: FINAL_RIVAL_PACE } : {}) });
    racers.push(bot0);
  } else {
    racers.push(bot0, botRacer(1, def.level, Math.max(0.1, def.botSkill - 0.08), player.color));
  }
  racers.push({ id: 'you', name: player.name, carId: player.carId, color: player.color, vinyl: player.vinyl, nitro: player.nitro, wheels: player.wheels, kind: 'human', ...(player.upgrades ? { upgrades: player.upgrades } : {}) });
  return {
    mode: 'campaign',
    trackId: def.trackId,
    reversed: def.reversed,
    laps: def.laps,
    timeOfDay: def.timeOfDay,
    hazardDensity: def.hazardDensity,
    seed,
    rubberBand: Math.max(0.2, 0.9 - def.level * 0.02),
    coins: true,
    racers,
    level: def.level,
  };
}

export type Difficulty = 'easy' | 'normal' | 'hard';
export const DIFFICULTY_SKILL: Record<Difficulty, number> = { easy: 0.3, normal: 0.6, hard: 0.88 };
export const DIFFICULTY_RUBBER: Record<Difficulty, number> = { easy: 0.9, normal: 0.55, hard: 0.25 };
