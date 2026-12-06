// Offline bake for the environment assets (run with `node e2e/envbake.mjs`, dev server on :5180).
// - Trees from @dgreenheck/ez-tree (MIT): a few variants, thinned for real-time use, exported as plain geometry,
//   plus a side-view billboard atlas for the far trees.
// - Rocks from Poly Haven (CC0): simplified to a few hundred triangles each.
// - Textures re-encoded at the size the game needs.
// The game never imports ez-tree: it loads the baked pack (public/env/).
import * as THREE from 'three';
import { Tree } from '@dgreenheck/ez-tree';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PackManifest, PackMesh } from '../src/render/envPack';

type Json = Record<string, unknown>;

interface TreeSpec {
  id: string;
  preset: string;
  seed: number;
  /** Multipliers for branch children (level 0) and leaves per branch. */
  thin: number;
  leaves: number;
  tweak?: (o: Json) => void;
}

type Opts = { branch: Record<string, Record<string, number>>; leaves: Record<string, number> };

/** Pines: full branch count, cheap branch tubes, fewer but bigger needle cards, branches from low on the trunk. */
const pine = (o: Json): void => {
  const t = o as unknown as Opts;
  t.branch['sections']![1] = 3;
  t.branch['segments']![1] = 3;
  t.branch['sections']![0] = 10;
  t.branch['segments']![0] = 6;
  t.branch['start']![1] = 0.14;
  t.leaves['size']! *= 2;
};
const aspen = (o: Json): void => {
  const t = o as unknown as Opts;
  for (const l of [1, 2]) {
    t.branch['sections']![l] = 4;
    t.branch['segments']![l] = 3;
  }
  t.leaves['size']! *= 1.35;
  t.leaves['tint'] = 0xa8d878;
};

const TREES: TreeSpec[] = [
  { id: 'pine1', preset: 'Pine Medium', seed: 13977, thin: 1, leaves: 0.36, tweak: pine },
  { id: 'pine2', preset: 'Pine Medium', seed: 2201, thin: 1, leaves: 0.36, tweak: pine },
  { id: 'pine3', preset: 'Pine Large', seed: 777, thin: 0.85, leaves: 0.5, tweak: pine },
  { id: 'pine4', preset: 'Pine Small', seed: 51, thin: 1, leaves: 0.4, tweak: pine },
  { id: 'aspen1', preset: 'Aspen Medium', seed: 9, thin: 1, leaves: 0.8, tweak: aspen },
  { id: 'aspen2', preset: 'Aspen Medium', seed: 4410, thin: 1, leaves: 0.8, tweak: aspen },
];

/** Writes typed arrays into one growing buffer, 4-byte aligned. */
class PackWriter {
  private parts: ArrayBuffer[] = [];
  private size = 0;
  add(a: Float32Array | Uint32Array): number {
    const off = this.size;
    const copy = a.slice().buffer as ArrayBuffer;
    this.parts.push(copy);
    this.size += copy.byteLength;
    return off;
  }
  bytes(): Uint8Array {
    const out = new Uint8Array(this.size);
    let o = 0;
    for (const p of this.parts) {
      out.set(new Uint8Array(p), o);
      o += p.byteLength;
    }
    return out;
  }
}

function writeMesh(w: PackWriter, g: THREE.BufferGeometry): PackMesh {
  const attrs: PackMesh['attrs'] = {};
  for (const name of ['position', 'normal', 'uv'] as const) {
    const a = g.getAttribute(name) as THREE.BufferAttribute | undefined;
    if (!a) continue;
    attrs[name] = [w.add(new Float32Array(a.array)), a.count, a.itemSize];
  }
  const idx = g.getIndex()!;
  g.computeBoundingBox();
  const b = g.boundingBox!;
  return {
    attrs,
    index: [w.add(new Uint32Array(idx.array)), idx.count],
    groups: g.groups.map((gr) => [gr.start, gr.count]),
    box: [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z],
  };
}

function geoFrom(src: { verts: number[]; normals: number[]; uvs: number[]; indices: number[] }): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(src.verts, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(src.normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(src.uvs, 2));
  g.setIndex(src.indices);
  return g;
}

