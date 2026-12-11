import * as THREE from 'three';
import { THEMES } from '../render/themes';
import {
  CarEvent,
  createSample,
  GhostPlayer,
  loopDelta,
  sampleTrack,
  TrackFlag,
  GhostRecorder,
  type CarId,
  type GhostData,
  type LevelDef,
  type LocalRaceSession,
  type RaceConfig,
  type RaceEvent,
  type Racer,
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

const _tag = new THREE.Vector3();

export interface RaceSetup {
  config: RaceConfig;
  title: string;
  subtitle: string;
  level?: LevelDef;
  /** Time trial: ghost to race against. */
  ghost?: GhostData | null;
  /** Dev test race (F3 panel): no payouts, stats or saved laps. */
  dev?: boolean;
  /** Multiplayer: the network session (HostRaceSession or NetworkRaceSession) to race in. */
  session?: LocalRaceSession;
  /** Multiplayer: pings for the HUD and the name tags. */
  net?: NetInfo;
}

export interface NetInfo {
  isHost: boolean;
  hostId: string | null;
  /** Round trip to a player in ms; null/undefined while unknown. */
  ping(peer: string): number | null | undefined;
}

export interface StandingRow {
  /** Racer id (peer id online). */
  id: string;
  /** A bot (the host's network bots included). */
  bot: boolean;
  name: string;
  carId: CarId;
  color: number;
  time: number;
  estimated: boolean;
  /** Online: left the race before the end (shown as DNF). */
  left?: boolean;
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
  /** The player's race in numbers (profile XP and career). */
  feats: RaceTally;
}

/** Counted for the local player while racing (until they finish). */
export interface RaceTally {
  driftTime: number;
  drifts: number;
  overtakes: number;
  closePasses: number;
  slingshots: number;
  nitroTime: number;
  airTime: number;
  perfectLandings: number;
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
const _ts = createSample();

export class RaceScreen {
  readonly rc: RaceController;
  readonly hud: Hud;
  /** Multiplayer: name labels over everyone else's car (never over your own). */
  private nameTags: { el: HTMLElement; ping: HTMLElement; index: number }[] = [];
  private netTimer = 0;
  /** Nitro bottles picked up in a run (one toast counts them up). */
  private bottleRun = 0;
  private readonly tally: RaceTally = { driftTime: 0, drifts: 0, overtakes: 0, closePasses: 0, slingshots: 0, nitroTime: 0, airTime: 0, perfectLandings: 0 };
  /** The local car's current flight: where it took off (progress) and how long it has been up. */
  private jumpFrom = 0;
  private jumpAir = 0;
  private bottleAt = -Infinity;
  private readonly tagLayer: HTMLElement | null = null;
  readonly effects: Effects;
  private readonly frameEvents: number[];
  private readonly frameStrength: number[];
  private readonly recorder = new GhostRecorder();
  private ghostPlayer: GhostPlayer | null = null;
  private ghostView: CarView | null = null;
  /** A flying-lap ghost sits out lap 1 (the player's standing start) and races from lap 2. */
  private ghostWaiting = false;
  private bestGhost: GhostData | null = null;
  private bestLap = Infinity;
  private tutorialIdx = 0;
  private promptTimer = 0;
  private finishedLocal = false;
  /** When the local player crossed the line (performance.now(), ms; 0 = not yet). */
  finishedAt = 0;
  private resultSent = false;
  private wasNitro = false;
  /** Pass-by whooshes: the focused car's s last frame, and how far inside a tunnel the sound is (0..1). */
  private passS: number | null = null;
  private tunnelMix = 0;
  private wasWall = false;
  /** Time of the last whoosh per side (left, centre, right): dense streets would otherwise hiss continuously. */
  private readonly passAt = [0, 0, 0];
  private wasBraking = false;
  private slideHold = 0;
  onResult: ((r: RaceResult) => void) | null = null;

  constructor(readonly setup: RaceSetup, private readonly deps: RaceDeps) {
    const rc = new RaceController(setup.config, deps.renderer, deps.factory, deps.human, deps.keyboard, setup.session);
    this.rc = rc;
    rc.chase.mode = deps.cameraMode;
    const s = rc.session;
    this.frameEvents = s.racers.map(() => 0);
    this.frameStrength = s.racers.map(() => 0);
    // Online horns: heard at the car that honked, relative to the camera.
    s.onHorn = (i) => {
      const v = rc.views[i];
      if (!v || rc.paused) return;
      const cam = rc.camera;
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
      const to = v.position.clone().sub(cam.position);
      const dist = to.length();
      deps.audio.hornAt(dist, right.dot(to.normalize()) * 0.8);
    };
    this.effects = new Effects(rc.world.scene, rc.camera, rc.views, s.racers, deps.trailColor);
    this.effects.setLight({ day: 1, dusk: 0.6, night: 0.3 }[s.config.timeOfDay] ?? 1);
    this.effects.setSnow(rc.world.snowAt);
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
      this.hideGhost();
    }

    const me = s.localIndex >= 0 ? s.racers[s.localIndex] : undefined;
    // Frostpeak: a colder mountain wind (set first: startRace starts its recorded loop).
    deps.audio.windCold = THEMES[s.track.theme].scenery === 'winter' ? 1 : 0;
    deps.audio.startRace(s.racers.length, me ? { index: s.localIndex, carId: me.config.carId, topSpeed: me.baseStats.topSpeed } : undefined);
    rc.hooks = {
      onTick: () => this.onTick(),
      onEvent: (e) => this.onEvent(e),
      onFrame: (_rc, dt) => this.onFrame(dt),
    };
    if (setup.level?.tutorial) this.hud.showPrompt(...TUTORIAL.throttle!);
    if (setup.config.mode === 'multiplayer') {
      this.tagLayer = document.createElement('div');
      this.tagLayer.className = 'name-tags';
      s.racers.forEach((r, i) => {
        if (i === s.localIndex) return;
        const el = document.createElement('div');
        el.className = `name-tag${r.config.netBot ? ' bot' : ''}`;
        const ping = document.createElement('small');
        ping.className = 'tag-ping';
        el.append(r.config.name, ping);
        el.style.setProperty('--tag', `#${r.config.color.toString(16).padStart(6, '0')}`);
        this.tagLayer!.append(el);
        this.nameTags.push({ el, ping, index: i });
      });
      deps.ui.append(this.tagLayer);
    }
    deps.renderer.prewarm();
  }

  /** Online: refresh the HUD ping and the ping next to each player's name, twice a second. */
  private updateNet(dt: number): void {
    const net = this.setup.net;
    if (!net) return;
    this.netTimer -= dt;
    if (this.netTimer > 0) return;
    this.netTimer = 0.5;
    this.hud.setNet(net.isHost ? 'host' : net.hostId ? (net.ping(net.hostId) ?? null) : null);
    const racers = this.rc.session.racers;
    for (const t of this.nameTags) {
      const r = racers[t.index]!;
      if (r.config.netBot) continue;
      const p = net.ping(r.config.id);
      t.ping.textContent = p == null ? '' : `${Math.round(p)}ms`;
    }
  }

  /** Place the name tags over the cars (screen space; hidden behind the camera, faded with distance). */
  private updateNameTags(): void {
    if (!this.tagLayer) return;
    // Results (and the finish cinematic) belong to the menus: no labels over them.
    this.tagLayer.hidden = this.rc.session.over;
    if (this.tagLayer.hidden) return;
    const cam = this.rc.camera;
    const w = this.tagLayer.clientWidth;
    const hgt = this.tagLayer.clientHeight;
    const shown: { t: { el: HTMLElement; ping: HTMLElement; index: number }; x: number; y: number; dist: number }[] = [];
    for (const t of this.nameTags) {
      const v = this.rc.views[t.index]!;
      _tag.copy(v.position);
      _tag.y += 1.7;
      const dist = _tag.distanceTo(cam.position);
      _tag.project(cam);
      const visible = !v.hidden && _tag.z < 1 && dist < 260 && Math.abs(_tag.x) < 1.2 && Math.abs(_tag.y) < 1.2;
      t.el.style.display = visible ? '' : 'none';
      if (visible) shown.push({ t, x: ((_tag.x + 1) / 2) * w, y: ((1 - _tag.y) / 2) * hgt, dist });
    }
    // Nearest first keeps its place; a tag that would overlap one already placed moves up above it.
    shown.sort((a, b) => a.dist - b.dist);
    const placed: { x: number; y: number; w: number }[] = [];
    for (const s of shown) {
      const tw = s.t.el.offsetWidth || 80;
      let y = s.y;
      for (const p of placed) if (Math.abs(p.x - s.x) < (p.w + tw) / 2 + 4 && Math.abs(p.y - y) < 16) y = p.y - 16;
      placed.push({ x: s.x, y, w: tw });
      // Slightly smaller further away, like a label in the world.
      const k = Math.max(0.75, Math.min(1, 1.15 - s.dist / 300));
      s.t.el.style.transform = `translate(${s.x}px, ${y}px) translate(-50%, -100%) scale(${k.toFixed(3)})`;
      s.t.el.style.opacity = String(Math.max(0.25, Math.min(1, 1.4 - s.dist / 180)));
    }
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
    // A flying-lap ghost joins as the player crosses the line on lap 1.
    if (this.ghostWaiting && local && local.progress.unwrapped >= 0) {
      this.ghostWaiting = false;
      this.restartGhost();
    }
    if (this.ghostPlayer && s.phase === 'racing' && !this.ghostWaiting) {
      if (!this.ghostPlayer.done) this.ghostPlayer.tick();
      else this.hideGhost();
    }
  }

  private onEvent(e: RaceEvent): void {
    const s = this.rc.session;
    const a = this.deps.audio;
    const li = s.localIndex;
    const local = this.rc.local;
    switch (e.type) {
      case 'countdown':
        // The count shows on the start gantry's LED board and lights (READY, SET, GO), not on screen (user).
        a.beep(false);
        break;
      case 'go':
        a.beep(true);
        a.fadeInRaceMusic();
        if (local) this.recorder.begin(local.car, local.progress);
        // A ghost of a flying lap (lap 2+) starts at the line at full speed: started at GO it appeared ahead of the
        // grid (user). It waits and starts as the player crosses the line (sitting out all of lap 1 looked broken,
        // user). A lap-1 ghost starts at GO from the grid like the player.
        if (this.ghostPlayer?.standingStart) this.restartGhost();
        else this.ghostWaiting = !!this.ghostPlayer;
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
      case 'left':
        this.hud.toast(`${s.racers[e.racer]!.config.name} left the race`, 'warn');
        break;
      case 'nitroBonus':
        if (e.racer === li && local && !local.finished) {
          if (e.kind === 'overtake') this.tally.overtakes++;
          else if (e.kind === 'closePass') this.tally.closePasses++;
          a.nitroBonus(e.kind === 'closePass');
          const what = e.kind === 'overtake' ? 'OVERTAKE' : e.kind === 'closePass' ? 'CLOSE PASS' : 'BUMP';
          this.hud.toast(`${what}  +${e.amount} NITRO`, 'good');
        }
        break;
      case 'pickup':
        if (e.racer === li && local && !local.finished) {
          const p = e.kind === 'bottle' ? s.track.bottles[e.index]! : s.track.boxes[e.index]!;
          frameMatrix(s.track, p.s, p.d, p.y, _m);
          this.effects.coinSparkle(_p.setFromMatrixPosition(_m));
          if (e.kind === 'bottle') {
            // Bottles come in runs (a bend, a kicker arc): one toast that counts up.
            this.bottleRun = s.raceTime - this.bottleAt < 1.5 ? this.bottleRun + e.amount : e.amount;
            this.bottleAt = s.raceTime;
            a.pickup('bottle');
            this.hud.toast(`NITRO BOTTLE  +${this.bottleRun}`, 'good', 'bottle');
          } else {
            const size = Math.min(1, e.amount / 60);
            a.pickup('box', size);
            this.hud.toast(`${size > 0.6 ? 'MEGA NITRO' : size > 0.25 ? 'NITRO BOOST' : 'NITRO'}  +${e.amount}`, 'good');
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
      const g = this.recorder.finish(cfg.trackId, local.config.carId, local.config.color, cfg.seed, local.config.upgrades);
      if (g && lapTime < this.bestLap) {
        const pb = isFinite(this.bestLap);
        this.bestLap = lapTime;
        this.bestGhost = g;
        if (cfg.mode === 'timetrial' && pb) this.hud.toast('NEW BEST LAP', 'good');
      }
    }
    if (!local.finished) this.recorder.begin(local.car, local.progress);
    // Each new lap races the ghost again from the line (a standing-start ghost only fits lap 1).
    this.ghostWaiting = false;
    if (!this.ghostPlayer?.standingStart) this.restartGhost();
  }

  private restartGhost(): void {
    if (!this.ghostPlayer || !this.ghostView) return;
    this.ghostPlayer.restart();
    this.ghostView.hidden = false;
  }

  /** `hidden` only takes effect in `CarView.update`, which isn't called while hidden: hide the model directly too,
   * or it shows at the track origin (the start line) until the first update (user). */
  private hideGhost(): void {
    if (!this.ghostView) return;
    this.ghostView.hidden = true;
    this.ghostView.model.root.visible = false;
  }

  private localFinished(position: number): void {
    this.finishedLocal = true;
    this.finishedAt = performance.now();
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
      id: r.config.id,
      bot: r.config.kind === 'bot' || !!r.config.netBot,
      name: r.config.name,
      carId: r.config.carId,
      color: r.config.color,
      time: r.finishTime,
      estimated: r.estimated,
      isPlayer: r.config.kind === 'human',
      left: r.left,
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
      feats: { ...this.tally },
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
      // Snowmen (Frostpeak): any car shown here bursts the ones it drives through (visual only, nothing sent online).
      const men = rc.world.snowmen;
      if (men) {
        men.update(rc.time, rc.views.map((v) => v.position), (pos, c) => {
          const v = rc.views[c]!;
          this.effects.snowBurst(pos, v.forward.x, v.forward.z, Math.abs(s.racers[c]?.car.v ?? 0));
          const cam = rc.camera;
          const dir = _d.copy(pos).sub(cam.position);
          const dist = dir.length();
          const right = _p.set(1, 0, 0).applyQuaternion(cam.quaternion);
          a.snowPoof(Math.max(0, 1 - dist / 90), right.dot(dir.normalize()) * 0.8);
        });
      }
      if (local && s.phase === 'racing' && !local.finished) {
        const le = this.frameEvents[s.localIndex] ?? 0;
        if (local.car.drifting) this.tally.driftTime += dt;
        if (local.car.nitroActive) this.tally.nitroTime += dt;
        if (le & CarEvent.DRIFT_BOOST) this.tally.drifts++;
        if (le & CarEvent.SLINGSHOT) this.tally.slingshots++;
        if (local.car.airborne && !local.car.falling) this.tally.airTime += dt;
        if (le & CarEvent.LAND_PERFECT) this.tally.perfectLandings++;
      }
      if (local && s.phase === 'racing') this.jumpFeel(local, this.frameEvents[s.localIndex] ?? 0, dt);
    }
    this.updateNameTags();
    this.updateNet(dt);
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
    if (local && !rc.paused) {
      a.playerCar({
        v: local.car.v,
        throttle: local.input.throttle,
        brake: local.input.brake,
        nitro: local.car.nitroActive,
        airborne: local.car.airborne,
        countdown: s.phase === 'countdown',
        countdownLeft: s.phase === 'countdown' ? s.countdown : 0,
      });
      if (this.deps.keyboard.consume('KeyH') && !s.over) {
        a.horn();
        // Online: everyone else hears it at your car.
        s.honk();
      }
    }
    const fr = s.racers[rc.focus]!;
    const ev = this.frameEvents[rc.focus]!;
    const str = this.frameStrength[rc.focus]!;
    if (!rc.paused) {
      const sliding = !fr.car.airborne && (fr.car.drifting || Math.abs(fr.car.slip) > 0.15) && fr.car.v > 12 ? 1 : 0;
      const track = s.track;
      const inTunnel = (sampleTrack(track, fr.car.s, _ts).flags & TrackFlag.TUNNEL) !== 0;
      this.tunnelMix += ((inTunnel ? 1 : 0) - this.tunnelMix) * Math.min(1, dt * 5);
      a.loops(sliding, fr.car.nitroActive, fr.car.v, fr.car.draft * fr.car.towPower, this.tunnelMix);
      // A short hold: a slide that drops out for a frame or two keeps its screech instead of restarting a sample.
      this.slideHold = sliding ? 0.15 : this.slideHold - dt;
      a.drift(this.slideHold > 0, fr.car.v);
      // Whoosh past lamp posts, trees, signs, gantries, pylons and tunnel mouths.
      if (this.passS !== null && !fr.car.falling) {
        const moved = loopDelta(this.passS, fr.car.s, track.length);
        if (moved > 0 && moved < 40) {
          for (const p of rc.world.passBys) {
            const ahead = loopDelta(this.passS, p.s, track.length);
            if (ahead <= 0 || ahead > moved) continue;
            const off = p.d === 0 ? 0 : p.d - fr.car.d;
            const side = p.d === 0 ? 1 : off < 0 ? 0 : 2;
            if (rc.time - this.passAt[side]! < (p.size >= 1 ? 0.05 : 0.14)) continue;
            this.passAt[side] = rc.time;
            const near = 1 / (1 + Math.max(0, Math.abs(off) - 1.5) / 3);
            a.passBy(p.size, off / 6, fr.car.v, near);
          }
        }
      }
      this.passS = fr.car.s;
      if (fr.car.nitroActive && !this.wasNitro) {
        a.nitroStart();
        if (rc.focus === s.localIndex) this.hud.nitroKick();
      }
      // Brake squeal on a hard stop at speed, once per press.
      const braking = fr.input.brake > 0.5 && fr.car.v > 18 && !fr.car.airborne;
      if (braking !== this.wasBraking) a.brake(braking, fr.car.v);
      this.wasBraking = braking;
      this.wasNitro = fr.car.nitroActive;
      // Wall: a hit sound when contact starts (or on a hard knock), then a continuous grind while it lasts.
      const touching = (ev & CarEvent.WALL) !== 0;
      if (touching && (!this.wasWall || str > 8)) a.wall(str);
      a.scrape(touching ? fr.car.v : 0);
      this.wasWall = touching;
      if (ev & CarEvent.HAZARD) a.hazard();
      if (ev & CarEvent.BUMP) a.wall(str * 0.7);
      if (ev & (CarEvent.LAND_GOOD | CarEvent.LAND_BAD)) a.thud(str);
      if (ev & CarEvent.BOOST_PAD) a.boost();
      if (ev & CarEvent.DRIFT_BOOST) a.driftBoost();
      if (ev & CarEvent.SLINGSHOT) a.slingshot();
      if (ev & CarEvent.FELL) a.fall();
      if (local && rc.focus === s.localIndex && !local.finished) {
        if (ev & CarEvent.TRICK_DONE) {
          a.trick();
          this.hud.toast('TRICK LANDED  +NITRO', 'good');
        }
        if (ev & CarEvent.LAND_BAD) this.hud.toast('BAD LANDING', 'warn');
        if (ev & CarEvent.DRIFT_BOOST) this.hud.toast('DRIFT BONUS  +NITRO', 'good');
        if (ev & CarEvent.LOOP_ASSIST) {
          /* quiet assist */
        }
      }
    } else {
      a.loops(0, false, 0);
      a.drift(false);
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

  /**
   * Kicker jumps: a whoosh and a wider lens at takeoff (no slow motion: removed on every map, user 2026-12-10); on
   * landing the distance flown, and the perfect-landing nitro.
   */
  private jumpFeel(local: Racer, ev: number, dt: number): void {
    const car = local.car;
    const rc = this.rc;
    if (ev & CarEvent.TAKEOFF) {
      this.jumpFrom = local.progress.unwrapped;
      this.jumpAir = 0;
      // A real launch off a ramp (not a car lifting off a crest).
      if (car.vy > 5 && rc.focus === rc.session.localIndex) {
        this.deps.audio.passBy(3, 0, car.v, 1);
        rc.chase.punch(1.6);
      }
    }
    if (car.airborne && !car.falling) this.jumpAir += dt;
    if (ev & (CarEvent.LAND_GOOD | CarEvent.LAND_BAD) && this.jumpAir > 0.5 && !local.finished) {
      const dist = Math.round(local.progress.unwrapped - this.jumpFrom);
      if (ev & CarEvent.LAND_PERFECT) this.hud.toast(`PERFECT LANDING  ${dist} m  +NITRO`, 'good');
      else if (ev & CarEvent.LAND_GOOD) this.hud.toast(`JUMP  ${dist} m`, 'good');
      this.jumpAir = 0;
    }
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
    this.tagLayer?.remove();
    this.rc.dispose();
  }
}
