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
      delete m['emissiveTexture'];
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

/** A street tree from a Poly Haven scan (loaded by URL: the scans are 100-200 MB, the bake script serves them). */
interface TreeInput {
  name: string;
  url: string;
  /** Source materials: the trunk (plus main branches) and the leaves. */
  wood: string[];
  leaves: string;
  /** Model units: cut away everything below (roots), then scale to metres in the game. */
  cutBelow: number;
  /** Scale across and up (a big scan becomes a street tree). */
  scale: [number, number];
  /** Card centres only above this height (metres): the crown clears the pavement. */
  crownFrom: number;
  /** Clustering cell (model units) and the wood triangle budget. */
  cluster: number;
  woodTris: number;
  /** Bark tile size, metres (cylindrical uvs: the scans' bark atlases don't tile). */
  barkM: number;
  /** Crown cards: spacing of card centres and card size, metres. */
  spacing: number;
  card: number;
  /** Depth of the close-ups, in half card sizes (sparse crowns need more leaves stacked into one picture). */
  slab: number;
}

/** Deterministic random for the bake. */
function rnd(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/** Drops triangles whose corners merged (vertex clustering leaves them). */
function dropDegenerate(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const idx = g.getIndex()!;
  const keep: number[] = [];
  for (let k = 0; k < idx.count; k += 3) {
    const a = idx.getX(k);
    const b = idx.getX(k + 1);
    const c = idx.getX(k + 2);
    if (a !== b && b !== c && a !== c) keep.push(a, b, c);
  }
  g.setIndex(keep);
  return g;
}

/** Cylindrical bark uvs around the trunk's vertical axis, per triangle so the seam doesn't smear. */
function barkUv(g: THREE.BufferGeometry, barkM: number): THREE.BufferGeometry {
  g = g.toNonIndexed();
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  g.computeBoundingBox();
  const c = g.boundingBox!.getCenter(new THREE.Vector3());
  const R = 0.25;
  const per = (2 * Math.PI * R) / barkM;
  const uv = new Float32Array(p.count * 2);
  for (let t = 0; t < p.count; t += 3) {
    const us = [0, 1, 2].map((k) => (Math.atan2(p.getX(t + k) - c.x, p.getZ(t + k) - c.z) / (2 * Math.PI)) * per);
    const mx = Math.max(...us);
    for (let k = 0; k < 3; k++) {
      uv[(t + k) * 2] = mx - us[k]! > per / 2 ? us[k]! + per : us[k]!;
      uv[(t + k) * 2 + 1] = p.getY(t + k) / barkM;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(Array.from({ length: p.count }, (_, i) => i));
  return g;
}

interface Bake {
  /** Trunk mesh and crown cards into the pack; returns the crown's leaf-cluster picture (2 x 2 tiles) as a PNG. */
  tree(t: TreeInput): Promise<{ log: string; clumps: string }>;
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
  async tree(t) {
    const scene = (await new GLTFLoader().loadAsync(t.url)).scene;
    scene.updateMatrixWorld(true);
    console.log('tree: loaded', t.name);
    const byMat = (name: string): THREE.Mesh[] => {
      const out: THREE.Mesh[] = [];
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && (m.material as THREE.Material).name === name) out.push(m);
      });
      return out;
    };
    // Into game space: cut the roots, stand the cut at y = 0, scale to metres.
    const toGame = new THREE.Matrix4().makeScale(t.scale[0], t.scale[1], t.scale[0]).multiply(new THREE.Matrix4().makeTranslation(0, -t.cutBelow, 0));

    // Wood: trunk (and main branches) above the cut, vertex-clustered, then simplified to the budget.
    const parts: THREE.BufferGeometry[] = [];
    let before = 0;
    for (const mesh of t.wood.flatMap(byMat)) {
      let g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
      if (!g.index) g = mergeVertices(g, 1e-6);
      const idx = g.getIndex()!;
      const p = g.getAttribute('position');
      before += idx.count / 3;
      const keep: number[] = [];
      for (let k = 0; k < idx.count; k += 3) {
        const a = idx.getX(k);
        const b = idx.getX(k + 1);
        const c = idx.getX(k + 2);
        if (Math.min(p.getY(a), p.getY(b), p.getY(c)) >= t.cutBelow) keep.push(a, b, c);
      }
      g.setIndex(keep);
      parts.push(dropDegenerate(mergeVertices(g, t.cluster)));
    }
    let wood = mergeVertices(mergeGeometries(parts)!, t.cluster);
    dropDegenerate(wood);
    const now = wood.getIndex()!.count / 3;
    if (now > t.woodTris) {
      const remove = Math.floor(wood.getAttribute('position').count * (1 - t.woodTris / now));
      wood = await new SimplifyModifier().modify(wood, remove);
      if (!wood.getIndex()) wood = mergeVertices(wood, 1e-5);
    }
    console.log('tree: wood clustered', t.name, wood.getIndex()!.count / 3);
    wood.applyMatrix4(toGame);
    wood.computeVertexNormals();
    wood = barkUv(wood, t.barkM);
    wood.computeVertexNormals();
    manifest.meshes[`${t.name}-wood`] = writeMesh(w, wood);

    // Leaves in game space (a sample of their vertices) give the crown's shape and the card centres.
    const pts: THREE.Vector3[] = [];
    for (const mesh of byMat(t.leaves)) {
      const p = mesh.geometry.getAttribute('position');
      const m = toGame.clone().multiply(mesh.matrixWorld);
      for (let i = 0; i < p.count; i += 97) {
        const v = new THREE.Vector3().fromBufferAttribute(p, i);
        v.applyMatrix4(m);
        if (v.y >= t.crownFrom) pts.push(v);
      }
    }
    const box = new THREE.Box3().setFromPoints(pts);
    const ctr = box.getCenter(new THREE.Vector3());
    const rad = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    const rand = rnd(pts.length * 31 + 7);
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pts[i], pts[j]] = [pts[j]!, pts[i]!];
    }
    const centres: THREE.Vector3[] = [];
    for (const q of pts) if (centres.every((c) => c.distanceTo(q) >= t.spacing)) centres.push(q);
    // Two crossed upright cards per centre, random yaw and a little tilt; normals from the crown's ellipsoid so the
    // crown shades as one volume; uvs into one of the four leaf-cluster tiles.
    const pos: number[] = [];
    const nor: number[] = [];
    const uvs: number[] = [];
    const h = t.card / 2;
    const e = 0.012;
    centres.forEach((q, i) => {
      const yaw = rand() * Math.PI;
      const tile = i % 4;
      const u0 = (tile % 2) * 0.5;
      const v0 = 0.5 - Math.floor(tile / 2) * 0.5;
      for (const a of [yaw, yaw + Math.PI / 2]) {
        const rot = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationX((rand() - 0.5) * 0.5));
        const corners = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(rot).add(q));
        const cuv = [[u0 + e, v0 + e], [u0 + 0.5 - e, v0 + e], [u0 + 0.5 - e, v0 + 0.5 - e], [u0 + e, v0 + 0.5 - e]];
        for (const k of [0, 1, 2, 0, 2, 3]) {
          const v = corners[k]!;
          pos.push(v.x, v.y, v.z);
          const n = new THREE.Vector3((v.x - ctr.x) / rad.x, ((v.y - ctr.y) / rad.y) * 0.8 + 0.35, (v.z - ctr.z) / rad.z).normalize();
          nor.push(n.x, n.y, n.z);
          uvs.push(cuv[k]![0]!, cuv[k]![1]!);
        }
      }
    });
    const crown = new THREE.BufferGeometry();
    crown.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    crown.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    crown.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    crown.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i));
    manifest.meshes[`${t.name}-crown`] = writeMesh(w, crown);

    // The leaf-cluster picture: four close-ups (ortho, a card's size, a slab as deep as the card) of the real crown
    // from four sides, leaves cut out of the black ground of their jpg (no alpha at 1k).
    for (const mesh of byMat(t.leaves)) {
      const m = mesh.material as THREE.MeshStandardMaterial;
      const img = m.map?.image as HTMLImageElement | undefined;
      if (img) {
        const cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        const g = cv.getContext('2d')!;
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, cv.width, cv.height);
        for (let k = 0; k < d.data.length; k += 4) d.data[k + 3] = d.data[k + 1]! > 70 ? 255 : 0;
        g.putImageData(d, 0, 0);
        const tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.flipY = false;
        m.map = tex;
      }
      m.transparent = false;
      m.alphaTest = 0.5;
      m.side = THREE.DoubleSide;
    }
    console.log('tree: cards', t.name, centres.length);
    const view = new THREE.Scene();
    view.add(scene);
    scene.applyMatrix4(toGame);
    scene.updateMatrixWorld(true);
    view.add(new THREE.AmbientLight(0xffffff, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(0.3, 1, 0.4);
    view.add(key);
    await new Promise((r) => setTimeout(r, 1500));
    const S = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = S;
    const rr = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    rr.outputColorSpace = THREE.SRGBColorSpace;
    rr.setClearColor(0x000000, 0);
    rr.clear();
    rr.setScissorTest(true);
    for (let j = 0; j < 4; j++) {
      const a = (j / 4) * Math.PI * 2 + 0.6;
      const dir = new THREE.Vector3(Math.cos(a), 0.6, Math.sin(a)).normalize();
      const P = ctr.clone().add(new THREE.Vector3(dir.x * rad.x, dir.y * rad.y, dir.z * rad.z).multiplyScalar(0.5));
      const cam = new THREE.OrthographicCamera(-h, h, h, -h, 20 - t.slab * h, 20 + t.slab * h);
      cam.position.copy(P).addScaledVector(dir, 20);
      cam.lookAt(P);
      const x = (j % 2) * (S / 2);
      const y = Math.floor(j / 2) === 0 ? S / 2 : 0;
      rr.setViewport(x, y, S / 2, S / 2);
      rr.setScissor(x, y, S / 2, S / 2);
      rr.render(view, cam);
    }
    const clumps = canvas.toDataURL('image/png');
    rr.dispose();
    const wb = wood.boundingBox ?? (wood.computeBoundingBox(), wood.boundingBox!);
    return {
      log: `${t.name}: wood ${before} -> ${wood.getIndex()!.count / 3} tris (${wb.min.y.toFixed(2)}..${wb.max.y.toFixed(2)} m), crown ${centres.length} x 2 cards, ${box.min.y.toFixed(2)}..${box.max.y.toFixed(2)} m tall, ${(rad.x * 2).toFixed(2)} x ${(rad.z * 2).toFixed(2)} m wide`,
      clumps,
    };
  },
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
