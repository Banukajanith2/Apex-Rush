import type { RaceConfig, TimeOfDay } from '@apex/shared';
import { GameRenderer } from './render/renderer';
import { ProceduralCarFactory, type CarFactory } from './render/carFactory';
import { HumanController, Keyboard } from './input/keyboard';
import { CAMERA_MODES } from './render/chaseCamera';
import { AudioEngine } from './audio/audio';
import { RaceScreen } from './game/raceScreen';

/** Top-level game: owns the renderer, input, audio and the current mode. */
export class App {
  readonly renderer: GameRenderer;
  readonly keyboard = new Keyboard();
  readonly human: HumanController;
  readonly factory: CarFactory = new ProceduralCarFactory();
  readonly audio = new AudioEngine();
  race: RaceScreen | null = null;
  private last = 0;

  constructor(canvas: HTMLCanvasElement, readonly ui: HTMLElement) {
    this.renderer = new GameRenderer(canvas);
    this.human = new HumanController(this.keyboard);
    const q = new URLSearchParams(location.search).get('quality');
    this.renderer.setQuality(q === 'low' || q === 'medium' ? q : 'high');
    const unlock = (): void => this.audio.unlock();
    window.addEventListener('keydown', unlock);
    window.addEventListener('pointerdown', unlock);
  }

  start(): void {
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
    this.human.reset();
    this.human.autoAccelerate = p.has('auto');
    this.race = new RaceScreen(
      { config: cfg, title: 'QUICK RACE', subtitle: cfg.trackId },
      {
        renderer: this.renderer,
        factory: this.factory,
        human: this.human,
        keyboard: this.keyboard,
        audio: this.audio,
        ui: this.ui,
        cameraMode: 'chase',
        showFps: p.has('fps'),
        trailColor: 0xff3d7f,
      },
    );
  }

  private loop(t: number): void {
    const dt = this.last ? (t - this.last) / 1000 : 1 / 60;
    this.last = t;
    const kb = this.keyboard;
    if (this.race) {
      if (kb.consume('KeyC')) {
        const c = this.race.rc.chase;
        c.mode = CAMERA_MODES[(CAMERA_MODES.indexOf(c.mode) + 1) % CAMERA_MODES.length]!;
        c.snap();
      }
      if (kb.consume('Escape')) this.race.setPaused(!this.race.rc.paused);
      if (kb.consume('F8')) this.startDevRace();
      this.race.frame(dt);
    }
    requestAnimationFrame((tt) => this.loop(tt));
  }
}
