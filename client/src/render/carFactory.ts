import * as THREE from 'three';
import type { CarId } from '@apex/shared';

/** A renderable car. Forward is -Z, right +X, up +Y; origin at ground level between the axles. */
export interface CarModel {
  root: THREE.Group;
  /** Child that carries body lean (pitch/roll) without moving the wheels' contact. */
  body: THREE.Group;
  wheels: THREE.Object3D[];
  /** Pivots for steering the front wheels. */
  steer: THREE.Object3D[];
  wheelRadius: number;
  paint: THREE.MeshPhysicalMaterial;
  tail: THREE.MeshBasicMaterial;
  flames: THREE.Mesh[];
  /** Local positions of the rear wheels' contact patches (for smoke/sparks/trails). */
  rearContacts: THREE.Vector3[];
  exhausts: THREE.Vector3[];
  setColor(hex: number): void;
  setGhost(on: boolean): void;
  dispose(): void;
}

export interface CarFactory {
  create(id: CarId, color: number): CarModel;
}

type P = [number, number];

interface Design {
  length: number;
  width: number;
  body: P[];
  cabin: P[];
  cabinWidth: number;
  wheelR: number;
  wheelBase: number;
  track: number;
  spoiler: 'none' | 'lip' | 'wing' | 'big';
  stripe: boolean;
  accent: number;
  scoop?: boolean;
  fins?: boolean;
}

// Side silhouettes in metres: x along the car (front +x), y up.
const DESIGNS: Record<CarId, Design> = {
  rookie: {
    length: 4.1, width: 1.95, wheelR: 0.38, wheelBase: 2.5, track: 1.62, spoiler: 'lip', stripe: true, accent: 0xffffff,
    body: [[-2.05, 0.3], [2.0, 0.3], [2.1, 0.52], [1.95, 0.8], [0.9, 0.92], [-1.75, 0.98], [-2.08, 0.78]],
    cabin: [[0.95, 0.88], [0.15, 1.42], [-1.35, 1.46], [-1.85, 0.95]],
    cabinWidth: 0.8,
  },
  sprinter: {
    length: 4.3, width: 1.95, wheelR: 0.37, wheelBase: 2.6, track: 1.66, spoiler: 'wing', stripe: true, accent: 0x111111,
    body: [[-2.15, 0.28], [2.1, 0.28], [2.2, 0.42], [1.6, 0.68], [0.6, 0.86], [-1.9, 0.9], [-2.18, 0.7]],
    cabin: [[0.65, 0.82], [-0.25, 1.25], [-1.2, 1.24], [-1.85, 0.88]],
    cabinWidth: 0.76,
  },
  drifter: {
    length: 4.4, width: 2.0, wheelR: 0.38, wheelBase: 2.65, track: 1.72, spoiler: 'big', stripe: false, accent: 0x111111,
    body: [[-2.2, 0.28], [2.15, 0.28], [2.25, 0.5], [2.0, 0.74], [0.85, 0.86], [-1.95, 0.92], [-2.22, 0.72]],
    cabin: [[0.85, 0.84], [0.0, 1.32], [-1.2, 1.32], [-1.8, 0.9]],
    cabinWidth: 0.78,
  },
  bruiser: {
    length: 4.6, width: 2.15, wheelR: 0.46, wheelBase: 2.8, track: 1.84, spoiler: 'lip', stripe: true, accent: 0xffffff, scoop: true,
    body: [[-2.3, 0.36], [2.25, 0.36], [2.32, 0.7], [2.1, 1.0], [0.8, 1.06], [-2.05, 1.08], [-2.32, 0.92]],
    cabin: [[0.7, 1.02], [0.1, 1.6], [-1.4, 1.6], [-1.75, 1.05]],
    cabinWidth: 0.84,
  },
  phantom: {
    length: 4.6, width: 2.0, wheelR: 0.37, wheelBase: 2.75, track: 1.7, spoiler: 'none', stripe: false, accent: 0x111111,
    body: [[-2.3, 0.24], [2.25, 0.24], [2.35, 0.36], [1.7, 0.6], [0.5, 0.78], [-2.0, 0.84], [-2.32, 0.62]],
    cabin: [[0.55, 0.74], [-0.45, 1.14], [-1.35, 1.1], [-2.05, 0.82]],
    cabinWidth: 0.72,
  },
  apex: {
    length: 4.7, width: 2.05, wheelR: 0.38, wheelBase: 2.8, track: 1.76, spoiler: 'big', stripe: true, accent: 0x111111, fins: true,
    body: [[-2.35, 0.22], [2.3, 0.22], [2.42, 0.32], [1.9, 0.52], [0.6, 0.72], [-2.1, 0.8], [-2.38, 0.56]],
    cabin: [[0.4, 0.7], [-0.4, 1.08], [-1.2, 1.06], [-1.9, 0.78]],
    cabinWidth: 0.68,
  },
};

function extrudeProfile(pts: P[], depth: number, bevel: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Shared geometry and materials (per design / global).
const tireGeo = new THREE.CylinderGeometry(1, 1, 0.34, 18).rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.36, 10).rotateZ(Math.PI / 2);
const tireMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.85 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xc9ced8, metalness: 0.85, roughness: 0.3 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1d24, roughness: 0.6, metalness: 0.2 });
const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff6e0).multiplyScalar(3), toneMapped: false });
const flameGeo = new THREE.ConeGeometry(0.16, 1.3, 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.65);
const geoCache = new Map<CarId, { body: THREE.BufferGeometry; cabin: THREE.BufferGeometry }>();

