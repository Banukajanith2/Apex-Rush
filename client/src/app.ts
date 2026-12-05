import { SPEEDO_SCALE, type RaceConfig, type TimeOfDay } from '@apex/shared';
import { GameRenderer } from './render/renderer';
import { ProceduralCarFactory, type CarFactory } from './render/carFactory';
import { HumanController, Keyboard } from './input/keyboard';
import { RaceController } from './game/raceController';
import { CAMERA_MODES } from './render/chaseCamera';

/** Top-level game: owns the renderer, input and the current mode. */
export class App {
  readonly renderer: GameRenderer;
  readonly keyboard = new Keyboard();
  readonly human: HumanController;
  readonly factory: CarFactory = new ProceduralCarFactory();
  race: RaceController | null = null;
  private last = 0;
  private hud!: HTMLElement;

  constructor(canvas: HTMLCanvasElement, readonly ui: HTMLElement) {
    this.renderer = new GameRenderer(canvas);
    this.human = new HumanController(this.keyboard);
    const q = new URLSearchParams(location.search).get('quality');
    this.renderer.setQuality(q === 'low' || q === 'medium' ? q : 'high');
  }

  start(): void {
    this.hud = document.createElement('div');
    this.hud.style.cssText = 'position:absolute;left:16px;top:12px;font:600 16px var(--font-text);text-shadow:0 1px 3px #000a;white-space:pre';
    this.ui.appendChild(this.hud);
    this.startDevRace();
    requestAnimationFrame((t) => this.loop(t));
  }

  private startDevRace(): void {
    const p = new URLSearchParams(location.search);
    const trackId = p.get('track') ?? 'skyline';
    const time = (p.get('time') as TimeOfDay | null) ?? (trackId === 'neon' ? 'night' : trackId === 'sunset' ? 'dusk' : 'day');
    const cfg: RaceConfig = {
      mode: 'quick',
      trackId,
      reversed: p.has('rev'),
      laps: 3,
      timeOfDay: time,
      hazardDensity: 0.6,
      seed: 1234,
      rubberBand: 0.5,
      coins: true,
      racers: [
        { id: 'b0', name: 'Rex', carId: 'sprinter', color: 0x2d8cf0, kind: 'bot', skill: 0.55 },
        { id: 'b1', name: 'Juno', carId: 'drifter', color: 0xf5c518, kind: 'bot', skill: 0.5 },
        { id: 'you', name: 'You', carId: (p.get('car') as never) ?? 'rookie', color: 0xe8303a, kind: 'human' },
      ],
    };
    this.race?.dispose();
    this.race = new RaceController(cfg, this.renderer, this.factory, this.human, this.keyboard);
    this.human.autoAccelerate = p.has('auto');
  }

  private loop(t: number): void {
    const dt = this.last ? (t - this.last) / 1000 : 1 / 60;
    this.last = t;
    const kb = this.keyboard;
    if (kb.consume('KeyC') && this.race) {
      const c = this.race.chase;
      c.mode = CAMERA_MODES[(CAMERA_MODES.indexOf(c.mode) + 1) % CAMERA_MODES.length]!;
      c.snap();
    }
    if (kb.consume('Escape') && this.race) this.race.paused = !this.race.paused;
    if (kb.consume('F8')) this.startDevRace();
    if (this.race) {
      this.race.frame(dt);
      const r = this.race.local;
      const s = this.race.session;
      if (r) {
        const cd = s.phase === 'countdown' ? `  COUNTDOWN ${Math.ceil(s.countdown)}` : '';
        this.hud.textContent =
          `${Math.round(Math.max(0, r.car.v) * SPEEDO_SCALE)} km/h   POS ${r.position}/3   LAP ${Math.min(r.progress.lap + 1, s.config.laps)}/${s.config.laps}   NITRO ${Math.round(r.car.nitro)}   COINS ${r.coins}${cd}\n` +
          `W/S throttle/brake  A/D steer  Space drift  Shift nitro  T trick  R reset  C camera  Esc pause  F8 restart`;
      }
    }
    requestAnimationFrame((tt) => this.loop(tt));
  }
}
