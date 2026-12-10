import { BotDriver } from './bot.js';
import { CarEvent, createCarState, copyCarState, placeCar, type CarState } from './car.js';
import { carStats, copyStats, type CarId, type CarStats, type CarUpgrades } from './cars.js';
import type { WheelSetup } from './wheels.js';
import {
  BUMP_NITRO,
  BUMP_NITRO_MIN_DV,
  CAR_HALF_WIDTH,
  CAR_LENGTH,
  CLOSE_PASS_NITRO,
  BOTTLE_NITRO,
  CATCHUP_GAP,
  CATCHUP_MAX,
  CATCHUP_MIN,
  COIN_NITRO,
  COUNTDOWN_TIME,
  DRAFT_LATERAL,
  DRAFT_MIN_SPEED,
  DRAFT_RANGE,
  LAUNCH_WINDOW,
  MAX_NITRO,
  NEAR_MISS_GAP,
  OVERTAKE_NITRO,
  PASS_COOLDOWN,
  SIM_DT,
} from './constants.js';
import { copyInput, createInput, quantizeInput, type Input } from './input.js';
import { clamp, loopDelta, wrapS } from './math.js';
import { RacerProgress, collectBottles, driveTick, DriveResult, pickupInReach, pickupNitro } from './progress.js';
import { Rng } from './rng.js';
import { getTrackDef } from './tracks/index.js';
import { buildTrack, createSample, laneLineD, sampleTrack, type TimeOfDay, type Track } from './track/track.js';

export type NitroBonusKind = 'overtake' | 'closePass' | 'bump';

export type RaceMode = 'campaign' | 'quick' | 'timetrial' | 'attract' | 'multiplayer';
export type RacePhase = 'countdown' | 'racing' | 'finished';
/** How a racer's car is driven. 'remote' cars are written from outside (Phase 2 host/guest). */
export type ControllerKind = 'human' | 'bot' | 'remote';

export interface RacerConfig {
  id: string;
  name: string;
  carId: CarId;
  color: number;
  kind: ControllerKind;
  /** Bot skill 0..1. */
  skill?: number;
  boss?: boolean;
  /** Bot top-speed (and acceleration) factor over its car's stats; omitted = from skill (+ the boss bonus). */
  pace?: number;
  /** Multiplayer: a bot filling an empty place (its kind is 'remote' on guests). */
  netBot?: boolean;
  /** Upgrade levels; omitted = fully upgraded (multiplayer races everyone at full spec). */
  upgrades?: CarUpgrades;
  /** Body graphics (VINYLS index); omitted = the factory livery. */
  vinyl?: number;
  /** Nitro flame colour (NITRO_COLORS index); omitted = blue. */
  nitro?: number;
  /** Rim style and colours, tyre smoke (wheels.ts); omitted = factory wheels. */
  wheels?: WheelSetup;
}

export interface RaceConfig {
  mode: RaceMode;
  trackId: string;
  reversed: boolean;
  laps: number;
  timeOfDay: TimeOfDay;
  hazardDensity: number;
  seed: number;
  /** 0..1 strength of rubber-banding for bots. */
  rubberBand: number;
  coins: boolean;
  /** Multiplayer lobby option: car stats pulled towards the average (see carStats). */
  balancedCars?: boolean;
  /** Multiplayer lobby option: mystery boxes on track, more nitro the further behind the leader. */
  catchUp?: boolean;
  /** Christmas decorations on tracks that have them (Frostpeak Pass): the player's choice, online the host's. Missing = on. */
  decorations?: boolean;
  racers: RacerConfig[];
  level?: number;
}

export interface Racer {
  index: number;
  config: RacerConfig;
  car: CarState;
  /** State at the previous tick, for interpolated rendering. */
  prev: CarState;
  baseStats: CarStats;
  stats: CarStats;
  input: Input;
  progress: RacerProgress;
  bot: BotDriver | null;
  finished: boolean;
  /** Seconds since this racer crossed the line (0 while racing). Finished bots coast to a stop and retire. */
  finishedFor: number;
  /** Seconds from GO. */
  finishTime: number;
  estimated: boolean;
  position: number;
  lapStartTime: number;
  lapTimes: number[];
  bestLap: number;
  coins: number;
  /** Coins taken this lap (index into track.coins). */
  coinTaken: Uint8Array;
  /** Nitro bottles and mystery boxes taken this lap (index into track.bottles / track.boxes). */
  bottleTaken: Uint8Array;
  boxTaken: Uint8Array;
  /** Countdown launch: time of first throttle press relative to GO (negative = before). */
  launchPress: number;
  /** Car events accumulated since the consumer last cleared them. */
  pendingEvents: number;
  pendingStrength: number;
  /** Multiplayer: this player disconnected mid-race (the race no longer waits for them). */
  left: boolean;
}

