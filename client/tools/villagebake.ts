// Offline bake of Frostpeak Pass's village (run with `node e2e/villagebake.mjs <winter download folder>`, dev server on
// :5180). Sketchfab CC-BY models (see CREDITS.md): houses (a scanned winter house, three old wooden houses) and wooden
// fences (rail fence and gateway, a split-rail fence whose rails also make the swinging gate leaves). Each piece is one
// mesh (world transforms applied, simplified, base at y = 0) with one colour map (+ normal map) in public/env/winter/.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PackManifest } from '../src/render/envPack';
import { PackWriter, toBase64, writeMesh } from './bakeUtil';

export interface PieceIn {
  name: string;
  url: string;
  /** Meshes to take (by name; empty = all). */
  nodes?: string[];
  tris: number;
  /** Turn so the piece's long side runs along x (fences). */
  alongX?: boolean;
  /** Drop triangles lying entirely below this height above the lowest point (a scan's ground plate). */
  dropBelow?: number;
  /** Also drop up-facing triangles below this height (the drifts' tops). */
  flatBelow?: number;
  /** Let the simplifier collapse across uv seams (fine for one-atlas models; scrambles a scan's many uv islands). */
  permissive?: boolean;
  /** Uniform scale to metres. */
  scale?: number;
  /** Scale so the frame (or the piece) is this tall, in metres (instead of `scale`). */
  height?: number;
  /** Centre, base and scale by these meshes' box instead of the piece's own (parts of one model that must line up;
   * '*' = every mesh of the model). */
  frame?: string[];
  /** Keep only triangles whose centre lies in this band of the frame's height (0 = bottom, 1 = top). */
  cut?: [number, number];
  /** Move so this x (after turning, before scaling) is the origin instead of the centre (gate leaves: the hinge). */
  originX?: 'min' | 'max';
  texSize: number;
  /** Keep the colour map's alpha (leaf cards): written as WebP instead of JPG. */
  alpha?: boolean;
  /** Texture file stem (pieces sharing a model share it). */
  tex: string;
}

const load = (url: string): Promise<THREE.Group> => new GLTFLoader().loadAsync(url).then((g) => g.scene);

function imageUrl(img: CanvasImageSource & { width: number; height: number }, size: number, q: number, type = 'image/jpeg'): string {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, size, size);
  return c.toDataURL(type, q);
}

/** meshoptimizer's simplifier: it collapses along uv seams too (three's SimplifyModifier stalls at them on scans). */
async function simplify(g: THREE.BufferGeometry, tris: number, permissive = true): Promise<THREE.BufferGeometry> {
  g = mergeVertices(g, 1e-5);
  const idx = new Uint32Array(g.getIndex()!.array);
  if (idx.length / 3 <= tris) return g;
  await MeshoptSimplifier.ready;
  const pos = new Float32Array(g.getAttribute('position').array);
  const nrm = new Float32Array(g.getAttribute('normal').array);
  const [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nrm, 3, [0.5, 0.5, 0.5], null, tris * 3, permissive ? 0.05 : 0.5, permissive ? ['Permissive'] : []);
  const [remap, n] = MeshoptSimplifier.compactMesh(out);
  void remap;
  const r = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) {
    const a = g.getAttribute(k) as THREE.BufferAttribute | undefined;
    if (!a) continue;
    const src = a.array as Float32Array;
    const dst = new Float32Array(n * a.itemSize);
    for (let i = 0; i < remap.length; i++) {
      const j = remap[i]!;
      if (j === 0xffffffff) continue;
      for (let c = 0; c < a.itemSize; c++) dst[j * a.itemSize + c] = src[i * a.itemSize + c]!;
    }
    r.setAttribute(k, new THREE.BufferAttribute(dst, a.itemSize));
  }
  r.setIndex(new THREE.BufferAttribute(out, 1));
  return r;
}

/**
 * Removes a scan's ground: triangles entirely below y, and low triangles that face up (ground and the tops of the
 * drifts) up to `flatTo`; the walls (vertical) stay.
 */
function dropLow(g: THREE.BufferGeometry, y: number, flatTo: number): THREE.BufferGeometry {
  const p = g.getAttribute('position');
  const idx = g.getIndex()!;
  const keep: number[] = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i), b = idx.getX(i + 1), c = idx.getX(i + 2);
    A.fromBufferAttribute(p, a); B.fromBufferAttribute(p, b); C.fromBufferAttribute(p, c);
    const top = Math.max(A.y, B.y, C.y);
    if (top < y) continue;
    N.subVectors(C, B).cross(A.clone().sub(B)).normalize();
    if (top < flatTo && Math.abs(N.y) > 0.55) continue;
    keep.push(a, b, c);
  }
  g.setIndex(keep);
  return g;
}

