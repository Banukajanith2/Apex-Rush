import { buildTrack, getTrackDef, ghostReplays, CAMPAIGN_LENGTH, CARS, EMPTY_STATS, TIME_TRIAL_SEED, GHOST_PHYSICS, SOLO_GRID_BACK, cleanProfile, countStars, earnedTitles, levelOf, newProfile, type Profile, cleanStats, cleanUpgrades, cleanNitro, cleanVinyl, cleanWheels, isFactoryWheels, type WheelSetup, vinylRank, vinylsFor, maxUpgrades, stockUpgrades, type CarId, type CarUpgrades, type GhostData, type MpOutcome, type MpStats } from '@apex/shared';
import type { Quality } from '../render/renderer';
import { cleanLog, emptyLog, type MpLog } from '../net/matchLog';
import type { CameraMode } from '../render/chaseCamera';

export const SAVE_VERSION = 2;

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
  /** Christmas decorations on Frostpeak Pass (Quick Race / Time Trial option). */
  decorations: boolean;
}

export interface SaveData {
  version: number;
  playerName: string;
  coins: number;
  ownedCars: CarId[];
  selectedCar: CarId;
  /** Paint index per car. */
  carColors: Partial<Record<CarId, number>>;
  /** Body graphics per car (VINYLS index; missing = factory livery). */
  carVinyls: Partial<Record<CarId, number>>;
  /** Body graphics unlocked per car (VINYLS indices; the factory livery is always there). */
  vinylsOwned: Partial<Record<CarId, number[]>>;
  /** Nitro flame colour per car (NITRO_COLORS index; missing = blue). */
  carNitro: Partial<Record<CarId, number>>;
  /** Rim style, rim and caliper colours, tyre smoke per car (missing = factory wheels). */
  carWheels: Partial<Record<CarId, WheelSetup>>;
  /** Upgrade levels per owned car (stock when bought). */
  upgrades: Partial<Record<CarId, CarUpgrades>>;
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
  /** Level, XP, career tally and titles (shared/profile.ts). */
  profile: Profile;
  /** Multiplayer record (see playerStats.ts): the latest known record with unsent results already applied. */
  mp: {
    stats: MpStats;
    /** Results not yet accepted by the online database, oldest first. */
    pending: MpOutcome[];
    /** The Firebase player id these stats belong to, once signed in. */
    uid: string | null;
    /** Recent matches and per-car / track / rival totals (this browser only). */
    log: MpLog;
  };
  /** The Google account this save is linked to (net/account.ts), or null: then the save lives on this device only. */
  account: AccountInfo | null;
}

export interface AccountInfo {
  email: string;
  /** The Google account's picture (shown when the profile picture is AVATAR_ACCOUNT). */
  photo: string | null;
  /** Server time of the cloud copy this save last matched (0 = never synced). */
  syncedAt: number;
  /** Changed since that sync (sent a few seconds after each change). */
  dirty: boolean;
}

/** A clean AccountInfo, or null. */
function cleanAccount(a: unknown): AccountInfo | null {
  if (!a || typeof a !== 'object') return null;
  const r = a as Record<string, unknown>;
  if (typeof r.email !== 'string') return null;
  return {
    email: r.email.slice(0, 120),
    photo: typeof r.photo === 'string' && /^https:\/\//.test(r.photo) ? r.photo : null,
    syncedAt: typeof r.syncedAt === 'number' && Number.isFinite(r.syncedAt) ? r.syncedAt : 0,
    dirty: r.dirty === true,
  };
}

export function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    playerName: randomName(),
    coins: 0,
    ownedCars: ['rookie'],
    selectedCar: 'rookie',
    carColors: { rookie: 0 },
    carVinyls: {},
    vinylsOwned: {},
    carNitro: {},
    carWheels: {},
    upgrades: { rookie: stockUpgrades() },
    campaign: { stars: new Array(CAMPAIGN_LENGTH).fill(0), passed: new Array(CAMPAIGN_LENGTH).fill(false) },
    bestLaps: {},
    ghosts: {},
    settings: { volume: 0.8, musicVolume: 0.7, sfxVolume: 1, muted: false, quality: 'high', autoQuality: true, autoAccelerate: false, camera: 'chase', showFps: false, decorations: true },
    stats: { races: 0, wins: 0, coinsEarned: 0 },
    profile: newProfile(),
    mp: { stats: { ...EMPTY_STATS }, pending: [], uid: null, log: emptyLog() },
    account: null,
  };
}

/** A name to start with (the player types over it on the profile card or the Multiplayer screen). */
export function randomName(): string {
  return `Racer${10 + Math.floor(Math.random() * 90)}`;
}

/**
 * The profile arrived after the player may have raced a lot: start it from the record they have (races, wins,
 * stars), so a veteran doesn't start at level 1. The titles that already count are marked seen (no flood of "new").
 */
