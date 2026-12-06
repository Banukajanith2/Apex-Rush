import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { CarId, PartKey, WheelSetup } from '@apex/shared';
import { ProceduralCarFactory, wheelPreview, wheelSize } from './carFactory';
import { nitroBottleGeometry } from './world';
import { nitroBottleTexture } from './textures';

/**
 * Small studio renders of the garage parts (engine, gearbox, turbo, coilover, brake, nitro bottle, tyre) and of
 * the rim styles, as data URLs for the garage cards. One offscreen renderer draws them a few per frame and is
 * released once the queue has been empty for a while. Everything is modelled here from primitives (original).
 */

const W = 300;
const H = 210;

let renderer: THREE.WebGLRenderer | null = null;
let env: THREE.Texture | null = null;
let idleTimer = 0;
const cache = new Map<string, Promise<string>>();
const queue: { key: string; build: () => THREE.Object3D; view: View; done: (url: string) => void }[] = [];
let pumping = false;

interface View {
  /** Camera direction (from the object), normalised later. */
  dir: [number, number, number];
  /** Extra zoom: >1 fills more of the frame. */
  zoom?: number;
}

function ensureRenderer(): THREE.WebGLRenderer {
  if (renderer) return renderer;
  const canvas = document.createElement('canvas');
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return renderer;
}

function release(): void {
  if (!renderer) return;
  env?.dispose();
  env = null;
  renderer.dispose();
  renderer.forceContextLoss();
  renderer = null;
}

function renderOne(job: (typeof queue)[number]): string {
  const r = ensureRenderer();
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.85;
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-3, 5, 4);
  const rim = new THREE.DirectionalLight(0xbfe4ff, 2.2);
  rim.position.set(4, 2, -4);
  const fill = new THREE.DirectionalLight(0xffd2a0, 0.7);
  fill.position.set(4, -1, 3);
  scene.add(key, rim, fill);
  const obj = job.build();
  scene.add(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const cam = new THREE.PerspectiveCamera(26, W / H, 0.01, 100);
  const dir = new THREE.Vector3(...job.view.dir).normalize();
  const fit = sphere.radius / Math.sin(THREE.MathUtils.degToRad(26 / 2)) / (job.view.zoom ?? 1);
  cam.position.copy(sphere.center).addScaledVector(dir, fit);
  cam.lookAt(sphere.center);
  r.render(scene, cam);
  const url = r.domElement.toDataURL('image/png');
  (obj.userData.dispose as (() => void) | undefined)?.();
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.shared) return;
    m.geometry.dispose();
    for (const x of Array.isArray(m.material) ? m.material : [m.material]) x.dispose();
  });
  return url;
}

function pump(): void {
  if (pumping) return;
  pumping = true;
  const step = (): void => {
    const t0 = performance.now();
    // A few per frame, so opening the garage doesn't hitch.
    while (queue.length && performance.now() - t0 < 12) {
      const job = queue.shift()!;
      let url = '';
      try {
        url = renderOne(job);
      } catch (e) {
        console.warn('Part icon failed', job.key, e);
      }
      job.done(url);
    }
    if (queue.length) requestAnimationFrame(step);
    else {
      pumping = false;
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (!queue.length) release();
      }, 4000);
    }
  };
  requestAnimationFrame(step);
}

function request(key: string, build: () => THREE.Object3D, view: View): Promise<string> {
  let p = cache.get(key);
  if (!p) {
    p = new Promise<string>((done) => queue.push({ key, build, view, done }));
    cache.set(key, p);
    pump();
  }
  return p;
}

// ---------------------------------------------------------------------------------------------
// Materials and models
// ---------------------------------------------------------------------------------------------

const mat = {
  alu: () => new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 0.9, roughness: 0.32 }),
  cast: () => new THREE.MeshStandardMaterial({ color: 0x4a4c52, metalness: 0.75, roughness: 0.55 }),
  steel: () => new THREE.MeshStandardMaterial({ color: 0xdfe2e7, metalness: 1, roughness: 0.18 }),
  black: () => new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.4, roughness: 0.45 }),
  paint: (hex: number) => new THREE.MeshPhysicalMaterial({ color: hex, metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
};

function gearShape(r: number, teeth: number, hole: number): THREE.Shape {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.86;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}

function engine(): THREE.Object3D {
  const g = new THREE.Group();
  const block = mat.cast();
  const red = mat.paint(0xc4161c);
  const alu = mat.alu();
  const black = mat.black();
  // Block, sump, two angled banks with red ribbed covers (a V8), intake plenum with runners, pulleys and belt.
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.7, 1.6, 3, 0.06), block).translateY(0.35));
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.25, 1.4, 2, 0.05), black).translateY(-0.12));
  for (const s of [-1, 1]) {
    const bank = new THREE.Group();
    bank.position.set(s * 0.42, 0.78, 0);
    bank.rotation.z = -s * 0.5;
    bank.add(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.36, 1.55, 3, 0.05), block));
    const cover = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.18, 1.5, 3, 0.07), red);
    cover.position.y = 0.26;
    bank.add(cover);
    for (let i = 0; i < 6; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.035), alu);
      rib.position.set(0, 0.36, -0.55 + i * 0.22);
      bank.add(rib);
    }
    g.add(bank);
  }
  const plenum = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.26, 1.3, 4, 0.1), alu);
  plenum.position.y = 1.28;
  g.add(plenum);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const run = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 12), alu);
      run.position.set(s * 0.26, 1.12, -0.45 + i * 0.3);
      run.rotation.z = s * 0.95;
      g.add(run);
    }
  }
  const throttle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 24).rotateX(Math.PI / 2), black);
  throttle.position.set(0, 1.28, -0.75);
  g.add(throttle);
  for (const [y, r] of [[0.15, 0.22], [0.62, 0.14], [0.45, 0.12]] as const) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 28).rotateX(Math.PI / 2), alu);
    p.position.set(y === 0.15 ? 0 : y === 0.62 ? -0.32 : 0.34, y, -0.88);
    g.add(p);
  }
  g.rotation.y = 0.5;
  return g;
}

