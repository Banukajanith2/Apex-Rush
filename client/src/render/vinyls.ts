import { VINYLS } from '@apex/shared';
import { prng } from './textures';

/**
 * Body graphics drawn on a car's livery canvas (see VINYLS in shared). Designs are drawn in the car's own frame
 * and in metres, so they land where they belong on every body and mirror properly on the two sides.
 */

/** Section heights at a distance (metres) from the nose. */
export interface PenSection {
  yb: number;
  ys: number;
  yt: number;
  hw: number;
}

export interface VinylPen {
  g: CanvasRenderingContext2D;
  /** Car length (m). */
  L: number;
  /** Front and rear axle, metres from the nose. */
  zF: number;
  zR: number;
  wheelR: number;
  /** Glasshouse start/end, metres from the nose. */
  glass0: number;
  glass1: number;
  sec(x: number): PenSection;
  /** Runs `fn` once per side in the side frame: x = metres from the nose, y = height (m). */
  side(fn: (g: CanvasRenderingContext2D) => void): void;
  /** Runs `fn` once per half in the top frame: x = metres from the nose, y = metres from the centre line. */
  top(fn: (g: CanvasRenderingContext2D) => void): void;
  /** A number roundel on both sides (upright text). */
  roundel(x: number, y: number, r: number, fill: string, ink: string): void;
  /** The car's number roundel in the middle of the door (as on the factory liveries). */
  doorRoundel(r: number, fill: string, ink: string): void;
  /** Upright text on both sides (centred at x, y; size in metres). */
  text(x: number, y: number, size: number, str: string, color: string): void;
  base: { h: number; s: number; l: number; lum: number };
  baseCss: string;
  contrast: string;
  neon: string;
  dark: string;
}

const hsl = (h: number, s: number, l: number, a = 1): string =>
  `hsla(${(((h % 1) + 1) % 1 * 360).toFixed(0)} ${(s * 100).toFixed(0)}% ${(Math.max(0, Math.min(1, l)) * 100).toFixed(0)}% / ${a})`;

/** A tapered, curved blade from (x0, y0) to its tip; `bend` pushes the middle sideways. */
function blade(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, bend: number): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x0 + x1) / 2 + nx * bend;
  const my = (y0 + y1) / 2 + ny * bend;
  g.beginPath();
  g.moveTo(x0 + nx * w, y0 + ny * w);
  g.quadraticCurveTo(mx + nx * w * 0.6, my + ny * w * 0.6, x1, y1);
  g.quadraticCurveTo(mx - nx * w * 0.6, my - ny * w * 0.6, x0 - nx * w, y0 - ny * w);
  g.closePath();
  g.fill();
}

function star(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot = 0, points = 5, inner = 0.42): void {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points;
    const rr = i % 2 ? r * inner : r;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  g.fill();
}

/** Height of the side band's middle at x (between sill and shoulder). */
const mid = (p: VinylPen, x: number, k = 0.5): number => {
  const s = p.sec(x);
  return s.yb + 0.08 + (s.ys - s.yb - 0.1) * k;
};

/** Paints the whole livery canvas (sides and top) in one colour: the rank skins' fixed base. */
function fillAll(p: VinylPen, color: string): void {
  p.g.fillStyle = color;
  p.g.fillRect(0, 0, p.g.canvas.width, p.g.canvas.height);
}

/**
 * A rank shield emblem with a star (and a crown for Apex). In the top frame (`top`), x points to the tail, so it is
 * drawn turned to face forward; y = 0 is the centre line.
 */
