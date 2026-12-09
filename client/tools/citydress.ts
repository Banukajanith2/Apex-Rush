// Offline bake of Downtown's facade dressing (run with `node e2e/citydress.mjs <download folder>`, dev server on :5180).
// Poly Haven CC0 models (aircon unit, gutter downpipe, fire escape, security camera and light, utility boxes): the
// wanted nodes with their glTF transforms, simplified per material to a few hundred triangles, into one mesh pack
// (public/env/city/dress.json/.bin). Groups = the source materials in order (the game maps them to texture layers).
// Textures go into the building texture arrays (tools/citytex.py), not here.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PackManifest } from '../src/render/envPack';
import { PackWriter, toBase64, writeMesh } from './bakeUtil';

interface MeshInput {
  name: string;
  json: string;
  bin: string;
  /** Nodes to take (a mesh matches if it or an ancestor has this name). */
  nodes: string[];
  /** Triangles per material group (one budget for all groups, or one each). */
  tris: number | number[];
  /** Source material names to keep, in group order (others are dropped, e.g. alpha-blended grilles). */
  mats: string[];
  /** Move the base to y = 0 and centre x/z (single props); assemblies keep their own origin. */
  base?: boolean;
  /** Extra transform: uniform scale. */
  scale?: number;
  /**
   * Plain painted metal (fire escapes, pipe ends): uvs and normals are dropped so the simplifier can merge across
   * texture seams, and every vertex samples this uv of a blurred paint layer.
   */
  flat?: [number, number];
  /** Only these material groups are flat (default: all of them when `flat` is set). */
  flatGroups?: number[];
}

async function parseGltf(json: string, bin: string, files: Record<string, string> | null): Promise<THREE.Group> {
  const g = JSON.parse(json) as { buffers: { uri: string }[]; images?: { uri: string }[]; textures?: unknown; materials?: Record<string, unknown>[] };
  g.buffers[0]!.uri = 'data:application/octet-stream;base64,' + bin;
  if (files) for (const im of g.images ?? []) im.uri = files[im.uri] ?? im.uri;
  else {
    delete g.images;
    delete g.textures;
    for (const m of g.materials ?? []) {
      delete m['normalTexture'];
      delete m['occlusionTexture'];
      const pbr = m['pbrMetallicRoughness'] as Record<string, unknown> | undefined;
      if (pbr) {
        delete pbr['baseColorTexture'];
        delete pbr['metallicRoughnessTexture'];
      }
    }
  }
  return (await new GLTFLoader().parseAsync(JSON.stringify(g), '')).scene;
}

const named = (o: THREE.Object3D, names: string[]): boolean => {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (names.includes(p.name)) return true;
  return false;
};

async function simplify(g: THREE.BufferGeometry, tris: number, flat?: [number, number]): Promise<THREE.BufferGeometry> {
  const keep = flat ? ['position'] : ['position', 'normal', 'uv'];
  for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k);
  g = mergeVertices(g, flat ? 2e-3 : 1e-4);
  const now = g.getIndex()!.count / 3;
  if (now <= tris) return g;
  const remove = Math.max(0, Math.floor(g.getAttribute('position').count * (1 - tris / now)));
  let s = await new SimplifyModifier().modify(g, remove);
  if (!s.getIndex()) s = mergeVertices(s, 1e-5);
  s.computeVertexNormals();
  return s;
}

/** Gives a flat-painted piece its normals and a constant uv (written in the game's v-up convention, so v is pre-flipped). */
function paint(g: THREE.BufferGeometry, flat: [number, number]): THREE.BufferGeometry {
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  const n = g.getAttribute('position').count;
  const uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    uv[i * 2] = flat[0];
    uv[i * 2 + 1] = 1 - flat[1];
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/**
 * The aircon unit as a box (no back): the front shows a baked picture of the real unit (dress-ac-front layers, made by
 * `impostor`), the casing faces sample the picture's left edge (plain casing metal). 10 triangles instead of ~650.
 */
function acBox(w: number, h: number, d: number): THREE.BufferGeometry {
  const box = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  // Face order: +x, -x, +y, -y, +z (front), -z (back, dropped).
  const idx = box.getIndex()!;
  const back = box.groups[5]!;
  const keep = Array.from(idx.array).filter((_, k) => k < back.start || k >= back.start + back.count);
  box.setIndex(keep);
  box.clearGroups();
  // Front vertices are 16..19 and keep BoxGeometry's own 0..1 uvs (v up, as the game reads them).
  const uv = box.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) if (i < 16 || i >= 20) uv.setXY(i, 0.03, 0.5);
  return box;
}

let w = new PackWriter();
let manifest: PackManifest = { meshes: {}, impostors: { tileW: 0, tileH: 0, trees: {} } };

interface Bake {
  begin(): void;
  mesh(m: MeshInput): Promise<string>;
  /** A box mesh in the pack (the aircon unit, see acBox). */
  box(b: { name: string; w: number; h: number; d: number }): string;
  /**
   * Front picture of one node (orthographic, framed on its bounding box, soft even light so it reads as colour):
   * the texture of a box impostor.
   */
  impostor(p: { json: string; bin: string; files: Record<string, string>; node: string; size: number }): Promise<string>;
  /** A lit render of a whole model (front / side / top) to see how its pieces fit together. */
  preview(p: { json: string; bin: string; files: Record<string, string>; yaw: number; pitch: number }): Promise<string>;
  finish(): { manifest: PackManifest; bin: string };
}