function transmission(): THREE.Object3D {
  const g = new THREE.Group();
  const steel = mat.steel();
  const alu = mat.alu();
  // Three meshing gears on shafts in front of a ribbed aluminium casing.
  const ext = (r: number, teeth: number, depth: number): THREE.BufferGeometry =>
    new THREE.ExtrudeGeometry(gearShape(r, teeth, r * 0.22), { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -depth / 2);
  const gears: [number, number, number, number][] = [[0.62, 24, -0.38, 0.1], [0.4, 16, 0.6, -0.28], [0.3, 12, 0.2, 0.62]];
  for (const [r, teeth, x, y] of gears) {
    const m = new THREE.Mesh(ext(r, teeth, 0.16), steel);
    m.position.set(x, y, 0.3);
    m.rotation.z = Math.random();
    g.add(m);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.9, 20).rotateX(Math.PI / 2), alu);
    shaft.position.set(x, y, 0.05);
    g.add(shaft);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.22, 24).rotateX(Math.PI / 2), steel);
    hub.position.set(x, y, 0.3);
    g.add(hub);
  }
  const case_ = new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.7, 0.4, 4, 0.12), mat.cast());
  case_.position.set(0.1, 0.05, -0.35);
  g.add(case_);
  g.rotation.set(-0.25, 0.45, 0);
  return g;
}

function turbo(): THREE.Object3D {
  const g = new THREE.Group();
  const alu = mat.alu();
  const iron = mat.cast();
  const steel = mat.steel();
  // Compressor snail (aluminium) and turbine snail (cast iron) on a centre cartridge, with the open inlet showing
  // the compressor wheel, and a tangent outlet pipe.
  const snail = (m: THREE.Material, r: number, tube: number, z: number): void => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 20, 48, Math.PI * 1.75), m);
    t.position.z = z;
    g.add(t);
    const out = new THREE.Mesh(new THREE.CylinderGeometry(tube * 0.95, tube * 0.95, r * 1.3, 24), m);
    out.position.set(r, r * 0.55, z);
    g.add(out);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, tube * 1.2, 40).rotateX(Math.PI / 2), m);
    disc.position.z = z;
    g.add(disc);
  };
  snail(alu, 0.55, 0.26, 0.42);
  snail(iron, 0.45, 0.22, -0.42);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 32).rotateX(Math.PI / 2), steel);
  g.add(core);
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.42, 40, 1, true).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }));
  inlet.position.z = 0.78;
  g.add(inlet);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 12, 48), steel);
  lip.position.z = 0.99;
  g.add(lip);
  for (let i = 0; i < 10; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.3, 0.26), steel);
    const a = (i / 10) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.72);
    blade.rotation.set(0, 0.5, a);
    g.add(blade);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), steel);
  nose.position.z = 0.84;
  g.add(nose);
  g.rotation.set(0.15, 0.95, 0);
  return g;
}

function suspension(): THREE.Object3D {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd0a24a, metalness: 1, roughness: 0.25 });
  const red = mat.paint(0xd21c24);
  const black = mat.black();
  const steel = mat.steel();
  // Coilover: shock body, piston rod, red coil spring between spring perches, top mount and bottom eye.
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.5, 32), black).translateY(-0.35));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 16), steel).translateY(0.75));
  for (const y of [-0.05, 1.08]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 40), gold).translateY(y));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 32), gold).translateY(-0.15));
  const pts: THREE.Vector3[] = [];
  const turns = 6.5;
  for (let i = 0; i <= 260; i++) {
    const f = i / 260;
    const a = f * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * 0.29, 0.0 + f * 1.04, Math.sin(a) * 0.29));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.055, 12), red));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.22, 32), black).translateY(1.25));
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 12, 28), gold);
  eye.position.y = -1.18;
  g.add(eye);
  g.rotation.set(0.1, 0.4, -0.5);
  return g;
}

