import * as K from './constants.js';
import type { CarStats } from './cars.js';
import type { Input } from './input.js';
import { clamp, loopDelta, wrapS } from './math.js';
import { createSample, hasSurface, sampleTrack, surfaceHeight, TrackFlag, type Track } from './track/track.js';

/** Bit flags raised by a step; consumers (audio, particles, camera) react to them. */
export const CarEvent = {
  WALL: 1,
  LAND_GOOD: 2,
  LAND_BAD: 4,
  TAKEOFF: 8,
  BOOST_PAD: 16,
  TRICK_DONE: 32,
  HAZARD: 64,
  FELL: 128,
  DRIFT_BOOST: 256,
  LOOP_ASSIST: 512,
  TRICK_START: 1024,
} as const;

export const TrickKind = { NONE: 0, SPIN: 1, ROLL: 2 } as const;

export interface CarState {
  /** Distance along the track, [0, length). */
  s: number;
  /** Lateral offset, positive to the right. */
  d: number;
  /** Forward speed, m/s. */
  v: number;
  /** Lateral velocity, m/s. */
  vd: number;
  /** Height above the base spline (includes kicker ramps). */
  y: number;
  vy: number;
  /** Heading relative to the track tangent, radians (positive = nose right). */
  yawOffset: number;
  nitro: number;
  nitroActive: boolean;
  drifting: boolean;
  driftDir: number;
  driftTime: number;
  airborne: boolean;
  airTime: number;
  falling: boolean;
  fallTime: number;
  boostTime: number;
  slowTime: number;
  hazardCooldown: number;
  trick: number;
  trickDir: number;
  trickT: number;
  pendingTricks: number;
  tricksLanded: number;
  trickHeld: boolean;
  resetHeld: boolean;
  lastPad: number;
  /** Seconds of respawn blink remaining (visual only). */
  blink: number;
  /** Smoothed steer for visuals (wheel angle, body roll). */
  steerVis: number;
  /** Lateral acceleration felt this step, for camera roll and body lean. */
  latAcc: number;
  /** Events raised during the last step (CarEvent bits). */
  events: number;
  /** Magnitude for the strongest event (impact speed, air time...). */
  eventStrength: number;
}

export function createCarState(): CarState {
  return {
    s: 0, d: 0, v: 0, vd: 0, y: 0, vy: 0, yawOffset: 0,
    nitro: 0, nitroActive: false, drifting: false, driftDir: 0, driftTime: 0,
    airborne: false, airTime: 0, falling: false, fallTime: 0,
    boostTime: 0, slowTime: 0, hazardCooldown: 0,
    trick: 0, trickDir: 1, trickT: 0, pendingTricks: 0, tricksLanded: 0, trickHeld: false, resetHeld: false,
    lastPad: -1, blink: 0, steerVis: 0, latAcc: 0, events: 0, eventStrength: 0,
  };
}

export function copyCarState(o: CarState, a: CarState): CarState {
  return Object.assign(o, a);
}

/** Put a car on the track surface at (s, d), stationary or rolling. */
export function placeCar(c: CarState, s: number, d: number, v = 0): void {
  c.s = s;
  c.d = d;
  c.v = v;
  c.vd = 0;
  c.y = 0;
  c.vy = 0;
  c.yawOffset = 0;
  c.drifting = false;
  c.driftTime = 0;
  c.airborne = false;
  c.airTime = 0;
  c.falling = false;
  c.fallTime = 0;
  c.trick = 0;
  c.trickT = 0;
  c.pendingTricks = 0;
  c.slowTime = 0;
  c.lastPad = -1;
  c.nitroActive = false;
}

const S = createSample();

function minLoopSpeed(curvU: number): number {
  return Math.sqrt(K.GRAVITY / Math.max(curvU, 0.01)) * K.LOOP_MIN_SPEED_FACTOR;
}

/**
 * Advance one car by dt. Deterministic: depends only on its arguments.
 * Mutates and returns `c` (zero allocation in the hot loop).
 */
