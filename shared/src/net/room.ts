import { AVATAR_ACCOUNT, MAX_LEVEL, TITLES } from '../profile.js';
import { cleanStats, type MpStats } from './stats.js';
import type { PeerId, Transport } from './transport.js';

/**
 * Bumped whenever messages change shape: peers on different versions refuse each other.
 * 2 added the balanced-cars and catch-up-items settings, 3 the Downtown track, 4 the player card (id and record),
 * 5 the lobby: profile faces, chat and the host removing a player, 6 the grid 20 m back from the line (every client
 * places the grid itself, so mixed versions would start 14 m apart) and Sunset as a canyon, 7 barrels out of the
 * coin and bottle lines (every client places them itself), 8 wall crashes, 9 kickers and flying off, 10 grid cars
 * in the middle of their lanes and flying cars going off only when they come down outside the barrier, 11 boost pads
 * filling whole lanes, 12 the Frostpeak Pass track.
 */
export const PROTOCOL_VERSION = 12;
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

/** How a player shows in the lobby: profile picture, level and worn title. */
export interface PlayerFace {
  /** Driver portrait index, or AVATAR_ACCOUNT with `photo` (their Google picture). */
  avatar: number;
  photo: string | null;
  level: number;
  title: string;
}

/** Only Google's own account-picture host, and only plain URL characters: it ends up in an <img src>. */
const PHOTO_RE = /^https:\/\/lh\d\.googleusercontent\.com\/[\w\-./=~%]{1,400}$/;

export function cleanFace(x: unknown): PlayerFace | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as Record<string, unknown>;
  const photo = typeof r.photo === 'string' && PHOTO_RE.test(r.photo) ? r.photo : null;
  let avatar = Number.isInteger(r.avatar) && (r.avatar as number) >= 0 && (r.avatar as number) <= AVATAR_ACCOUNT ? (r.avatar as number) : 0;
  if (avatar === AVATAR_ACCOUNT && !photo) avatar = 0;
  const level = Number.isInteger(r.level) ? Math.min(MAX_LEVEL, Math.max(1, r.level as number)) : 1;
  const title = typeof r.title === 'string' && TITLES.some((t) => t.id === r.title) ? r.title : TITLES[0]!.id;
  return { avatar, photo: avatar === AVATAR_ACCOUNT ? photo : null, level, title };
}

/** Who a player is beyond this room: their lasting player id, multiplayer record and profile face, if known. */
export interface PlayerCard {
  uid: string | null;
  stats: MpStats | null;
  face?: PlayerFace | null;
}

export interface RoomPlayer extends PlayerCard {
  id: PeerId;
  name: string;
  host: boolean;
  self: boolean;
}

export type RoomError = 'not-found' | 'full' | 'version' | 'host-left' | 'lost' | 'connection' | 'kicked';

export const ROOM_ERROR_TEXT: Record<RoomError, string> = {
  'not-found': 'Could not reach that room. Check the code and that the host still has it open. If both are right, a network between you may be blocking peer-to-peer connections: try another network (a phone hotspot often works).',
  full: 'That room is full (3 players).',
  version: 'Someone in this room is on a different version of the game. Everyone should reload the page.',
  'host-left': 'The host left, so the room has closed.',
  lost: 'Lost the connection to the host: nothing has arrived for several seconds. The host may have closed the game, or one of your networks dropped.',
  connection: 'Could not reach the matchmaking service. Check your internet connection, or try another network.',
  kicked: 'The host removed you from the room.',
};

interface Hello {
  v: number;
  name: string;
  host: boolean;
  uid?: string | null;
  st?: MpStats | null;
  pf?: PlayerFace | null;
}

interface Wave {
  text: string;
}

/** Lobby chat. `peer` is null for the lobby's own notes ("X joined"). */
export interface RoomLogEntry {
  from: string;
  text: string;
  peer?: PeerId | null;
  system?: boolean;
}

