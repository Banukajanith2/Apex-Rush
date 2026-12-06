import * as THREE from 'three';
import { flameClock } from './nitroFlame';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CarId } from '@apex/shared';
import type { CarFactory, CarModel } from './carFactory';
import { buildGarageRoom, type GarageRoom } from './garageRoom';

/** Workshop garage: the room from `garageRoom.ts`, softbox strips and a turntable. */
export class GarageScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 200);
  private model: CarModel | null = null;
  private readonly turntable = new THREE.Group();
  private angle = 0.6;
  private dragging = false;
  private lastX = 0;
  private spin = 0;
  private readonly env: THREE.Texture;
  private readonly ringMat: THREE.MeshBasicMaterial;
  private readonly disposables: { dispose(): void }[] = [];
  private readonly room: GarageRoom;
  /** Drop-in bounce when a car appears: the car falls onto the turntable, the body springs and rocks. */
  private readonly drop = { y: 0, vy: 0, heave: 0, heaveV: 0, pitch: 0, pitchV: 0 };

  constructor(renderer: THREE.WebGLRenderer, private readonly factory: CarFactory, private readonly canvas: HTMLCanvasElement) {
    const s = this.scene;
    s.background = new THREE.Color(0x0b0e11);
    s.fog = new THREE.Fog(0x0b0e11, 20, 48);
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    pmrem.dispose();
    s.environment = this.env;
    s.environmentIntensity = 0.7;

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 9, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -5;
    key.shadow.camera.right = key.shadow.camera.top = 5;
    key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0x9fd8ff, 1.4);
    rim.position.set(-6, 3, -5);
    const warm = new THREE.DirectionalLight(0xffc27a, 0.8);
    warm.position.set(6, 2, -4);
    s.add(key, rim, warm, new THREE.HemisphereLight(0x9aa8b8, 0x15171a, 0.45));

    // The workshop: floor, walls, props, lamps.
    this.room = buildGarageRoom();
    s.add(this.room.group);

    // Turntable: dark brushed metal with an amber edge light.
    const discMat = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.35, metalness: 0.8 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.4, 0.14, 96), discMat);
    disc.position.y = 0.07;
    disc.receiveShadow = true;
    this.turntable.add(disc);
    this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb21a).multiplyScalar(2.2), toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.36, 0.02, 6, 128).rotateX(Math.PI / 2), this.ringMat);
    ring.position.y = 0.13;
    this.turntable.add(ring);
    s.add(this.turntable);
    this.disposables.push(discMat, disc.geometry, ring.geometry, this.ringMat);

    // Softbox strips over the turntable.
    const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.8), toneMapped: false });
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(6, 0.06, 0.3), strip);
      bar.position.set(-0.4, 6.4, -2 + i * 2);
      s.add(bar);
      this.disposables.push(bar.geometry);
    }
    this.disposables.push(strip);

    this.camera.position.set(0.4, 1.75, 8.9);
    this.camera.lookAt(0.4, 0.95, 0);
    this.turntable.position.x = -0.4;

    canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
  }

  private onDown = (e: PointerEvent): void => {
    this.dragging = true;
    this.lastX = e.clientX;
    this.canvas.style.cursor = 'grabbing';
  };
  private onMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.spin = (e.clientX - this.lastX) * 0.01;
    this.angle += this.spin;
    this.lastX = e.clientX;
  };
  private onUp = (): void => {
    if (this.dragging) this.canvas.style.cursor = '';
    this.dragging = false;
  };

  /** Seconds the nitro flames keep burning after a nitro colour is shown. */
  private flameTime = 0;

  show(id: CarId, color: number, vinyl = 0, nitro = 0): void {
    if (this.model) {
      this.turntable.remove(this.model.root);
      this.model.dispose();
    }
    this.model = this.factory.create(id, color, vinyl, nitro);
    this.flameTime = 0;
    this.model.root.position.y = 0.14;
    this.model.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    this.turntable.add(this.model.root);
    Object.assign(this.drop, { y: 0.32, vy: 0, heave: 0, heaveV: 0, pitch: 0, pitchV: 0 });
    this.place();
  }

  /** Steps the drop: gravity on the whole car, then damped springs for body heave and pitch. */
  private bounce(dt: number): void {
    const b = this.drop;
    const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) / (1 / 240)));
    const h = Math.min(dt, 0.1) / n;
    for (let i = 0; i < n; i++) {
      if (b.y > 0 || b.vy > 0) {
        b.vy -= 18 * h;
        b.y += b.vy * h;
        if (b.y <= 0) {
          b.y = 0;
          // The tyres take a little of the hit back; the springs take the rest.
          b.heaveV += b.vy * 0.3;
          b.pitchV += b.vy * 0.12;
          b.vy = b.vy < -0.8 ? -b.vy * 0.22 : 0;
        }
      }
      b.heaveV += (-160 * b.heave - 6 * b.heaveV) * h;
      b.heave += b.heaveV * h;
      b.pitchV += (-110 * b.pitch - 4.5 * b.pitchV) * h;
      b.pitch += b.pitchV * h;
    }
    b.heave = Math.max(-0.09, Math.min(0.06, b.heave));
    this.place();
  }

  private place(): void {
    if (!this.model) return;
    const b = this.drop;
    this.model.root.position.y = 0.14 + b.y;
    this.model.body.position.y = b.heave;
    this.model.body.rotation.x = b.pitch;
  }

  setColor(color: number): void {
    this.model?.setColor(color);
  }

  setVinyl(index: number): void {
    this.model?.setVinyl(index);
  }

  /** Sets the nitro colour and fires the flames for a moment so it can be seen. */
  showNitro(index: number): void {
    this.model?.setNitro(index);
    this.flameTime = 2.4;
  }

  update(dt: number, time: number): void {
    flameClock.value = time;
    if (this.model) {
      this.flameTime = Math.max(0, this.flameTime - dt);
      for (const fl of this.model.flames) {
        fl.visible = this.flameTime > 0;
        if (fl.visible) {
          const fade = Math.min(1, this.flameTime / 0.4);
          const breathe = 0.9 + Math.sin(time * 23 + fl.id) * 0.06 + Math.sin(time * 41 + fl.id * 2.1) * 0.04;
          fl.scale.set(fade, fade, breathe * 1.05 * fade);
        }
      }
    }
    if (!this.dragging) {
      this.spin *= Math.exp(-dt * 2);
      this.angle += dt * 0.25 + this.spin;
    }
    this.turntable.rotation.y = this.angle;
    this.bounce(dt);
    const p = 0.85 + Math.sin(time * 1.6) * 0.15;
    this.ringMat.color.setRGB(2.2 * p, 1.5 * p, 0.25 * p);
    this.room.update(time);
  }

  dispose(): void {
    this.model?.dispose();
    this.env.dispose();
    this.room.dispose();
    for (const d of this.disposables) d.dispose();
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
}
