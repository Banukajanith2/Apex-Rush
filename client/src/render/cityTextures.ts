import * as THREE from 'three';
import { canvas, finish, grain, prng } from './textures';

/**
 * Downtown building atlas: 8 x 4 tiles of 256 px. Every tile is one repeatable module (one bay of one floor for the
 * facades); the building shader wraps the uv inside the tile, so a facade of any size is one quad per face.
 * Three canvases share the layout: colour, PBR (G = roughness, B = metalness, as three reads them) and lit windows.
 */
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 4;
const T = 256;

/** Facade designs (tiles 0..FACADES-1): module width / height in metres and how the building uses it. */
export interface FacadeDesign {
  name: string;
  /** Module (bay) width and floor height, metres. */
  mw: number;
  mh: number;
  /** Glass towers start the design at the ground (lobby); the rest get a storefront floor. */
  lobby?: boolean;
  /** Stone ledge along the top of the front. */
  cornice?: boolean;
  /** Typical height range in floors. */
  floors: [number, number];
  /** Windows never light up (parking garage). */
  dark?: boolean;
}

export const FACADES: FacadeDesign[] = [
  { name: 'red brick, white sash windows', mw: 3.2, mh: 3.3, cornice: true, floors: [4, 8] },
  { name: 'blue-grey brick', mw: 3.4, mh: 3.3, cornice: true, floors: [4, 9] },
  { name: 'blue glass curtain wall', mw: 3, mh: 3.8, lobby: true, floors: [14, 36] },
  { name: 'green glass with spandrel bands', mw: 3.6, mh: 3.8, lobby: true, floors: [10, 28] },
  { name: 'art deco limestone', mw: 2.8, mh: 3.6, cornice: true, floors: [10, 24] },
  { name: 'brutalist concrete', mw: 4, mh: 3.6, floors: [6, 16] },
  { name: 'white ribbon windows', mw: 4, mh: 3.4, floors: [5, 14] },
  { name: 'white apartments, glass balconies', mw: 4.2, mh: 3.0, floors: [6, 18] },
  { name: 'ochre plaster, green shutters', mw: 3.2, mh: 3.2, cornice: true, floors: [3, 6] },
  { name: 'sandstone, arched windows', mw: 3.4, mh: 4.2, cornice: true, floors: [4, 8] },
  { name: 'black steel and glass', mw: 3.6, mh: 4, lobby: true, floors: [8, 22] },
  { name: 'pink plaster flats', mw: 3.2, mh: 3.0, floors: [4, 9] },
  { name: 'terracotta louvres', mw: 2.4, mh: 3.6, floors: [8, 20] },
  { name: 'aluminium panels', mw: 3.6, mh: 3.6, floors: [8, 20] },
  { name: 'gold mirror glass', mw: 3, mh: 3.8, lobby: true, floors: [16, 40] },
  { name: 'parking garage', mw: 5, mh: 3.0, floors: [4, 8], dark: true },
  { name: 'brown brick tenement, fire escape', mw: 3.6, mh: 3.2, cornice: true, floors: [5, 8] },
  { name: 'warehouse brick, arched windows', mw: 4.4, mh: 4.4, cornice: true, floors: [3, 6] },
];
export const FACADES_N = FACADES.length;
/** Storefront ground floors (tiles STORE0..STORE0+STORES-1): module 5.5 m wide, STORE_H tall. */
export const STORE0 = 18;
export const STORES = 6;
export const STORE_W = 5.5;
export const STORE_H = 4.6;
export const AWNING0 = 24;
export const ROOF0 = 26;
export const TILE_TUNNEL_WALL = 28;
export const TILE_CONCRETE = 29;
export const TILE_TUNNEL_CEIL = 30;
export const TILE_ROOF_CONCRETE = 31;

export interface CityAtlas {
  map: THREE.CanvasTexture;
  pbr: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
}

type Ctx = CanvasRenderingContext2D;
interface Pen {
  /** Colour, PBR and lit-window contexts, translated to the tile's top-left corner. */
  c: Ctx;
  p: Ctx;
  e: Ctx;
  r: () => number;
}

const pbr = (rough: number, metal: number): string => `rgb(0,${Math.round(rough * 255)},${Math.round(metal * 255)})`;

function rect(g: Ctx, style: string | CanvasGradient, x: number, y: number, w: number, h: number): void {
  g.fillStyle = style;
  g.fillRect(x, y, w, h);
}

/** Fills the whole tile in all three layers. */
function base(k: Pen, color: string, rough: number, metal = 0): void {
  rect(k.c, color, 0, 0, T, T);
  rect(k.p, pbr(rough, metal), 0, 0, T, T);
  rect(k.e, '#000', 0, 0, T, T);
}