export type RaceEvent =
  | { type: 'countdown'; n: number }
  | { type: 'go' }
  | { type: 'launch'; racer: number; good: boolean }
  | { type: 'lap'; racer: number; lap: number; time: number }
  | { type: 'checkpoint'; racer: number }
  | { type: 'finish'; racer: number; position: number; time: number }
  | { type: 'coin'; racer: number; coin: number }
  | { type: 'reset'; racer: number }
  /** Multiplayer: a player left mid-race. */
  | { type: 'left'; racer: number }
  /** Nitro for attacking: passing `other`, passing it very close, or bumping into it from behind. */
  | { type: 'nitroBonus'; racer: number; other: number; kind: NitroBonusKind; /** Tank units added. */ amount: number }
  /** A nitro bottle or (catch-up items) a mystery box was picked up; `amount` is tank units added. */
  | { type: 'pickup'; racer: number; kind: 'bottle' | 'box'; index: number; amount: number }
  | { type: 'raceOver' };

/** The race state machine: countdown, racing, finished; validation and ranking. */
export interface RaceSession {
  readonly config: RaceConfig;
  readonly track: Track;
  readonly phase: RacePhase;
  /** Seconds until GO during the countdown. */
  readonly countdown: number;
  /** Seconds since GO. */
  readonly raceTime: number;
  readonly racers: readonly Racer[];
  /** Index of the racer this client controls, or -1. */
  readonly localIndex: number;
  /** True once results are final. */
  readonly over: boolean;
  setInput(index: number, input: Input): void;
  tick(dt: number): void;
  /** Racers sorted by current position. */
  standings(): readonly Racer[];
  drainEvents(): RaceEvent[];
  totalCoins(): number;
}

export const GRID_SPACING = 9;
/** Multiplayer: once the first player finishes, the others have this long before results are final. */
export const MP_FINISH_GRACE = 30;
/** Singleplayer: seconds after the player finishes before the results (cars still racing get estimated times). */
export const FINISH_GRACE = 2.5;
/** Grid lanes per slot, as -1 / +1 / 0 = left / right / middle lane (centres from `gridLaneD`). */
export const GRID_LANES = [-1, 1, 0];
/**
 * Sideways position of a grid slot: the middle of its painted lane. The lane centres are 2x the dashed lines'
 * distance from the centre (5.5 m on the bridge tracks, 6 m on Downtown); a fixed 4 m put the side cars next to the
 * dashed line (user).
 */
export function gridLaneD(track: Track, s: number, slot: number): number {
  const w = sampleTrack(track, s, createSample()).width;
  return GRID_LANES[slot % 3]! * 2 * laneLineD(w, !!track.solidWalls);
}
/**
 * A car alone on the grid (time trial) starts this far before the line: at 6 m the chase camera sat under the start
 * gantry and cut off its LED board (user).
 */
export const SOLO_GRID_BACK = 20;
/** The front of a full grid, for the same reason (user: front-row players online could not see READY / SET / GO). */
export const GRID_FRONT = 20;

export function createRaceTrack(cfg: RaceConfig): Track {
  return buildTrack(getTrackDef(cfg.trackId), { reversed: cfg.reversed, hazardDensity: cfg.hazardDensity, seed: cfg.seed });
}

/** Phase 1 session: everything simulated in this process. Phase 2 hosts reuse it with 'remote' racers. */
export class LocalRaceSession implements RaceSession {
  readonly track: Track;
  phase: RacePhase = 'countdown';
  countdown = COUNTDOWN_TIME;
  raceTime = 0;
  readonly racers: Racer[] = [];
  readonly localIndex: number;
  /** Multiplayer: another racer honked (index into `racers`). The client plays it at that car. */
  onHorn: ((index: number) => void) | null = null;
  private readonly lastHorn = new Map<number, number>();
  over = false;
  /** Seconds after the local finisher before results are forced. */
  protected finishGrace = -1;
  protected events: RaceEvent[] = [];
  /** False on multiplayer guests: the host decides when the race is over (see NetworkRaceSession). */
  protected autoClose = true;
  private lastCountdownN = 4;
  protected readonly sorted: Racer[] = [];
  private readonly rng: Rng;
  ticks = 0;

