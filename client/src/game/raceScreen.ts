import * as THREE from 'three';
import {
  CarEvent,
  GhostPlayer,
  GhostRecorder,
  type CarId,
  type GhostData,
  type LevelDef,
  type RaceConfig,
  type RaceEvent,
} from '@apex/shared';
import { RaceController } from './raceController';
import { Effects } from '../render/effects';
import { CarView } from '../render/carView';
import { frameMatrix } from '../render/world';
import { Hud } from '../ui/hud';
import type { AudioEngine } from '../audio/audio';
import type { GameRenderer } from '../render/renderer';
import type { CarFactory } from '../render/carFactory';
import type { HumanController, Keyboard } from '../input/keyboard';
import type { CameraMode } from '../render/chaseCamera';

export interface RaceSetup {
  config: RaceConfig;
  title: string;
  subtitle: string;
  level?: LevelDef;
  /** Time trial: ghost to race against. */
  ghost?: GhostData | null;
  /** Dev test race (F3 panel): no payouts, stats or saved laps. */
  dev?: boolean;
}

export interface StandingRow {
  name: string;
  carId: CarId;
  color: number;
  time: number;
  estimated: boolean;
  isPlayer: boolean;
  boss: boolean;
}

export interface RaceResult {
  setup: RaceSetup;
  standings: StandingRow[];
  position: number;
  coinsCollected: number;
  coinsTotal: number;
  tricks: number;
  lapTimes: number[];
  bestLap: number;
  /** Best lap ghost recorded this race (time trial). */
  bestGhost: GhostData | null;
  beatRival: boolean | null;
}

export interface RaceDeps {
  renderer: GameRenderer;
  factory: CarFactory;
  human: HumanController;
  keyboard: Keyboard;
  audio: AudioEngine;
  ui: HTMLElement;
  cameraMode: CameraMode;
  showFps: boolean;
  trailColor: number;
}

const TUTORIAL: Record<string, [string[], string]> = {
  throttle: [['W', '↑'], 'Hold to accelerate. Press right on GO for a perfect launch.'],
  steer: [['A', 'D'], 'Steer. Bends push you outward, so steer into them.'],
  jump: [['T'], 'Kicker ahead! In the air, tap T for a trick. Land straight for a boost.'],
  trick: [['T'], 'Tricks fill nitro, but only if you land them.'],
  drift: [['SPACE'], 'Hold Space while steering to drift. Drifting charges nitro.'],
  nitro: [['SHIFT'], 'Burn nitro on the straights.'],
};

const _p = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _d = new THREE.Vector3();

export class RaceScreen {
  readonly rc: RaceController;
  readonly hud: Hud;
  readonly effects: Effects;
  private readonly frameEvents: number[];
  private readonly frameStrength: number[];
  private readonly recorder = new GhostRecorder();
  private ghostPlayer: GhostPlayer | null = null;
  private ghostView: CarView | null = null;
  private bestGhost: GhostData | null = null;
  private bestLap = Infinity;
  private tutorialIdx = 0;
  private promptTimer = 0;
  private finishedLocal = false;
  private resultSent = false;
  private wasNitro = false;
  private wasBraking = false;
  onResult: ((r: RaceResult) => void) | null = null;

  constructor(readonly setup: RaceSetup, private readonly deps: RaceDeps) {
    const rc = new RaceController(setup.config, deps.renderer, deps.factory, deps.human, deps.keyboard);
    this.rc = rc;
    rc.chase.mode = deps.cameraMode;
    const s = rc.session;
    this.frameEvents = s.racers.map(() => 0);
    this.frameStrength = s.racers.map(() => 0);
    this.effects = new Effects(rc.world.scene, rc.camera, rc.views, s.racers, deps.trailColor);
    this.effects.setDensity(deps.renderer.profile.particles);
    const isTT = setup.config.mode === 'timetrial';
    this.hud = new Hud(s, {
      title: setup.title,
      subtitle: setup.subtitle,
      showCoins: setup.config.coins,
      showPosition: !isTT,
    });
    this.hud.showFps = deps.showFps;
    deps.ui.append(this.hud.root);

    if (setup.ghost) {
      this.bestLap = setup.ghost.lapTime;
      this.ghostPlayer = new GhostPlayer(setup.ghost, s.track);
      const model = deps.factory.create(setup.ghost.carId, setup.ghost.color);
      model.setGhost(true);
      rc.world.scene.add(model.root);
      this.ghostView = new CarView(model, s.track);
      this.ghostView.hidden = true;
    }

    deps.audio.startRace(s.racers.length);
    rc.hooks = {
      onTick: () => this.onTick(),
      onEvent: (e) => this.onEvent(e),
      onFrame: (_rc, dt) => this.onFrame(dt),
    };
    if (setup.level?.tutorial) this.hud.showPrompt(...TUTORIAL.throttle!);
    deps.renderer.prewarm();
  }

