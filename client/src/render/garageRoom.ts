import * as THREE from 'three';
import { canvas, finish, grain, prng, concreteTexture } from './textures';
import { carFontsReady } from './carTextures';

/**
 * The workshop around the garage turntable: block walls, a roll-up door with daylight under it, a neon shop sign,
 * a tool wall with bench and tool chests, tyre racks, a two-post lift, ceiling beams and hanging lamps.
 * Everything is original; signs and posters only use the game's own name.
 * Layout: back wall at z = -8, side walls at x = ±13, ceiling at 7.6; the turntable sits near the origin.
 */

const BACK_Z = -8;
const SIDE_X = 13;
const CEIL = 7.6;
const FRONT_Z = 14;

/** The roll-up door in the back wall: centre x, width, height, how far it is open (gap) and the wall's z. */
export const DOOR = { x: -0.4, w: 5.4, h: 3.7, gap: 2.3, z: BACK_Z };

/**
 * The view through the half-open door at sunset: a warm sky with the sun low on the right, a far skyline and
 * palms in silhouette, a fence and a bright wet lot catching the glare. Seen only through the opening.
 */
function outsideTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 300;
  const [c, g] = canvas(W, H);
  const horizon = H * 0.62;
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#8fa6c4');
  sky.addColorStop(0.45, '#f2b27a');
  sky.addColorStop(0.85, '#ffd29a');
  sky.addColorStop(1, '#fff0c8');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, horizon);
  // The sun, low on the right, with a wide glow.
  const sx = W * 0.74;
  const sy = horizon - 22;
  const glow = g.createRadialGradient(sx, sy, 0, sx, sy, 360);
  glow.addColorStop(0, 'rgba(255,250,225,1)');
  glow.addColorStop(0.08, 'rgba(255,235,180,0.95)');
  glow.addColorStop(0.35, 'rgba(255,190,120,0.35)');
  glow.addColorStop(1, 'rgba(255,170,100,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  // Far skyline and nearer buildings.
  const rnd = prng(91);
  g.fillStyle = 'rgba(120,80,70,0.55)';
  for (let x = 0; x < W; ) {
    const w = 20 + rnd() * 50;
    const h = 14 + rnd() * 60;
    g.fillRect(x, horizon - h, w, h);
    x += w + rnd() * 6;
  }
  g.fillStyle = 'rgba(60,36,34,0.85)';
  for (let x = -10; x < W; ) {
    const w = 40 + rnd() * 90;
    const h = 8 + rnd() * 34;
    if (Math.abs(x + w / 2 - sx) > 70) g.fillRect(x, horizon - h, w, h);
    x += w + 10 + rnd() * 50;
  }
  // Palms.
  const palm = (x: number, h: number): void => {
    g.strokeStyle = '#2a1a1a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x, horizon);
    g.quadraticCurveTo(x + 8, horizon - h * 0.5, x + 4, horizon - h);
    g.stroke();
    g.fillStyle = '#2a1a1a';
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      g.beginPath();
      g.ellipse(x + 4 + Math.cos(a) * 16, horizon - h + Math.sin(a) * 6 + 4, 20, 4, a, 0, Math.PI * 2);
      g.fill();
    }
  };
  palm(140, 120);
  palm(210, 95);
  palm(880, 135);
  // The lot: dark asphalt with a bright glare streak from the sun, and a chain-link fence line.
  const lot = g.createLinearGradient(0, horizon, 0, H);
  lot.addColorStop(0, '#6b4a3c');
  lot.addColorStop(1, '#2a221f');
  g.fillStyle = lot;
  g.fillRect(0, horizon, W, H - horizon);
  const glare = g.createRadialGradient(sx, horizon + 10, 0, sx, horizon + 10, 420);
  glare.addColorStop(0, 'rgba(255,220,160,0.9)');
  glare.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = glare;
  g.save();
  g.scale(1, 0.3);
  g.fillRect(0, (horizon) / 0.3, W, (H - horizon) / 0.3);
  g.restore();
  g.strokeStyle = 'rgba(30,20,20,0.6)';
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 9) {
    g.beginPath();
    g.moveTo(x, horizon - 18);
    g.lineTo(x + 9, horizon + 2);
    g.moveTo(x + 9, horizon - 18);
    g.lineTo(x, horizon + 2);
    g.stroke();
  }
  g.fillStyle = 'rgba(30,20,20,0.8)';
  g.fillRect(0, horizon - 19, W, 2);
  for (let x = 0; x < W; x += 120) g.fillRect(x, horizon - 22, 3, 24);
  return finish(c, true, false);
}

