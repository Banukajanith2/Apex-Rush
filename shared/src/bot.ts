import { maxYawRate, type CarState } from './car.js';
import type { CarStats } from './cars.js';
import { CAR_HALF_WIDTH } from './constants.js';
import type { Input } from './input.js';
import { clamp, loopDelta } from './math.js';
import { Rng } from './rng.js';
import { createSample, sampleTrack, TrackFlag, type Track } from './track/track.js';
import { tubeFoot, tubeRampK } from './track/tube.js';

const S = createSample();

/**
 * Computes an Input from the track ahead. Skill 0..1 scales line quality,
 * mistake rate, nitro use and tricks. Deterministic given its seed.
 */
export class BotDriver {
  private readonly rng: Rng;
  private wobble = 0;
  private wobbleTime = 0;
  private nitroHold = false;
  private trickArmed = false;
  private driftHold = 0;
  /** Overtaking: seconds left on the passing line, and that line's lateral offset. */
  private passTime = 0;
  private passD = 0;
  /** Side kickers: the one last decided on (index into track.jumps), and whether to take it. */
  private rampChoice = -1;
  private rampTake = false;

  constructor(
    public skill: number,
    seed: number,
    /** Preferred lane offset, -1..1, so bots do not stack on one line. */
    public laneBias = 0,
  ) {
    this.rng = new Rng(seed);
  }

