import * as THREE from 'three';
import { addSpotLine, HEADLIGHT_ONLY, sunOnCar, sunOnCars } from '../render/spotPatch';
import { BotDriver, CARS, inRange, LocalRaceSession, SIM_DT, SLINGSHOT_TIME, createInput, type RaceConfig, type RaceEvent, type Racer, type RacerConfig } from '@apex/shared';
import { buildWorld, type World } from '../render/world';
import { decorationsOn } from '../render/season';
import { CarView } from '../render/carView';
import { addCarSnow, type CarSnow } from '../render/carSnow';
import { THEMES } from '../render/themes';
import { ChaseCamera } from '../render/chaseCamera';
import { carNumber, type CarFactory } from '../render/carFactory';
import type { GameRenderer } from '../render/renderer';
import type { HumanController, Keyboard } from '../input/keyboard';

export interface RaceHooks {
  /** Called once per fixed tick after the session advanced. */
  onTick?(rc: RaceController): void;
  onEvent?(e: RaceEvent, rc: RaceController): void;
  /** Called every rendered frame with interpolation done. */
  onFrame?(rc: RaceController, dt: number): void;
}

/** Runs one race: fixed 60 Hz simulation, interpolated rendering. */
export class RaceController {
  readonly session: LocalRaceSession;
  readonly world: World;
  readonly views: CarView[] = [];
  /** Snow on each car (Frostpeak only). */
  private readonly snow = new WeakMap<CarView, CarSnow>();
  /** Dev free camera: draw no cars (clean scenery shots); their headlights go with them. */
  hideCars = false;
  private readonly viewDir = new THREE.Vector3();
  readonly camera: THREE.PerspectiveCamera;
  readonly chase: ChaseCamera;
  private acc = 0;
  private lastYaw: number | null = null;
  time = 0;
  alpha = 0;
  paused = false;
  /** Which racer the camera follows. */
  focus: number;
  hooks: RaceHooks = {};
  /** Testing aid: a bot drives the human's car. */
  autopilot: BotDriver | null = null;
  /** Online race menu open: the car gets no input (the race can't pause). */
  inputBlocked = false;
  /** When each departed player's car started fading (render time). */
  private readonly leftAt = new Map<number, number>();
  private readonly neutral = createInput();

  makeAutopilot(): BotDriver {
    return new BotDriver(0.9, 3);
  }

  constructor(
    config: RaceConfig,
    private readonly renderer: GameRenderer,
    factory: CarFactory,
    private readonly human: HumanController | null,
    readonly keyboard: Keyboard,
    /** A ready-made session (multiplayer host or guest); a plain local one otherwise. */
    session?: LocalRaceSession,
  ) {
    // Car materials may carry the garage's sun patch: full light here.
    sunOnCar.value = 1;
    this.session = session ?? new LocalRaceSession(config);
    const fans = this.session.racers.map((r) => ({ name: CARS.find((c) => c.id === r.config.carId)?.name ?? r.config.carId, number: carNumber(r.config.carId), color: r.config.color }));
    this.world = buildWorld(this.session.track, config.timeOfDay, renderer.profile, renderer.renderer, config.coins, !!config.catchUp, fans, decorationsOn(config));
    this.camera = new THREE.PerspectiveCamera(64, 16 / 9, 0.3, 6000);
    this.chase = new ChaseCamera(this.camera);
    for (const r of this.session.racers) this.views.push(this.carView(factory, r));
    this.focus = Math.max(0, this.session.localIndex);
    renderer.setView(this.world.scene, this.camera, this.world.sky.grade, this.world.sky);
  }