/** Bricks in running bond over the tile (tileable: rows and columns divide 256). */
function bricks(k: Pen, colors: string[], mortar: string, rows = 32, cols = 8): void {
  rect(k.c, mortar, 0, 0, T, T);
  const bh = T / rows;
  const bw = T / cols;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let i = -1; i < cols; i++) {
      const col = colors[Math.floor(k.r() * colors.length)]!;
      k.c.fillStyle = col;
      k.c.globalAlpha = 0.85 + k.r() * 0.15;
      k.c.fillRect(i * bw + off + 1, r * bh + 1, bw - 2, bh - 1.5);
    }
  }
  k.c.globalAlpha = 1;
}

/** Big stone blocks (ashlar). */
function ashlar(k: Pen, color: string, joint: string, rows = 8, cols = 3): void {
  rect(k.c, joint, 0, 0, T, T);
  const bh = T / rows;
  const bw = T / cols;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let i = -1; i < cols; i++) {
      k.c.fillStyle = color;
      k.c.globalAlpha = 0.9 + k.r() * 0.1;
      k.c.fillRect(i * bw + off + 1, r * bh + 1, bw - 2, bh - 2);
    }
  }
  k.c.globalAlpha = 1;
}

/** Glass with a sky reflection gradient (light at the top), and a lit interior in the emissive layer. */
function glass(k: Pen, x: number, y: number, w: number, h: number, tint: [number, number, number], rough = 0.08, metal = 0.55, warm = true): void {
  const gr = k.c.createLinearGradient(0, y, 0, y + h);
  const [r, g, b] = tint;
  gr.addColorStop(0, `rgb(${r + 60},${g + 70},${b + 80})`);
  gr.addColorStop(0.45, `rgb(${r + 15},${g + 20},${b + 28})`);
  gr.addColorStop(1, `rgb(${r},${g},${b})`);
  k.c.fillStyle = gr;
  k.c.fillRect(x, y, w, h);
  // A soft diagonal sheen.
  k.c.save();
  k.c.beginPath();
  k.c.rect(x, y, w, h);
  k.c.clip();
  k.c.fillStyle = 'rgba(255,255,255,0.08)';
  k.c.beginPath();
  k.c.moveTo(x + w * 0.2, y);
  k.c.lineTo(x + w * 0.55, y);
  k.c.lineTo(x + w * 0.15, y + h);
  k.c.lineTo(x - w * 0.2, y + h);
  k.c.fill();
  k.c.restore();
  rect(k.p, pbr(rough, metal), x, y, w, h);
  // Interior: warm or cool light, a darker band where a curtain or a ceiling is.
  const b0 = 0.55 + k.r() * 0.4;
  const lit = warm ? [255, 196, 120] : [200, 225, 255];
  const eg = k.e.createLinearGradient(0, y, 0, y + h);
  eg.addColorStop(0, `rgb(${Math.round(lit[0]! * b0 * 0.55)},${Math.round(lit[1]! * b0 * 0.55)},${Math.round(lit[2]! * b0 * 0.55)})`);
  eg.addColorStop(0.35, `rgb(${Math.round(lit[0]! * b0)},${Math.round(lit[1]! * b0)},${Math.round(lit[2]! * b0)})`);
  eg.addColorStop(1, `rgb(${Math.round(lit[0]! * b0 * 0.75)},${Math.round(lit[1]! * b0 * 0.75)},${Math.round(lit[2]! * b0 * 0.75)})`);
  k.e.fillStyle = eg;
  k.e.fillRect(x, y, w, h);
  if (k.r() < 0.6) {
    // Curtain on one side.
    const cw = w * (0.2 + k.r() * 0.25);
    rect(k.e, 'rgba(0,0,0,0.55)', k.r() < 0.5 ? x : x + w - cw, y, cw, h);
  }
}

/** Window frame + glazing bars. */
function frame(k: Pen, x: number, y: number, w: number, h: number, color: string, t: number, barsX = 0, barsY = 0): void {
  k.c.strokeStyle = color;
  k.c.lineWidth = t;
  k.c.strokeRect(x + t / 2, y + t / 2, w - t, h - t);
  k.c.lineWidth = Math.max(2, t * 0.55);
  for (let i = 1; i <= barsX; i++) {
    const xx = x + (w * i) / (barsX + 1);
    k.c.beginPath();
    k.c.moveTo(xx, y);
    k.c.lineTo(xx, y + h);
    k.c.stroke();
  }
  for (let i = 1; i <= barsY; i++) {
    const yy = y + (h * i) / (barsY + 1);
    k.c.beginPath();
    k.c.moveTo(x, yy);
    k.c.lineTo(x + w, yy);
    k.c.stroke();
  }
  // Frames block the light and are matte.
  k.e.strokeStyle = '#000';
  k.e.lineWidth = t;
  k.e.strokeRect(x + t / 2, y + t / 2, w - t, h - t);
  k.p.strokeStyle = pbr(0.6, 0.2);
  k.p.lineWidth = t;
  k.p.strokeRect(x + t / 2, y + t / 2, w - t, h - t);
}

/** Shadow cast into a recess at the top and one side of an opening. */
function reveal(k: Pen, x: number, y: number, w: number, h: number, depth: number): void {
  rect(k.c, 'rgba(0,0,0,0.35)', x, y, w, depth);
  rect(k.c, 'rgba(0,0,0,0.22)', x, y, depth * 0.7, h);
}