  constructor(readonly config: RaceConfig, track?: Track) {
    this.track = track ?? createRaceTrack(config);
    this.rng = new Rng(config.seed);
    this.localIndex = config.racers.findIndex((r) => r.kind === 'human');
    const L = this.track.length;
    config.racers.forEach((rc, i) => {
      const car = createCarState();
      const solo = config.racers.length === 1;
      const s = solo ? L - SOLO_GRID_BACK : L - GRID_FRONT - i * GRID_SPACING;
      placeCar(car, s, solo ? 0 : gridLaneD(this.track, s, i), 0);
      // An empty tank at the start (user): the first gears are heard, not skipped with nitro.
      car.nitro = 0;
      const baseStats = carStats(rc.carId, !!config.balancedCars, rc.upgrades);
      const progress = new RacerProgress(this.track);
      progress.init(car.s);
      const bot =
        rc.kind === 'bot' ? new BotDriver(rc.skill ?? 0.5, (config.seed * 31 + i * 7919) >>> 0, i === 0 ? -1 : i === 1 ? 1 : 0) : null;
      const racer: Racer = {
        index: i,
        config: rc,
        car,
        prev: copyCarState(createCarState(), car),
        baseStats,
        stats: copyStats({ ...baseStats }, baseStats),
        input: createInput(),
        progress,
        bot,
        finished: false,
        finishedFor: 0,
        finishTime: 0,
        estimated: false,
        position: i + 1,
        lapStartTime: 0,
        lapTimes: [],
        bestLap: Infinity,
        coins: 0,
        coinTaken: new Uint8Array(this.track.coins.length),
        bottleTaken: new Uint8Array(this.track.bottles.length),
        boxTaken: new Uint8Array(this.track.boxes.length),
        launchPress: Infinity,
        pendingEvents: 0,
        pendingStrength: 0,
        left: false,
      };
      if (bot) {
        // Bot pace scales with skill; bosses get extra.
        const k = rc.pace ?? 0.9 + 0.13 * (rc.skill ?? 0.5) + (rc.boss ? 0.035 : 0);
        const ka = rc.pace ?? 0.9 + 0.2 * (rc.skill ?? 0.5);
        racer.baseStats = { ...baseStats, topSpeed: baseStats.topSpeed * k, accel: baseStats.accel * ka };
        copyStats(racer.stats, racer.baseStats);
      }
      this.racers.push(racer);
      this.sorted.push(racer);
    });
  }
  /** The local player honked: online sessions send it to the others (offline there is no one to tell). */
  honk(): void {}

  /**
   * Online: the countdown waits here (lights dark) until every player has loaded the track; see HostRaceSession.
   * Offline races never hold.
   */
  holdStart = false;
  /** This client finished loading the track (online sessions tell the host; offline: nothing to do). */
  markLoaded(): void {}

  /** At most one horn per racer every 0.3 s (`now` in seconds), so a held key or a bad peer can't flood the channel. */
  protected hornAllowed(index: number, now: number): boolean {
    const last = this.lastHorn.get(index) ?? -Infinity;
    if (now - last < 0.3) return false;
    this.lastHorn.set(index, now);
    return true;
  }


  setInput(index: number, input: Input): void {
    const r = this.racers[index];
    if (!r) return;
    copyInput(r.input, input);
    quantizeInput(r.input);
  }

  /** Phase 2: overwrite a remote racer's car with a received snapshot. */
  setRemoteState(index: number, state: Partial<CarState>): void {
    const r = this.racers[index];
    if (!r || r.config.kind !== 'remote') return;
    Object.assign(r.car, state);
  }

  tick(dt: number = SIM_DT): void {
    this.ticks++;
    for (const r of this.racers) copyCarState(r.prev, r.car);
    this.preTick();
    if (this.phase === 'countdown') {
      if (!this.holdStart) this.tickCountdown(dt);
      return;
    }
    this.raceTime += dt;
    this.applyRubberBand();
    this.updateDrafts();
    for (const r of this.racers) this.tickRacer(r, dt);
    if (this.config.mode === 'multiplayer') this.softNudge();
    else this.collide();
    this.checkPasses();
    this.rank();
    if (this.finishGrace >= 0 && this.autoClose) {
      this.finishGrace += dt;
      if (this.config.mode === 'multiplayer') {
        // Bots never hold a multiplayer race up; players get MP_FINISH_GRACE after the first finisher.
        const playersDone = this.racers.every((r) => r.finished || r.left || r.config.kind === 'bot');
        if (playersDone || this.finishGrace > MP_FINISH_GRACE) this.finishRace();
      } else {
        const allDone = this.racers.every((r) => r.finished);
        if (allDone || this.finishGrace > FINISH_GRACE) this.finishRace();
      }
    }
  }

  /** A car this client simulates (not a remote player's), still racing. */
  private simulates(r: Racer): boolean {
    return r.config.kind !== 'remote' && !r.finished;
  }