  /** Builds a racer's car model (night headlights, light patches) in this world. */
  private carView(factory: CarFactory, r: Racer): CarView {
    const night = this.session.config.timeOfDay === 'night';
    const model = factory.create(r.config.carId, r.config.color, r.config.vinyl ?? 0, r.config.nitro ?? 0, r.config.wheels);
    // Frostpeak: the cars start with snow on top (before the light patches, which chain onto it).
    const snow = THEMES[this.session.track.theme].scenery === 'winter' ? addCarSnow(model.paint) : null;
    model.root.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      o.castShadow = this.renderer.profile.shadowSize > 0;
      for (const m of ([] as THREE.Material[]).concat((o as THREE.Mesh).material)) {
        if (night) dimHeadlightsOn(m);
        addSpotLine(m, 'sunOnCars', 'directLight.color *= sunOnCars;', { sunOnCars }, true);
      }
    });
    this.world.scene.add(model.root);
    const view = new CarView(model, this.session.track);
    if (snow) this.snow.set(view, snow);
    view.groundAt = this.world.groundAt;
    if (night && (r.config.kind === 'human' || this.renderer.profile.shadowSize > 0)) addHeadlights(model.root);
    return view;
  }

  /**
   * Swaps racer i's car model for another look (the menu background follows the player's car). Only the model
   * changes: the racer keeps driving as before.
   */
  restyleCar(i: number, factory: CarFactory, look: Pick<RacerConfig, 'carId' | 'color' | 'vinyl' | 'nitro' | 'wheels'>): void {
    const r = this.session.racers[i];
    const old = this.views[i];
    if (!r || !old) return;
    Object.assign(r.config, look);
    this.world.scene.remove(old.model.root);
    old.model.dispose();
    this.views[i] = this.carView(factory, r);
  }

  get local(): Racer | null {
    return this.session.localIndex >= 0 ? this.session.racers[this.session.localIndex]! : null;
  }

  frame(dt: number): void {
    dt = Math.min(dt, 0.1);
    if (!this.paused) {
      this.acc += dt;
      let steps = 0;
      while (this.acc >= SIM_DT && steps < 6) {
        this.step();
        this.acc -= SIM_DT;
        steps++;
      }
      if (steps === 6) this.acc = 0;
      this.time += dt;
    }
    const alpha = this.paused ? 1 : this.acc / SIM_DT;
    this.alpha = alpha;
    const s = this.session;
    for (let i = 0; i < this.views.length; i++) {
      const r = s.racers[i]!;
      const v = this.views[i]!;
      v.braking = r.input.brake > 0;
      v.update(r.prev, r.car, alpha, this.paused ? 0 : dt, this.time);
      if (!this.paused) this.snow.get(v)?.blow(Math.abs(r.car.v), dt, inRange(s.track, s.track.tunnels, r.car.s));
      if (this.hideCars) v.model.root.visible = false;
      // Finished bots coast to a stop (shared race logic), fade to a ghost and leave the track.
      // Online, bots are simulated by the host and arrive as 'remote' cars on guests (netBot).
      if (r.finished && (r.config.kind === 'bot' || r.config.netBot)) {
        if (r.finishedFor > 1.2 && !v.retiring) {
          v.retiring = true;
          v.model.setGhost(true);
        }
        v.hidden = r.finishedFor > 3.5;
      }
      // A player who left mid-race fades out right away.
      if (r.left) {
        const at = this.leftAt.get(i) ?? this.time;
        this.leftAt.set(i, at);
        if (!v.retiring) {
          v.retiring = true;
          v.model.setGhost(true);
        }
        v.hidden = this.time - at > 1.5;
      }
    }
    const fv = this.views[this.focus]!;
    const fr = s.racers[this.focus]!;
    this.chase.update(fv, this.paused ? 0 : dt, fv.state.v, fr.car.nitroActive);
    // Every frame: the title screen's race lives on behind the garage and lobby, which set it back to 1.
    sunOnCars.value = SUN_ON_CARS;
    this.world.lighting.follow(fv.position, this.camera.getWorldDirection(this.viewDir));
    // Start lights follow the countdown (3, 2, 1: one more red pair each; GO: green for 3 s, then dark).
    const ss = this.session;
    const n = Math.ceil(ss.countdown);
    const lightStep = ss.phase === 'countdown' ? (n <= 3 ? 4 - n : 0) : ss.raceTime < 3 ? 4 : 0;
    this.world.setStartLights(lightStep);
    this.world.setStartBoard(boardText(ss.phase === 'countdown' ? lightStep : ss.raceTime < 3 ? 4 : -1, fr.finished, fr.progress.lap, fr.progress.unwrapped - fr.progress.lap * ss.track.length, ss.config.laps, this.world.festive));
    this.world.update(this.time, this.camera.position, this.local ? { coins: this.local.coinTaken, bottles: this.local.bottleTaken, boxes: this.local.boxTaken } : null);
    // Motion blur: grows with speed, more on nitro and in a slipstream; plus a sideways smear while the camera turns.
    const tow = Math.max(fr.car.draft, fr.car.slingshot / SLINGSHOT_TIME) * fr.car.towPower;
    const blurTarget = this.chase.orbit ? 0 : THREE.MathUtils.smoothstep(fv.state.v, 28, 66) * 0.72 + (fr.car.nitroActive ? 0.83 : 0) + tow * 0.3;
    this.renderer.speedBlur += (blurTarget - this.renderer.speedBlur) * Math.min(1, dt * 4);
    this.camera.getWorldDirection(_fwd);
    const yaw = Math.atan2(_fwd.x, _fwd.z);
    let pan = 0;
    if (this.lastYaw !== null && dt > 0 && !this.chase.orbit) {
      let dy = yaw - this.lastYaw;
      if (dy > Math.PI) dy -= Math.PI * 2;
      if (dy < -Math.PI) dy += Math.PI * 2;
      pan = THREE.MathUtils.clamp(dy / dt, -2.5, 2.5) * 0.0011;
    }
    this.lastYaw = yaw;
    this.renderer.panBlur.x += (pan - this.renderer.panBlur.x) * Math.min(1, dt * 10);
    this.hooks.onFrame?.(this, dt);
    this.renderer.render(dt);
  }

  /**
   * Advance the simulation without drawing (a hidden tab gets no animation frames). Catches up on up to `maxSecs`
   * of missed time, so a timer throttled to once a second still keeps an online race moving (5 s is 300 cheap steps).
   */
  simulate(dt: number, maxSecs = 5): void {
    if (this.paused) return;
    this.acc += Math.min(dt, maxSecs);
    while (this.acc >= SIM_DT) {
      this.step();
      this.acc -= SIM_DT;
    }
    this.time += dt;
  }

  step(): void {
    const s = this.session;
    if (this.local && !this.local.finished) {
      if (this.inputBlocked) {
        s.setInput(s.localIndex, this.neutral);
      } else if (this.autopilot) {
        const r = this.local;
        s.setInput(s.localIndex, this.autopilot.update(r.car, s.track, r.stats, SIM_DT, this.human?.input ?? r.input));
      } else if (this.human) {
        s.setInput(s.localIndex, this.human.update(SIM_DT));
      }
    }
    s.tick(SIM_DT);
    this.hooks.onTick?.(this);
    for (const e of s.drainEvents()) this.hooks.onEvent?.(e, this);
  }

  dispose(): void {
    sunOnCars.value = 1;
    for (const v of this.views) v.model.dispose();
    this.world.dispose();
  }
}

