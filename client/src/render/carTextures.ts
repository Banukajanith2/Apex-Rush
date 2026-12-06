import * as THREE from 'three';

/**
 * Canvas textures for car details: licence plates (car name in Orbitron) and the honeycomb grille mesh.
 * Canvas text needs the web fonts loaded first: `carFontsReady` resolves once they are (or failed), and
 * anything drawn earlier is redrawn then.
 */
export const carFontsReady: Promise<void> =
  typeof document === 'undefined' || !document.fonts
    ? Promise.resolve()
    : Promise.all([
        document.fonts.load('900 64px Orbitron'),
        document.fonts.load('italic 900 64px "Exo 2"'),
        document.fonts.load('italic 800 64px "Exo 2"'),
        document.fonts.load('700 20px "Barlow Condensed"'),
      ]).then(
        () => undefined,
        () => undefined,
      );

const PW = 512;
const PH = 112;

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** One plate at (0, y0): reflective ground, side band with the game's mark, embossed name, bolts. */
function drawPlate(g: CanvasRenderingContext2D, y0: number, name: string, rear: boolean): void {
  g.save();
  g.translate(0, y0);
  // Plate ground with a faint reflective sheen.
  const ground = g.createLinearGradient(0, 0, 0, PH);
  if (rear) {
    ground.addColorStop(0, '#ffd23a');
    ground.addColorStop(0.5, '#f6c21c');
    ground.addColorStop(1, '#e2ac10');
  } else {
    ground.addColorStop(0, '#ffffff');
    ground.addColorStop(0.5, '#f1f2f4');
    ground.addColorStop(1, '#dcdfe4');
  }
  g.fillStyle = '#16171b';
  g.fillRect(0, 0, PW, PH);
  roundRect(g, 4, 4, PW - 8, PH - 8, 12);
  g.fillStyle = ground;
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = '#121316';
  roundRect(g, 10, 10, PW - 20, PH - 20, 8);
  g.stroke();

  // Side band: dark blue with the AR mark and a ring of small stars.
  const bandW = 58;
  g.save();
  roundRect(g, 12, 12, bandW, PH - 24, 6);
  g.clip();
  g.fillStyle = '#1b3f9e';
  g.fillRect(12, 12, bandW, PH - 24);
  g.restore();
  g.fillStyle = '#ffd23a';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    g.beginPath();
    g.arc(12 + bandW / 2 + Math.cos(a) * 15, 40 + Math.sin(a) * 15, 2.2, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#ffffff';
  g.font = '700 26px "Barlow Condensed", "Arial Narrow", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('AR', 12 + bandW / 2, 82);

  // Name: Orbitron, fitted to the free width, embossed (dark drop and light top edge).
  const x0 = 12 + bandW + 10;
  const x1 = PW - 22;
  const text = name.toUpperCase();
  let size = 66;
  g.font = `900 ${size}px Orbitron, "Arial Black", sans-serif`;
  const spacing = 0.06;
  const widthOf = (): number => g.measureText(text).width + text.length * size * spacing;
  while (widthOf() > x1 - x0 && size > 30) {
    size -= 2;
    g.font = `900 ${size}px Orbitron, "Arial Black", sans-serif`;
  }
  const cx = (x0 + x1) / 2;
  const cy = PH / 2 + 3;
  const drawText = (dx: number, dy: number, color: string): void => {
    g.fillStyle = color;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    let x = cx - widthOf() / 2 + dx;
    for (const ch of text) {
      g.fillText(ch, x, cy + dy);
      x += g.measureText(ch).width + size * spacing;
    }
  };
  drawText(0, 3, 'rgba(0, 0, 0, 0.35)');
  drawText(0, -1, 'rgba(255, 255, 255, 0.55)');
  drawText(0, 0, '#121317');

  // Small print and bolts.
  g.fillStyle = 'rgba(18, 19, 23, 0.7)';
  g.font = '700 11px "Barlow Condensed", "Arial Narrow", sans-serif';
  g.textAlign = 'center';
  g.fillText('APEX RUSH · STREET LEGAL', cx, PH - 16);
  for (const bx of [x0 + 6, x1 - 6]) {
    const grad = g.createRadialGradient(bx - 1.5, 20, 0.5, bx, 21, 6);
    grad.addColorStop(0, '#f4f5f7');
    grad.addColorStop(1, '#6d7079');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(bx, 21, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(bx - 3, 21);
    g.lineTo(bx + 3, 21);
    g.stroke();
  }
  g.restore();
}

const plates = new Map<string, THREE.CanvasTexture>();

/** Front plate in the top half (white), rear plate in the bottom half (yellow). Shared per car name. */
export function plateTexture(name: string): THREE.CanvasTexture {
  let tex = plates.get(name);
  if (tex) return tex;
  const canvas = document.createElement('canvas');
  canvas.width = PW;
  canvas.height = PH * 2;
  const g = canvas.getContext('2d')!;
  const draw = (): void => {
    g.clearRect(0, 0, PW, PH * 2);
    drawPlate(g, 0, name, false);
    drawPlate(g, PH, name, true);
  };
  draw();
  tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const t = tex;
  void carFontsReady.then(() => {
    draw();
    t.needsUpdate = true;
  });
  plates.set(name, tex);
  return tex;
}

let grille: THREE.CanvasTexture | null = null;

/** Hexagonal mesh, tiled with RepeatWrapping (one tile is about 7 cm; parts scale their UVs). */
export function grilleTexture(): THREE.CanvasTexture {
  if (grille) return grille;
  // One period of a staggered hex grid: two cells across, two rows down.
  const r = 32;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(Math.sqrt(3) * r * 2);
  canvas.height = r * 3;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#030304';
  g.fillRect(0, 0, canvas.width, canvas.height);
  const hexPath = (cx: number, cy: number, rr: number): void => {
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + (i * Math.PI) / 3;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
  };
  const w = Math.sqrt(3) * r;
  for (let row = -1; row <= 3; row++) {
    for (let col = -1; col <= 3; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0);
      const cy = row * r * 1.5;
      hexPath(cx, cy, r * 0.98);
      g.fillStyle = '#2b2d33';
      g.fill();
      hexPath(cx, cy, r * 0.74);
      const grad = g.createLinearGradient(cx, cy - r, cx, cy + r);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(1, '#0c0d10');
      g.fillStyle = grad;
      g.fill();
    }
  }
  grille = new THREE.CanvasTexture(canvas);
  grille.wrapS = grille.wrapT = THREE.RepeatWrapping;
  grille.colorSpace = THREE.SRGBColorSpace;
  grille.anisotropy = 4;
  return grille;
}

let tyre: THREE.CanvasTexture | null = null;

/**
 * Tyre texture on the lathe UVs: u around the wheel, v along the profile (7 segments; v 6/7..1 is the outer
 * sidewall from its outer edge to the rim). Sidewall lettering in two places, tread blocks on the crown.
 */
export function tyreTexture(): THREE.CanvasTexture {
  if (tyre) return tyre;
  const W = 2048;
  const H = 448;
  const seg = H / 7;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d')!;
  const draw = (): void => {
    g.fillStyle = '#17181b';
    g.fillRect(0, 0, W, H);
    // Tread: v 3/7..4/7 -> canvas rows 3..4 segments from the top.
    const t0 = 3 * seg;
    g.fillStyle = '#101113';
    for (let x = 0; x < W; x += 22) {
      g.fillRect(x, t0 + 4, 3, seg * 0.42);
      g.fillRect(x + 11, t0 + seg * 0.55, 3, seg * 0.41);
    }
    g.fillRect(0, t0 + seg * 0.47, W, 3);
    // Sidewalls (outer: top segment; inner: bottom segment). One lettered strip, placed upright or turned 180°
    // so the letters' tops point away from the rim on the outer face.
    const strip = document.createElement('canvas');
    strip.width = W;
    strip.height = seg;
    const sg = strip.getContext('2d')!;
    sg.fillStyle = 'rgba(255, 255, 255, 0.07)';
    sg.fillRect(0, seg * 0.86, W, 2);
    sg.textBaseline = 'middle';
    for (let k = 0; k < 2; k++) {
      const x0 = k * (W / 2);
      sg.fillStyle = '#c9ccd3';
      sg.font = `italic 900 ${seg * 0.62}px "Exo 2", Arial, sans-serif`;
      sg.fillText('APEX RUSH', x0 + 60, seg / 2);
      sg.fillStyle = '#8d9099';
      sg.font = `700 ${seg * 0.36}px "Barlow Condensed", Arial, sans-serif`;
      sg.fillText('RACE R2 · 255/35 ZR19 · SOFT COMPOUND', x0 + 430, seg / 2 + 1);
    }
    const wall = (y0: number, turn: boolean): void => {
      g.save();
      if (turn) {
        g.translate(W, y0 + seg);
        g.rotate(Math.PI);
      } else g.translate(0, y0);
      g.drawImage(strip, 0, 0);
      g.restore();
    };
    wall(0, true);
    wall(6 * seg, false);
  };
  draw();
  tyre = new THREE.CanvasTexture(canvas);
  tyre.colorSpace = THREE.SRGBColorSpace;
  tyre.anisotropy = 8;
  const t = tyre;
  void carFontsReady.then(() => {
    draw();
    t.needsUpdate = true;
  });
  return tyre;
}
