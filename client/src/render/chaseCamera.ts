import * as THREE from 'three';
import { TrackFlag } from '@apex/shared';
import type { CarView } from './carView';

export type CameraMode = 'chase' | 'far' | 'hood';
export const CAMERA_MODES: CameraMode[] = ['chase', 'far', 'hood'];

const _target = new THREE.Vector3();
const _look = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _side = new THREE.Vector3();

interface Rig {
  dist: number;
  height: number;
  lookAhead: number;
  lookUp: number;
}

const RIGS: Record<CameraMode, Rig> = {
  chase: { dist: 6.6, height: 2.9, lookAhead: 6, lookUp: 0.7 },
  far: { dist: 9.6, height: 4.2, lookAhead: 8, lookUp: 0.8 },
  hood: { dist: -0.5, height: 1.3, lookAhead: 30, lookUp: 1.1 },
};

/**
 * Chase camera. The follow distance is fixed (only the viewing direction is smoothed), so the car
 * stays the same size on screen at any speed, including nitro. Speed reads through a modest FOV
 * change, slight roll in bends, landing shake and a side angle on big air.
 */
export class ChaseCamera {
  mode: CameraMode = 'chase';
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly fwd = new THREE.Vector3(0, 0, -1);
  private fov = 62;
  private roll = 0;
  private shake = 0;
  /** Nitro kick: a short FOV punch when the bottle opens, and the high-speed rumble phase. */
  private kick = 0;
  private wasNitro = false;
  private rumbleT = 0;
  private cine = 0;
  private lift = 0;
  /** Smoothed extra follow distance from speed, acceleration and nitro. */
  private distExtra = 0;
  private prevSpeed = 0;
  private accel = 0;
  private initialized = false;
  baseFov = 62;
  /** Finish / menu cinematic: orbit around the car. */
  orbit = false;
  private orbitAngle = 0;

  constructor(readonly camera: THREE.PerspectiveCamera) {}

  addShake(amount: number): void {
    this.shake = Math.min(1.2, this.shake + amount);
  }

  snap(): void {
    this.initialized = false;
  }

  update(view: CarView, dt: number, speed: number, nitro: boolean): void {
    const st = view.state;
    const k = (rate: number): number => 1 - Math.exp(-rate * dt);
    const f = view.frame;
    // Direction: mostly the road, partly the car's heading, smoothed so turns swing gently.
    _fwd.set(f.tx, f.ty, f.tz).lerp(view.forward, st.trick ? 0 : 0.35).normalize();
    if (!this.initialized) {
      this.fwd.copy(_fwd);
      this.up.copy(view.up);
    } else {
      this.fwd.lerp(_fwd, k(8)).normalize();
      // On a wall ride the car turns quickly about the road (up a ramp, round the vault): follow closely, at one
      // steady rate the whole way so the view never changes pace mid-turn.
      this.up.lerp(view.up, k(f.flags & TrackFlag.TUBE ? 10 : 6)).normalize();
    }
    const big = st.airborne && !st.falling && (st.y > 3.5 || st.trick !== 0);
    this.cine += ((big ? 1 : 0) - this.cine) * k(big ? 2.2 : 3);
    // Smooth vertical follow so jumps and crests do not jolt the view.
    this.lift += ((st.airborne ? Math.min(st.y, 4) * 0.25 : 0) - this.lift) * k(3);

    const rig = RIGS[this.mode];
    // Dynamic distance: ease back with speed, pull back on acceleration and nitro, close in on braking.
    if (dt > 0) {
      const rawAcc = (speed - this.prevSpeed) / dt;
      this.accel += (THREE.MathUtils.clamp(rawAcc, -40, 40) - this.accel) * k(5);
    }
    this.prevSpeed = speed;
    const distTarget =
      this.mode === 'hood'
        ? 0
        : Math.max(0, speed) * 0.022 + THREE.MathUtils.clamp(this.accel * 0.09, -1.4, 1.3) + (nitro ? 1.5 : 0);
    this.distExtra += (distTarget - this.distExtra) * k(distTarget > this.distExtra ? 1.8 : 3);
    _side.crossVectors(this.fwd, this.up).normalize();
    if (this.orbit) {
      this.orbitAngle += dt * 0.35;
      const a = this.orbitAngle;
      _target
        .copy(view.position)
        .addScaledVector(this.fwd, Math.cos(a) * 8)
        .addScaledVector(_side, Math.sin(a) * 8)
        .addScaledVector(this.up, 2.4);
    } else {
      _target
        .copy(view.position)
        .addScaledVector(this.fwd, -(rig.dist + this.distExtra) * (1 - this.cine * 0.25))
        .addScaledVector(this.up, rig.height + this.cine * 1.2 - this.lift)
        .addScaledVector(_side, this.cine * 4.5);
    }
    const cam = this.camera;
    if (st.falling) {
      // Stay up by the track and watch the car drop.
      _look.copy(view.position);
    } else {
      cam.position.copy(_target);
      _look.copy(view.position).addScaledVector(this.up, rig.lookUp).addScaledVector(this.fwd, this.orbit ? 0 : rig.lookAhead);
    }
    this.initialized = true;
    // High-speed rumble: a fine, smooth vibration (sums of sines, not random jitter) that builds past ~160 km/h
    // and doubles on nitro, the way arcade racers sell speed.
    if (!this.orbit && this.mode !== 'hood') {
      this.rumbleT += dt;
      const r = (THREE.MathUtils.smoothstep(speed, 40, 66) * 0.035 + (nitro ? 0.04 : 0)) * (1 - this.cine);
      if (r > 0.001) {
        const t = this.rumbleT;
        cam.position.addScaledVector(this.up, (Math.sin(t * 37) + Math.sin(t * 53.7) * 0.6) * r);
        cam.position.addScaledVector(_side, (Math.sin(t * 29.3 + 1.7) + Math.sin(t * 61.1) * 0.5) * r * 0.7);
      }
    }
    if (this.shake > 0.001) {
      const a = this.shake * 0.3;
      cam.position.x += (Math.random() - 0.5) * a;
      cam.position.y += (Math.random() - 0.5) * a;
      cam.position.z += (Math.random() - 0.5) * a;
      this.shake *= Math.exp(-dt * 8);
    }
    cam.up.copy(this.up);
    cam.lookAt(_look);
    const targetRoll = this.mode === 'hood' || this.orbit ? 0 : THREE.MathUtils.clamp(-st.latAcc * 0.003, -0.06, 0.06);
    this.roll += (targetRoll - this.roll) * k(3);
    cam.rotateZ(this.roll);

    if (nitro && !this.wasNitro) this.kick = 1;
    this.wasNitro = nitro;
    this.kick *= Math.exp(-dt * 2.2);
    const targetFov = this.baseFov + Math.min(Math.max(speed, 0), 66) * 0.14 + (nitro ? 7 : 0) + this.cine * 4;
    this.fov += (targetFov - this.fov) * k(3);
    const fov = this.fov + this.kick * 6;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }
}
