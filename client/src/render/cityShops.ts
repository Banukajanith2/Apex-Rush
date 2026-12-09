import * as THREE from 'three';
import { envTexture } from './envPack';

/**
 * Downtown shopfronts: ground-floor units 5.5 m wide and 4.6 m tall, painted at load time into the building texture
 * arrays (cityFacades.ts) from photo swatches (tools/citytex.py: ambientCG Metal032 for painted frames and fascia
 * boards, Poly Haven granite tiles and ambientCG tiles for stall risers, Poly Haven painted shutter, ambientCG
 * graffiti). The mask layer here means: R = sign letters that glow at night, G = roughness, B = glass. Behind the glass
 * the building shader reprojects a Poly Haven interior HDRI (tools/roomtex.py, city/rooms.jpg) as a box room.
 * All shop names are made up.
 */
export const SHOP_W = 5.5;
export const SHOP_H = 4.6;
/** Room depth behind the glass (interior mapping), metres. */
export const ROOM_D = 6;

export const CITY_SHOP_TEXTURES = ['city/shop-mat.jpg', 'city/shop-mat-n.jpg', 'city/rooms.jpg'];
/** rooms.jpg order (tools/roomtex.py ROOMS). */
const ROOM_NAMES = ['comfy_cafe', 'warm_restaurant', 'bush_restaurant', 'warm_bar', 'decor_shop', 'gear_store', 'witsand_woolshop', 'gym_entrance', 'st_fagans_interior', 'unfinished_office'];
export const ROOM_COUNT = ROOM_NAMES.length;
const ROOM_W = 512;
const ROOM_H = 256;

/** Swatches in shop-mat.jpg (and -n). */
const enum Sw {
  Metal,
  Granite,
  Tiles,
  Shutter,
  Graffiti,
  GraffitiAlpha,
}
const SWATCH = 256;

interface Shop {
  name: string;
  /** Interior (rooms.jpg) or -1 (shutter down). */
  room: number;
  frame: string;
  board: string;
  ink: string;
  riser: Sw.Granite | Sw.Tiles;
  /** Door on the left or right. */
  doorLeft: boolean;
  shutter?: 'plain' | 'graffiti';
  /** Not a shop: a stone-clad ground floor with a residential entrance, or with two small windows. */
  plain?: 'entrance' | 'windows';
  font?: string;
}
const room = (n: string): number => ROOM_NAMES.indexOf(n);
export const SHOPS: Shop[] = [
  { name: 'MOKA CAFE', room: room('comfy_cafe'), frame: '#24412f', board: '#e9e0cc', ink: '#24412f', riser: Sw.Tiles, doorLeft: true },
  { name: 'LA PIAZZA', room: room('warm_restaurant'), frame: '#5a1a22', board: '#5a1a22', ink: '#e8c46a', riser: Sw.Granite, doorLeft: false, font: 'italic 700' },
  { name: 'EMBER GRILL', room: room('bush_restaurant'), frame: '#1b1c1e', board: '#1b1c1e', ink: '#ff8a2a', riser: Sw.Granite, doorLeft: true },
  { name: 'THE COPPER TAP', room: room('warm_bar'), frame: '#1d2a3c', board: '#1d2a3c', ink: '#d98c4a', riser: Sw.Granite, doorLeft: false },
  { name: 'HOME & HEARTH', room: room('decor_shop'), frame: '#e5e1d8', board: '#f2efe8', ink: '#2a2a2a', riser: Sw.Tiles, doorLeft: true },
  { name: 'SUMMIT OUTDOOR', room: room('gear_store'), frame: '#3a3d40', board: '#2c3a2e', ink: '#d8f0c8', riser: Sw.Granite, doorLeft: false },
  { name: 'WOOL & WILLOW', room: room('witsand_woolshop'), frame: '#7d927c', board: '#7d927c', ink: '#fbf6ea', riser: Sw.Tiles, doorLeft: true, font: 'italic 700' },
  { name: 'STREETWISE', room: room('gym_entrance'), frame: '#111214', board: '#111214', ink: '#ff3b3b', riser: Sw.Granite, doorLeft: false },
  { name: 'GALLERY NINE', room: room('st_fagans_interior'), frame: '#f4f4f2', board: '#f4f4f2', ink: '#111111', riser: Sw.Tiles, doorLeft: true },
  { name: 'TO LET', room: room('unfinished_office'), frame: '#6d7175', board: '#c9ccd0', ink: '#c0392b', riser: Sw.Tiles, doorLeft: false },
  { name: '', room: -1, frame: '#4a4d52', board: '#55595e', ink: '#55595e', riser: Sw.Granite, doorLeft: true, shutter: 'plain' },
  { name: '', room: -1, frame: '#3d4045', board: '#4a4d52', ink: '#4a4d52', riser: Sw.Tiles, doorLeft: false, shutter: 'graffiti' },
  { name: '', room: -1, frame: '#2b2622', board: '', ink: '', riser: Sw.Granite, doorLeft: true, plain: 'entrance' },
  { name: '', room: -1, frame: '#2d3134', board: '', ink: '', riser: Sw.Granite, doorLeft: false, plain: 'windows' },
];
/** Layers from REAL_SHOPS on are not shops (shutters, plain ground floors); the shader keeps shops apart with them. */
export const REAL_SHOPS = SHOPS.findIndex((s) => s.room < 0);
export const SHOP_COUNT = SHOPS.length;
/** Room index per shop, for the shader. */
export const SHOP_ROOMS = SHOPS.map((s) => s.room);

