import * as THREE from 'three';
import { envTexture } from './envPack';
import { cityAtlas, releaseCityAtlas, ATLAS_COLS } from './cityTextures';
import type { SkyStyle } from './themes';
import manifest from './cityFacades.json';
import { paintShops, REAL_SHOPS, roomArray, ROOM_D, SHOP_COUNT, SHOP_H, SHOP_ROOMS, SHOP_W } from './cityShops';

/**
 * Downtown building materials from photo scans (CC0; baked by tools/citytex.py from ambientCG facades, Poly Haven's
 * modular apartment and factory kits and Poly Haven wall scans): three texture arrays, one layer per tile.
 *   colour (512 px; 256 on Low), mask (R = wall, G = roughness, B = window light) and normal (256 px).
 * The kit modules (3 x 3 m: one window or door on a wall) show a wall photo, tiled in world metres, wherever their
 * wall mask is set, so one window set dresses brick, stucco or tiled buildings alike. Office facades are whole tiles
 * (several bays and floors) with their own lit-window map. The old procedural storefronts, awnings, roofs and tunnel
 * tiles (cityTextures.ts) are copied in as extra layers until they are replaced.
 */

interface Layer {
  name: string;
  /** Metres the tile covers (width; the tiles are square). */
  m: number;
  floors?: number;
}
const BAKED = (manifest as { cols: number; c: number; n: number; layers: Layer[] }).layers;
const GRID_COLS = (manifest as { cols: number }).cols;

/** The old canvas tiles copied in after the baked layers (cityTextures.ts tile index). */
const OLD = {
  'awning-0': 24, 'awning-1': 25,
} as const;
const OLD_NAMES = Object.keys(OLD) as (keyof typeof OLD)[];

const SHOP_NAMES = Array.from({ length: SHOP_COUNT }, (_, i) => `shop-${i}`);
const NAMES = [...BAKED.map((l) => l.name), ...OLD_NAMES, ...SHOP_NAMES];
export const LAYER_COUNT = NAMES.length;
const index = new Map(NAMES.map((n, i) => [n, i]));

/** Layer index by name (throws on a typo, so a renamed bake fails loudly). */
export function layer(name: string): number {
  const i = index.get(name);
  if (i === undefined) throw new Error(`city facade layer ${name} missing`);
  return i;
}
/** Metres a baked layer covers. */
export function layerMetres(name: string): number {
  return BAKED.find((l) => l.name === name)?.m ?? 3;
}

/** The kit layers (lit per window from the glass mask) and the office layers (their own lit-window map). */
const KIT0 = BAKED.findIndex((l) => l.name.startsWith('apt-') || l.name.startsWith('fac-'));
const KIT1 = BAKED.length - BAKED.slice().reverse().findIndex((l) => l.name.startsWith('apt-') || l.name.startsWith('fac-'));
const OLD_L0 = BAKED.length;

export const CITY_FACADE_TEXTURES = ['city/facade-c.jpg', 'city/facade-m.jpg', 'city/facade-n.jpg'];
const SHOP0 = OLD_L0 + OLD_NAMES.length;
/** Leaf-card layers (cutout in mask R): potted plants and the street tree crowns. */
const CUT_LAYERS = BAKED.map((l, i) => (l.name.endsWith('-cut') ? i : -1)).filter((i) => i >= 0);

/**
 * The ground-floor unit the shader shows at unit `x` (0-based along the front) of a building with seed `sd`: the shop
 * index (cityShops SHOPS). Same integer maths as the shader's shopPick and its neighbour rules.
 */