declare global {
  interface Window {
    dressBake: Bake;
  }
}

window.dressBake = {
  begin() {
    w = new PackWriter();
    manifest = { meshes: {}, impostors: { tileW: 0, tileH: 0, trees: {} } };
  },
  async mesh(m) {
    const scene = await parseGltf(m.json, m.bin, null);
    scene.updateMatrixWorld(true);
    const parts: THREE.BufferGeometry[] = [];
    const before: number[] = [];
    for (const [mi, mat] of m.mats.entries()) {
      const tris = Array.isArray(m.tris) ? m.tris[mi]! : m.tris;
      const bits: THREE.BufferGeometry[] = [];
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || !named(mesh, m.nodes)) return;
        const mm = mesh.material as THREE.Material;
        if (mm.name !== mat) return;
        bits.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
      });
      if (!bits.length) throw new Error(`${m.name}: no mesh with material ${mat}`);
      const keep = bits.map((b) => {
        for (const k of Object.keys(b.attributes)) if (!['position', 'normal', 'uv'].includes(k)) b.deleteAttribute(k);
        return b.index ? b : mergeVertices(b, 1e-6);
      });
      const merged = mergeGeometries(keep)!;
      before.push(merged.getIndex()!.count / 3);
      const flat = m.flat && (!m.flatGroups || m.flatGroups.includes(mi)) ? m.flat : undefined;
      parts.push(flat ? paint(await simplify(merged, tris, flat), flat) : await simplify(merged, tris));
    }
    const g = mergeGeometries(parts.map((p) => (p.index ? p : mergeVertices(p, 1e-6))), true)!;
    if (m.scale) g.scale(m.scale, m.scale, m.scale);
    g.computeBoundingBox();
    const b = g.boundingBox!;
    if (m.base) g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    g.computeBoundingBox();
    // glTF uvs run down the image; the game's texture arrays have v = 0 at the bottom.
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    manifest.meshes[m.name] = writeMesh(w, g);
    const bb = g.boundingBox!;
    const sz = bb.getSize(new THREE.Vector3());
    return `${m.name}: ${before.join('+')} -> ${g.getIndex()!.count / 3} tris, ${sz.x.toFixed(2)} x ${sz.y.toFixed(2)} x ${sz.z.toFixed(2)} m, min ${bb.min.toArray().map((v) => v.toFixed(2)).join(',')}`;
  },
  box(b) {
    const g = acBox(b.w, b.h, b.d);
    manifest.meshes[b.name] = writeMesh(w, g);
    return `${b.name}: box ${g.getIndex()!.count / 3} tris`;
  },
  async impostor(p) {
    const scene = new THREE.Scene();
    const model = await parseGltf(p.json, p.bin, p.files);
    let target: THREE.Object3D | null = null;
    model.traverse((o) => {
      if (o.name === p.node) target = o;
    });
    if (!target) throw new Error('no node ' + p.node);
    const t = target as THREE.Object3D;
    t.position.set(0, 0, 0);
    scene.add(t);
    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(0.3, 0.6, 1);
    scene.add(key);
    await new Promise((r) => setTimeout(r, 1500));
    t.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(t);
    const cam = new THREE.OrthographicCamera(box.min.x, box.max.x, box.max.y, box.min.y, -10, 10);
    cam.position.set(0, 0, 5);
    cam.lookAt(0, 0, 0);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = p.size;
    const rr = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    rr.outputColorSpace = THREE.SRGBColorSpace;
    rr.setClearColor(0x6d7072);
    rr.render(scene, cam);
    const url = canvas.toDataURL('image/png');
    rr.dispose();
    return url;
  },
  async preview(p) {
    const scene = new THREE.Scene();
    const model = await parseGltf(p.json, p.bin, p.files);
    scene.add(model);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(1, 2, 3);
    scene.add(sun);
    scene.background = new THREE.Color(0x8899aa);
    await new Promise((r) => setTimeout(r, 1500));
    const box = new THREE.Box3().setFromObject(model);
    const c = box.getCenter(new THREE.Vector3());
    const r = box.getSize(new THREE.Vector3()).length() * 0.62;
    const cam = new THREE.OrthographicCamera(-r, r, r, -r, -100, 100);
    cam.position.set(c.x + Math.sin(p.yaw) * Math.cos(p.pitch) * 10, c.y + Math.sin(p.pitch) * 10, c.z + Math.cos(p.yaw) * Math.cos(p.pitch) * 10);
    cam.lookAt(c);
    const grid = new THREE.GridHelper(20, 20, 0xff0000, 0x333333);
    grid.position.y = 0;
    scene.add(grid, new THREE.AxesHelper(2));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 800;
    const rr = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    rr.outputColorSpace = THREE.SRGBColorSpace;
    rr.render(scene, cam);
    const url = canvas.toDataURL('image/png');
    rr.dispose();
    return url;
  },
  finish() {
    return { manifest, bin: toBase64(w.bytes()) };
  },
};
(window as unknown as { dressBakeReady: boolean }).dressBakeReady = true;