function sill(k: Pen, x: number, y: number, w: number, h: number, color: string): void {
  rect(k.c, color, x, y, w, h);
  rect(k.c, 'rgba(0,0,0,0.3)', x, y + h, w, 3);
}

/** Arched window top: fills the region above the opening's spring line with wall and keeps the arch open. */
function archMask(g: Ctx, x: number, y: number, w: number, r: number, wall: string): void {
  g.fillStyle = wall;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + r);
  g.arc(x + w / 2, y + r, w / 2, Math.PI, 0);
  g.lineTo(x + w, y);
  g.closePath();
  g.fill();
}

// ------------------------------------------------------------------------------------------------
// The 18 facade designs. Each draws one module, 256 x 256 px; y = 0 is the top of the floor.
// ------------------------------------------------------------------------------------------------

/** Full-height glazing glows over the whole module at night: keep it to an office's dimmer light. */
const dim = (draw: (k: Pen) => void, keep: number): ((k: Pen) => void) => (k) => {
  draw(k);
  rect(k.e, `rgba(0,0,0,${1 - keep})`, 0, 0, T, T);
};

const DRAW: ((k: Pen) => void)[] = [
  // 0 Red brick, tall white sash windows, stone lintel and sill.
  (k) => {
    base(k, '#7a3a2c', 0.92);
    bricks(k, ['#8a3f2e', '#7c3628', '#93473a', '#6f3226', '#86422f'], '#b9aa98');
    const x = 64, y = 46, w = 128, h = 168;
    rect(k.c, '#ddd6c8', x - 10, y - 18, w + 20, 16);
    glass(k, x, y, w, h, [28, 34, 44]);
    frame(k, x, y, w, h, '#f1efe8', 9, 1, 1);
    sill(k, x - 8, y + h, w + 16, 9, '#e2dccf');
  },
  // 1 Blue-grey brick, white casement windows.
  (k) => {
    base(k, '#4a5060', 0.92);
    bricks(k, ['#4a5162', '#555c6e', '#434a5a', '#5c6376', '#4f5566'], '#8e9198');
    const x = 58, y = 52, w = 140, h = 150;
    reveal(k, x - 6, y - 6, w + 12, h + 12, 8);
    glass(k, x, y, w, h, [22, 28, 38]);
    frame(k, x, y, w, h, '#eef0f2', 10, 1, 0);
    sill(k, x - 6, y + h, w + 12, 8, '#c9cbd0');
  },
  // 2 Blue glass curtain wall: full-height glazing, thin mullions, dark slab band.
  (k) => {
    base(k, '#1f3550', 0.1, 0.6);
    glass(k, 0, 0, T, T, [26, 52, 86], 0.06, 0.7, false);
    frame(k, 0, 0, T, T, '#2a3a4c', 6, 1, 0);
    rect(k.c, '#152030', 0, T - 30, T, 30);
    rect(k.e, '#000', 0, T - 30, T, 30);
    rect(k.p, pbr(0.2, 0.7), 0, T - 30, T, 30);
  },
  // 3 Green glass with white spandrel bands.
  (k) => {
    base(k, '#d9dcd6', 0.5, 0.1);
    glass(k, 0, 40, T, 160, [30, 64, 56], 0.07, 0.65, false);
    frame(k, 0, 40, T, 160, '#c8ccc6', 6, 2, 0);
    rect(k.c, '#e4e7e2', 0, 0, T, 40);
    rect(k.c, '#e4e7e2', 0, 200, T, 56);
    rect(k.c, 'rgba(0,0,0,0.2)', 0, 200, T, 4);
  },
  // 4 Art deco limestone: pilasters, narrow windows, dark spandrel panel with chevrons.
  (k) => {
    base(k, '#cfc4ae', 0.85);
    ashlar(k, '#d2c7b1', '#b9ad96', 6, 2);
    rect(k.c, '#e0d6c2', 0, 0, 34, T);
    rect(k.c, 'rgba(0,0,0,0.18)', 34, 0, 5, T);
    rect(k.c, '#e0d6c2', T - 34, 0, 34, T);
    const x = 70, y = 26, w = 116, h = 170;
    glass(k, x, y, w, h, [30, 32, 36]);
    frame(k, x, y, w, h, '#3b3a36', 7, 1, 2);
    rect(k.c, '#4a4a46', x, y + h, w, 50);
    k.c.strokeStyle = '#b89a5a';
    k.c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      k.c.beginPath();
      k.c.moveTo(x + 10, y + h + 40 - i * 10);
      k.c.lineTo(x + w / 2, y + h + 14 - i * 10 + 10);
      k.c.lineTo(x + w - 10, y + h + 40 - i * 10);
      k.c.stroke();
    }
  },
  // 5 Brutalist concrete: deep square window in a board-marked wall.
  (k) => {
    base(k, '#8f8c86', 0.95);
    for (let y = 0; y < T; y += 16) rect(k.c, `rgba(0,0,0,${0.03 + k.r() * 0.05})`, 0, y, T, 2);
    const x = 50, y = 40, w = 156, h = 140;
    rect(k.c, '#5e5b56', x - 14, y - 14, w + 28, h + 28);
    rect(k.c, '#6f6c66', x - 14, y + h, w + 28, 14);
    glass(k, x, y, w, h, [24, 26, 28]);
    frame(k, x, y, w, h, '#2d2c2a', 6, 0, 0);
    reveal(k, x, y, w, h, 22);
  },
  // 6 White ribbon windows: continuous glazing between white bands.
  (k) => {
    base(k, '#e8e6e0', 0.6);
    glass(k, 0, 70, T, 120, [30, 40, 52], 0.08, 0.5);
    frame(k, 0, 70, T, 120, '#9aa0a6', 5, 1, 0);
    rect(k.c, 'rgba(0,0,0,0.22)', 0, 70, T, 10);
    rect(k.c, '#d6d3cc', 0, 190, T, 6);
  },
  // 7 White apartments, recessed balconies with glass rails.
  (k) => {
    base(k, '#efede6', 0.75);
    rect(k.c, '#c7c4bc', 20, 20, 216, 236);
    glass(k, 36, 34, 120, 196, [32, 40, 50]);
    frame(k, 36, 34, 120, 196, '#6a6e72', 6, 1, 0);
    rect(k.c, '#e9e7e1', 164, 34, 60, 196);
    glass(k, 172, 44, 44, 110, [32, 40, 50]);
    frame(k, 172, 44, 44, 110, '#6a6e72', 5, 0, 0);
    // Glass rail and slab edge.
    rect(k.c, 'rgba(160,200,210,0.45)', 20, 170, 216, 64);
    rect(k.c, '#8e979c', 20, 168, 216, 4);
    rect(k.c, '#f7f6f2', 0, 234, T, 22);
    rect(k.c, 'rgba(0,0,0,0.25)', 0, 234, T, 4);
  },
  // 8 Ochre plaster, green shutters, small balcony rail.
  (k) => {
    base(k, '#c9a061', 0.9);
    const x = 86, y = 50, w = 84, h = 150;
    glass(k, x, y, w, h, [30, 28, 26]);
    frame(k, x, y, w, h, '#efe8da', 6, 1, 2);
    rect(k.c, '#2e5a3e', x - 40, y, 36, h);
    rect(k.c, '#2e5a3e', x + w + 4, y, 36, h);
    for (let i = 0; i < 9; i++) {
      rect(k.c, 'rgba(0,0,0,0.25)', x - 40, y + 8 + i * 16, 36, 3);
      rect(k.c, 'rgba(0,0,0,0.25)', x + w + 4, y + 8 + i * 16, 36, 3);
    }
    rect(k.c, '#e9dcc0', x - 12, y - 16, w + 24, 12);
    sill(k, x - 14, y + h, w + 28, 8, '#e9dcc0');
  },
  // 9 Sandstone with arched windows and keystones.
  (k) => {
    base(k, '#c8a77a', 0.9);
    ashlar(k, '#cbab7e', '#a98c62', 8, 3);
    const x = 70, y = 40, w = 116, h = 176;
    glass(k, x, y, w, h, [28, 30, 34]);
    frame(k, x, y + 58, w, h - 58, '#f2ece0', 7, 1, 1);
    archMask(k.c, x, y, w, 58, '#cbab7e');
    archMask(k.e, x, y, w, 58, '#000');
    k.c.strokeStyle = '#e8dcc4';
    k.c.lineWidth = 10;
    k.c.beginPath();
    k.c.arc(x + w / 2, y + 58, w / 2 + 5, Math.PI, 0);
    k.c.stroke();
    rect(k.c, '#eadfc8', x + w / 2 - 9, y - 4, 18, 22);
    sill(k, x - 10, y + h, w + 20, 10, '#e8dcc4');
  },
  // 10 Black steel frame with large panes.
  (k) => {
    base(k, '#16181b', 0.4, 0.6);
    glass(k, 14, 14, 228, 214, [26, 30, 34], 0.07, 0.6);
    frame(k, 14, 14, 228, 214, '#0f1012', 10, 1, 1);
    rect(k.c, '#1d2023', 0, 228, T, 28);
    rect(k.c, '#2b2f33', 0, 0, 14, T);
  },
  // 11 Pink plaster flats with an AC unit.
  (k) => {
    base(k, '#d8a7a0', 0.9);
    const x = 64, y = 64, w = 128, h = 120;
    glass(k, x, y, w, h, [30, 30, 34]);
    frame(k, x, y, w, h, '#f6f3ee', 7, 1, 0);
    sill(k, x - 6, y + h, w + 12, 7, '#efe3df');
    rect(k.c, '#d9dadb', x + w - 40, y + h + 14, 44, 30);
    for (let i = 0; i < 5; i++) rect(k.c, '#8a8c8e', x + w - 36, y + h + 18 + i * 5, 36, 2);
  },
  // 12 Terracotta louvres over glass.
  (k) => {
    base(k, '#2a2e33', 0.2, 0.5);
    glass(k, 0, 0, T, 220, [24, 28, 32]);
    for (let i = 0; i < 4; i++) {
      const x = i * 64 + 18;
      const gr = k.c.createLinearGradient(x, 0, x + 28, 0);
      gr.addColorStop(0, '#b4593a');
      gr.addColorStop(0.5, '#cf7552');
      gr.addColorStop(1, '#8e4129');
      rect(k.c, gr, x, 0, 28, T);
      rect(k.e, '#000', x, 0, 28, T);
      rect(k.p, pbr(0.85, 0), x, 0, 28, T);
    }
    rect(k.c, '#3a3f45', 0, 220, T, 36);
    rect(k.e, '#000', 0, 220, T, 36);
  },
  // 13 Aluminium panels with square windows.
  (k) => {
    base(k, '#a9adb1', 0.35, 0.8);
    for (let x = 0; x < T; x += 64) rect(k.c, 'rgba(0,0,0,0.2)', x, 0, 2, T);
    for (let y = 0; y < T; y += 64) rect(k.c, 'rgba(0,0,0,0.2)', 0, y, T, 2);
    const x = 72, y = 60, w = 112, h = 112;
    glass(k, x, y, w, h, [26, 32, 40]);
    frame(k, x, y, w, h, '#6e7378', 6, 0, 0);
    reveal(k, x, y, w, h, 8);
  },
  // 14 Gold mirror glass.
  (k) => {
    base(k, '#8a6a32', 0.08, 0.95);
    const gr = k.c.createLinearGradient(0, 0, 0, T);
    gr.addColorStop(0, '#e0c07a');
    gr.addColorStop(0.5, '#a9843e');
    gr.addColorStop(1, '#7c5e28');
    rect(k.c, gr, 0, 0, T, T);
    frame(k, 0, 0, T, T, '#5c4520', 5, 1, 0);
    rect(k.c, '#5c4520', 0, T - 18, T, 18);
    // Mirror glass hides most of the interior.
    const b = 0.35;
    rect(k.e, `rgb(${Math.round(255 * b)},${Math.round(200 * b)},${Math.round(120 * b)})`, 6, 6, T - 12, T - 30);
  },
  // 15 Parking garage: open slots, concrete bands, a dark deck inside.
  (k) => {
    base(k, '#a5a29b', 0.95);
    rect(k.c, '#1a1b1d', 0, 90, T, 120);
    rect(k.c, '#2a2b2e', 0, 90, T, 14);
    rect(k.c, '#9a978f', 0, 160, T, 10);
    rect(k.c, '#b3b0a8', 0, 76, T, 14);
    rect(k.c, '#8c8982', 120, 90, 16, 120);
    rect(k.p, pbr(0.95, 0), 0, 0, T, T);
  },
  // 16 Brown brick tenement with a black fire escape.
  (k) => {
    base(k, '#5e3a2a', 0.92);
    bricks(k, ['#5e3a2a', '#6b4331', '#553425', '#704a36'], '#9c8e80');
    const x = 40, y = 44, w = 80, h = 150;
    for (const xx of [x, x + 120]) {
      glass(k, xx, y, w, h, [26, 28, 32]);
      frame(k, xx, y, w, h, '#e4ded2', 6, 0, 1);
      rect(k.c, '#d8cdb8', xx - 6, y - 12, w + 12, 10);
      sill(k, xx - 6, y + h, w + 12, 7, '#d8cdb8');
    }
    // Fire escape: platform, railing, ladder.
    k.c.strokeStyle = '#141414';
    k.c.lineWidth = 4;
    rect(k.c, '#1b1b1b', 0, 214, T, 8);
    k.c.beginPath();
    k.c.moveTo(0, 182);
    k.c.lineTo(T, 182);
    k.c.stroke();
    for (let xx = 8; xx < T; xx += 20) {
      k.c.beginPath();
      k.c.moveTo(xx, 182);
      k.c.lineTo(xx, 214);
      k.c.stroke();
    }
    k.c.lineWidth = 3;
    k.c.beginPath();
    k.c.moveTo(150, 222);
    k.c.lineTo(230, 256);
    k.c.moveTo(166, 222);
    k.c.lineTo(246, 256);
    k.c.stroke();
    rect(k.e, '#000', 0, 178, T, 46);
  },
  // 17 Warehouse brick with big arched multi-pane windows.
  (k) => {
    base(k, '#6d3b2a', 0.92);
    bricks(k, ['#6d3b2a', '#7a4430', '#633424', '#80492f'], '#a89684', 40, 8);
    const x = 40, y = 40, w = 176, h = 190;
    glass(k, x, y, w, h, [28, 30, 30]);
    frame(k, x, y + 50, w, h - 50, '#2a2d2b', 6, 3, 3);
    archMask(k.c, x, y, w, 50, '#6d3b2a');
    archMask(k.e, x, y, w, 50, '#000');
    k.c.strokeStyle = '#4e2a1e';
    k.c.lineWidth = 12;
    k.c.beginPath();
    k.c.ellipse(x + w / 2, y + 88, w / 2 + 6, 52, 0, Math.PI, 0);
    k.c.stroke();
    sill(k, x - 8, y + h, w + 16, 8, '#8f8172');
  },
];