export function shopUnit(x: number, sd: number): number {
  const pick = (x: number): number => {
    let h = (Math.imul((x + 1024) >>> 0, 73856093) ^ Math.imul(sd + 1, 19349663)) >>> 0;
    h = (h ^ (h >>> 16)) >>> 0;
    h = Math.imul(h, 0x7feb352d) >>> 0;
    h = (h ^ (h >>> 15)) >>> 0;
    h = Math.imul(h, 0x846ca68b) >>> 0;
    h = (h ^ (h >>> 16)) >>> 0;
    if ((h & 1023) >= 563) return ((h >>> 10) >>> 0) % REAL_SHOPS;
    const j = (h >>> 20) & 1023;
    return j < 410 ? SHOP_COUNT - 2 : j < 737 ? SHOP_COUNT - 1 : j < 881 ? REAL_SHOPS : REAL_SHOPS + 1;
  };
  let k = pick(x);
  const kl = pick(x - 1);
  if (k < REAL_SHOPS && kl < REAL_SHOPS) k = x % 2 === 0 ? SHOP_COUNT - 2 : SHOP_COUNT - 1;
  else if (k === kl) k = k === SHOP_COUNT - 2 ? SHOP_COUNT - 1 : SHOP_COUNT - 2;
  return k;
}

export interface FacadeTheme {
  name: string;
  /** 'kit': 3 m modules (variants picked per column), 'office': whole facade tiles. */
  kind: 'kit' | 'office';
  /** First layer and how many consecutive layers to pick from. */
  layer: string;
  n: number;
  /** Kit: wall photo shown on the module's wall (none = the kit's own wall). */
  wall?: string;
  /** Office: bays across one tile (for whole bays at the corners). */
  bays?: number;
  /** Module (kit) or tile (office) width and floor height, metres. */
  mw: number;
  mh: number;
  lobby?: boolean;
  cornice?: boolean;
  floors: [number, number];
  dark?: boolean;
}

const office = (layerName: string, floors: [number, number], bays: number, name: string): FacadeTheme => {
  const m = layerMetres(layerName);
  const tf = BAKED.find((l) => l.name === layerName)?.floors ?? 6;
  return { name, kind: 'office', layer: layerName, n: 1, bays, mw: m, mh: m / tf, lobby: true, floors };
};
const kit = (layerName: string, n: number, wall: string | undefined, floors: [number, number], name: string, cornice = false): FacadeTheme => ({
  name, kind: 'kit', layer: layerName, n, wall, mw: 3, mh: 3, floors, cornice,
});

/** Building themes: offices (glass and stone towers), flats over shops, brick warehouses and workshops. */
export const FACADES: FacadeTheme[] = [
  office('f018', [8, 16], 6, 'brick office, punched windows'),
  office('f019', [8, 18], 6, 'stone office, ribbon windows'),
  office('f020', [6, 14], 6, 'brick and glass office'),
  office('f021', [14, 34], 16, 'tower, gold mullions'),
  office('f022', [14, 30], 12, 'tower, dark grid'),
  office('f023', [10, 24], 48, 'black glass curtain wall'),
  office('f024', [16, 40], 8, 'grey tower'),
  office('f025', [12, 30], 12, 'slab block'),
  kit('apt-small-0', 3, 'white_stucco', [4, 7], 'white stucco flats', true),
  kit('apt-large-0', 3, 'red_brick', [4, 8], 'red brick flats', true),
  kit('apt-double-0', 3, 'yellow_bricks', [4, 7], 'yellow brick tenement', true),
  kit('apt-balcony-0', 3, 'beige_wall_001', [5, 9], 'beige flats with balconies'),
  kit('apt-offset-0', 3, 'yellow_plaster_02', [3, 6], 'ochre plaster house', true),
  kit('apt-small-0', 6, 'white_sandstone_bricks', [4, 7], 'sandstone terrace', true),
  kit('apt-large-0', 3, 'rectangular_facade_tiles', [6, 12], 'tiled modern flats'),
  kit('apt-double-0', 3, 'concrete_tile_facade', [6, 12], 'concrete panel block'),
  kit('apt-large-0', 6, 'large_sandstone_blocks_01', [5, 9], 'stone bank', true),
  kit('fac-large-0', 3, undefined, [3, 5], 'brick warehouse, arched windows', true),
  kit('fac-medium-0', 6, undefined, [3, 6], 'brick factory'),
  kit('fac-small-0', 3, 'white_bricks', [3, 5], 'whitewashed workshop'),
  kit('fac-medium-0', 3, 'exterior_wall_cladding_03', [4, 8], 'clad offices'),
];
export const FACADES_N = FACADES.length;
/** The tunnel block's facade. */
export const TUNNEL_THEME = FACADES.findIndex((f) => f.name === 'stone bank');

