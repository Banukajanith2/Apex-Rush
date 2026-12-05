import * as THREE from 'three';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

const hex = (n: number): string => '#' + n.toString(16).padStart(6, '0');

function finish(c: HTMLCanvasElement, srgb = true, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Small deterministic PRNG so textures look the same every run. */
function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise (period w x h cells). */
function valueNoise(w: number, h: number, cell: number, rnd: () => number): (x: number, y: number) => number {
  const cw = Math.max(1, Math.round(w / cell));
  const ch = Math.max(1, Math.round(h / cell));
  const grid = new Float32Array(cw * ch);
  for (let i = 0; i < grid.length; i++) grid[i] = rnd();
  return (x: number, y: number) => {
    const gx = (x / w) * cw;
    const gy = (y / h) * ch;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const g = (i: number, j: number): number => grid[(((j % ch) + ch) % ch) * cw + (((i % cw) + cw) % cw)]!;
    const a = g(x0, y0) + (g(x0 + 1, y0) - g(x0, y0)) * ux;
    const b = g(x0, y0 + 1) + (g(x0 + 1, y0 + 1) - g(x0, y0 + 1)) * ux;
    return a + (b - a) * uy;
  };
}

/** Adds multi-scale grain to the canvas, multiplying brightness by 1 ± amount. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number, scales: number[] = [96, 24, 6]): void {
  const rnd = prng(seed);
  const layers = scales.map((s) => valueNoise(w, h, s, rnd));
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let n = 0;
      let a = 0.5;
      for (const l of layers) {
        n += (l(x, y) - 0.5) * a;
        a *= 0.7;
      }
      n += (rnd() - 0.5) * 0.35; // per-pixel aggregate speckle
      const k = 1 + n * amount * 2;
      const i = (y * w + x) * 4;
      d[i] = Math.min(255, d[i]! * k);
      d[i + 1] = Math.min(255, d[i + 1]! * k);
      d[i + 2] = Math.min(255, d[i + 2]! * k);
    }
  }
  g.putImageData(img, 0, 0);
}

export interface RoadTextures {
  map: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
}

/**
 * Asphalt: aggregate grain, tyre-polished lane centres, cracks, sealed patches, a solid edge line
 * on each side and dashed lane lines. u runs across the road, v along it (one tile = 24 m).
 */
export function roadTextures(base: number, paint: number, edge: number, wet: boolean): RoadTextures {
  const W = 512;
  const H = 1024;
  const [c, g] = canvas(W, H);
  const [rc, rg] = canvas(W, H);
  const rnd = prng(1234);
  g.fillStyle = hex(base);
  g.fillRect(0, 0, W, H);
  rg.fillStyle = '#fff';
  rg.fillRect(0, 0, W, H);
  // Large-scale tone variation along the road.
  const big = valueNoise(W, H, 256, rnd);
  for (let y = 0; y < H; y += 8) {
    for (let x = 0; x < W; x += 8) {
      const v = big(x, y) - 0.5;
      g.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.06})` : `rgba(0,0,0,${-v * 0.12})`;
      g.fillRect(x, y, 8, 8);
    }
  }
  // Tyre-polished bands in each of the three lanes (darker, smoother).
  for (const lane of [1 / 6, 0.5, 5 / 6]) {
    for (const off of [-0.055, 0.055]) {
      const x = (lane + off) * W;
      const grad = g.createLinearGradient(x - 26, 0, x + 26, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.5, 'rgba(0,0,0,0.16)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(x - 26, 0, 52, H);
      const rgr = rg.createLinearGradient(x - 26, 0, x + 26, 0);
      rgr.addColorStop(0, 'rgba(0,0,0,0)');
      rgr.addColorStop(0.5, 'rgba(0,0,0,0.18)');
      rgr.addColorStop(1, 'rgba(0,0,0,0)');
      rg.fillStyle = rgr;
      rg.fillRect(x - 26, 0, 52, H);
    }
  }
  // Sealed patches.
  for (let i = 0; i < 5; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    g.fillStyle = `rgba(0,0,0,${0.08 + rnd() * 0.1})`;
    g.fillRect(x, y, 40 + rnd() * 120, 30 + rnd() * 160);
  }
  // Cracks and sealant lines.
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    let x = rnd() * W;
    let y = rnd() * H;
    g.strokeStyle = `rgba(10,10,10,${0.25 + rnd() * 0.35})`;
    g.lineWidth = 0.8 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    const n = 4 + Math.floor(rnd() * 8);
    for (let k = 0; k < n; k++) {
      x += (rnd() - 0.5) * 34;
      y += (rnd() - 0.3) * 30;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  // Oil drops down the lane centres.
  for (let i = 0; i < 60; i++) {
    const lane = [1 / 6, 0.5, 5 / 6][Math.floor(rnd() * 3)]!;
    g.fillStyle = `rgba(0,0,0,${0.08 + rnd() * 0.12})`;
    g.beginPath();
    g.ellipse(lane * W + (rnd() - 0.5) * 30, rnd() * H, 3 + rnd() * 9, 6 + rnd() * 16, 0, 0, Math.PI * 2);
    g.fill();
  }
  grain(g, W, H, 0.22, 77);
  // Paint (worn): solid edge lines, dashed lane lines.
  const worn = (x: number, y: number, w: number, h: number, col: string): void => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
    rg.fillStyle = 'rgba(0,0,0,0.25)';
    rg.fillRect(x, y, w, h);
    // Wear: knock out speckles.
    for (let i = 0; i < (w * h) / 30; i++) {
      g.fillStyle = `rgba(40,40,40,${0.2 + rnd() * 0.5})`;
      g.fillRect(x + rnd() * w, y + rnd() * h, 1 + rnd() * 2, 1 + rnd() * 3);
    }
  };
  const edgeCol = hex(edge);
  worn(W * 0.018, 0, 10, H, edgeCol);
  worn(W * 0.982 - 10, 0, 10, H, hex(paint));
  for (const lx of [1 / 3, 2 / 3]) {
    for (const y0 of [0, H / 2]) worn(lx * W - 5, y0 + 40, 10, 256, hex(paint));
  }
  // Wet patches (puddles) are smoother.
  if (wet) {
    for (let i = 0; i < 18; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 30 + rnd() * 90;
      const grad = rg.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(0,0,0,0.55)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      rg.fillStyle = grad;
      rg.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  grain(rg, W, H, 0.12, 99, [64, 8]);
  return { map: finish(c), rough: finish(rc, false) };
}

/** Rumble strip / shoulder: weathered red and white blocks. v along the track. */
export function rumbleTexture(a: number, b: number): THREE.CanvasTexture {
  const [c, g] = canvas(64, 256);
  g.fillStyle = hex(a);
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = hex(b);
  g.fillRect(0, 0, 64, 64);
  g.fillRect(0, 128, 64, 64);
  // Grime toward the road side and tyre rubber.
  const grad = g.createLinearGradient(0, 0, 64, 0);
  grad.addColorStop(0, 'rgba(20,18,16,0.35)');
  grad.addColorStop(0.5, 'rgba(20,18,16,0.05)');
  grad.addColorStop(1, 'rgba(20,18,16,0.25)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 256);
  grain(g, 64, 256, 0.25, 5, [32, 8]);
  return finish(c);
}

/** Cast concrete: mottled tone, formwork seams and water streaks. x across the face, y along it. */
export function concreteTexture(base: number, seed = 3): THREE.CanvasTexture {
  const W = 128;
  const H = 512;
  const [c, g] = canvas(W, H);
  const rnd = prng(seed);
  g.fillStyle = hex(base);
  g.fillRect(0, 0, W, H);
  // Water streaks.
  for (let i = 0; i < 40; i++) {
    const y = rnd() * H;
    const grad = g.createLinearGradient(0, 0, W, 0);
    const a = 0.05 + rnd() * 0.12;
    grad.addColorStop(0, `rgba(30,28,25,${a})`);
    grad.addColorStop(0.6 + rnd() * 0.3, 'rgba(30,28,25,0)');
    g.fillStyle = grad;
    g.fillRect(0, y, W, 2 + rnd() * 8);
  }
  // Panel joints every quarter tile (2 m).
  for (let k = 0; k < 4; k++) {
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(0, k * (H / 4), W, 2);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(0, k * (H / 4) + 2, W, 1);
  }
  // Dirt along both long edges.
  for (const x0 of [0, W - 22]) {
    const grad = g.createLinearGradient(x0, 0, x0 + 22, 0);
    const left = x0 === 0;
    grad.addColorStop(left ? 0 : 1, 'rgba(25,22,18,0.4)');
    grad.addColorStop(left ? 1 : 0, 'rgba(25,22,18,0)');
    g.fillStyle = grad;
    g.fillRect(x0, 0, 22, H);
  }
  grain(g, W, H, 0.16, seed + 11, [64, 16, 4]);
  return finish(c);
}

/** Boost strip: dark panel with LED arrows (emissive areas white, tinted by the material). */
export function chevronTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 2; i++) {
    const y = 24 + i * 64;
    g.beginPath();
    g.moveTo(16, y + 30);
    g.lineTo(64, y);
    g.lineTo(112, y + 30);
    g.lineTo(112, y + 40);
    g.lineTo(64, y + 12);
    g.lineTo(16, y + 40);
    g.closePath();
    g.fill();
  }
  return finish(c, false);
}

/** Painted start/finish checker, slightly worn. */
export function checkerTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(256, 64);
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 4; y++) {
      g.fillStyle = (x + y) % 2 ? '#1c1c1e' : '#dedbd3';
      g.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  grain(g, 256, 64, 0.18, 8, [16, 4]);
  return finish(c);
}

export interface FacadeTextures {
  map: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
}

/** Office tower facade: glass bands, mullions, a share of lit windows (warm and cool). */
export function facadeTextures(seed: number, litShare: number): FacadeTextures {
  const W = 256;
  const H = 512;
  const [c, g] = canvas(W, H);
  const [ec, eg] = canvas(W, H);
  const rnd = prng(seed);
  g.fillStyle = '#2a3038';
  g.fillRect(0, 0, W, H);
  eg.fillStyle = '#000';
  eg.fillRect(0, 0, W, H);
  const cols = 8;
  const rows = 16;
  const cw = W / cols;
  const rh = H / rows;
  let runLit = false;
  for (let r = 0; r < rows; r++) {
    const floorLit = rnd() < 0.5 ? litShare * 1.6 : litShare * 0.3;
    const floorWarm = rnd() < 0.75;
    for (let k = 0; k < cols; k++) {
      const x = k * cw + 2;
      const y = r * rh + 3;
      const sky = 0.35 + (1 - r / rows) * 0.25 + (rnd() - 0.5) * 0.1;
      g.fillStyle = `rgb(${Math.round(60 * sky + 40)},${Math.round(75 * sky + 48)},${Math.round(95 * sky + 58)})`;
      g.fillRect(x, y, cw - 4, rh - 6);
      // Offices light up in runs along a floor.
      if (k === 0 || rnd() < 0.3) runLit = rnd() < floorLit;
      if (runLit) {
        const b = 0.45 + rnd() * 0.35;
        eg.fillStyle = floorWarm ? `rgba(255,${Math.round(205 * b)},${Math.round(140 * b)},1)` : `rgba(${Math.round(215 * b)},${Math.round(230 * b)},${Math.round(255 * b)},1)`;
        eg.fillRect(x, y, cw - 4, rh - 6);
      }
    }
    // Floor slab.
    g.fillStyle = '#1b1f25';
    g.fillRect(0, r * rh, W, 3);
  }
  grain(g, W, H, 0.1, seed + 3, [32]);
  return { map: finish(c), emissive: finish(ec) };
}

/** Soft cumulus puff with a flat base, lit from above (white, alpha in the canvas). */
export function cloudSpriteTexture(): THREE.CanvasTexture {
  const S = 256;
  const [c, g] = canvas(S, S);
  const rnd = prng(42);
  g.clearRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) {
    const t = rnd();
    const x = S * (0.15 + 0.7 * rnd());
    const top = 1 - Math.abs(x / S - 0.5) * 1.6;
    const y = S * (0.72 - rnd() * 0.42 * top);
    const r = S * (0.06 + 0.12 * rnd() * top);
    const shade = Math.round(205 + 50 * (1 - y / S));
    const grad = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
    grad.addColorStop(0, `rgba(${shade},${shade},${shade + 4},${0.5 + t * 0.3})`);
    grad.addColorStop(1, `rgba(${shade},${shade},${shade + 4},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // Flatten the base.
  g.globalCompositeOperation = 'destination-out';
  const base = g.createLinearGradient(0, S * 0.6, 0, S * 0.9);
  base.addColorStop(0, 'rgba(0,0,0,0)');
  base.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = base;
  g.fillRect(0, S * 0.6, S, S * 0.4);
  g.globalCompositeOperation = 'source-over';
  const t = finish(c, true, false);
  return t;
}

/** Traffic cone wrap: orange with two retro-reflective bands (v = height). */
export function coneTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(32, 128);
  g.fillStyle = '#e8561c';
  g.fillRect(0, 0, 32, 128);
  g.fillStyle = '#e9ebee';
  g.fillRect(0, 30, 32, 16);
  g.fillRect(0, 62, 32, 12);
  grain(g, 32, 128, 0.18, 4, [8]);
  return finish(c);
}

/** Overhead sign board: dark panel, thin border, white lettering. */
export function signTexture(lines: string[], accent: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 256;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#16302a';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d9dcd6';
  g.lineWidth = 8;
  g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = hex(accent);
  g.fillRect(40, 40, 12, H - 80);
  g.fillStyle = '#eef0ea';
  g.textBaseline = 'middle';
  g.font = '700 92px "Barlow Condensed", Arial Narrow, sans-serif';
  g.fillText(lines[0] ?? '', 80, H * (lines.length > 1 ? 0.38 : 0.52));
  if (lines[1]) {
    g.font = '600 52px "Barlow Condensed", Arial Narrow, sans-serif';
    g.fillStyle = '#c9cec6';
    g.fillText(lines[1], 80, H * 0.72);
  }
  // Arrow on the right.
  g.fillStyle = '#eef0ea';
  g.beginPath();
  g.moveTo(W - 150, H * 0.7);
  g.lineTo(W - 110, H * 0.25);
  g.lineTo(W - 70, H * 0.7);
  g.lineTo(W - 98, H * 0.7);
  g.lineTo(W - 98, H * 0.85);
  g.lineTo(W - 122, H * 0.85);
  g.lineTo(W - 122, H * 0.7);
  g.closePath();
  g.fill();
  grain(g, W, H, 0.08, 21, [64, 8]);
  return finish(c, true, false);
}

export function softDotTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return finish(c, false, false);
}