export const CHAT_MAX = 100;
/** A peer's chat lines closer together than this are dropped (spam). */
const CHAT_GAP_MS = 400;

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
  /** Host: players removed from the room (peer ids and player ids); their hellos are answered with another kick. */
  private readonly kicked = new Set<string>();
  private readonly lastChat = new Map<PeerId, number>();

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
    this.players.set(self, { id: self, name, host: isHost, self: true, uid: card.uid, stats: card.stats, face: card.face ?? null });
    this.hostId = isHost ? self : null;
    const t = transport;
    this.offs.push(
      t.onPeerJoin((p) => t.send('hello', this.hello(), p)),
      t.onPeerLeave((p) => this.peerLeft(p)),
      t.on('hello', (d, from) => this.onHello(d as Hello, from)),
      t.on('full', () => this.fail('full')),
      t.on('version', () => this.fail('version')),
      t.on('wave', (d, from) => this.onWave(d as Wave, from)),
      t.on('kick', (_d, from) => {
        if (this.isHost || from !== this.hostId) return;
        this.fail('kicked');
        void this.transport.leave();
      }),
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
    if (me.uid === card.uid && JSON.stringify(me.stats) === JSON.stringify(card.stats) && JSON.stringify(me.face ?? null) === JSON.stringify(card.face ?? null)) return;
    me.uid = card.uid;
    me.stats = card.stats;
    me.face = card.face ?? null;
    this.transport.send('hello', this.hello());
    this.changed();
  }

  /** Lobby chat: shows up in everyone's log. */
  wave(text: string): void {
    const t = text.trim().slice(0, CHAT_MAX);
    if (this.error || !t) return;
    this.transport.send('wave', { text: t } satisfies Wave);
    this.pushLog({ from: this.name, text: t, peer: this.transport.selfId });
  }

  /** A line from the lobby itself ("X joined"), on this client only. */
  note(text: string): void {
    this.pushLog({ from: '', text, peer: null, system: true });
  }

  /** Host: remove a guest. They are told and leave; a hello from the same peer or player id is kicked again. */
  kick(peer: PeerId): void {
    const p = this.players.get(peer);
    if (!this.isHost || !p || p.self) return;
    this.kicked.add(peer);
    if (p.uid) this.kicked.add(p.uid);
    this.transport.send('kick', {}, peer);
    this.players.delete(peer);
    this.changed();
  }

  async leave(): Promise<void> {
    for (const off of this.offs) off();
    this.offs.length = 0;
    await this.transport.leave();
  }

  private hello(): Hello {
    const me = this.self;
    return { v: PROTOCOL_VERSION, name: this.name, host: this.isHost, uid: me.uid, st: me.stats, pf: me.face ?? null };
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
    if (this.isHost && (this.kicked.has(from) || (uid && this.kicked.has(uid)))) {
      this.transport.send('kick', {}, from);
      return;
    }
    this.players.set(from, { id: from, name, host: !!h.host, self: false, uid, stats: cleanStats(h.st), face: cleanFace(h.pf) });
    if (h.host && !this.isHost) this.hostId = from;
    this.changed();
  }

  private onWave(w: Wave, from: PeerId): void {
    const p = this.players.get(from);
    if (!p) return;
    const now = Date.now();
    if (now - (this.lastChat.get(from) ?? -Infinity) < CHAT_GAP_MS) return;
    this.lastChat.set(from, now);
    const text = String(w?.text ?? '').trim().slice(0, CHAT_MAX);
    if (text) this.pushLog({ from: p.name, text, peer: from });
  }

  private peerLeft(p: PeerId): void {
    if (!this.players.delete(p)) return;
    if (p === this.hostId) this.fail('host-left');
    else this.changed();
  }

  private pushLog(e: RoomLogEntry): void {
    this.log.push(e);
    if (this.log.length > 60) this.log.shift();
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