function shield(g: CanvasRenderingContext2D, x: number, y: number, r: number, metal: string, ink: string, top = false, crown = false): void {
  g.save();
  g.translate(x, y);
  // Side frame: y is up. Top frame: x runs back, so turn the emblem to point at the nose.
  if (top) g.rotate(Math.PI / 2);
  g.fillStyle = metal;
  g.beginPath();
  g.moveTo(-r * 0.8, r * 0.9);
  g.lineTo(r * 0.8, r * 0.9);
  g.lineTo(r * 0.8, -r * 0.1);
  g.quadraticCurveTo(r * 0.7, -r * 0.75, 0, -r * 1.1);
  g.quadraticCurveTo(-r * 0.7, -r * 0.75, -r * 0.8, -r * 0.1);
  g.closePath();
  g.fill();
  g.fillStyle = ink;
  star(g, 0, r * 0.12, r * 0.45, Math.PI / 2);
  if (crown) {
    g.fillStyle = metal;
    g.beginPath();
    g.moveTo(-r * 0.7, r * 1.0);
    g.lineTo(-r * 0.75, r * 1.45);
    g.lineTo(-r * 0.35, r * 1.2);
    g.lineTo(0, r * 1.55);
    g.lineTo(r * 0.35, r * 1.2);
    g.lineTo(r * 0.75, r * 1.45);
    g.lineTo(r * 0.7, r * 1.0);
    g.closePath();
    g.fill();
  }
  g.restore();
}

