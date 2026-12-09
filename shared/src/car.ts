import * as K from './constants.js';
import type { CarStats } from './cars.js';
import type { Input } from './input.js';
import { clamp, loopDelta, wrapS } from './math.js';
import { TUBE_RAMP_W, TUBE_WALKWAY, tubeHalfLen, tubeJoin, tubePoint, tubeRampK, tubeReach, type TubePoint } from './track/tube.js';
import { createSample, hasSurface, rampFlank, ROADBLOCK, sampleTrack, surfaceHeight, TrackFlag, type Track } from './track/track.js';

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
  BUMP: 2048,
  /** Pulled out of a slipstream: the slingshot started. */
  SLINGSHOT: 4096,
  /** Rode a wall-ride tube's wall over the crown (a full barrel roll). */
  WALL_RIDE: 8192,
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
  /** Wall-ride tube: back on the road since the last roll over the crown (the next one pays again). */
  tubeArmed: boolean;
  trickHeld: boolean;
  resetHeld: boolean;
  lastPad: number;
  /** Visual body slip angle while drifting. */
  slip: number;
  /** Track s where the car left the road (respawn point after a fall). */
  fallS: number;
  /** Seconds of respawn blink remaining (visual only). */
  blink: number;
  /** Smoothed steer for visuals (wheel angle, body roll). */
  steerVis: number;
  /** Lateral acceleration felt this step, for camera roll and body lean. */
  latAcc: number;
  /** Slipstream wanted this step, 0-1 (set by the race session from the cars ahead). */
  draftTarget: number;
  /** The car being drafted: its speed (towing target, m/s), the gap to it (m) and its lateral offset. */
  draftSpeed: number;
  draftGap: number;
  draftD: number;
  /** Slipstream felt, 0-1: builds towards draftTarget over DRAFT_BUILD seconds. */
  draft: number;
  /** Strongest draft of the current tow (a gradual pull-out lowers `draft` before the car is out). */
  draftPeak: number;
  /** Seconds of slingshot left after pulling out of a slipstream. */
  slingshot: number;
  /** Strength of the current draft and slingshot, 0-1: smaller for a car faster than the one it follows. */
  towPower: number;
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
    trick: 0, trickDir: 1, trickT: 0, pendingTricks: 0, tricksLanded: 0, tubeArmed: true, trickHeld: false, resetHeld: false,
    lastPad: -1, slip: 0, fallS: 0, blink: 0, steerVis: 0, latAcc: 0, draftTarget: 0, draftSpeed: 0, draftGap: 0, draftD: 0, draft: 0, draftPeak: 0, slingshot: 0, towPower: 1, events: 0, eventStrength: 0,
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
  c.slip = 0;
}

/** Max heading change rate (rad/s) at speed v: tighter at low speed, wider at high speed. */
export function maxYawRate(v: number, stats: CarStats): number {
  return stats.handling * Math.min(2.4, v / (20 + v * 0.55));
}

function startFall(c: CarState, hop: number): void {
  c.falling = true;
  c.airborne = true;
  c.drifting = false;
  c.fallS = c.s;
  c.fallTime = 0;
  c.vy = Math.max(Math.min(c.vy, 0), hop);
  c.events |= CarEvent.FELL;
}

const S = createSample();
const _tp: TubePoint = { x: 0, y: 0, a: 0 };
/** Up a wall ride's vault (or a support ramp): where the car sits on the cross section, or null on the floor. */
function wallPoint(track: Track, s: number, hw: number, d: number): TubePoint | null {
  if (Math.abs(d) <= hw + TUBE_WALKWAY - TUBE_RAMP_W) return null;
  tubePoint(hw, tubeRampK(track, s, d < 0 ? -1 : 1), d, _tp);
  return _tp.a === 0 ? null : _tp;
}
/** Coming down the vault where there is no ramp, a car this far up it (m) drops off onto the road. */
const WALL_DROP = 1.2;
/** A support ramp takes a car up onto the vault only where it is at least this tall (strength 0..1). */
const RAMP_CLIMB = 0.5;

function minLoopSpeed(curvU: number): number {
  return Math.sqrt(K.GRAVITY / Math.max(curvU, 0.01)) * K.LOOP_MIN_SPEED_FACTOR;
}