  /** Another car that still counts on track: not retired, gone, falling or blinking back in. */
  private present(r: Racer): boolean {
    const c = r.car;
    return !r.left && !(r.finished && (r.config.kind === 'bot' || r.config.netBot)) && !c.falling && c.blink <= 0;
  }

  /**
   * Slipstream: each car this client simulates looks for a car ahead within DRAFT_RANGE and roughly in its lane;
   * the closer and the more centred, the stronger. Remote cars are seen where this client shows them, so it works
   * online without extra messages. stepCar turns the target into speed, nitro and the slingshot.
   */
  private updateDrafts(): void {
    const L = this.track.length;
    for (const a of this.racers) {
      if (a.config.kind === 'remote') continue;
      const ca = a.car;
      ca.draftTarget = 0;
      if (a.finished || ca.falling || ca.airborne || ca.v < DRAFT_MIN_SPEED) continue;
      for (const b of this.racers) {
        if (b === a || !this.present(b)) continue;
        const cb = b.car;
        if (cb.v < DRAFT_MIN_SPEED || cb.airborne || Math.abs(ca.y - cb.y) > 1.4) continue;
        const gap = loopDelta(ca.s, cb.s, L);
        if (gap < CAR_LENGTH || gap > DRAFT_RANGE) continue;
        const off = Math.abs(cb.d - ca.d) / DRAFT_LATERAL;
        if (off >= 1) continue;
        const near = 1 - (gap - CAR_LENGTH) / (DRAFT_RANGE - CAR_LENGTH);
        const strength = (0.45 + 0.55 * near) * (1 - off * off);
        if (strength > ca.draftTarget) {
          ca.draftTarget = strength;
          ca.draftSpeed = cb.v;
          ca.draftGap = gap;
          ca.draftD = cb.d;
        }
      }
    }
  }

  /** Per ordered pair (a * n + b): which side of b car a was on last tick (-1 behind, 1 ahead, 0 unknown). */
  private passSide = new Int8Array(0);
  /** Per ordered pair: race time of a's last pass or bump bonus on b. */
  private bonusAt = new Float64Array(0);

  /** `seconds` of nitro for this car (tank units depend on the car: see DRAFT_NITRO_PER_S). */
  private awardNitro(r: Racer, other: Racer, kind: NitroBonusKind, seconds: number): void {
    const k = r.index * this.racers.length + other.index;
    if (this.raceTime - this.bonusAt[k]! < PASS_COOLDOWN) return;
    this.bonusAt[k] = this.raceTime;
    const amount = pickupNitro(seconds, r.stats);
    r.car.nitro = Math.min(MAX_NITRO, r.car.nitro + amount);
    this.events.push({ type: 'nitroBonus', racer: r.index, other: other.index, kind, amount });
  }

  /** Overtakes: a car this client simulates moved from behind another car to ahead of it. Closer passes pay more. */
  private checkPasses(): void {
    const rs = this.racers;
    const n = rs.length;
    if (this.passSide.length !== n * n) {
      this.passSide = new Int8Array(n * n);
      this.bonusAt = new Float64Array(n * n).fill(-1e9);
    }
    for (const a of rs) {
      for (const b of rs) {
        if (b === a) continue;
        const k = a.index * n + b.index;
        if (!this.simulates(a) || !this.present(a) || !this.present(b) || b.finished) {
          this.passSide[k] = 0;
          continue;
        }
        const ahead = a.progress.unwrapped - b.progress.unwrapped;
        const side = ahead >= 0 ? 1 : -1;
        const was = this.passSide[k]!;
        this.passSide[k] = side;
        // Only a real pass: from just behind to just ahead (not a lap's worth of wrap or a respawn jump).
        if (was !== -1 || side !== 1 || ahead > 12 || a.car.v < DRAFT_MIN_SPEED) continue;
        const sideGap = Math.abs(b.car.d - a.car.d) - CAR_HALF_WIDTH * 2;
        const close = sideGap < NEAR_MISS_GAP && Math.abs(a.car.y - b.car.y) < 1.4;
        this.awardNitro(a, b, close ? 'closePass' : 'overtake', close ? CLOSE_PASS_NITRO : OVERTAKE_NITRO);
      }
    }
  }

  /** Subclass hook, after `prev` was saved and before anything moves (network sessions write remote cars here). */
  protected preTick(): void {}