/** One swatch of a grid image as a canvas (for createPattern). */
function swatch(img: HTMLImageElement | undefined, i: number, fallback: string): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = SWATCH;
  const g = cv.getContext('2d')!;
  if (img && img.width > 0) g.drawImage(img, i * SWATCH, 0, SWATCH, SWATCH, 0, 0, SWATCH, SWATCH);
  else {
    g.fillStyle = fallback;
    g.fillRect(0, 0, SWATCH, SWATCH);
  }
  return cv;
}

/** The graffiti swatch with its opacity map as alpha. */
function graffiti(col: HTMLCanvasElement, alpha: HTMLCanvasElement): HTMLCanvasElement {
  const g = col.getContext('2d', { willReadFrequently: true })!;
  const a = alpha.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, SWATCH, SWATCH).data;
  const d = g.getImageData(0, 0, SWATCH, SWATCH);
  for (let k = 0; k < SWATCH * SWATCH; k++) d.data[k * 4 + 3] = a[k * 4]!;
  g.putImageData(d, 0, 0);
  return col;
}

/**
 * Paints the shop layers (first layer L0) into the colour (cs px), mask and normal (ns px) layer buffers. Rows are
 * flipped (v = 0 at the bottom) like the other layers.
 */
export function paintShops(c: Uint8Array, m: Uint8Array, n: Uint8Array, cs: number, ns: number, L0: number): void {
  const img = (f: string): HTMLImageElement | undefined => envTexture(f).image as HTMLImageElement | undefined;
  const colImg = img('city/shop-mat.jpg');
  const norImg = img('city/shop-mat-n.jpg');
  const sw = (i: Sw): HTMLCanvasElement => swatch(colImg, i, '#808080');
  const swn = (i: Sw): HTMLCanvasElement => swatch(norImg, i, 'rgb(128,128,255)');
  const col = [sw(Sw.Metal), sw(Sw.Granite), sw(Sw.Tiles), sw(Sw.Shutter), graffiti(sw(Sw.Graffiti), sw(Sw.GraffitiAlpha))];
  const nor = [swn(Sw.Metal), swn(Sw.Granite), swn(Sw.Tiles), swn(Sw.Shutter)];

  SHOPS.forEach((shop, i) => {
    const L = L0 + i;
    for (const [size, buf, kind] of [
      [cs, c, 'c'],
      [ns, m, 'm'],
      [ns, n, 'n'],
    ] as const) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = size;
      const g = cv.getContext('2d', { willReadFrequently: true })!;
      drawShop(g, size, shop, kind, col, nor, i);
      const px = g.getImageData(0, 0, size, size).data;
      for (let y = 0; y < size; y++) {
        const src = (size - 1 - y) * size * 4;
        buf.set(px.subarray(src, src + size * 4), (L * size * size + y * size) * 4);
      }
    }
  });
}