/** Bark + leaves in one geometry (group 0 bark, group 1 leaves), base at y = 0, scaled to 1 unit tall. */
function treeGeometry(tree: Tree): { geo: THREE.BufferGeometry; height: number } {
  const bark = geoFrom(tree.branches);
  const leaves = geoFrom(tree.leaves);
  const box = new THREE.Box3().setFromBufferAttribute(bark.getAttribute('position') as THREE.BufferAttribute);
  box.union(new THREE.Box3().setFromBufferAttribute(leaves.getAttribute('position') as THREE.BufferAttribute));
  const h = box.max.y - box.min.y;
  const g = new THREE.BufferGeometry();
  const nb = bark.getAttribute('position').count;
  for (const name of ['position', 'normal', 'uv']) {
    const a = bark.getAttribute(name) as THREE.BufferAttribute;
    const b = leaves.getAttribute(name) as THREE.BufferAttribute;
    const arr = new Float32Array(a.array.length + b.array.length);
    arr.set(a.array as Float32Array);
    arr.set(b.array as Float32Array, a.array.length);
    g.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize));
  }
  const ib = bark.getIndex()!.array;
  const il = leaves.getIndex()!.array;
  const idx = new Uint32Array(ib.length + il.length);
  idx.set(ib);
  for (let i = 0; i < il.length; i++) idx[ib.length + i] = il[i]! + nb;
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.addGroup(0, ib.length, 0);
  g.addGroup(ib.length, il.length, 1);
  g.translate(0, -box.min.y, 0);
  g.scale(1 / h, 1 / h, 1 / h);
  return { geo: g, height: h };
}

function makeTree(spec: TreeSpec): Tree {
  const t = new Tree();
  t.loadPreset(spec.preset);
  const o = t.options as unknown as { seed: number; branch: { children: Record<number, number> }; leaves: { count: number } };
  o.seed = spec.seed;
  o.branch.children[0] = Math.round(o.branch.children[0]! * spec.thin);
  o.leaves.count = Math.max(4, Math.round(o.leaves.count * spec.leaves));
  spec.tweak?.(t.options as unknown as Json);
  t.generate();
  return t;
}

async function texturesLoaded(root: THREE.Object3D): Promise<void> {
  const pending: HTMLImageElement[] = [];
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (!m) return;
    for (const v of Object.values(m)) if (v instanceof THREE.Texture && v.image instanceof HTMLImageElement) pending.push(v.image);
  });
  for (let i = 0; i < 200 && pending.some((im) => !im.complete || !im.naturalWidth); i++) await new Promise((r) => setTimeout(r, 50));
}

const TILE_W = 256;
const TILE_H = 512;

/** Side views of every tree in one atlas row (transparent background, leaf-coloured fringe). */
async function impostorAtlas(trees: Tree[]): Promise<{ png: string; aspects: number[] }> {
  const canvas = document.createElement('canvas');
  canvas.width = TILE_W * trees.length;
  canvas.height = TILE_H;
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.setClearColor(0x1d2a16, 0);
  r.autoClear = false;
  r.clear();
  const aspects: number[] = [];
  for (let i = 0; i < trees.length; i++) {
    const tree = trees[i]!;
    await texturesLoaded(tree);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3226, 1.6));
    const key = new THREE.DirectionalLight(0xfff3e0, 1.6);
    key.position.set(0.4, 1, 1);
    scene.add(key);
    scene.add(tree);
    tree.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(tree);
    const h = box.max.y - box.min.y;
    const w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
    const half = Math.max(w / 2, h / 4) * 1.02;
    aspects.push((half * 2) / h);
    const cx = (box.max.x + box.min.x) / 2;
    const cam = new THREE.OrthographicCamera(-half, half, box.max.y, box.min.y, -1000, 1000);
    cam.position.set(cx, 0, 500);
    cam.lookAt(cx, 0, 0);
    r.setViewport(i * TILE_W, 0, TILE_W, TILE_H);
    r.setScissor(i * TILE_W, 0, TILE_W, TILE_H);
    r.setScissorTest(true);
    r.render(scene, cam);
    scene.remove(tree);
  }
  const png = canvas.toDataURL('image/png');
  r.dispose();
  return { png, aspects };
}