  private tickCountdown(dt: number): void {
    this.countdown -= dt;
    const n = Math.ceil(this.countdown);
    if (n < this.lastCountdownN && n >= 1 && n <= 3) {
      this.events.push({ type: 'countdown', n });
    }
    this.lastCountdownN = n;
    // Record the first throttle press for each racer (bots decide from skill).
    for (const r of this.racers) {
      if (r.config.kind === 'human' && r.input.throttle > 0 && r.launchPress === Infinity) r.launchPress = -this.countdown;
      if (r.config.kind === 'human' && r.input.throttle <= 0) r.launchPress = Infinity;
    }
    if (this.countdown <= 0) {
      this.phase = 'racing';
      this.raceTime = -this.countdown;
      this.events.push({ type: 'go' });
      for (const r of this.racers) {
        let good = false;
        let early = false;
        if (r.bot) {
          good = this.rng.chance((r.config.skill ?? 0.5) * 0.75);
        } else if (r.config.kind === 'human') {
          good = r.launchPress >= -LAUNCH_WINDOW && r.launchPress <= 0.001;
          early = r.launchPress < -1.2 && r.launchPress !== Infinity;
        }
        if (good) {
          r.car.boostTime = 1.1;
          r.car.v = 10;
        } else if (early) {
          r.car.slowTime = 0.7;
        }
        if (r.config.kind === 'human') this.events.push({ type: 'launch', racer: r.index, good });
      }
    }
  }

  private applyRubberBand(): void {
    const rb = this.config.rubberBand;
    const human = this.localIndex >= 0 ? this.racers[this.localIndex]! : null;
    for (const r of this.racers) {
      if (!r.bot) continue;
      copyStats(r.stats, r.baseStats);
      if (!human || rb <= 0 || human.finished) continue;
      const gap = r.progress.unwrapped - human.progress.unwrapped;
      const m = gap > 0 ? 1 - rb * 0.1 * clamp(gap / 160, 0, 1) : 1 + rb * 0.08 * clamp(-gap / 160, 0, 1);
      r.stats.topSpeed *= m;
    }
  }

  private tickRacer(r: Racer, dt: number): void {
    if (r.config.kind === 'remote') {
      if (r.finished) r.finishedFor += dt;
      r.progress.update(r.car.s);
      this.afterMove(r);
      return;
    }
    if (r.bot) r.bot.update(r.car, this.track, r.stats, dt, r.input);
    if (r.finished) {
      r.finishedFor += dt;
      // A bot that has finished lifts off and coasts to a stop instead of lapping the field (the client fades it out).
      // The player's car does the same under its finish autopilot: at full throttle the engine sat in one gear
      // through the whole finish cinematic.
      if (r.config.kind === 'bot' || r.config.kind === 'human') {
        r.input.throttle *= Math.max(0, 1 - r.finishedFor / 1.5);
        r.input.nitro = false;
        r.input.drift = false;
        // Brake only while still rolling: at a standstill the brake input means reverse.
        r.input.brake = r.finishedFor > 1.5 && r.car.v > 1 ? 0.6 : 0;
      }
    }
    const res = driveTick(r.car, r.progress, r.input, this.track, r.stats, dt);
    if (res === DriveResult.RESET) this.events.push({ type: 'reset', racer: r.index });
    r.pendingEvents |= r.car.events;
    r.pendingStrength = Math.max(r.pendingStrength, r.car.eventStrength);
    if (this.config.coins && r.config.kind === 'human' && !r.finished) this.collectCoins(r);
    if (!r.finished && !r.car.falling) this.collectPickups(r);
    this.afterMove(r);
  }

  private afterMove(r: Racer): void {
    const p = r.progress;
    if (p.crossed === 2) this.events.push({ type: 'checkpoint', racer: r.index });
    // A remote car's own client decides when it finished (finishRemote); its line crossings here only count laps.
    if (p.crossed === 1 && !r.finished && r.config.kind === 'remote') {
      r.lapStartTime = this.raceTime;
      return;
    }
    if (p.crossed === 1 && !r.finished) {
      const lapTime = this.raceTime - r.lapStartTime;
      r.lapTimes.push(lapTime);
      r.bestLap = Math.min(r.bestLap, lapTime);
      r.lapStartTime = this.raceTime;
      r.coinTaken.fill(0);
      r.bottleTaken.fill(0);
      r.boxTaken.fill(0);
      if (p.lap >= this.config.laps) {
        r.finished = true;
        // Sub-tick precision from overshoot past the line.
        const over = loopDelta(0, r.car.s, this.track.length);
        r.finishTime = this.raceTime - Math.max(0, over) / Math.max(r.car.v, 1);
        this.rank();
        this.events.push({ type: 'finish', racer: r.index, position: r.position, time: r.finishTime });
        if (r.index === this.localIndex || this.localIndex < 0 || (this.config.mode === 'multiplayer' && r.config.kind !== 'bot')) {
          if (this.finishGrace < 0) this.finishGrace = 0;
        }
        if (r.config.kind === 'human') {
          // Autopilot carries the car through the finish cinematic.
          r.bot = new BotDriver(0.7, 99, 0);
        }
      } else {
        this.events.push({ type: 'lap', racer: r.index, lap: p.lap + 1, time: lapTime });
      }
    }
  }

