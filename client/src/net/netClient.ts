import {
  HostRaceSession,
  Lobby,
  NetworkRaceSession,
  RoomSession,
  makeRoomCode,
  multiplayerConfig,
  roomName,
  type LocalRaceSession,
  type PeerId,
  type PlayerPick,
  type RaceStart,
  type Transport,
} from '@apex/shared';
import { netConfig, type NetConfig } from './config';
import { openTrysteroRoom } from './trysteroTransport';

/** Finding the signaling service; past this we report a connection error. */
const SIGNALING_TIMEOUT_MS = 15_000;
const PING_EVERY_MS = 2_000;

export type NetStatus = 'connecting' | 'open' | 'error';

/**
 * One multiplayer room from the UI's point of view: opens the transport, runs the RoomSession,
 * measures pings, and reports every change through `onChange`.
 */
export class NetClient {
  status: NetStatus = 'connecting';
  session: RoomSession | null = null;
  lobby: Lobby | null = null;
  /** The race in progress, if any. */
  race: HostRaceSession | NetworkRaceSession | null = null;
  /** The host started a race: build it with makeRace() and run it. */
  onRaceStart: ((start: RaceStart) => void) | null = null;
  readonly pings = new Map<PeerId, number | null>();
  readonly cfg: NetConfig = netConfig();
  onChange: (() => void) | null = null;
  private transport: Transport | null = null;
  private timer = 0;
  private closed = false;
  private pinging = false;
  private lastPing = 0;

  private constructor(readonly code: string, readonly isHost: boolean, readonly name: string, private readonly pick: () => PlayerPick) {}

  static create(name: string, pick: () => PlayerPick): NetClient {
    const c = new NetClient(makeRoomCode(), true, name, pick);
    void c.open();
    return c;
  }

  static join(code: string, name: string, pick: () => PlayerPick): NetClient {
    const c = new NetClient(code, false, name, pick);
    void c.open();
    return c;
  }

  /** Same room, same role, from scratch (after an error). */
  retry(): NetClient {
    const onChange = this.onChange;
    const onRaceStart = this.onRaceStart;
    void this.close();
    const c = new NetClient(this.code, this.isHost, this.name, this.pick);
    c.onChange = onChange;
    c.onRaceStart = onRaceStart;
    void c.open();
    return c;
  }

  /** Build the race session for a start message (host: authoritative; guest: networked). */
  makeRace(start: RaceStart): LocalRaceSession {
    this.endRace();
    const t = this.transport!;
    const cfg = multiplayerConfig(start, t.selfId, this.isHost);
    const now = (): number => performance.now() / 1000;
    this.race = this.isHost ? new HostRaceSession(cfg, t, now) : new NetworkRaceSession(cfg, t, this.session!.hostId!, now);
    return this.race;
  }

  /** The race screen closed: stop listening for race messages; the host reopens the lobby. */
  endRace(): void {
    if (!this.race) return;
    this.race.dispose();
    this.race = null;
    this.lobby?.raceEnded();
    this.changed();
  }

  inviteLink(): string {
    const u = new URL(location.href);
    u.search = '';
    u.hash = '';
    u.searchParams.set('room', this.code);
    const sig = new URLSearchParams(location.search).get('signaling');
    if (sig) u.searchParams.set('signaling', sig);
    return u.toString();
  }

  private async open(): Promise<void> {
    const timeout = new Promise<'timeout'>((r) => setTimeout(() => r('timeout'), SIGNALING_TIMEOUT_MS));
    let t: Transport | 'timeout';
    try {
      t = await Promise.race([openTrysteroRoom(this.cfg, roomName(this.code), () => this.fail()), timeout]);
    } catch (e) {
      console.warn('Multiplayer: could not open room', e);
      t = 'timeout';
    }
    if (this.closed) {
      if (t !== 'timeout') void t.leave();
      return;
    }
    if (t === 'timeout') return this.fail();
    this.transport = t;
    const s = new RoomSession(t, this.code, this.name, this.isHost, performance.now());
    this.session = s;
    const lobby = new Lobby(s, this.pick());
    this.lobby = lobby;
    lobby.onChange = () => this.changed();
    lobby.onStart = (start) => this.onRaceStart?.(start);
    s.onChange = () => {
      // A player left mid-race: their car stops and they finish last.
      if (this.race instanceof HostRaceSession) {
        for (const r of this.race.racers) if (r.config.kind === 'remote' && !s.players.has(r.config.id)) this.race.dropPlayer(r.config.id);
      }
      lobby.refresh();
    };
    this.status = 'open';
    this.timer = window.setInterval(() => this.tick(), 500);
    this.changed();
  }

  private tick(): void {
    const s = this.session;
    if (!s || this.closed) return;
    s.update(performance.now());
    const now = performance.now();
    if (!this.pinging && now - this.lastPing > PING_EVERY_MS && this.transport) {
      this.pinging = true;
      this.lastPing = now;
      const t = this.transport;
      const peers = [...s.players.keys()].filter((p) => p !== t.selfId);
      void Promise.all(peers.map(async (p) => this.pings.set(p, await t.ping(p)))).finally(() => {
        this.pinging = false;
        for (const p of this.pings.keys()) if (!s.players.has(p)) this.pings.delete(p);
        this.changed();
      });
    }
  }

  private fail(): void {
    if (this.closed) return;
    if (this.session) this.session.fail('connection');
    this.status = 'error';
    this.changed();
  }

  /** Error text for the UI, or null. */
  errorKind(): string | null {
    if (this.status === 'error' && !this.session?.error) return 'connection';
    return this.session?.error ?? null;
  }

  async close(): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    clearInterval(this.timer);
    this.onChange = null;
    this.onRaceStart = null;
    this.race?.dispose();
    this.race = null;
    this.lobby?.leave();
    if (this.session) await this.session.leave();
    else await this.transport?.leave();
  }

  private changed(): void {
    this.onChange?.();
  }
}
