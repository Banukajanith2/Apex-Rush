import * as THREE from 'three';
import { flameClock } from './nitroFlame';
import { createCarState, createSample, loopDelta, sampleTrack, TrickKind, wrapS, type CarState, type Track, type TrackSample } from '@apex/shared';
import type { CarModel } from './carFactory';

const easeTrick = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Interpolate the render-relevant fields of two car states. */
export function interpCar(a: CarState, b: CarState, alpha: number, L: number, out: CarState): CarState {
  out.s = wrapS(a.s + loopDelta(a.s, b.s, L) * alpha, L);
  // A reset teleports the car: do not smear across it.
  if (Math.abs(loopDelta(a.s, b.s, L)) > 30) out.s = b.s;
  out.d = a.d + (b.d - a.d) * alpha;
  out.y = a.y + (b.y - a.y) * alpha;
  out.v = a.v + (b.v - a.v) * alpha;
  out.vy = a.vy + (b.vy - a.vy) * alpha;
  out.yawOffset = a.yawOffset + (b.yawOffset - a.yawOffset) * alpha;
  out.slip = a.slip + (b.slip - a.slip) * alpha;
  out.steerVis = a.steerVis + (b.steerVis - a.steerVis) * alpha;
  out.latAcc = a.latAcc + (b.latAcc - a.latAcc) * alpha;
  out.draft = a.draft + (b.draft - a.draft) * alpha;
  out.slingshot = b.slingshot;
  out.towPower = b.towPower;
  out.trick = b.trick;
  out.trickDir = b.trickDir;
  out.trickT = b.trick === a.trick && b.trickT >= a.trickT ? a.trickT + (b.trickT - a.trickT) * alpha : b.trickT;
  out.airborne = b.airborne;
  out.falling = b.falling;
  out.fallTime = b.fallTime;
  out.nitroActive = b.nitroActive;
  out.drifting = b.drifting;
  out.driftDir = b.driftDir;
  out.blink = b.blink;
  out.boostTime = b.boostTime;
  out.nitro = b.nitro;
  return out;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _qa = new THREE.Quaternion();
const _r = new THREE.Vector3();
const _u = new THREE.Vector3();
const _b = new THREE.Vector3();
const AX = new THREE.Vector3(1, 0, 0);
const AY = new THREE.Vector3(0, 1, 0);
const AZ = new THREE.Vector3(0, 0, 1);

export class CarView {
  readonly state: CarState = createCarState();
  readonly frame: TrackSample = createSample();
  /** World-space forward of the car body (after yaw). */
  readonly forward = new THREE.Vector3();
  readonly up = new THREE.Vector3(0, 1, 0);
  readonly position = new THREE.Vector3();
  private wheelSpin = 0;
  private pitch = 0;
  /** Suspension springs (body relative to the wheels): roll, pitch and heave with their velocities. */
  private readonly susp = { roll: 0, rollV: 0, pitch: 0, pitchV: 0, heave: 0, heaveV: 0 };
  private lastV = NaN;
  private accF = 0;
  private wasAir = false;
  braking = false;
  hidden = false;
  /** A finished bot on its way out: drawn as a translucent ghost, then hidden. */
  retiring = false;
  /** Ground (or water) height under a point, on tracks with real ground: a car that falls off stops there. */
  groundAt: ((x: number, z: number) => number) | null = null;

  constructor(readonly model: CarModel, private readonly track: Track) {}

  update(prev: CarState, cur: CarState, alpha: number, dt: number, time: number): void {
    flameClock.value = time;
    const st = interpCar(prev, cur, alpha, this.track.length, this.state);
    const f = sampleTrack(this.track, st.s, this.frame);
    this.position.set(f.px + f.rx * st.d + f.ux * st.y, f.py + f.ry * st.d + f.uy * st.y, f.pz + f.rz * st.d + f.uz * st.y);
    if (st.falling && this.groundAt) this.position.y = Math.max(this.position.y, this.groundAt(this.position.x, this.position.z) + 0.25);
    _r.set(f.rx, f.ry, f.rz);
    _u.set(f.ux, f.uy, f.uz);
    _b.set(-f.tx, -f.ty, -f.tz);
    _m.makeBasis(_r, _u, _b);
    _q.setFromRotationMatrix(_m);
    // Heading relative to the rail.
    _qa.setFromAxisAngle(AY, -(st.yawOffset + st.slip));
    _q.multiply(_qa);
    // Nose follows the flight path in the air.
    const targetPitch = st.airborne && !st.falling ? Math.atan2(st.vy, Math.max(st.v, 8)) * 0.55 : 0;
    this.pitch += (targetPitch - this.pitch) * Math.min(1, dt * 8);
    _qa.setFromAxisAngle(AX, this.pitch + (st.falling ? -st.fallTime * 1.2 : 0));
    _q.multiply(_qa);
    // Tricks.
    if (st.trick === TrickKind.SPIN) {
      _qa.setFromAxisAngle(AY, -easeTrick(st.trickT) * Math.PI * 2 * st.trickDir);
      _q.multiply(_qa);
    } else if (st.trick === TrickKind.ROLL) {
      _qa.setFromAxisAngle(AZ, -easeTrick(st.trickT) * Math.PI * 2 * st.trickDir);
      _q.multiply(_qa);
    }
    const root = this.model.root;
    root.position.copy(this.position);
    root.quaternion.copy(_q);
    this.forward.set(0, 0, -1).applyQuaternion(_q);
    this.up.copy(_u);

    this.suspension(st, dt);

    // Wheels.
    this.wheelSpin -= (st.v * dt) / this.model.wheelRadius;
    for (const w of this.model.wheels) w.rotation.x = this.wheelSpin;
    for (const p of this.model.steer) p.rotation.y = -st.steerVis * 0.42;

    // Lights and nitro.
    this.model.tail.color.setRGB(this.braking ? 6 : 1.6, this.braking ? 0.3 : 0.1, this.braking ? 0.4 : 0.15);
    for (const fl of this.model.flames) {
      fl.visible = st.nitroActive || st.boostTime > 0.2;
      if (fl.visible) {
        // The shader animates the flame itself; the length only breathes a little (nitro long, boost pads short).
        const breathe = 0.9 + Math.sin(time * 23 + fl.id) * 0.06 + Math.sin(time * 41 + fl.id * 2.1) * 0.04;
        const big = st.nitroActive ? 1 : 0.6;
        fl.scale.set(big, big, breathe * big * (0.85 + Math.min(st.v, 50) / 200));
      }
    }
    root.visible = !this.hidden && !(st.blink > 0 && Math.floor(time * 14) % 2 === 0);
  }

  /**
   * Visual suspension: the body rolls out of bends, squats (nose up) under acceleration, dives under braking and
   * bounces on landings. Each axis is a damped spring (about 1.5 Hz, a little overshoot), so the body settles
   * like it sits on springs instead of snapping to an angle. The body pivots about a roll centre 0.35 m up.
   */
  /**
   * A wall hit kicks the springs. The body's momentum carries on towards the wall after the tyres and the side
   * stop, so the car rolls onto the hit side (it squats, the far side lifts) and dives onto its nose, then rebounds
   * through the same damped springs. `side` is +1 for a wall on the right, -1 on the left; `front` = nose first.
   * `strength` is the speed into the wall (m/s).
   */
  wallJolt(side: number, front: boolean, strength: number): void {
    const sp = this.susp;
    const k = Math.min(1, strength / 28);
    if (front) {
      sp.pitchV -= 1.9 * k; // nose down, tail up
      sp.rollV += (Math.random() - 0.5) * 0.4 * k;
    } else {
      sp.rollV -= side * 2.1 * k; // the hit side goes down (negative roll lowers the right side)
      sp.pitchV -= 1.0 * k; // the car also brakes hard against the wall
    }
    sp.heaveV -= 0.5 * k;
  }

  private suspension(st: CarState, dt: number): void {
    const sp = this.susp;
    const body = this.model.body;
    if (dt <= 0) return;
    // Longitudinal acceleration from the (interpolated) speed, smoothed: frame-to-frame differences are noisy.
    const acc = Number.isNaN(this.lastV) ? 0 : (st.v - this.lastV) / dt;
    this.lastV = st.v;
    this.accF += (THREE.MathUtils.clamp(acc, -60, 60) - this.accF) * Math.min(1, dt * 10);
    const ground = !st.airborne && !st.falling;
    const rollT = ground ? THREE.MathUtils.clamp(st.latAcc * 0.0055, -0.075, 0.075) + (st.drifting ? -st.driftDir * 0.04 : 0) : 0;
    const pitchT = ground ? THREE.MathUtils.clamp(this.accF * 0.0016, -0.045, 0.03) : 0;
    // Landing: the body keeps falling into the springs for a moment.
    if (this.wasAir && ground) sp.heaveV -= Math.min(1.6, 0.35 + Math.abs(st.vy) * 0.06);
    this.wasAir = !ground;
    const k = 90;
    const c = 9;
    const n = Math.min(4, Math.ceil(dt / (1 / 120)));
    const h = Math.min(dt, 0.1) / n;
    for (let i = 0; i < n; i++) {
      sp.rollV += (k * (rollT - sp.roll) - c * sp.rollV) * h;
      sp.roll += sp.rollV * h;
      sp.pitchV += (k * (pitchT - sp.pitch) - c * sp.pitchV) * h;
      sp.pitch += sp.pitchV * h;
      sp.heaveV += (k * 1.4 * -sp.heave - c * 1.1 * sp.heaveV) * h;
      sp.heave += sp.heaveV * h;
    }
    sp.heave = THREE.MathUtils.clamp(sp.heave, -0.08, 0.05);
    sp.roll = THREE.MathUtils.clamp(sp.roll, -0.2, 0.2);
    sp.pitch = THREE.MathUtils.clamp(sp.pitch, -0.16, 0.1);
    const rc = 0.35;
    body.rotation.set(sp.pitch, 0, sp.roll);
    body.position.set(rc * Math.sin(sp.roll), sp.heave + rc * (2 - Math.cos(sp.roll) - Math.cos(sp.pitch)), -rc * Math.sin(sp.pitch));
  }
}