const STORE_WORDS = ['CAFE', 'BAKERY', 'BOOKS', 'FLOWERS', 'DELI', 'PHARMACY', 'NOODLES', 'RECORDS', 'BIKES', 'TAILOR', 'MARKET', 'PIZZA'];

/** Storefronts: sign band at the top, glazing and a door. 256 px = 5.5 m wide, STORE_H tall. */
function store(k: Pen, i: number): void {
  const walls = ['#2b2e33', '#5a3b2a', '#c8bfae', '#3a4a3e', '#e0ddd5', '#4a5060'];
  const signs = ['#1d4f7a', '#8a2c22', '#2e5a3e', '#c59a2c', '#202326', '#6a3a7a'];
  base(k, walls[i]!, 0.8);
  if (i === 2) ashlar(k, '#cfc6b4', '#b0a690', 4, 2);
  if (i === 5) bricks(k, ['#4a5162', '#555c6e', '#434a5a'], '#8e9198', 24, 6);
  // Sign band.
  rect(k.c, signs[i]!, 8, 8, T - 16, 46);
  k.c.fillStyle = i === 3 ? '#1b1b1b' : '#f3efe4';
  k.c.font = 'bold 30px Barlow Condensed, Arial Narrow, sans-serif';
  k.c.textAlign = 'center';
  k.c.textBaseline = 'middle';
  const word = STORE_WORDS[Math.floor(k.r() * STORE_WORDS.length)]!;
  k.c.fillText(word, T / 2, 32);
  // The sign glows a little at night.
  k.e.fillStyle = 'rgb(120,110,90)';
  k.e.font = k.c.font;
  k.e.textAlign = 'center';
  k.e.textBaseline = 'middle';
  k.e.fillText(word, T / 2, 32);
  if (i === 3) {
    // Closed shop: roller shutter.
    rect(k.c, '#8d9196', 20, 66, T - 40, 186);
    for (let y = 66; y < 252; y += 6) rect(k.c, 'rgba(0,0,0,0.25)', 20, y, T - 40, 2);
    rect(k.p, pbr(0.5, 0.7), 20, 66, T - 40, 186);
    return;
  }
  if (i === 2) {
    // Stone arch with a glazed opening.
    glass(k, 40, 70, 176, 186, [36, 30, 24], 0.1, 0.3);
    archMask(k.c, 40, 64, 176, 60, '#cfc6b4');
    archMask(k.e, 40, 64, 176, 60, '#000');
    frame(k, 40, 124, 176, 132, '#2a2622', 6, 1, 0);
    return;
  }
  const door = i % 2 === 0;
  glass(k, 16, 66, door ? 150 : T - 32, 186, [34, 30, 26], 0.08, 0.3);
  frame(k, 16, 66, door ? 150 : T - 32, 186, i === 1 ? '#3b2618' : '#1d1f22', 8, door ? 1 : 2, 0);
  if (door) {
    rect(k.c, i === 4 ? '#2c6aa0' : '#3b2618', 178, 76, 62, 180);
    glass(k, 188, 90, 42, 80, [30, 30, 30]);
    rect(k.c, '#c9b37a', 222, 170, 8, 4);
  }
  // Display shelf.
  rect(k.c, 'rgba(0,0,0,0.35)', 16, 226, door ? 150 : T - 32, 26);
}