function backfillProfile(s: SaveData): Profile {
  const p = newProfile();
  const stars = s.campaign.stars.reduce((a, m) => a + countStars(m), 0);
  p.career.races = s.stats.races;
  p.career.wins = s.stats.wins;
  p.career.podiums = s.stats.wins;
  p.xp = s.stats.races * 180 + s.stats.wins * 80 + stars * 40;
  p.seen = earnedTitles({ career: p.career, level: levelOf(p.xp).level, stars, mpWins: s.mp.stats.first });
  return p;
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
const MIGRATIONS: Record<number, Migration> = {
  // Upgrades arrived: the cars were bought when they were what is now fully upgraded, so owned cars stay maxed.
  1: (d) => {
    const owned = Array.isArray(d.ownedCars) ? (d.ownedCars as CarId[]) : ['rookie' as CarId];
    const upgrades: Partial<Record<CarId, CarUpgrades>> = {};
    for (const id of owned) if (CARS.some((c) => c.id === id)) upgrades[id] = maxUpgrades(id);
    return { ...d, version: 2, upgrades };
  },
};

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
  const mp = (out.mp ?? {}) as Partial<SaveData['mp']>;
  out.mp = {
    stats: cleanStats(mp.stats) ?? { ...EMPTY_STATS },
    pending: Array.isArray(mp.pending) ? mp.pending.filter((x): x is MpOutcome => x === 0 || x === 1 || x === 2 || x === 3) : [],
    uid: typeof mp.uid === 'string' ? mp.uid : null,
    log: cleanLog(mp.log),
  };
  out.account = cleanAccount(out.account);
  // Time-trial records only: race laps used to count too (other seeds = other hazards, slipstream, bumps), and their
  // times blocked time-trial records. A best lap stays only with a time-trial ghost of the same time.
  const ghosts = (out.ghosts ?? {}) as Record<string, GhostData>;
  const bests = (out.bestLaps ?? {}) as Record<string, number>;
  out.ghosts = {};
  out.bestLaps = {};
  for (const [track, g] of Object.entries(ghosts)) {
    const best = bests[track];
    if (!g || g.seed !== TIME_TRIAL_SEED || typeof best !== 'number' || Math.abs(g.lapTime - best) > 0.05) continue;
    // A standing-start ghost from the old 6 m grid would start 14 m ahead of the player (now SOLO_GRID_BACK back).
    if (g.progress.unwrapped < 0 && g.progress.unwrapped > -SOLO_GRID_BACK + 1) continue;
    // Recorded before free steering in loops or before the barrels left the pickup lines: the replay would leave its
    // line or hit a moved barrel. Downtown changed in neither.
    if (track !== 'downtown' && (g.physics ?? 1) < 3) continue;
    // Recorded before today's wall hits: kept if the lap still replays as a full lap (it never touched a wall).
    if ((g.physics ?? 1) < GHOST_PHYSICS) {
      if (!stillReplays(track, g)) continue;
      out.ghosts[track] = { ...g, physics: GHOST_PHYSICS };
      out.bestLaps[track] = best;
      continue;
    }
    out.ghosts[track] = g;
    out.bestLaps[track] = best;
  }
  out.campaign = {
    stars: Array.from({ length: CAMPAIGN_LENGTH }, (_, i) => out.campaign?.stars?.[i] ?? 0),
    passed: Array.from({ length: CAMPAIGN_LENGTH }, (_, i) => out.campaign?.passed?.[i] ?? false),
  };
  out.profile = cleanProfile(out.profile) ?? backfillProfile(out);
  // 'You' was the old singleplayer default; it is a real name now, shared with multiplayer.
  if (typeof out.playerName !== 'string' || !out.playerName.trim() || out.playerName === 'You') out.playerName = randomName();
  out.playerName = out.playerName.trim().slice(0, 16);
  out.ownedCars = out.ownedCars.filter((id, i, a) => CARS.some((c) => c.id === id) && a.indexOf(id) === i);
  if (!out.ownedCars.includes('rookie')) out.ownedCars.unshift('rookie');
  if (!out.ownedCars.includes(out.selectedCar)) out.selectedCar = 'rookie';
  const upg = (out.upgrades ?? {}) as Record<string, unknown>;
  out.upgrades = {};
  for (const id of out.ownedCars) out.upgrades[id] = cleanUpgrades(id, upg[id]);
  const vin = (out.carVinyls ?? {}) as Record<string, unknown>;
  const vown = (out.vinylsOwned ?? {}) as Record<string, unknown>;
  out.carVinyls = {};
  out.vinylsOwned = {};
  for (const c of CARS) {
    const list = Array.isArray(vown[c.id]) ? (vown[c.id] as unknown[]).map(cleanVinyl).filter((v, i, a) => v > 0 && a.indexOf(v) === i) : [];
    if (list.length) out.vinylsOwned[c.id] = list;
    const on = cleanVinyl(vin[c.id]);
    // Rank skins stay chosen even while locked (they come back with the rank); bought ones must be owned.
    if (on > 0 && (list.includes(on) || vinylsFor(c.id).includes(on) && vinylRank(on))) out.carVinyls[c.id] = on;
  }
  const nit = (out.carNitro ?? {}) as Record<string, unknown>;
  out.carNitro = {};
  for (const c of CARS) {
    const n = cleanNitro(nit[c.id]);
    if (n > 0) out.carNitro[c.id] = n;
  }
  const wh = (out.carWheels ?? {}) as Record<string, unknown>;
  out.carWheels = {};
  for (const c of CARS) {
    const w = cleanWheels(wh[c.id]);
    if (!isFactoryWheels(w)) out.carWheels[c.id] = w;
  }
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

/** A time-trial ghost replayed on its time-trial track (see `startTimeTrial`: forward, hazards 0.3, seed 7). */
function stillReplays(trackId: string, g: GhostData): boolean {
  try {
    const track = buildTrack(getTrackDef(trackId), { reversed: false, hazardDensity: 0.3, seed: TIME_TRIAL_SEED });
    return ghostReplays(g, track);
  } catch {
    return false;
  }
}
