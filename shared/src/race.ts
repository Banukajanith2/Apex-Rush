import { BotDriver } from './bot.js';
import { CarEvent, createCarState, copyCarState, placeCar, type CarState } from './car.js';
import { carStats, copyStats, type CarId, type CarStats } from './cars.js';
import { CAR_HALF_WIDTH, CAR_LENGTH, COIN_NITRO, COUNTDOWN_TIME, LAUNCH_WINDOW, SIM_DT } from './constants.js';
import { copyInput, createInput, quantizeInput, type Input } from './input.js';
import { clamp, loopDelta, wrapS } from './math.js';
import { RacerProgress, driveTick, DriveResult } from './progress.js';
import { Rng } from './rng.js';
import { getTrackDef } from './tracks/index.js';
import { buildTrack, type TimeOfDay, type Track } from './track/track.js';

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
  /** Countdown launch: time of first throttle press relative to GO (negative = before). */
  launchPress: number;
  /** Car events accumulated since the consumer last cleared them. */
  pendingEvents: number;
  pendingStrength: number;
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

const GRID_SPACING = 9;
const GRID_LANES = [-4, 4, 0];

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
  over = false;
  /** Seconds after the local finisher before results are forced. */
  private finishGrace = -1;
  private events: RaceEvent[] = [];
  private lastCountdownN = 4;
  private readonly sorted: Racer[] = [];
  private readonly rng: Rng;
  ticks = 0;

  constructor(readonly config: RaceConfig, track?: Track) {
    this.track = track ?? createRaceTrack(config);
    this.rng = new Rng(config.seed);
    this.localIndex = config.racers.findIndex((r) => r.kind === 'human');
    const L = this.track.length;
    config.racers.forEach((rc, i) => {
      const car = createCarState();
      const s = L - 6 - i * GRID_SPACING;
      placeCar(car, s, config.racers.length === 1 ? 0 : GRID_LANES[i % 3]!, 0);
      car.nitro = 20;
      const baseStats = carStats(rc.carId);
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
        launchPress: Infinity,
        pendingEvents: 0,
        pendingStrength: 0,
      };
      if (bot) {
        // Bot pace scales with skill; bosses get extra.
        const k = 0.9 + 0.13 * (rc.skill ?? 0.5) + (rc.boss ? 0.035 : 0);
        racer.baseStats = { ...baseStats, topSpeed: baseStats.topSpeed * k, accel: baseStats.accel * (0.9 + 0.2 * (rc.skill ?? 0.5)) };
        copyStats(racer.stats, racer.baseStats);
      }
      this.racers.push(racer);
      this.sorted.push(racer);
    });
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
    if (this.phase === 'countdown') {
      this.tickCountdown(dt);
      return;
    }
    this.raceTime += dt;
    this.applyRubberBand();
    for (const r of this.racers) this.tickRacer(r, dt);
    this.collide();
    this.rank();
    if (this.finishGrace >= 0) {
      this.finishGrace += dt;
      const allDone = this.racers.every((r) => r.finished);
      if (allDone || this.finishGrace > 6) this.finishRace();
    }
  }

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
      r.progress.update(r.car.s);
      this.afterMove(r);
      return;
    }
    if (r.bot) r.bot.update(r.car, this.track, r.stats, dt, r.input);
    if (r.finished) {
      r.finishedFor += dt;
      // A bot that has finished lifts off and coasts to a stop instead of lapping the field (the client fades it out).
      if (r.config.kind === 'bot') {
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
    this.afterMove(r);
  }

  private afterMove(r: Racer): void {
    const p = r.progress;
    if (p.crossed === 2) this.events.push({ type: 'checkpoint', racer: r.index });
    if (p.crossed === 1 && !r.finished) {
      const lapTime = this.raceTime - r.lapStartTime;
      r.lapTimes.push(lapTime);
      r.bestLap = Math.min(r.bestLap, lapTime);
      r.lapStartTime = this.raceTime;
      r.coinTaken.fill(0);
      if (p.lap >= this.config.laps) {
        r.finished = true;
        // Sub-tick precision from overshoot past the line.
        const over = loopDelta(0, r.car.s, this.track.length);
        r.finishTime = this.raceTime - Math.max(0, over) / Math.max(r.car.v, 1);
        this.rank();
        this.events.push({ type: 'finish', racer: r.index, position: r.position, time: r.finishTime });
        if (r.index === this.localIndex || this.localIndex < 0) {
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
          rear.s = wrapS(rear.s - px * wr, L);
          front.s = wrapS(front.s + px * wf, L);
          const dv = rear.v - front.v;
          if (dv > 0) {
            rear.v -= dv * 0.9 * wr;
            front.v += dv * 0.9 * wf;
            front.yawOffset += (dd >= 0 === (front === cb) ? 1 : -1) * Math.min(0.3, dv * 0.015) * wf;
          }
          strength = Math.max(0, dv);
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

  private rank(): void {
    const arr = this.sorted;
    arr.sort((a, b) => {
      if (a.finished !== b.finished) return a.finished ? -1 : 1;
      if (a.finished) return a.finishTime - b.finishTime;
      return b.progress.unwrapped - a.progress.unwrapped;
    });
    for (let i = 0; i < arr.length; i++) arr[i]!.position = i + 1;
  }

  private finishRace(): void {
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

