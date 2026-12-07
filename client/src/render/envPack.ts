import { preloadPhotoSkies } from './photoSky';
import { preloadDetail } from './photoDetail';
import * as THREE from 'three';

/**
 * Baked environment meshes (trees, rocks): one binary blob plus a manifest, written by tools/envbake.ts.
 * Attributes are float32, indices uint32; offsets are byte offsets into the blob.
 */
export interface PackMesh {
  attrs: Partial<Record<'position' | 'normal' | 'uv', [offset: number, count: number, itemSize: number]>>;
  index: [offset: number, count: number];
  /** [start, count] per material group (trees: 0 bark, 1 leaves). */
  groups: [number, number][];
  box: number[];
}

export interface PackManifest {
  meshes: Record<string, PackMesh>;
  /** Far-tree billboards: one atlas row, a tile per tree, aspect = width / height of the tree in its tile. */
  impostors: { tileW: number; tileH: number; trees: Record<string, { tile: number; aspect: number }> };
}

export interface EnvPack {
  manifest: PackManifest;
  geometry(name: string): THREE.BufferGeometry;
}

export function envUrl(file: string): string {
  return `${import.meta.env.BASE_URL}env/${file}`;
}

const textures = new Map<string, THREE.Texture>();
const loader = new THREE.TextureLoader();

/**
 * A texture from public/env/, loaded once per page and shared by every race (never disposed with a world).
 * Colour maps are sRGB; `-n` normal maps stay linear. Repeat-wrapped with mipmaps and anisotropy.
 */
export function envTexture(file: string): THREE.Texture {
  let t = textures.get(file);
  if (!t) {
    t = loader.load(envUrl(file));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (!/-n\.\w+$/.test(file)) t.colorSpace = THREE.SRGBColorSpace;
    textures.set(file, t);
  }
  return t;
}

let cached: Promise<EnvPack> | null = null;
let ready: EnvPack | null = null;

/** The pack if it has finished loading, else null (the caller adds the meshes once loadEnvPack resolves). */
export function envPackIfReady(): EnvPack | null {
  return ready;
}

/** Downloads the pack and the terrain textures in the background (call early, e.g. on the title screen). */
export function preloadEnv(): void {
  void loadEnvPack().catch(() => undefined);
  for (const f of TERRAIN_TEXTURES) envTexture(f);
  preloadDetail();
  preloadPhotoSkies();
}

export const TERRAIN_TEXTURES = [
  'ground-grass.jpg', 'ground-grass-n.jpg', 'ground-cliff.jpg', 'ground-cliff-n.jpg',
  'ground-forest.jpg', 'ground-forest-n.jpg', 'ground-sand.jpg', 'ground-sand-n.jpg',
  'rock-moss.jpg', 'rock-moss-n.jpg', 'rock-face.jpg', 'rock-face-n.jpg',
  'bark-pine.jpg', 'bark-pine-n.jpg', 'bark-birch.jpg', 'bark-birch-n.jpg',
  'leaves-pine.png', 'leaves-aspen.png', 'trees-impostor.png',
];

/** Loads public/env/env.json + env.bin once per page. */
export function loadEnvPack(): Promise<EnvPack> {
  cached ??= (async () => {
    const [manifest, blob] = await Promise.all([
      fetch(envUrl('env.json')).then((r) => r.json() as Promise<PackManifest>),
      fetch(envUrl('env.bin')).then((r) => r.arrayBuffer()),
    ]);
    return (ready = {
      manifest,
      geometry(name: string): THREE.BufferGeometry {
        const m = manifest.meshes[name];
        if (!m) throw new Error(`env pack: no mesh ${name}`);
        const g = new THREE.BufferGeometry();
        for (const [k, v] of Object.entries(m.attrs)) {
          const [off, count, size] = v;
          g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(blob, off, count * size), size));
        }
        g.setIndex(new THREE.BufferAttribute(new Uint32Array(blob, m.index[0], m.index[1]), 1));
        for (const [i, [s, c]] of m.groups.entries()) g.addGroup(s, c, i);
        g.boundingBox = new THREE.Box3(new THREE.Vector3(m.box[0], m.box[1], m.box[2]), new THREE.Vector3(m.box[3], m.box[4], m.box[5]));
        g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
        return g;
      },
    });
  })();
  return cached;
}
