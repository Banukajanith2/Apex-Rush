// Offline bake for Downtown (run with `node e2e/citybake.mjs <download folder>`, dev server on :5180).
// Renders modules of the Poly Haven modular facade kits (CC0) head-on with an orthographic camera into 512 px tiles:
// - colour: unlit albedo (base colour map x colour);
// - normal: the view-space normal with the normal maps applied; for a front view that is a tangent-space normal map;
// - mask: R = wall (the kit's plain wall material, replaced in the game by a wall photo), G = roughness, B = glass.
// tools/citytex.py packs these with the photo materials into the texture arrays the game loads.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const SIZE = 512;

interface Kit {
  json: string;
  bin: string;
  files: Record<string, string>;
  /** Materials whose pixels count as wall (replaced by a photo in the game) and as glass. */
  wall: string[];
  glass: string[];
}

interface Module {
  name: string;
  /** Node names drawn for this module (wall piece, window/door piece). */
  nodes: string[];
  /** Region in the kit's world space: x0, x1, y0, y1 (metres); default: the first node's bounding box. */
  region?: [number, number, number, number];
}

let scene: THREE.Group | null = null;
let wallMats = new Set<string>();
let glassMats = new Set<string>();
const canvas = document.createElement('canvas');
canvas.width = canvas.height = SIZE;
const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true });
r.outputColorSpace = THREE.SRGBColorSpace;

async function loadKit(k: Kit): Promise<string> {
  const g = JSON.parse(k.json) as { buffers: { uri: string }[]; images?: { uri: string }[] };
  g.buffers[0]!.uri = 'data:application/octet-stream;base64,' + k.bin;
  for (const im of g.images ?? []) im.uri = k.files[im.uri] ?? im.uri;
  scene = (await new GLTFLoader().parseAsync(JSON.stringify(g), '')).scene;
  wallMats = new Set(k.wall);
  glassMats = new Set(k.glass);
  // Wait for the textures.
  const imgs: HTMLImageElement[] = [];
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (m) for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t?.image) imgs.push(t.image as HTMLImageElement);
  });
  for (let i = 0; i < 300 && imgs.some((im) => !(im.complete ?? true) && !(im as unknown as ImageBitmap).width); i++) await new Promise((res) => setTimeout(res, 50));
  scene.updateMatrixWorld(true);
  const names: string[] = [];
  scene.traverse((o) => o.name && names.push(o.name));
  return `kit: ${names.length} nodes`;
}

type Pass = 'colour' | 'normal' | 'mask';
let lastRegion: number[] = [];

/** A material per source material and pass (cached). */
const cache = new Map<string, THREE.Material>();
function passMaterial(src: THREE.MeshStandardMaterial, pass: Pass): THREE.Material {
  const key = src.uuid + pass;
  let m = cache.get(key);
  if (m) return m;
  if (pass === 'colour') {
    m = new THREE.MeshBasicMaterial({ map: src.map, color: src.color, side: THREE.DoubleSide, transparent: false });
  } else if (pass === 'normal') {
    m = new THREE.MeshNormalMaterial({ normalMap: src.normalMap, normalScale: src.normalScale, side: THREE.DoubleSide });
  } else {
    const wall = wallMats.has(src.name) ? 1 : 0;
    const glass = glassMats.has(src.name) ? 1 : 0;
    m = new THREE.ShaderMaterial({
      uniforms: { rmap: { value: src.roughnessMap }, rough: { value: src.roughness }, hasMap: { value: src.roughnessMap ? 1 : 0 }, wall: { value: wall }, glass: { value: glass } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // Roughness is the glTF metallic-roughness texture's G channel times the factor.
      fragmentShader: `uniform sampler2D rmap; uniform float rough, hasMap, wall, glass; varying vec2 vUv;
        void main() {
          float r = rough * (hasMap > 0.5 ? texture2D(rmap, vUv).g : 1.0);
          gl_FragColor = vec4(wall, glass > 0.5 ? 0.06 : r, glass, 1.0);
        }`,
      side: THREE.DoubleSide,
    });
  }
  cache.set(key, m);
  return m;
}

function render(mod: Module, pass: Pass): string {
  const want = new Set(mod.nodes);
  const holder = new THREE.Scene();
  scene!.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // Nodes with several materials load as a group of meshes with suffixed names: match any ancestor.
    let hit = false;
    for (let p: THREE.Object3D | null = mesh; p && !hit; p = p.parent) hit = want.has(p.name);
    if (!hit) return;
    const c = new THREE.Mesh(mesh.geometry, passMaterial(mesh.material as THREE.MeshStandardMaterial, pass));
    c.matrixAutoUpdate = false;
    c.matrix.copy(mesh.matrixWorld);
    holder.add(c);
  });
  let reg = mod.region;
  if (!reg) {
    let first: THREE.Object3D | undefined;
    scene!.traverse((o) => { if (!first && o.name === mod.nodes[0]) first = o; });
    const b = new THREE.Box3().setFromObject(first!);
    reg = [b.min.x, b.max.x, b.min.y, b.max.y];
  }
  const [x0, x1, y0, y1] = reg;
  lastRegion = reg;
  const cam = new THREE.OrthographicCamera(x0, x1, y1, y0, -50, 50);
  cam.position.set(0, 0, 20);
  cam.lookAt(0, 0, 0);
  // Behind the wall: black (no colour, a flat normal, no mask). The wall piece fills the whole region anyway.
  r.setClearColor(pass === 'normal' ? new THREE.Color(0.5, 0.5, 1) : 0x000000, 1);
  // Normals and masks are data: write them as they are.
  r.outputColorSpace = pass === 'colour' ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
  r.render(holder, cam);
  return canvas.toDataURL('image/png');
}

declare global {
  interface Window {
    cityBake: { loadKit(k: Kit): Promise<string>; module(m: Module): { colour: string; normal: string; mask: string; region: number[] } };
  }
}

window.cityBake = {
  loadKit,
  module(m) {
    const out = { colour: render(m, 'colour'), normal: render(m, 'normal'), mask: render(m, 'mask'), region: [] as number[] };
    out.region = lastRegion;
    return out;
  },
};
(window as unknown as { cityBakeReady: boolean }).cityBakeReady = true;