function awning(k: Pen, a: string, b: string): void {
  base(k, a, 0.9);
  for (let x = 0; x < T; x += 64) rect(k.c, b, x, 0, 32, T);
  rect(k.c, 'rgba(0,0,0,0.25)', 0, T - 20, T, 20);
}

function roof(k: Pen, color: string, gravel: boolean): void {
  base(k, color, 0.95);
  if (gravel) for (let i = 0; i < 1800; i++) rect(k.c, `rgba(${k.r() < 0.5 ? '0,0,0' : '255,255,255'},${0.08 + k.r() * 0.12})`, k.r() * T, k.r() * T, 2, 2);
  else {
    for (let y = 0; y < T; y += 64) rect(k.c, 'rgba(0,0,0,0.25)', 0, y, T, 3);
    rect(k.c, '#6c6f72', 40, 40, 50, 50);
    rect(k.c, '#5a5d60', 170, 150, 40, 70);
  }
}

/** Tunnel wall, v = 0 at the walkway, 1 at the crown: dark plinth, white tiles, then sprayed concrete. */
function tunnelWall(k: Pen): void {
  base(k, '#6f6e6a', 0.9);
  rect(k.c, '#2e2f31', 0, T - 30, T, 30);
  rect(k.c, '#d9dbd6', 0, 120, T, T - 150);
  for (let x = 0; x < T; x += 16) rect(k.c, 'rgba(0,0,0,0.12)', x, 120, 1.5, T - 150);
  for (let y = 120; y < T - 30; y += 16) rect(k.c, 'rgba(0,0,0,0.12)', 0, y, T, 1.5);
  rect(k.p, pbr(0.35, 0), 0, 120, T, T - 150);
  rect(k.c, '#e6b422', 0, 112, T, 8);
  // Grime from traffic.
  const gr = k.c.createLinearGradient(0, T, 0, 120);
  gr.addColorStop(0, 'rgba(20,18,16,0.5)');
  gr.addColorStop(1, 'rgba(20,18,16,0)');
  k.c.fillStyle = gr;
  k.c.fillRect(0, 120, T, T - 120);
}