function brakes(): THREE.Object3D {
  const g = new THREE.Group();
  // Drilled and slotted disc on a dark hat, with a big red six-pot caliper over the edge.
  const disc = new THREE.Shape();
  disc.absarc(0, 0, 1, 0, Math.PI * 2, false);
  const hole = (x: number, y: number, r: number): void => {
    const p = new THREE.Path();
    p.absarc(x, y, r, 0, Math.PI * 2, true);
    disc.holes.push(p);
  };
  hole(0, 0, 0.42);
  for (let ring = 0; ring < 3; ring++) {
    const r = 0.58 + ring * 0.13;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + ring * 0.18;
      hole(Math.cos(a) * r, Math.sin(a) * r, 0.03);
    }
  }
  const discGeo = new THREE.ExtrudeGeometry(disc, { depth: 0.12, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -0.06);
  g.add(new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({ color: 0x9a9ea6, metalness: 0.95, roughness: 0.33 })));
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 40).rotateX(Math.PI / 2), mat.black());
  hat.position.z = 0.08;
  g.add(hat);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 10).rotateX(Math.PI / 2), mat.steel());
    stud.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.24);
    g.add(stud);
  }
  const cal = new THREE.Group();
  const red = mat.paint(0xd8262e);
  const body = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.15, 16, 32, 1.1), red);
  body.scale.z = 2.2;
  cal.add(body);
  const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.3, 0.5, 3, 0.08), red);
  bridge.position.set(Math.cos(0.55) * 0.86, Math.sin(0.55) * 0.86, 0);
  cal.add(bridge);
  cal.rotation.z = 0.1;
  g.add(cal);
  g.rotation.set(-0.2, 0.55, 0);
  return g;
}

function nitro(): THREE.Object3D {
  const tex = nitroBottleTexture();
  const m = new THREE.Mesh(nitroBottleGeometry(), [
    new THREE.MeshStandardMaterial({ map: tex, metalness: 0.55, roughness: 0.28 }),
    new THREE.MeshStandardMaterial({ color: 0xe3e7ec, metalness: 1, roughness: 0.18 }),
    new THREE.MeshStandardMaterial({ color: 0x18191b, metalness: 0.1, roughness: 0.55 }),
  ]);
  m.rotation.set(0.1, 0.9, -0.42);
  const g = new THREE.Group();
  g.add(m);
  return g;
}

function tyre(id: CarId, wheels: WheelSetup): THREE.Object3D {
  const g = wheelPreview(id, wheels);
  g.traverse((o) => (o.userData.shared = true));
  g.rotation.y = -0.65;
  g.rotation.z = 0.08;
  return g;
}

const PART_VIEWS: Record<PartKey, View> = {
  engine: { dir: [0.35, 0.55, 1], zoom: 1.12 },
  transmission: { dir: [0, 0.1, 1], zoom: 1.12 },
  turbo: { dir: [0.1, 0.2, 1], zoom: 1.1 },
  suspension: { dir: [0, 0.05, 1], zoom: 1.2 },
  brakes: { dir: [0, 0.15, 1], zoom: 1.12 },
  nitro: { dir: [0, 0.1, 1], zoom: 1.25 },
  tyres: { dir: [0, 0.12, 1], zoom: 1.15 },
};

/** A data URL of a part's icon (tyres show this car's own wheel). */
export function partIcon(part: PartKey, id: CarId, wheels: WheelSetup): Promise<string> {
  if (part === 'tyres') return request(`tyres:${id}:${wheels.rim}:${wheels.rimColor}:${wheels.caliper}`, () => tyre(id, wheels), PART_VIEWS.tyres);
  const build = { engine, transmission, turbo, suspension, brakes, nitro }[part];
  return request(part, build, PART_VIEWS[part]);
}

/** A data URL of a wheel with these options, three-quarter from the outside. */
export function rimIcon(id: CarId, wheels: WheelSetup): Promise<string> {
  const { r } = wheelSize(id);
  return request(`rim:${id}:${wheels.rim}:${wheels.rimColor}:${wheels.caliper}`, () => {
    const g = wheelPreview(id, wheels);
    g.traverse((o) => (o.userData.shared = true));
    g.rotation.y = -Math.PI / 2 + 0.42;
    g.scale.setScalar(1 / r);
    return g;
  }, { dir: [0, 0.08, 1], zoom: 1.55 });
}

let carFactory: ProceduralCarFactory | null = null;

/** A data URL of a car in a paint and body design, seen from the front three-quarter (garage design cards). */
export function carIcon(id: CarId, color: number, vinyl: number, wheels: WheelSetup): Promise<string> {
  return request(`car:${id}:${color}:${vinyl}:${wheels.rim}:${wheels.rimColor}:${wheels.caliper}`, () => {
    carFactory ??= new ProceduralCarFactory();
    const model = carFactory.create(id, color, vinyl, 0, wheels);
    for (const f of model.flames) f.visible = false;
    model.root.traverse((o) => (o.userData.shared = true));
    model.root.userData.dispose = () => model.dispose();
    return model.root;
  }, { dir: [1, 0.3, -0.55], zoom: 1.22 });
}
