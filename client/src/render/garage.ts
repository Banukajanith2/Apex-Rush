import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CarId } from '@apex/shared';
import type { CarFactory, CarModel } from './carFactory';

/** Showroom: a rotating car on a glowing turntable. */
export class GarageScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 200);
  private model: CarModel | null = null;
  private readonly turntable = new THREE.Group();
  private angle = 0.6;
  private dragging = false;
  private lastX = 0;
  private spin = 0;
  private readonly env: THREE.Texture;
  private readonly ringMat: THREE.MeshBasicMaterial;

  constructor(renderer: THREE.WebGLRenderer, private readonly factory: CarFactory, canvas: HTMLCanvasElement) {
    const s = this.scene;
    s.background = new THREE.Color(0x120f33);
    s.fog = new THREE.Fog(0x120f33, 14, 40);
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    s.environment = this.env;
    s.environmentIntensity = 0.9;

    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(5, 8, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -5;
    key.shadow.camera.right = key.shadow.camera.top = 5;
    const rim = new THREE.DirectionalLight(0xff4fd8, 1.6);
    rim.position.set(-6, 3, -5);
    const fill = new THREE.DirectionalLight(0x36e2ff, 1.0);
    fill.position.set(-5, 2, 6);
    s.add(key, rim, fill, new THREE.HemisphereLight(0x8b84ff, 0x1a1040, 0.8));

    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a1645, roughness: 0.35, metalness: 0.4 }));
    floor.receiveShadow = true;
    s.add(floor);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 0.16, 64), new THREE.MeshStandardMaterial({ color: 0x24205a, roughness: 0.3, metalness: 0.6 }));
    disc.position.y = 0.08;
    disc.receiveShadow = true;
    this.turntable.add(disc);
    this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x36e2ff).multiplyScalar(2.5), toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.68, 0.035, 8, 96).rotateX(Math.PI / 2), this.ringMat);
    ring.position.y = 0.16;
    this.turntable.add(ring);
    s.add(this.turntable);
    // Light strips in the back for bloom.
    for (let i = 0; i < 7; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 7, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? 0xff4fd8 : 0x36e2ff).multiplyScalar(2), toneMapped: false }));
      const a = -0.9 + i * 0.3;
      bar.position.set(Math.sin(a) * 16, 3.5, -Math.cos(a) * 16);
      s.add(bar);
    }
    this.camera.position.set(0.9, 2.5, 11.8);
    this.camera.lookAt(0.9, 0.6, 0);
    this.turntable.position.x = -0.6;

    canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
  }

  private onDown = (e: PointerEvent): void => {
    this.dragging = true;
    this.lastX = e.clientX;
  };
  private onMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.spin = (e.clientX - this.lastX) * 0.01;
    this.angle += this.spin;
    this.lastX = e.clientX;
  };
  private onUp = (): void => {
    this.dragging = false;
  };

  show(id: CarId, color: number): void {
    if (this.model) {
      this.turntable.remove(this.model.root);
      this.model.dispose();
    }
    this.model = this.factory.create(id, color);
    this.model.root.position.y = 0.16;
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
      this.angle += dt * 0.35 + this.spin;
    }
    this.turntable.rotation.y = this.angle;
    this.ringMat.color.setRGB(0.2 * 2.5, (0.85 + Math.sin(time * 2) * 0.1) * 2.5, 2.5);
  }

  dispose(): void {
    this.model?.dispose();
    this.env.dispose();
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
}