/** Draws one shopfront in one channel set: 'c' colour, 'm' mask (R glow, G rough, B glass), 'n' normal. */
function drawShop(g: CanvasRenderingContext2D, size: number, s: Shop, kind: 'c' | 'm' | 'n', col: HTMLCanvasElement[], nor: HTMLCanvasElement[], seed: number): void {
  const sx = size / SHOP_W;
  const sy = size / SHOP_H;
  /** Rect in metres (x0, y0 bottom-left .. x1, y1). */
  const R = (x0: number, y0: number, x1: number, y1: number): [number, number, number, number] => [x0 * sx, (SHOP_H - y1) * sy, (x1 - x0) * sx, (y1 - y0) * sy];
  const pattern = (src: HTMLCanvasElement, metres: number): CanvasPattern => {
    const p = g.createPattern(src, 'repeat')!;
    p.setTransform(new DOMMatrix().scale((metres * sx) / SWATCH, (metres * sy) / SWATCH));
    return p;
  };
  const rough = (r: number): string => `rgb(0,${Math.round(r * 255)},0)`;
  /** A material area: colour = swatch tinted (overlay keeps the tint, the photo adds the grain), normal = swatch. */
  const area = (rect: [number, number, number, number], swi: number, metres: number, tint: string | null, r: number): void => {
    if (kind === 'c') {
      if (tint) {
        g.fillStyle = tint;
        g.fillRect(...rect);
        g.globalCompositeOperation = 'overlay';
        g.globalAlpha = 0.55;
      }
      g.fillStyle = pattern(col[swi]!, metres);
      g.fillRect(...rect);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    } else if (kind === 'm') {
      g.fillStyle = rough(r);
      g.fillRect(...rect);
    } else {
      g.fillStyle = swi < nor.length ? pattern(nor[swi]!, metres) : 'rgb(128,128,255)';
      g.fillRect(...rect);
    }
  };
  const glass = (rect: [number, number, number, number]): void => {
    if (kind === 'c') g.fillStyle = '#16191c';
    else if (kind === 'm') g.fillStyle = 'rgb(0,10,255)';
    else g.fillStyle = 'rgb(128,128,255)';
    g.fillRect(...rect);
  };
  /** Bevel lines so frames read as raised in the normal map (light edge up/left, dark down/right). */
  const bevel = (x0: number, y0: number, x1: number, y1: number): void => {
    if (kind !== 'n') return;
    const w = 0.025;
    g.fillStyle = 'rgb(128,170,230)';
    g.fillRect(...R(x0, y1 - w, x1, y1));
    g.fillStyle = 'rgb(128,86,230)';
    g.fillRect(...R(x0, y0, x1, y0 + w));
    g.fillStyle = 'rgb(86,128,230)';
    g.fillRect(...R(x0, y0, x0 + w, y1));
    g.fillStyle = 'rgb(170,128,230)';
    g.fillRect(...R(x1 - w, y0, x1, y1));
  };

  const W = SHOP_W;
  if (s.plain) {
    // Stone-clad ground floor (granite slabs), a ledge on top.
    area(R(0, 0, W, SHOP_H), Sw.Granite, 2.4, null, 0.45);
    area(R(0, 4.3, W, SHOP_H), Sw.Metal, 1.2, '#8c8780', 0.55);
    bevel(0, 4.3, W, SHOP_H);
    if (s.plain === 'entrance') {
      // Painted door with a glazed fanlight, a step and a lamp-less plaque.
      const x0 = W / 2 - 0.6;
      const x1 = W / 2 + 0.6;
      area(R(x0 - 0.12, 0, x1 + 0.12, 3.25), Sw.Metal, 1, '#3c3a37', 0.5);
      bevel(x0 - 0.12, 0, x1 + 0.12, 3.25);
      area(R(x0, 0.1, x1, 2.5), Sw.Metal, 0.9, s.frame, 0.35);
      bevel(x0 + 0.1, 0.3, W / 2 - 0.06, 1.25);
      bevel(W / 2 + 0.06, 0.3, x1 - 0.1, 1.25);
      bevel(x0 + 0.1, 1.4, W / 2 - 0.06, 2.35);
      bevel(W / 2 + 0.06, 1.4, x1 - 0.1, 2.35);
      glass(R(x0, 2.6, x1, 3.1));
      area(R(x1 - 0.22, 1.15, x1 - 0.14, 1.3), Sw.Metal, 0.5, '#c9a64a', 0.2);
      area(R(x0 - 0.2, 0, x1 + 0.2, 0.1), Sw.Granite, 2.4, '#b8b4ac', 0.5);
    } else {
      for (const cx of [W * 0.27, W * 0.73]) {
        bevel(cx - 0.55, 1.25, cx + 0.55, 2.65);
        glass(R(cx - 0.5, 1.3, cx + 0.5, 2.6));
        area(R(cx - 0.6, 1.17, cx + 0.6, 1.27), Sw.Granite, 2.4, '#c8c3ba', 0.4);
      }
    }
    return;
  }
  // Base: the frame paint over the whole unit (pilasters, mullions, transom rails).
  area(R(0, 0, W, SHOP_H), Sw.Metal, 1.2, s.frame, 0.45);
  // Fascia board with the name.
  const fb = [0.12, 3.42, W - 0.12, 4.28] as const;
  area(R(...fb), Sw.Metal, 1.2, s.board, 0.4);
  bevel(...fb);
  // Cornice ledge on top and the pilaster caps.
  area(R(0, 4.36, W, SHOP_H), Sw.Metal, 1.2, s.frame, 0.5);
  bevel(0, 4.36, W, SHOP_H);
  bevel(0, 0, 0.26, 3.36);
  bevel(W - 0.26, 0, W, 3.36);
  if (s.name) {
    const fontW = s.font ?? '800';
    let px = 0.52 * sy;
    g.font = `${fontW} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    const maxW = (fb[2] - fb[0] - 0.5) * sx;
    const w = g.measureText(s.name).width;
    if (w > maxW) {
      px *= maxW / w;
      g.font = `${fontW} ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const tx = (W / 2) * sx;
    const ty = (SHOP_H - 3.85) * sy;
    if (kind === 'c') {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillText(s.name, tx + 0.02 * sx, ty + 0.02 * sy);
      g.fillStyle = s.ink;
      g.fillText(s.name, tx, ty);
    } else if (kind === 'm') {
      // Lit letters: R adds the glow, G keeps them a little glossy.
      g.fillStyle = 'rgb(255,90,0)';
      g.fillText(s.name, tx, ty);
    } else {
      g.fillStyle = 'rgb(128,150,240)';
      g.fillText(s.name, tx, ty - 0.01 * sy);
    }
  }
  // Stall riser under the window.
  const doorX0 = s.doorLeft ? 0.3 : W - 1.35;
  const doorX1 = doorX0 + 1.05;
  const winX0 = s.doorLeft ? doorX1 + 0.12 : 0.3;
  const winX1 = s.doorLeft ? W - 0.3 : doorX0 - 0.12;
  if (s.shutter) {
    // Roller shutter down over window and door, housing box above it.
    const sh = [0.26, 0, W - 0.26, 3.05] as const;
    area(R(...sh), Sw.Shutter, 1.1, kind === 'c' ? '#9aa0a6' : null, 0.55);
    if (s.shutter === 'graffiti' && kind === 'c') {
      // One tag from the 4 x 4 graffiti sheet, sprayed across the middle.
      const t = (seed * 7) % 16;
      const src = col[Sw.Graffiti]!;
      const q = SWATCH / 4;
      const [x, y, w, h] = R(0.7, 0.5, W - 0.7, 2.6);
      g.globalAlpha = 0.85;
      g.drawImage(src, (t % 4) * q, Math.floor(t / 4) * q, q, q, x, y, w, h);
      g.globalAlpha = 1;
    }
    area(R(0.2, 3.05, W - 0.2, 3.38), Sw.Metal, 1, '#5b6066', 0.5);
    bevel(0.2, 3.05, W - 0.2, 3.38);
    return;
  }
  area(R(winX0 - 0.04, 0, winX1 + 0.04, 0.5), s.riser, s.riser === Sw.Tiles ? 1.2 : 2.4, null, 0.35);
  // Display window: two panes, a transom light over it and over the door.
  const wy0 = 0.56;
  const wy1 = 2.9;
  const mid = (winX0 + winX1) / 2;
  glass(R(winX0, wy0, mid - 0.04, wy1));
  glass(R(mid + 0.04, wy0, winX1, wy1));
  bevel(winX0 - 0.06, wy0 - 0.06, winX1 + 0.06, wy1 + 0.06);
  glass(R(winX0, 2.98, winX1, 3.3));
  glass(R(doorX0, 2.98, doorX1, 3.3));
  // Door: frame, glass panel, kick plate, push bar.
  bevel(doorX0, 0, doorX1, 2.86);
  glass(R(doorX0 + 0.11, 0.42, doorX1 - 0.11, 2.75));
  area(R(doorX0 + 0.11, 0.08, doorX1 - 0.11, 0.38), Sw.Metal, 0.8, '#8a8f94', 0.3);
  const barX = s.doorLeft ? doorX1 - 0.2 : doorX0 + 0.14;
  area(R(barX, 1.0, barX + 0.05, 1.8), Sw.Metal, 0.6, '#c8ccd0', 0.2);
  bevel(barX, 1.0, barX + 0.05, 1.8);
  // Door step.
  area(R(doorX0 - 0.05, 0, doorX1 + 0.05, 0.08), Sw.Granite, 2.4, null, 0.4);
}

/** The interiors as a texture array (one equirect per layer, v = 0 at the bottom), or null without the file. */
export function roomArray(): THREE.DataArrayTexture {
  const imgEl = envTexture('city/rooms.jpg').image as HTMLImageElement | undefined;
  const data = new Uint8Array(ROOM_COUNT * ROOM_W * ROOM_H * 4);
  if (imgEl && imgEl.width > 0) {
    const cv = document.createElement('canvas');
    cv.width = ROOM_W;
    cv.height = ROOM_H * ROOM_COUNT;
    const g = cv.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(imgEl, 0, 0, cv.width, cv.height);
    const px = g.getImageData(0, 0, cv.width, cv.height).data;
    for (let L = 0; L < ROOM_COUNT; L++) {
      for (let y = 0; y < ROOM_H; y++) {
        const src = ((L * ROOM_H + ROOM_H - 1 - y) * ROOM_W) * 4;
        data.set(px.subarray(src, src + ROOM_W * 4), (L * ROOM_W * ROOM_H + y * ROOM_W) * 4);
      }
    }
  } else data.fill(40);
  const t = new THREE.DataArrayTexture(data, ROOM_W, ROOM_H, ROOM_COUNT);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