const DESIGNS: Record<string, (p: VinylPen) => void> = {
  stripes(p) {
    p.top((g) => {
      g.fillStyle = p.contrast;
      g.fillRect(-1, 0.07, p.L + 2, 0.13);
      g.fillStyle = p.neon;
      g.fillRect(-1, 0.225, p.L + 2, 0.018);
    });
    p.side((g) => {
      g.strokeStyle = p.contrast;
      g.lineWidth = 0.03;
      g.beginPath();
      for (let x = 0; x <= p.L; x += p.L / 40) {
        const y = p.sec(x).ys - 0.11;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    });
    p.doorRoundel(0.15, p.contrast, p.baseCss);
  },

  tribal(p) {
    const ink = p.base.lum > 0.35 ? '#111216' : p.neon;
    p.side((g) => {
      g.fillStyle = ink;
      const x0 = p.zF + p.wheelR + 0.15;
      const x1 = p.zR - p.wheelR - 0.1;
      const yc = (x: number): number => mid(p, x, 0.55);
      // Spine: a long blade with a hooked head at the front.
      blade(g, x1, yc(x1) - 0.02, x0, yc(x0) + 0.04, 0.05, 0.06);
      blade(g, x0 + 0.05, yc(x0) + 0.04, x0 - 0.32, yc(x0) + 0.16, 0.03, -0.08);
      blade(g, x0 + 0.05, yc(x0) + 0.02, x0 - 0.25, yc(x0) - 0.12, 0.026, 0.07);
      // Thorns along the spine, alternating up and down, sweeping back.
      const n = 6;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.6) / n;
        const x = x0 + (x1 - x0) * u;
        const y = yc(x) + 0.01 - u * 0.05;
        const up = i % 2 === 0 ? 1 : -1;
        const len = 0.2 + (1 - Math.abs(u - 0.4)) * 0.18;
        blade(g, x - 0.04, y, x + len * 0.85, y + up * len * 0.55, 0.042, up * 0.05);
      }
    });
    p.top((g) => {
      g.fillStyle = ink;
      // A mirrored crest on the bonnet: two curling horns from the centre line.
      const x = Math.max(0.35, p.zF - 0.25);
      blade(g, x, 0, x + 0.6, 0.32, 0.035, 0.12);
      blade(g, x + 0.12, 0, x + 0.5, 0.12, 0.025, -0.06);
      blade(g, x - 0.05, 0.015, x - 0.25, 0.2, 0.025, 0.05);
    });
  },

  flames(p) {
    const fill = (g: CanvasRenderingContext2D, x0: number, x1: number): CanvasGradient => {
      const gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, '#fff3a0');
      gr.addColorStop(0.3, '#ffb21a');
      gr.addColorStop(0.7, '#ff4d12');
      gr.addColorStop(1, '#b8100c');
      return gr;
    };
    const tongues = (g: CanvasRenderingContext2D, ys: number[], x0: number, lens: number[], h: number, outline: boolean): void => {
      ys.forEach((y, i) => {
        const len = lens[i]!;
        const tip = x0 + len;
        g.beginPath();
        g.moveTo(x0 - 0.1, y - h);
        g.bezierCurveTo(x0 + len * 0.35, y - h * 1.2, x0 + len * 0.55, y + h * 0.4, tip, y + h * 0.9);
        g.bezierCurveTo(x0 + len * 0.62, y + h * 0.6, x0 + len * 0.4, y + h * 1.3, x0 - 0.1, y + h);
        g.closePath();
        if (outline) g.stroke();
        else g.fill();
      });
    };
    p.side((g) => {
      const s = p.sec(p.L * 0.3);
      const n = 4;
      const ys = Array.from({ length: n }, (_, i) => s.yb + 0.14 + ((s.ys - s.yb - 0.2) * (i + 0.5)) / n);
      const lens = ys.map((_, i) => p.L * (0.3 + ((i * 37) % 5) * 0.06));
      g.strokeStyle = p.base.lum > 0.5 ? '#1a0b05' : '#ffd36b';
      g.lineWidth = 0.025;
      g.lineJoin = 'round';
      tongues(g, ys, 0, lens, 0.085, true);
      g.fillStyle = fill(g, 0, p.L * 0.6);
      tongues(g, ys, 0, lens, 0.085, false);
    });
    p.top((g) => {
      const ys = [0.08, 0.26, 0.44];
      const lens = [p.L * 0.3, p.L * 0.24, p.L * 0.18];
      g.strokeStyle = p.base.lum > 0.5 ? '#1a0b05' : '#ffd36b';
      g.lineWidth = 0.025;
      tongues(g, ys, 0, lens, 0.06, true);
      g.fillStyle = fill(g, 0, p.L * 0.32);
      tongues(g, ys, 0, lens, 0.06, false);
    });
  },

  shards(p) {
    const rnd = prng(Math.round(p.L * 1000));
    const cols = [p.neon, p.contrast, p.dark];
    const tri = (g: CanvasRenderingContext2D, x: number, y: number, r: number): void => {
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = rnd() * Math.PI * 2;
        const rr = r * (0.5 + rnd() * 0.7);
        const px = x + Math.cos(a) * rr * 1.8;
        const py = y + Math.sin(a) * rr * 0.6;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    };
    const sideShards = Array.from({ length: 26 }, () => {
      const x = p.L * (0.5 + Math.pow(rnd(), 0.8) * 0.5);
      return [x, mid(p, x, 0.15 + rnd() * 0.75), 0.05 + rnd() * 0.12, Math.floor(rnd() * 3)] as const;
    });
    p.side((g) => {
      for (const [x, y, r, c] of sideShards) {
        g.fillStyle = cols[c]!;
        tri(g, x, y, r);
      }
      // A sharp swoosh tying the field together.
      g.fillStyle = p.neon;
      blade(g, p.L * 0.98, mid(p, p.L * 0.9, 0.5), p.L * 0.2, mid(p, p.L * 0.3, 0.3), 0.035, -0.04);
    });
    p.top((g) => {
      for (let i = 0; i < 10; i++) {
        g.fillStyle = cols[i % 3]!;
        tri(g, p.L * (0.75 + rnd() * 0.25), 0.15 + rnd() * 0.6, 0.06 + rnd() * 0.08);
      }
    });
  },

  comet(p) {
    p.side((g) => {
      const x = p.glass0 + (p.glass1 - p.glass0) * 0.25;
      const y = mid(p, x, 0.55);
      // Tail: three tapering streaks running back from the star.
      g.fillStyle = p.neon;
      for (const [dy, w, len] of [[0.06, 0.02, 0.62], [0, 0.03, 0.9], [-0.06, 0.02, 0.7]] as const) {
        const L = Math.min(len * p.L * 0.55, p.L - x - 0.1);
        blade(g, x + 0.05, y + dy, x + L, y + dy * 1.3, w, 0);
      }
      g.fillStyle = p.contrast;
      star(g, x, y, 0.16, Math.PI);
      g.fillStyle = p.neon;
      star(g, x, y, 0.07, Math.PI);
    });
    p.top((g) => {
      g.fillStyle = p.contrast;
      star(g, Math.max(0.4, p.zF - 0.1), 0, 0.2, Math.PI);
      g.fillStyle = p.neon;
      g.fillRect(Math.max(0.4, p.zF - 0.1) + 0.2, 0.025, p.L, 0.012);
    });
  },

  circuit(p) {
    const rnd = prng(Math.round(p.L * 777));
    const trace = (g: CanvasRenderingContext2D, x: number, y: number, steps: number, lim: (x: number) => [number, number]): void => {
      g.beginPath();
      g.moveTo(x, y);
      for (let i = 0; i < steps; i++) {
        const run = 0.12 + rnd() * 0.35;
        x += run;
        g.lineTo(x, y);
        if (rnd() < 0.6) {
          const [lo, hi] = lim(x);
          const dy = (rnd() < 0.5 ? -1 : 1) * (0.04 + rnd() * 0.06);
          const ny = Math.max(lo, Math.min(hi, y + dy));
          x += Math.abs(ny - y);
          y = ny;
          g.lineTo(x, y);
        }
      }
      g.stroke();
      for (const [px, py] of [[x, y]]) {
        g.beginPath();
        g.arc(px, py, 0.022, 0, Math.PI * 2);
        g.fill();
      }
    };
    p.side((g) => {
      g.strokeStyle = p.neon;
      g.fillStyle = p.neon;
      g.lineWidth = 0.012;
      g.lineJoin = 'miter';
      for (let k = 0; k < 7; k++) {
        const x = p.L * (0.02 + rnd() * 0.3);
        trace(g, x, mid(p, x, 0.1 + k * 0.12), 5 + Math.floor(rnd() * 4), (xx) => [mid(p, xx, 0.05), mid(p, xx, 0.95)]);
      }
      g.fillStyle = p.dark;
      g.fillRect(p.L * 0.55, mid(p, p.L * 0.55, 0.35), 0.16, 0.1);
      g.strokeRect(p.L * 0.55, mid(p, p.L * 0.55, 0.35), 0.16, 0.1);
    });
    p.top((g) => {
      g.strokeStyle = p.neon;
      g.fillStyle = p.neon;
      g.lineWidth = 0.012;
      for (let k = 0; k < 4; k++) trace(g, 0.05, 0.1 + k * 0.13, 4, () => [0.04, 0.7]);
    });
  },

  camo(p) {
    // Digital camo straight on the canvas: blocks in three tones from the paint, clustered by value noise.
    const g = p.g;
    const W = g.canvas.width;
    const H = g.canvas.height;
    const b = p.base;
    const tones = [hsl(b.h, b.s * 0.7, b.l * 0.55), hsl(b.h, b.s * 0.5, b.l * 0.3 + 0.04), hsl(b.h + 0.03, b.s * 0.6, Math.min(0.92, b.l * 1.25 + 0.08))];
    const rnd = prng(99);
    const cell = 10;
    const cw = Math.ceil(W / cell);
    const ch = Math.ceil(H / cell);
    const blob = (sc: number): Float32Array => {
      const gw = Math.ceil(cw / sc) + 2;
      const gh = Math.ceil(ch / sc) + 2;
      const grid = new Float32Array(gw * gh).map(() => rnd());
      const out = new Float32Array(cw * ch);
      for (let j = 0; j < ch; j++) {
        for (let i = 0; i < cw; i++) {
          const fx = i / sc;
          const fy = j / sc;
          const x0 = Math.floor(fx);
          const y0 = Math.floor(fy);
          const tx = fx - x0;
          const ty = fy - y0;
          const v = (a: number, c: number): number => grid[(c % gh) * gw + (a % gw)]!;
          out[j * cw + i] = (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) + (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty;
        }
      }
      return out;
    };
    const layers = [blob(4), blob(3), blob(5)];
    for (let j = 0; j < ch; j++) {
      for (let i = 0; i < cw; i++) {
        for (let k = 2; k >= 0; k--) {
          if (layers[k]![j * cw + i]! > 0.62) {
            g.fillStyle = tones[k]!;
            g.fillRect(i * cell, j * cell, cell, cell);
            break;
          }
        }
      }
    }
  },

  wings(p) {
    const feathers = (g: CanvasRenderingContext2D, rx: number, ry: number, n: number, len: number, a0: number, a1: number, cols: string[]): void => {
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const a = a0 + (a1 - a0) * u;
        const l = len * (0.55 + 0.45 * Math.sin(Math.PI * (0.2 + u * 0.8)));
        g.fillStyle = cols[i % cols.length]!;
        blade(g, rx, ry, rx + Math.cos(a) * l, ry + Math.sin(a) * l, 0.065, 0.06);
      }
    };
    p.side((g) => {
      const rx = p.zF + p.wheelR * 0.4;
      const ry = mid(p, rx, 0.75);
      feathers(g, rx, ry, 7, p.L * 0.42, 0.18, -0.32, [p.neon, p.contrast]);
    });
    p.top((g) => {
      // Phoenix crest on the bonnet: wings spread from the centre line, head pointing forward.
      const cx = Math.max(0.5, p.zF);
      feathers(g, cx, 0.02, 6, 0.6, Math.PI * 0.62, Math.PI * 0.08, [p.neon, p.contrast]);
      g.fillStyle = p.contrast;
      blade(g, cx + 0.05, 0, cx - 0.32, 0, 0.05, 0);
    });
  },

  checker(p) {
    const sq = 0.075;
    const draw = (g: CanvasRenderingContext2D, x0: number, x1: number, ylo: (x: number) => number, yhi: (x: number) => number): void => {
      for (let x = x0; x < x1; x += sq) {
        const fade = Math.min(1, (x - x0) / (x1 - x0) * 1.6);
        const lo = ylo(x);
        const hi = yhi(x);
        for (let y = lo, row = 0; y < hi; y += sq, row++) {
          const col = Math.round((x - x0) / sq);
          if ((col + row) % 2) continue;
          const sz = sq * (0.35 + 0.65 * fade);
          g.fillRect(x + (sq - sz) / 2, y + (sq - sz) / 2, sz, sz);
        }
      }
    };
    p.side((g) => {
      g.fillStyle = p.contrast;
      draw(g, p.L * 0.55, p.L + 0.1, (x) => mid(p, x, 0.05), (x) => p.sec(x).ys);
      g.fillStyle = p.neon;
      g.fillRect(0, mid(p, p.L * 0.3, 0.2), p.L * 0.55, 0.025);
    });
    p.top((g) => {
      g.fillStyle = p.contrast;
      draw(g, p.L * 0.8, p.L + 0.1, () => 0, () => 0.9);
    });
  },

  lightning(p) {
    const bolt = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, segs: number, seed: number): void => {
      const rnd = prng(seed);
      const pts: [number, number][] = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const jit = i === 0 || i === segs ? 0 : (rnd() - 0.5) * 0.16;
        pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + jit]);
      }
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + w * (1 - i / segs)) : g.moveTo(x, y + w)));
      for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i]![0], pts[i]![1] - w * (1 - i / segs));
      g.closePath();
      g.fill();
    };
    p.side((g) => {
      g.shadowColor = p.neon;
      g.shadowBlur = 0.04;
      g.fillStyle = p.contrast;
      bolt(g, p.L * 0.08, mid(p, p.L * 0.08, 0.6), p.L * 0.95, mid(p, p.L * 0.9, 0.45), 0.035, 9, 5);
      g.fillStyle = p.neon;
      bolt(g, p.L * 0.3, mid(p, p.L * 0.3, 0.25), p.L * 0.8, mid(p, p.L * 0.8, 0.15), 0.018, 6, 9);
    });
    p.top((g) => {
      g.fillStyle = p.neon;
      // Bolt symbol on the bonnet.
      const x = Math.max(0.45, p.zF - 0.1);
      g.beginPath();
      g.moveTo(x - 0.3, 0.05);
      g.lineTo(x + 0.02, -0.06);
      g.lineTo(x - 0.02, 0.02);
      g.lineTo(x + 0.3, -0.05);
      g.lineTo(x - 0.02, 0.06);
      g.lineTo(x + 0.02, -0.02);
      g.closePath();
      g.fill();
    });
  },

  waves(p) {
    // Rolling wave crests along the lower side, each curling forward with white foam lines.
    const ink = p.base.lum > 0.45 ? '#123a6b' : p.contrast;
    const foam = p.base.lum > 0.45 ? '#f2f3f6' : p.neon;
    p.side((g) => {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const x = p.L * (0.1 + (i / n) * 0.85);
        const base = mid(p, x, 0.02);
        const r = 0.17 + (i % 2) * 0.05;
        g.fillStyle = ink;
        g.beginPath();
        g.moveTo(x + r * 1.6, base);
        g.quadraticCurveTo(x + r * 0.8, base + r * 1.6, x - r * 0.2, base + r * 1.2);
        g.arc(x, base + r * 0.7, r * 0.5, Math.PI * 0.95, Math.PI * 2.1, true);
        g.lineTo(x - r * 1.2, base);
        g.closePath();
        g.fill();
        g.strokeStyle = foam;
        g.lineWidth = 0.012;
        for (const k of [0.75, 0.55]) {
          g.beginPath();
          g.arc(x + r * 0.05, base + r * 0.7, r * k, Math.PI * 1.05, Math.PI * 1.85);
          g.stroke();
        }
      }
    });
    p.top((g) => {
      g.strokeStyle = ink;
      g.lineWidth = 0.025;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        for (let x = 0; x <= p.L * 0.3; x += 0.02) g.lineTo(x, 0.12 + k * 0.12 + Math.sin(x * 14 + k) * 0.025);
        g.stroke();
      }
    });
  },

  splatter(p) {
    const rnd = prng(Math.round(p.L * 333));
    const splat = (g: CanvasRenderingContext2D, x: number, y: number, r: number): void => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      for (let k = 0; k < 7; k++) {
        const a = rnd() * Math.PI * 2;
        const d = r * (1.2 + rnd() * 1.6);
        g.beginPath();
        g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r * (0.12 + rnd() * 0.25), 0, Math.PI * 2);
        g.fill();
      }
      // A drip running down.
      g.fillRect(x - r * 0.15, y - r * 1.8, r * 0.3, r * 1.8);
      g.beginPath();
      g.arc(x, y - r * 1.8, r * 0.22, 0, Math.PI * 2);
      g.fill();
    };
    const spots = Array.from({ length: 12 }, (_, i) => {
      const x = p.L * (0.15 + rnd() * 0.8);
      return [x, mid(p, x, 0.3 + rnd() * 0.6), 0.04 + rnd() * 0.07, i % 3] as const;
    });
    const cols = [p.neon, p.contrast, p.dark];
    p.side((g) => {
      for (const [x, y, r, c] of spots) {
        g.fillStyle = cols[c]!;
        splat(g, x, y, r);
      }
    });
    p.top((g) => {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = cols[i % 3]!;
        splat(g, p.L * (0.1 + rnd() * 0.8), 0.15 + rnd() * 0.5, 0.05 + rnd() * 0.06);
      }
    });
  },

  hex(p) {
    const grid = (g: CanvasRenderingContext2D, x0: number, x1: number, lo: (x: number) => number, hi: (x: number) => number, r: number): void => {
      const w = Math.sqrt(3) * r;
      for (let col = 0, x = x0; x < x1; col++, x += r * 1.5) {
        const k = (x - x0) / (x1 - x0);
        const y0 = lo(x);
        const y1 = hi(x);
        for (let y = y0 + (col % 2 ? w / 2 : 0); y < y1; y += w) {
          g.globalAlpha = 0.25 + 0.75 * k;
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = x + Math.cos(a) * r * 0.92;
            const py = y + Math.sin(a) * r * 0.92;
            if (i) g.lineTo(px, py);
            else g.moveTo(px, py);
          }
          g.closePath();
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    };
    p.side((g) => {
      g.strokeStyle = p.neon;
      g.lineWidth = 0.012;
      grid(g, p.L * 0.45, p.L, (x) => mid(p, x, 0), (x) => p.sec(x).ys, 0.07);
      g.fillStyle = p.dark;
      g.fillRect(0, mid(p, p.L * 0.3, 0), p.L * 0.45, 0.04);
    });
    p.top((g) => {
      g.strokeStyle = p.neon;
      g.lineWidth = 0.012;
      grid(g, p.L * 0.7, p.L, () => 0, () => 0.9, 0.07);
    });
  },

  retro(p) {
    // Three bands in sunset colours sweeping up towards the tail.
    const cols = ['#ffd23a', '#ff7a1a', '#e0247a'];
    p.side((g) => {
      cols.forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        const off = i * 0.055;
        for (let x = 0; x <= p.L; x += p.L / 40) {
          const u = x / p.L;
          g.lineTo(x, mid(p, x, 0.12 + u * 0.55) + off);
        }
        for (let x = p.L; x >= 0; x -= p.L / 40) {
          const u = x / p.L;
          g.lineTo(x, mid(p, x, 0.12 + u * 0.55) + off + 0.04);
        }
        g.closePath();
        g.fill();
      });
    });
    p.top((g) => {
      cols.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(-1, 0.3 + i * 0.07, p.L + 2, 0.045);
      });
    });
  },

  endurance(p) {
    // Endurance racer: dark nose, bright number roundel and a stripe over the top (no tail band: user).
    p.side((g) => {
      g.fillStyle = p.dark;
      g.beginPath();
      g.moveTo(-0.1, 0);
      g.lineTo(p.zF + p.wheelR + 0.35, 0);
      g.lineTo(p.zF + p.wheelR - 0.05, 2);
      g.lineTo(-0.1, 2);
      g.closePath();
      g.fill();
      g.fillStyle = p.neon;
      g.fillRect(p.zF + p.wheelR + 0.38, 0, 0.04, 2);
    });
    p.top((g) => {
      g.fillStyle = p.dark;
      g.fillRect(-1, 0, p.zF + p.wheelR + 1.2, 2);
      // White centre stripe (user: it reads on the dark nose), nose to tail and down both ends.
      g.fillStyle = '#f2f3f6';
      g.fillRect(-1, 0, p.L + 2, 0.04);
    });
    p.doorRoundel(0.17, '#f2f3f6', '#15161a');
  },

  // ---- Rank skins: fixed finishes (they ignore the paint), with the rank's shield emblem. ----

  gilded(p) {
    const gold = (g: CanvasRenderingContext2D, y0: number, y1: number): CanvasGradient => {
      const gr = g.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, '#fff1b8');
      gr.addColorStop(0.45, '#e2b23c');
      gr.addColorStop(1, '#8a5f12');
      return gr;
    };
    fillAll(p, '#0e0d0b');
    p.side((g) => {
      // Double gold pinstripe along the shoulder and a gold sill.
      for (const [dy, w] of [[-0.1, 0.022], [-0.14, 0.008]] as const) {
        g.fillStyle = gold(g, 0, 1);
        g.beginPath();
        for (let x = 0; x <= p.L; x += p.L / 40) g.lineTo(x, p.sec(x).ys + dy);
        for (let x = p.L; x >= 0; x -= p.L / 40) g.lineTo(x, p.sec(x).ys + dy - w);
        g.closePath();
        g.fill();
      }
      g.fillStyle = gold(g, 0, 0.3);
      g.fillRect(0, 0, p.L, mid(p, p.L / 2, 0) + 0.02);
      // Filigree scrolls on the rear quarter.
      g.strokeStyle = '#e2b23c';
      g.lineWidth = 0.012;
      const x0 = p.zR - p.wheelR - 0.5;
      const y0 = mid(p, x0, 0.5);
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        for (let a = 0; a < Math.PI * 3; a += 0.15) {
          const rr = 0.02 + a * 0.025;
          g.lineTo(x0 + k * 0.22 + Math.cos(a) * rr, y0 + Math.sin(a) * rr * 0.7);
        }
        g.stroke();
      }
      shield(g, p.glass0 + (p.glass1 - p.glass0) * 0.3, mid(p, p.glass0 + 0.4, 0.55), 0.13, '#e2b23c', '#0e0d0b');
    });
    p.top((g) => {
      g.fillStyle = gold(g, 0, 0.2);
      g.fillRect(-1, 0.05, p.L + 2, 0.02);
      shield(g, Math.max(0.5, p.zF), 0, 0.16, '#e2b23c', '#0e0d0b', true);
    });
  },

  platinum(p) {
    // Pearl platinum over graphite, icy pinlines, platinum shield.
    p.side((g) => {
      const gr = g.createLinearGradient(0, 0, 0, 1.2);
      gr.addColorStop(0, '#5b616c');
      gr.addColorStop(0.45, '#c9ced6');
      gr.addColorStop(1, '#f3f5f8');
      g.fillStyle = gr;
      g.fillRect(-1, -1, p.L + 2, 4);
      g.fillStyle = '#23262c';
      g.beginPath();
      g.moveTo(-1, 0);
      for (let x = 0; x <= p.L; x += p.L / 40) g.lineTo(x, mid(p, x, 0.28 - (x / p.L) * 0.15));
      g.lineTo(p.L + 1, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = '#7fe8ff';
      g.lineWidth = 0.01;
      for (const k of [0.33, 0.38]) {
        g.beginPath();
        for (let x = 0; x <= p.L; x += p.L / 40) g.lineTo(x, mid(p, x, k - (x / p.L) * 0.15));
        g.stroke();
      }
      shield(g, p.glass0 + (p.glass1 - p.glass0) * 0.3, mid(p, p.glass0 + 0.4, 0.6), 0.13, '#e9f6ff', '#23262c');
    });
    p.top((g) => {
      g.fillStyle = '#dfe3e9';
      g.fillRect(-1, -1, p.L + 2, 4);
      g.fillStyle = '#23262c';
      g.fillRect(-1, 0, p.L + 2, 0.12);
      g.fillStyle = '#7fe8ff';
      g.fillRect(-1, 0.13, p.L + 2, 0.012);
      shield(g, Math.max(0.5, p.zF), 0, 0.16, '#e9f6ff', '#23262c', true);
    });
  },

  predator(p) {
    // Matte black with molten amber-red claw marks, the APEX name and a crowned shield.
    fillAll(p, '#09090b');
    const hot = (g: CanvasRenderingContext2D, x0: number, x1: number): CanvasGradient => {
      const gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, '#ffd23a');
      gr.addColorStop(0.4, '#ff6a14');
      gr.addColorStop(1, '#c00c1c');
      return gr;
    };
    p.side((g) => {
      g.fillStyle = hot(g, p.L * 0.95, p.L * 0.35);
      for (let k = 0; k < 3; k++) {
        const y = mid(p, p.L * 0.7, 0.35 + k * 0.18);
        blade(g, p.L * 0.98, y + 0.05, p.L * (0.42 - k * 0.04), y - 0.07, 0.03, 0.04);
      }
      g.fillStyle = '#c00c1c';
      g.fillRect(0, mid(p, p.L * 0.2, 0.02), p.L, 0.02);
    });
    p.text(p.glass0 + (p.glass1 - p.glass0) * 0.22, mid(p, p.glass0 + 0.4, 0.62), 0.13, 'APEX', '#ff6a14');
    p.top((g) => {
      g.fillStyle = hot(g, 0, p.L);
      g.fillRect(-1, 0, p.L + 2, 0.03);
      shield(g, Math.max(0.5, p.zF), 0, 0.17, '#ff6a14', '#09090b', true, true);
    });
  },
};

/** Draws vinyl `index` (1..) with the pen; 0 (factory livery) draws nothing. */
export function drawVinyl(p: VinylPen, index: number): void {
  const id = VINYLS[index]?.id;
  if (!id || id === 'factory') return;
  DESIGNS[id]?.(p);
}