async function loadGltf(json: string, bin: string): Promise<THREE.Group> {
  const g = JSON.parse(json) as { buffers: { uri: string }[]; images?: unknown; textures?: unknown; materials?: { pbrMetallicRoughness?: Json; normalTexture?: unknown }[] };
  g.buffers[0]!.uri = 'data:application/octet-stream;base64,' + bin;
  // Geometry only: textures are copied separately.
  delete g.images;
  delete g.textures;
  for (const m of g.materials ?? []) {
    delete m.normalTexture;
    if (m.pbrMetallicRoughness) {
      delete m.pbrMetallicRoughness['baseColorTexture'];
      delete m.pbrMetallicRoughness['metallicRoughnessTexture'];
    }
  }
  const gltf = await new GLTFLoader().parseAsync(JSON.stringify(g), '');
  return gltf.scene;
}

/** One rock: world transform applied, base at y = 0, centred, simplified to about `tris` triangles. */
async function simplifyRock(mesh: THREE.Mesh, tris: number): Promise<THREE.BufferGeometry> {
  mesh.updateWorldMatrix(true, false);
  let g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  g = mergeVertices(g, 1e-4);
  const now = g.getIndex()!.count / 3;
  const removeVerts = Math.max(0, Math.floor(g.getAttribute('position').count * (1 - tris / now)));
  let s = await new SimplifyModifier().modify(g, removeVerts);
  if (!s.getIndex()) s = mergeVertices(s, 1e-5);
  s.computeVertexNormals();
  s.computeBoundingBox();
  const b = s.boundingBox!;
  s.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  return s;
}

/** Re-encode an image at a given size (JPEG). */
async function reencode(dataUrl: string, size: number, quality: number): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, size, size);
  return c.toDataURL('image/jpeg', quality);
}

declare global {
  interface Window {
    envBake(input: { rocks: { name: string; json: string; bin: string; tris: number[] }[]; images: { name: string; data: string; size: number; quality: number }[] }): Promise<{ manifest: PackManifest; bin: string; files: Record<string, string>; log: string[] }>;
  }
}

window.envBake = async (input) => {
  const log: string[] = [];
  const w = new PackWriter();
  const manifest: PackManifest = { meshes: {}, impostors: { tileW: TILE_W, tileH: TILE_H, trees: {} } };

  // Trees.
  const trees: Tree[] = [];
  for (const spec of TREES) {
    const t = makeTree(spec);
    const { geo, height } = treeGeometry(t);
    manifest.meshes['tree_' + spec.id] = writeMesh(w, geo);
    const tri = geo.getIndex()!.count / 3;
    log.push(`tree ${spec.id}: ${tri} tris (bark ${geo.groups[0]!.count / 3}, leaves ${geo.groups[1]!.count / 3}), native height ${height.toFixed(1)}`);
    trees.push(t);
  }
  const atlas = await impostorAtlas(trees);
  TREES.forEach((s, i) => (manifest.impostors.trees[s.id] = { tile: i, aspect: atlas.aspects[i]! }));

  // Rocks.
  for (const r of input.rocks) {
    const scene = await loadGltf(r.json, r.bin);
    const meshes: THREE.Mesh[] = [];
    scene.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
    for (const [i, m] of meshes.entries()) {
      const before = (m.geometry.getIndex()?.count ?? 0) / 3;
      const g = await simplifyRock(m, r.tris[i] ?? r.tris[0]!);
      const name = `${r.name}_${i}`;
      manifest.meshes[name] = writeMesh(w, g);
      log.push(`rock ${name}: ${before} -> ${g.getIndex()!.count / 3} tris`);
    }
  }

  const files: Record<string, string> = { 'trees-impostor.png': atlas.png };
  for (const im of input.images) files[im.name] = await reencode(im.data, im.size, im.quality);

  const bytes = w.bytes();
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { manifest, bin: btoa(bin), files, log };
};
(window as unknown as { envBakeReady: boolean }).envBakeReady = true;
