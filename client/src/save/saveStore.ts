import { CAMPAIGN_LENGTH, type CarId, type GhostData } from '@apex/shared';
import type { Quality } from '../render/renderer';
import type { CameraMode } from '../render/chaseCamera';

export const SAVE_VERSION = 1;

export interface Settings {
  volume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  quality: Quality;
  /** Pick the quality from measured frame times until the player chooses a preset. */
  autoQuality: boolean;
  autoAccelerate: boolean;
  camera: CameraMode;
  showFps: boolean;
}

export interface SaveData {
  version: number;
  playerName: string;
  coins: number;
  ownedCars: CarId[];
  selectedCar: CarId;
  /** Paint index per car. */
  carColors: Partial<Record<CarId, number>>;
  campaign: {
    /** Star bitmask per level (bit0 top 2, bit1 coins, bit2 trick). */
    stars: number[];
    passed: boolean[];
  };
  /** Best lap in seconds per track id. */
  bestLaps: Record<string, number>;
  ghosts: Record<string, GhostData>;
  settings: Settings;
  stats: { races: number; wins: number; coinsEarned: number };
}

export function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    playerName: 'You',
    coins: 0,
    ownedCars: ['rookie'],
    selectedCar: 'rookie',
    carColors: { rookie: 0 },
    campaign: { stars: new Array(CAMPAIGN_LENGTH).fill(0), passed: new Array(CAMPAIGN_LENGTH).fill(false) },
    bestLaps: {},
    ghosts: {},
    settings: { volume: 0.8, musicVolume: 0.7, sfxVolume: 1, muted: false, quality: 'high', autoQuality: true, autoAccelerate: false, camera: 'chase', showFps: false },
    stats: { races: 0, wins: 0, coinsEarned: 0 },
  };
}

/** Game progress persistence. Phase 1: localStorage. */
export interface SaveStore {
  load(): SaveData;
  save(data: SaveData): void;
  reset(): SaveData;
}

type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations keyed by the version they upgrade FROM. Add an entry whenever SaveData changes shape,
 * e.g. `1: (d) => ({ ...d, version: 2, newField: default })`.
 */
const MIGRATIONS: Record<number, Migration> = {};

export function migrate(raw: Record<string, unknown>): SaveData {
  let d = raw;
  let v = typeof d.version === 'number' ? d.version : 0;
  while (v < SAVE_VERSION) {
    const m = MIGRATIONS[v];
    d = m ? m(d) : { ...d, version: v + 1 };
    v = d.version as number;
  }
  // Fill anything missing with defaults so older or partial saves keep working.
  const def = defaultSave();
  const out = { ...def, ...(d as Partial<SaveData>) } as SaveData;
  out.settings = { ...def.settings, ...(out.settings ?? {}) };
  out.stats = { ...def.stats, ...(out.stats ?? {}) };
  out.campaign = {
    stars: Array.from({ length: CAMPAIGN_LENGTH }, (_, i) => out.campaign?.stars?.[i] ?? 0),
    passed: Array.from({ length: CAMPAIGN_LENGTH }, (_, i) => out.campaign?.passed?.[i] ?? false),
  };
  if (!out.ownedCars.includes('rookie')) out.ownedCars.unshift('rookie');
  if (!out.ownedCars.includes(out.selectedCar)) out.selectedCar = 'rookie';
  return out;
}

export class LocalStorageSaveStore implements SaveStore {
  constructor(private readonly key = 'apexrush.save') {}

  load(): SaveData {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return defaultSave();
      return migrate(JSON.parse(raw) as Record<string, unknown>);
    } catch {
      return defaultSave();
    }
  }

  save(data: SaveData): void {
    try {
      localStorage.setItem(this.key, JSON.stringify(data));
    } catch (e) {
      // Quota: drop ghosts first, they are the bulk.
      console.warn('Save failed, dropping ghosts', e);
      data.ghosts = {};
      try {
        localStorage.setItem(this.key, JSON.stringify(data));
      } catch {
        /* give up silently */
      }
    }
  }

  reset(): SaveData {
    localStorage.removeItem(this.key);
    return defaultSave();
  }
}
