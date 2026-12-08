import { describe, expect, it } from 'vitest';
import { BotDriver } from '../bot.js';
import { SIM_DT } from '../constants.js';
import { createInput } from '../input.js';
import type { LocalRaceSession } from '../race.js';
import { Lobby, multiplayerConfig, type RaceStart } from './lobby.js';
import { HostRaceSession, LOAD_WAIT, NetworkRaceSession } from './raceNet.js';
import { RoomSession } from './room.js';
import { ClockSync, SnapshotBuffer, packCar } from './snapshot.js';
import { MemoryHub } from './transport.js';
import { CarEvent, createCarState } from '../car.js';
import { LocalRaceSession as Session } from '../race.js';

declare function setTimeout(fn: () => void, ms: number): unknown;
const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

async function lobbyOfThree(): Promise<{ hub: MemoryHub; rooms: RoomSession[]; lobbies: Lobby[] }> {
  const hub = new MemoryHub();
  const rooms = ['Hana', 'Gus', 'Ivy'].map((n, i) => new RoomSession(hub.join('r'), 'ABCD', n, i === 0, 0));
  const lobbies = rooms.map((r, i) => new Lobby(r, { carId: i === 1 ? 'drifter' : 'rookie', color: [0xe8303a, 0x2d8cf0, 0xf5c518][i]!, ready: false }));
  // The client calls refresh() whenever the room's player list changes.
  rooms.forEach((r, i) => (r.onChange = () => lobbies[i]!.refresh()));
  await flush();
  await flush();
  return { hub, rooms, lobbies };
}

describe('lobby', () => {
  it('shows every player record on their seat, and updates it after a race', async () => {
    const { rooms, lobbies } = await lobbyOfThree();
    const st = { races: 4, first: 3, second: 1, third: 0, points: 2, streak: 2, best: 2 };
    rooms[1]!.setCard({ uid: 'uidGus', stats: st });
    await flush();
    await flush();
    for (const l of lobbies) {
      expect(l.state.seats.find((s) => s.name === 'Gus')!.stats).toEqual(st);
      expect(l.state.seats.find((s) => s.name === 'Ivy')!.stats).toBeNull();
    }
    expect(rooms[2]!.players.get(rooms[1]!.transport.selfId)!.uid).toBe('uidGus');
    // A forged record is dropped.
    rooms[2]!.setCard({ uid: 'uidIvy', stats: { races: 1, first: 1, second: 0, third: 0, points: 50, streak: 1, best: 1 } });
    await flush();
    await flush();
    expect(lobbies[0]!.state.seats.find((s) => s.name === 'Ivy')!.stats).toBeNull();
  });

  it('shares picks, waits for ready, and gives everyone the same grid', async () => {
    const { lobbies } = await lobbyOfThree();
    const [host, g1, g2] = lobbies as [Lobby, Lobby, Lobby];
    for (const l of lobbies) expect(l.state.seats.length).toBe(3);
    expect(g2.state.seats.find((s) => s.name === 'Gus')!.carId).toBe('drifter');
    expect(host.canStart()).toBe(false);

    host.setSettings({ trackId: 'neon', laps: 1, timeOfDay: 'night' });
    g1.setPick({ ready: true });
    g2.setPick({ ready: true, carId: 'bruiser', nitro: 2 });
    await flush();
    expect(g1.state.settings.trackId).toBe('neon');
    expect(host.state.seats.find((s) => s.name === 'Ivy')!.carId).toBe('bruiser');
    expect(g1.state.seats.find((s) => s.name === 'Ivy')!.nitro).toBe(2);
    expect(host.canStart()).toBe(true);

    const starts: RaceStart[] = [];
    for (const l of lobbies) l.onStart = (s) => starts.push(s);
    host.start(1234);
    await flush();
    expect(starts.length).toBe(3);
    expect(new Set(starts.map((s) => JSON.stringify(s))).size).toBe(1);
    expect(starts[0]!.grid.filter((g) => g.peer).length).toBe(3);
    // Nitro colours travel to every racer's config (Ivy's green); a bad value from the wire falls back to blue.
    const ivy = starts[0]!.grid.findIndex((g) => g.name === 'Ivy');
    expect(multiplayerConfig(starts[1]!, 'x', false).racers[ivy]!.nitro).toBe(2);
    expect(multiplayerConfig({ ...starts[0]!, grid: starts[0]!.grid.map((g) => ({ ...g, nitro: 99 })) }, 'x', false).racers[ivy]!.nitro).toBe(0);
    // Ready resets for the next race.
    expect(host.state.seats.filter((s) => !s.host).every((s) => !s.ready)).toBe(true);
  });

  it('fills empty places with bots', async () => {
    const hub = new MemoryHub();
    const room = new RoomSession(hub.join('solo'), 'WXYZ', 'Solo', true, 0);
    const lobby = new Lobby(room, { carId: 'rookie', color: 0xe8303a, ready: true });
    const start = lobby.start(7)!;
    expect(start.grid.map((g) => g.peer === null)).toEqual([false, true, true]);
    const cfg = multiplayerConfig(start, room.transport.selfId, true);
    expect(cfg.racers.map((r) => r.kind)).toEqual(['human', 'bot', 'bot']);
    expect(new Set(start.grid.map((g) => g.color)).size).toBe(3);
  });
});

