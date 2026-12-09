import { placeCar, stepCar, type CarState } from './car.js';
import type { CarStats } from './cars.js';
import { BOTTLE_NITRO, FALL_RESPAWN_TIME, MAX_NITRO, RESPAWN_BLINK } from './constants.js';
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

  /** Put the car back on the road at `toS`, standing still, and keep the bookkeeping consistent. */
  resetCar(car: CarState, toS: number): void {
    const nitro = car.nitro;
    this.unwrapped += loopDelta(car.s, toS, this.track.length);
    placeCar(car, toS, 0, 0);
    car.nitro = nitro;
    car.blink = RESPAWN_BLINK;
    car.boostTime = 0;
    car.draft = car.draftPeak = car.slingshot = 0;
    this.lastS = toS;
  }
}

/**
 * Where a car that fell at `s` comes back: the same spot, unless that is mid-feature
 * (gap, kicker, loop), in which case the run-up before it.
 */
export function safeRespawnS(track: Track, s: number): number {
  const L = track.length;
  for (const g of track.gaps) {
    const into = loopDelta(g.s0, s, L);
    if (into > -40 && into < g.s1 - g.s0 + 15) return wrapS(g.s0 - 110, L);
  }
  for (const l of track.loops) {
    const into = loopDelta(l.s0, s, L);
    if (into > -10 && into < l.s1 - l.s0 + 10) return wrapS(l.s0 - 90, L);
  }
  for (const r of track.rolls) {
    const into = loopDelta(r.s0, s, L);
    if (into > -10 && into < r.s1 - r.s0 + 10) return wrapS(r.s0 - 60, L);
  }
  for (const b of track.roadblocks) {
    const into = loopDelta(b.s, s, L);
    if (into > -10 && into < 8) return wrapS(b.s - 30, L);
  }
  for (const j of track.jumps) {
    const into = loopDelta(j.s - j.length, s, L);
    if (into > -5 && into < j.length + 40) return wrapS(j.s - j.length - 15, L);
  }
  return s;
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
  if (resetPressed) {
    progress.resetCar(car, progress.respawnS);
    result = DriveResult.RESET;
  } else if (car.falling && car.fallTime > FALL_RESPAWN_TIME) {
    progress.resetCar(car, safeRespawnS(track, car.fallS));
    result = DriveResult.RESET;
  }
  stepCar(car, input, track, stats, dt);
  progress.update(car.s);
  return result;
}

/** Within pickup reach of a track item (nitro bottle, catch-up box). */
export function pickupInReach(p: { s: number; d: number; y: number }, car: CarState, track: Track, lateral: number): boolean {
  return Math.abs(loopDelta(p.s, car.s, track.length)) < 2.2 && Math.abs(p.d - car.d) < lateral && Math.abs(p.y - 0.9 - car.y) < 2.2;
}

/** Nitro units for a pickup worth `seconds` of nitro in this car. */
export function pickupNitro(seconds: number, stats: CarStats): number {
  return Math.round((seconds * MAX_NITRO) / stats.nitroSeconds);
}

/**
 * Nitro bottles: takes every untaken bottle in reach (marks `taken`, fills the tank) and returns the indices. Shared by
 * the race session and ghost replays, so a ghost collects the same bottles as the lap it recorded (without them it
 * ran out of nitro where the lap had fired it and drifted off its line, up to 200 m by the end of a lap).
 */
export function collectBottles(car: CarState, track: Track, taken: Uint8Array, stats: CarStats): number[] {
  const got: number[] = [];
  const bottles = track.bottles;
  for (let i = 0; i < bottles.length; i++) {
    if (taken[i] || !pickupInReach(bottles[i]!, car, track, 1.4)) continue;
    taken[i] = 1;
    car.nitro = Math.min(MAX_NITRO, car.nitro + pickupNitro(BOTTLE_NITRO, stats));
    got.push(i);
  }
  return got;
}

export function wrapTrackS(track: Track, s: number): number {
  return wrapS(s, track.length);
}
