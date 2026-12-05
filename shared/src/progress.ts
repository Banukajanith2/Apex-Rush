import { placeCar, stepCar, type CarState } from './car.js';
import type { CarStats } from './cars.js';
import { FALL_RESPAWN_TIME, RESPAWN_BLINK } from './constants.js';
import type { Input } from './input.js';
import { loopDelta, wrapS } from './math.js';
import type { Track } from './track/track.js';

export interface ProgressSnapshot {
  lastS: number;
  unwrapped: number;
  lap: number;
  nextCheckpoint: number;
  respawnS: number;
  respawnUnwrapped: number;
}

/** Lap and checkpoint bookkeeping for one racer. */
export class RacerProgress {
  /** Distance travelled since the start line (negative on the grid). */
  unwrapped = 0;
  /** Completed laps. */
  lap = 0;
  nextCheckpoint = 0;
  /** Track s of the last respawn point. */
  respawnS = 0;
  respawnUnwrapped = 0;
  private lastS = 0;
  /** Set during update(): 1 when a lap was completed, 2 when a checkpoint was passed. */
  crossed = 0;

  constructor(private readonly track: Track) {}

  init(s: number): void {
    this.lastS = s;
    this.unwrapped = loopDelta(0, s, this.track.length);
    this.lap = 0;
    this.nextCheckpoint = 0;
    this.respawnS = s;
    this.respawnUnwrapped = this.unwrapped;
  }

  /** Restore bookkeeping from a snapshot (ghost replay starts mid-race). */
  snapshot(): ProgressSnapshot {
    return {
      lastS: this.lastS,
      unwrapped: this.unwrapped,
      lap: this.lap,
      nextCheckpoint: this.nextCheckpoint,
      respawnS: this.respawnS,
      respawnUnwrapped: this.respawnUnwrapped,
    };
  }

  restore(p: ProgressSnapshot): void {
    this.lastS = p.lastS;
    this.unwrapped = p.unwrapped;
    this.lap = p.lap;
    this.nextCheckpoint = p.nextCheckpoint;
    this.respawnS = p.respawnS;
    this.respawnUnwrapped = p.respawnUnwrapped;
  }

  update(s: number): void {
    const L = this.track.length;
    this.crossed = 0;
    this.unwrapped += loopDelta(this.lastS, s, L);
    this.lastS = s;
    const cps = this.track.checkpoints;
    const base = this.lap * L;
    while (this.nextCheckpoint < cps.length && this.unwrapped >= base + cps[this.nextCheckpoint]!) {
      this.respawnS = cps[this.nextCheckpoint]!;
      this.respawnUnwrapped = base + this.respawnS;
      this.nextCheckpoint++;
      this.crossed = 2;
    }
    if (this.nextCheckpoint >= cps.length && this.unwrapped >= base + L) {
      this.lap++;
      this.nextCheckpoint = 0;
      this.respawnS = 0;
      this.respawnUnwrapped = this.lap * L;
      this.crossed = 1;
    }
  }

  /** Move the car back to the last checkpoint. */
  resetCar(car: CarState): void {
    const nitro = car.nitro;
    placeCar(car, this.respawnS, 0, 18);
    car.nitro = nitro;
    car.blink = RESPAWN_BLINK;
    car.boostTime = 0;
    this.lastS = this.respawnS;
    this.unwrapped = this.respawnUnwrapped;
  }
}

export const DriveResult = { NONE: 0, RESET: 1 } as const;

/**
 * One fixed tick for one car: reset handling, auto-respawn after a fall, physics, progress.
 * Shared by the race session and ghost replay so both behave identically.
 */
export function driveTick(car: CarState, progress: RacerProgress, input: Input, track: Track, stats: CarStats, dt: number): number {
  let result: number = DriveResult.NONE;
  const resetPressed = input.reset && !car.resetHeld;
  car.resetHeld = input.reset;
  if (resetPressed || (car.falling && car.fallTime > FALL_RESPAWN_TIME)) {
    progress.resetCar(car);
    result = DriveResult.RESET;
  }
  stepCar(car, input, track, stats, dt);
  progress.update(car.s);
  return result;
}

export function wrapTrackS(track: Track, s: number): number {
  return wrapS(s, track.length);
}
