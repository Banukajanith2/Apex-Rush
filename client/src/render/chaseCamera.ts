import * as THREE from 'three';
import type { CarView } from './carView';

export type CameraMode = 'chase' | 'far' | 'hood';
export const CAMERA_MODES: CameraMode[] = ['chase', 'far', 'hood'];

const _target = new THREE.Vector3();
const _look = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _side = new THREE.Vector3();

/** Spring-damped chase camera: speed FOV, bend roll, landing shake, cinematic side angle on big air. */
export class ChaseCamera {
  mode: CameraMode = 'chase';
  private readonly pos = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly fwd = new THREE.Vector3(0, 0, -1);
  private fov = 64;
  private roll = 0;
  private shake = 0;
  private cine = 0;
  private initialized = false;
  baseFov = 64;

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
    // Track-ish forward: mostly the rail tangent, partly the car's heading so drifts read as sideways.
    const f = view.frame;
    _fwd.set(f.tx, f.ty, f.tz).lerp(view.forward, st.trick ? 0 : 0.25).normalize();
    this.fwd.lerp(_fwd, this.initialized ? k(7) : 1).normalize();
    this.up.lerp(view.up, this.initialized ? k(5) : 1).normalize();

    const big = st.airborne && !st.falling && (st.y > 3.5 || st.trick !== 0);
    this.cine += ((big ? 1 : 0) - this.cine) * k(big ? 2.2 : 3);

    let dist = 7.2 + speed * 0.025;
    let height = 2.6;
    let lookAhead = 6;
    if (this.mode === 'far') {
      dist = 11 + speed * 0.03;
      height = 4.2;
      lookAhead = 8;
    }
    if (this.mode === 'hood') {
      dist = -0.6;
      height = 1.35;
      lookAhead = 30;
    }
    _side.crossVectors(this.fwd, this.up).normalize();
    _target
      .copy(view.position)
      .addScaledVector(this.fwd, -dist * (1 - this.cine * 0.35))
      .addScaledVector(this.up, height + this.cine * 1.5)
      .addScaledVector(_side, this.cine * 5.5);
    if (st.falling) {
      // Stay up on the track and watch the car drop.
      _target.copy(this.pos);
    }
    if (!this.initialized || this.mode === 'hood') {
      this.pos.copy(_target);
      this.initialized = true;
    } else {
      this.pos.lerp(_target, k(this.mode === 'far' ? 6 : 9));
    }
    _look.copy(view.position).addScaledVector(this.up, this.mode === 'hood' ? 1.1 : 1.1).addScaledVector(this.fwd, lookAhead);
    if (st.falling) _look.copy(view.position);

    const cam = this.camera;
    cam.position.copy(this.pos);
    if (this.shake > 0.001) {
      const a = this.shake * 0.35;
      cam.position.x += (Math.random() - 0.5) * a;
      cam.position.y += (Math.random() - 0.5) * a;
      cam.position.z += (Math.random() - 0.5) * a;
      this.shake *= Math.exp(-dt * 7);
    }
    cam.up.copy(this.up);
    cam.lookAt(_look);
    const targetRoll = this.mode === 'hood' ? 0 : THREE.MathUtils.clamp(-st.latAcc * 0.0035, -0.07, 0.07);
    this.roll += (targetRoll - this.roll) * k(3);
    cam.rotateZ(this.roll);

    const targetFov = this.baseFov + Math.min(speed, 70) * 0.26 + (nitro ? 9 : 0) + this.cine * 6;
    this.fov += (targetFov - this.fov) * k(nitro ? 6 : 3);
    if (Math.abs(cam.fov - this.fov) > 0.01) {
      cam.fov = this.fov;
      cam.updateProjectionMatrix();
    }
  }
}