describe('snapshots', () => {
  it('interpolates between snapshots and caps extrapolation', () => {
    const buf = new SnapshotBuffer(1000);
    const a = createCarState();
    const inp = createInput();
    a.s = 995;
    a.v = 50;
    buf.push(1.0, packCar(a, inp));
    a.s = 5; // wrapped past the line
    buf.push(1.2, packCar(a, inp));
    const out = createCarState();
    buf.sample(1.1, out);
    expect(out.s).toBeCloseTo(0, 5);
    buf.sample(2.0, out);
    expect(out.s).toBeCloseTo(5 + 50 * 0.25, 5);
  });

  it('estimates clock offset from the fastest message', () => {
    const c = new ClockSync();
    c.observe(10, 110.08);
    c.observe(10.05, 110.1);
    c.observe(10.1, 110.25);
    expect(c.toLocal(20)).toBeCloseTo(120.05, 2);
  });
});

describe('loading before the countdown', () => {
  /** A started race of three; `tick` runs frames only on clients that have loaded (as the client does). */
  async function raceOfThree(): Promise<{ sessions: LocalRaceSession[]; load: (s: LocalRaceSession) => void; tick: (secs: number) => Promise<void> }> {
    const { rooms, lobbies } = await lobbyOfThree();
    lobbies[1]!.setPick({ ready: true });
    lobbies[2]!.setPick({ ready: true });
    await flush();
    let start: RaceStart | null = null;
    lobbies[0]!.onStart = (st) => (start = st);
    lobbies[0]!.start(99);
    await flush();
    let clock = 0;
    const now = (): number => clock;
    const sessions: LocalRaceSession[] = rooms.map((room, i) => {
      const cfg = multiplayerConfig(start!, room.transport.selfId, i === 0);
      return i === 0 ? new HostRaceSession(cfg, room.transport, now) : new NetworkRaceSession(cfg, room.transport, room.hostId!, now);
    });
    const loaded = new Set<LocalRaceSession>();
    const load = (s: LocalRaceSession): void => {
      loaded.add(s);
      s.markLoaded();
    };
    // The host and the first guest load at once; the second guest is slow.
    load(sessions[0]!);
    load(sessions[1]!);
    const tick = async (secs: number): Promise<void> => {
      for (let k = 0; k < Math.round(secs / SIM_DT); k++) {
        clock += SIM_DT;
        for (const s of sessions) if (loaded.has(s)) s.tick(SIM_DT);
        await Promise.resolve();
        await Promise.resolve();
      }
    };
    return { sessions, load, tick };
  }

  it('holds the lights until every player has loaded, then starts together', async () => {
    const r = await raceOfThree();
    const [host, a, b] = r.sessions as [LocalRaceSession, LocalRaceSession, LocalRaceSession];
    // The second guest is still loading: nobody counts down.
    await r.tick(5);
    expect(host.holdStart).toBe(true);
    expect(a.holdStart).toBe(true);
    expect(host.countdown).toBeGreaterThan(3.5);
    expect(host.phase).toBe('countdown');
    r.load(b);
    await r.tick(1.5);
    expect(host.holdStart).toBe(false);
    expect(a.holdStart).toBe(false);
    expect(b.holdStart).toBe(false);
    await r.tick(3);
    expect(host.phase).toBe('racing');
    for (const s of [a, b]) expect(Math.abs(s.raceTime - host.raceTime)).toBeLessThan(0.05);
  });

  it('does not wait for ever on a player who never loads', async () => {
    const r = await raceOfThree();
    const [host, a] = r.sessions as [LocalRaceSession, LocalRaceSession];
    await r.tick(LOAD_WAIT - 1);
    expect(host.holdStart).toBe(true);
    await r.tick(2);
    expect(host.holdStart).toBe(false);
    await r.tick(4);
    expect(host.phase).toBe('racing');
    expect(a.phase).toBe('racing');
  });
});

