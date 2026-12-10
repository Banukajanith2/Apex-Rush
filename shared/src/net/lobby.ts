import { botRacer } from '../campaign.js';
import { CARS, PAINTS, cleanNitro, type CarId } from '../cars.js';
import { cleanVinyl } from '../vinyls.js';
import { cleanWheels, type WheelSetup } from '../wheels.js';
import type { RaceConfig, RacerConfig } from '../race.js';
import { Rng } from '../rng.js';
import { TRACKS } from '../tracks/index.js';
import type { TimeOfDay } from '../track/track.js';
import { MAX_PLAYERS, cleanFace, type PlayerFace, type RoomSession } from './room.js';
import { cleanStats, type MpStats } from './stats.js';
import type { PeerId } from './transport.js';

export interface LobbySettings {
  trackId: string;
  laps: number;
  timeOfDay: TimeOfDay;
  reversed: boolean;
  /** Car stats pulled towards the average (about 5% top speed between slowest and fastest). */
  balanced: boolean;
  /** Mystery boxes on track: more nitro the further behind the leader. */
  catchUp: boolean;
  /** How the lobby parks the three cars (client/src/render/lobbyScene.ts LINEUPS): 0 Showdown, 1 Echelon. */
  lineup: number;
  /** Christmas decorations on Frostpeak Pass (host's choice, user; older hosts don't send it: on). */
  decor: boolean;
}

export interface LobbySeat {
  id: PeerId;
  name: string;
  carId: CarId;
  color: number;
  /** Body graphics (VINYLS index). Older clients leave it out (= factory livery). */
  vinyl?: number;
  /** Nitro colour (NITRO_COLORS index). Older clients leave it out (= blue). */
  nitro?: number;
  /** Rims, calipers and tyre smoke. Older clients leave it out (= factory wheels). */
  wheels?: WheelSetup;
  ready: boolean;
  host: boolean;
  /** The player's multiplayer record as they announced it (null: unknown). */
  stats: MpStats | null;
  /** Profile picture, level and title (null: unknown). Through the host, as guest-to-guest links can fail. */
  face?: PlayerFace | null;
}

/** The lobby as the host broadcasts it. */
export interface LobbyState {
  settings: LobbySettings;
  seats: LobbySeat[];
  /** A race is running: players who join now wait for the next one. */
  inRace: boolean;
}

/** One place on the grid: a player (peer id) or a bot (peer null). */
export interface GridEntry {
  peer: PeerId | null;
  name: string;
  carId: CarId;
  color: number;
  vinyl?: number;
  nitro?: number;
  wheels?: WheelSetup;
}

/** What each client needs to build the same race. Racer order is the grid order. */
export interface RaceStart {
  seed: number;
  settings: LobbySettings;
  /** Players by peer id, then bots (peer null) to fill 3 places. */
  grid: GridEntry[];
}

/**
 * The bots that fill the places the players leave (also shown in the lobby before the start): fixed names and cars
 * per place, each in a paint no player (or earlier bot) has.
 */
export function botsFor(players: readonly { color: number }[]): GridEntry[] {
  const out: GridEntry[] = [];
  for (let b = 0; players.length + out.length < MAX_PLAYERS; b++) {
    const bot = botRacer(b, 12 + b, MP_BOT_SKILL, -1);
    let color = bot.color;
    const taken = (c: number): boolean => players.some((g) => g.color === c) || out.some((g) => g.color === c);
    for (let k = 0; taken(color) && k < PAINTS.length; k++) color = PAINTS[(b * 3 + k) % PAINTS.length]!.hex;
    out.push({ peer: null, name: bot.name, carId: bot.carId, color, vinyl: bot.vinyl ?? 0, nitro: bot.nitro ?? 0, wheels: cleanWheels(bot.wheels) });
  }
  return out;
}

export interface PlayerPick {
  carId: CarId;
  color: number;
  vinyl?: number;
  nitro?: number;
  wheels?: WheelSetup;
  ready: boolean;
}

/** Bots in multiplayer: fixed "normal" pace, no rubber-banding. */
export const MP_BOT_SKILL = 0.6;

const DEFAULT_SETTINGS: LobbySettings = { trackId: 'skyline', laps: 2, timeOfDay: 'day', reversed: false, balanced: true, catchUp: false, lineup: 0, decor: true };

function validCar(id: unknown): CarId {
  return CARS.some((c) => c.id === id) ? (id as CarId) : 'rookie';
}

function validColor(c: unknown): number {
  return typeof c === 'number' && PAINTS.some((p) => p.hex === c) ? c : PAINTS[0]!.hex;
}

