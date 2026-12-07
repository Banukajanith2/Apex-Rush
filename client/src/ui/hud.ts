import { createSample, sampleTrack, SLINGSHOT_TIME, SPEEDO_SCALE, type Racer, type RaceSession, type Track } from '@apex/shared';
import { fmtTime, h, hexColor, ordinal, svgEl } from './dom';
import { ICONS } from './icons';
import { gearAt, gearCount } from '../audio/carSounds';

export interface HudOptions {
  title: string;
  subtitle: string;
  showCoins: boolean;
  showPosition: boolean;
}

const S = createSample();
/** The speed dial's end stop and where its red ticks start (km/h). */
/** Countdown metals (light top, main, horizon line, base, glow): brushed silver for the numbers, amber for GO. */
const COUNT_METAL: Record<'num' | 'go', [string, string, string, string, string]> = {
  num: ['#ffffff', '#e8ecf1', '#7d8792', '#c9d0d8', 'rgba(255,255,255,0.28)'],
  go: ['#fff1c2', '#ffb21a', '#8a5200', '#e09400', 'rgba(255,178,26,0.45)'],
};

/**
 * One countdown word drawn on a canvas: brushed metal (silver numbers, amber GO with a faint chequer) with a sharp
 * horizon line, a fine dark edge, a soft shadow and glow, and a slim shine that sweeps across (redrawn for 0.55 s).
 * Canvas, not CSS: background-clip text under filters rendered the fill dim in Chrome.
 */