function concrete(k: Pen, color: string, joints: boolean): void {
  base(k, color, 0.92);
  if (joints) {
    for (let y = 0; y < T; y += 64) rect(k.c, 'rgba(0,0,0,0.22)', 0, y, T, 2);
    for (let x = 0; x < T; x += 128) rect(k.c, 'rgba(0,0,0,0.22)', x, 0, 2, T);
  }
  for (let i = 0; i < 30; i++) rect(k.c, `rgba(30,28,25,${0.04 + k.r() * 0.08})`, k.r() * T, 0, 2 + k.r() * 6, T);
}

let cached: CityAtlas | null = null;
let users = 0;

/** Builds (once per page; shared by every Downtown race) the building atlas. Call release() when a world is disposed. */
export function cityAtlas(): CityAtlas {
  users++;
  if (cached) return cached;
  const W = T * ATLAS_COLS;
  const H = T * ATLAS_ROWS;
  const [cc, cg] = canvas(W, H);
  const [pc, pg] = canvas(W, H);
  const [ec, eg] = canvas(W, H);
  const rnd = prng(2026);
  const tile = (i: number, draw: (k: Pen) => void, grainAmt = 0.08): void => {
    const x = (i % ATLAS_COLS) * T;
    const y = Math.floor(i / ATLAS_COLS) * T;
    for (const g of [cg, pg, eg]) {
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.rect(0, 0, T, T);
      g.clip();
    }
    draw({ c: cg, p: pg, e: eg, r: rnd });
    for (const g of [cg, pg, eg]) g.restore();
    if (grainAmt > 0) {
      const [tc, tg] = canvas(T, T);
      tg.drawImage(cc, x, y, T, T, 0, 0, T, T);
      grain(tg, T, T, grainAmt, 100 + i, [32, 8]);
      cg.drawImage(tc, x, y);
    }
  };
  DRAW.forEach((d, i) => tile(i, [2, 3, 6, 10].includes(i) ? dim(d, 0.45) : d));
  for (let i = 0; i < STORES; i++) tile(STORE0 + i, (k) => store(k, i));
  tile(AWNING0, (k) => awning(k, '#a8322a', '#efe8dc'), 0.05);
  tile(AWNING0 + 1, (k) => awning(k, '#2e5a3e', '#e8e4d6'), 0.05);
  tile(ROOF0, (k) => roof(k, '#55575a', true), 0.1);
  tile(ROOF0 + 1, (k) => roof(k, '#3c3e41', false), 0.1);
  tile(TILE_TUNNEL_WALL, tunnelWall, 0.06);
  tile(TILE_CONCRETE, (k) => concrete(k, '#a19d95', true), 0.12);
  tile(TILE_TUNNEL_CEIL, (k) => concrete(k, '#4c4c4a', false), 0.12);
  tile(TILE_ROOF_CONCRETE, (k) => concrete(k, '#8a8780', false), 0.1);
  const map = finish(cc);
  const pbrTex = finish(pc, false);
  const emissive = finish(ec);
  for (const t of [map, pbrTex, emissive]) {
    // The shader wraps inside a tile; the texture itself must not wrap into the neighbour.
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = 8;
  }
  cached = { map, pbr: pbrTex, emissive };
  return cached;
}

