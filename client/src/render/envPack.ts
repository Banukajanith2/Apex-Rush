import { preloadCanyonSkies, preloadPhotoSkies, preloadWinterSkies } from './photoSky';
import { DETAIL_TEXTURES, ROAD_TEXTURES, preloadDetail } from './photoDetail';
import * as THREE from 'three';
import { KICKER_TEXTURES } from './kickers';
import { CITY_FACADE_TEXTURES } from './cityFacades';
import { CITY_SHOP_TEXTURES } from './cityShops';
import { CITY_STREET_TEXTURES } from './cityStreet';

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
/** Settles when a texture's image has arrived (or failed: a missing file must not hold up a race). */
const arrived = new Map<string, Promise<void>>();
const loader = new THREE.TextureLoader();

/**
 * A texture from public/env/, loaded once per page and shared by every race (never disposed with a world).
 * Colour maps are sRGB; `-n` normal and `-r` roughness maps stay linear. Repeat-wrapped with mipmaps and anisotropy.
 */
export function envTexture(file: string): THREE.Texture {
  let t = textures.get(file);
  if (!t) {
    let done!: () => void;
    arrived.set(file, new Promise<void>((res) => (done = res)));
    t = loader.load(envUrl(file), () => done(), undefined, () => done());
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    // Normal (-n) and roughness (-r) maps are data, not colour.
    if (!/-[nr]\.\w+$/.test(file)) t.colorSpace = THREE.SRGBColorSpace;
    textures.set(file, t);
  }
  return t;
}

/**
 * The packs: 'env' (Skyline valley, public/env/env.*), 'canyon' (Sunset, public/env/canyon/canyon.*) and 'dress'
 * (Downtown facade dressing, public/env/city/dress.*) and 'village' (Frostpeak's houses and fences, public/env/winter/village.*).
 */
export type PackName = 'env' | 'canyon' | 'dress' | 'village';
const packs = new Map<PackName, Promise<EnvPack>>();
const ready = new Map<PackName, EnvPack>();

/** The pack if it has finished loading, else null (the caller adds the meshes once loadEnvPack resolves). */
export function envPackIfReady(name: PackName = 'env'): EnvPack | null {
  return ready.get(name) ?? null;
}

/**
 * Downloads the packs and the terrain textures in the background (call early, e.g. on the title screen). The canyon
 * pack follows the valley's, so it never competes with the title screen's own loading.
 */
