import * as THREE from 'three';

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

export const hex = (n: number): string => '#' + n.toString(16).padStart(6, '0');

export function finish(c: HTMLCanvasElement, srgb = true, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Small deterministic PRNG so textures look the same every run. */
export function prng(seed: number): () => number {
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
export function grain(g: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number, scales: number[] = [96, 24, 6]): void {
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
/**
 * White chevrons. `opaque` paints a near-black ground for use as an emissive map: emissive maps ignore alpha,
 * so the default faint transparent ground (right for an alpha-blended `map`) would glow at full strength there.
 */
/** `colors`: the two chevrons in their own colours (Christmas: red and green), for a white material colour. */
export function chevronTexture(opaque = false, colors?: [string, string]): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.fillStyle = opaque ? '#000000' : colors ? 'rgba(255,40,40,0.06)' : 'rgba(255,255,255,0.06)';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 2; i++) {
    if (colors) g.fillStyle = colors[i]!;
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

/**
 * Lamp halo sprite: a gaussian falloff that reaches zero with zero slope, so the outer edge has no visible rim
 * (softDotTexture's linear fade ends on a slope, which bloom turns into a hard edge).
 */
export function haloTexture(): THREE.CanvasTexture {
  const S = 128;
  const [c, g] = canvas(S, S);
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2);
      const edge = Math.max(0, 1 - r * r);
      const a = Math.exp(-r * r * 9) * edge * edge;
      const i = (y * S + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return finish(c, false, false);
}

/**
 * Concrete roadblock (jersey barrier), u = along the block, v = height (0 at the road, 1 at the top, 1 m):
 * weathered off-white concrete, worn red/white diagonal stripes on the upper slab, two lifting holes,
 * rust streaks and road grime low down.
 */
export function roadblockTexture(seed = 11): THREE.CanvasTexture {
  const W = 512;
  const H = 192;
  const [c, g] = canvas(W, H);
  const rnd = prng(seed);
  const y = (v: number): number => (1 - v) * H; // canvas y for a height fraction
  g.fillStyle = '#cfccc4';
  g.fillRect(0, 0, W, H);
  // Upper slab stripes (from 42% height to the top), diagonal like the reference.
  g.save();
  g.beginPath();
  g.rect(0, y(0.97), W, y(0.44) - y(0.97));
  g.clip();
  g.fillStyle = '#e9e6de';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#b8302e';
  const band = 46;
  for (let x = -H; x < W + H; x += band * 2) {
    g.beginPath();
    g.moveTo(x, y(0.44));
    g.lineTo(x + band, y(0.44));
    g.lineTo(x + band + 70, y(0.97));
    g.lineTo(x + 70, y(0.97));
    g.closePath();
    g.fill();
  }
  g.restore();
  // Ledge line where the slab meets the sloped base.
  g.fillStyle = 'rgba(60,55,50,0.35)';
  g.fillRect(0, y(0.445), W, 3);
  // Wear: chipped paint and blotches everywhere.
  for (let i = 0; i < 1400; i++) {
    const px = rnd() * W;
    const py = rnd() * H;
    const r = 0.6 + rnd() * (rnd() < 0.08 ? 7 : 2.2);
    g.fillStyle = rnd() < 0.55 ? `rgba(70,64,58,${0.08 + rnd() * 0.22})` : `rgba(235,232,224,${0.1 + rnd() * 0.3})`;
    g.beginPath();
    g.arc(px, py, r, 0, Math.PI * 2);
    g.fill();
  }
  // Rust streaks running down from the holes and the ledge.
  for (let i = 0; i < 14; i++) {
    const px = rnd() * W;
    const top = y(0.3 + rnd() * 0.65);
    const len = 15 + rnd() * 55;
    const grad = g.createLinearGradient(0, top, 0, top + len);
    grad.addColorStop(0, 'rgba(150,85,30,0.55)');
    grad.addColorStop(1, 'rgba(150,85,30,0)');
    g.fillStyle = grad;
    g.fillRect(px, top, 1.5 + rnd() * 2.5, len);
  }
  // Lifting holes near both ends of the slab.
  for (const hx of [0.12, 0.88]) {
    g.fillStyle = '#2a2724';
    g.beginPath();
    g.roundRect(hx * W - 10, y(0.9), 20, 16, 4);
    g.fill();
  }
  // Grime at the foot.
  const foot = g.createLinearGradient(0, y(0.3), 0, H);
  foot.addColorStop(0, 'rgba(40,36,32,0)');
  foot.addColorStop(1, 'rgba(40,36,32,0.55)');
  g.fillStyle = foot;
  g.fillRect(0, y(0.3), W, H - y(0.3));
  return finish(c, true, false);
}

/** Car silhouette (side view) centred at (cx, cy), `w` wide; `gap` engraves the wheel arches. */
function carIcon(g: CanvasRenderingContext2D, cx: number, cy: number, w: number, gap: string): void {
  const k = w / 100;
  const X = (x: number): number => cx + (x - 50) * k;
  const Y = (y: number): number => cy + (y - 30) * k;
  g.beginPath();
  g.moveTo(X(4), Y(40));
  g.lineTo(X(4), Y(30));
  g.quadraticCurveTo(X(6), Y(24), X(16), Y(22));
  g.lineTo(X(30), Y(20));
  g.quadraticCurveTo(X(38), Y(9), X(50), Y(8));
  g.lineTo(X(64), Y(8));
  g.quadraticCurveTo(X(74), Y(9), X(82), Y(19));
  g.quadraticCurveTo(X(95), Y(21), X(97), Y(28));
  g.lineTo(X(97), Y(40));
  g.closePath();
  g.fill();
  // Wheels, set off from the body by an engraved ring.
  for (const wx of [24, 76]) {
    g.beginPath();
    g.arc(X(wx), Y(40), 9 * k, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.strokeStyle = gap;
    g.lineWidth = 2.6 * k;
    g.beginPath();
    g.arc(X(wx), Y(40), 10.6 * k, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
    g.restore();
  }
}

/** Two laurel branches curving up both sides of a coin. */
function laurel(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, leaf: number): void {
  for (const side of [-1, 1]) {
    g.beginPath();
    g.arc(cx, cy, r, Math.PI / 2 + side * 0.35, Math.PI / 2 + side * 2.6, side < 0);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const a = Math.PI / 2 + side * (0.45 + i * 0.25);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      for (const out of [-1, 1]) {
        g.save();
        g.translate(px + Math.cos(a) * out * leaf * 0.6, py + Math.sin(a) * out * leaf * 0.6);
        g.rotate(a + Math.PI / 2 + side * 0.6 + out * 0.5 * side);
        g.beginPath();
        g.ellipse(0, 0, leaf * 0.38, leaf, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
  }
}

export interface CoinTextures {
  face: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  edge: THREE.CanvasTexture;
}

/**
 * Gold coin: raised rim, a laurel wreath, an inner ring and a car in the middle. `bump` holds the relief
 * (white = raised) so the lighting embosses it; `face` is the polished gold colour; `edge` is a reeded rim.
 */
export function coinTextures(): CoinTextures {
  const S = 256;
  const C = S / 2;
  const draw = (relief: boolean): HTMLCanvasElement => {
    const [c, g] = canvas(S, S);
    if (relief) {
      g.fillStyle = '#404040';
    } else {
      const grad = g.createRadialGradient(C * 0.7, C * 0.6, 10, C, C, C);
      grad.addColorStop(0, '#ffe58a');
      grad.addColorStop(0.55, '#e8b53a');
      grad.addColorStop(1, '#b07a14');
      g.fillStyle = grad;
    }
    g.fillRect(0, 0, S, S);
    const raised = relief ? '#ffffff' : '#fff0b0';
    const deep = relief ? '#202020' : '#9a6a10';
    // Rim and its inner groove.
    g.lineWidth = 14;
    g.strokeStyle = raised;
    g.beginPath();
    g.arc(C, C, C - 8, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 3;
    g.strokeStyle = deep;
    g.beginPath();
    g.arc(C, C, C - 17, 0, Math.PI * 2);
    g.stroke();
    // Wreath.
    g.fillStyle = raised;
    g.strokeStyle = raised;
    g.lineWidth = 3;
    laurel(g, C, C, C * 0.7, 9);
    // Inner ring and the car.
    g.lineWidth = 5;
    g.beginPath();
    g.arc(C, C, C * 0.46, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 2;
    g.strokeStyle = deep;
    g.beginPath();
    g.arc(C, C, C * 0.46 - 5, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = raised;
    carIcon(g, C, C + 4, C * 0.68, deep);
    if (!relief) {
      // A soft outline makes the raised shapes read at a distance.
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = 'rgba(200,150,40,0.25)';
      g.fillRect(0, 0, S, S);
    }
    return c;
  };
  const face = finish(draw(false), true, false);
  const bump = finish(draw(true), false, false);
  const [ec, eg] = canvas(256, 16);
  for (let x = 0; x < 256; x += 4) {
    eg.fillStyle = '#f2c955';
    eg.fillRect(x, 0, 2, 16);
    eg.fillStyle = '#9c6c12';
    eg.fillRect(x + 2, 0, 2, 16);
  }
  const edge = finish(ec, true, true);
  return { face, bump, edge };
}

/**
 * Nitrous bottle wrap, u = around the bottle, v = height (0 bottom, 1 top of the body): candy-blue metal flake with
 * a big orange label: NITRO lettering with an arrow, small print, hazard diamonds and a white footer band.
 */
export function nitroBottleTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const [c, g] = canvas(W, H);
  const rnd = prng(5);
  const base = g.createLinearGradient(0, 0, W, 0);
  for (let i = 0; i <= 8; i++) base.addColorStop(i / 8, i % 2 ? '#1b45d6' : '#0f2f9e');
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '160,190,255' : '10,20,70'},${0.08 + rnd() * 0.15})`;
    g.fillRect(rnd() * W, rnd() * H, 1.2, 1.2);
  }
  // Label (front half of the wrap).
  const lx = 150;
  const lw = 212;
  const ly = 52;
  const lh = 140;
  g.fillStyle = '#d8dce2';
  g.fillRect(lx - 4, ly - 4, lw + 8, lh + 8); // chrome trim
  g.fillStyle = '#ff6514';
  g.fillRect(lx, ly, lw, lh);
  // Lettering with a black outline and an arrow off the O.
  g.font = 'italic 900 50px "Barlow Condensed", Arial Black, sans-serif';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  g.lineWidth = 7;
  g.strokeStyle = '#111';
  g.fillStyle = '#ffffff';
  g.strokeText('NITRO', lx + 14, ly + 50);
  g.fillText('NITRO', lx + 14, ly + 50);
  const ax = lx + 160;
  g.beginPath();
  g.moveTo(ax, ly + 20);
  g.lineTo(ax + 26, ly + 20);
  g.lineTo(ax + 26, ly + 11);
  g.lineTo(ax + 42, ly + 26);
  g.lineTo(ax + 26, ly + 41);
  g.lineTo(ax + 26, ly + 32);
  g.lineTo(ax, ly + 32);
  g.closePath();
  g.lineWidth = 4;
  g.stroke();
  g.fill();
  // Small print.
  g.fillStyle = 'rgba(30,15,5,0.75)';
  for (let i = 0; i < 6; i++) g.fillRect(lx + 14, ly + 64 + i * 8, 110 + rnd() * 40, 3);
  // Hazard diamonds.
  const diamond = (x: number, y: number, col: string): void => {
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 4);
    g.fillStyle = col;
    g.fillRect(-12, -12, 24, 24);
    g.strokeStyle = '#111';
    g.lineWidth = 2;
    g.strokeRect(-12, -12, 24, 24);
    g.restore();
  };
  diamond(lx + 176, ly + 82, '#2fb24c');
  diamond(lx + 176, ly + 115, '#ffd21f');
  // Footer band.
  g.fillStyle = '#f4f4f4';
  g.fillRect(lx, ly + lh - 22, lw, 22);
  g.fillStyle = '#ff6514';
  g.font = 'italic 700 15px "Barlow Condensed", Arial, sans-serif';
  g.fillText('NITROUS OXIDE · APEX RUSH', lx + 12, ly + lh - 6);
  return finish(c, true, false);
}

let smokeAtlas: THREE.Texture | null = null;
/**
 * Smoke puffs: a 2x2 atlas (`public/img/fx/smoke.webp`) made from four smoke sprites of Kenney's Particle Pack
 * (CC0), converted from brightness-on-black to white puffs whose alpha is the density (see CREDITS.md).
 * Particles pick a tile and spin slowly, so no two puffs look alike. Loaded once per page.
 */
export function smokeAtlasTexture(): THREE.Texture {
  if (!smokeAtlas) {
    smokeAtlas = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}img/fx/smoke.webp`);
    smokeAtlas.colorSpace = THREE.SRGBColorSpace;
  }
  return smokeAtlas;
}
