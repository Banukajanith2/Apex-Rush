import { CARS, TRACKS, PAINTS, type CarId, type Difficulty, type TimeOfDay } from '@apex/shared';
import type * as THREE from 'three';
import type { AudioEngine, SampleName } from '../audio/audio';
import type { RaceScreen } from '../game/raceScreen';
import { h } from './dom';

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
        check('Reversed', o.reversed, (v) => (o.reversed = v)),
        check('Coins', o.coins, (v) => (o.coins = v)),
        check('Balanced cars', o.balanced, (v) => (o.balanced = v)),
        check('Catch-up items', o.catchUp, (v) => (o.catchUp = v)),
        check('Start on autopilot', o.autopilot, (v) => (o.autopilot = v)),
        h('div', { class: 'dev-btns' }, button('Start test race', () => this.host.startDevRace({ ...this.opts }), 'primary')),
        h('small', { class: 'dev-note' }, 'Test races pay no coins and save nothing.'),
      ),
      this.liveBox,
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

  /** Called once per frame by the app loop, before rendering. */
  frame(): void {
    if (!this.open) return;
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
        s ? `race       ${s.phase}  t=${s.raceTime.toFixed(1)}s  ${s.config.trackId} ${s.config.timeOfDay}` : 'race       none',
        local ? `player     ${(local.car.v * 3.6).toFixed(0)} km/h  lap ${local.progress.lap + 1}  pos ${local.position}` : '',
      ].join('\n');
    }
    this.host.webgl.info.reset();
  }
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
