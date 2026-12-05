/**
 * App icon / favicon renderer (dev tool, not part of the game build).
 * Renders one of the game's own cars close up from a low front three-quarter angle, adds a headlight flare and a
 * sky with speed streaks, and crops it into a rounded tile. `node e2e/icon.mjs` (dev server running) writes the PNGs.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ProceduralCarFactory } from '../src/render/carFactory';

const S = 1024;

function skyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, S * 0.35, S);
  grad.addColorStop(0, '#0f2f52');
  grad.addColorStop(0.45, '#3f7fb4');
  grad.addColorStop(0.75, '#b9cfdc');
  grad.addColorStop(1, '#ffd79a');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // Sun glow, top left.
  const sun = g.createRadialGradient(S * 0.12, S * 0.18, 0, S * 0.12, S * 0.18, S * 0.7);
  sun.addColorStop(0, 'rgba(255,240,210,0.85)');
  sun.addColorStop(0.25, 'rgba(255,220,170,0.25)');
  sun.addColorStop(1, 'rgba(255,220,170,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, S, S);
  // Speed streaks.
  let seed = 7;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * S * 1.2 - S * 0.1;
    const y = rnd() * S * 0.75;
    const len = S * (0.15 + rnd() * 0.45);
    g.strokeStyle = `rgba(255,255,255,${0.08 + rnd() * 0.28})`;
    g.lineWidth = 1 + rnd() * 3;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + len * 0.22);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(S, S);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = skyTexture();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const key = new THREE.DirectionalLight(0xfff1dc, 3.2);
key.position.set(-5, 7, -6);
const rim = new THREE.DirectionalLight(0x9fd0ff, 2.2);
rim.position.set(6, 3, 5);
scene.add(key, rim, new THREE.HemisphereLight(0xbcd8ff, 0x3a3226, 0.7));

renderer.shadowMap.enabled = true;
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = key.shadow.camera.bottom = -6;
key.shadow.camera.right = key.shadow.camera.top = 6;
key.shadow.radius = 6;
// Road: dark asphalt fading into a warm haze at the horizon, with a faint lane line.
scene.fog = new THREE.Fog(0xd9c7a6, 9, 40);
const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x34373c, roughness: 0.55, metalness: 0.1 }));
road.receiveShadow = true;
scene.add(road);
const lane = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 200).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.7 }));
lane.position.set(1.7, 0.005, 0);
scene.add(lane);

const car = new ProceduralCarFactory().create('phantom', 0xffb21a);
car.root.traverse((o) => {
  if ((o as THREE.Mesh).isMesh) o.castShadow = true;
});
scene.add(car.root);
// Front wheels turned slightly towards the camera for a sense of motion.
for (const s of car.steer) s.rotation.y = 0.18;

// The car faces -z. Low camera off the front-left corner, close enough to crop the car.
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);
camera.position.set(-1.9, 0.68, -5.3);
camera.lookAt(0.05, 0.5, -0.9);
camera.rotateZ(-0.1);
renderer.render(scene, camera);

// Headlight positions (the merged headlight mesh: MeshBasicMaterial with an over-bright white).
const lights: THREE.Vector3[] = [];
car.root.updateMatrixWorld(true);
car.root.traverse((o) => {
  const m = o as THREE.Mesh;
  const mat = m.material as THREE.MeshBasicMaterial;
  // Pure over-bright white only: the nitro flames are over-bright too, but blue.
  if (!m.isMesh || !m.visible || !mat?.isMeshBasicMaterial || Math.min(mat.color.r, mat.color.g, mat.color.b) < 2) return;
  m.geometry.computeBoundingBox();
  const b = m.geometry.boundingBox!;
  const y = (b.min.y + b.max.y) / 2;
  for (const x of [b.min.x + 0.12, b.max.x - 0.12]) lights.push(new THREE.Vector3(x, y, b.min.z).applyMatrix4(m.matrixWorld));
});

const out = document.createElement('canvas');
out.width = out.height = S;
const g = out.getContext('2d')!;
g.drawImage(renderer.domElement, 0, 0);
// Headlight flares: soft bloom, a hot core and a horizontal anamorphic streak.
for (const p of lights) {
  const v = p.clone().project(camera);
  if (v.z > 1) continue;
  const x = (v.x * 0.5 + 0.5) * S;
  const y = (-v.y * 0.5 + 0.5) * S;
  const near = Math.min(1, 6 / camera.position.distanceTo(p));
  const r = S * 0.1 * near;
  g.globalCompositeOperation = 'lighter';
  const glow = g.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, 'rgba(235,248,255,0.95)');
  glow.addColorStop(0.2, 'rgba(140,210,255,0.4)');
  glow.addColorStop(1, 'rgba(60,140,255,0)');
  g.fillStyle = glow;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  const streak = g.createLinearGradient(x - r * 3, y, x + r * 3, y);
  streak.addColorStop(0, 'rgba(120,200,255,0)');
  streak.addColorStop(0.5, 'rgba(220,240,255,0.75)');
  streak.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = streak;
  g.fillRect(x - r * 3, y - r * 0.035, r * 6, r * 0.07);
  g.globalCompositeOperation = 'source-over';
}

/** Rounded tile at `size` px: black rim, the render inside, a faint inner highlight. */
function tile(size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const t = c.getContext('2d')!;
  const rad = size * 0.22;
  t.fillStyle = '#0b0d10';
  t.beginPath();
  t.roundRect(0, 0, size, size, rad);
  t.fill();
  const inset = Math.max(1, size * 0.035);
  t.save();
  t.beginPath();
  t.roundRect(inset, inset, size - inset * 2, size - inset * 2, rad - inset);
  t.clip();
  t.imageSmoothingQuality = 'high';
  t.drawImage(out, inset, inset, size - inset * 2, size - inset * 2);
  t.restore();
  if (size >= 64) {
    t.strokeStyle = 'rgba(255,255,255,0.18)';
    t.lineWidth = Math.max(1, size * 0.006);
    t.beginPath();
    t.roundRect(inset, inset, size - inset * 2, size - inset * 2, rad - inset);
    t.stroke();
  }
  return c;
}

const preview = tile(512);
document.body.appendChild(preview);
(window as unknown as { iconPngs: () => Record<number, string> }).iconPngs = () =>
  Object.fromEntries([512, 192, 180, 64, 32].map((s) => [s, tile(s).toDataURL('image/png')]));
(window as unknown as { iconReady: boolean }).iconReady = true;