// ---------------------------------------------------------------------------------------------
// Textures
// ---------------------------------------------------------------------------------------------

/** Painted concrete blocks, 0.4 x 0.2 m each; the tile is 1.6 x 1.6 m. */
function blockWallTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  const rnd = prng(17);
  const bw = 128;
  const bh = 64;
  g.fillStyle = '#26292e';
  g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let col = -1; col < 5; col++) {
      const x = col * bw + off;
      const y = row * bh;
      const l = 52 + Math.floor(rnd() * 10);
      g.fillStyle = `rgb(${l}, ${l + 4}, ${l + 10})`;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      // Soft top light on each block face.
      const grad = g.createLinearGradient(0, y, 0, y + bh);
      grad.addColorStop(0, 'rgba(255,255,255,0.06)');
      grad.addColorStop(1, 'rgba(0,0,0,0.08)');
      g.fillStyle = grad;
      g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }
  grain(g, 512, 512, 0.12, 23, [64, 16, 4]);
  return finish(c);
}

/** Corrugated roof sheet: long ribs with soft shading and a few darker seams (repeats along x). */
function roofTexture(): THREE.CanvasTexture {
  const W = 256, H = 64;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  for (let x = 0; x < W; x++) {
    const v = 0.5 + 0.5 * Math.sin((x / W) * Math.PI * 2 * 8);
    const l = Math.round(70 + v * 60);
    g.fillStyle = `rgb(${l},${l + 2},${l + 6})`;
    g.fillRect(x, 0, 1, H);
  }
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.fillRect(0, 0, W, 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 8);
  t.anisotropy = 4;
  return t;
}

/** Roll-up shutter: horizontal ribbed slats (tile height = 8 slats). */
function shutterTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 256);
  for (let i = 0; i < 8; i++) {
    const y = i * 32;
    const grad = g.createLinearGradient(0, y, 0, y + 32);
    grad.addColorStop(0, '#9ea4ad');
    grad.addColorStop(0.45, '#7d838c');
    grad.addColorStop(0.8, '#5d636b');
    grad.addColorStop(1, '#2c2f34');
    g.fillStyle = grad;
    g.fillRect(0, y, 64, 32);
  }
  grain(g, 64, 256, 0.1, 5, [16, 4]);
  return finish(c);
}

/** Yellow and black diagonal hazard stripes. */
function hazardTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.fillStyle = '#e6b000';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#141414';
  for (let k = -2; k < 4; k++) {
    g.beginPath();
    g.moveTo(k * 64, 128);
    g.lineTo(k * 64 + 32, 128);
    g.lineTo(k * 64 + 160, 0);
    g.lineTo(k * 64 + 128, 0);
    g.closePath();
    g.fill();
  }
  grain(g, 128, 128, 0.2, 8, [32, 8]);
  return finish(c);
}