describe('multiplayer race over the memory transport', () => {
  it('three players race with bots driving; every screen gets the same ranking', async () => {
    const { rooms, lobbies } = await lobbyOfThree();
    lobbies[0]!.setSettings({ trackId: 'skyline', laps: 1 });
    lobbies[1]!.setPick({ ready: true });
    lobbies[2]!.setPick({ ready: true });
    await flush();
    let start: RaceStart | null = null;
    lobbies[0]!.onStart = (s) => (start = s);
    lobbies[0]!.start(99);
    await flush();
    expect(start).not.toBeNull();

    let clock = 0;
    const now = (): number => clock;
    const sessions: LocalRaceSession[] = rooms.map((room, i) => {
      const cfg = multiplayerConfig(start!, room.transport.selfId, i === 0);
      return i === 0 ? new HostRaceSession(cfg, room.transport, now) : new NetworkRaceSession(cfg, room.transport, room.hostId!, now);
    });
    // Everyone has loaded the track.
    for (const s of sessions) s.markLoaded();
    // Different skills so the order is clear.
    const drivers = sessions.map((_, i) => new BotDriver([0.95, 0.5, 0.75][i]!, 11 + i));
    const inp = createInput();
    let ticks = 0;
    while (!sessions.every((s) => s.over) && ticks++ < 60 * 240) {
      clock += SIM_DT;
      for (let i = 0; i < 3; i++) {
        const s = sessions[i]!;
        const me = s.racers[s.localIndex]!;
        if (!me.finished) {
          drivers[i]!.update(me.car, s.track, me.stats, SIM_DT, inp);
          s.setInput(s.localIndex, inp);
        }
        s.tick(SIM_DT);
        s.drainEvents();
      }
      await Promise.resolve();
      await Promise.resolve();
      if (ticks === 3000) {
        // GO happened at the same moment everywhere: race clocks agree.
        for (const s of sessions) expect(Math.abs(s.raceTime - sessions[0]!.raceTime)).toBeLessThan(0.05);
        // A guest sees the host's car close to where the host has it (100 ms interpolation delay at ~50 m/s).
        const hostCar = sessions[0]!.racers[sessions[0]!.localIndex]!;
        const seen = sessions[1]!.racers[sessions[0]!.localIndex]!;
        const gap = Math.abs(hostCar.car.s - seen.car.s);
        expect(Math.min(gap, sessions[0]!.track.length - gap)).toBeLessThan(hostCar.car.v * 0.15 + 1);
      }
    }
    expect(sessions.every((s) => s.over)).toBe(true);
    const ranking = (s: LocalRaceSession): string => s.standings().map((r) => `${r.config.name}:${r.finishTime.toFixed(2)}`).join(' ');
    const host = ranking(sessions[0]!);
    expect(ranking(sessions[1]!)).toBe(host);
    expect(ranking(sessions[2]!)).toBe(host);
    // Every player finished for real (not estimated) and reported their own time.
    for (const s of sessions) {
      for (const r of s.standings()) if (r.config.id.startsWith('peer')) expect(r.estimated).toBe(false);
    }
  }, 60_000);
});

