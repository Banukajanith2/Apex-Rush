import { cleanStats, type MpStats } from './stats.js';
import type { PeerId, Transport } from './transport.js';

/**
 * Bumped whenever messages change shape: peers on different versions refuse each other.
 * 2 added the balanced-cars and catch-up-items settings, 3 the Downtown track, 4 the player card (id and record).
 */
export const PROTOCOL_VERSION = 4;
export const MAX_PLAYERS = 3;
/** A guest that has not heard from a host by then reports the room as not found. */
export const JOIN_TIMEOUT_MS = 26_000;

/** Unambiguous letters only (no I, O): codes get read out loud and typed on phones. */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

export function makeRoomCode(rand: () => number = Math.random): string {
  let s = '';
  for (let i = 0; i < 4; i++) s += CODE_ALPHABET[Math.floor(rand() * CODE_ALPHABET.length)]!;
  return s;
}

/** Normalises user input; returns null unless it is a valid 4-letter code. */
export function parseRoomCode(input: string): string | null {
  const c = input.trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (c.length !== 4) return null;
  for (const ch of c) if (!CODE_ALPHABET.includes(ch)) return null;
  return c;
}

/** The Trystero room name for a code. */
export function roomName(code: string): string {
  return `apexrush-${code}`;
}

/** Who a player is beyond this room: their lasting player id and multiplayer record, if known. */
export interface PlayerCard {
  uid: string | null;
  stats: MpStats | null;
}

export interface RoomPlayer extends PlayerCard {
  id: PeerId;
  name: string;
  host: boolean;
  self: boolean;
}

export type RoomError = 'not-found' | 'full' | 'version' | 'host-left' | 'lost' | 'connection';

export const ROOM_ERROR_TEXT: Record<RoomError, string> = {
  'not-found': 'Could not reach that room. Check the code and that the host still has it open. If both are right, a network between you may be blocking peer-to-peer connections: try another network (a phone hotspot often works).',
  full: 'That room is full (3 players).',
  version: 'Someone in this room is on a different version of the game. Everyone should reload the page.',
  'host-left': 'The host left, so the room has closed.',
  lost: 'Lost the connection to the host: nothing has arrived for several seconds. The host may have closed the game, or one of your networks dropped.',
  connection: 'Could not reach the matchmaking service. Check your internet connection, or try another network.',
};

interface Hello {
  v: number;
  name: string;
  host: boolean;
  uid?: string | null;
  st?: MpStats | null;
}

interface Wave {
  text: string;
}

export interface RoomLogEntry {
  from: string;
  text: string;
}

/**
 * Who is in a room and who hosts it. The creator is the host; guests learn the host from its hello.
 * Later milestones (lobby, race) build on top of this and the same transport.
 */
export class RoomSession {
  readonly players = new Map<PeerId, RoomPlayer>();
  hostId: PeerId | null;
  error: RoomError | null = null;
  readonly log: RoomLogEntry[] = [];
  /** Called after any change to players, host, error or log. */
  onChange: (() => void) | null = null;
  private readonly startedAt: number;
  private readonly offs: (() => void)[] = [];

  constructor(
    readonly transport: Transport,
    readonly code: string,
    public name: string,
    readonly isHost: boolean,
    now: number,
    card: PlayerCard = { uid: null, stats: null },
  ) {
    this.startedAt = now;
    const self = transport.selfId;
    this.players.set(self, { id: self, name, host: isHost, self: true, uid: card.uid, stats: card.stats });
    this.hostId = isHost ? self : null;
    const t = transport;
    this.offs.push(
      t.onPeerJoin((p) => t.send('hello', this.hello(), p)),
      t.onPeerLeave((p) => this.peerLeft(p)),
      t.on('hello', (d, from) => this.onHello(d as Hello, from)),
      t.on('full', () => this.fail('full')),
      t.on('version', () => this.fail('version')),
      t.on('wave', (d, from) => this.onWave(d as Wave, from)),
    );
    // Peers already connected (a transport can be handed over after it connected).
    for (const p of t.peers()) t.send('hello', this.hello(), p);
  }

  get self(): RoomPlayer {
    return this.players.get(this.transport.selfId)!;
  }

  /** Guests: true once the host has answered. */
  get connected(): boolean {
    return this.error === null && this.hostId !== null;
  }

  /** Players in join order, host first. */
  list(): RoomPlayer[] {
    return [...this.players.values()].sort((a, b) => Number(b.host) - Number(a.host));
  }

  /** Check timeouts; call every frame or on a timer. */
  update(now: number): void {
    if (!this.isHost && this.hostId === null && this.error === null && now - this.startedAt > JOIN_TIMEOUT_MS) this.fail('not-found');
  }

  /** Change this player's name; everyone in the room gets it through a fresh hello. */
  rename(name: string): void {
    const n = name.trim().slice(0, 16);
    if (!n || n === this.name) return;
    this.name = n;
    this.self.name = n;
    this.transport.send('hello', this.hello());
    this.changed();
  }

  /** This player's id or record changed (after a race, or once signed in): everyone gets a fresh hello. */
  setCard(card: PlayerCard): void {
    const me = this.self;
    if (me.uid === card.uid && JSON.stringify(me.stats) === JSON.stringify(card.stats)) return;
    me.uid = card.uid;
    me.stats = card.stats;
    this.transport.send('hello', this.hello());
    this.changed();
  }

  /** Test message for M1: shows up in everyone's log. */
  wave(text: string): void {
    if (this.error) return;
    this.transport.send('wave', { text } satisfies Wave);
    this.pushLog(this.name, text);
  }

  async leave(): Promise<void> {
    for (const off of this.offs) off();
    this.offs.length = 0;
    await this.transport.leave();
  }

  private hello(): Hello {
    const me = this.self;
    return { v: PROTOCOL_VERSION, name: this.name, host: this.isHost, uid: me.uid, st: me.stats };
  }

  private onHello(h: Hello, from: PeerId): void {
    if (this.error) return;
    if (h.v !== PROTOCOL_VERSION) {
      if (this.isHost) this.transport.send('version', {}, from);
      else if (h.host) this.fail('version');
      return;
    }
    if (!this.players.has(from) && this.players.size >= MAX_PLAYERS) {
      // Guests ignore a 4th peer too: it is connected to everyone in the mesh, not only the host.
      if (this.isHost) this.transport.send('full', {}, from);
      return;
    }
    const name = String(h.name ?? 'Player').slice(0, 16) || 'Player';
    const uid = typeof h.uid === 'string' && /^[\w-]{1,128}$/.test(h.uid) ? h.uid : null;
    this.players.set(from, { id: from, name, host: !!h.host, self: false, uid, stats: cleanStats(h.st) });
    if (h.host && !this.isHost) this.hostId = from;
    this.changed();
  }

  private onWave(w: Wave, from: PeerId): void {
    const p = this.players.get(from);
    if (!p) return;
    this.pushLog(p.name, String(w.text ?? '').slice(0, 80));
  }

  private peerLeft(p: PeerId): void {
    if (!this.players.delete(p)) return;
    if (p === this.hostId) this.fail('host-left');
    else this.changed();
  }

  private pushLog(from: string, text: string): void {
    this.log.push({ from, text });
    if (this.log.length > 30) this.log.shift();
    this.changed();
  }

  /** Mark the room as failed (also used by the client for signaling errors). */
  fail(e: RoomError): void {
    if (this.error) return;
    this.error = e;
    this.changed();
  }

  private changed(): void {
    this.onChange?.();
  }
}