export async function bake(pieces: PieceIn[]): Promise<{ json: string; bin: string; tex: Record<string, string>; info: string[] }> {
  const w = new PackWriter();
  const manifest: PackManifest = { meshes: {}, impostors: { tileW: 0, tileH: 0, trees: {} } };
  const tex: Record<string, string> = {};
  const info: string[] = [];
  const cache = new Map<string, THREE.Group>();
  for (const pc of pieces) {
    let root = cache.get(pc.url);
    if (!root) cache.set(pc.url, (root = await load(pc.url)));
    root.updateMatrixWorld(true);
    const parts: THREE.BufferGeometry[] = [];
    let mat: THREE.MeshStandardMaterial | null = null;
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (pc.nodes?.length && !pc.nodes.includes(m.name)) return;
      let g = m.geometry.clone().applyMatrix4(m.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      if (!g.getIndex()) g = mergeVertices(g, 0);
      parts.push(g);
      mat ??= m.material as THREE.MeshStandardMaterial;
    });
    if (!parts.length) throw new Error(`${pc.name}: no meshes`);
    let g = mergeGeometries(parts)!;
    g.computeBoundingBox();
    if (pc.dropBelow !== undefined) {
      g = dropLow(g, g.boundingBox!.min.y + pc.dropBelow, g.boundingBox!.min.y + (pc.flatBelow ?? pc.dropBelow));
      g.computeBoundingBox();
    }
    if (pc.alongX) {
      // Principal axis of the footprint -> x.
      const p = g.getAttribute('position');
      let mx = 0, mz = 0;
      for (let i = 0; i < p.count; i++) { mx += p.getX(i); mz += p.getZ(i); }
      mx /= p.count; mz /= p.count;
      let xx = 0, zz = 0, xz = 0;
      for (let i = 0; i < p.count; i++) {
        const dx = p.getX(i) - mx, dz = p.getZ(i) - mz;
        xx += dx * dx; zz += dz * dz; xz += dx * dz;
      }
      const ang = 0.5 * Math.atan2(2 * xz, xx - zz);
      g.rotateY(ang);
      g.computeBoundingBox();
    }
    let b = g.boundingBox!;
    if (pc.frame) {
      const fb = new THREE.Box3();
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || !(pc.frame!.includes(m.name) || pc.frame![0] === '*')) return;
        const c = m.geometry.clone().applyMatrix4(m.matrixWorld);
        c.computeBoundingBox();
        fb.union(c.boundingBox!);
      });
      b = fb;
    }
    if (pc.cut) {
      const p = g.getAttribute('position');
      const idx = g.getIndex()!;
      const keep: number[] = [];
      const h0 = b.min.y, hh = b.max.y - b.min.y;
      for (let i = 0; i < idx.count; i += 3) {
        const a = idx.getX(i), c = idx.getX(i + 1), d = idx.getX(i + 2);
        const f = ((p.getY(a) + p.getY(c) + p.getY(d)) / 3 - h0) / hh;
        if (f >= pc.cut[0] && f < pc.cut[1]) keep.push(a, c, d);
      }
      g.setIndex(keep);
    }
    const ox = pc.originX === 'min' ? b.min.x : pc.originX === 'max' ? b.max.x : (b.min.x + b.max.x) / 2;
    g.translate(-ox, -b.min.y, -(b.min.z + b.max.z) / 2);
    const sc = pc.height ? pc.height / (b.max.y - b.min.y) : pc.scale;
    if (sc) g.scale(sc, sc, sc);
    const before = g.getIndex()!.count / 3;
    g = await simplify(g, pc.tris, pc.permissive ?? true);
    // glTF uvs run top-down; the game's textures load flipped (three's default), so flip v here.
    const uv = g.getAttribute('uv');
    if (uv) for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    g.clearGroups();
    g.addGroup(0, g.getIndex()!.count, 0);
    manifest.meshes[pc.name] = writeMesh(w, g);
    g.computeBoundingBox();
    const s = g.boundingBox!.getSize(new THREE.Vector3());
    info.push(`${pc.name}: ${Math.round(before)} -> ${g.getIndex()!.count / 3} tris, size ${s.toArray().map((v) => v.toFixed(2)).join(' x ')}`);
    const m = mat as THREE.MeshStandardMaterial | null;
    if (m && !tex[pc.tex]) {
      if (m.map) tex[pc.tex] = imageUrl(m.map.image as ImageBitmap, pc.texSize, 0.85, pc.alpha ? 'image/webp' : 'image/jpeg');
      else info.push(`${pc.name}: no colour map (${m.color.getHexString()})`);
      if (m.normalMap) tex[pc.tex + '-n'] = imageUrl(m.normalMap.image as ImageBitmap, Math.min(pc.texSize, 512), 0.9);
    }
  }
  return { json: JSON.stringify(manifest), bin: toBase64(w.bytes()), tex, info };
}

declare global {
  interface Window {
    villageBake: { bake: typeof bake };
    villageBakeReady: boolean;
  }
}
window.villageBake = { bake };
window.villageBakeReady = true;
