import * as THREE from 'three';
import { Rng } from '@apex/shared';

/**
 * Posters, banners and graffiti on the gallery's hill wall (user, 2026-12-10: "fake posters and banners and graffiti
 * on the inside of the tunnel wall"). Everything is made up and drawn here on one canvas atlas: invented events,
 * a made-up tyre maker, a lost-dog notice, spray tags. Nothing copies a real brand.
 *
 * Atlas (2048 x 2048, v up from the bottom as three samples it):
 *   y    0..360   8 posters, 256 x 360 each
 *   y  360..1128  3 banners, 2048 x 256 each
 *   y 1128..2048  4 graffiti tags, 1024 x 460 each (2 x 2)
 */
export const ART_SIZE = 2048;
export const POSTERS = 8;
export const BANNERS = 3;
export const TAGS = 4;

/** Atlas rectangle of a piece in uv (u0, v0, u1, v1), v measured up from the bottom. */
export function artRect(kind: 'poster' | 'banner' | 'tag', i: number): [number, number, number, number] {
  const A = ART_SIZE;
  const [x, y, w, h] =
    kind === 'poster' ? [i * 256, 0, 256, 360] : kind === 'banner' ? [0, 360 + i * 256, 2048, 256] : [(i % 2) * 1024, 1128 + Math.floor(i / 2) * 460, 1024, 460];
  return [x / A, 1 - (y + h) / A, (x + w) / A, 1 - y / A];
}

const CONDENSED = '"Barlow Condensed", "Arial Narrow", sans-serif';
const BLOCK = 'Orbitron, "Arial Black", sans-serif';

type G = CanvasRenderingContext2D;