function validSettings(s: Partial<LobbySettings> | undefined): LobbySettings {
  const t = TRACKS.find((x) => x.id === s?.trackId);
  return {
    trackId: t?.id ?? DEFAULT_SETTINGS.trackId,
    laps: Math.min(3, Math.max(1, Math.round(Number(s?.laps) || DEFAULT_SETTINGS.laps))),
    timeOfDay: s?.timeOfDay === 'dusk' || s?.timeOfDay === 'night' ? s.timeOfDay : 'day',
    reversed: !!s?.reversed,
    balanced: typeof s?.balanced === 'boolean' ? s.balanced : DEFAULT_SETTINGS.balanced,
    catchUp: typeof s?.catchUp === 'boolean' ? s.catchUp : DEFAULT_SETTINGS.catchUp,
    lineup: s?.lineup === 1 ? 1 : 0,
    decor: typeof s?.decor === 'boolean' ? s.decor : DEFAULT_SETTINGS.decor,
  };
}

/**
 * Lobby on top of a RoomSession: the host owns the settings and the seat list and broadcasts them; guests send
 * their car, paint and ready flag. The host starts the race when every guest is ready.
 */
export class Lobby {
  state: LobbyState;
  /** Called with the race to build when the host starts one. */
  onStart: ((start: RaceStart) => void) | null = null;
  onChange: (() => void) | null = null;
  private picks = new Map<PeerId, PlayerPick>();
  private readonly offs: (() => void)[] = [];

  constructor(readonly room: RoomSession, myPick: PlayerPick) {
    const t = room.transport;
    this.picks.set(t.selfId, { ...myPick, ready: room.isHost || myPick.ready });
    this.state = { settings: { ...DEFAULT_SETTINGS }, seats: [], inRace: false };
    this.offs.push(
      t.on('pick', (d, from) => this.onPick(d as Partial<PlayerPick>, from)),
      t.on('lobby', (d, from) => this.onLobby(d as LobbyState, from)),
      t.on('start', (d, from) => this.onStartMsg(d as RaceStart, from)),
    );
    this.refresh();
  }

  get isHost(): boolean {
    return this.room.isHost;
  }

  get selfId(): PeerId {
    return this.room.transport.selfId;
  }

  mySeat(): LobbySeat | undefined {
    return this.state.seats.find((s) => s.id === this.selfId);
  }

  /** Host: every guest is ready (the host is always ready). */
  canStart(): boolean {
    return this.isHost && !this.state.inRace && this.state.seats.every((s) => s.host || s.ready);
  }

  /** Call when the room's player list changed. */
  refresh(): void {
    if (this.isHost) this.publish();
    else this.sendPick();
    this.onChange?.();
  }

  setPick(p: Partial<PlayerPick>): void {
    const cur = this.picks.get(this.selfId)!;
    const next: PlayerPick = { carId: validCar(p.carId ?? cur.carId), color: validColor(p.color ?? cur.color), vinyl: cleanVinyl(p.vinyl ?? cur.vinyl), nitro: cleanNitro(p.nitro ?? cur.nitro), wheels: cleanWheels(p.wheels ?? cur.wheels), ready: this.isHost ? true : (p.ready ?? cur.ready) };
    this.picks.set(this.selfId, next);
    if (this.isHost) this.publish();
    else {
      // Show it right away; the host's next broadcast confirms it.
      const seat = this.mySeat();
      if (seat) Object.assign(seat, next);
      this.sendPick();
    }
    this.onChange?.();
  }

  /** Host only. */
  setSettings(s: Partial<LobbySettings>): void {
    if (!this.isHost) return;
    this.state.settings = validSettings({ ...this.state.settings, ...s });
    this.publish();
    this.onChange?.();
  }

  /** Host only: build the grid, tell everyone, and start locally. */
  start(seed = (Date.now() * 2654435761) >>> 0 & 0xffffff): RaceStart | null {
    if (!this.canStart()) return null;
    const rng = new Rng(seed);
    const players: GridEntry[] = this.state.seats.map((s) => ({ peer: s.id as PeerId | null, name: s.name, carId: s.carId, color: s.color, vinyl: cleanVinyl(s.vinyl), nitro: cleanNitro(s.nitro), wheels: cleanWheels(s.wheels) }));
    // Random grid order for players; bots fill the back.
    for (let i = players.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [players[i], players[j]] = [players[j]!, players[i]!];
    }
    const grid = players.slice(0, MAX_PLAYERS);
    // Same paint as someone earlier on the grid: take the next free one, so every car is told apart.
    const used = new Set<number>();
    for (const g of grid) {
      for (let k = 0; used.has(g.color) && k < PAINTS.length; k++) {
        const at = PAINTS.findIndex((p) => p.hex === g.color);
        g.color = PAINTS[(at + 1) % PAINTS.length]!.hex;
      }
      used.add(g.color);
    }
    grid.push(...botsFor(grid));
    const start: RaceStart = { seed, settings: { ...this.state.settings }, grid };
    this.state.inRace = true;
    // Readiness is per race.
    for (const [id, p] of this.picks) if (id !== this.selfId) p.ready = false;
    this.publish();
    this.room.transport.send('start', start);
    this.onStart?.(start);
    return start;
  }

