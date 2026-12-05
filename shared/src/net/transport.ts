/**
 * The network as the game sees it: a room of peers exchanging JSON messages on named channels.
 * The browser build uses Trystero (WebRTC, `client/src/net/trysteroTransport.ts`); tests use
 * `MemoryHub`, which delivers messages in-process with the same interface.
 */

// `shared` has no DOM or Node typings; these two exist in every JS runtime the game runs in.
declare function setTimeout(fn: () => void, ms: number): unknown;
declare function queueMicrotask(fn: () => void): void;

export type PeerId = string;

export interface Transport {
  /** This client's id in the room. */
  readonly selfId: PeerId;
  /** Send to every peer, or only to `to`. Delivery is reliable and ordered per peer. */
  send(channel: string, data: unknown, to?: PeerId | PeerId[]): void;
  /** Listen on a channel. Returns an unsubscribe function. */
  on(channel: string, handler: (data: unknown, from: PeerId) => void): () => void;
  onPeerJoin(handler: (peer: PeerId) => void): () => void;
  onPeerLeave(handler: (peer: PeerId) => void): () => void;
  peers(): PeerId[];
  /** Round trip in ms, or null when the peer does not answer. */
  ping(peer: PeerId): Promise<number | null>;
  leave(): Promise<void>;
}

type Handler = (data: unknown, from: PeerId) => void;

/** In-process rooms for tests. `latencyMs` > 0 delivers through setTimeout instead of a microtask. */
export class MemoryHub {
  private rooms = new Map<string, Set<MemoryTransport>>();
  private next = 1;

  constructor(readonly latencyMs = 0) {}

  join(room: string): MemoryTransport {
    let members = this.rooms.get(room);
    if (!members) this.rooms.set(room, (members = new Set()));
    const t = new MemoryTransport(`peer${this.next++}`, this, room);
    const existing = [...members];
    members.add(t);
    for (const other of existing) {
      this.deliver(() => {
        other.peerJoined(t.selfId);
        t.peerJoined(other.selfId);
      });
    }
    return t;
  }

  /** @internal */
  members(room: string): Set<MemoryTransport> {
    return this.rooms.get(room) ?? new Set();
  }

  /** @internal */
  remove(t: MemoryTransport, room: string): void {
    const members = this.rooms.get(room);
    if (!members?.delete(t)) return;
    for (const other of members) this.deliver(() => other.peerLeft(t.selfId));
  }

  /** @internal */
  deliver(fn: () => void): void {
    if (this.latencyMs > 0) setTimeout(fn, this.latencyMs);
    else queueMicrotask(fn);
  }
}

export class MemoryTransport implements Transport {
  private handlers = new Map<string, Set<Handler>>();
  private joinHandlers = new Set<(p: PeerId) => void>();
  private leaveHandlers = new Set<(p: PeerId) => void>();
  private known = new Set<PeerId>();
  private left = false;

  constructor(readonly selfId: PeerId, private readonly hub: MemoryHub, private readonly room: string) {}

  send(channel: string, data: unknown, to?: PeerId | PeerId[]): void {
    if (this.left) return;
    const targets = to === undefined ? null : new Set(Array.isArray(to) ? to : [to]);
    // Copy like a real wire would, so no one shares object references.
    const wire = JSON.stringify(data);
    for (const other of this.hub.members(this.room)) {
      if (other === this || (targets && !targets.has(other.selfId))) continue;
      this.hub.deliver(() => other.receive(channel, JSON.parse(wire) as unknown, this.selfId));
    }
  }

  on(channel: string, handler: Handler): () => void {
    let set = this.handlers.get(channel);
    if (!set) this.handlers.set(channel, (set = new Set()));
    set.add(handler);
    return () => set.delete(handler);
  }

  onPeerJoin(handler: (peer: PeerId) => void): () => void {
    this.joinHandlers.add(handler);
    return () => this.joinHandlers.delete(handler);
  }

  onPeerLeave(handler: (peer: PeerId) => void): () => void {
    this.leaveHandlers.add(handler);
    return () => this.leaveHandlers.delete(handler);
  }

  peers(): PeerId[] {
    return [...this.known];
  }

  ping(peer: PeerId): Promise<number | null> {
    return Promise.resolve(this.known.has(peer) ? this.hub.latencyMs * 2 : null);
  }

  leave(): Promise<void> {
    if (!this.left) {
      this.left = true;
      this.hub.remove(this, this.room);
      this.known.clear();
    }
    return Promise.resolve();
  }

  /** @internal */
  receive(channel: string, data: unknown, from: PeerId): void {
    if (this.left || !this.known.has(from)) return;
    for (const h of this.handlers.get(channel) ?? []) h(data, from);
  }

  /** @internal */
  peerJoined(p: PeerId): void {
    if (this.left || this.known.has(p)) return;
    this.known.add(p);
    for (const h of this.joinHandlers) h(p);
  }

  /** @internal */
  peerLeft(p: PeerId): void {
    if (!this.known.delete(p)) return;
    for (const h of this.leaveHandlers) h(p);
  }
}