export function preloadEnv(): void {
  const canyon = (): void => {
    void loadEnvPack('canyon').catch(() => undefined);
    for (const f of CANYON_TEXTURES) envTexture(f);
    preloadCanyonSkies();
    for (const f of cityTextures()) envTexture(f);
    void loadEnvPack('dress').catch(() => undefined);
    preloadWinterSkies();
    for (const f of WINTER_TEXTURES) envTexture(f);
    void loadEnvPack('village').catch(() => undefined);
  };
  void loadEnvPack().then(canyon, canyon);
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

/** Frostpeak's ground: fresh snow, snow over dirt and the lake's ice (the valley's cliff rock, trees and rocks come from 'env'). */
export const WINTER_TEXTURES = ['winter/ground-snow.jpg', 'winter/ground-snow-n.jpg', 'winter/ground-slush.jpg', 'winter/ground-slush-n.jpg',
  'winter/ice.jpg', 'winter/ice-n.jpg', 'winter/ice-m.jpg', 'winter/trees.webp', 'winter/trees-glow.webp',
  // The village (render/village.ts): houses and fences.
  'winter/v-house-a.jpg', 'winter/v-house-a-n.jpg', 'winter/v-house-b.jpg', 'winter/v-house-b-n.jpg',
  'winter/v-house-c.jpg', 'winter/v-house-c-n.jpg', 'winter/v-house-d.jpg', 'winter/v-house-d-n.jpg', 'winter/v-house-f.jpg', 'winter/v-house-f-n.jpg', 'winter/v-fence-rail.jpg', 'winter/v-fence-split.jpg', 'winter/v-fence-split-n.jpg',
  // Yard things (village.ts yardProps): swing, picnic table, bench, well, gifts.
  ...['swing', 'picnic', 'bench', 'well-stone', 'well-rim', 'well-roof', 'well-wood', 'well-rope', 'well-crank', 'gifts'].flatMap((n) => [`winter/v-${n}.jpg`, `winter/v-${n}-n.jpg`]),
  'winter/v-lantern.jpg', 'winter/v-lantern-light.jpg',
  // Yard Christmas trees (with the decorations).
  'winter/v-xtree-bark.jpg', 'winter/v-xtree-bark-n.jpg', 'winter/v-xtree-branch.webp', 'winter/v-xtree-branch-n.jpg',
  // The gallery's entrance billboard (render/galleryBoard.ts).
  'winter/billboard-c.jpg', 'winter/billboard-n.jpg', 'winter/billboard-r.jpg', 'winter/billboard-e.jpg',
  // Falling snow's crystal sprites (render/snowfall.ts).
  'winter/flakes.png'];

/** The canyon's ground layers, rock and wood props (each a colour and a normal map) and the plant billboards. */
export const CANYON_GROUND = ['soil', 'gravel', 'sand', 'bed', 'cliff', 'cliff2'] as const;
export const CANYON_PROPS = ['cliff_a', 'cliff_b', 'boulder_a', 'boulder_b', 'boulder_c', 'boulder_d', 'boulder_e', 'log_a', 'log_b', 'snag', 'stump', 'branches'] as const;
export const CANYON_TEXTURES = [
  ...CANYON_GROUND.flatMap((g) => [`canyon/ground-${g}.jpg`, `canyon/ground-${g}-n.jpg`]),
  ...CANYON_PROPS.flatMap((p) => [`canyon/${p}.jpg`, `canyon/${p}-n.jpg`]),
  'canyon/plants.webp',
];

/** Downtown's photo materials (public/env/city/). A function: cityStreet.ts imports this module (no load-time use). */
export function cityTextures(): string[] {
  return [...CITY_STREET_TEXTURES, ...CITY_FACADE_TEXTURES, ...CITY_SHOP_TEXTURES];
}

/** Loads a pack's manifest + blob once per page. */
export function loadEnvPack(name: PackName = 'env'): Promise<EnvPack> {
  let p = packs.get(name);
  if (p) return p;
  const base = name === 'env' ? 'env' : name === 'dress' ? 'city/dress' : name === 'village' ? 'winter/village' : `${name}/${name}`;
  p = (async () => {
    const [manifest, blob] = await Promise.all([
      fetch(envUrl(base + '.json')).then((r) => r.json() as Promise<PackManifest>),
      fetch(envUrl(base + '.bin')).then((r) => r.arrayBuffer()),
    ]);
    const pack: EnvPack = {
      manifest,
      geometry(mesh: string): THREE.BufferGeometry {
        const m = manifest.meshes[mesh];
        if (!m) throw new Error(`env pack ${name}: no mesh ${mesh}`);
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
    };
    ready.set(name, pack);
    return pack;
  })();
  packs.set(name, p);
  return p;
}

/**
 * Loading-bar weight of a file, in units of a typical texture (~150 KB). Only the big ones are listed: Downtown's
 * facade grids are ~8.4 MB of its ~11 MB, and counted as one file each the bar stood still while they came in.
 */
const FILE_WEIGHT: Record<string, number> = { 'city/facade-c.jpg': 32, 'city/facade-m.jpg': 11, 'city/facade-n.jpg': 13 };
export const fileWeight = (file: string): number => FILE_WEIGHT[file] ?? 1;
/** The same for mesh packs (bin + json): most count as 4; Frostpeak's village pack is 4.1 MB. */
const PACK_WEIGHT: Record<string, number> = { village: 27 };
export const packWeight = (pack: string): number => PACK_WEIGHT[pack] ?? 4;

/** Resolves once every file has arrived (starting the downloads that have not started yet). */
export function envFilesReady(files: readonly string[], onEach?: (file: string) => void): Promise<void> {
  return Promise.all(
    files.map((f) => {
      envTexture(f);
      return arrived.get(f)!.then(() => onEach?.(f));
    }),
  ).then(() => undefined);
}

/**
 * What a track needs downloaded before it is built (the loading screen waits for these): its pack and its textures,
 * the photo detail on the road and its photographed sky. Tracks without real ground need only their sky, if any.
 */
export function trackAssets(scenery: string, photoSkyFile: string | null): { packs: PackName[]; files: string[] } {
  // Every track has kickers and the photo asphalt.
  const sky = [...(photoSkyFile ? [photoSkyFile] : []), ...KICKER_TEXTURES, ...ROAD_TEXTURES];
  if (scenery === 'valley') return { packs: ['env'], files: [...TERRAIN_TEXTURES, ...DETAIL_TEXTURES, ...sky] };
  // Winter: its snow ground, plus the valley's pack, cliff rock, rocks and pines (snowy trees come in step 5).
  if (scenery === 'winter') return { packs: ['env', 'village'], files: [...WINTER_TEXTURES, ...TERRAIN_TEXTURES, ...DETAIL_TEXTURES, ...sky] };
  if (scenery === 'canyon') return { packs: ['canyon'], files: [...CANYON_TEXTURES, ...DETAIL_TEXTURES, ...sky] };
  if (scenery === 'street') return { packs: ['dress'], files: [...cityTextures(), ...sky] };
  return { packs: [], files: sky };
}