  private onTick(): void {
    const s = this.rc.session;
    s.racers.forEach((r, i) => {
      this.frameEvents[i]! |= r.pendingEvents;
      this.frameStrength[i] = Math.max(this.frameStrength[i]!, r.pendingStrength);
      r.pendingEvents = 0;
      r.pendingStrength = 0;
    });
    const local = this.rc.local;
    if (local && s.phase === 'racing' && !local.finished && this.recorder.recording) this.recorder.push(local.input);
    if (this.ghostPlayer && s.phase === 'racing') {
      if (!this.ghostPlayer.done) this.ghostPlayer.tick();
      else this.ghostView!.hidden = true;
    }
  }

  private onEvent(e: RaceEvent): void {
    const s = this.rc.session;
    const a = this.deps.audio;
    const li = s.localIndex;
    const local = this.rc.local;
    switch (e.type) {
      case 'countdown':
        this.hud.countdown(String(e.n));
        a.beep(false);
        break;
      case 'go':
        this.hud.countdown('GO!', true);
        a.beep(true);
        a.fadeInRaceMusic();
        if (local) this.recorder.begin(local.car, local.progress);
        this.restartGhost();
        break;
      case 'launch':
        if (e.racer === li && e.good) {
          this.hud.toast('PERFECT LAUNCH', 'good');
          a.launch(true);
        }
        break;
      case 'lap':
      case 'finish':
        // An opponent crossing the line before you gets a card on the left: name, place, time.
        if (e.type === 'finish' && e.racer !== li && local && !local.finished && s.config.mode !== 'timetrial') {
          const r = s.racers[e.racer]!;
          this.hud.finisher(r.config.name, r.config.color, e.position, e.time);
        }
        if (e.racer === li && local) {
          this.lapDone(e.type === 'lap' ? e.time : local.lapTimes[local.lapTimes.length - 1]!);
          if (e.type === 'lap') {
            a.lap();
            this.hud.toast(e.lap === s.config.laps ? 'FINAL LAP' : `LAP ${e.lap}`, 'info');
          } else {
            this.localFinished(e.position);
          }
        }
        break;
      case 'coin':
        if (e.racer === li) {
          a.coin();
          const c = s.track.coins[e.coin]!;
          frameMatrix(s.track, c.s, c.d, c.y, _m);
          this.effects.coinSparkle(_p.setFromMatrixPosition(_m));
        }
        break;
      case 'reset':
        if (e.racer === li) this.rc.chase.snap();
        break;
      case 'raceOver':
        this.sendResult();
        break;
      default:
        break;
    }
  }

  private lapDone(lapTime: number): void {
    const local = this.rc.local!;
    if (this.recorder.recording) {
      const cfg = this.rc.session.config;
      const g = this.recorder.finish(cfg.trackId, local.config.carId, local.config.color, cfg.seed);
      if (g && lapTime < this.bestLap) {
        const pb = isFinite(this.bestLap);
        this.bestLap = lapTime;
        this.bestGhost = g;
        if (cfg.mode === 'timetrial' && pb) this.hud.toast('NEW BEST LAP', 'good');
      }
    }
    if (!local.finished) this.recorder.begin(local.car, local.progress);
    this.restartGhost();
  }

  private restartGhost(): void {
    if (!this.ghostPlayer || !this.ghostView) return;
    this.ghostPlayer.restart();
    this.ghostView.hidden = false;
  }

  private localFinished(position: number): void {
    this.finishedLocal = true;
    this.deps.audio.finish(position);
    const isTT = this.rc.session.config.mode === 'timetrial';
    this.hud.banner(isTT ? 'FINISH' : `${position === 1 ? '1ST' : position === 2 ? '2ND' : '3RD'} PLACE`, isTT ? '' : position === 1 ? 'Victory!' : '');
    this.rc.chase.orbit = true;
    this.hud.hidePrompt();
  }

  private sendResult(): void {
    if (this.resultSent) return;
    this.resultSent = true;
    const s = this.rc.session;
    const local = this.rc.local;
    const standings: StandingRow[] = s.standings().map((r) => ({
      name: r.config.name,
      carId: r.config.carId,
      color: r.config.color,
      time: r.finishTime,
      estimated: r.estimated,
      isPlayer: r.config.kind === 'human',
      boss: !!r.config.boss,
    }));
    const boss = s.racers.find((r) => r.config.boss);
    this.onResult?.({
      setup: this.setup,
      standings,
      position: local?.position ?? 0,
      coinsCollected: local?.coins ?? 0,
      coinsTotal: s.totalCoins(),
      tricks: local?.car.tricksLanded ?? 0,
      lapTimes: local?.lapTimes ?? [],
      bestLap: local?.bestLap ?? Infinity,
      bestGhost: this.bestGhost,
      beatRival: boss && local ? local.position < boss.position : null,
    });
  }