/** Pegboard with hanging tools (wrenches, screwdrivers, hammer, pliers, sockets), 4.2 x 1.6 m. */
function pegboardTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 390;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#3a3324';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#18150f';
  for (let y = 8; y < H; y += 16) for (let x = 8; x < W; x += 16) g.fillRect(x - 1.5, y - 1.5, 3, 3);
  const rnd = prng(31);
  const steel = (x0: number, y0: number, x1: number, y1: number): CanvasGradient => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, '#d9dde3');
    gr.addColorStop(0.5, '#8d939c');
    gr.addColorStop(1, '#c4c9d0');
    return gr;
  };
  const shadow = (fn: () => void): void => {
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowOffsetX = 4;
    g.shadowOffsetY = 6;
    g.shadowBlur = 6;
    fn();
    g.restore();
  };
  // Wrench set: graded sizes.
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 30;
    const len = 120 + i * 14;
    shadow(() => {
      g.fillStyle = steel(x - 6, 0, x + 6, 0);
      g.fillRect(x - 5, 40, 10, len);
      g.beginPath();
      g.arc(x, 40, 11 + i * 0.6, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(x, 40 + len, 10 + i * 0.6, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = '#3a3324';
    g.fillRect(x - 4, 26, 8, 12);
  }
  // Screwdrivers with coloured handles.
  const handles = ['#d23a2e', '#e8b322', '#2c6fd6', '#d23a2e', '#2a2c31', '#e8b322', '#3aa055'];
  handles.forEach((col, i) => {
    const x = 360 + i * 26;
    shadow(() => {
      g.fillStyle = col;
      g.fillRect(x - 8, 40, 16, 70);
      g.fillStyle = steel(x - 3, 0, x + 3, 0);
      g.fillRect(x - 3, 110, 6, 90 + (i % 3) * 20);
    });
  });
  // Hammer and mallet.
  shadow(() => {
    g.fillStyle = '#7a5532';
    g.fillRect(578, 60, 14, 200);
    g.fillStyle = '#2b2d33';
    g.fillRect(552, 40, 66, 34);
    g.fillStyle = '#20242b';
    g.fillRect(640, 60, 14, 190);
    g.fillStyle = '#c7362c';
    g.fillRect(618, 36, 58, 40);
  });
  // Pliers.
  for (let i = 0; i < 3; i++) {
    const x = 720 + i * 44;
    shadow(() => {
      g.strokeStyle = i === 1 ? '#c7362c' : '#2c6fd6';
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(x - 10, 230);
      g.lineTo(x - 2, 120);
      g.moveTo(x + 10, 230);
      g.lineTo(x + 2, 120);
      g.stroke();
      g.fillStyle = steel(x - 8, 0, x + 8, 0);
      g.fillRect(x - 6, 60, 12, 64);
    });
  }
  // Socket rail.
  shadow(() => {
    g.fillStyle = '#b11f24';
    g.fillRect(860, 70, 140, 14);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = steel(866 + i * 17, 0, 878 + i * 17, 0);
      g.fillRect(866 + i * 17, 84, 13, 22 + i * 2);
    }
  });
  // Tape rolls, zip ties and a clipboard along the bottom.
  for (let i = 0; i < 4; i++) {
    shadow(() => {
      g.fillStyle = ['#e5c021', '#2a2c31', '#e04a20', '#d8d9db'][i]!;
      g.beginPath();
      g.arc(80 + i * 70, 330, 24, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#3a3324';
      g.beginPath();
      g.arc(80 + i * 70, 330, 11, 0, Math.PI * 2);
      g.fill();
    });
  }
  shadow(() => {
    g.fillStyle = '#6f5132';
    g.fillRect(880, 160, 110, 150);
    g.fillStyle = '#eceae4';
    g.fillRect(890, 180, 90, 122);
    g.fillStyle = '#9aa0a8';
    g.fillRect(915, 152, 40, 18);
  });
  g.fillStyle = 'rgba(60,62,70,0.6)';
  for (let i = 0; i < 9; i++) g.fillRect(898, 196 + i * 11, 50 + rnd() * 25, 3);
  grain(g, W, H, 0.1, 41, [64, 8]);
  return finish(c, true, false);
}

/** Tool chest front: red drawers with brushed handles. `rows` drawers from top to bottom. */
function chestTexture(rows: number[]): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#5c0d10';
  g.fillRect(0, 0, W, H);
  const total = rows.reduce((a, b) => a + b, 0);
  let y = 4;
  for (const r of rows) {
    const h = (r / total) * (H - 8);
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#d0232a');
    grad.addColorStop(1, '#a3161c');
    g.fillStyle = grad;
    g.fillRect(6, y + 2, W - 12, h - 4);
    const hg = g.createLinearGradient(0, y + 6, 0, y + 14);
    hg.addColorStop(0, '#eef0f3');
    hg.addColorStop(1, '#7c828b');
    g.fillStyle = hg;
    g.fillRect(24, y + 6, W - 48, Math.min(9, h * 0.25));
    y += h;
  }
  grain(g, W, H, 0.08, 9, [32, 8]);
  return finish(c, true, false);
}

/** Neon shop sign on a dark backing panel (only the game's name). Redrawn once the fonts load. */
function signTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 256;
  const [c, g] = canvas(W, H);
  const draw = (): void => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#07080a';
    g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const neon = (text: string, font: string, y: number, color: string, glow: string, blur: number): void => {
      g.font = font;
      g.save();
      g.shadowColor = glow;
      for (const b of [blur * 2.2, blur, blur * 0.4]) {
        g.shadowBlur = b;
        g.fillStyle = color;
        g.fillText(text, W / 2, y);
      }
      g.restore();
    };
    neon('APEX RUSH', 'italic 900 128px "Exo 2", Arial, sans-serif', 104, '#fff1cf', '#ffb21a', 26);
    neon('PERFORMANCE  ·  TUNING  ·  PAINT', '800 38px Orbitron, Arial, sans-serif', 206, '#e8fbff', '#36d7ff', 14);
  };
  draw();
  const tex = finish(c, true, false);
  void carFontsReady.then(() => {
    draw();
    tex.needsUpdate = true;
  });
  return tex;
}

