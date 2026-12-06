import { countStars, LEVELS, type LevelDef } from '@apex/shared';
import { h, hexColor, svgEl } from './dom';
import { avatarHtml } from './helmet';
import { ICONS } from './icons';

/**
 * Campaign map: the 30 levels as a glowing route across a made-up region, west to east in six districts (one per
 * rival). The land, its district borders and the sea are drawn once into a canvas (cached); the route is SVG over
 * it, lit as far as the player has got; the levels are buttons on top (focus, keyboard navigation, clicks). Rival
 * levels are boss pins in the rival's colour, and a white pin with the player's portrait marks the next level.
 */
export const MAP_W = 1600;
export const MAP_H = 900;

/** Level positions in map units (west to east, a district every five levels; the fifth is the rival). */
const NODES: [number, number][] = [
  [170, 700], [255, 615], [215, 520], [305, 450], [405, 505],
  [485, 595], [570, 680], [670, 640], [715, 550], [640, 465],
  [610, 375], [690, 295], [790, 330], [830, 420], [910, 475],
  [985, 565], [1065, 655], [1165, 620], [1190, 520], [1110, 440],
  [1085, 345], [1155, 265], [1255, 300], [1295, 390], [1385, 435],
  [1470, 365], [1430, 270], [1345, 205], [1425, 140], [1515, 190],
];

/** District names and where they're written (open land, clear of the route and the rival names). */
const DISTRICTS: [string, number, number][] = [
  ['Pine Valley', 330, 770], ['Harbour Lights', 560, 790], ['Old Quarter', 770, 215], ['Sunset Coast', 1050, 775], ['Glass Heights', 1330, 530], ['Apex Summit', 1270, 110],
];

/** A smooth path through the points (Catmull-Rom as cubic Béziers). */
function routePath(pts: [number, number][]): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

let background: string | null = null;

/** The land, borders, coast and sea (map units / 2 per pixel, drawn once per page). */
function mapBackground(): string {
  if (background) return background;
  const S = 2;
  const W = MAP_W / S;
  const H = MAP_H / S;
  const n = W * H;
  const land = new Uint8Array(n);
  const county = new Int16Array(n);
  const wave = (x: number, y: number): number =>
    0.09 * Math.sin(x * 0.011 + 1.3) + 0.07 * Math.sin(y * 0.017 + x * 0.006) + 0.05 * Math.sin(x * 0.031 - y * 0.023) + 0.03 * Math.sin(x * 0.07 + y * 0.05);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = i * S;
      const y = j * S;
      const k = j * W + i;
      // Borders wiggle like real ones: the point is pushed around before the nearest level is found.
      const jx = x + 26 * Math.sin(y * 0.021 + x * 0.004) + 12 * Math.sin(y * 0.063 + 2);
      const jy = y + 26 * Math.sin(x * 0.019 + 1) + 12 * Math.sin(x * 0.057 + y * 0.01);
      let best = 0;
      let bd = Infinity;
      for (let q = 0; q < NODES.length; q++) {
        const dx = NODES[q]![0] - jx;
        const dy = NODES[q]![1] - jy;
        const dd = dx * dx + dy * dy;
        if (dd < bd) {
          bd = dd;
          best = q;
        }
      }
      county[k] = best;
      const ex = (x - 845) / 800;
      const ey = (y - 455) / 420;
      const r = ex * ex + ey * ey;
      const bay = Math.hypot(x - 1290, y - 860) < 150 || Math.hypot(x - 820, y - 930) < 140 || Math.hypot(x - 60, y - 90) < 190;
      // Always land under the route (within ~80 units of a level).
      land[k] = (r < 1 + wave(x, y) && !bay) || bd < 80 * 80 ? 1 : 0;
    }
  }
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const px = img.data;
  const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i;
      let r: number, gg: number, b: number;
      if (!land[k]) {
        // Sea: deep blue with a faint chart grid.
        const grid = (i * S) % 50 < S || (j * S) % 50 < S;
        r = 5;
        gg = 16;
        b = 30;
        if (grid) {
          r += 8;
          gg += 18;
          b += 30;
        }
      } else {
        const dist = Math.floor(county[k]! / 5);
        r = 14 + (dist % 2) * 3;
        gg = 34 + (dist % 3) * 3;
        b = 58 + (dist % 2) * 6;
        let coast = false;
        let dBorder = false;
        let cBorder = false;
        for (const [di, dj] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
          const o = at(i + di, j + dj);
          if (o < 0) continue;
          if (!land[o]) coast = true;
          else if (Math.floor(county[o]! / 5) !== dist) dBorder = true;
          else if (county[o] !== county[k]) cBorder = true;
        }
        if (coast) {
          r = 110;
          gg = 190;
          b = 255;
        } else if (dBorder) {
          r = 92;
          gg = 150;
          b = 210;
        } else if (cBorder) {
          r = 40;
          gg = 72;
          b = 108;
        }
      }
      px[k * 4] = r;
      px[k * 4 + 1] = gg;
      px[k * 4 + 2] = b;
      px[k * 4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // District names, spread out in light capitals.
  g.textAlign = 'center';
  g.fillStyle = 'rgba(150, 200, 255, 0.42)';
  g.font = '600 13px "Barlow Condensed", sans-serif';
  for (const [name, x, y] of DISTRICTS) g.fillText(name.toUpperCase().split('').join(String.fromCharCode(8202)), x / S, y / S);
  background = c.toDataURL();
  return background;
}