  update(car: CarState, track: Track, stats: CarStats, dt: number, out: Input): Input {
    const L = track.length;
    const v = Math.max(car.v, 5);
    const skill = this.skill;

    // Look ahead for curvature.
    const la = 12 + v * 0.9;
    let kAhead = 0;
    for (let i = 1; i <= 4; i++) {
      sampleTrack(track, car.s + (la * i) / 4, S);
      kAhead += S.curvR;
    }
    kAhead /= 4;
    let straightAhead = true;
    for (let i = 1; i <= 6; i++) {
      sampleTrack(track, car.s + i * 22, S);
      if (Math.abs(S.curvR) > 0.0045 || S.flags & (TrackFlag.LOOP | TrackFlag.GAP)) straightAhead = false;
    }
    sampleTrack(track, car.s, S);
    let halfW = S.width / 2 - CAR_HALF_WIDTH - 0.6;
    // Wall ride: bots keep out of the support ramps' lane (the bonus route is for players).
    if (track.wallRamps.length && S.flags & TrackFlag.TUBE) {
      for (const ahead of [0, 25, 50]) {
        for (const side of [1, -1]) {
          const k = tubeRampK(track, car.s + ahead, side);
          if (k > 0) halfW = Math.min(halfW, tubeFoot(S.width / 2, k) - CAR_HALF_WIDTH - 0.6);
        }
      }
    }

    // Ideal line: hug the inside of upcoming bends.
    let target = clamp(kAhead * 70, -1, 1) * halfW * (0.45 + 0.4 * skill) + this.laneBias * 2.5;
    if (S.flags & TrackFlag.OPEN_EDGE) target *= 0.4;

    // Mistakes: occasional wobble, more often at low skill.
    this.wobbleTime -= dt;
    if (this.wobbleTime <= 0) {
      this.wobble = this.rng.chance((1 - skill) * 0.35) ? this.rng.range(-1, 1) * halfW * 0.8 : 0;
      this.wobbleTime = this.rng.range(1.2, 3.2);
    }
    target += this.wobble;

    // Slipstream: tuck in behind the car ahead, then pull out beside it to pass instead of running into it.
    // Skilled bots pull out earlier (cleaner, with more of the slingshot); weak ones leave it late.
    if (this.passTime > 0) this.passTime -= dt;
    if (car.draftTarget > 0 && this.passTime <= 0 && car.draftGap < 5 + 7 * skill) {
      const side = car.draftD > 0 || (car.draftD === 0 && this.laneBias < 0) ? -1 : 1; // the side with more road
      this.passD = car.draftD + side * 3.2;
      this.passTime = 2.2;
    }
    if (this.passTime > 0) target = this.passD;

    // Side kickers: skilled bots line up for one now and then; otherwise stay clear of the flank.
    const jumps = track.jumps;
    for (let i = 0; i < jumps.length; i++) {
      const j = jumps[i]!;
      if (j.d0 === undefined) continue;
      const toStart = loopDelta(car.s, j.s - j.length, L);
      const onRamp = toStart <= 0 && toStart > -j.length;
      if (!onRamp && !(toStart > 0 && toStart < 30 + v * 1.5)) continue;
      if (this.rampChoice !== i) {
        this.rampChoice = i;
        this.rampTake = this.rng.chance(0.1 + 0.5 * skill);
      }
      const centre = (j.d0 + j.d1!) / 2;
      const riding = car.y > 0.2 && car.d > j.d0 - 0.5 && car.d < j.d1! + 0.5;
      if (riding || (this.rampTake && !onRamp)) target = centre;
      else if (centre > 0) target = Math.min(target, j.d0 - 1.8);
      else target = Math.max(target, j.d1! + 1.8);
    }
    // Hazard avoidance.
    const hz = track.hazards;
    for (let i = 0; i < hz.length; i++) {
      const h = hz[i]!;
      const ahead = loopDelta(car.s, h.s, L);
      if (ahead > 0 && ahead < 25 + v * 0.6 && Math.abs(h.d - target) < 2.8) {
        if (this.rng.chance(0.15 + 0.85 * skill) || ahead > 20) {
          target = h.d + (h.d > 0 || (h.d === 0 && this.laneBias < 0) ? -3.6 : 3.6);
        }
      }
    }
    // Roadblocks: keep the car clear of the nearest closed row ahead (with a little room to spare).
    let nearest = Infinity;
    let block = -1;
    const rb = track.roadblocks;
    for (let i = 0; i < rb.length; i++) {
      const ahead = loopDelta(car.s, rb[i]!.s, L);
      if (ahead > -3 && ahead < 25 + v * 1.1 && ahead < nearest) {
        nearest = ahead;
        block = i;
      }
    }
    if (block >= 0) {
      const b = rb[block]!;
      const room = CAR_HALF_WIDTH + 0.55;
      if (b.d0 > 0) target = Math.min(target, b.d0 - room);
      else target = Math.max(target, b.d1 + room);
    }
    target = clamp(target, -halfW, halfW);

    // Steering: follow the road's turn rate (feed-forward) and steer the heading toward the line.
    const rate = maxYawRate(Math.abs(car.v), stats) * (car.drifting ? 1.3 : 1);
    const denom = Math.max(0.6, Math.min(1.4, 1 - S.curvR * car.d));
    const roadRate = (S.curvR * car.v) / denom;
    const wantHeading = clamp((target - car.d) * 0.05, -0.22, 0.22);
    const needRate = roadRate + (wantHeading - car.yawOffset) * (2 + skill * 1.5);
    let steer = needRate / Math.max(rate, 0.05);
    if (car.drifting) steer -= car.driftDir * 0.35;
    out.steer = clamp(steer, -1, 1);

    out.throttle = 1;
    out.brake = 0;
    out.reset = false;

    // Nitro on straights.
    if (!this.nitroHold && straightAhead && car.nitro > 45 && !car.airborne && this.rng.chance(skill * 0.06)) this.nitroHold = true;
    if (this.nitroHold && (!straightAhead || car.nitro < 2)) this.nitroHold = false;
    out.nitro = this.nitroHold;

    // Drift through sharp bends (skilled bots only).
    if (this.driftHold > 0) this.driftHold -= dt;
    const sharp = Math.abs(kAhead) > 0.0085 && car.v > 28;
    if (skill > 0.35 && sharp && !car.drifting && this.rng.chance(skill * 0.05)) this.driftHold = 1.2 + skill;
    if (car.drifting && (Math.sign(kAhead) !== car.driftDir || Math.abs(kAhead) < 0.004)) this.driftHold = 0;
    out.drift = this.driftHold > 0 && (car.drifting || sharp);
    if (out.drift && !car.drifting && Math.abs(out.steer) < 0.35) out.steer = (Math.sign(kAhead) || 1) * 0.4;

    // Tricks on big jumps.
    if (car.airborne && !car.falling && car.airTime < 0.05 && car.vy > 6) {
      this.trickArmed = this.rng.chance(skill * 0.7);
    }
    out.trick = this.trickArmed && car.airborne && car.airTime > 0.08 && car.trick === 0 && car.pendingTricks === 0;
    if (!car.airborne) this.trickArmed = false;
    return out;
  }
}
