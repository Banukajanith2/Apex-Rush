import { describe, expect, it } from 'vitest';
import { CarEvent, createCarState, placeCar, stepCar } from './car.js';
import { CARS, carStats } from './cars.js';
import { CAR_HALF_WIDTH, CATCHUP_MAX, CATCHUP_MIN, SIM_DT } from './constants.js';
import { createInput } from './input.js';
import { LocalRaceSession, catchUpSeconds, type RaceConfig, type Racer } from './race.js';
import { multiplayerConfig, type RaceStart } from './net/lobby.js';
import { loopDelta } from './math.js';
import { ROADBLOCK, SIDE_RAMP_FLANK, buildTrack, createSample, hasSurface, inRange, sampleTrack, surfaceHeight, type Jump, type Track } from './track/track.js';
import { TRACKS } from './tracks/index.js';

const sideKickers = (t: Track): Jump[] => t.jumps.filter((j) => j.d0 !== undefined);

describe('side routes', () => {
  for (const def of TRACKS) {
    for (const reversed of [false, true]) {
      it(`${def.id}${reversed ? ' reversed' : ''}: side kickers, bottles and box rows sit on clear road`, () => {
        const t = buildTrack(def, { reversed, hazardDensity: 1 });
        const S = createSample();
        const kickers = sideKickers(t);
        expect(kickers).toHaveLength(2);
        // Opposite sides, against the wall, on straight road with nothing else in the way.
        expect(Math.sign(kickers[0]!.d0! + kickers[0]!.d1!)).toBe(-Math.sign(kickers[1]!.d0! + kickers[1]!.d1!));
        for (const j of kickers) {
          for (let s = j.s - j.length; s < j.s + 60; s += 2) { // ramp and flight (~34 m)
            expect(hasSurface(t, s)).toBe(true);
            expect(inRange(t, t.loops, s)).toBe(false);
            expect(Math.abs(sampleTrack(t, s, S).curvR)).toBeLessThan(0.0036);
          }
          for (const h of t.hazards) expect(Math.abs(loopDelta(j.s, h.s, t.length))).toBeGreaterThan(30);
        }
        // Bottles: within reach of a car on the road, and off the centre line (that is the point).
        expect(t.bottles.length).toBeGreaterThanOrEqual(17);
        for (const b of t.bottles) {
          sampleTrack(t, b.s, S);
          expect(Math.abs(b.d)).toBeLessThanOrEqual(S.width / 2 - CAR_HALF_WIDTH + 0.01);
          expect(Math.abs(b.d)).toBeGreaterThan(4);
        }
        // Three rows of four mystery boxes.
        expect(t.boxes).toHaveLength(12);
        expect(new Set(t.boxes.map((b) => b.s)).size).toBe(3);
      });
    }
  }

  const t = buildTrack(TRACKS[0]!);
  const kick = sideKickers(t)[0]!;
  const centre = (kick.d0! + kick.d1!) / 2;
  const toward = Math.sign(centre); // the kicker's side of the road

  it('the deck only rises under its own span', () => {
    const s = kick.s - 1;
    expect(surfaceHeight(t, s, centre)).toBeGreaterThan(1.5);
    expect(surfaceHeight(t, s, 0)).toBe(0);
    expect(surfaceHeight(t, s, -centre)).toBe(0);
  });

  it('driving onto a side kicker launches the car', () => {
    const c = createCarState();
    placeCar(c, kick.s - kick.length - 25, centre);
    c.v = 38;
    const inp = createInput();
    let events = 0;
    for (let i = 0; i < 60 * 1.5; i++) {
      c.yawOffset = 0;
      stepCar(c, inp, t, carStats('rookie'), SIM_DT);
      events |= c.events;
    }
    expect(events & CarEvent.TAKEOFF).toBeTruthy();
    expect(events & CarEvent.WALL).toBeFalsy();
  });

  it('steering into a side kicker from the road hits its flank instead of climbing it', () => {
    const flankEdge = toward > 0 ? kick.d0! - SIDE_RAMP_FLANK : kick.d1! + SIDE_RAMP_FLANK;
    const c = createCarState();
    placeCar(c, kick.s - 7, flankEdge - toward * 0.4);
    c.v = 10;
    c.yawOffset = 0.35 * toward;
    const inp = createInput();
    let events = 0;
    let maxY = 0;
    for (let i = 0; i < 20; i++) {
      stepCar(c, inp, t, carStats('rookie'), SIM_DT);
      events |= c.events;
      maxY = Math.max(maxY, c.y);
    }
    expect(events & CarEvent.WALL).toBeTruthy();
    expect(maxY).toBeLessThan(0.05);
    expect(toward * (c.d - flankEdge)).toBeLessThanOrEqual(1e-9);
  });

  function soloSession(extra: Partial<RaceConfig> = {}): { s: LocalRaceSession; me: Racer; other: Racer } {
    const s = new LocalRaceSession({
      mode: 'quick', trackId: TRACKS[0]!.id, reversed: false, laps: 3, timeOfDay: 'day', hazardDensity: 0, seed: 1, rubberBand: 0, coins: false,
      racers: [
        { id: 'me', name: 'Me', carId: 'rookie', color: 1, kind: 'human' },
        { id: 'o', name: 'Other', carId: 'rookie', color: 2, kind: 'remote' },
      ],
      ...extra,
    });
    while (s.phase === 'countdown') s.tick(SIM_DT);
    return { s, me: s.racers[0]!, other: s.racers[1]! };
  }

  /** Drive `me` from `from` along lateral line `d` for `ticks`; `other` is parked `otherAhead` metres in front. */
  function run(s: LocalRaceSession, me: Racer, other: Racer, from: number, d: number, ticks: number, otherAhead = -30): ReturnType<LocalRaceSession['drainEvents']> {
    me.car.s = from;
    me.car.d = d;
    me.car.v = 38;
    me.car.nitro = 0;
    me.progress.init(from);
    other.car.s = (from + otherAhead + s.track.length) % s.track.length;
    other.progress.init(other.car.s);
    s.drainEvents();
    const inp = createInput();
    const out: ReturnType<LocalRaceSession['drainEvents']> = [];
    for (let i = 0; i < ticks; i++) {
      me.car.yawOffset = 0;
      me.car.v = Math.min(me.car.v, 38);
      s.setInput(0, inp);
      s.tick(SIM_DT);
      out.push(...s.drainEvents());
    }
    return out;
  }

  it('flying off a side kicker collects the bottles along its arc', () => {
    const { s, me, other } = soloSession();
    const ev = run(s, me, other, kick.s - kick.length - 20, centre, 60 * 3);
    const bottles = ev.filter((e) => e.type === 'pickup' && e.kind === 'bottle');
    expect(bottles.length).toBeGreaterThanOrEqual(3);
    expect(me.car.nitro).toBeGreaterThan(30);
  });

  it('mystery boxes appear only with catch-up items on, and pay more the further behind you are', () => {
    const row = t.boxes[0]!;
    const box = (s: LocalRaceSession, me: Racer, other: Racer, ahead: number): number => {
      const ev = run(s, me, other, row.s - 20, row.d, 60, ahead);
      const got = ev.filter((e) => e.type === 'pickup' && e.kind === 'box');
      expect(got.length).toBeLessThanOrEqual(1); // one pick per row
      return got.length ? (got[0] as { amount: number }).amount : -1;
    };
    const off = soloSession();
    expect(box(off.s, off.me, off.other, -30)).toBe(-1);
    const lead = soloSession({ catchUp: true });
    const leading = box(lead.s, lead.me, lead.other, -30);
    const back = soloSession({ catchUp: true });
    const trailing = box(back.s, back.me, back.other, 400);
    expect(leading).toBeGreaterThan(0);
    expect(trailing).toBeGreaterThan(leading * 4);
    expect(catchUpSeconds(0)).toBe(CATCHUP_MIN);
    expect(catchUpSeconds(1e4)).toBe(CATCHUP_MAX);
  });
});