  /** Host: the race is over, back to the lobby. */
  raceEnded(): void {
    if (!this.isHost) return;
    this.state.inRace = false;
    this.publish();
    this.onChange?.();
  }

  leave(): void {
    for (const off of this.offs) off();
    this.offs.length = 0;
  }

  private sendPick(): void {
    const hostId = this.room.hostId;
    if (hostId) this.room.transport.send('pick', this.picks.get(this.selfId)!, hostId);
  }

  private onPick(p: Partial<PlayerPick>, from: PeerId): void {
    if (!this.isHost || !this.room.players.has(from)) return;
    this.picks.set(from, { carId: validCar(p.carId), color: validColor(p.color), vinyl: cleanVinyl(p.vinyl), nitro: cleanNitro(p.nitro), wheels: cleanWheels(p.wheels), ready: !!p.ready });
    this.publish();
    this.onChange?.();
  }

  private onLobby(s: LobbyState, from: PeerId): void {
    if (this.isHost || from !== this.room.hostId || !s || !Array.isArray(s.seats)) return;
    const wasInRace = this.state.inRace;
    this.state = {
      settings: validSettings(s.settings),
      seats: s.seats.slice(0, MAX_PLAYERS).map((x) => ({ id: String(x.id), name: String(x.name).slice(0, 16), carId: validCar(x.carId), color: validColor(x.color), vinyl: cleanVinyl(x.vinyl), nitro: cleanNitro(x.nitro), wheels: cleanWheels(x.wheels), ready: !!x.ready, host: !!x.host, stats: cleanStats(x.stats), face: cleanFace(x.face) })),
      inRace: !!s.inRace,
    };
    // After a race the host clears everyone's ready flag; mirror it locally so the button reads right.
    const mine = this.picks.get(this.selfId)!;
    const seat = this.mySeat();
    if (seat) mine.ready = seat.ready;
    if (wasInRace && !this.state.inRace) mine.ready = false;
    this.onChange?.();
  }

  private onStartMsg(start: RaceStart, from: PeerId): void {
    if (this.isHost || from !== this.room.hostId || !start || !Array.isArray(start.grid)) return;
    if (!start.grid.some((g) => g.peer === this.selfId)) return; // joined after the grid was made: sit this one out
    this.state.inRace = true;
    this.onStart?.(start);
  }

  private publish(): void {
    const seats: LobbySeat[] = [];
    for (const p of this.room.list()) {
      const pick = this.picks.get(p.id) ?? { carId: 'rookie' as CarId, color: PAINTS[0]!.hex, ready: false };
      seats.push({ id: p.id, name: p.name, carId: pick.carId, color: pick.color, vinyl: cleanVinyl(pick.vinyl), nitro: cleanNitro(pick.nitro), wheels: cleanWheels(pick.wheels), ready: p.host || pick.ready, host: p.host, stats: p.stats, face: p.face ?? null });
    }
    for (const id of [...this.picks.keys()]) if (!this.room.players.has(id)) this.picks.delete(id);
    this.state.seats = seats;
    this.room.transport.send('lobby', this.state);
  }
}

/**
 * The RaceConfig a client builds from a RaceStart: its own car is 'human', other players are 'remote', and bots
 * are simulated by the host only ('bot' there, 'remote' on guests).
 */
export function multiplayerConfig(start: RaceStart, selfId: PeerId, isHost: boolean): RaceConfig {
  const racers: RacerConfig[] = start.grid.map((g, i) => ({
    id: g.peer ?? `bot${i}`,
    name: g.name,
    carId: validCar(g.carId),
    color: validColor(g.color),
    vinyl: cleanVinyl(g.vinyl),
    nitro: cleanNitro(g.nitro),
    wheels: cleanWheels(g.wheels),
    kind: g.peer === selfId ? 'human' : g.peer === null && isHost ? 'bot' : 'remote',
    skill: g.peer === null ? MP_BOT_SKILL : undefined,
    netBot: g.peer === null || undefined,
  }));
  const s = validSettings(start.settings);
  return {
    mode: 'multiplayer',
    trackId: s.trackId,
    reversed: s.reversed,
    laps: s.laps,
    timeOfDay: s.timeOfDay,
    hazardDensity: 0.5,
    seed: start.seed,
    rubberBand: 0,
    coins: true,
    balancedCars: s.balanced,
    catchUp: s.catchUp,
    decorations: s.decor,
    racers,
  };
}
