import type { CarState } from '../car.js';
import type { Input } from '../input.js';
import { loopDelta, wrapS } from '../math.js';

/** Remote cars are drawn this far in the past, so there are usually two snapshots to interpolate between. */
export const INTERP_DELAY = 0.1;
/** Past the newest snapshot, keep moving the car forward at most this long, then hold it. */
export const MAX_EXTRAPOLATION = 0.25;
/** Car state is sent this many times per second (every 3rd 60 Hz tick). */
export const SEND_RATE = 20;

const F_NITRO = 1;
const F_DRIFT = 2;
const F_AIR = 4;
const F_FALL = 8;
const F_BLINK = 16;
const F_DRIFT_LEFT = 32;
const F_THROTTLE = 64;
const F_BRAKE = 128;
const F_TRICK_LEFT = 1024;
const TRICK_SHIFT = 8;

/** A car on the wire: [s, d, v, y, yawOffset, slip, steerVis, latAcc, trickT, fallTime, flags]. */
export type PackedCar = number[];

const r3 = (x: number): number => Math.round(x * 1000) / 1000;

export function packCar(c: CarState, input: Input): PackedCar {
  let f = 0;
  if (c.nitroActive) f |= F_NITRO;
  if (c.drifting) f |= F_DRIFT;
  if (c.driftDir < 0) f |= F_DRIFT_LEFT;
  if (c.airborne) f |= F_AIR;
  if (c.falling) f |= F_FALL;
  if (c.blink > 0) f |= F_BLINK;
  if (input.throttle > 0) f |= F_THROTTLE;
  if (input.brake > 0) f |= F_BRAKE;
  f |= (c.trick & 3) << TRICK_SHIFT;
  if (c.trickDir < 0) f |= F_TRICK_LEFT;
  return [r3(c.s), r3(c.d), r3(c.v), r3(c.y), r3(c.yawOffset), r3(c.slip), r3(c.steerVis), r3(c.latAcc), r3(c.trickT), r3(c.fallTime), f];
}

/** True if `p` looks like a PackedCar (it came off the network). */
export function isPackedCar(p: unknown): p is PackedCar {
  return Array.isArray(p) && p.length === 11 && p.every((x) => typeof x === 'number' && Number.isFinite(x));
}

function applyFlags(f: number, out: CarState, input: Input | null): void {
  out.nitroActive = (f & F_NITRO) !== 0;
  out.drifting = (f & F_DRIFT) !== 0;
  out.driftDir = out.drifting ? ((f & F_DRIFT_LEFT) !== 0 ? -1 : 1) : 0;
  out.airborne = (f & F_AIR) !== 0;
  out.falling = (f & F_FALL) !== 0;
  out.blink = (f & F_BLINK) !== 0 ? 0.3 : 0;
  out.trick = (f >> TRICK_SHIFT) & 3;
  out.trickDir = (f & F_TRICK_LEFT) !== 0 ? -1 : 1;
  if (input) {
    input.throttle = (f & F_THROTTLE) !== 0 ? 1 : 0;
    input.brake = (f & F_BRAKE) !== 0 ? 1 : 0;
  }
}

/**
 * Converts a peer's clock to ours. Each sample is (our receive time - their send time) = offset + delay;
 * the smallest one seen is the best estimate of the offset, and it creeps up slowly so clock drift heals.
 */
export class ClockSync {
  private offset = Infinity;
  private lastLocal = 0;

  observe(remoteT: number, localT: number): void {
    const sample = localT - remoteT;
    if (sample < this.offset) this.offset = sample;
    else if (this.lastLocal > 0) this.offset += Math.min(sample - this.offset, (localT - this.lastLocal) * 0.01);
    this.lastLocal = localT;
  }

  get ready(): boolean {
    return Number.isFinite(this.offset);
  }

  toLocal(remoteT: number): number {
    return remoteT + (Number.isFinite(this.offset) ? this.offset : 0);
  }
}

/** Recent snapshots of one remote car, in local time; renders it INTERP_DELAY in the past. */
export class SnapshotBuffer {
  private times: number[] = [];
  private cars: PackedCar[] = [];

  constructor(private readonly trackLength: number) {}

  get size(): number {
    return this.times.length;
  }

  get latest(): PackedCar | null {
    return this.cars[this.cars.length - 1] ?? null;
  }

  get latestTime(): number {
    return this.times[this.times.length - 1] ?? -Infinity;
  }

  push(t: number, car: PackedCar): void {
    // Drop stale or duplicate snapshots (messages are ordered per peer, but relayed ones can repeat).
    if (t <= this.latestTime) return;
    this.times.push(t);
    this.cars.push(car);
    while (this.times.length > 2 && this.times[1]! < t - 1) {
      this.times.shift();
      this.cars.shift();
    }
  }

  /** Writes the car as it was at local time `t` into `out` (and the throttle/brake into `input`). False if empty. */
  sample(t: number, out: CarState, input: Input | null = null): boolean {
    const n = this.times.length;
    if (n === 0) return false;
    const L = this.trackLength;
    const times = this.times;
    if (n === 1 || t <= times[0]!) {
      this.write(this.cars[t <= times[0]! ? 0 : n - 1]!, out, input);
      return true;
    }
    if (t >= times[n - 1]!) {
      // Extrapolate along the road at the last known speed, briefly.
      const last = this.cars[n - 1]!;
      this.write(last, out, input);
      const ahead = Math.min(t - times[n - 1]!, MAX_EXTRAPOLATION);
      if (!out.falling) out.s = wrapS(last[0]! + last[2]! * ahead, L);
      return true;
    }
    let i = n - 2;
    while (i > 0 && times[i]! > t) i--;
    const a = this.cars[i]!;
    const b = this.cars[i + 1]!;
    const k = (t - times[i]!) / Math.max(1e-6, times[i + 1]! - times[i]!);
    const lerp = (j: number): number => a[j]! + (b[j]! - a[j]!) * k;
    out.s = wrapS(a[0]! + loopDelta(a[0]!, b[0]!, L) * k, L);
    out.d = Math.abs(b[1]! - a[1]!) > 15 ? b[1]! : lerp(1); // wraps round a wall-ride tube's crown
    out.v = lerp(2);
    out.y = lerp(3);
    out.yawOffset = lerp(4);
    out.slip = lerp(5);
    out.steerVis = lerp(6);
    out.latAcc = lerp(7);
    out.trickT = b[8]! >= a[8]! ? lerp(8) : b[8]!;
    out.fallTime = b[9]!;
    applyFlags(b[10]!, out, input);
    return true;
  }

  private write(p: PackedCar, out: CarState, input: Input | null): void {
    out.s = p[0]!;
    out.d = p[1]!;
    out.v = p[2]!;
    out.y = p[3]!;
    out.yawOffset = p[4]!;
    out.slip = p[5]!;
    out.steerVis = p[6]!;
    out.latAcc = p[7]!;
    out.trickT = p[8]!;
    out.fallTime = p[9]!;
    applyFlags(p[10]!, out, input);
  }
}