describe('roadblocks', () => {
  it('come with hazards only, as staggered rows that leave the centre gap open', () => {
    for (const def of TRACKS) {
      for (const reversed of [false, true]) {
        expect(buildTrack(def, { reversed, hazardDensity: 0 }).roadblocks).toHaveLength(0);
        const t = buildTrack(def, { reversed, hazardDensity: 0.5 });
        expect(t.roadblocks.length).toBeGreaterThanOrEqual(2);
        for (const b of t.roadblocks) {
          expect(Math.min(Math.abs(b.d0), Math.abs(b.d1))).toBeCloseTo(ROADBLOCK.gap / 2);
          expect(hasSurface(t, b.s)).toBe(true);
          expect(inRange(t, t.loops, b.s, 20)).toBe(false);
        }
        // Rows come in pairs closing opposite sides.
        for (let i = 0; i < t.roadblocks.length; i += 2) expect(Math.sign(t.roadblocks[i]!.d0)).toBe(-Math.sign(t.roadblocks[i + 1]!.d0));
      }
    }
  });

  const t = buildTrack(TRACKS[0]!, { hazardDensity: 0.5 });
  const row = t.roadblocks[0]!;
  const drive = (d: number, v: number, ticks: number): { c: ReturnType<typeof createCarState>; events: number; maxS: number } => {
    const c = createCarState();
    placeCar(c, row.s - 30, d);
    c.v = v;
    const inp = createInput();
    inp.throttle = 1;
    let events = 0;
    let maxS = -Infinity;
    for (let i = 0; i < ticks; i++) {
      c.yawOffset = 0;
      stepCar(c, inp, t, carStats('rookie'), SIM_DT);
      events |= c.events;
      maxS = Math.max(maxS, loopDelta(row.s, c.s, t.length));
    }
    return { c, events, maxS };
  };

  it('stop a car that drives into them head-on', () => {
    const closed = (row.d0 + row.d1) / 2;
    const { c, events, maxS } = drive(closed, 40, 60);
    expect(events & CarEvent.WALL).toBeTruthy();
    expect(maxS).toBeLessThanOrEqual(-(ROADBLOCK.depth / 2) + 1e-6);
    expect(c.v).toBeLessThan(12);
  });

  it('let a car through the open side and down the middle gap', () => {
    const open = row.d0 > 0 ? -(row.d1 + row.d0) / 2 : (row.d1 + row.d0) / 2;
    for (const d of [open, 0]) {
      const r = drive(d, 40, 60); // ~40 m: past this row, short of the next one
      expect(r.events & CarEvent.WALL).toBeFalsy();
      expect(r.maxS).toBeGreaterThan(5);
    }
  });
});

