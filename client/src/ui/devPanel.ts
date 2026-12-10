import { CARS, TRACKS, PAINTS, type CarId, type Difficulty, type SeasonOverride, type TimeOfDay } from '@apex/shared';
import type * as THREE from 'three';
import type { AudioEngine, SampleName } from '../audio/audio';
import type { RaceScreen } from '../game/raceScreen';
import { h } from './dom';
import { FreeCam } from './devFreeCam';
import type { GameRenderer } from '../render/renderer';
import { seasonOverride, setSeasonOverride } from '../render/season';

/** Options for a dev test race. */
export interface DevRaceOptions {
  trackId: string;
  timeOfDay: TimeOfDay;
  carId: CarId;
  color: number;
  laps: number;
  bots: number;
  difficulty: Difficulty;
  reversed: boolean;
  coins: boolean;
  hazards: number;
  autopilot: boolean;
  /** Multiplayer lobby options, testable offline. */
  balanced: boolean;
  catchUp: boolean;
}

/** What the panel needs from the app (App implements it). */
export interface DevHost {
  readonly audio: AudioEngine;
  readonly race: RaceScreen | null;
  readonly webgl: THREE.WebGLRenderer;
  startDevRace(o: DevRaceOptions): void;
  devAddCoins(n: number): void;
  devUnlockCars(): void;
  devMaxUpgrades(): void;
  devUnlockLevels(): void;
  mainMenu(): void;
  /** The game's canvas (free camera input, screenshots). */
  readonly canvas: HTMLCanvasElement;
  readonly renderer: GameRenderer;
}

const SAMPLES: SampleName[] = ['ui/move', 'ui/select', 'ui/back', 'ui/purchase', 'ui/car-select', 'race/brake', 'race/coin', 'race/crash', 'race/nitro', 'race/start'];

/**
 * F3 developer panel: start test races with any car / track / time of day, live race toggles (autopilot, infinite nitro,
 * time scale, finish now), audio checks, save shortcuts and render stats. Mouse driven; keys inside it never reach the game.
 */
export class DevPanel {
  readonly root: HTMLElement;
  /** Live toggles read by the app loop. */
  infiniteNitro = false;
  timeScale = 1;
  private readonly opts: DevRaceOptions = {
    trackId: 'skyline', timeOfDay: 'day', carId: 'rookie', color: PAINTS[0]!.hex, laps: 1, bots: 2, difficulty: 'normal',
    reversed: false, coins: true, hazards: 0.5, autopilot: false, balanced: false, catchUp: false,
  };
  private readonly stats: HTMLElement;
  private readonly liveBox: HTMLElement;
  private readonly scaleLabel: HTMLElement;
  private frames = 0;
  private readonly freeCam: FreeCam;
  private hideCars = false;
  private readonly freeCheck: HTMLInputElement;
  private readonly camBox: HTMLElement;
  private readonly fovLabel: HTMLElement;
  /** The race the free camera was started in (a new race turns it off). */
  private freeRace: unknown = null;
  private timeBefore = 1;
  private hideHud = false;
  /** Screenshot requested: taken right after the next frame is drawn (see afterRender). */
  private shotPending: 'png' | 'jpg' | null = null;
  private fpsT = performance.now();
  private fps = 0;

