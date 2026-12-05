import { createSample, sampleTrack, SLINGSHOT_TIME, SPEEDO_SCALE, type Racer, type RaceSession, type Track } from '@apex/shared';
import { fmtTime, h, hexColor, ordinal, svgEl } from './dom';
import { ICONS } from './icons';

export interface HudOptions {
  title: string;
  subtitle: string;
  showCoins: boolean;
  showPosition: boolean;
}

const S = createSample();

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
  private readonly nitroCells: HTMLElement[] = [];
  private readonly gauge: HTMLElement;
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
  private readonly center: HTMLElement;
  private readonly toasts: HTMLElement;
  /** Left-side cards for opponents who crossed the line before the player. */
  private readonly finishers = h('div', { class: 'hud-finishers' });
  private readonly prompt: HTMLElement;
  private readonly fps: HTMLElement;
  private readonly mapScale: { minX: number; minZ: number; k: number };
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
    const cells = h('div', { class: 'nitro-cells' });
    for (let i = 0; i < 18; i++) {
      // --i staggers the ignition sweep at GO (styles.css, .hud.unroll .nitro-cells i).
      const c = h('i', { style: `--i:${i}` });
      this.nitroCells.push(c);
      cells.append(c);
    }
    this.lapNow = h('span', null, '0:00.000');
    this.bestEl = h('span', null, '--:--.---');
    this.center = h('div', { class: 'hud-center' });
    this.toasts = h('div', { class: 'hud-toasts' });
    this.prompt = h('div', { class: 'hud-prompt' });
    this.fps = h('div', { class: 'hud-fps' });

    // Minimap.
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    const pts: [number, number][] = [];
    for (let d = 0; d < track.length; d += 12) {
      sampleTrack(track, d, S);
      pts.push([S.px, S.pz]);
      minX = Math.min(minX, S.px); maxX = Math.max(maxX, S.px);
      minZ = Math.min(minZ, S.pz); maxZ = Math.max(maxZ, S.pz);
    }
    const k = 150 / Math.max(maxX - minX, maxZ - minZ);
    this.mapScale = { minX: minX - (150 / k - (maxX - minX)) / 2, minZ: minZ - (150 / k - (maxZ - minZ)) / 2, k };
    const path = pts.map(([x, z], i) => `${i ? 'L' : 'M'}${this.mx(x).toFixed(1)} ${this.mz(z).toFixed(1)}`).join(' ') + 'Z';
    const NS = 'http://www.w3.org/2000/svg';
    const map = document.createElementNS(NS, 'svg');
    map.setAttribute('viewBox', '-8 -8 166 166');
    map.setAttribute('class', 'hud-map');
    map.innerHTML = `<path d="${path}" class="map-outline"/><path d="${path}" class="map-road"/>`;
    sampleTrack(track, 0, S);
    const start = document.createElementNS(NS, 'rect');
    start.setAttribute('x', String(this.mx(S.px) - 3));
    start.setAttribute('y', String(this.mz(S.pz) - 3));
    start.setAttribute('width', '6');
    start.setAttribute('height', '6');
    start.setAttribute('class', 'map-start');
    map.append(start);
    s.racers.forEach((r) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', r.config.kind === 'human' ? '6' : '4.5');
      c.setAttribute('fill', hexColor(r.config.color));
      c.setAttribute('class', r.config.kind === 'human' ? 'map-me' : 'map-dot');
      this.dots.push(c);
    });
    // Draw the player on top.
    [...this.dots].sort((a, b) => (a.classList.contains('map-me') ? 1 : 0) - (b.classList.contains('map-me') ? 1 : 0)).forEach((d) => map.append(d));

    this.draftFill = h('i');
    this.draftLabel = h('span', null, 'Slipstream');
    this.draftChip = h('div', { class: 'hud-draft' }, this.draftLabel, h('b', null, this.draftFill));
    this.gauge = h('div', { class: 'hud-gauge' },
      this.draftChip,
      h('div', { class: 'gauge-main' }, cells, h('div', { class: 'hud-speed' }, this.speed, h('span', { class: 'hud-unit' }, 'KM/H'))),
      h('div', { class: 'gauge-sub' }, h('span', { class: 'label' }, 'Best lap'), this.bestEl),
    );
    this.root = h(
      'div',
      { class: 'hud rolled' },
      // Panels with cut corners keep their own clip-path: a wrapper carries the position and the intro animation.
      opts.showPosition ? h('div', { class: 'hud-in-pos' }, h('div', { class: 'hud-pos panel' }, h('span', { class: 'label' }, 'POS'), this.pos, this.posOf)) : null,
      h('div', { class: 'hud-in-topc' }, h('div', { class: 'hud-topc' }, h('div', { class: 'hud-topc-row' }, this.lap, this.time), this.best, bar)),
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
        h('div', { class: 'map-bar' }, h('span', null, track.name)),
        h('div', { class: 'hud-map-wrap' }, map),
        h('div', { class: 'map-bar foot' }, h('span', { class: 'label' }, 'Lap'), this.lapNow),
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

  private mx(x: number): number {
    return (x - this.mapScale.minX) * this.mapScale.k;
  }
  private mz(z: number): number {
    return (z - this.mapScale.minZ) * this.mapScale.k;
  }

  update(dt: number, local: Racer | null, focusCar: Racer, bestLap: number, ghostDelta: number | null): void {
    const s = this.session;
    if (this.rolled && s.phase !== 'countdown') {
      // GO: the top panels fly in from off screen, the speedometer runs an ignition sweep, and the minimap unrolls.
      this.rolled = false;
      this.root.classList.replace('rolled', 'unroll');
    }
    const L = s.track.length;
    const total = s.config.laps * L;
    const viewR = local ?? focusCar;
    s.racers.forEach((r, i) => {
      const p = Math.max(0, Math.min(1, r.progress.unwrapped / total));
      this.markers[i]!.style.left = `${p * 100}%`;
      sampleTrack(s.track, r.car.s, S);
      this.dots[i]!.setAttribute('cx', this.mx(S.px).toFixed(1));
      this.dots[i]!.setAttribute('cy', this.mz(S.pz).toFixed(1));
      // Finished bots leave the track (see RaceController): drop them from the map too.
      this.dots[i]!.style.display = r.left || (r.finished && (r.config.kind === 'bot' || r.config.netBot) && r.finishedFor > 3.5) ? 'none' : '';
    });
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
    this.bestEl.textContent = isFinite(bestLap) ? fmtTime(bestLap) : '--:--.---';
    this.speed.textContent = String(Math.round(Math.max(0, viewR.car.v) * SPEEDO_SCALE));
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

  countdown(text: string, go = false): void {
    const el = h('div', { class: `hud-count${go ? ' go' : ''}` }, text);
    this.center.replaceChildren(el);
    setTimeout(() => el.remove(), 900);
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