/** Shopfront layers (cityShops.ts): one unit per STORE_W along a ground floor STORE_H tall. */
export const STORE0 = layer('shop-0');
export const STORES = SHOP_COUNT;
export const STORE_W = SHOP_W;
export const STORE_H = SHOP_H;
export const AWNING0 = layer('awning-0');
/** Tunnel layers (step 7): tile band (lo, hi), sprayed concrete, crown, portal frame (ribbed concrete). */
export const TUN_TILE_LO = layer('tun-tile-lo');
export const TUN_TILE_HI = layer('tun-tile-hi');
export const TUN_SHOT = layer('tun-shot');
export const TUN_CROWN = layer('tun-crown');
export const TUN_PORTAL = layer('tun-portal');
export const ROOF_LAYERS = [layer('roof-bitumen'), layer('roof-concrete')];
export const ROOF_METRES = [layerMetres('roof-bitumen'), layerMetres('roof-concrete')];

/** Per-vertex extras for a theme's quads: [variants, wall layer (-1 none), wall photo metres]. */
export function themeKit(f: FacadeTheme): [number, number, number] {
  return [f.n, f.wall ? layer(f.wall) : -1, f.wall ? layerMetres(f.wall) : 1];
}

interface Arrays {
  c: THREE.DataArrayTexture;
  m: THREE.DataArrayTexture;
  n: THREE.DataArrayTexture;
}
const cache = new Map<number, Arrays>();
let users = 0;

/** Copies the grid image's tiles (size px each, rows flipped so v = 0 is the bottom) into a layer-major buffer. */
function fillFromGrid(out: Uint8Array, img: CanvasImageSource | undefined, count: number, size: number, fallback: [number, number, number]): void {
  const ok = img && (img as HTMLImageElement).width > 0;
  const rows = Math.ceil(count / GRID_COLS);
  const cv = document.createElement('canvas');
  cv.width = GRID_COLS * size;
  cv.height = rows * size;
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  if (ok) g.drawImage(img, 0, 0, cv.width, cv.height);
  else {
    g.fillStyle = `rgb(${fallback.join(',')})`;
    g.fillRect(0, 0, cv.width, cv.height);
  }
  const px = g.getImageData(0, 0, cv.width, cv.height).data;
  const W = cv.width;
  for (let L = 0; L < count; L++) {
    const x0 = (L % GRID_COLS) * size;
    const y0 = Math.floor(L / GRID_COLS) * size;
    for (let y = 0; y < size; y++) {
      const src = ((y0 + size - 1 - y) * W + x0) * 4;
      out.set(px.subarray(src, src + size * 4), (L * size * size + y * size) * 4);
    }
  }
}

/** Old canvas atlas tiles (256 px) into the layers after the baked ones. */
function fillOld(c: Uint8Array, m: Uint8Array, n: Uint8Array, cs: number, ns: number): void {
  const atlas = cityAtlas();
  const T = (atlas.map.image as HTMLCanvasElement).width / ATLAS_COLS;
  const grab = (src: HTMLCanvasElement, tile: number, size: number): Uint8ClampedArray => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d', { willReadFrequently: true })!;
    g.translate(0, size);
    g.scale(1, -1);
    g.drawImage(src, (tile % ATLAS_COLS) * T, Math.floor(tile / ATLAS_COLS) * T, T, T, 0, 0, size, size);
    return g.getImageData(0, 0, size, size).data;
  };
  OLD_NAMES.forEach((name, i) => {
    const L = OLD_L0 + i;
    const tile = OLD[name];
    c.set(grab(atlas.map.image as HTMLCanvasElement, tile, cs), L * cs * cs * 4);
    const p = grab(atlas.pbr.image as HTMLCanvasElement, tile, ns);
    const e = grab(atlas.emissive.image as HTMLCanvasElement, tile, ns);
    const o = L * ns * ns * 4;
    for (let k = 0; k < ns * ns; k++) {
      m[o + k * 4] = 0;
      m[o + k * 4 + 1] = p[k * 4 + 1]!;
      m[o + k * 4 + 2] = Math.max(e[k * 4]!, e[k * 4 + 1]!, e[k * 4 + 2]!);
      m[o + k * 4 + 3] = 255;
      n[o + k * 4] = 128;
      n[o + k * 4 + 1] = 128;
      n[o + k * 4 + 2] = 255;
      n[o + k * 4 + 3] = 255;
    }
  });
  releaseCityAtlas();
}