export function releaseCityAtlas(): void {
  users = Math.max(0, users - 1);
  if (users === 0 && cached) {
    cached.map.dispose();
    cached.pbr.dispose();
    cached.emissive.dispose();
    cached = null;
  }
}

/** Pavement slabs (1.2 m squares; one tile = 4.8 m square) with joints, stains and a few cracked slabs. */
export function pavementTexture(): THREE.CanvasTexture {
  const S = 256;
  const [c, g] = canvas(S, S);
  const rnd = prng(77);
  g.fillStyle = '#77797b';
  g.fillRect(0, 0, S, S);
  const n = 4;
  const cell = S / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = 108 + Math.floor(rnd() * 22);
      g.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
      g.fillRect(x * cell + 1.5, y * cell + 1.5, cell - 3, cell - 3);
      if (rnd() < 0.15) {
        g.strokeStyle = 'rgba(40,40,40,0.5)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x * cell + rnd() * cell, y * cell);
        g.lineTo(x * cell + rnd() * cell, (y + 1) * cell);
        g.stroke();
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    g.fillStyle = `rgba(30,30,28,${0.05 + rnd() * 0.08})`;
    g.beginPath();
    g.ellipse(rnd() * S, rnd() * S, 4 + rnd() * 14, 3 + rnd() * 10, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  grain(g, S, S, 0.12, 78, [32, 8]);
  return finish(c);
}

/** Granite kerb stone (u across, v along; one tile = 4 m). */
export function kerbTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 256);
  g.fillStyle = '#a7a7a3';
  g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 64) {
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.fillRect(0, y, 64, 2);
  }
  grain(g, 64, 256, 0.18, 79, [16, 4]);
  return finish(c);
}

