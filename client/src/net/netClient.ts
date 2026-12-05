import { RoomSession, makeRoomCode, roomName, type PeerId, type Transport } from '@apex/shared';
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
  readonly pings = new Map<PeerId, number | null>();
  readonly cfg: NetConfig = netConfig();
  onChange: (() => void) | null = null;
  private transport: Transport | null = null;
  private timer = 0;
  private closed = false;
  private pinging = false;
  private lastPing = 0;

  private constructor(readonly code: string, readonly isHost: boolean, readonly name: string) {}

  static create(name: string): NetClient {
    const c = new NetClient(makeRoomCode(), true, name);
    void c.open();
    return c;
  }

  static join(code: string, name: string): NetClient {
    const c = new NetClient(code, false, name);
    void c.open();
    return c;
  }

  /** Same room, same role, from scratch (after an error). */
  retry(): NetClient {
    const onChange = this.onChange;
    void this.close();
    const c = new NetClient(this.code, this.isHost, this.name);
    c.onChange = onChange;
    void c.open();
    return c;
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
    s.onChange = () => this.changed();
    this.session = s;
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
    if (this.session) await this.session.leave();
    else await this.transport?.leave();
  }

  private changed(): void {
    this.onChange?.();
  }
}