function arrayTexture(data: Uint8Array, size: number, srgb: boolean): THREE.DataArrayTexture {
  const t = new THREE.DataArrayTexture(data, size, size, LAYER_COUNT);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

/** The three arrays, built once per page and colour size from the downloaded grids (the loading screen waits for them). */
function cityArrays(colourSize: number): Arrays {
  users++;
  const hit = cache.get(colourSize);
  if (hit) return hit;
  const ns = (manifest as { n: number }).n;
  const img = (f: string): HTMLImageElement | undefined => envTexture(f).image as HTMLImageElement | undefined;
  const c = new Uint8Array(LAYER_COUNT * colourSize * colourSize * 4);
  const m = new Uint8Array(LAYER_COUNT * ns * ns * 4);
  const n = new Uint8Array(LAYER_COUNT * ns * ns * 4);
  fillFromGrid(c, img('city/facade-c.jpg'), BAKED.length, colourSize, [150, 140, 130]);
  fillFromGrid(m, img('city/facade-m.jpg'), BAKED.length, ns, [0, 200, 0]);
  fillFromGrid(n, img('city/facade-n.jpg'), BAKED.length, ns, [128, 128, 255]);
  fillOld(c, m, n, colourSize, ns);
  paintShops(c, m, n, colourSize, ns, SHOP0);
  const a = { c: arrayTexture(c, colourSize, true), m: arrayTexture(m, ns, false), n: arrayTexture(n, ns, false) };
  cache.set(colourSize, a);
  return a;
}

let rooms: THREE.DataArrayTexture | null = null;

export function releaseCityArrays(): void {
  users = Math.max(0, users - 1);
  if (users > 0) return;
  for (const a of cache.values()) for (const t of [a.c, a.m, a.n]) t.dispose();
  cache.clear();
  rooms?.dispose();
  rooms = null;
}

/**
 * The building material. Attributes: uv (in modules / tiles), tile (first layer), seed, kit (variants, wall layer,
 * wall metres). At night a hashed share of kit windows and office bays light up; storefronts are always lit.
 */
export function cityMaterial(sky: SkyStyle, colourSize: number, interiors: boolean, cutout = false): THREE.MeshStandardMaterial {
  const arr = cityArrays(colourSize);
  if (interiors && !rooms) rooms = roomArray();
  const night = sky.lampsOn ? (sky.sky ? 0.8 : 1.5) : 0;
  const litShare = { value: sky.lampsOn ? (sky.sky ? 0.1 : 0.14) : 0 };
  // A 1x1 normal map: makes three include the tangent-frame helpers; the shader samples the array instead.
  const flat = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
  flat.needsUpdate = true;
  const macro = envTexture('road/macro.jpg');
  macro.colorSpace = THREE.NoColorSpace;
  const mat = new THREE.MeshStandardMaterial({
    normalMap: flat,
    emissive: new THREE.Color(1, 1, 1).multiplyScalar(night),
    roughness: 1,
    metalness: 1,
    side: THREE.DoubleSide,
    envMapIntensity: 0.9,
  });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms['litShare'] = litShare;
    // Office layers: bays and floors per tile, so the lit-window hash works per window.
    sh.uniforms['officeGrid'] = {
      value: BAKED.slice(0, KIT0).map((l) => new THREE.Vector2(FACADES.find((f) => f.layer === l.name)?.bays ?? 6, l.floors ?? 6)),
    };
    sh.uniforms['cityC'] = { value: arr.c };
    sh.uniforms['cityM'] = { value: arr.m };
    sh.uniforms['cityN'] = { value: arr.n };
    sh.uniforms['cityMacro'] = { value: macro };
    sh.uniforms['shopRoom'] = { value: SHOP_ROOMS };
    // Interiors behind the shop glass: dim by day (the street is brighter than the room), lit at dusk and night.
    sh.uniforms['roomGain'] = { value: sky.lampsOn ? (sky.sky ? 0.75 : 0.9) : 0.36 };
    if (interiors) sh.uniforms['cityRooms'] = { value: rooms };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float tile;
attribute float seed;
attribute vec3 kit;
varying vec2 vMod;
varying float vTile;
varying float vSeed;
varying vec3 vKit;
varying vec3 vWp;
varying vec3 vWn;`,
      )
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMod = uv; vTile = tile; vSeed = seed; vKit = kit;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;
vWn = normalize(mat3(modelMatrix) * objectNormal);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
precision highp sampler2DArray;
uniform sampler2DArray cityC;
uniform sampler2DArray cityM;
uniform sampler2DArray cityN;
uniform sampler2D cityMacro;
uniform float litShare;
uniform float shopRoom[${SHOP_COUNT}];
uniform float roomGain;
#ifdef CITY_ROOMS
uniform sampler2DArray cityRooms;
#endif
uniform vec2 officeGrid[${KIT0}];
varying vec2 vMod;
varying float vTile;
varying float vSeed;
varying vec3 vKit;
varying vec3 vWp;
varying vec3 vWn;
float cityHash(vec2 c) {
  // Integer inputs only (see the night windows note in the diary): no per-pixel noise.
  c = mod(c, 97.0);
  return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453);
}
// Ground-floor unit: a shop 45% of the time, else (weighted) an entrance, stone with windows, or a shutter. Integer
// hash, the same as shopUnit() on the CPU (Downtown puts cafe tables in front of the cafes).
uint shopHash(float x, float sd) {
  uint h = uint(int(x) + 1024) * 73856093u ^ uint(int(sd) + 1) * 19349663u;
  h ^= h >> 16u; h *= 0x7feb352du; h ^= h >> 15u; h *= 0x846ca68bu; h ^= h >> 16u;
  return h;
}
float shopPick(float x, float sd) {
  uint h = shopHash(x, sd);
  if ((h & 1023u) >= 563u) return float((h >> 10u) % ${REAL_SHOPS}u);
  uint j = (h >> 20u) & 1023u;
  return j < 410u ? ${SHOP_COUNT - 2}.0 : j < 737u ? ${SHOP_COUNT - 1}.0 : j < 881u ? ${REAL_SHOPS}.0 : ${REAL_SHOPS + 1}.0;
}
vec3 cNor; vec2 cWuv; vec3 cWNor; float cWall; float cRough; float cLight; float cLayer; float cSign; vec3 cCol; float cRoomLod; bool cShop;`,
      )
      .replace(
        '#include <map_fragment>',
        `{
  float ti = floor(vTile + 0.5);
  float nv = floor(vKit.x + 0.5);
  float sd = floor(vSeed + 0.5);
  vec2 cell = floor(vMod);
  if (ti == ${SHOP0}.0 && nv > 1.0) {
    // Shops at random, never two side by side, and no two equal plain units side by side either.
    float k = shopPick(cell.x, sd);
    float kl = shopPick(cell.x - 1.0, sd);
    if (k < ${REAL_SHOPS}.0 && kl < ${REAL_SHOPS}.0) k = mod(cell.x, 2.0) < 1.0 ? ${SHOP_COUNT - 2}.0 : ${SHOP_COUNT - 1}.0;
    else if (k == kl) k = k == ${SHOP_COUNT - 2}.0 ? ${SHOP_COUNT - 1}.0 : ${SHOP_COUNT - 2}.0;
    ti += k;
  } else if (nv > 1.0) {
    // Variant per column; never the same as the column to the left (two equal shops side by side read as a bug).
    float k = floor(cityHash(vec2(cell.x + sd * 7.0, sd)) * nv);
    float kl = floor(cityHash(vec2(cell.x - 1.0 + sd * 7.0, sd)) * nv);
    if (k == kl) k = mod(k + 1.0, nv);
    ti += k;
  }
  cLayer = ti;
  vec2 gx = dFdx(vMod);
  vec2 gy = dFdy(vMod);
  vec4 col = textureGrad(cityC, vec3(vMod, ti), gx, gy);
  vec3 msk = textureGrad(cityM, vec3(vMod, ti), gx, gy).rgb;
  // Leaf cards: the mask's R is their cutout (tools/citytex.py). Only in the cutout variant: a discard in the
  // shared material turns off early depth tests for every building.
  #ifdef CITY_CUT
  if ((${CUT_LAYERS.map((i) => `ti == ${i}.0`).join(' || ')}) && msk.r < 0.5) discard;
  #endif
  cNor = textureGrad(cityN, vec3(vMod, ti), gx, gy).rgb * 2.0 - 1.0;
  cRough = msk.g;
  cLight = msk.b;
  cSign = msk.r;
  cShop = ti >= ${SHOP0}.0 && ti < ${SHOP0 + SHOP_COUNT}.0;
  cRoomLod = clamp(log2(max(length(gx), length(gy)) * 512.0), 0.0, 6.0);
  cWall = 0.0;
  float wl = floor(vKit.y + 0.5);
  vec3 an = normalize(vWn);
  // Face plane in world metres: along the wall and up (roofs: x/z).
  vec2 wm = abs(an.y) > 0.7 ? vWp.xz : vec2(dot(vWp.xz, vec2(-an.z, an.x)), vWp.y);
  if (wl >= 0.0 && msk.r > 0.02) {
    cWuv = wm / vKit.z;
    vec2 wx = dFdx(cWuv);
    vec2 wy = dFdy(cWuv);
    cWall = smoothstep(0.02, 0.6, msk.r);
    col = mix(col, textureGrad(cityC, vec3(cWuv, wl), wx, wy), cWall);
    cRough = mix(cRough, textureGrad(cityM, vec3(cWuv, wl), wx, wy).g, cWall);
    cWNor = textureGrad(cityN, vec3(cWuv, wl), wx, wy).rgb * 2.0 - 1.0;
  }
  // Weathering: soft patches over tens of metres and faint rain streaks running down, so big walls aren't clean.
  float mac = texture2D(cityMacro, wm / 23.0).r;
  float streak = abs(an.y) > 0.7 ? 0.5 : texture2D(cityMacro, vec2(wm.x / 2.7, wm.y / 41.0 + sd * 0.13)).r;
  col.rgb *= (1.0 + (mac - 0.5) * 0.55) * (1.0 + (streak - 0.5) * 0.35);
  cCol = col.rgb;
  diffuseColor.rgb *= col.rgb;
}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(cRough, 0.04, 1.0);')
      // Glass reads as a dark mirror: smooth texels get some metalness so they reflect the sky.
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cShop ? cLight * 0.15 : (1.0 - smoothstep(0.12, 0.4, cRough)) * 0.55;')
      .replace(
        '#include <normal_fragment_maps>',
        `{
  mat3 tA = getTangentFrame(-vViewPosition, normal, vMod);
  #ifdef DOUBLE_SIDED
  tA[0] *= faceDirection; tA[1] *= faceDirection;
  #endif
  vec3 nA = normalize(tA * vec3(cNor.xy * 0.9, cNor.z));
  if (cWall > 0.0) {
    mat3 tB = getTangentFrame(-vViewPosition, normal, cWuv);
    #ifdef DOUBLE_SIDED
    tB[0] *= faceDirection; tB[1] *= faceDirection;
    #endif
    vec3 nB = normalize(tB * vec3(cWNor.xy * 0.9, cWNor.z));
    nA = normalize(mix(nA, nB, cWall));
  }
  normal = nA;
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `if (cShop) {
  // Shopfront: the sign letters glow at night in their own colour; behind the glass, the shop's room.
  totalEmissiveRadiance *= cSign * cCol * 1.6;
  #ifdef CITY_ROOMS
  float rm = shopRoom[int(cLayer) - ${SHOP0}];
  if (rm >= 0.0 && cLight > 0.05) {
    // Interior mapping: the view ray in the wall's frame (metres), through a box room ${SHOP_W} x ${SHOP_H} x
    // ${ROOM_D} m behind the unit; the hit point's direction from the room centre looks up the room's panorama.
    vec3 gN = normalize(vNormal);
    #ifdef DOUBLE_SIDED
    gN *= faceDirection;
    #endif
    mat3 tf = getTangentFrame(-vViewPosition, gN, vMod);
    vec3 rd = normalize(-vViewPosition);
    vec3 d = vec3(dot(rd, normalize(tf[0])), dot(rd, normalize(tf[1])), dot(rd, gN));
    d.z = min(d.z, -0.05);
    vec3 p = vec3(fract(vMod.x) * ${SHOP_W.toFixed(2)}, clamp(vMod.y, 0.0, 1.0) * ${SHOP_H.toFixed(2)}, 0.0);
    vec3 tw = vec3(
      d.x > 0.0 ? (${SHOP_W.toFixed(2)} - p.x) / d.x : -p.x / min(d.x, -1e-4),
      d.y > 0.0 ? (${(SHOP_H + 0.6).toFixed(2)} - p.y) / d.y : -p.y / min(d.y, -1e-4),
      -${ROOM_D.toFixed(1)} / d.z);
    vec3 hit = p + d * min(tw.x, min(tw.y, tw.z));
    vec3 v = hit - vec3(${(SHOP_W / 2).toFixed(2)}, 1.6, -${(ROOM_D / 2).toFixed(1)});
    vec2 ruv = vec2(0.5 + atan(v.x, -v.z) / 6.2831853, 0.5 + atan(v.y, length(v.xz)) / 3.1415927);
    vec3 room = textureLod(cityRooms, vec3(ruv, rm), cRoomLod).rgb;
    totalEmissiveRadiance += room * cLight * roomGain;
  }
  #endif
} else {
  // Lit windows: a hashed share per window (kit module / office bay and floor), each with its own brightness and
  // a warm or (now and then) cool tint, so a night facade isn't a white sheet.
  float lit = 0.0;
  float sd = floor(vSeed + 0.5);
  vec2 wc = floor(vMod);
  float level = 0.32;
  if (cLayer < ${KIT0}.0) {
    wc = floor(vMod * officeGrid[int(cLayer)]);
    level = 0.22;
  }
  float h = cityHash(wc + sd);
  float h2 = cityHash(wc.yx * 1.7 + sd + 13.0);
  if (cLayer < ${KIT1}.0) lit = step(h, litShare);
  vec3 tint = h2 > 0.82 ? vec3(0.72, 0.86, 1.15) : mix(vec3(1.0, 0.78, 0.5), vec3(1.0, 0.92, 0.8), h2);
  totalEmissiveRadiance *= cLight * lit * level * (0.45 + 0.55 * fract(h2 * 7.31)) * tint;
}`,
      );
  };
  mat.defines = { ...(interiors ? { CITY_ROOMS: '' } : {}), ...(cutout ? { CITY_CUT: '' } : {}) };
  mat.customProgramCacheKey = () => 'apex-city-arrays' + (interiors ? '-rooms' : '') + (cutout ? '-cut' : '');
  return mat;
}