function designGeo(id: CarId, d: Design): { body: THREE.BufferGeometry; cabin: THREE.BufferGeometry } {
  let g = geoCache.get(id);
  if (!g) {
    g = { body: extrudeProfile(d.body, d.width, 0.12), cabin: extrudeProfile(d.cabin, d.width * d.cabinWidth, 0.1) };
    geoCache.set(id, g);
  }
  return g;
}

export class ProceduralCarFactory implements CarFactory {
  create(id: CarId, color: number): CarModel {
    const d = DESIGNS[id];
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);
    const geos = designGeo(id, d);
    const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b1020, metalness: 0.5, roughness: 0.12, clearcoat: 0.6, envMapIntensity: 0.45 });
    const accentMat = new THREE.MeshStandardMaterial({ color: d.accent, roughness: 0.4, metalness: 0.2 });
    const tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff1830).multiplyScalar(1.6), toneMapped: false });
    const owned: { dispose(): void }[] = [paint, glass, accentMat, tail];

    const bodyMesh = new THREE.Mesh(geos.body, paint);
    const cabinMesh = new THREE.Mesh(geos.cabin, glass);
    bodyMesh.castShadow = cabinMesh.castShadow = true;
    body.add(bodyMesh, cabinMesh);

    const box = (w: number, h: number, l: number, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh => {
      const geo = new THREE.BoxGeometry(w, h, l);
      owned.push(geo);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      body.add(m);
      return m;
    };
    const front = -d.body[2]![0];
    const rear = -d.body[0]![0];
    // Bumpers / splitter / diffuser.
    box(d.width * 0.96, 0.12, 0.35, darkMat, 0, 0.3, front + 0.1);
    box(d.width * 0.9, 0.2, 0.3, darkMat, 0, 0.36, rear - 0.1);
    // Lights.
    const headY = d.body[2]![1] + 0.08;
    for (const sx of [-1, 1]) {
      box(0.42, 0.1, 0.08, headMat, sx * d.width * 0.32, headY, front - 0.02);
    }
    box(d.width * 0.82, 0.09, 0.06, tail, 0, d.body[d.body.length - 1]![1] - 0.05, rear + 0.03);
    // Racing stripe over hood and roof.
    if (d.stripe) {
      const hoodY = (d.body[3]![1] + d.body[4]![1]) / 2 + 0.07;
      const stripe = box(0.34, 0.02, 1.3, accentMat, 0, hoodY, front + 1.0);
      stripe.rotation.x = -0.12;
    }
    if (d.scoop) box(0.6, 0.18, 0.7, darkMat, 0, d.body[4]![1] + 0.06, -0.3 + front + 1.6);
    // Spoilers.
    const deckY = d.body[d.body.length - 2]![1];
    if (d.spoiler === 'lip') box(d.width * 0.86, 0.06, 0.28, paint, 0, deckY + 0.05, rear - 0.25);
    if (d.spoiler === 'wing' || d.spoiler === 'big') {
      const h = d.spoiler === 'big' ? 0.42 : 0.28;
      for (const sx of [-1, 1]) box(0.06, h, 0.18, darkMat, sx * d.width * 0.3, deckY + h / 2, rear - 0.3);
      box(d.width * (d.spoiler === 'big' ? 1.0 : 0.86), 0.06, 0.42, d.spoiler === 'big' ? darkMat : paint, 0, deckY + h, rear - 0.32);
    }
    if (d.fins) for (const sx of [-1, 1]) box(0.05, 0.28, 0.9, paint, sx * d.width * 0.44, deckY + 0.1, rear - 0.6);

    // Wheels.
    const wheels: THREE.Object3D[] = [];
    const steer: THREE.Object3D[] = [];
    const rearContacts: THREE.Vector3[] = [];
    for (const zf of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const pivot = new THREE.Group();
        pivot.position.set((sx * d.track) / 2, d.wheelR, (zf * d.wheelBase) / 2);
        const wheel = new THREE.Group();
        const tire = new THREE.Mesh(tireGeo, tireMat);
        tire.scale.set(1, d.wheelR, d.wheelR);
        tire.castShadow = true;
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.scale.set(1, d.wheelR, d.wheelR);
        wheel.add(tire, rim);
        pivot.add(wheel);
        root.add(pivot);
        wheels.push(wheel);
        if (zf < 0) steer.push(pivot);
        else rearContacts.push(new THREE.Vector3((sx * d.track) / 2, 0.05, d.wheelBase / 2));
      }
    }

    // Nitro flames.
    const flames: THREE.Mesh[] = [];
    const exhausts: THREE.Vector3[] = [];
    const flameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x4fc3ff).multiplyScalar(3),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    owned.push(flameMat);
    for (const sx of [-1, 1]) {
      const f = new THREE.Mesh(flameGeo, flameMat);
      const p = new THREE.Vector3(sx * d.width * 0.22, 0.38, rear + 0.05);
      f.position.copy(p);
      f.visible = false;
      body.add(f);
      flames.push(f);
      exhausts.push(p);
    }

    const allMats = [paint, glass, accentMat, tail];
    return {
      root,
      body,
      wheels,
      steer,
      wheelRadius: d.wheelR,
      paint,
      tail,
      flames,
      rearContacts,
      exhausts,
      setColor(hex: number) {
        paint.color.setHex(hex);
      },
      setGhost(on: boolean) {
        root.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          m.castShadow = !on;
          if (on && !allMats.includes(m.material as never)) {
            m.material = (m.material as THREE.Material).clone();
            owned.push(m.material as THREE.Material);
          }
          const mat = m.material as THREE.Material;
          mat.transparent = on;
          mat.opacity = on ? 0.38 : 1;
          mat.depthWrite = !on;
        });
      },
      dispose() {
        for (const o of owned) o.dispose();
      },
    };
  }
}