function countdownCanvas(text: string, go: boolean): HTMLCanvasElement {
  const [light, main, line, base0, glow] = COUNT_METAL[go ? 'go' : 'num'];
  const k = 2;
  const px = (go ? 180 : 160) * k;
  const font = `italic 900 ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  g.font = font;
  const m = g.measureText(text);
  const asc = m.actualBoundingBoxAscent || px * 0.72;
  const pad = 34 * k;
  c.width = Math.ceil(m.width + pad * 2 + px * 0.12);
  c.height = Math.ceil(asc + pad * 2);
  c.style.width = `${c.width / k}px`;
  c.style.height = `${c.height / k}px`;
  const x = pad;
  const base = pad + asc;
  const top = pad;
  // The glyph's fill and texture on their own layer (clipped to the glyph with source-atop).
  const layer = document.createElement('canvas');
  layer.width = c.width;
  layer.height = c.height;
  const l = layer.getContext('2d')!;
  let tex: CanvasPattern | null = null;
  {
    const t = document.createElement('canvas');
    const n = go ? 20 * k : 64 * k;
    t.width = n * (go ? 2 : 1);
    t.height = go ? n * 2 : 24 * k;
    const tg = t.getContext('2d')!;
    if (go) {
      tg.fillStyle = 'rgba(0,0,0,0.12)';
      tg.fillRect(0, 0, n, n);
      tg.fillRect(n, n, n, n);
    } else {
      // Brushed metal: fine horizontal hairlines of varying strength.
      for (let y = 0; y < t.height; y++) {
        const a = 0.03 + 0.05 * Math.abs(Math.sin(y * 12.9898 + 4.1) * 43758.5453 % 1);
        tg.fillStyle = y % 2 ? `rgba(0,0,0,${a.toFixed(3)})` : `rgba(255,255,255,${(a * 0.8).toFixed(3)})`;
        tg.fillRect(0, y, t.width, 1);
      }
    }
    tex = g.createPattern(t, 'repeat');
  }
  const draw = (shine: number): void => {
    l.clearRect(0, 0, layer.width, layer.height);
    l.font = font;
    const gr = l.createLinearGradient(0, top, 0, base);
    gr.addColorStop(0, light);
    gr.addColorStop(0.48, main);
    gr.addColorStop(0.5, line);
    gr.addColorStop(0.56, base0);
    gr.addColorStop(1, main);
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = gr;
    l.fillText(text, x, base);
    l.globalCompositeOperation = 'source-atop';
    if (tex) {
      l.fillStyle = tex;
      l.fillRect(0, 0, layer.width, layer.height);
    }
    if (shine > -1 && shine < 2) {
      // A slanted white band crossing left to right.
      const sx = -0.3 * c.width + shine * c.width * 1.3;
      const sg = l.createLinearGradient(sx, 0, sx + c.height * 0.22, c.height * 0.3);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.6)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      l.fillStyle = sg;
      l.fillRect(0, 0, layer.width, layer.height);
    }
    g.clearRect(0, 0, c.width, c.height);
    g.font = font;
    g.lineJoin = 'round';
    // Soft glow and a drop shadow, a fine dark edge, then the textured fill.
    g.save();
    g.shadowColor = glow;
    g.shadowBlur = 26 * k;
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillText(text, x, base + 5 * k);
    g.shadowColor = 'rgba(0,0,0,0.55)';
    g.shadowBlur = 10 * k;
    g.shadowOffsetY = 4 * k;
    g.fillText(text, x, base);
    g.restore();
    g.lineWidth = 2.5 * k;
    g.strokeStyle = 'rgba(10,12,16,0.75)';
    g.strokeText(text, x, base);
    g.drawImage(layer, 0, 0);
  };
  draw(-2);
  const t0 = performance.now() + 110;
  const step = (now: number): void => {
    const p = (now - t0) / 550;
    draw(p < 0 ? -2 : p);
    if (p < 1.05 && c.isConnected !== false) requestAnimationFrame(step);
    else draw(-2);
  };
  requestAnimationFrame(step);
  return c;
}

const DIAL_MAX = 320;
const DIAL_RED = 260;

export class Hud {
  /** Online races: this player's connection to the host. */
  private readonly net = h('div', { class: 'hud-net panel', hidden: true });
  readonly root: HTMLElement;
  private readonly pos: HTMLElement;
  private readonly posOf: HTMLElement;
  private readonly lap: HTMLElement;
  private readonly time: HTMLElement;
  private readonly best: HTMLElement;
  private readonly speed: HTMLElement;
  private readonly nitroCells: SVGPathElement[] = [];
  private readonly gauge: HTMLElement;
  /** Speed dial: the arc that fills with speed, its glowing tip and the tick marks it lights. */
  private readonly speedArc: SVGPathElement;
  private readonly speedTip: SVGGElement;
  private readonly ticks: SVGLineElement[] = [];
  private lastTicks = -1;
  private shownSpeed = 0;
  /** Seconds since GO: the dial's needle sweeps to the end stop and back once (ignition). */
  private sinceGo = -1;
  /** Gear badge in the dial: N standing still, R reversing, else the gear the engine sound plays (same splits). */
  private readonly gearEl: HTMLElement;
  private gear = 0;
  private lastBest = NaN;
  /** Slipstream chip above the speedometer: fills with the draft, reads SLINGSHOT while that lasts. */
  private readonly draftChip: HTMLElement;
  private readonly draftFill: HTMLElement;
  private readonly draftLabel: HTMLElement;
  private readonly lapNow: HTMLElement;
  private readonly bestEl: HTMLElement;
  private lastCells = -1;
  private readonly coins: HTMLElement;
  private readonly markers: HTMLElement[] = [];
  private readonly dots: SVGCircleElement[] = [];
  /** Round heading-up minimap: the world group turns and slides under the player's arrow; the bezel carries north. */
  private readonly mapWorld: SVGGElement;
  private readonly mapBezel: SVGGElement;
  private readonly mapNorth: SVGGElement;
  private readonly mapMe: SVGPathElement;
  /** Start/finish line: a chequered bar across the road, drawn at a fixed screen size. */
  private readonly mapFinish: SVGGElement;
  private readonly finishAt: { x: number; z: number; tx: number; tz: number };
  private mapRot = NaN;
  private mapZoom = 240;
  private meColor = '';
  private readonly center: HTMLElement;
  private readonly toasts: HTMLElement;
  /** Left-side cards for opponents who crossed the line before the player. */
  private readonly finishers = h('div', { class: 'hud-finishers' });
  private readonly prompt: HTMLElement;
  private readonly fps: HTMLElement;
  private lastPos = 0;
  /** The HUD panels stay hidden through the countdown and unroll at GO (see `.hud.rolled` / `.hud.unroll`). */
  private rolled = true;
  private fpsAcc = 0;
  private fpsN = 0;
  showFps = false;

  constructor(private readonly session: RaceSession, opts: HudOptions) {
    const s = session;
    const track = s.track;
    const bar = h('div', { class: 'hud-progress' }, h('div', { class: 'hud-progress-track' }));
    for (let l = 1; l < s.config.laps; l++) bar.firstElementChild!.append(h('i', { class: 'lap-tick', style: `left:${(l / s.config.laps) * 100}%` }));
    s.racers.forEach((r) => {
      const m = h('div', { class: `hud-marker${r.config.kind === 'human' ? ' me' : ''}`, style: `--c:${hexColor(r.config.color)}` });
      this.markers.push(m);
      bar.firstElementChild!.append(m);
    });
    bar.firstElementChild!.append(h('i', { class: 'finish-flag' }, svgEl(ICONS.flag)));

    this.pos = h('span', { class: 'hud-pos-n' }, '1');
    this.posOf = h('span', { class: 'hud-pos-of' }, `/${s.racers.length}`);
    this.coins = h('span', null, '0');
    this.lap = h('div', { class: 'hud-lap' });
    this.time = h('div', { class: 'hud-time' });
    this.best = h('div', { class: 'hud-best' });
    this.speed = h('div', { class: 'hud-speed-n' }, '0');
    this.lapNow = h('span', null, '0:00.000');
    this.bestEl = h('span', null, '--:--.---');
    this.center = h('div', { class: 'hud-center' });
    this.toasts = h('div', { class: 'hud-toasts' });
    this.prompt = h('div', { class: 'hud-prompt' });
    this.fps = h('div', { class: 'hud-fps' });

    // Round minimap (heading-up): the track path in metres inside a group that is moved, turned and scaled every frame.
    const NS = 'http://www.w3.org/2000/svg';
    const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element): SVGElementTagNameMap[K] => {
      const e = document.createElementNS(NS, tag);
      for (const [a, v] of Object.entries(attrs)) e.setAttribute(a, String(v));
      parent?.append(e);
      return e;
    };
    const pts: string[] = [];
    for (let d = 0; d < track.length; d += 10) {
      sampleTrack(track, d, S);
      pts.push(`${pts.length ? 'L' : 'M'}${S.px.toFixed(1)} ${S.pz.toFixed(1)}`);
    }
    const path = pts.join(' ') + 'Z';
    const map = el('svg', { viewBox: '-100 -100 200 200', class: 'hud-map' });
    const defs = el('defs', {}, map);
    defs.innerHTML = `<clipPath id="mapClip"><circle r="91"/></clipPath>
      <radialGradient id="mapFace"><stop offset="0" stop-color="#1b2a33" stop-opacity="0.78"/><stop offset="1" stop-color="#091015" stop-opacity="0.9"/></radialGradient>
      <radialGradient id="mapView" cx="0.5" cy="1" r="1"><stop offset="0" stop-color="#8fe6ff" stop-opacity="0.28"/><stop offset="1" stop-color="#8fe6ff" stop-opacity="0"/></radialGradient>`;
    el('circle', { r: 92, fill: 'url(#mapFace)', class: 'map-face' }, map);
    const inner = el('g', { 'clip-path': 'url(#mapClip)' }, map);
    // Range rings, then the player's view cone, both fixed to the screen.
    el('circle', { r: 30, class: 'map-range' }, inner);
    el('circle', { r: 60, class: 'map-range' }, inner);
    el('path', { d: 'M0 0 L-44 -86 A96 96 0 0 1 44 -86 Z', fill: 'url(#mapView)', class: 'map-cone' }, inner);
    this.mapWorld = el('g', { class: 'map-world' }, inner);
    el('path', { d: path, class: 'map-outline' }, this.mapWorld);
    el('path', { d: path, class: 'map-road' }, this.mapWorld);
    sampleTrack(track, 0, S);
    // The start/finish line: a road-wide chequered bar across the track.
    this.finishAt = { x: S.px, z: S.pz, tx: S.tx, tz: S.tz };
    // Chequered bar, 2 x 6 squares, long side across the road (local y), outlined so it reads on the white road.
    this.mapFinish = el('g', { class: 'map-finish' }, inner);
    el('rect', { x: -4.6, y: -11.6, width: 9.2, height: 23.2, rx: 1.5, class: 'map-finish-edge' }, this.mapFinish);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) el('rect', { x: -4 + c * 4, y: -10.8 + r * 3.6, width: 4, height: 3.6, fill: (r + c) % 2 ? '#111' : '#fff' }, this.mapFinish);
    const dotLayer = el('g', {}, inner);
    s.racers.forEach((r) => {
      const c = el('circle', { r: 4.6, fill: hexColor(r.config.color), class: 'map-dot' }, dotLayer);
      this.dots.push(c);
    });
    this.mapMe = el('path', { d: 'M0 -9.5 L7.5 7.5 L0 3.6 L-7.5 7.5 Z', class: 'map-me' }, map);
    // Bezel: a ring of compass ticks turning with the map, N on top of the ring and kept upright.
    el('circle', { r: 95.5, class: 'map-ring' }, map);
    this.mapBezel = el('g', { class: 'map-bezel' }, map);
    for (let a = 0; a < 360; a += 10) {
      const major = a % 90 === 0;
      if (a === 0) continue;
      el('line', { x1: 0, y1: -92, x2: 0, y2: major ? -84 : -88, class: major ? 'map-tick major' : 'map-tick', transform: `rotate(${a})` }, this.mapBezel);
    }
    this.mapNorth = el('g', { class: 'map-north' }, map);
    el('circle', { r: 9.5 }, this.mapNorth);
    el('text', { y: 4.2 }, this.mapNorth).textContent = 'N';

    // Speed dial: a 270° arc from bottom left round to bottom right, filling with speed; nitro cells close the bottom gap.
    const R = 90;
    const pt = (deg: number, r: number): string => {
      const a = (deg * Math.PI) / 180;
      return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
    };
    const arc = (a0: number, a1: number, r: number): string => `M${pt(a0, r)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${pt(a1, r)}`;
    const dial = el('svg', { viewBox: '-110 -110 220 220', class: 'gauge-svg' });
    el('defs', {}, dial).innerHTML = `<radialGradient id="dialFace"><stop offset="0.55" stop-color="#101a20" stop-opacity="0.82"/><stop offset="1" stop-color="#060b0e" stop-opacity="0.92"/></radialGradient>
      <linearGradient id="dialArc" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#a8101c"/><stop offset="0.55" stop-color="#ff3b30"/><stop offset="1" stop-color="#ff9d8a"/></linearGradient>
      <radialGradient id="dialHeat"><stop offset="0.35" stop-color="#ff5a00" stop-opacity="0"/><stop offset="0.75" stop-color="#ff4a00" stop-opacity="0.22"/><stop offset="0.93" stop-color="#ff7a00" stop-opacity="0.55"/><stop offset="1" stop-color="#ffb000" stop-opacity="0.8"/></radialGradient>
      <linearGradient id="dialFire" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c81405"/><stop offset="0.45" stop-color="#ff5a00"><animate attributeName="offset" values="0.38;0.55;0.42;0.38" dur="0.7s" repeatCount="indefinite"/></stop><stop offset="0.8" stop-color="#ffb000"><animate attributeName="offset" values="0.8;0.7;0.86;0.8" dur="0.55s" repeatCount="indefinite"/></stop><stop offset="1" stop-color="#fff07a"/></linearGradient>`;
    el('circle', { r: 104, fill: 'url(#dialFace)', class: 'dial-face' }, dial);
    // Nitro heat: an orange glow creeping in from the edge, flickering while nitro burns.
    el('circle', { r: 104, fill: 'url(#dialHeat)', class: 'dial-heat' }, dial);
    el('circle', { r: 104, class: 'dial-rim' }, dial);
    el('path', { d: arc(135, 405, R), class: 'dial-track' }, dial);
    for (let v = 0; v <= DIAL_MAX; v += 10) {
      const a = 135 + (v / DIAL_MAX) * 270;
      const major = v % 40 === 0;
      const t = el('line', { x1: 0, y1: 0, x2: 0, y2: 0, class: `dial-tick${major ? ' major' : ''}${v >= DIAL_RED ? ' red' : ''}` }, dial);
      const [x1, y1] = pt(a, 70).split(' ');
      const [x2, y2] = pt(a, major ? 62 : 66).split(' ');
      t.setAttribute('x1', x1!); t.setAttribute('y1', y1!); t.setAttribute('x2', x2!); t.setAttribute('y2', y2!);
      this.ticks.push(t);
      if (v % 160 === 0) {
        const [lx, ly] = pt(a, 51).split(' ');
        el('text', { x: lx!, y: Number(ly) + 3.5, class: 'dial-num' }, dial).textContent = String(v);
      }
    }
    this.speedArc = el('path', { d: arc(135, 405, R), pathLength: 1, class: 'dial-speed' }, dial);
    this.speedTip = el('g', { class: 'dial-tip' }, dial);
    el('circle', { r: 9, class: 'dial-tip-glow' }, this.speedTip);
    el('circle', { r: 3.4, class: 'dial-tip-core' }, this.speedTip);
    // Nitro: a ring of 18 thick cells just inside the speed arc, over the same 270°, filling clockwise.
    const cells = el('g', { class: 'nitro-cells' }, dial);
    for (let i = 0; i < 18; i++) {
      const a0 = 135 + i * 15;
      const c = el('path', { d: arc(a0 + 1, a0 + 14, 78.5), style: `--i:${i}` }, cells);
      this.nitroCells.push(c);
    }
    const bolt = el('g', { class: 'dial-nitro', transform: 'translate(0 80)' }, dial);
    el('path', { d: 'M-4.5 -12 h9 l1.5 3 v15 a3 3 0 0 1 -3 3 h-6 a3 3 0 0 1 -3 -3 v-15 Z M-2.5 -16 h5 v4 h-5 Z' }, bolt);
    el('path', { d: 'M1 -6 L-3 1 H0 L-1 6 L3 -1 H0 Z', class: 'dial-nitro-bolt' }, bolt);
    // Embers rising inside the dial while nitro burns (CSS animation, staggered by --e).
    const embers = el('g', { class: 'dial-embers' }, dial);
    for (let i = 0; i < 10; i++) {
      const x = -52 + ((i * 37) % 104);
      el('circle', { cx: x, cy: 70 - ((i * 23) % 30), r: 1.2 + (i % 3) * 0.6, style: `--e:${i}` }, embers);
    }
    el('circle', { r: 104, class: 'dial-flash' }, dial);

    this.gearEl = h('span', { class: 'hud-gear' }, 'N');
    this.draftFill = h('i');
    this.draftLabel = h('span', null, 'Slipstream');
    this.draftChip = h('div', { class: 'hud-draft' }, this.draftLabel, h('b', null, this.draftFill));
    this.gauge = h('div', { class: 'hud-gauge' },
      this.draftChip,
      h('div', { class: 'gauge-main' }, dial, h('div', { class: 'hud-speed' }, this.speed, h('span', { class: 'hud-unit' }, 'KM/H'), this.gearEl)),
    );
    this.root = h(
      'div',
      { class: 'hud rolled' },
      // Panels with cut corners keep their own clip-path: a wrapper carries the position and the intro animation.
      opts.showPosition ? h('div', { class: 'hud-in-pos' }, h('div', { class: 'hud-pos panel' }, h('span', { class: 'label' }, 'POS'), this.pos, this.posOf)) : null,
      h('div', { class: 'hud-in-topc' }, h('div', { class: 'hud-topc' }, h('div', { class: 'hud-topc-row' }, this.lap, this.time, h('div', { class: 'hud-bestlap' }, h('span', { class: 'label' }, 'Best'), this.bestEl)), this.best, bar)),
      h('div', { class: 'hud-tr' },
        h('div', { class: 'hud-event panel' }, h('div', { class: 'hud-level' }, opts.title), h('div', { class: 'hud-sub' }, opts.subtitle)),
        opts.showCoins ? h('div', { class: 'hud-coins panel' }, svgEl(ICONS.coin, 'coin'), this.coins) : null,
        this.net,
      ),
      this.center,
      this.finishers,
      this.toasts,
      this.prompt,
      h('div', { class: 'hud-map-box' },
        h('div', { class: 'hud-map-wrap' }, map),
        h('div', { class: 'map-pill' }, h('span', { class: 'map-name' }, track.name), h('span', { class: 'label' }, 'Lap'), this.lapNow),
      ),
      this.gauge,
      this.fps,
    );
  }

  /** Online: show the ping to the host (ms), or 'host' for the host. Colour by quality. */
  /** Nitro fired: the speedometer jolts and the digits flash (restarts if it fires again mid-animation). */
  nitroKick(): void {
    const g = this.gauge;
    g.classList.remove('kick');
    void g.offsetWidth;
    g.classList.add('kick');
  }

  setNet(ping: number | null | 'host'): void {
    const el = this.net;
    el.hidden = false;
    if (ping === 'host') {
      el.className = 'hud-net panel good';
      el.replaceChildren(h('span', { class: 'label' }, 'Online'), h('b', null, 'Hosting'));
      return;
    }
    el.className = `hud-net panel ${ping == null ? 'bad' : ping < 80 ? 'good' : ping < 160 ? 'ok' : 'bad'}`;
    el.replaceChildren(h('span', { class: 'label' }, 'Ping'), h('b', null, ping == null ? '…' : `${Math.round(ping)} ms`));
  }

  /** Turns and slides the round minimap so the viewed car sits in the centre, heading up; zooms out with speed. */
  private updateMap(dt: number, viewR: Racer): void {
    const s = this.session;
    sampleTrack(s.track, viewR.car.s, S);
    const px = S.px + S.rx * viewR.car.d, pz = S.pz + S.rz * viewR.car.d;
    // Heading: the road's direction turned by the car's heading relative to it (going backwards: flip).
    const yo = viewR.car.yawOffset;
    let fx = S.tx * Math.cos(yo) + S.rx * Math.sin(yo);
    let fz = S.tz * Math.cos(yo) + S.rz * Math.sin(yo);
    if (viewR.car.v < -1) { fx = -fx; fz = -fz; }
    const target = -Math.PI / 2 - Math.atan2(fz, fx);
    const k = 1 - Math.exp(-dt * 5);
    if (Number.isNaN(this.mapRot)) this.mapRot = target;
    else this.mapRot += Math.atan2(Math.sin(target - this.mapRot), Math.cos(target - this.mapRot)) * k;
    this.mapZoom += (230 + Math.max(0, viewR.car.v) * 2.6 - this.mapZoom) * (1 - Math.exp(-dt * 1.5));
    const rot = this.mapRot;
    const deg = (rot * 180) / Math.PI;
    const scale = 90 / this.mapZoom;
    this.mapWorld.setAttribute('transform', `scale(${scale.toFixed(4)}) rotate(${deg.toFixed(2)}) translate(${(-px).toFixed(1)} ${(-pz).toFixed(1)})`);
    this.mapBezel.setAttribute('transform', `rotate(${deg.toFixed(2)})`);
    // World north (-z) after the turn.
    const na = -Math.PI / 2 + rot;
    this.mapNorth.setAttribute('transform', `translate(${(Math.cos(na) * 86).toFixed(1)} ${(Math.sin(na) * 86).toFixed(1)})`);
    const col = hexColor(viewR.config.color);
    if (col !== this.meColor) {
      this.mapMe.setAttribute('fill', col);
      this.meColor = col;
    }
    const cr = Math.cos(rot), sr = Math.sin(rot);
    {
      const f = this.finishAt;
      const dx = f.x - px, dz = f.z - pz;
      const fx = (dx * cr - dz * sr) * scale, fy = (dx * sr + dz * cr) * scale;
      const ta = (Math.atan2(f.tx * sr + f.tz * cr, f.tx * cr - f.tz * sr) * 180) / Math.PI;
      this.mapFinish.setAttribute('transform', `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${ta.toFixed(1)})`);
      this.mapFinish.style.display = Math.hypot(fx, fy) < 100 ? '' : 'none';
    }
    s.racers.forEach((r, i) => {
      const dot = this.dots[i]!;
      // Finished bots leave the track (see RaceController): drop them from the map too. The viewed car is the arrow.
      const gone = r === viewR || r.left || (r.finished && (r.config.kind === 'bot' || r.config.netBot) && r.finishedFor > 3.5);
      dot.style.display = gone ? 'none' : '';
      if (gone) return;
      sampleTrack(s.track, r.car.s, S);
      const dx = S.px + S.rx * r.car.d - px, dz = S.pz + S.rz * r.car.d - pz;
      let x = (dx * cr - dz * sr) * scale, y = (dx * sr + dz * cr) * scale;
      const len = Math.hypot(x, y);
      // Out of range: pinned to the rim, so you still see where they are.
      const edge = len > 84;
      if (edge) { x *= 84 / len; y *= 84 / len; }
      dot.setAttribute('cx', x.toFixed(1));
      dot.setAttribute('cy', y.toFixed(1));
      dot.classList.toggle('edge', edge);
    });
  }

  /** The speed dial: the arc and its tip ease towards the speed; at GO the needle sweeps to the end stop and back. */
  private updateDial(dt: number, viewR: Racer): void {
    // Reversing reads as a positive speed too (the gear badge shows R).
    const kmh = Math.abs(viewR.car.v) * SPEEDO_SCALE;
    this.shownSpeed += (kmh - this.shownSpeed) * (1 - Math.exp(-dt * 14));
    let f = Math.min(1, this.shownSpeed / DIAL_MAX);
    if (this.sinceGo >= 0 && this.sinceGo < 1.3) {
      this.sinceGo += dt;
      const t = Math.min(1, this.sinceGo / 1.3);
      f = Math.max(f, Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7);
    }
    this.speedArc.style.strokeDashoffset = (1 - f).toFixed(4);
    const a = ((135 + f * 270) * Math.PI) / 180;
    this.speedTip.setAttribute('transform', `translate(${(Math.cos(a) * 90).toFixed(2)} ${(Math.sin(a) * 90).toFixed(2)})`);
    this.speedTip.style.opacity = f > 0.004 ? '' : '0';
    const lit = Math.floor((f * DIAL_MAX) / 10 + 0.0001);
    if (lit !== this.lastTicks) {
      this.ticks.forEach((t, i) => t.classList.toggle('on', i <= lit && f > 0.004));
      this.lastTicks = lit;
    }
    this.speed.textContent = String(Math.round(this.shownSpeed));
    this.updateGear(viewR);
  }

  private updateGear(viewR: Racer): void {
    const v = viewR.car.v;
    let g: number;
    if (this.session.phase === 'countdown' || Math.abs(v) < 0.5) g = 0;
    else if (v < 0) g = -1;
    else g = gearAt(v / Math.max(10, viewR.baseStats.topSpeed), gearCount(viewR.config.carId), Math.max(0, this.gear));
    if (g === this.gear) return;
    const up = g > this.gear && this.gear > 0;
    this.gear = g;
    const el = this.gearEl;
    el.textContent = g === 0 ? 'N' : g < 0 ? 'R' : String(g);
    el.classList.toggle('rev', g < 0);
    // A shift pops the badge (amber flash going up).
    el.classList.remove('shift', 'up');
    void el.offsetWidth;
    el.classList.add('shift');
    if (up) el.classList.add('up');
  }

  update(dt: number, local: Racer | null, focusCar: Racer, bestLap: number, ghostDelta: number | null): void {
    const s = this.session;
    if (this.rolled && s.phase !== 'countdown') {
      // GO: the top panels fly in from off screen, the speedometer runs an ignition sweep, and the minimap unrolls.
      this.rolled = false;
      this.root.classList.replace('rolled', 'unroll');
      this.sinceGo = 0;
    }
    const L = s.track.length;
    const total = s.config.laps * L;
    const viewR = local ?? focusCar;
    s.racers.forEach((r, i) => {
      const p = Math.max(0, Math.min(1, r.progress.unwrapped / total));
      this.markers[i]!.style.left = `${p * 100}%`;
    });
    this.updateMap(dt, viewR);
    this.updateDial(dt, viewR);
    if (viewR.position !== this.lastPos) {
      this.pos.textContent = ordinal(viewR.position).replace(/[A-Z]+$/, '');
      this.pos.dataset.suffix = ordinal(viewR.position).replace(/^\d+/, '');
      this.pos.parentElement?.classList.remove('bump');
      void this.pos.parentElement?.offsetWidth;
      this.pos.parentElement?.classList.add('bump');
      this.lastPos = viewR.position;
    }
    const lapN = Math.min(viewR.progress.lap + 1, s.config.laps);
    this.lap.innerHTML = `LAP<b>${lapN}/${s.config.laps}</b>`;
    const t = s.phase === 'countdown' ? 0 : viewR.finished ? viewR.finishTime : s.raceTime;
    this.time.textContent = fmtTime(t);
    const cur = s.phase === 'countdown' ? 0 : s.raceTime - viewR.lapStartTime;
    if (ghostDelta !== null) {
      this.best.innerHTML = `<span class="${ghostDelta <= 0 ? 'ahead' : 'behind'}">${ghostDelta <= 0 ? '-' : '+'}${Math.abs(ghostDelta).toFixed(2)}</span> VS GHOST`;
    } else {
      this.best.textContent = '';
    }
    this.lapNow.textContent = fmtTime(cur);
    if (bestLap !== this.lastBest) {
      // A new best lap: the time flashes in the top-centre panel.
      if (isFinite(this.lastBest) || isFinite(bestLap)) {
        this.bestEl.classList.remove('new');
        void this.bestEl.offsetWidth;
        if (isFinite(bestLap)) this.bestEl.classList.add('new');
      }
      this.lastBest = bestLap;
      this.bestEl.textContent = isFinite(bestLap) ? fmtTime(bestLap) : '--:--.---';
    }
    const n = viewR.car.nitro;
    const on = Math.round((n / 100) * this.nitroCells.length);
    if (on !== this.lastCells) {
      this.nitroCells.forEach((c, i) => c.classList.toggle('on', i < on));
      this.lastCells = on;
    }
    this.gauge.classList.toggle('active', viewR.car.nitroActive);
    const c = viewR.car;
    const sling = c.slingshot > 0;
    const tow = sling ? c.slingshot / SLINGSHOT_TIME : c.draft;
    this.draftChip.classList.toggle('on', c.draft > 0.12 || sling);
    this.draftChip.classList.toggle('sling', sling);
    this.draftFill.style.transform = `scaleX(${Math.min(1, tow).toFixed(3)})`;
    const label = sling ? 'Slingshot' : 'Slipstream';
    if (this.draftLabel.textContent !== label) this.draftLabel.textContent = label;
    this.gauge.classList.toggle('full', n >= 99);
    if (local) this.coins.textContent = String(local.coins);
    if (this.showFps) {
      this.fpsAcc += dt;
      this.fpsN++;
      if (this.fpsAcc > 0.5) {
        this.fps.textContent = `${Math.round(this.fpsN / this.fpsAcc)} FPS`;
        this.fpsAcc = 0;
        this.fpsN = 0;
      }
    }
    this.fps.style.display = this.showFps ? '' : 'none';
  }

  /**
   * 3, 2, 1, GO in the start lights' colours (red, orange, amber, green): chrome-gradient letters with a carbon weave
   * (GO: a chequered flag) and a shine sweep, with speed streaks.
   */
  countdown(text: string, go = false): void {
    const streaks = Array.from({ length: 8 }, (_, i) => h('i', { style: `--i:${i}` }));
    const el = h(
      'div',
      { class: `hud-count ${go ? 'go' : `c${text}`}` },
      h('span', { class: 'cd-streaks' }, ...streaks),
      h('span', { class: 'cd-txt' }, countdownCanvas(text, go)),
    );
    this.center.replaceChildren(el);
    setTimeout(() => el.remove(), go ? 1250 : 950);
  }

  /** A short message under the position panel. Toasts with the same `key` update one message instead of stacking. */
  toast(text: string, kind: 'good' | 'info' | 'warn' = 'info', key?: string): void {
    const live = key ? this.keyed.get(key) : undefined;
    if (live && live.isConnected && !live.classList.contains('out')) {
      live.textContent = text;
      this.toastTimers(live, key);
      return;
    }
    const el = h('div', { class: `hud-toast ${kind}` }, text);
    this.toasts.prepend(el);
    while (this.toasts.children.length > 3) this.toasts.lastElementChild!.remove();
    if (key) this.keyed.set(key, el);
    this.toastTimers(el, key);
  }
  private readonly keyed = new Map<string, HTMLElement>();
  private toastTimers(el: HTMLElement, key?: string): void {
    const n = String(Number(el.dataset.n ?? 0) + 1);
    el.dataset.n = n; // only the latest timers act
    setTimeout(() => el.dataset.n === n && el.classList.add('out'), 1600);
    setTimeout(() => {
      if (el.dataset.n !== n) return;
      el.remove();
      if (key && this.keyed.get(key) === el) this.keyed.delete(key);
    }, 2100);
  }

  /** An opponent finished: name, place and time stay on the left until the race ends. */
  finisher(name: string, color: number, position: number, time: number): void {
    this.finishers.append(
      h('div', { class: 'hud-fin panel', style: `--c:${hexColor(color)}` },
        h('div', { class: 'hud-fin-top' }, h('i', { class: 'hud-fin-dot' }), h('span', { class: 'hud-fin-name' }, name), h('span', { class: 'hud-fin-pos' }, `${ordinal(position)} place`)),
        h('div', { class: 'hud-fin-time' }, fmtTime(time)),
      ),
    );
  }

  /** Tutorial prompt with key caps, e.g. promptKeys(['A','D'], 'Steer'). */
  showPrompt(keys: string[], text: string): void {
    this.prompt.replaceChildren(h('div', { class: 'prompt-box' }, h('div', { class: 'keys' }, keys.map((k) => h('kbd', null, k))), h('div', null, text)));
    this.prompt.classList.add('show');
  }

  hidePrompt(): void {
    this.prompt.classList.remove('show');
  }

  banner(title: string, sub = ''): void {
    this.center.replaceChildren(h('div', { class: 'hud-banner' }, h('div', { class: 'big' }, title), sub ? h('div', { class: 'small' }, sub) : null));
  }

  clearCenter(): void {
    this.center.replaceChildren();
  }

  setTrackTitle(_t: Track): void {}
}
