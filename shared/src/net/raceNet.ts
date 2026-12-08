import { SIM_DT } from '../constants.js';
import { LocalRaceSession, type RaceConfig } from '../race.js';
import { ClockSync, INTERP_DELAY, SnapshotBuffer, isPackedCar, packCar, type PackedCar } from './snapshot.js';
import type { PeerId, Transport } from './transport.js';

/** Ticks between car-state sends (60 Hz / 3 = 20 Hz). */
const SEND_EVERY = 3;

/** Guest -> host, 20 Hz: own car. `t` is the guest's clock in seconds. */
interface CarMsg {
  t: number;
  c: PackedCar;
}

/** Guest -> host, once: crossed the finish line at race time `t`. */
interface FinMsg {
  t: number;
}

/** One finisher in the host's final results. */
export interface ResultEntry {
  i: number;
  t: number;
  e: boolean;
}

/** Host -> everyone, 20 Hz: the whole race. */
interface WorldMsg {
  /** Host clock, seconds. */
  t: number;
  ph: 'countdown' | 'racing' | 'finished';
  cd: number;
  /** Per racer: packed car (null if unknown yet) and when that state was true, host clock. */
  cars: (PackedCar | null)[];
  ct: number[];
  /** Racer indices in place order. */
  order: number[];
  /** Per racer: finish time, or -1. */
  fin: number[];
  /** Racer indices of players who left mid-race. */
  left: number[];
  /** Final results once the race is over. */
  res: ResultEntry[] | null;
  /** The countdown is held: someone is still loading the track. */
  hold: boolean;
}

/** A player whose car has not been heard from this long (seconds) is dropped from the race. */
export const PLAYER_SILENCE_DROP = 10;
/** A guest that has not heard from the host this long (seconds) during a race treats the host as gone. */
export const HOST_SILENCE_LOST = 8;

/** The host holds the countdown at most this long (seconds) after it loaded, for players still loading. */
export const LOAD_WAIT = 15;
/** Before the host's first message a guest allows this much extra silence (seconds): the host may still be loading. */
export const HOST_LOAD_GRACE = 40;

/** Fastest a reported car may go: well above any car's top speed with nitro and boost pads. */
const MAX_PLAUSIBLE_SPEED = 120;

/**
 * Multiplayer host: the authoritative race. Its own car and the bots are simulated here; other players'
 * cars come from their snapshots, interpolated INTERP_DELAY behind. Sends the world to everyone 20 times a second.
 */
/** A horn: the racer index that honked (guests send an empty one to the host, which fills it in). */
interface HornMsg {
  i: number;
}

export class HostRaceSession extends LocalRaceSession {
  private readonly buffers = new Map<number, SnapshotBuffer>();
  private readonly clocks = new Map<number, ClockSync>();
  private readonly latest = new Map<number, { car: PackedCar; t: number }>();
  private readonly indexOf = new Map<PeerId, number>();
  private readonly offs: (() => void)[] = [];
  private results: ResultEntry[] | null = null;
  /** Players who finished loading the track, and when the host did (null while it is still loading). */
  private readonly loaded = new Set<PeerId>();
  private loadedAt: number | null = null;

  constructor(
    config: RaceConfig,
    private readonly transport: Transport,
    private readonly now: () => number,
  ) {
    super(config);
    this.holdStart = true;
    config.racers.forEach((r, i) => {
      if (r.kind !== 'remote') return;
      this.indexOf.set(r.id, i);
      this.buffers.set(i, new SnapshotBuffer(this.track.length));
      this.clocks.set(i, new ClockSync());
    });
    this.offs.push(
      transport.on('car', (d, from) => this.onCar(d as CarMsg, from)),
      transport.on('fin', (d, from) => this.onFin(d as FinMsg, from)),
      transport.on('horn', (_d, from) => this.onHornMsg(from)),
      transport.on('loaded', (_d, from) => this.loaded.add(from)),
    );
  }

  override markLoaded(): void {
    this.loadedAt ??= this.now();
  }

  /** Waiting for these players to load (names come from the config). */
  loadingPlayers(): string[] {
    return [...this.indexOf.keys()].filter((p) => !this.loaded.has(p)).map((p) => this.racers[this.indexOf.get(p)!]!.config.name);
  }

  /** A guest honked: play it here and pass it on to the other guests. */
  private onHornMsg(from: PeerId): void {
    const i = this.indexOf.get(from);
    if (i === undefined || !this.hornAllowed(i, this.now())) return;
    this.onHorn?.(i);
    const others = [...this.indexOf.keys()].filter((p) => p !== from);
    if (others.length) this.transport.send('horn', { i } satisfies HornMsg, others);
  }