/**
 * Advance one car by dt. Deterministic: depends only on its arguments.
 * Mutates and returns `c` (zero allocation in the hot loop).
 */
/**
 * Ends a drift and pays its charge into the nitro bar (DRIFT_NITRO_PER_S for its length, up to 5 s). The bar
 * never fills mid-drift; a crash, takeoff or hazard that cuts a drift short still pays what it earned.
 */
function endDrift(c: CarState): void {
  if (!c.drifting) return;
  c.nitro = Math.min(K.MAX_NITRO, c.nitro + K.DRIFT_NITRO_PER_S * Math.min(c.driftTime, 5));
  c.drifting = false;
}

export function stepCar(c: CarState, input: Input, track: Track, stats: CarStats, dt: number): CarState {
  c.events = 0;
  c.eventStrength = 0;
  const L = track.length;
  const startS = c.s;
  sampleTrack(track, c.s, S);

  // Timers
  if (c.boostTime > 0) c.boostTime = Math.max(0, c.boostTime - dt);
  if (c.slowTime > 0) c.slowTime = Math.max(0, c.slowTime - dt);
  if (c.hazardCooldown > 0) c.hazardCooldown -= dt;
  if (c.blink > 0) c.blink = Math.max(0, c.blink - dt);
  c.steerVis += (input.steer - c.steerVis) * Math.min(1, 10 * dt);

  // ---- Slipstream ------------------------------------------------------------
  // The race session sets draftTarget from the car ahead. The draft builds over DRAFT_BUILD and drops quickly;
  // dropping out of a strong draft (pulling out to pass, or the car ahead getting away) starts the slingshot.
  const draftTarget = c.falling || c.airborne ? 0 : c.draftTarget;
  // Kept through the slingshot: it is as strong as the draft that started it.
  if (draftTarget > 0) c.towPower = clamp(1 - (stats.topSpeed - c.draftSpeed) / K.DRAFT_FASTER_SPAN, K.DRAFT_FASTER_MIN, 1);
  if (draftTarget >= c.draft) c.draft = Math.min(draftTarget, c.draft + dt / K.DRAFT_BUILD);
  else c.draft = Math.max(draftTarget, c.draft - dt / 0.2);
  if (draftTarget >= 0.05) c.draftPeak = Math.max(c.draftPeak, c.draft);
  else {
    // Out of the wake: a tow that got past half strength ends in a slingshot.
    if (c.draftPeak > 0.5 && !c.falling) {
      c.slingshot = K.SLINGSHOT_TIME;
      c.events |= CarEvent.SLINGSHOT;
    }
    c.draftPeak = 0;
  }
  if (c.slingshot > 0) c.slingshot = c.falling ? 0 : Math.max(0, c.slingshot - dt);
  // Extra top speed, m/s: the draft or the fading slingshot, whichever is bigger.
  const tow = Math.max(c.draft * K.DRAFT_SPEED, (c.slingshot / K.SLINGSHOT_TIME) * K.SLINGSHOT_SPEED) * c.towPower;
  if (c.draft > 0) c.nitro += ((K.DRAFT_NITRO_PER_S * K.MAX_NITRO) / stats.nitroSeconds) * c.draft * c.towPower * dt;

  // ---- Longitudinal ------------------------------------------------------
  // Towing: in the draft of a faster car, our base becomes its speed (up to DRAFT_TOW_MAX over our own top).
  const towBase = c.draft > 0 ? Math.max(0, Math.min(c.draftSpeed, stats.topSpeed * (1 + K.DRAFT_TOW_MAX)) - stats.topSpeed) * c.draft : 0;
  let top = stats.topSpeed + towBase + tow;
  let acc = stats.accel + (tow / K.DRAFT_SPEED) * K.DRAFT_ACCEL;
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
      // A drift holds the speed it started with for the first second (the throttle adds nothing), then a long,
      // held drift slowly picks up: the throttle's push ramps to 30% by 3 s. Nitro and boost pads push as usual.
      const grip = c.drifting && !c.nitroActive && c.boostTime <= 0 ? clamp((c.driftTime - 1) / 2, 0, 1) * 0.3 : 1;
      c.v += acc * thr * grip * (1 - r * r) * dt;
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
  } else {
    c.v -= c.v * 0.01 * dt;
  }

  // ---- Heading and lateral motion --------------------------------------------
  // No steering assist: yawOffset is the car's heading relative to the road. With no input the car
  // keeps its world heading, so in a bend the road turns away beneath it and it drifts to the outside.
  const av = Math.abs(c.v);
  const inLoopNow = (S.flags & TrackFlag.LOOP) !== 0;
  // Wall ride: up a support ramp or the vault (tube.ts).
  const wallAt = S.flags & TrackFlag.TUBE && !c.airborne && !c.falling ? wallPoint(track, c.s, S.width / 2, c.d) : null;
  let denom = clamp(1 - S.curvR * (wallAt ? wallAt.x : c.d), 0.6, 1.4);
  let yawRate = 0;
  if (!c.falling) {
    let steerEff = input.steer;
    let rate = maxYawRate(av, stats);
    if (c.airborne) rate *= 0.35;
    else if (c.drifting) {
      // Drifting tightens the line: the car rotates further into the bend.
      steerEff = clamp(input.steer + c.driftDir * 0.35, -1.3, 1.3);
      rate *= 1.3;
    }
    yawRate = steerEff * rate * (c.v < 0 ? -1 : 1);
    // A loop's sideways shift (so its exit clears its entry) is not a bend to steer through: the car follows it.
    const roadRate = inLoopNow && !c.airborne ? 0 : (S.curvR * c.v) / denom;
    c.yawOffset += (yawRate - roadRate) * dt;
    // Up on a wall gravity turns the heading back down the slope (none on the floor or right on the crown).
    if (wallAt) c.yawOffset += (-Math.sign(c.d) * K.TUBE_PULL * Math.abs(Math.sin(wallAt.a)) * dt) / Math.max(av, 12);
    c.yawOffset = clamp(c.yawOffset, -1.3, 1.3);
  }
  // Loops steer like any road (change lanes, overtake); only the minimum speed below keeps a car going round.
  c.latAcc = c.v * yawRate;
  const prevD = c.d;
  c.d += c.v * Math.sin(c.yawOffset) * dt;
  c.vd = (c.d - prevD) / dt;
  // Slip angle is visual only (drift pose).
  const slipTarget = c.drifting ? c.driftDir * 0.42 + input.steer * 0.1 : 0;
  c.slip += (slipTarget - c.slip) * Math.min(1, 7 * dt);

  // ---- Progress along the track (inside line is shorter) -----------------
  denom = clamp(1 - S.curvR * (wallAt ? wallAt.x : c.d), 0.6, 1.4);
  c.s = wrapS(c.s + ((c.v * Math.cos(c.yawOffset)) / denom) * dt, L);
  sampleTrack(track, c.s, S);

  // ---- Edges: scrape along the wall, or go over the rail when hit steep and fast ----
  const halfW = S.width / 2 - K.CAR_HALF_WIDTH;
  const reachNow = S.flags & TrackFlag.TUBE && !c.falling ? tubeReach(track, c.s) : 0;
  let tubeHandled = false;
  if (reachNow > 0) {
    // Wall ride: the kerb stays a wall for a car on the road, except at a support ramp, which takes it up onto the
    // vault. Up there it rides as far as the walls are drivable here (all the way round in the middle, where lateral
    // position wraps at the crown; towards the ride's ends they come down, and so does the car). Coming down where
    // there is no ramp, it drops off the wall onto the road.
    const hw = S.width / 2;
    const A = hw + TUBE_WALKWAY;
    const side = c.d < 0 ? -1 : 1;
    const k = tubeRampK(track, c.s, side);
    if (Math.abs(c.d) <= hw) c.tubeArmed = true;
    if (!(k < 0 && Math.abs(prevD) <= halfW + 0.01)) {
      tubeHandled = true;
      if (k < 0 && Math.abs(c.d) < A + WALL_DROP) {
        if (Math.abs(c.d) > halfW) {
          if (Math.abs(prevD) > A + 0.3) {
            c.v *= 0.88;
            c.slowTime = Math.max(c.slowTime, 0.5);
            c.events |= CarEvent.LAND_BAD;
            c.eventStrength = Math.max(c.eventStrength, 6);
            endDrift(c);
          }
          c.d = side * halfW;
          if (side * Math.sin(c.yawOffset) > 0) c.yawOffset *= 0.3;
        }
      } else if (k >= 0 && k < RAMP_CLIMB && Math.abs(prevD) <= tubeJoin(hw, k) + 0.05 && Math.abs(c.d) > tubeJoin(hw, k)) {
        // The ramp's low ends are a wedge, not a way up: the vault above them is a wall.
        c.d = side * tubeJoin(hw, k);
        if (side * Math.sin(c.yawOffset) > 0) {
          c.eventStrength = Math.max(c.eventStrength, c.v * side * Math.sin(c.yawOffset));
          c.events |= CarEvent.WALL;
          c.yawOffset = -c.yawOffset * 0.3;
        }
      } else if (reachNow >= 1) {
        const halfR = tubeHalfLen(hw, tubeRampK(track, c.s, 1));
        const halfL = tubeHalfLen(hw, tubeRampK(track, c.s, -1));
        if (c.d > halfR || c.d < -halfL) {
          c.d += c.d > 0 ? -(halfR + halfL) : halfR + halfL;
          if (c.tubeArmed) {
            c.tubeArmed = false;
            c.tricksLanded++;
            c.nitro += K.TUBE_ROLL_NITRO;
            c.events |= CarEvent.WALL_RIDE;
          }
        }
      } else {
        const half = tubeHalfLen(hw, k);
        const lim = Math.max(halfW, A + (half - A) * reachNow);
        if (Math.abs(c.d) > lim) {
          c.d = side * lim;
          if (side * Math.sin(c.yawOffset) > 0) c.yawOffset *= 0.5;
        }
      }
    }
  }
  if (!tubeHandled && !c.falling && Math.abs(c.d) > halfW) {
    const side = Math.sign(c.d);
    const into = side * Math.sin(c.yawOffset); // > 0 when heading into the wall
    // A loop's rails always hold (going over one upside down would drop the car out of the sky).
    const overRail = !track.solidWalls && !inLoopNow && !c.airborne && into > K.OVER_RAIL_ANGLE && c.v > K.OVER_RAIL_SPEED;
    if ((S.flags & TrackFlag.OPEN_EDGE && !c.airborne) || overRail) {
      startFall(c, overRail ? 3.5 : 0);
    } else if (!c.airborne || c.y < 1.5) {
      const impact = c.v * Math.max(0, into);
      c.d = side * halfW;
      const loss = Math.min(0.35, Math.max(0, into) * 1.1) / stats.mass;
      c.v *= 1 - loss - 0.2 * dt;
      // Bounce off: heading reflects away from the wall.
      if (into > 0) c.yawOffset = -c.yawOffset * 0.3;
      c.events |= CarEvent.WALL;
      c.eventStrength = Math.max(c.eventStrength, impact);
      if (c.drifting && impact > 5) endDrift(c);
    }
  }

  // ---- Side kickers: down on the road, the ramp's flank is a wall ----------
  if (!c.falling) {
    const edge = rampFlank(track, c.s, c.d, c.y);
    if (!Number.isNaN(edge)) {
      const push = Math.sign(edge - c.d) || -1; // the way the car is pushed back out
      const into = -push * Math.sin(c.yawOffset); // > 0 when heading into the flank
      const impact = c.v * Math.max(0, into);
      c.d = edge;
      c.vd = 0;
      c.v *= 1 - Math.min(0.35, Math.max(0, into) * 1.1) / stats.mass;
      if (into > 0) c.yawOffset = -c.yawOffset * 0.3;
      c.events |= CarEvent.WALL;
      c.eventStrength = Math.max(c.eventStrength, impact);
      if (c.drifting && impact > 5) endDrift(c);
    }
  }

  // ---- Vertical ----------------------------------------------------------
  const inLoop = (S.flags & TrackFlag.LOOP) !== 0;
  // Up a tube wall (past the support curve) the car is held to it, but not below the minimum speed.
  const highWall = reachNow > 0 && !c.airborne ? wallPoint(track, c.s, S.width / 2, c.d) : null;
  const highOnWall = highWall !== null && Math.abs(highWall.a) > 0.9;
  if (highOnWall && c.v < K.TUBE_MIN_SPEED) {
    c.v = K.TUBE_MIN_SPEED;
    c.events |= CarEvent.LOOP_ASSIST;
  }
  if (inLoop && !c.airborne) {
    const minV = minLoopSpeed(S.curvU);
    if (c.v < minV) {
      c.v = minV;
      c.events |= CarEvent.LOOP_ASSIST;
    }
  }
  const surface = c.falling || !hasSurface(track, c.s) ? -Infinity : surfaceHeight(track, c.s, c.d);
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
    } else if (!inLoop && !highOnWall && normalAcc > 6 && c.v > 25) {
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
      endDrift(c);
    }
  }
  if (c.airborne) {
    c.vy += normalAcc * dt;
    c.y += c.vy * dt;
    c.airTime += dt;
    if (!c.falling) c.nitro += K.AIR_NITRO_PER_S * dt;
    if (!c.falling && surface === -Infinity && c.y < -2.5) startFall(c, 0);
    if (c.falling) {
      c.fallTime += dt;
    } else if (c.y <= surface) {
      land(c, surface);
    }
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
      if (!input.drift || c.v < 12) {
        // The bar fills when the drift ends, never during it, and nothing fires by itself: the drift charge
        // (DRIFT_NITRO_PER_S for its length) plus a bonus for drifts held past 0.8 s, used with the nitro key.
        endDrift(c);
        if (c.driftTime > 0.8) {
          c.nitro += ((0.3 + Math.min(c.driftTime, 3) * 0.2) * K.MAX_NITRO) / stats.nitroSeconds;
          c.events |= CarEvent.DRIFT_BOOST;
        }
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
        c.yawOffset += (c.d >= h.d ? 1 : -1) * 0.22;
        c.hazardCooldown = 0.6;
        c.slowTime = Math.max(c.slowTime, 0.3);
        c.events |= CarEvent.HAZARD;
        endDrift(c);
        break;
      }
    }
  }

  // ---- Roadblocks: solid concrete. Head-on you nearly stop at the face; from the side they act as a wall. ----
  if (!c.falling && c.y < ROADBLOCK.height + 0.1) {
    const rb = track.roadblocks;
    const reach = ROADBLOCK.depth / 2 + K.CAR_LENGTH / 2;
    for (let i = 0; i < rb.length; i++) {
      const b = rb[i]!;
      const ds = loopDelta(b.s, c.s, L);
      if (Math.abs(ds) >= reach || c.d + K.CAR_HALF_WIDTH * 0.9 <= b.d0 || c.d - K.CAR_HALF_WIDTH * 0.9 >= b.d1) continue;
      const open = b.d0 > 0 ? -1 : 1; // the open side of the road
      const before = loopDelta(b.s, startS, L);
      if (before <= -reach + 0.05) {
        // Head-on: back to the face. A real impact costs most of the speed and knocks the nose towards the open
        // side; nosing along the face slowly only stops the forward motion, so the car can steer out.
        const impact = Math.abs(c.v * Math.cos(c.yawOffset));
        c.s = wrapS(b.s - reach, L);
        if (impact > 8) {
          c.v *= 0.18 * Math.min(1.4, stats.mass);
          c.yawOffset = open * Math.max(0.3, Math.abs(c.yawOffset) * 0.5);
          c.slowTime = Math.max(c.slowTime, 0.6);
          c.eventStrength = Math.max(c.eventStrength, impact);
        } else {
          if (open * c.yawOffset < 0.3) c.yawOffset = open * 0.3;
          c.v = Math.min(c.v, 8);
          c.vd = c.v * Math.sin(c.yawOffset);
          c.d += c.vd * dt;
        }
      } else {
        // Alongside: pushed back out of the row's end like off a wall.
        const into = -open * Math.sin(c.yawOffset);
        c.eventStrength = Math.max(c.eventStrength, c.v * Math.max(0, into));
        c.d = open < 0 ? b.d0 - K.CAR_HALF_WIDTH * 0.9 : b.d1 + K.CAR_HALF_WIDTH * 0.9;
        c.v *= 1 - Math.min(0.35, Math.max(0, into) * 1.1) / stats.mass;
        if (into > 0) c.yawOffset = -c.yawOffset * 0.3;
      }
      if (c.eventStrength > 2) c.events |= CarEvent.WALL;
      endDrift(c);
      break;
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
}
