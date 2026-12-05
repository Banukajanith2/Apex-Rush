import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CarId } from '@apex/shared';
import type { CarFactory, CarModel } from './carFactory';
import { concreteTexture } from './textures';

/** Showroom: a dark studio with softbox light strips, a polished concrete floor and a turntable. */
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

  constructor(renderer: THREE.WebGLRenderer, private readonly factory: CarFactory, private readonly canvas: HTMLCanvasElement) {
    const s = this.scene;
    s.background = new THREE.Color(0x0b0e11);
    s.fog = new THREE.Fog(0x0b0e11, 16, 38);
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

    // Polished concrete floor.
    const tex = concreteTexture(0x3a3d42, 51);
    tex.repeat.set(6, 2);
    const floorMat = new THREE.MeshStandardMaterial({ map: tex, color: 0x9a9da3, roughness: 0.32, metalness: 0.1, envMapIntensity: 0.8 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64).rotateX(-Math.PI / 2), floorMat);
    floor.receiveShadow = true;
    s.add(floor);
    this.disposables.push(tex, floorMat, floor.geometry);

    // Turntable: dark brushed metal with an amber edge light.
    const discMat = new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.35, metalness: 0.8 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 0.14, 96), discMat);
    disc.position.y = 0.07;
    disc.receiveShadow = true;
    this.turntable.add(disc);
    this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb21a).multiplyScalar(2.2), toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.66, 0.02, 6, 128).rotateX(Math.PI / 2), this.ringMat);
    ring.position.y = 0.13;
    this.turntable.add(ring);
    s.add(this.turntable);
    this.disposables.push(discMat, disc.geometry, ring.geometry, this.ringMat);

    // Softbox strips overhead and tall light panels behind.
    const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.8), toneMapped: false });
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(7, 0.06, 0.3), strip);
      bar.position.set(0, 7, -2 + i * 2);
      s.add(bar);
      this.disposables.push(bar.geometry);
    }
    for (let i = 0; i < 6; i++) {
      const a = -0.75 + i * 0.3;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5, 0.08), strip);
      panel.position.set(Math.sin(a) * 15, 2.5, -Math.cos(a) * 15);
      s.add(panel);
      this.disposables.push(panel.geometry);
    }
    this.disposables.push(strip);
    // Back wall.
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9 });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 12, 64, 1, true, Math.PI * 0.5, Math.PI), wallMat);
    wall.material.side = THREE.BackSide;
    wall.position.y = 6;
    s.add(wall);
    this.disposables.push(wallMat, wall.geometry);

    this.camera.position.set(0.9, 2.2, 12.4);
    this.camera.lookAt(0.9, 0.55, 0);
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

  show(id: CarId, color: number): void {
    if (this.model) {
      this.turntable.remove(this.model.root);
      this.model.dispose();
    }
    this.model = this.factory.create(id, color);
    this.model.root.position.y = 0.14;
    this.model.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    this.turntable.add(this.model.root);
  }

  setColor(color: number): void {
    this.model?.setColor(color);
  }

  update(dt: number, time: number): void {
    if (!this.dragging) {
      this.spin *= Math.exp(-dt * 2);
      this.angle += dt * 0.25 + this.spin;
    }
    this.turntable.rotation.y = this.angle;
    const p = 0.85 + Math.sin(time * 1.6) * 0.15;
    this.ringMat.color.setRGB(2.2 * p, 1.5 * p, 0.25 * p);
  }

  dispose(): void {
    this.model?.dispose();
    this.env.dispose();
    for (const d of this.disposables) d.dispose();
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
}