describe('balanced cars', () => {
  it('leaves about 5% top speed between the slowest and fastest car; full stats stay as they were', () => {
    const top = (balanced: boolean): number[] => CARS.map((c) => carStats(c.id, balanced).topSpeed);
    const spread = (v: number[]): number => Math.max(...v) / Math.min(...v) - 1;
    expect(spread(top(false))).toBeGreaterThan(0.14);
    expect(spread(top(true))).toBeGreaterThan(0.04);
    expect(spread(top(true))).toBeLessThan(0.06);
    expect(carStats('apex')).toEqual(carStats('apex', false));
    // Each car keeps its character: the order of every stat is unchanged.
    for (const k of ['topSpeed', 'accel', 'handling', 'nitroSeconds', 'mass'] as const) {
      const full = CARS.map((c) => carStats(c.id)[k]);
      const bal = CARS.map((c) => carStats(c.id, true)[k]);
      for (let i = 0; i < CARS.length; i++) for (let j = 0; j < CARS.length; j++) if (full[i]! < full[j]!) expect(bal[i]!).toBeLessThan(bal[j]!);
    }
  });

  it('a race with balanced cars uses the balanced stats', () => {
    const cfg = (balancedCars: boolean): RaceConfig => ({
      mode: 'multiplayer', trackId: 'skyline', reversed: false, laps: 1, timeOfDay: 'day', hazardDensity: 0, seed: 1, rubberBand: 0, coins: false, balancedCars,
      racers: [{ id: 'a', name: 'A', carId: 'apex', color: 1, kind: 'human' }],
    });
    expect(new LocalRaceSession(cfg(true)).racers[0]!.baseStats.topSpeed).toBeCloseTo(carStats('apex', true).topSpeed);
    expect(new LocalRaceSession(cfg(false)).racers[0]!.baseStats.topSpeed).toBeCloseTo(carStats('apex').topSpeed);
  });
});

describe('lobby options', () => {
  const start = (settings: Partial<RaceStart['settings']>): RaceStart => ({
    seed: 3,
    settings: { trackId: 'neon', laps: 1, timeOfDay: 'day', reversed: false, ...settings } as RaceStart['settings'],
    grid: [{ peer: 'h', name: 'H', carId: 'rookie', color: 0xe8303a }, { peer: null, name: 'Bot', carId: 'apex', color: 0xf5c518 }],
  });
  it('balanced cars default on and catch-up items default off, and both reach the race config', () => {
    const old = multiplayerConfig(start({}), 'h', true); // a start message without the new fields
    expect(old.balancedCars).toBe(true);
    expect(old.catchUp).toBe(false);
    const cfg = multiplayerConfig(start({ balanced: false, catchUp: true }), 'h', true);
    expect(cfg.balancedCars).toBe(false);
    expect(cfg.catchUp).toBe(true);
  });
});

describe('barrels and pickups', () => {
  it('no barrel stands in a line of coins or nitro bottles, on any track, either way round', () => {
    for (const def of TRACKS) {
      for (const reversed of [false, true]) {
        const t = buildTrack(def, { reversed, hazardDensity: 1, seed: 3 });
        const S = createSample();
        const pickups = [...t.coins, ...t.bottles].filter((p) => p.y < 3);
        expect(t.hazards.length).toBeGreaterThan(3);
        for (const h of t.hazards) {
          sampleTrack(t, h.s, S);
          expect(Math.abs(h.d)).toBeLessThanOrEqual(S.width / 2 - CAR_HALF_WIDTH);
          for (const p of pickups) {
            const ds = loopDelta(h.s, p.s, t.length);
            if (ds > -40 && ds < 10) expect(Math.abs(p.d - h.d), `${def.id}${reversed ? ' rev' : ''} barrel at ${h.s.toFixed(0)}`).toBeGreaterThanOrEqual(3.2);
          }
        }
      }
    }
  });
});
