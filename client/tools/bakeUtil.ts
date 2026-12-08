// Helpers shared by the offline bakes (envbake.ts: Skyline valley, canyonbake.ts: Sunset canyon).
import * as THREE from 'three';
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PackMesh } from '../src/render/envPack';

/** Writes typed arrays into one growing buffer, 4-byte aligned. */
export class PackWriter {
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

export function writeMesh(w: PackWriter, g: THREE.BufferGeometry): PackMesh {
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

/** One rock: world transform applied, base at y = 0, centred, simplified to about `tris` triangles. */
export async function simplifyRock(mesh: THREE.Mesh, tris: number): Promise<THREE.BufferGeometry> {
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
export async function reencode(dataUrl: string, size: number, quality: number): Promise<string> {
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

/** A typed-array blob as base64 (for handing it back to Node through page.evaluate). */
export function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