/** A tall race poster (made-up event), 2:3. */
function posterTexture(kind: number): THREE.CanvasTexture {
  const W = 256;
  const H = 384;
  const [c, g] = canvas(W, H);
  const draw = (): void => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    if (kind === 0) {
      grad.addColorStop(0, '#1a0f3d');
      grad.addColorStop(0.6, '#c2185b');
      grad.addColorStop(1, '#ff9a3c');
    } else {
      grad.addColorStop(0, '#04222e');
      grad.addColorStop(0.7, '#0b7a8a');
      grad.addColorStop(1, '#e8f6f2');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    // Sun or speed lines.
    if (kind === 0) {
      g.fillStyle = 'rgba(255, 214, 120, 0.85)';
      g.beginPath();
      g.arc(W / 2, 210, 70, Math.PI, 0);
      g.fill();
      g.fillStyle = '#1a0f3d';
      for (let i = 0; i < 5; i++) g.fillRect(40, 160 + i * 11, W - 80, 3 + i);
    } else {
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.moveTo(-20, 150 + i * 14);
        g.lineTo(W + 20, 110 + i * 22);
        g.stroke();
      }
    }
    // Low car silhouette.
    g.fillStyle = '#0a0a0d';
    g.beginPath();
    g.moveTo(30, 262);
    g.quadraticCurveTo(40, 238, 80, 234);
    g.quadraticCurveTo(110, 206, 150, 208);
    g.quadraticCurveTo(190, 214, 212, 236);
    g.lineTo(230, 244);
    g.lineTo(228, 262);
    g.closePath();
    g.fill();
    for (const x of [74, 192]) {
      g.beginPath();
      g.arc(x, 262, 16, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = 'italic 900 40px "Exo 2", Arial, sans-serif';
    g.fillText(kind === 0 ? 'NIGHT' : 'COAST', W / 2, 60);
    g.fillText(kind === 0 ? 'SERIES' : 'CUP', W / 2, 100);
    g.font = '700 16px "Barlow Condensed", Arial, sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillText(kind === 0 ? 'APEX RUSH · ROUND 7' : 'APEX RUSH · SEASON FINAL', W / 2, 318);
    g.fillText(kind === 0 ? 'SKYLINE CIRCUIT' : 'SUNSET HIGHWAY', W / 2, 340);
    // Worn edges.
    g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.lineWidth = 10;
    g.strokeRect(0, 0, W, H);
  };
  draw();
  const tex = finish(c, true, false);
  void carFontsReady.then(() => {
    draw();
    tex.needsUpdate = true;
  });
  return tex;
}

/** Tyre tread and sidewall for the stacked spare tyres (u around, v across). */
function spareTyreTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 64);
  g.fillStyle = '#141518';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#0b0b0d';
  for (let x = 0; x < 256; x += 12) {
    g.fillRect(x, 18, 3, 12);
    g.fillRect(x + 6, 34, 3, 12);
  }
  grain(g, 256, 64, 0.15, 3, [16, 4]);
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// Room
// ---------------------------------------------------------------------------------------------

export interface GarageRoom {
  group: THREE.Group;
  /** Neon sign flicker. */
  update(time: number): void;
  dispose(): void;
}