  override honk(): void {
    if (!this.hornAllowed(this.localIndex, this.now())) return;
    this.transport.send('horn', { i: this.localIndex } satisfies HornMsg);
  }

  private onCar(m: CarMsg, from: PeerId): void {
    const i = this.indexOf.get(from);
    if (i === undefined || !m || typeof m.t !== 'number' || !isPackedCar(m.c)) return;
    const c = m.c;
    // Sanity checks: a plausible speed and a position on the track. Teleports along the track are allowed
    // (falls respawn, R returns to a checkpoint); the lap logic still needs every checkpoint in order.
    if (Math.abs(c[2]!) > MAX_PLAUSIBLE_SPEED || c[0]! < 0 || c[0]! > this.track.length + 1 || Math.abs(c[1]!) > 30) return;
    const clock = this.clocks.get(i)!;
    const local = this.now();
    clock.observe(m.t, local);
    const t = clock.toLocal(m.t);
    this.buffers.get(i)!.push(t, c);
    this.latest.set(i, { car: c, t });
  }

  private onFin(m: FinMsg, from: PeerId): void {
    const i = this.indexOf.get(from);
    if (i === undefined || !m || typeof m.t !== 'number') return;
    this.finishRemote(i, m.t);
  }

  /** A player dropped out mid-race: their car stops where it is and they finish last (estimated). */
  dropPlayer(peer: PeerId): void {
    const i = this.indexOf.get(peer);
    if (i === undefined) return;
    this.indexOf.delete(peer);
    this.events.push({ type: 'left', racer: i });
    const r = this.racers[i]!;
    r.left = true;
    if (!r.finished) r.car.v = 0;
  }

  protected override preTick(): void {
    const renderT = this.now() - INTERP_DELAY;
    for (const [i, buf] of this.buffers) {
      const r = this.racers[i]!;
      if (this.indexOf.has(r.config.id)) buf.sample(renderT, r.car, r.input);
    }
  }

  override tick(dt: number = SIM_DT): void {
    // The countdown starts once everyone still in the race has loaded, or LOAD_WAIT after the host did.
    if (this.holdStart && this.loadedAt !== null) {
      const all = [...this.indexOf.keys()].every((p) => this.loaded.has(p));
      if (all || this.now() - this.loadedAt > LOAD_WAIT) this.holdStart = false;
    }
    super.tick(dt);
    // A player whose car went quiet (frozen tab, dead connection) stops holding the race up.
    if (this.phase === 'racing' && this.ticks % 30 === 0) {
      const now = this.now();
      for (const [peer, i] of [...this.indexOf]) {
        const l = this.latest.get(i);
        const since = l ? now - l.t : this.raceTime;
        if (since > PLAYER_SILENCE_DROP && !this.racers[i]!.finished) this.dropPlayer(peer);
      }
    }
    if (this.over && !this.results) {
      this.results = this.standings().map((r) => ({ i: r.index, t: r.finishTime, e: r.estimated }));
    }
    if (this.ticks % SEND_EVERY === 0) this.broadcast();
  }

  private broadcast(): void {
    const t = this.now();
    const cars: (PackedCar | null)[] = [];
    const ct: number[] = [];
    for (const r of this.racers) {
      const l = r.config.kind === 'remote' ? this.latest.get(r.index) : null;
      if (r.config.kind === 'remote') {
        cars.push(l?.car ?? null);
        ct.push(l?.t ?? t);
      } else {
        cars.push(packCar(r.car, r.input));
        ct.push(t);
      }
    }
    const msg: WorldMsg = {
      t,
      ph: this.phase,
      cd: this.countdown,
      cars,
      ct,
      order: this.standings().map((r) => r.index),
      fin: this.racers.map((r) => (r.finished && !r.estimated ? r.finishTime : -1)),
      left: this.racers.filter((r) => r.left).map((r) => r.index),
      res: this.results,
      hold: this.holdStart,
    };
    this.transport.send('world', msg);
  }

  dispose(): void {
    for (const off of this.offs) off();
    this.offs.length = 0;
  }
}

/**
 * Multiplayer guest: simulates only its own car. Everyone else is drawn from the host's snapshots; the countdown,
 * live positions, other finishers and the final results come from the host.
 */
