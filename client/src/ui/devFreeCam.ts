import * as THREE from 'three';
import type { RaceController } from '../game/raceController';

/**
 * F3 free camera for screenshots: the race is frozen (the panel sets the time scale to 0) and the chase camera stops
 * updating; the camera orbits a target point (it starts on the viewed car). Left-drag orbits, right-drag pans, the
 * wheel zooms, WASD flies the target along the view, Q/E down/up, Shift is faster. Keys are kept from the game
 * while it is on (a document capture listener stops them before the game's window listener).
 */
export class FreeCam {
  private rc: RaceController | null = null;
  private readonly target = new THREE.Vector3();
  private yaw = 0;
  private pitch = 0.3;
  private dist = 9;
  private readonly held = new Set<string>();
  private drag: { button: number; x: number; y: number } | null = null;
  private last = performance.now();
  private savedUpdate: (() => void) | null = null;
  private savedFov = 60;

  constructor(private readonly canvas: HTMLCanvasElement) {}

  get on(): boolean {
    return this.rc !== null;
  }

  start(rc: RaceController): void {
    if (this.rc) return;
    this.rc = rc;
    const chase = rc.chase as unknown as { update: () => void };
    this.savedUpdate = chase.update;
    chase.update = () => {};
    this.savedFov = rc.camera.fov;
    this.toCar(true);
    this.held.clear();
    this.last = performance.now();
    this.canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('contextmenu', this.noMenu);
    document.addEventListener('keydown', this.onKey, true);
    document.addEventListener('keyup', this.onKey, true);
    this.canvas.style.cursor = 'grab';
  }

  stop(): void {
    const rc = this.rc;
    if (!rc) return;
    this.rc = null;
    if (this.savedUpdate) (rc.chase as unknown as { update: () => void }).update = this.savedUpdate;
    this.savedUpdate = null;
    rc.camera.fov = this.savedFov;
    rc.camera.updateProjectionMatrix();
    this.canvas.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('contextmenu', this.noMenu);
    document.removeEventListener('keydown', this.onKey, true);
    document.removeEventListener('keyup', this.onKey, true);
    this.canvas.style.cursor = '';
    this.drag = null;
  }

  /** Aim at the viewed car again; `keepView` keeps the current camera position (used when starting). */
  toCar(keepView = false): void {
    const rc = this.rc;
    if (!rc) return;
    const car = rc.views[rc.focus]?.position;
    if (!car) return;
    this.target.copy(car).add(new THREE.Vector3(0, 0.7, 0));
    const off = keepView ? rc.camera.position.clone().sub(this.target) : new THREE.Vector3(Math.sin(this.yaw), 0.35, Math.cos(this.yaw)).setLength(8);
    this.dist = THREE.MathUtils.clamp(off.length(), 1.2, 400);
    this.yaw = Math.atan2(off.x, off.z);
    this.pitch = Math.asin(THREE.MathUtils.clamp(off.y / this.dist, -1, 1));
    this.apply();
  }

  set fov(v: number) {
    if (!this.rc) return;
    this.rc.camera.fov = v;
    this.rc.camera.updateProjectionMatrix();
  }

  /** Once per frame (real time: the race is frozen). */
  update(): void {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    if (!this.rc) return;
    const k = (c: string): number => (this.held.has(c) ? 1 : 0);
    const fwd = k('KeyW') - k('KeyS');
    const side = k('KeyD') - k('KeyA');
    const up = k('KeyE') - k('KeyQ');
    if (fwd || side || up) {
      const speed = (this.held.has('ShiftLeft') || this.held.has('ShiftRight') ? 40 : 10) * Math.max(1, this.dist / 12) * dt;
      // Along the view, flattened, so W never dives into the road.
      const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const r = new THREE.Vector3(-f.z, 0, f.x);
      this.target.addScaledVector(f, fwd * speed).addScaledVector(r, side * speed);
      this.target.y += up * speed;
    }
    this.apply();
  }

  private apply(): void {
    const cam = this.rc!.camera;
    const cp = Math.cos(this.pitch);
    cam.position.set(this.target.x + Math.sin(this.yaw) * cp * this.dist, this.target.y + Math.sin(this.pitch) * this.dist, this.target.z + Math.cos(this.yaw) * cp * this.dist);
    cam.lookAt(this.target);
  }

  private readonly onDown = (e: PointerEvent): void => {
    this.drag = { button: e.button, x: e.clientX, y: e.clientY };
    // Clicking the view takes the keys back from the dev panel (a focused checkbox would keep them).
    (document.activeElement as HTMLElement | null)?.blur?.();
    this.canvas.style.cursor = 'grabbing';
    e.preventDefault();
  };

  private readonly onMove = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d || !this.rc) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    if (d.button === 0) {
      this.yaw -= dx * 0.005;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.005, -0.45, 1.5);
    } else {
      // Pan in the view plane, scaled so the point under the mouse roughly follows it.
      const s = (this.dist * Math.tan(THREE.MathUtils.degToRad(this.rc.camera.fov / 2)) * 2) / this.canvas.clientHeight;
      const cam = this.rc.camera;
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      const upv = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      this.target.addScaledVector(right, -dx * s).addScaledVector(upv, dy * s);
    }
    this.apply();
  };

  private readonly onUp = (): void => {
    this.drag = null;
    if (this.rc) this.canvas.style.cursor = 'grab';
  };

  private readonly onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    this.dist = THREE.MathUtils.clamp(this.dist * Math.pow(1.0015, e.deltaY), 1.2, 400);
    this.apply();
  };

  private readonly noMenu = (e: Event): void => e.preventDefault();

  private readonly onKey = (e: KeyboardEvent): void => {
    const el = e.target as HTMLElement | null;
    // Typing into the dev panel's own fields, F3 and Esc stay normal.
    const typing = !!el && (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|range|button)$/.test((el as HTMLInputElement).type)));
    if (e.code === 'F3' || e.code === 'Escape' || typing) return;
    if (e.type === 'keydown') this.held.add(e.code);
    else this.held.delete(e.code);
    e.stopPropagation();
    e.preventDefault();
  };
}