function fitText(g: G, text: string, weight: string, family: string, maxW: number, px: number): number {
  g.font = `${weight} ${px}px ${family}`;
  const w = g.measureText(text).width;
  if (w > maxW) {
    px = Math.floor((px * maxW) / w);
    g.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

function centre(g: G, text: string, x: number, y: number, weight: string, family: string, maxW: number, px: number, fill: string): void {
  fitText(g, text, weight, family, maxW, px);
  g.fillStyle = fill;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
}

/** Paper wear: speckle, a few creases, sun-faded edges. */
function wear(g: G, x: number, y: number, w: number, h: number, rng: Rng, amount: number): void {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  for (let i = 0; i < 260 * amount; i++) {
    g.fillStyle = rng.chance(0.5) ? `rgba(255,255,255,${rng.range(0.03, 0.12)})` : `rgba(40,30,20,${rng.range(0.03, 0.12)})`;
    g.fillRect(x + rng.range(0, w), y + rng.range(0, h), rng.range(1, 4), rng.range(1, 4));
  }
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.08 * amount})`;
    g.lineWidth = 1.5;
    g.beginPath();
    const yy = y + rng.range(0.15, 0.85) * h;
    g.moveTo(x, yy);
    g.lineTo(x + w, yy + rng.range(-10, 10));
    g.stroke();
  }
  const edge = g.createLinearGradient(x, y, x, y + h);
  edge.addColorStop(0, `rgba(240,230,210,${0.18 * amount})`);
  edge.addColorStop(0.2, 'rgba(240,230,210,0)');
  edge.addColorStop(0.85, 'rgba(60,50,40,0)');
  edge.addColorStop(1, `rgba(60,50,40,${0.3 * amount})`);
  g.fillStyle = edge;
  g.fillRect(x, y, w, h);
  g.restore();
}

function mountains(g: G, x: number, y: number, w: number, h: number, fill: string, cap: string): void {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x, y + h);
  const peaks = [[0.0, 0.7], [0.18, 0.35], [0.3, 0.55], [0.48, 0.1], [0.62, 0.45], [0.78, 0.25], [1, 0.6]];
  for (const [px, py] of peaks) g.lineTo(x + px! * w, y + py! * h);
  g.lineTo(x + w, y + h);
  g.fill();
  g.fillStyle = cap;
  for (const [px, py] of peaks.slice(1, -1)) {
    g.beginPath();
    g.moveTo(x + px! * w, y + py! * h);
    g.lineTo(x + px! * w - w * 0.05, y + py! * h + h * 0.14);
    g.lineTo(x + px! * w + w * 0.05, y + py! * h + h * 0.14);
    g.fill();
  }
}

function drawPosters(g: G, rng: Rng): void {
  const W = 256, H = 360;
  const at = (i: number): [number, number] => [i * W, 0];
  const pad = 14;

  // 0: Frostpeak Winter Rally.
  {
    const [x, y] = at(0);
    const bg = g.createLinearGradient(0, y, 0, y + H);
    bg.addColorStop(0, '#0e2a4a'); bg.addColorStop(1, '#3a7cc0');
    g.fillStyle = bg; g.fillRect(x, y, W, H);
    mountains(g, x, y + 150, W, 120, '#e8f1fa', '#ffffff');
    g.fillStyle = '#c8202a'; g.fillRect(x, y + 268, W, 20);
    centre(g, 'FROSTPEAK', x + W / 2, y + 50, 'italic 800', CONDENSED, W - pad * 2, 58, '#ffffff');
    centre(g, 'WINTER RALLY', x + W / 2, y + 100, 'italic 800', CONDENSED, W - pad * 2, 40, '#ffcf3a');
    centre(g, '14 · 15 DECEMBER', x + W / 2, y + 310, '700', CONDENSED, W - pad * 2, 30, '#ffffff');
    centre(g, 'PASS CLOSED TO TRAFFIC 08:00 - 18:00', x + W / 2, y + 340, '600', CONDENSED, W - pad * 2, 16, '#cfe2f5');
  }
  // 1: Snowline ski resort.
  {
    const [x, y] = at(1);
    g.fillStyle = '#f4f1ea'; g.fillRect(x, y, W, H);
    g.fillStyle = '#e2562b'; g.beginPath(); g.arc(x + W / 2, y + 150, 80, 0, Math.PI * 2); g.fill();
    mountains(g, x + 20, y + 120, W - 40, 110, '#21455e', '#ffffff');
    g.strokeStyle = '#21455e'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + 20, y + 112); g.lineTo(x + W - 20, y + 60); g.stroke();
    for (let k = 0; k < 4; k++) { const cx = x + 50 + k * 50; const cy = y + 106 - k * 11.5; g.fillStyle = '#21455e'; g.fillRect(cx - 7, cy, 14, 12); }
    centre(g, 'SNOWLINE', x + W / 2, y + 270, '800', CONDENSED, W - pad * 2, 56, '#21455e');
    centre(g, 'SKI RESORT', x + W / 2, y + 306, '700', CONDENSED, W - pad * 2, 26, '#e2562b');
    centre(g, '12 LIFTS OPEN · 4 KM AHEAD', x + W / 2, y + 336, '600', CONDENSED, W - pad * 2, 18, '#21455e');
  }
  // 2: Alpine hut, hot cocoa.
  {
    const [x, y] = at(2);
    g.fillStyle = '#5a2e1a'; g.fillRect(x, y, W, H);
    g.fillStyle = '#f3e3c3'; g.fillRect(x + 10, y + 10, W - 20, H - 20);
    g.fillStyle = '#5a2e1a';
    g.fillRect(x + 78, y + 120, 90, 90);
    g.beginPath(); g.arc(x + 172, y + 160, 22, -Math.PI / 2, Math.PI / 2); g.lineWidth = 10; g.strokeStyle = '#5a2e1a'; g.stroke();
    g.strokeStyle = 'rgba(90,46,26,0.6)'; g.lineWidth = 5;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 98 + k * 25, y + 110); g.bezierCurveTo(x + 88 + k * 25, y + 90, x + 108 + k * 25, y + 80, x + 98 + k * 25, y + 60); g.stroke(); }
    centre(g, 'HOT COCOA', x + W / 2, y + 40, '800', CONDENSED, W - pad * 2, 46, '#5a2e1a');
    centre(g, 'ALPINE HUT', x + W / 2, y + 250, '800', CONDENSED, W - pad * 2, 44, '#a03a1c');
    centre(g, 'OPEN DAILY · 2 KM', x + W / 2, y + 292, '700', CONDENSED, W - pad * 2, 24, '#5a2e1a');
    centre(g, 'FIRE · SOUP · STRUDEL', x + W / 2, y + 326, '600', CONDENSED, W - pad * 2, 18, '#5a2e1a');
  }
  // 3: Night race, Apex Rush.
  {
    const [x, y] = at(3);
    g.fillStyle = '#07070d'; g.fillRect(x, y, W, H);
    for (let k = 0; k < 9; k++) {
      g.strokeStyle = k % 2 ? 'rgba(255,178,26,0.8)' : 'rgba(255,60,90,0.7)';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, y + 150 + k * 14); g.lineTo(x + W, y + 110 + k * 18); g.stroke();
    }
    centre(g, 'NIGHT', x + W / 2, y + 56, '900', BLOCK, W - pad * 2, 52, '#ffb21a');
    centre(g, 'RACE', x + W / 2, y + 110, '900', BLOCK, W - pad * 2, 52, '#ffffff');
    centre(g, 'APEX RUSH', x + W / 2, y + 300, 'italic 800', CONDENSED, W - pad * 2, 40, '#ffffff');
    centre(g, 'FROSTPEAK PASS · 22:00', x + W / 2, y + 334, '700', CONDENSED, W - pad * 2, 20, '#ffb21a');
  }
  // 4: Lost dog notice with tear-off tabs.
  {
    const [x, y] = at(4);
    g.fillStyle = '#fbfbf6'; g.fillRect(x, y, W, H);
    centre(g, 'LOST DOG', x + W / 2, y + 40, '800', CONDENSED, W - pad * 2, 50, '#111111');
    g.fillStyle = '#c9c6bd'; g.fillRect(x + 48, y + 72, W - 96, 120);
    g.fillStyle = '#6b5a45';
    g.beginPath(); g.ellipse(x + W / 2, y + 150, 46, 30, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + W / 2 + 40, y + 112, 22, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + W / 2 + 52, y + 98, 8, 16, 0.4, 0, Math.PI * 2); g.fillStyle = '#3d3226'; g.fill();
    centre(g, 'HAVE YOU SEEN BISCUIT?', x + W / 2, y + 214, '700', CONDENSED, W - pad * 2, 24, '#111111');
    centre(g, 'brown, friendly, afraid of snowploughs', x + W / 2, y + 240, '600', CONDENSED, W - pad * 2, 16, '#333333');
    g.strokeStyle = '#999'; g.setLineDash([4, 4]); g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y + 268); g.lineTo(x + W, y + 268); g.stroke(); g.setLineDash([]);
    for (let k = 0; k < 8; k++) {
      const tx = x + k * 32;
      if (k === 2 || k === 5) continue; // torn off
      g.strokeStyle = '#bbb'; g.beginPath(); g.moveTo(tx, y + 268); g.lineTo(tx, y + H); g.stroke();
      g.save(); g.translate(tx + 20, y + 350); g.rotate(-Math.PI / 2);
      g.font = `600 13px ${CONDENSED}`; g.fillStyle = '#222'; g.textAlign = 'left'; g.fillText('PINE HALL 0471', 0, 0);
      g.restore();
    }
    for (const k of [2, 5]) { g.clearRect(x + k * 32, y + 270, 32, H - 270); }
  }
  // 5: Snow chains required (council notice).
  {
    const [x, y] = at(5);
    g.fillStyle = '#ffd21a'; g.fillRect(x, y, W, H);
    g.fillStyle = '#111'; g.fillRect(x + 8, y + 8, W - 16, H - 16);
    g.fillStyle = '#ffd21a'; g.fillRect(x + 14, y + 14, W - 28, H - 28);
    g.strokeStyle = '#111'; g.lineWidth = 8;
    g.beginPath(); g.arc(x + W / 2, y + 140, 70, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 6;
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x + W / 2 + k * 18 - 20, y + 90); g.lineTo(x + W / 2 + k * 18 + 20, y + 190); g.stroke(); }
    centre(g, 'SNOW CHAINS', x + W / 2, y + 250, '800', CONDENSED, W - pad * 3, 44, '#111');
    centre(g, 'REQUIRED', x + W / 2, y + 290, '800', CONDENSED, W - pad * 3, 40, '#111');
    centre(g, 'FROSTPEAK ROAD AUTHORITY', x + W / 2, y + 326, '600', CONDENSED, W - pad * 3, 16, '#111');
  }
  // 6: Ice festival.
  {
    const [x, y] = at(6);
    const bg = g.createRadialGradient(x + W / 2, y + 140, 10, x + W / 2, y + 140, 220);
    bg.addColorStop(0, '#bfefff'); bg.addColorStop(1, '#1b3f8a');
    g.fillStyle = bg; g.fillRect(x, y, W, H);
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const cx = x + W / 2, cy = y + 140;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80); g.stroke();
      for (const r of [40, 62]) {
        const bx = cx + Math.cos(a) * r, by = cy + Math.sin(a) * r;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 0.7) * 18, by + Math.sin(a + 0.7) * 18);
        g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.7) * 18, by + Math.sin(a - 0.7) * 18); g.stroke();
      }
    }
    g.lineCap = 'butt';
    centre(g, 'ICE FESTIVAL', x + W / 2, y + 268, '800', CONDENSED, W - pad * 2, 50, '#ffffff');
    centre(g, 'SCULPTURES · SKATING · LIGHTS', x + W / 2, y + 306, '700', CONDENSED, W - pad * 2, 18, '#dff6ff');
    centre(g, 'FROZEN LAKE · ALL WEEKEND', x + W / 2, y + 334, '600', CONDENSED, W - pad * 2, 18, '#dff6ff');
  }
  // 7: Gig poster.
  {
    const [x, y] = at(7);
    g.fillStyle = '#d8342c'; g.fillRect(x, y, W, H);
    g.fillStyle = '#111';
    for (let k = 0; k < 5; k++) g.fillRect(x + 30 + k * 42, y + 80 + (k % 2) * 30, 26, 160 - (k % 2) * 30);
    centre(g, 'THE GLACIERS', x + W / 2, y + 42, '800', CONDENSED, W - pad * 2, 52, '#111');
    centre(g, 'LIVE', x + W / 2, y + 282, '900', BLOCK, W - pad * 2, 44, '#fff3d6');
    centre(g, 'PINE HALL · SAT 20 DEC', x + W / 2, y + 326, '700', CONDENSED, W - pad * 2, 22, '#111');
  }
  for (let i = 0; i < POSTERS; i++) wear(g, i * W, 0, W, H, rng, 1);
}

function drawBanners(g: G): void {
  const W = 2048, H = 256;
  // 0: Apex Rush · Frostpeak Pass, chequered ends.
  {
    const y = 360;
    g.fillStyle = '#101216'; g.fillRect(0, y, W, H);
    for (const x0 of [0, W - 256]) {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        g.fillStyle = (i + j) % 2 ? '#ffffff' : '#101216';
        g.fillRect(x0 + i * 32, y + j * 32, 32, 32);
      }
    }
    g.fillStyle = '#ffb21a'; g.fillRect(256, y + 20, W - 512, 10); g.fillRect(256, y + H - 30, W - 512, 10);
    centre(g, 'APEX RUSH  ·  FROSTPEAK PASS', W / 2, y + H / 2 + 4, 'italic 800', CONDENSED, W - 640, 150, '#ffffff');
  }
  // 1: A made-up tyre maker.
  {
    const y = 616;
    const bg = g.createLinearGradient(0, y, 0, y + H);
    bg.addColorStop(0, '#1b4fbf'); bg.addColorStop(1, '#0d2d78');
    g.fillStyle = bg; g.fillRect(0, y, W, H);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(170, y + H / 2, 92, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0d2d78';
    g.beginPath(); g.arc(170, y + H / 2, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    for (let k = 0; k < 12; k++) { g.save(); g.translate(170, y + H / 2); g.rotate((k * Math.PI) / 6); g.fillRect(64, -6, 26, 12); g.restore(); }
    centre(g, 'KALDO TYRES', 860, y + H / 2 + 4, 'italic 800', CONDENSED, 1100, 160, '#ffffff');
    centre(g, 'GRIP ON ICE', 1700, y + H / 2 + 4, '700', CONDENSED, 560, 96, '#8fd0ff');
  }
  // 2: Welcome to the village.
  {
    const y = 872;
    g.fillStyle = '#7d1d22'; g.fillRect(0, y, W, H);
    g.fillStyle = '#e9c77a'; g.fillRect(0, y + 14, W, 6); g.fillRect(0, y + H - 20, W, 6);
    for (let k = 0; k < 2; k++) {
      const cx = k ? W - 150 : 150;
      g.fillStyle = '#1f5a34';
      g.beginPath(); g.moveTo(cx, y + 40); g.lineTo(cx - 70, y + 200); g.lineTo(cx + 70, y + 200); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(cx, y + 40); g.lineTo(cx - 24, y + 95); g.lineTo(cx + 24, y + 95); g.fill();
    }
    centre(g, 'WELCOME TO FROSTPEAK VILLAGE', W / 2, y + H / 2 + 4, '800', CONDENSED, W - 460, 140, '#fff3dc');
  }
}

/** Spray-painted tag: bubble letters with an outline, a fill gradient, highlights, drips and overspray. */
function drawTags(g: G, rng: Rng): void {
  const words: [string, string, string, string][] = [
    ['FROST', '#3fd0ff', '#1a2cff', '#101010'],
    ['RUSH', '#ff5fb0', '#ff2a2a', '#ffffff'],
    ['SLIDE', '#b6ff3a', '#18a83a', '#141414'],
    ['APEX', '#ffd21a', '#ff7a00', '#1a1030'],
  ];
  words.forEach(([word, c1, c2, line], i) => {
    const x0 = (i % 2) * 1024, y0 = 1128 + Math.floor(i / 2) * 460;
    const cx = x0 + 512, cy = y0 + 230;
    g.save();
    g.beginPath(); g.rect(x0, y0, 1024, 460); g.clip();
    g.translate(cx, cy);
    g.rotate(rng.range(-0.08, 0.05));
    g.transform(1, 0, rng.range(-0.25, -0.1), 1, 0, 0);
    const px = fitText(g, word, 'italic 800', CONDENSED, 860, 330);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // Overspray cloud.
    g.shadowColor = c2 + '66'; g.shadowBlur = 22;
    g.lineJoin = 'round';
    g.strokeStyle = line; g.lineWidth = px * 0.16;
    g.strokeText(word, 0, 0);
    g.shadowBlur = 0;
    // 3D drop.
    g.fillStyle = line;
    g.fillText(word, 14, 14);
    // Fill gradient.
    const fill = g.createLinearGradient(0, -px / 2, 0, px / 2);
    fill.addColorStop(0, c1); fill.addColorStop(1, c2);
    g.fillStyle = fill;
    g.fillText(word, 0, 0);
    // Highlights: a white sheen band clipped to the letters is hard here; short white strokes on top do the job.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fillRect(-500, -px * 0.36, 1000, px * 0.1);
    g.globalCompositeOperation = 'source-over';
    // Drips under the letters.
    g.fillStyle = c2;
    const tw = g.measureText(word).width;
    for (let k = 0; k < 9; k++) {
      const dx = rng.range(-tw / 2, tw / 2);
      const len = rng.range(20, 110);
      g.fillRect(dx, px * 0.3, 6, len);
      g.beginPath(); g.arc(dx + 3, px * 0.3 + len, 5, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    // A small throw-up signature and a star.
    g.save();
    g.font = `italic 700 46px ${CONDENSED}`;
    g.fillStyle = line === '#ffffff' ? '#ffffff' : '#f2f2f2';
    g.textAlign = 'left';
    g.fillText(['k.l', 'ZEN', 'mox', 'TRK'][i]!, x0 + 760, y0 + 420);
    g.restore();
  });
}

let cached: { tex: THREE.CanvasTexture; users: number } | null = null;

/** The atlas, shared by every race on this page while one uses it. Redrawn once the fonts have loaded. */
export function galleryArtTexture(): THREE.CanvasTexture {
  if (cached) {
    cached.users++;
    return cached.tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ART_SIZE;
  const g = canvas.getContext('2d')!;
  const draw = (): void => {
    g.clearRect(0, 0, ART_SIZE, ART_SIZE);
    drawPosters(g, new Rng(31));
    drawBanners(g);
    drawTags(g, new Rng(97));
  };
  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const entry = { tex, users: 1 };
  cached = entry;
  void Promise.all([
    document.fonts.load(`800 40px "Barlow Condensed"`),
    document.fonts.load(`italic 800 40px "Barlow Condensed"`),
    document.fonts.load(`900 40px Orbitron`),
  ]).then(() => {
    if (cached !== entry) return;
    draw();
    tex.needsUpdate = true;
  });
  const dispose = tex.dispose.bind(tex);
  tex.dispose = () => {
    if (--entry.users > 0) return;
    if (cached === entry) cached = null;
    dispose();
  };
  return tex;
}