export class NetworkRaceSession extends LocalRaceSession {
  private readonly buffers: SnapshotBuffer[];
  private readonly clock = new ClockSync();
  private readonly offs: (() => void)[] = [];
  private hostCountdown: { cd: number; at: number } | null = null;
  private order: number[] | null = null;
  private sentFinish = false;
  /** Local time of the last message from the host (for the "host is gone" check in the client). */
  lastHostMessage: number;
  private heardHost = false;

  constructor(
    config: RaceConfig,
    private readonly transport: Transport,
    private readonly hostId: PeerId,
    private readonly now: () => number,
  ) {
    super(config);
    this.autoClose = false;
    this.holdStart = true;
    this.buffers = this.racers.map(() => new SnapshotBuffer(this.track.length));
    this.lastHostMessage = now();
    this.offs.push(
      transport.on('world', (d, from) => from === hostId && this.onWorld(d as WorldMsg)),
      transport.on('horn', (d, from) => {
        const i = (d as HornMsg | null)?.i;
        if (from !== hostId || typeof i !== 'number' || i === this.localIndex || !this.racers[i]) return;
        if (this.hornAllowed(i, this.now())) this.onHorn?.(i);
      }),
    );
  }

  override honk(): void {
    if (this.hornAllowed(this.localIndex, this.now())) this.transport.send('horn', {}, this.hostId);
  }

  private onWorld(m: WorldMsg): void {
    if (!m || typeof m.t !== 'number' || !Array.isArray(m.cars)) return;
    const local = this.now();
    this.lastHostMessage = local;
    this.heardHost = true;
    this.clock.observe(m.t, local);
    m.cars.forEach((c, i) => {
      if (i === this.localIndex || !c || !isPackedCar(c)) return;
      this.buffers[i]?.push(this.clock.toLocal(m.ct[i] ?? m.t), c);
    });
    if (m.ph === 'countdown') {
      // Held: someone is still loading; the lights stay dark until the host lets the countdown run.
      this.holdStart = m.hold === true;
      this.hostCountdown = this.holdStart ? null : { cd: m.cd, at: this.clock.toLocal(m.t) };
    } else this.holdStart = false;
    if (Array.isArray(m.order)) this.order = m.order;
    if (Array.isArray(m.left)) {
      for (const i of m.left) {
        const r = this.racers[i];
        if (r && i !== this.localIndex && !r.left) {
          r.left = true;
          this.events.push({ type: 'left', racer: i });
        }
      }
    }
    if (Array.isArray(m.fin)) {
      m.fin.forEach((t, i) => {
        if (i !== this.localIndex && typeof t === 'number' && t >= 0) this.markFinished(i, t);
      });
    }
    if (Array.isArray(m.res) && !this.over) this.applyResults(m.res);
  }

  protected override preTick(): void {
    // Follow the host's countdown so GO is at the same moment on every screen.
    if (this.phase === 'countdown' && this.hostCountdown) {
      const expected = this.hostCountdown.cd - (this.now() - this.hostCountdown.at);
      if (Math.abs(expected - this.countdown) > 0.05) this.countdown = expected;
    }
    this.sampleRemotes();
  }

  override markLoaded(): void {
    this.transport.send('loaded', {}, this.hostId);
  }

  override tick(dt: number = SIM_DT): void {
    super.tick(dt);
    // While held, repeat "loaded" every second (the first one may have gone before the host was listening).
    if (this.holdStart && this.ticks % 60 === 0) this.markLoaded();
    if (this.over) return;
    if (this.order && this.phase === 'racing') this.applyOrder(this.order);
    const me = this.racers[this.localIndex];
    if (me && me.finished && !this.sentFinish) {
      this.sentFinish = true;
      this.transport.send('fin', { t: me.finishTime } satisfies FinMsg, this.hostId);
    }
    if (me && this.ticks % SEND_EVERY === 0) this.transport.send('car', { t: this.now(), c: packCar(me.car, me.input) } satisfies CarMsg, this.hostId);
  }

  /** Seconds since the host was last heard from. */
  hostSilence(): number {
    // Until the host's first message it may still be loading the track.
    const s = this.now() - this.lastHostMessage;
    return this.heardHost ? s : Math.max(0, s - HOST_LOAD_GRACE);
  }

  private sampleRemotes(): void {
    const renderT = this.now() - INTERP_DELAY;
    this.racers.forEach((r, i) => {
      if (i !== this.localIndex) this.buffers[i]!.sample(renderT, r.car, r.input);
    });
  }

  dispose(): void {
    for (const off of this.offs) off();
    this.offs.length = 0;
  }
}
