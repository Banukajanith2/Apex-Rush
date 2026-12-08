import { describe, expect, it } from 'vitest';
import { MemoryHub } from './transport.js';
import { CHAT_MAX, JOIN_TIMEOUT_MS, RoomSession, cleanFace, makeRoomCode, parseRoomCode, roomName } from './room.js';

declare function setTimeout(fn: () => void, ms: number): unknown;

const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe('room codes', () => {
  it('makes 4-letter codes that parse back', () => {
    for (let i = 0; i < 50; i++) {
      const c = makeRoomCode();
      expect(parseRoomCode(c)).toBe(c);
    }
    expect(parseRoomCode(' ab-cd ')).toBe('ABCD');
    expect(parseRoomCode('ABC')).toBeNull();
    expect(parseRoomCode('ABIO')).toBeNull();
    expect(roomName('ABCD')).toBe('apexrush-ABCD');
  });
});

describe('RoomSession over the memory transport', () => {
  it('host and two guests see each other, the host and the test message', async () => {
    const hub = new MemoryHub();
    const host = new RoomSession(hub.join('r'), 'ABCD', 'Hana', true, 0);
    const g1 = new RoomSession(hub.join('r'), 'ABCD', 'Gus', false, 0);
    const g2 = new RoomSession(hub.join('r'), 'ABCD', 'Ivy', false, 0);
    await flush();
    for (const s of [host, g1, g2]) {
      expect(s.list().map((p) => p.name).sort()).toEqual(['Gus', 'Hana', 'Ivy']);
      expect(s.list()[0]!.name).toBe('Hana');
      expect(s.connected).toBe(true);
    }
    expect(g1.hostId).toBe(host.transport.selfId);
    g2.wave('hello');
    await flush();
    for (const s of [host, g1, g2]) expect(s.log.map((e) => [e.from, e.text, e.peer])).toEqual([['Ivy', 'hello', g2.transport.selfId]]);
  });

  it('turns away a fourth player', async () => {
    const hub = new MemoryHub();
    const sessions = ['A', 'B', 'C'].map((n, i) => new RoomSession(hub.join('r'), 'ABCD', n, i === 0, 0));
    await flush();
    const late = new RoomSession(hub.join('r'), 'ABCD', 'D', false, 0);
    await flush();
    expect(late.error).toBe('full');
    for (const s of sessions) expect(s.players.size).toBe(3);
  });

  it('closes the room for guests when the host leaves', async () => {
    const hub = new MemoryHub();
    const host = new RoomSession(hub.join('r'), 'ABCD', 'H', true, 0);
    const g = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0);
    await flush();
    await host.leave();
    await flush();
    expect(g.error).toBe('host-left');
  });

  it('a guest leaving only updates the list', async () => {
    const hub = new MemoryHub();
    const host = new RoomSession(hub.join('r'), 'ABCD', 'H', true, 0);
    const g = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0);
    await flush();
    await g.leave();
    await flush();
    expect(host.error).toBeNull();
    expect(host.players.size).toBe(1);
  });

  it('reports not-found when no host answers', async () => {
    const hub = new MemoryHub();
    const g = new RoomSession(hub.join('empty'), 'WXYZ', 'G', false, 0);
    g.update(JOIN_TIMEOUT_MS - 1);
    expect(g.error).toBeNull();
    g.update(JOIN_TIMEOUT_MS + 1);
    expect(g.error).toBe('not-found');
  });

  it('renames a player for everyone', async () => {
    const hub = new MemoryHub();
    const host = new RoomSession(hub.join('r'), 'ABCD', 'H', true, 0);
    const g = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0);
    await flush();
    g.rename('Speedy');
    await flush();
    expect(host.list().map((p) => p.name).sort()).toEqual(['H', 'Speedy']);
    expect(g.self.name).toBe('Speedy');
  });

  it('the host removes a guest: they get "kicked", and the same player id is turned away again', async () => {
    const hub = new MemoryHub();
    const host = new RoomSession(hub.join('r'), 'ABCD', 'H', true, 0);
    const g = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0, { uid: 'player-g', stats: null });
    const other = new RoomSession(hub.join('r'), 'ABCD', 'O', false, 0);
    await flush();
    host.kick(g.transport.selfId);
    await flush();
    expect(g.error).toBe('kicked');
    expect(host.players.has(g.transport.selfId)).toBe(false);
    expect(other.error).toBeNull();
    // Back with a new peer id but the same player id.
    const again = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0, { uid: 'player-g', stats: null });
    await flush();
    expect(again.error).toBe('kicked');
    // A guest can't kick.
    other.kick(host.transport.selfId);
    await flush();
    expect(host.error).toBeNull();
  });

  it('carries profile faces, cleaned', async () => {
    const hub = new MemoryHub();
    const face = { avatar: 5, photo: 'https://lh3.googleusercontent.com/a/ACg8ocK=s256-c', level: 12, title: 'drift-king' };
    const host = new RoomSession(hub.join('r'), 'ABCD', 'H', true, 0);
    const g = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0, { uid: null, stats: null, face });
    await flush();
    expect(host.players.get(g.transport.selfId)!.face).toEqual(cleanFace(face));
    expect(cleanFace({ avatar: 5, photo: 'https://evil.example/x.png', level: 3, title: 'drift-king' })!.avatar).toBe(0);
    expect(cleanFace({ avatar: 5, photo: 'https://lh3.googleusercontent.com/a"onerror=x', level: 3 })!.photo).toBeNull();
    expect(cleanFace({ avatar: 2, level: 999, title: 'nope' })).toEqual({ avatar: 2, photo: null, level: 60, title: 'street-rookie' });
  });

  it('chat lines are trimmed to CHAT_MAX and spam is dropped', async () => {
    const hub = new MemoryHub();
    const host = new RoomSession(hub.join('r'), 'ABCD', 'H', true, 0);
    const g = new RoomSession(hub.join('r'), 'ABCD', 'G', false, 0);
    await flush();
    g.wave('x'.repeat(300));
    g.wave('second, too soon');
    await flush();
    expect(host.log.map((e) => e.text.length)).toEqual([CHAT_MAX]);
  });
});