const _fwd = new THREE.Vector3();
const HEADLIGHT_ON_CARS = 0.12;
/** Share of the sun on car bodies in races: full sun made the glossy roofs and boots shine a little too much (user). */
const SUN_ON_CARS = 0.85;
/** Share of other spot lights (the Downtown start floodlights) on car bodies: at full strength the glossy paint flared. */
const FLOOD_ON_CARS = 0.45;
/**
 * Car bodies take only a share of the headlights (spot lights): a glossy car 10 m ahead caught the full beam and
 * bloomed into a glare block. The road and scenery keep the full light.
 */
function dimHeadlightsOn(m: THREE.Material): void {
  addSpotLine(m, 'headlights', `${HEADLIGHT_ONLY} directLight.color *= ${HEADLIGHT_ON_CARS.toFixed(2)}; else directLight.color *= ${FLOOD_ON_CARS.toFixed(2)};`);
}

/**
 * Night headlights: one shadowless spotlight per car, aimed down the road. Bright enough to read the road ahead, with a
 * short reach (it fades out after ~45 m), so night racing stays harder than day.
 */
const HEADLAMP_X = 0.62;
const HEADLAMP_POWER = 80;

function addHeadlights(root: THREE.Object3D): void {
  // Two lamps near the nose corners (user: real cars light the road from both sides, so the pools overlap into a
  // wide shape instead of one cone), each at about half the old single light's power. Cars face -z; each target sits
  // well ahead and down on the road, straight ahead of its lamp.
  for (const x of [-HEADLAMP_X, HEADLAMP_X]) {
    const light = new THREE.SpotLight(0xf2eee6, HEADLAMP_POWER, 44, 0.42, 0.75, 1);
    light.position.set(x, 0.75, -2.1);
    light.target.position.set(x, 0, -26);
    root.add(light, light.target);
  }
}

/**
 * The start/finish LED panel. Through the start it follows the lights (user: READY, SET, GO in sync with the red and
 * green lamps, instead of 3, 2, 1, GO on screen): dark, READY with the first two red pairs, SET with all reds, GO with
 * the greens. Then it tells the focused driver what the line means the next time they cross it (LAP n/N, FINISH),
 * keeping the lap just started for 200 m past the line so it still reads right while driving under it.
 * `start` is the light step during the start (0 dark, 1-3 reds, 4 green) or -1 once the start is over.
 */
function boardText(start: number, finished: boolean, lap: number, intoLap: number, laps: number, festive = false): string {
  if (finished) return 'FINISH';
  // With the Christmas decorations the dark board before the lights greets the grid instead.
  if (start >= 0) return [festive ? 'MERRY\nCHRISTMAS' : '', 'READY', 'READY', 'SET', 'GO'][start]!;
  const current = lap + 1;
  // Still on the grid (behind the line) or just past it: the lap being started.
  const next = intoLap < 200 ? current : current + 1;
  if (next > laps) return 'FINISH';
  return `LAP ${next}/${laps}`;
}