export function buildGarageRoom(): GarageRoom {
  const group = new THREE.Group();
  const rnd = prng(77);
  const std = (p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial(p);
  const glow = (hex: number, k: number): THREE.MeshBasicMaterial =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: false });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x: number, y: number, z: number, ry = 0): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    group.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0): THREE.Mesh =>
    add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);

  // Floor: sealed concrete with painted bay lines.
  const floorTex = concreteTexture(0x34373c, 51);
  floorTex.repeat.set(7, 2.5);
  // Satin surface: the gloss comes from the reflection pass in garage.ts; a shiny surface mirrored the low sun.
  const floorMat = std({ map: floorTex, color: 0x9a9da3, roughness: 0.55, metalness: 0.05, envMapIntensity: 0.75 });
  const floor = add(new THREE.PlaneGeometry(SIDE_X * 2, 22).rotateX(-Math.PI / 2), floorMat, 0, 0, 3);
  floor.receiveShadow = true;
  const lineMat = std({ color: 0xd9a514, roughness: 0.6 });
  for (const x of [-5.6, 4.8]) box(0.12, 0.004, 13, lineMat, x, 0.002, -1.5);
  box(10.4, 0.004, 0.12, lineMat, -0.4, 0.002, -7.9 + 0.9);
  // Oil stains.
  const stainMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const s = add(new THREE.CircleGeometry(0.3 + rnd() * 0.5, 20).rotateX(-Math.PI / 2), stainMat, -9 + rnd() * 18, 0.003, -7 + rnd() * 3);
    s.scale.set(1, 1, 0.6 + rnd() * 0.6);
  }

  // Walls and ceiling.
  const blockTex = blockWallTexture();
  blockTex.repeat.set((SIDE_X * 2) / 1.6, CEIL / 1.6);
  const wallMat = std({ map: blockTex, roughness: 0.85 });
  add(new THREE.PlaneGeometry(SIDE_X * 2, CEIL), wallMat, 0, CEIL / 2, BACK_Z);
  const sideTex = blockTex.clone();
  sideTex.repeat.set(22 / 1.6, CEIL / 1.6);
  const sideMat = std({ map: sideTex, roughness: 0.85 });
  add(new THREE.PlaneGeometry(22, CEIL), sideMat, -SIDE_X, CEIL / 2, 3, Math.PI / 2);
  add(new THREE.PlaneGeometry(22, CEIL), sideMat, SIDE_X, CEIL / 2, 3, -Math.PI / 2);
  // Front wall (behind the usual camera): the showroom's low orbit looks this way, and without it the view
  // went out into the black void above the floor's end.
  const frontTex = blockTex.clone();
  frontTex.repeat.set((SIDE_X * 2) / 1.6, CEIL / 1.6);
  add(new THREE.PlaneGeometry(SIDE_X * 2, CEIL), std({ map: frontTex, roughness: 0.85 }), 0, CEIL / 2, FRONT_Z, Math.PI);
  // Ribbed steel roof panels, a little lighter than before so the low showroom camera sees a roof, not a black band.
  const ceilMat = std({ map: roofTexture(), color: 0x6a707a, roughness: 0.6, metalness: 0.3 });
  add(new THREE.PlaneGeometry(SIDE_X * 2, 22).rotateX(Math.PI / 2), ceilMat, 0, CEIL, 3);
  // Dark wainscot with an amber stripe along the walls.
  const wainMat = std({ color: 0x1b1d21, roughness: 0.7 });
  const stripeMat = std({ color: 0xffb21a, roughness: 0.5, emissive: 0x2a1800 });
  box(SIDE_X * 2, 1.1, 0.05, wainMat, 0, 0.55, BACK_Z + 0.03);
  box(SIDE_X * 2, 0.07, 0.06, stripeMat, 0, 1.13, BACK_Z + 0.03);
  box(SIDE_X * 2, 1.1, 0.05, wainMat, 0, 0.55, FRONT_Z - 0.03);
  box(SIDE_X * 2, 0.07, 0.06, stripeMat, 0, 1.13, FRONT_Z - 0.03);
  for (const sx of [-1, 1]) {
    box(0.05, 1.1, 22, wainMat, sx * (SIDE_X - 0.03), 0.55, 3);
    box(0.06, 0.07, 22, stripeMat, sx * (SIDE_X - 0.03), 1.13, 3);
  }

  // Steel roof beams and purlins.
  const steelMat = std({ color: 0x2b3038, roughness: 0.5, metalness: 0.7 });
  for (const z of [-6, -1.5, 3, 7.5]) {
    box(SIDE_X * 2, 0.42, 0.08, steelMat, 0, CEIL - 0.35, z);
    box(SIDE_X * 2, 0.04, 0.24, steelMat, 0, CEIL - 0.56, z);
  }
  for (const x of [-9, -3, 3, 9]) box(0.12, 0.14, 22, steelMat, x, CEIL - 0.1, 3);

  // Hanging high-bay lamps.
  const shadeMat = std({ color: 0x1d2025, roughness: 0.4, metalness: 0.8, side: THREE.DoubleSide });
  const lampMat = glow(0xfff4e0, 2.4);
  const shadeGeo = new THREE.CylinderGeometry(0.16, 0.55, 0.42, 24, 1, true);
  for (const [x, z] of [[-7.5, -4.5], [6.5, -4.5], [-7.5, 2], [6.5, 2]] as const) {
    add(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 4), steelMat, x, CEIL - 0.9, z);
    add(shadeGeo, shadeMat, x, CEIL - 1.8, z);
    add(new THREE.CircleGeometry(0.5, 24).rotateX(Math.PI / 2), lampMat, x, CEIL - 1.99, z);
  }

  // Roll-up door behind the car, half open on a sunset: the low sun comes in under it (garage.ts lights it).
  const doorX = DOOR.x;
  const doorW = DOOR.w;
  const doorH = DOOR.h;
  const gap = DOOR.gap;
  const shTex = shutterTexture();
  shTex.repeat.set(doorW / 1.2, (doorH - gap) / 0.8);
  const shutterMat = std({ map: shTex, roughness: 0.45, metalness: 0.6 });
  const shutter = add(new THREE.PlaneGeometry(doorW, doorH - gap), shutterMat, doorX, gap + (doorH - gap) / 2, BACK_Z + 0.06);
  const doorEdge = box(doorW, 0.06, 0.08, std({ color: 0x1a1b1e, roughness: 0.6 }), doorX, gap, BACK_Z + 0.08);
  const dayMat = new THREE.MeshBasicMaterial({ map: outsideTexture(), toneMapped: false });
  dayMat.color.setScalar(1.7);
  add(new THREE.PlaneGeometry(doorW, gap), dayMat, doorX, gap / 2, BACK_Z + 0.02);
  // Sun blockers: invisible boxes in the wall's place around the opening, so the sun's shadow map sees a wall
  // with a hole (the painted wall is one plane over the whole back).
  const blockMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const blockers: THREE.Mesh[] = [shutter, doorEdge];
  const x0 = doorX - doorW / 2;
  const x1 = doorX + doorW / 2;
  blockers.push(box(x0 + SIDE_X, CEIL, 0.1, blockMat, (x0 - SIDE_X) / 2, CEIL / 2, BACK_Z - 0.06));
  blockers.push(box(SIDE_X - x1, CEIL, 0.1, blockMat, (x1 + SIDE_X) / 2, CEIL / 2, BACK_Z - 0.06));
  blockers.push(box(doorW, CEIL - doorH, 0.1, blockMat, doorX, (CEIL + doorH) / 2, BACK_Z - 0.06));
  // Light spill on the floor in front of the gap.
  const spillTex = (() => {
    const [cc, gg] = canvas(16, 128);
    const gr = gg.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,190,120,0.25)');
    gr.addColorStop(1, 'rgba(255,190,120,0)');
    gg.fillStyle = gr;
    gg.fillRect(0, 0, 16, 128);
    return finish(cc, true, false);
  })();
  const spillMat = new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  add(new THREE.PlaneGeometry(doorW, 2.4).rotateX(-Math.PI / 2), spillMat, doorX, 0.004, BACK_Z + 1.2);
  // Jambs with hazard stripes, header and roll housing.
  const hazTex = hazardTexture();
  hazTex.repeat.set(1, 6);
  const hazMat = std({ map: hazTex, roughness: 0.6 });
  for (const sx of [-1, 1]) box(0.3, doorH + 0.2, 0.3, hazMat, doorX + sx * (doorW / 2 + 0.15), (doorH + 0.2) / 2, BACK_Z + 0.15);
  add(new THREE.CylinderGeometry(0.32, 0.32, doorW + 0.6, 24).rotateZ(Math.PI / 2), steelMat, doorX, doorH + 0.45, BACK_Z + 0.34);
  box(doorW + 0.6, 0.12, 0.5, steelMat, doorX, doorH + 0.1, BACK_Z + 0.25);

  // Neon sign over the door, and a glow on the wall around it.
  const signMat = new THREE.MeshBasicMaterial({ map: signTexture(), toneMapped: false });
  signMat.color.setScalar(1.6);
  add(new THREE.PlaneGeometry(3.6, 0.9), signMat, doorX, 4.75, BACK_Z + 0.08);
  box(3.76, 1.04, 0.08, std({ color: 0x0a0b0d, roughness: 0.4, metalness: 0.5 }), doorX, 4.75, BACK_Z + 0.03);
  const signLight = new THREE.PointLight(0xffb44a, 6, 9, 1.5);
  signLight.position.set(doorX, 4.4, BACK_Z + 1.4);
  group.add(signLight);

  // Left: tool wall, workbench, rolling tool chests, fire extinguisher.
  const pegMat = std({ map: pegboardTexture(), roughness: 0.8 });
  add(new THREE.PlaneGeometry(4.2, 1.6), pegMat, -7.4, 2.3, BACK_Z + 0.06);
  box(4.3, 0.06, 0.08, steelMat, -7.4, 3.13, BACK_Z + 0.06);
  const benchTop = std({ color: 0x6b4a2c, roughness: 0.7 });
  box(3.8, 0.07, 0.8, benchTop, -7.4, 0.95, BACK_Z + 0.46);
  for (const dx of [-1.8, 1.8]) for (const dz of [0.12, 0.8]) box(0.06, 0.92, 0.06, steelMat, -7.4 + dx, 0.46, BACK_Z + dz);
  box(3.7, 0.04, 0.7, steelMat, -7.4, 0.25, BACK_Z + 0.46);
  // Things on the bench: a vice, a toolbox, a lamp.
  box(0.24, 0.16, 0.18, std({ color: 0x2a5aa8, roughness: 0.5, metalness: 0.4 }), -8.9, 1.07, BACK_Z + 0.5);
  box(0.6, 0.22, 0.28, std({ color: 0xc0262c, roughness: 0.4, metalness: 0.3 }), -6.1, 1.1, BACK_Z + 0.45);
  box(0.5, 0.05, 0.3, std({ color: 0x2d2f35, roughness: 0.5 }), -7.3, 1.01, BACK_Z + 0.5);
  const bigChest = std({ map: chestTexture([1, 1, 1, 1.4, 1.4, 2]), roughness: 0.35, metalness: 0.4 });
  const smallChest = std({ map: chestTexture([1, 1, 1, 1]), roughness: 0.35, metalness: 0.4 });
  const chestSide = std({ color: 0xa3161c, roughness: 0.35, metalness: 0.4 });
  const chest = (x: number, h: number, w: number, y0: number, front: THREE.Material): void => {
    const geo = new THREE.BoxGeometry(w, h, 0.6);
    add(geo, [chestSide, chestSide, chestSide, chestSide, front, chestSide], x, y0 + h / 2, BACK_Z + 0.5);
  };
  chest(-4.3, 0.95, 1.1, 0.1, bigChest);
  chest(-4.3, 0.5, 1.0, 1.05, smallChest);
  for (const dx of [-0.45, 0.45]) {
    const w = add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12).rotateZ(Math.PI / 2), std({ color: 0x111111, roughness: 0.8 }), -4.3 + dx, 0.05, BACK_Z + 0.68);
    w.castShadow = false;
  }
  const extMat = std({ color: 0xc8161d, roughness: 0.3, metalness: 0.3 });
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 16), extMat, -3.55, 1.0, BACK_Z + 0.14);
  box(0.3, 0.3, 0.02, std({ color: 0xc8161d, roughness: 0.6 }), -3.55, 1.6, BACK_Z + 0.02);

  // Right: shelving rack with tyres and boxes, tyre stacks, oil drums, posters.
  const rackX = 5.6;
  const rackW = 3.4;
  const rackMat = std({ color: 0x2263b8, roughness: 0.45, metalness: 0.5 });
  const beamMat = std({ color: 0xe0761c, roughness: 0.45, metalness: 0.5 });
  for (const dx of [-rackW / 2, rackW / 2]) for (const dz of [0.15, 0.85]) box(0.07, 2.8, 0.07, rackMat, rackX + dx, 1.4, BACK_Z + dz);
  const tyreTex = spareTyreTexture();
  tyreTex.repeat.set(4, 1);
  const tyreMat = std({ map: tyreTex, roughness: 0.85 });
  const tyreGeo = new THREE.TorusGeometry(0.27, 0.11, 12, 32);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.18, 20).rotateX(Math.PI / 2);
  const rimMat = std({ color: 0x9aa0aa, roughness: 0.25, metalness: 0.9 });
  for (const [k, y] of [0.15, 1.05, 1.95].entries()) {
    box(rackW, 0.05, 0.75, std({ color: 0x5b5f66, roughness: 0.7, metalness: 0.4 }), rackX, y, BACK_Z + 0.5);
    box(rackW, 0.1, 0.05, beamMat, rackX, y + 0.02, BACK_Z + 0.88);
    if (k < 2) {
      // Tyres standing on edge, side by side.
      for (let i = 0; i < 4; i++) {
        const x = rackX - 1.25 + i * 0.42;
        const t = add(tyreGeo, tyreMat, x, y + 0.4, BACK_Z + 0.5, Math.PI / 2 + (rnd() - 0.5) * 0.15);
        t.rotation.order = 'YXZ';
        if (k === 0) add(rimGeo, rimMat, x, y + 0.4, BACK_Z + 0.5, Math.PI / 2);
      }
      box(0.7, 0.45, 0.5, std({ color: 0x8a6a42, roughness: 0.9 }), rackX + 1.25, y + 0.25, BACK_Z + 0.5);
    } else {
      // Boxes and oil cans on top.
      const boxMat = std({ color: 0x8a6a42, roughness: 0.9 });
      box(0.8, 0.5, 0.55, boxMat, rackX - 1.1, y + 0.27, BACK_Z + 0.5);
      box(0.6, 0.38, 0.5, boxMat, rackX - 0.3, y + 0.21, BACK_Z + 0.5);
      const canMat = std({ color: 0x1f8a4c, roughness: 0.4, metalness: 0.5 });
      for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 14), canMat, rackX + 0.5 + i * 0.26, y + 0.17, BACK_Z + 0.5);
    }
  }
  // Tyre stacks on the floor.
  const stack = (x: number, z: number, n: number): void => {
    for (let i = 0; i < n; i++) {
      const t = add(tyreGeo, tyreMat, x + (rnd() - 0.5) * 0.06, 0.11 + i * 0.22, z + (rnd() - 0.5) * 0.06);
      t.rotation.x = Math.PI / 2;
      t.castShadow = true;
    }
  };
  stack(3.3, BACK_Z + 0.9, 5);
  stack(8.2, BACK_Z + 0.8, 4);
  stack(8.9, BACK_Z + 1.5, 3);
  // Oil drums.
  const drumMats = [std({ color: 0x1f4fa0, roughness: 0.45, metalness: 0.5 }), std({ color: 0x2b2d32, roughness: 0.45, metalness: 0.5 })];
  const drumGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.88, 20);
  for (const [i, [x, z]] of ([[10.2, -7.3], [10.85, -7.1], [10.5, -6.5]] as const).entries()) {
    add(drumGeo, drumMats[i % 2]!, x, 0.44, z);
    for (const y of [0.3, 0.6]) add(new THREE.TorusGeometry(0.295, 0.012, 4, 24).rotateX(Math.PI / 2), steelMat, x, y, z);
  }
  // Posters.
  for (const [k, x] of [[0, 4.4], [1, 6.6]] as const) {
    const pm = std({ map: posterTexture(k), roughness: 0.6 });
    add(new THREE.PlaneGeometry(1.0, 1.5), pm, x, 3.65, BACK_Z + 0.03);
  }

  // Left wall: a two-post lift with its arms folded.
  const liftMat = std({ color: 0xd8541a, roughness: 0.45, metalness: 0.4 });
  const liftZ = -2.2;
  for (const dz of [-1.6, 1.6]) {
    box(0.34, 3.8, 0.42, liftMat, -11.2, 1.9, liftZ + dz);
    box(0.6, 0.04, 0.6, steelMat, -11.2, 0.02, liftZ + dz);
    box(1.4, 0.1, 0.14, steelMat, -10.5, 0.55, liftZ + dz * 0.88, dz > 0 ? -0.3 : 0.3);
  }
  box(0.2, 0.2, 3.6, liftMat, -11.2, 3.9, liftZ);
  // A wall cabinet and a compressor hose reel on the left wall.
  box(0.5, 1.9, 1.6, std({ color: 0x3a3f47, roughness: 0.5, metalness: 0.5 }), -12.7, 0.95, -6.2);
  add(new THREE.TorusGeometry(0.28, 0.07, 10, 28), std({ color: 0xd6a018, roughness: 0.5 }), -12.85, 2.4, -4.2, Math.PI / 2);

  // Things only seen at the edges: a parked creeper and cones.
  const coneMat = std({ color: 0xe8561c, roughness: 0.6 });
  for (const [x, z] of [[-8.4, 1.2], [-8.9, 1.7]] as const) {
    add(new THREE.ConeGeometry(0.16, 0.5, 16), coneMat, x, 0.27, z);
    box(0.36, 0.03, 0.36, std({ color: 0x1b1b1d, roughness: 0.8 }), x, 0.015, z);
  }

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && o !== floor) o.receiveShadow = false;
  });
  for (const b of blockers) b.castShadow = true;
  // Things on the floor in the sunbeam's path throw long shadows too.
  floor.receiveShadow = true;

  const signBase = signMat.color.r;
  return {
    group,
    update(time: number): void {
      // A slow neon breath with a rare short dip.
      const dip = Math.sin(time * 0.7) > 0.995 ? 0.6 : 1;
      signMat.color.setScalar(signBase * (0.94 + Math.sin(time * 2.1) * 0.06) * dip);
    },
    dispose(): void {
      const seen = new Set<{ dispose(): void }>();
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        seen.add(m.geometry);
        for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
          seen.add(mat);
          const map = (mat as THREE.MeshStandardMaterial).map;
          if (map) seen.add(map);
        }
      });
      for (const d of seen) d.dispose();
    },
  };
}
