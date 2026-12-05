import type { PeerId, Transport } from '@apex/shared';
import type { NetConfig } from './config';

// Structural subset of Trystero's Room that this adapter uses (both strategies share it).
interface TAction {
  send(data: unknown, options?: { target?: string | string[] | null }): Promise<void>;
  onMessage(handler: (data: unknown, ctx: { peerId: string }) => void): () => void;
}
interface TRoom {
  makeAction(name: string): TAction;
  onPeerJoin(h: (ctx: { peerId: string }) => void, o?: { replay?: boolean }): () => void;
  onPeerLeave(h: (ctx: { peerId: string }) => void): () => void;
  onError(h: (e: { code: string; message: string }) => void): () => void;
  getPeers(): Record<string, unknown>;
  getSelf(): Promise<{ peerId: string }>;
  ping(id: string): Promise<number>;
  leave(): Promise<void>;
}

/** A failure while finding the room (signaling down or blocked). */
export class SignalingError extends Error {}

/**
 * Join a Trystero room. The strategy module is loaded on demand, so solo players never download
 * the networking code (the Firebase SDK alone is ~100 kB).
 */
export async function openTrysteroRoom(cfg: NetConfig, name: string, onSignalingError: (msg: string) => void): Promise<Transport> {
  const config = {
    appId: cfg.appId,
    maxUsers: 3,
    ...(cfg.turn.length ? { turnConfig: cfg.turn } : {}),
  };
  let room: TRoom;
  try {
    if (cfg.strategy === 'firebase') {
      const { joinRoom } = await import('@trystero-p2p/firebase');
      room = joinRoom(config, name) as unknown as TRoom;
    } else {
      const { joinRoom } = await import('trystero');
      room = joinRoom(config, name) as unknown as TRoom;
    }
  } catch (e) {
    throw new SignalingError(e instanceof Error ? e.message : String(e));
  }
  room.onError((e) => {
    if (e.code === 'relay-failed') onSignalingError(e.message);
    else console.warn(`Multiplayer: ${e.code}: ${e.message}`);
  });
  const self = await room.getSelf();
  return new TrysteroTransport(room, self.peerId);
}

class TrysteroTransport implements Transport {
  private actions = new Map<string, TAction>();

  constructor(private readonly room: TRoom, readonly selfId: PeerId) {}

  private action(channel: string): TAction {
    let a = this.actions.get(channel);
    if (!a) this.actions.set(channel, (a = this.room.makeAction(channel)));
    return a;
  }

  send(channel: string, data: unknown, to?: PeerId | PeerId[]): void {
    // Fire and forget: a send to a peer that just dropped rejects, and the leave event covers that.
    this.action(channel).send(data, to === undefined ? undefined : { target: to }).catch(() => {});
  }

  on(channel: string, handler: (data: unknown, from: PeerId) => void): () => void {
    return this.action(channel).onMessage((data, ctx) => handler(data, ctx.peerId));
  }

  onPeerJoin(handler: (peer: PeerId) => void): () => void {
    return this.room.onPeerJoin((ctx) => handler(ctx.peerId), { replay: true });
  }

  onPeerLeave(handler: (peer: PeerId) => void): () => void {
    return this.room.onPeerLeave((ctx) => handler(ctx.peerId));
  }

  peers(): PeerId[] {
    return Object.keys(this.room.getPeers());
  }

  async ping(peer: PeerId): Promise<number | null> {
    try {
      return await Promise.race([this.room.ping(peer), new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
    } catch {
      return null;
    }
  }

  leave(): Promise<void> {
    return this.room.leave().catch(() => {});
  }
}