  constructor(private readonly host: DevHost) {
    const o = this.opts;
    this.stats = h('pre', { class: 'dev-stats' });
    this.scaleLabel = h('span', null, '1.00x');
    this.liveBox = h('div', { class: 'dev-sec' },
      h('h4', null, 'Live race'),
      check('Autopilot (player)', false, (v) => this.setAutopilot(v)),
      check('Infinite nitro', false, (v) => (this.infiniteNitro = v)),
      // For clean screenshots: hides the whole race HUD (panels, map, speedometer, toasts, name tags) until unticked.
      check('Hide HUD', false, (v) => {
        this.hideHud = v;
        this.syncHud();
      }),
      h('label', { class: 'dev-row' }, 'Time scale ', this.scaleLabel,
        range(0.1, 2, 0.05, 1, (v) => {
          this.timeScale = v;
          this.scaleLabel.textContent = `${v.toFixed(2)}x`;
        })),
      h('div', { class: 'dev-btns' },
        button('Finish race now', () => this.host.race?.rc.session.forceFinish()),
        button('Restart test', () => this.host.startDevRace({ ...this.opts })),
        button('Quit to menu', () => this.host.mainMenu()),
      ),
    );
    this.freeCam = new FreeCam(host.canvas);
    this.freeCheck = h('input', { type: 'checkbox' }) as HTMLInputElement;
    this.freeCheck.addEventListener('change', () => this.setFreeCam(this.freeCheck.checked));
    this.fovLabel = h('span', null, '60');
    this.camBox = h('div', { class: 'dev-sec' },
      h('h4', null, 'Free camera'),
      h('label', { class: 'dev-row check' }, this.freeCheck, 'Free camera (freezes the race)'),
      check('Hide cars (scenery shots)', false, (v) => {
        this.hideCars = v;
        this.syncCars();
      }),
      h('label', { class: 'dev-row' }, 'Field of view ', this.fovLabel,
        range(15, 100, 1, 60, (v) => {
          this.freeCam.fov = v;
          this.fovLabel.textContent = String(v);
        })),
      h('div', { class: 'dev-btns' },
        button('Back to car', () => this.freeCam.toCar()),
        button('Screenshot (PNG)', () => (this.shotPending = 'png'), 'primary'),
        button('Loading shot (JPG)', () => (this.shotPending = 'jpg')),
      ),
      h('small', { class: 'dev-note' }, 'Left-drag orbit · right-drag pan · wheel zoom · WASD fly · Q/E down/up · Shift faster. PNG: the camera view at the window size, full quality. JPG: a loading-screen picture, centre cropped to 16:9, 1600x900, quality 82. Neither has the HUD or the dev panel.'),
    );
    this.root = h('div', { class: 'dev-panel interactive', hidden: true },
      h('div', { class: 'dev-head' }, h('b', null, 'DEV TEST SUITE'), h('span', null, 'F3 to close')),
      h('div', { class: 'dev-sec' },
        h('h4', null, 'Test race'),
        select('Track', TRACKS.map((t) => [t.id, t.name]), o.trackId, (v) => (o.trackId = v)),
        select('Time of day', [['day', 'Day'], ['dusk', 'Dusk'], ['night', 'Night']], o.timeOfDay, (v) => (o.timeOfDay = v as TimeOfDay)),
        select('Car', CARS.map((c) => [c.id, c.name]), o.carId, (v) => (o.carId = v as CarId)),
        select('Paint', PAINTS.map((p) => [String(p.hex), p.name]), String(o.color), (v) => (o.color = Number(v))),
        select('Laps', [['1', '1'], ['2', '2'], ['3', '3'], ['5', '5']], String(o.laps), (v) => (o.laps = Number(v))),
        select('Bots', [['0', 'None'], ['1', '1'], ['2', '2']], String(o.bots), (v) => (o.bots = Number(v))),
        select('Difficulty', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], o.difficulty, (v) => (o.difficulty = v as Difficulty)),
        select('Hazards', [['0', 'None'], ['0.5', 'Some'], ['1', 'Many']], String(o.hazards), (v) => (o.hazards = Number(v))),
        // Winter map: Christmas decorations in December; forced either way here (applies to the next race built).
        select('Season', [['auto', 'Auto (Dec = Christmas)'], ['winter', 'Winter'], ['christmas', 'Christmas']], seasonOverride(), (v) => setSeasonOverride(v as SeasonOverride)),
        check('Reversed', o.reversed, (v) => (o.reversed = v)),
        check('Coins', o.coins, (v) => (o.coins = v)),
        check('Balanced cars', o.balanced, (v) => (o.balanced = v)),
        check('Catch-up items', o.catchUp, (v) => (o.catchUp = v)),
        check('Start on autopilot', o.autopilot, (v) => (o.autopilot = v)),
        h('div', { class: 'dev-btns' }, button('Start test race', () => this.host.startDevRace({ ...this.opts }), 'primary')),
        h('small', { class: 'dev-note' }, 'Test races pay no coins and save nothing.'),
      ),
      this.liveBox,
      this.camBox,
      h('div', { class: 'dev-sec' },
        h('h4', null, 'Audio'),
        h('div', { class: 'dev-btns' }, button('Next race track', () => this.host.audio.devNextTrack())),
        h('div', { class: 'dev-btns wrap' }, ...SAMPLES.map((n) => button(n, () => this.host.audio.devPlay(n), 'small'))),
      ),
      h('div', { class: 'dev-sec' },
        h('h4', null, 'Save'),
        h('div', { class: 'dev-btns wrap' },
          button('+5000 coins', () => this.host.devAddCoins(5000)),
          button('Unlock all cars', () => this.host.devUnlockCars()),
          button('Max upgrades', () => this.host.devMaxUpgrades()),
          button('Unlock all levels', () => this.host.devUnlockLevels()),
        ),
      ),
      h('div', { class: 'dev-sec' }, h('h4', null, 'Stats'), this.stats),
    );
    // Keys typed into the panel (selects, sliders) must not drive the car or the menus.
    this.root.addEventListener('keydown', (e) => {
      if (e.code !== 'F3') e.stopPropagation();
    });
  }

  get open(): boolean {
    return !this.root.hidden;
  }

  toggle(): void {
    this.root.hidden = !this.root.hidden;
    // Count every pass of the frame (post-processing renders several) instead of only the last one.
    this.host.webgl.info.autoReset = !this.open;
  }

  private setAutopilot(on: boolean): void {
    const rc = this.host.race?.rc;
    if (rc) rc.autopilot = on ? rc.makeAutopilot() : null;
  }

  /** Hide cars applies only while the free camera is on; it follows the race the camera is on. */
  private syncCars(): void {
    const race = this.host.race;
    if (!race) return;
    const hide = this.hideCars && this.freeCam.on;
    race.rc.hideCars = hide;
    race.effects.setCarFxVisible(!hide);
  }

  private syncHud(): void {
    document.body.classList.toggle('dev-no-hud', this.hideHud || this.freeCam.on);
  }

  private setFreeCam(on: boolean): void {
    const race = this.host.race;
    if (on && race) {
      this.freeRace = race;
      this.timeBefore = this.timeScale;
      this.timeScale = 0;
      // The frozen frame keeps the blur of the speed it had: clear it for a clean picture.
      this.host.renderer.speedBlur = 0;
      this.host.renderer.panBlur.set(0, 0);
      this.freeCam.start(race.rc);
      this.fovLabel.textContent = String(Math.round(race.rc.camera.fov));
    } else if (this.freeCam.on) {
      this.freeCam.stop();
      this.timeScale = this.timeBefore;
      this.freeRace = null;
    }
    this.freeCheck.checked = this.freeCam.on;
    this.syncCars();
    this.syncHud();
  }

  /**
   * Called by the app loop right after the frame is drawn. A WebGL canvas is cleared once the frame is shown, so the
   * screenshot is read here, in the same task as the draw (toBlob snapshots the pixels at the call).
   */
  afterRender(): void {
    const kind = this.shotPending;
    if (!kind) return;
    this.shotPending = null;
    const src = this.host.canvas;
    if (kind === 'png') {
      src.toBlob((b) => b && save(b, this.shotName('', 'png')), 'image/png');
      return;
    }
    // Loading-screen picture: centre crop to 16:9, scaled to 1600x900 (drawn now, while the frame is still there).
    const W = 1600;
    const H = 900;
    let sw = src.width;
    let sh = Math.round(sw * H / W);
    if (sh > src.height) {
      sh = src.height;
      sw = Math.round(sh * W / H);
    }
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const g = out.getContext('2d');
    if (!g) return;
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, W, H);
    out.toBlob((b) => b && save(b, this.shotName('loading-', 'jpg')), 'image/jpeg', 0.82);
  }

  private shotName(prefix: string, ext: string): string {
    const s = this.host.race?.rc.session.config;
    const d = new Date();
    const p = (n: number): string => String(n).padStart(2, '0');
    const when = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
    return `apex-rush-${prefix}${s ? `${s.trackId}-${s.timeOfDay}-` : ''}${when}.${ext}`;
  }

  /** Called once per frame by the app loop, before rendering. */
  frame(): void {
    // The free camera ends with its race (quit, restart, results).
    if (this.freeCam.on && this.host.race !== this.freeRace) this.setFreeCam(false);
    this.freeCam.update();
    if (!this.open) return;
    this.camBox.classList.toggle('off', !this.host.race);
    const r = this.host.race;
    this.liveBox.classList.toggle('off', !r);
    this.frames++;
    const now = performance.now();
    if (now - this.fpsT >= 500) {
      this.fps = (this.frames * 1000) / (now - this.fpsT);
      this.frames = 0;
      this.fpsT = now;
      const info = this.host.webgl.info;
      const s = r?.rc.session;
      const local = r?.rc.local;
      this.stats.textContent = [
        `fps        ${this.fps.toFixed(0)}`,
        `draw calls ${info.render.calls}`,
        `triangles  ${(info.render.triangles / 1000).toFixed(0)}k`,
        `geometries ${info.memory.geometries}   textures ${info.memory.textures}`,
        s ? `race       ${s.phase}  t=${s.raceTime.toFixed(1)}s  ${s.config.trackId} ${s.config.timeOfDay}${r?.rc.world.festive ? "  christmas" : ""}` : 'race       none',
        local ? `player     ${(local.car.v * 3.6).toFixed(0)} km/h  lap ${local.progress.lap + 1}  pos ${local.position}` : '',
      ].join('\n');
    }
    this.host.webgl.info.reset();
  }
}

function save(blob: Blob, name: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function button(label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = h('button', { class: `dev-btn ${cls}` }, label);
  b.addEventListener('click', onClick);
  return b;
}

function check(label: string, value: boolean, onChange: (v: boolean) => void): HTMLElement {
  const input = h('input', { type: 'checkbox' }) as HTMLInputElement;
  input.checked = value;
  input.addEventListener('change', () => onChange(input.checked));
  return h('label', { class: 'dev-row check' }, input, label);
}

function select(label: string, options: [string, string][], value: string, onChange: (v: string) => void): HTMLElement {
  const sel = h('select', null, ...options.map(([v, l]) => h('option', { value: v }, l))) as HTMLSelectElement;
  sel.value = value;
  sel.addEventListener('change', () => onChange(sel.value));
  return h('label', { class: 'dev-row' }, h('span', null, label), sel);
}

function range(min: number, max: number, step: number, value: number, onInput: (v: number) => void): HTMLInputElement {
  const r = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value) }) as HTMLInputElement;
  r.addEventListener('input', () => onInput(Number(r.value)));
  return r;
}