  /**
   * Multiplayer host: a remote player reports crossing the line at `time` (seconds from GO, their clock).
   * Accepted only once their car has covered nearly the whole distance here (cheating is otherwise not policed).
   */
  finishRemote(index: number, time: number): boolean {
    const r = this.racers[index];
    if (!r || r.config.kind !== 'remote' || r.finished || this.over) return false;
    const total = this.config.laps * this.track.length;
    if (r.progress.unwrapped < total - 400) return false;
    r.finished = true;
    r.finishTime = Math.max(0, time);
    this.rank();
    this.events.push({ type: 'finish', racer: r.index, position: r.position, time: r.finishTime });
    if (this.finishGrace < 0) this.finishGrace = 0;
    return true;
  }

  /** Multiplayer guest: mark another racer finished as the host reported it. */
  markFinished(index: number, time: number): void {
    const r = this.racers[index];
    if (!r || r.finished) return;
    r.finished = true;
    r.finishTime = time;
    this.rank();
    this.events.push({ type: 'finish', racer: r.index, position: r.position, time });
  }

  /** Multiplayer guest: final results from the host, in finishing order. Ends the race. */
  applyResults(results: readonly { i: number; t: number; e: boolean }[]): void {
    if (this.over) return;
    for (const res of results) {
      const r = this.racers[res.i];
      if (!r) continue;
      r.finished = true;
      r.finishTime = res.t;
      r.estimated = res.e;
    }
    const order = results.map((x) => x.i);
    this.sorted.sort((a, b) => {
      const ia = order.indexOf(a.index);
      const ib = order.indexOf(b.index);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    for (let i = 0; i < this.sorted.length; i++) this.sorted[i]!.position = i + 1;
    this.phase = 'finished';
    this.over = true;
    this.events.push({ type: 'raceOver' });
  }

  /** Multiplayer guest: live positions as the host ranks them (index per place). */
  applyOrder(order: readonly number[]): void {
    if (order.length !== this.racers.length) return;
    order.forEach((idx, place) => {
      const r = this.racers[idx];
      if (r) r.position = place + 1;
    });
    this.sorted.sort((a, b) => a.position - b.position);
  }

  /** Multiplayer: car pairs touching last tick ("a:b"), so a contact raises its effects once, when it starts. */
  private readonly contacts = new Set<string>();

  /**
   * Multiplayer contact: each car this client simulates reacts to touching another car, and only that car moves.
   * Nobody's car is moved by someone else's simulation, so every screen agrees; a full two-sided hit cannot be
   * resolved the same way on both ends at network latency.
   * A new contact is the "hit": one bump event (sparks, sound, camera), a small heading kick and a speed change.
   * While the cars keep touching they ease apart smoothly, without repeating the effects.
   */
  private softNudge(): void {
    const rs = this.racers;
    const L = this.track.length;
    const touching = new Set<string>();
    for (const a of rs) {
      if (a.config.kind === 'remote' || a.finished) continue;
      const ca = a.car;
      if (ca.falling || ca.blink > 0) continue;
      for (const b of rs) {
        if (b === a) continue;
        const cb = b.car;
        if (cb.falling || cb.blink > 0 || Math.abs(ca.y - cb.y) > 1.4) continue;
        if ((b.finished && b.config.kind === 'bot') || b.left) continue;
        const ds = loopDelta(ca.s, cb.s, L);
        const dd = cb.d - ca.d;
        const px = CAR_LENGTH - Math.abs(ds);
        const pd = CAR_HALF_WIDTH * 2 - Math.abs(dd);
        if (px <= 0 || pd <= 0) continue;
        const key = `${a.index}:${b.index}`;
        touching.add(key);
        const fresh = !this.contacts.has(key);
        const side = pd / (CAR_HALF_WIDTH * 2) < px / CAR_LENGTH;
        const dir = dd > 0 ? -1 : dd < 0 ? 1 : a.index < b.index ? -1 : 1;
        let strength = 0;
        if (side) {
          // Ease sideways out of the overlap (about 3-6 m/s), no teleport.
          ca.d += dir * Math.min(pd, 0.05 + pd * 0.1);
          if (fresh) {
            const closing = Math.abs(ca.vd - cb.vd);
            ca.yawOffset += dir * Math.min(0.08, 0.025 + closing * 0.012);
            ca.v *= 0.985;
            strength = 2 + closing;
          }
        } else if (ds > 0) {
          // We ran into the car ahead: we lose the speed difference and back off out of it.
          ca.s = wrapS(ca.s - Math.min(px, 0.05 + px * 0.2), L);
          if (fresh || ca.v > cb.v) {
            const dv = Math.max(0, ca.v - cb.v);
            ca.v -= dv * (fresh ? 0.6 : 0.2);
            if (fresh) strength = dv;
            if (fresh && dv > BUMP_NITRO_MIN_DV && this.present(b)) this.awardNitro(a, b, 'bump', BUMP_NITRO);
          }
        } else if (fresh) {
          // Hit from behind: a shove forward and a little twitch.
          const dv = Math.max(0, cb.v - ca.v);
          ca.v += dv * 0.35;
          ca.yawOffset += (dd >= 0 ? -1 : 1) * Math.min(0.12, dv * 0.01);
          strength = dv;
        }
        if (fresh && strength > 0.5) {
          ca.events |= CarEvent.BUMP;
          ca.eventStrength = Math.max(ca.eventStrength, strength);
          a.pendingEvents |= CarEvent.BUMP;
          a.pendingStrength = Math.max(a.pendingStrength, strength);
        }
      }
    }
    this.contacts.clear();
    for (const k of touching) this.contacts.add(k);
  }

  /** Car-to-car contact: side swipes push apart, rear-end hits trade speed and kick the front car. */
  private collide(): void {
    const rs = this.racers;
    const L = this.track.length;
    for (let i = 0; i < rs.length; i++) {
      const a = rs[i]!;
      for (let j = i + 1; j < rs.length; j++) {
        const b = rs[j]!;
        const ca = a.car;
        const cb = b.car;
        if (a.config.kind === 'remote' && b.config.kind === 'remote') continue;
        if (ca.falling || cb.falling || ca.blink > 0 || cb.blink > 0 || Math.abs(ca.y - cb.y) > 1.4) continue;
        // Finished bots are retiring: they no longer block anyone.
        if ((a.finished && a.config.kind === 'bot') || (b.finished && b.config.kind === 'bot')) continue;
        const ds = loopDelta(ca.s, cb.s, L);
        const dd = cb.d - ca.d;
        const px = CAR_LENGTH - Math.abs(ds);
        const pd = CAR_HALF_WIDTH * 2 - Math.abs(dd);
        if (px <= 0 || pd <= 0) continue;
        const ma = a.stats.mass;
        const mb = b.stats.mass;
        const wa = mb / (ma + mb);
        const wb = ma / (ma + mb);
        let strength: number;
        if (pd / (CAR_HALF_WIDTH * 2) < px / CAR_LENGTH) {
          // Side swipe.
          const dir = dd >= 0 ? 1 : -1;
          ca.d -= dir * pd * wa;
          cb.d += dir * pd * wb;
          const closing = Math.max(0, (ca.vd - cb.vd) * dir);
          ca.yawOffset -= dir * (0.05 + closing * 0.02) * wa;
          cb.yawOffset += dir * (0.05 + closing * 0.02) * wb;
          ca.v *= 1 - 0.02 * wa;
          cb.v *= 1 - 0.02 * wb;
          strength = 2 + closing;
        } else {
          // Rear-end.
          const [rear, front, wr, wf] = ds > 0 ? [ca, cb, wa, wb] : [cb, ca, wb, wa];
          const [rearR, frontR] = ds > 0 ? [a, b] : [b, a];
          rear.s = wrapS(rear.s - px * wr, L);
          front.s = wrapS(front.s + px * wf, L);
          const dv = rear.v - front.v;
          if (dv > 0) {
            rear.v -= dv * 0.9 * wr;
            front.v += dv * 0.9 * wf;
            front.yawOffset += (dd >= 0 === (front === cb) ? 1 : -1) * Math.min(0.3, dv * 0.015) * wf;
          }
          strength = Math.max(0, dv);
          // Attacking pays: the car that ran into the one ahead gets a little nitro.
          if (dv > BUMP_NITRO_MIN_DV && this.simulates(rearR)) this.awardNitro(rearR, frontR, 'bump', BUMP_NITRO);
        }
        for (const c of [ca, cb]) {
          c.events |= CarEvent.BUMP;
          c.eventStrength = Math.max(c.eventStrength, strength);
        }
        a.pendingEvents |= CarEvent.BUMP;
        b.pendingEvents |= CarEvent.BUMP;
        a.pendingStrength = Math.max(a.pendingStrength, strength);
        b.pendingStrength = Math.max(b.pendingStrength, strength);
      }
    }
  }

  private collectCoins(r: Racer): void {
    const coins = this.track.coins;
    const c = r.car;
    for (let i = 0; i < coins.length; i++) {
      if (r.coinTaken[i]) continue;
      const k = coins[i]!;
      if (Math.abs(loopDelta(k.s, c.s, this.track.length)) < 2.2 && Math.abs(k.d - c.d) < 1.9 && Math.abs(k.y - 0.9 - c.y) < 2.2) {
        r.coinTaken[i] = 1;
        r.coins++;
        c.nitro = Math.min(100, c.nitro + COIN_NITRO);
        this.events.push({ type: 'coin', racer: r.index, coin: i });
      }
    }
  }

  /** Nitro bottles for every car this client simulates; mystery boxes too when catch-up items are on. */
  private collectPickups(r: Racer): void {
    const c = r.car;
    for (const i of collectBottles(c, this.track, r.bottleTaken, r.stats)) {
      this.events.push({ type: 'pickup', racer: r.index, kind: 'bottle', index: i, amount: pickupNitro(BOTTLE_NITRO, r.stats) });
    }
    if (!this.config.catchUp) return;
    const near = (p: { s: number; d: number; y: number }, lat: number): boolean => pickupInReach(p, c, this.track, lat);
    const boxes = this.track.boxes;
    for (let i = 0; i < boxes.length; i++) {
      if (r.boxTaken[i] || !near(boxes[i]!, 2.3)) continue; // boxes are 4.5 m apart: a row can't be missed
      // A row is one pick: taking a box uses up its row for this lap.
      for (let j = 0; j < boxes.length; j++) if (boxes[j]!.s === boxes[i]!.s) r.boxTaken[j] = 1;
      this.givePickup(r, 'box', i, catchUpSeconds(this.leaderGap(r)));
    }
  }

  /** Metres this racer is behind the race leader (0 for the leader). */
  leaderGap(r: Racer): number {
    let lead = -Infinity;
    for (const o of this.racers) if (!o.left) lead = Math.max(lead, o.progress.unwrapped);
    return Math.max(0, lead - r.progress.unwrapped);
  }

  private givePickup(r: Racer, kind: 'bottle' | 'box', index: number, seconds: number): void {
    const amount = Math.round((seconds * MAX_NITRO) / r.stats.nitroSeconds);
    r.car.nitro = Math.min(MAX_NITRO, r.car.nitro + amount);
    this.events.push({ type: 'pickup', racer: r.index, kind, index, amount });
  }

  protected rank(): void {
    const arr = this.sorted;
    arr.sort((a, b) => {
      // Players who left mid-race are always last.
      if (a.left !== b.left) return a.left ? 1 : -1;
      if (a.finished !== b.finished) return a.finished ? -1 : 1;
      if (a.finished) return a.finishTime - b.finishTime;
      return b.progress.unwrapped - a.progress.unwrapped;
    });
    for (let i = 0; i < arr.length; i++) arr[i]!.position = i + 1;
  }

  protected finishRace(): void {
    if (this.over) return;
    // Estimate finish times for anyone still racing.
    const total = this.config.laps * this.track.length;
    for (const r of this.racers) {
      if (r.finished) continue;
      const remaining = Math.max(0, total - r.progress.unwrapped);
      const avg = Math.max(20, r.progress.unwrapped / Math.max(this.raceTime, 1));
      r.finishTime = this.raceTime + remaining / avg;
      r.finished = true;
      r.estimated = true;
    }
    this.rank();
    this.phase = 'finished';
    this.over = true;
    this.events.push({ type: 'raceOver' });
  }

  /** Dev tool: end the race now with estimated times for everyone still racing (results screen follows as normal). */
  forceFinish(): void {
    if (this.phase === 'racing' || this.phase === 'countdown') this.finishRace();
  }

  /** End immediately (e.g. quitting from pause) without results. */
  abort(): void {
    this.phase = 'finished';
  }

  standings(): readonly Racer[] {
    return this.sorted;
  }

  drainEvents(): RaceEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  totalCoins(): number {
    return this.track.coins.length * this.config.laps;
  }
}

/** Whether an event mask has a given CarEvent. */
export const hasEvent = (mask: number, ev: number): boolean => (mask & ev) !== 0;


/** Catch-up items: seconds of nitro in a mystery box for a car `gap` metres behind the leader. */
export function catchUpSeconds(gap: number): number {
  return CATCHUP_MIN + (CATCHUP_MAX - CATCHUP_MIN) * clamp(gap / CATCHUP_GAP, 0, 1);
}
