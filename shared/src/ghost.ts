import { copyCarState, createCarState, type CarState } from './car.js';
import { carStats, cleanUpgrades, type CarId, type CarStats, type CarUpgrades } from './cars.js';
import { SIM_DT } from './constants.js';
import { createInput, decodeFrame, encodeFrame, type Input } from './input.js';
import { RacerProgress, collectBottles, driveTick, type ProgressSnapshot } from './progress.js';
import type { Track } from './track/track.js';

/** Time trials always run on this seed (it places the hazards), so their ghosts replay on the same track. */
export const TIME_TRIAL_SEED = 7;

/**
 * Bumped when a physics or track change makes old recordings replay off their line. 2: cars steer freely in loops
 * (Neon). 3: barrels moved out of the coin and bottle lines (all tracks but Downtown, where none moved). 2026-12-09.
 * 4: wall hits cost speed by angle and speed and the car swings round over time (2026-12-09): a lap that never
 * touched a wall replays the same, so older ghosts are checked with `ghostReplays` instead of being dropped.
 * 5: side kickers fill the outer lane, perfect landings pay nitro, a car flying over the barrier goes off (2026-12-09); checked the same way.
 * 6: a flying car ignores the barrier above its top and goes off only if it comes down to the barrier's height outside
 *    it (2026-12-10); checked the same way.
 */
export const GHOST_PHYSICS = 7;

/** A recorded lap: the state at the lap start plus the input stream. Replayed through stepCar. */
export interface GhostData {
  version: 1;
  trackId: string;
  carId: CarId;
  /** The car's upgrades when the lap was set; missing in ghosts from before upgrades (those were fully upgraded). */
  upgrades?: CarUpgrades;
  color: number;
  seed: number;
  /** GHOST_PHYSICS when recorded; missing = 1. */
  physics?: number;
  /** Lap time in seconds (ticks * SIM_DT). */
  lapTime: number;
  start: CarState;
  progress: ProgressSnapshot;
  /** Base64 of 2 bytes per tick. */
  frames: string;
}

export class GhostRecorder {
  private buf = new Uint8Array(2 * 60 * 240);
  private n = 0;
  private start: CarState = createCarState();
  private progress: ProgressSnapshot | null = null;

  begin(car: CarState, progress: RacerProgress): void {
    this.n = 0;
    copyCarState(this.start, car);
    this.start.events = 0;
    this.progress = progress.snapshot();
  }

  get recording(): boolean {
    return this.progress !== null;
  }

  push(input: Input): void {
    if (!this.progress) return;
    if (this.n * 2 + 2 > this.buf.length) {
      const nb = new Uint8Array(this.buf.length * 2);
      nb.set(this.buf);
      this.buf = nb;
    }
    encodeFrame(input, this.buf, this.n * 2);
    this.n++;
  }

  finish(trackId: string, carId: CarId, color: number, seed: number, upgrades?: CarUpgrades): GhostData | null {
    if (!this.progress) return null;
    return {
      version: 1,
      trackId,
      carId,
      ...(upgrades ? { upgrades: { ...upgrades } } : {}),
      color,
      seed,
      physics: GHOST_PHYSICS,
      lapTime: this.n * SIM_DT,
      start: { ...this.start },
      progress: { ...this.progress },
      frames: toBase64(this.buf.subarray(0, this.n * 2)),
    };
  }
}

export class GhostPlayer {
  readonly car: CarState = createCarState();
  readonly prev: CarState = createCarState();
  private readonly frames: Uint8Array;
  private readonly progress: RacerProgress;
  private readonly stats: CarStats;
  private readonly input = createInput();
  private readonly bottles: Uint8Array;
  private i = 0;

  constructor(readonly data: GhostData, private readonly track: Track) {
    this.frames = fromBase64(data.frames);
    this.progress = new RacerProgress(track);
    this.stats = carStats(data.carId, false, data.upgrades ? cleanUpgrades(data.carId, data.upgrades) : undefined);
    this.bottles = new Uint8Array(track.bottles.length);
    this.restart();
  }

  get frameCount(): number {
    return this.frames.length / 2;
  }

  /** Distance driven since this ghost's lap started. */
  get distance(): number {
    return this.progress.unwrapped - this.data.progress.lap * this.track.length;
  }

  /** Recorded from a standing start on the grid (lap 1), not a flying lap from the line. */
  get standingStart(): boolean {
    return this.data.progress.unwrapped < 0;
  }

  get done(): boolean {
    return this.i >= this.frameCount;
  }

  restart(): void {
    copyCarState(this.car, this.data.start);
    copyCarState(this.prev, this.car);
    this.progress.restore(this.data.progress);
    // Every lap starts with all bottles in place (the race resets them at the line).
    this.bottles.fill(0);
    this.i = 0;
  }

  tick(): void {
    copyCarState(this.prev, this.car);
    if (this.done) return;
    decodeFrame(this.frames, this.i * 2, this.input);
    driveTick(this.car, this.progress, this.input, this.track, this.stats, SIM_DT);
    // Same pickups as the live car (the session collects them after the move, not while falling).
    if (!this.car.falling) collectBottles(this.car, this.track, this.bottles, this.stats);
    this.i++;
  }
}

/**
 * Whether a recorded lap still replays as a full lap with today's physics: the replay crosses the line on its
 * last frame, not before and not short of it (a physics change that touched the lap sends it off its line).
 */
export function ghostReplays(data: GhostData, track: Track): boolean {
  const p = new GhostPlayer(data, track);
  const L = track.length;
  let prev = p.distance;
  while (!p.done) {
    p.tick();
    if (p.car.falling) return false;
    const d = p.distance;
    if (!p.done && d >= L) return false; // finished early
    if (p.done) return prev < L && d >= L - 0.05;
    prev = d;
  }
  return false;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function toBase64(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + B64[(n >> 6) & 63]! + B64[n & 63]!;
  }
  const rem = bytes.length - i;
  if (rem === 1) {
    const n = bytes[i]! << 16;
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + '==';
  } else if (rem === 2) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8);
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + B64[(n >> 6) & 63]! + '=';
  }
  return out;
}

export function fromBase64(s: string): Uint8Array {
  const clean = s.replace(/=+$/, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64.indexOf(clean[i]!);
    const b = B64.indexOf(clean[i + 1] ?? 'A');
    const c = i + 2 < clean.length ? B64.indexOf(clean[i + 2]!) : 0;
    const d = i + 3 < clean.length ? B64.indexOf(clean[i + 3]!) : 0;
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    if (o < out.length) out[o++] = (n >> 16) & 255;
    if (o < out.length) out[o++] = (n >> 8) & 255;
    if (o < out.length) out[o++] = n & 255;
  }
  return out;
}