export interface MapOptions {
  stars: number[];
  passed: boolean[];
  unlocked(level: number): boolean;
  selected: number;
  /** The next level to play (gets the player's pin). */
  next: number;
  trackColor(def: LevelDef): string;
  /** The player's profile picture. */
  avatar: number;
}

/** The map element; level buttons carry `data-level`. */
export function campaignMap(o: MapOptions): HTMLElement {
  const svgNs = 'http://www.w3.org/2000/svg';
  const all = routePath(NODES);
  const lit = routePath(NODES.slice(0, o.next));
  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', `0 0 ${MAP_W} ${MAP_H}`);
  svg.setAttribute('class', 'cmap-route');
  svg.innerHTML = `<defs><filter id="cmapGlow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs>
<path d="${all}" class="r-dim"/>
<path d="${lit}" class="r-glow" filter="url(#cmapGlow)"/>
<path d="${lit}" class="r-lit"/>
<path d="${lit}" class="r-flow"/>`;
  const nodes = h('div', { class: 'cmap-nodes' });
  for (const def of LEVELS) {
    const [x, y] = NODES[def.level - 1]!;
    const open = o.unlocked(def.level);
    const done = o.passed[def.level - 1] === true;
    const n = countStars(o.stars[def.level - 1] ?? 0);
    const cls = `cnode${def.rival ? ' boss' : ''}${open ? '' : ' locked'}${done ? ' done' : ''}${def.level === o.next ? ' next' : ''}${def.level === o.selected ? ' sel' : ''}`;
    const style = `left:${(x / MAP_W) * 100}%;top:${(y / MAP_H) * 100}%;--tc:${o.trackColor(def)}${def.rival ? `;--rc:${hexColor(def.rival.color)}` : ''}`;
    const btn = h('button', { class: cls, style, 'data-nav': true, 'data-level': String(def.level), 'data-autofocus': def.level === o.selected, 'aria-label': `Level ${def.level}${def.rival ? `, rival ${def.rival.name}` : ''}` },
      def.rival
        ? h('span', { class: 'cn-pin' }, svgEl(open ? ICONS.skull : ICONS.lock))
        : h('span', { class: 'cn-dot' }, open ? String(def.level) : svgEl(ICONS.lock)),
      open ? h('span', { class: 'cn-stars' }, [0, 1, 2].map((i) => h('i', { class: i < n ? 'on' : '' }))) : null,
      def.rival ? h('span', { class: 'cn-name' }, def.rival.name) : null,
    );
    nodes.append(btn);
  }
  // The player's pin over the next level.
  const [px, py] = NODES[o.next - 1]!;
  const pin = h('div', { class: `cmap-me${LEVELS[o.next - 1]?.rival ? ' over-boss' : ''}`, style: `left:${(px / MAP_W) * 100}%;top:${(py / MAP_H) * 100}%` }, h('div', { class: 'cm-head', html: avatarHtml(o.avatar) }));
  return h('div', { class: 'cmap-wrap' }, h('div', { class: 'cmap', style: `background-image:url(${mapBackground()})` }, svg, nodes, pin));
}