export function stepCar(c: CarState, input: Input, track: Track, stats: CarStats, dt: number): CarState {
  c.events = 0;
  c.eventStrength = 0;
  const L = track.length;
  sampleTrack(track, c.s, S);

  // Timers
  if (c.boostTime > 0) c.boostTime = Math.max(0, c.boostTime - dt);
  if (c.slowTime > 0) c.slowTime = Math.max(0, c.slowTime - dt);
  if (c.hazardCooldown > 0) c.hazardCooldown -= dt;
  if (c.blink > 0) c.blink = Math.max(0, c.blink - dt);
  c.steerVis += (input.steer - c.steerVis) * Math.min(1, 10 * dt);

  // ---- Longitudinal ------------------------------------------------------
  let top = stats.topSpeed;
  let acc = stats.accel;
  if (c.slowTime > 0) top *= 0.72;
  if (c.boostTime > 0) {
    top += K.BOOST_SPEED;
    acc += K.BOOST_ACCEL;
  }
  c.nitroActive = input.nitro && c.nitro > 0.5 && !c.falling;
  if (c.nitroActive) {
    top += K.NITRO_SPEED;
    acc += K.NITRO_ACCEL;
    c.nitro = Math.max(0, c.nitro - (K.MAX_NITRO / stats.nitroSeconds) * dt);
  }

  if (!c.airborne) {
    let thr = input.throttle;
    if (c.nitroActive || c.boostTime > 0) thr = Math.max(thr, 1);
    if (thr > 0 && c.v < top) {
      const r = Math.max(0, c.v) / top;
      c.v += acc * thr * (1 - r * r) * dt;
      if (c.v > top) c.v = top;
    }
    if (input.brake > 0) {
      if (c.v > 0.5) c.v -= K.BRAKE_DECEL * input.brake * dt;
      else c.v = Math.max(-K.REVERSE_MAX, c.v - 8 * input.brake * dt);
    } else if (thr <= 0) {
      const drag = (K.COAST_DRAG + Math.abs(c.v) * 0.035) * dt;
      c.v = Math.abs(c.v) <= drag ? 0 : c.v - Math.sign(c.v) * drag;
    }
    if (c.v > top) c.v -= (c.v - top) * Math.min(1, 1.2 * dt);
    if (c.drifting) c.v -= c.v * 0.05 * dt;
  } else {
    c.v -= c.v * 0.01 * dt;
  }

  // ---- Lateral -----------------------------------------------------------
  const av = Math.abs(c.v);
  let latAcc = 0;
  if (!c.airborne) {
    const authority = (12 + av * 0.3) * stats.handling;
    let steerEff = input.steer;
    let centK = K.CENTRIFUGAL_K;
    let grip = K.LATERAL_GRIP;
    if (c.drifting) {
      // Drifting tightens the line: less outward push, extra pull to the inside.
      steerEff = c.driftDir * 0.5 + input.steer * 0.65;
      centK *= 0.5;
      grip *= 0.55;
    }
    const speedSteer = Math.min(1, av / 6);
    const steerAcc = steerEff * authority * speedSteer * (c.v < 0 ? -1 : 1);
    const centrifugal = -centK * c.v * c.v * S.curvR;
    const bankPull = -K.GRAVITY * S.ry * K.BANK_GRAVITY_K;
    latAcc = steerAcc + centrifugal + bankPull;
    c.vd += latAcc * dt;
    c.vd -= c.vd * Math.min(1, grip * dt);
  } else if (!c.falling) {
    c.vd += input.steer * 3 * dt;
    c.vd -= c.vd * 0.4 * dt;
  }
  c.latAcc = latAcc;
  c.d += c.vd * dt;

  // ---- Progress along the rail (inside line is shorter) -------------------
  const denom = clamp(1 - S.curvR * c.d, 0.6, 1.4);
  c.s = wrapS(c.s + (c.v / denom) * dt, L);
  sampleTrack(track, c.s, S);

  // ---- Edges -------------------------------------------------------------
  const halfW = S.width / 2 - K.CAR_HALF_WIDTH;
  if (!c.falling && Math.abs(c.d) > halfW) {
    if (S.flags & TrackFlag.OPEN_EDGE && !c.airborne) {
      c.falling = true;
      c.airborne = true;
      c.drifting = false;
      c.vy = Math.min(c.vy, 0);
    } else if (!c.airborne || c.y < 1.5) {
      const impact = Math.abs(c.vd);
      c.d = Math.sign(c.d) * halfW;
      const loss = Math.min(0.22, impact * 0.018) / stats.mass;
      c.v *= 1 - loss - 0.25 * dt;
      c.vd = -Math.sign(c.d) * Math.min(impact * 0.3, 3);
      c.events |= CarEvent.WALL;
      c.eventStrength = Math.max(c.eventStrength, impact);
      if (c.drifting && impact > 6) c.drifting = false;
    }
  }

  // ---- Vertical ----------------------------------------------------------
  const inLoop = (S.flags & TrackFlag.LOOP) !== 0;
  if (inLoop && !c.airborne) {
    const minV = minLoopSpeed(S.curvU);
    if (c.v < minV) {
      c.v = minV;
      c.events |= CarEvent.LOOP_ASSIST;
    }
  }
  const surface = c.falling || !hasSurface(track, c.s) ? -Infinity : surfaceHeight(track, c.s);
  // Acceleration away from the surface in the track frame: gravity plus the curving rail.
  const normalAcc = -K.GRAVITY * S.uy - c.v * c.v * S.curvU;

  if (!c.airborne) {
    if (surface === -Infinity) {
      c.airborne = true;
      c.events |= CarEvent.TAKEOFF;
    } else if (surface < c.y - 0.35) {
      // Left a kicker lip: launch with the ramp's vertical speed.
      c.airborne = true;
      c.events |= CarEvent.TAKEOFF;
      c.eventStrength = Math.max(c.eventStrength, c.vy);
    } else if (!inLoop && normalAcc > 6 && c.v > 25) {
      // Cresting too fast: the car lifts off.
      c.airborne = true;
      c.vy = 0.5;
      c.events |= CarEvent.TAKEOFF;
    } else {
      c.vy = (surface - c.y) / dt;
      c.y = surface;
      if (c.vy < 0) c.vy = 0;
    }
    if (c.airborne) {
      c.airTime = 0;
      c.pendingTricks = 0;
      if (c.drifting) c.drifting = false;
    }
  }
  if (c.airborne) {
    c.vy += normalAcc * dt;
    c.y += c.vy * dt;
    c.airTime += dt;
    if (!c.falling) c.nitro += K.AIR_NITRO_PER_S * dt;
    if (!c.falling && surface === -Infinity && c.y < -2.5) c.falling = true;
    if (c.falling) {
      c.fallTime += dt;
      if (c.fallTime < dt * 1.5) c.events |= CarEvent.FELL;
    } else if (c.y <= surface) {
      land(c, surface);
    }
  }

  // ---- Heading -----------------------------------------------------------
  if (!c.airborne) {
    let target = Math.atan2(c.vd, Math.max(av, 6));
    if (c.drifting) target += c.driftDir * 0.48 + input.steer * 0.12;
    if (c.v < 0) target = -target;
    c.yawOffset += (target - c.yawOffset) * Math.min(1, 8 * dt);
  } else if (!c.falling) {
    c.yawOffset += input.steer * 1.4 * dt;
    c.yawOffset = clamp(c.yawOffset, -1.2, 1.2);
  }

  // ---- Drift -------------------------------------------------------------
  if (!c.airborne) {
    if (!c.drifting && input.drift && Math.abs(input.steer) > 0.3 && c.v > K.DRIFT_MIN_SPEED) {
      c.drifting = true;
      c.driftDir = Math.sign(input.steer);
      c.driftTime = 0;
    }
    if (c.drifting) {
      c.driftTime += dt;
      c.nitro += K.DRIFT_NITRO_PER_S * dt;
      if (!input.drift || c.v < 12) {
        if (c.driftTime > 0.8) {
          c.boostTime = Math.max(c.boostTime, 0.35 + Math.min(c.driftTime, 3) * 0.15);
          c.events |= CarEvent.DRIFT_BOOST;
        }
        c.drifting = false;
      }
    }
  }

  // ---- Tricks ------------------------------------------------------------
  const trickPressed = input.trick && !c.trickHeld;
  c.trickHeld = input.trick;
  if (c.airborne && !c.falling && trickPressed && c.trick === TrickKind.NONE) {
    c.trick = Math.abs(input.steer) > 0.3 ? TrickKind.ROLL : TrickKind.SPIN;
    c.trickDir = input.steer < -0.3 ? -1 : 1;
    c.trickT = 0;
    c.events |= CarEvent.TRICK_START;
  }
  if (c.trick !== TrickKind.NONE) {
    c.trickT += dt / K.TRICK_DURATION;
    if (c.trickT >= 1) {
      c.trick = TrickKind.NONE;
      c.trickT = 0;
      c.pendingTricks++;
    }
  }

  // ---- Boost pads ----------------------------------------------------------
  if (!c.airborne) {
    const pads = track.boosts;
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i]!;
      const into = loopDelta(p.s, c.s, L);
      if (into > -1 && into < 6 && Math.abs(c.d - p.d) < p.w / 2 + 0.8 && c.lastPad !== i) {
        c.lastPad = i;
        c.boostTime = Math.max(c.boostTime, K.BOOST_PAD_TIME);
        c.nitro += K.BOOST_PAD_NITRO;
        c.events |= CarEvent.BOOST_PAD;
      }
    }
    if (c.lastPad >= 0 && Math.abs(loopDelta(pads[c.lastPad]!.s, c.s, L)) > 30) c.lastPad = -1;
  }

  // ---- Hazards -------------------------------------------------------------
  if (c.hazardCooldown <= 0 && c.y < 1.4 && !c.falling) {
    const hz = track.hazards;
    for (let i = 0; i < hz.length; i++) {
      const h = hz[i]!;
      if (Math.abs(loopDelta(h.s, c.s, L)) < 1.8 && Math.abs(c.d - h.d) < 1.6) {
        c.v *= 1 - 0.38 / stats.mass;
        c.vd += (c.d >= h.d ? 1 : -1) * 7;
        c.hazardCooldown = 0.6;
        c.slowTime = Math.max(c.slowTime, 0.3);
        c.events |= CarEvent.HAZARD;
        c.drifting = false;
        break;
      }
    }
  }

  if (c.nitro > K.MAX_NITRO) c.nitro = K.MAX_NITRO;
  return c;
}

function land(c: CarState, surface: number): void {
  const midTrick = c.trick !== TrickKind.NONE;
  const aligned = Math.abs(c.yawOffset) < 0.35;
  c.eventStrength = Math.max(c.eventStrength, -c.vy);
  if (!midTrick && aligned) {
    if (c.airTime > 0.45) c.boostTime = Math.max(c.boostTime, 0.6);
    c.events |= CarEvent.LAND_GOOD;
    if (c.pendingTricks > 0) {
      c.tricksLanded += c.pendingTricks;
      c.nitro += K.TRICK_NITRO * c.pendingTricks;
      c.events |= CarEvent.TRICK_DONE;
    }
  } else {
    c.slowTime = Math.max(c.slowTime, 0.9);
    c.v *= 0.82;
    c.events |= CarEvent.LAND_BAD;
  }
  c.y = surface;
  c.vy = 0;
  c.airborne = false;
  c.airTime = 0;
  c.trick = TrickKind.NONE;
  c.trickT = 0;
  c.pendingTricks = 0;
  c.yawOffset *= 0.3;
}