describe('multiplayer disconnects', () => {
  it('a horn reaches every other player, marked with the honking car, and is rate limited', async () => {
    const { rooms, lobbies } = await lobbyOfThree();
    lobbies[1]!.setPick({ ready: true });
    lobbies[2]!.setPick({ ready: true });
    await flush();
    let start: RaceStart | null = null;
    lobbies[0]!.onStart = (s) => (start = s);
    lobbies[0]!.start(7);
    await flush();
    let clock = 0;
    const now = (): number => clock;
    const sessions: LocalRaceSession[] = rooms.map((room, i) => {
      const cfg = multiplayerConfig(start!, room.transport.selfId, i === 0);
      return i === 0 ? new HostRaceSession(cfg, room.transport, now) : new NetworkRaceSession(cfg, room.transport, room.hostId!, now);
    });
    // Everyone has loaded the track.
    for (const s of sessions) s.markLoaded();
    const heard: number[][] = sessions.map(() => []);
    sessions.forEach((s, k) => (s.onHorn = (i) => heard[k]!.push(i)));
    // Guest 1 honks: the host and guest 2 hear guest 1's car; guest 1 doesn't hear itself twice.
    sessions[1]!.honk();
    await flush();
    const g1 = sessions[1]!.localIndex;
    expect(heard[0]).toEqual([g1]);
    expect(heard[2]).toEqual([g1]);
    expect(heard[1]).toEqual([]);
    // A second honk straight away is dropped; after 0.3 s it goes through.
    sessions[1]!.honk();
    await flush();
    expect(heard[0]).toEqual([g1]);
    clock += 0.4;
    sessions[0]!.honk();
    await flush();
    expect(heard[1]).toEqual([sessions[0]!.localIndex]);
    expect(heard[2]).toEqual([g1, sessions[0]!.localIndex]);
  });

  it('a guest that goes silent mid-race is dropped and ranks last on every screen', async () => {
    const { rooms, lobbies } = await lobbyOfThree();
    lobbies[0]!.setSettings({ trackId: 'skyline', laps: 1 });
    lobbies[1]!.setPick({ ready: true });
    lobbies[2]!.setPick({ ready: true });
    await flush();
    let start: RaceStart | null = null;
    lobbies[0]!.onStart = (st) => (start = st);
    lobbies[0]!.start(5);
    await flush();
    let clock = 0;
    const now = (): number => clock;
    const sessions: LocalRaceSession[] = rooms.map((room, i) => {
      const cfg = multiplayerConfig(start!, room.transport.selfId, i === 0);
      return i === 0 ? new HostRaceSession(cfg, room.transport, now) : new NetworkRaceSession(cfg, room.transport, room.hostId!, now);
    });
    // Everyone has loaded the track.
    for (const s of sessions) s.markLoaded();
    const drivers = sessions.map((_, i) => new BotDriver(0.8, 21 + i));
    const inp = createInput();
    // Ivy's game hangs 20 s into the race: she stops ticking and sending, without leaving the room.
    const ivyStops = 60 * 20;
    let ticks = 0;
    while (!(sessions[0]!.over && sessions[1]!.over) && ticks++ < 60 * 240) {
      clock += SIM_DT;
      for (let i = 0; i < 3; i++) {
        if (i === 2 && ticks > ivyStops) continue;
        const s = sessions[i]!;
        const me = s.racers[s.localIndex]!;
        if (!me.finished) {
          drivers[i]!.update(me.car, s.track, me.stats, SIM_DT, inp);
          s.setInput(s.localIndex, inp);
        }
        s.tick(SIM_DT);
        s.drainEvents();
      }
      await Promise.resolve();
      await Promise.resolve();
    }
    expect(sessions[0]!.over && sessions[1]!.over).toBe(true);
    for (const s of sessions.slice(0, 2)) {
      const order = s.standings();
      expect(order.at(-1)!.config.name).toBe('Ivy');
      expect(order.at(-1)!.left).toBe(true);
    }
    const ranking = (s: LocalRaceSession): string => s.standings().map((r) => r.config.name).join(' ');
    expect(ranking(sessions[1]!)).toBe(ranking(sessions[0]!));
  }, 60_000);
});

describe('multiplayer contact', () => {
  it('a side-by-side contact bumps once and separates smoothly', () => {
    const s = new Session({
      mode: 'multiplayer', trackId: 'skyline', reversed: false, laps: 1, timeOfDay: 'day', hazardDensity: 0, seed: 1, rubberBand: 0, coins: false,
      racers: [
        { id: 'me', name: 'Me', carId: 'rookie', color: 1, kind: 'human' },
        { id: 'other', name: 'Other', carId: 'rookie', color: 2, kind: 'remote' },
      ],
    });
    while (s.phase === 'countdown') s.tick(SIM_DT);
    const me = s.racers[0]!;
    const other = s.racers[1]!;
    let bumps = 0;
    let maxStep = 0;
    const inp = createInput();
    inp.throttle = 1;
    for (let t = 0; t < 30; t++) {
      // The other car keeps leaning into us, side by side.
      other.car.s = me.car.s;
      other.car.d = me.car.d + 1.2;
      other.car.v = me.car.v;
      const d0 = me.car.d;
      inp.steer = 0.3; // and we keep steering into it
      s.setInput(0, inp);
      s.tick(SIM_DT);
      maxStep = Math.max(maxStep, Math.abs(me.car.d - d0));
      if (me.pendingEvents & CarEvent.BUMP) bumps++;
      me.pendingEvents = 0;
    }
    expect(bumps).toBe(1);
    expect(maxStep).toBeLessThan(0.15);
  });
});