  private onFrame(dt: number): void {
    const rc = this.rc;
    const s = rc.session;
    const local = rc.local;
    const a = this.deps.audio;
    // Ghost view.
    if (this.ghostPlayer && this.ghostView && !this.ghostView.hidden) {
      const alpha = rc.alpha;
      this.ghostView.update(this.ghostPlayer.prev, this.ghostPlayer.car, alpha, dt, rc.time);
    }
    if (!rc.paused) {
      this.effects.update(dt, rc.views, rc.focus, rc.chase, this.frameEvents, this.frameStrength);
    }
    // Audio.
    const cam = rc.camera;
    const camRight = _p.set(1, 0, 0).applyQuaternion(cam.quaternion);
    rc.views.forEach((v, i) => {
      const r = s.racers[i]!;
      const isLocal = i === s.localIndex;
      const dist = isLocal ? 0 : v.position.distanceTo(cam.position);
      const pan = isLocal ? 0 : camRight.dot(_d.copy(v.position).sub(cam.position).normalize()) * 0.8;
      // A retired (hidden) bot is silent.
      const silent = rc.paused || v.hidden;
      a.engine(i, silent ? 0 : r.car.v, silent ? 0 : r.input.throttle, r.car.nitroActive, v.hidden ? 1e4 : dist, pan, r.car.airborne);
    });
    const fr = s.racers[rc.focus]!;
    const ev = this.frameEvents[rc.focus]!;
    const str = this.frameStrength[rc.focus]!;
    if (!rc.paused) {
      const sliding = !fr.car.airborne && (fr.car.drifting || Math.abs(fr.car.slip) > 0.15) && fr.car.v > 12 ? 1 : 0;
      a.loops(sliding, fr.car.nitroActive, fr.car.v);
      if (fr.car.nitroActive && !this.wasNitro) a.nitroStart();
      // Brake squeal on a hard stop at speed, once per press.
      const braking = fr.input.brake > 0.5 && fr.car.v > 18 && !fr.car.airborne;
      if (braking !== this.wasBraking) a.brake(braking, fr.car.v);
      this.wasBraking = braking;
      this.wasNitro = fr.car.nitroActive;
      if (ev & CarEvent.WALL) a.wall(str);
      if (ev & CarEvent.HAZARD) a.hazard();
      if (ev & CarEvent.BUMP) a.wall(str * 0.7);
      if (ev & (CarEvent.LAND_GOOD | CarEvent.LAND_BAD)) a.thud(str);
      if (ev & CarEvent.BOOST_PAD) a.boost();
      if (ev & CarEvent.DRIFT_BOOST) a.driftBoost();
      if (ev & CarEvent.FELL) a.fall();
      if (local && rc.focus === s.localIndex && !local.finished) {
        if (ev & CarEvent.TRICK_DONE) {
          a.trick();
          this.hud.toast('TRICK LANDED  +NITRO', 'good');
        }
        if (ev & CarEvent.LAND_BAD) this.hud.toast('BAD LANDING', 'warn');
        if (ev & CarEvent.DRIFT_BOOST) this.hud.toast('DRIFT BOOST', 'good');
        if (ev & CarEvent.LOOP_ASSIST) {
          /* quiet assist */
        }
      }
    } else {
      a.loops(0, false, 0);
    }
    for (let i = 0; i < this.frameEvents.length; i++) {
      this.frameEvents[i] = 0;
      this.frameStrength[i] = 0;
    }

    // Tutorial prompts.
    if (this.setup.level?.tutorial && local && !this.finishedLocal) {
      const tut = s.track.tutorial;
      if (this.promptTimer > 0) {
        this.promptTimer -= dt;
        if (this.promptTimer <= 0) this.hud.hidePrompt();
      }
      if (s.phase === 'racing' && local.progress.lap === 0 && this.tutorialIdx < tut.length) {
        const t = tut[this.tutorialIdx]!;
        if (local.progress.unwrapped >= t.s) {
          const p = TUTORIAL[t.key];
          if (p) {
            this.hud.showPrompt(...p);
            this.promptTimer = 5;
          }
          this.tutorialIdx++;
        }
      }
      if (s.phase === 'racing' && this.tutorialIdx === 0 && this.promptTimer <= 0 && s.raceTime > 3) this.hud.hidePrompt();
    }

    // HUD.
    let ghostDelta: number | null = null;
    if (this.ghostPlayer && local && !this.ghostView!.hidden && s.phase === 'racing') {
      const L = s.track.length;
      const pd = local.progress.unwrapped - local.progress.lap * L;
      ghostDelta = (this.ghostPlayer.distance - pd) / Math.max(local.car.v, 10);
    }
    this.hud.update(dt, local, fr, this.bestLap, ghostDelta);
  }

  frame(dt: number): void {
    this.rc.frame(dt);
  }

  setPaused(p: boolean): void {
    this.rc.paused = p;
    this.deps.audio.pauseRace(p);
  }

  dispose(): void {
    this.deps.audio.brake(false);
    this.deps.audio.stopRace();
    this.effects.dispose();
    this.ghostView?.model.dispose();
    this.hud.root.remove();
    this.rc.dispose();
  }
}