/** Road signs, 4 x 2 tiles of 128 px with alpha around the shape; `back` draws the plain grey backs. */
export const SIGN_KINDS = 8;
export function signAtlas(back: boolean): THREE.CanvasTexture {
  const S = 128;
  const [c, g] = canvas(S * 4, S * 2);
  g.clearRect(0, 0, S * 4, S * 2);
  const circle = (cx: number, cy: number, r: number, fill: string): void => {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  };
  const tri = (cx: number, cy: number, r: number, fill: string, down = false): void => {
    g.fillStyle = fill;
    g.beginPath();
    const k = down ? -1 : 1;
    g.moveTo(cx, cy - k * r);
    g.lineTo(cx + r * 0.95, cy + k * r * 0.7);
    g.lineTo(cx - r * 0.95, cy + k * r * 0.7);
    g.closePath();
    g.fill();
  };
  const text = (t: string, cx: number, cy: number, size: number, color: string): void => {
    g.fillStyle = color;
    g.font = `bold ${size}px Barlow Condensed, Arial Narrow, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(t, cx, cy + 2);
  };
  for (let i = 0; i < SIGN_KINDS; i++) {
    const cx = (i % 4) * S + S / 2;
    const cy = Math.floor(i / 4) * S + S / 2;
    const r = S / 2 - 4;
    if (back) {
      const grey = '#8b8f94';
      g.fillStyle = grey;
      if (i === 3 || i === 6) g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      else if (i === 4) tri(cx, cy, r, grey);
      else if (i === 7) tri(cx, cy, r, grey, true);
      else circle(cx, cy, r, grey);
      continue;
    }
    switch (i) {
      case 0: // speed limit 30
      case 1: // speed limit 50
        circle(cx, cy, r, '#c8231c');
        circle(cx, cy, r * 0.78, '#f4f2ec');
        text(i === 0 ? '30' : '50', cx, cy, 54, '#151515');
        break;
      case 2: // no entry
        circle(cx, cy, r, '#c8231c');
        g.fillStyle = '#f4f2ec';
        g.fillRect(cx - r * 0.66, cy - r * 0.16, r * 1.32, r * 0.32);
        break;
      case 3: // parking
        g.fillStyle = '#f4f2ec';
        g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        g.fillStyle = '#1f5aa6';
        g.fillRect(cx - r + 5, cy - r + 5, 2 * r - 10, 2 * r - 10);
        text('P', cx, cy, 80, '#f4f2ec');
        break;
      case 4: // warning: bend
        tri(cx, cy, r, '#c8231c');
        tri(cx, cy + 3, r * 0.7, '#f4f2ec');
        g.strokeStyle = '#151515';
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(cx - 8, cy + 24);
        g.quadraticCurveTo(cx - 10, cy - 4, cx + 10, cy - 10);
        g.stroke();
        break;
      case 5: // keep right (blue disc, white arrow)
        circle(cx, cy, r, '#1f5aa6');
        g.strokeStyle = '#f4f2ec';
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(cx - 18, cy - 18);
        g.lineTo(cx + 14, cy + 14);
        g.stroke();
        g.fillStyle = '#f4f2ec';
        g.beginPath();
        g.moveTo(cx + 24, cy + 24);
        g.lineTo(cx + 22, cy - 4);
        g.lineTo(cx - 4, cy + 22);
        g.closePath();
        g.fill();
        break;
      case 6: // pedestrian crossing
        g.fillStyle = '#f4f2ec';
        g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        g.fillStyle = '#1f5aa6';
        g.fillRect(cx - r + 5, cy - r + 5, 2 * r - 10, 2 * r - 10);
        tri(cx, cy, r * 0.75, '#f4f2ec');
        g.fillStyle = '#151515';
        g.beginPath();
        g.arc(cx + 2, cy - 14, 6, 0, Math.PI * 2);
        g.fill();
        g.fillRect(cx - 3, cy - 6, 8, 22);
        for (let k = 0; k < 4; k++) g.fillRect(cx - 26 + k * 14, cy + 22, 9, 5);
        break;
      case 7: // give way
        tri(cx, cy, r, '#c8231c', true);
        tri(cx, cy - 3, r * 0.68, '#f4f2ec', true);
        break;
    }
  }
  const t = finish(c, true, false);
  return t;
}
