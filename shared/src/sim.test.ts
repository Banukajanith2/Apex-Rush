import { describe, expect, it } from 'vitest';
import { CarEvent, createCarState, placeCar, stepCar } from './car.js';
import { carStats } from './cars.js';
import { SIM_DT } from './constants.js';
import { createInput, decodeFrame, encodeFrame, quantizeInput } from './input.js';
import { LocalRaceSession, type RaceConfig } from './race.js';
import { BotDriver } from './bot.js';
import { GhostPlayer, GhostRecorder, fromBase64, ghostReplays, toBase64 } from './ghost.js';
import { RacerProgress, driveTick } from './progress.js';
import { buildTrack, createSample, sampleTrack } from './track/track.js';
import { NEON, SKYLINE, SUNSET } from './tracks/index.js';
import { LEVELS, levelRaceConfig } from './campaign.js';
import { payout } from './economy.js';

const sky = buildTrack(SKYLINE);

describe('car step', () => {
  it('accelerates toward top speed on throttle', () => {
    const c = createCarState();
    placeCar(c, 10, 0);
    const inp = createInput();
    inp.throttle = 1;
    const st = carStats('rookie');
    for (let i = 0; i < 60 * 8; i++) stepCar(c, inp, sky, st, SIM_DT);
    expect(c.v).toBeGreaterThan(st.topSpeed * 0.85);
    expect(c.v).toBeLessThanOrEqual(st.topSpeed + 0.01);
  });

  it('is pushed outward in bends unless the driver steers in', () => {
    const S = createSample();
    // Find a right bend.
    let bendS = 0;
    for (let s = 0; s < sky.length; s++) {
      sampleTrack(sky, s, S);
      if (S.curvR > 1 / 200) { bendS = s; break; }
    }
    const c = createCarState();
    placeCar(c, bendS, 0, 45);
    const inp = createInput();
    inp.throttle = 1;
    const st = carStats('rookie');
    for (let i = 0; i < 60; i++) stepCar(c, inp, sky, st, SIM_DT);
    expect(c.d).toBeLessThan(-0.5);
  });

  it('scrapes along the wall on a shallow hit', () => {
    const c = createCarState();
    placeCar(c, 20, 0, 40);
    c.yawOffset = 0.12;
    const inp = createInput();
    inp.throttle = 1;
    let wall = false;
    for (let i = 0; i < 120; i++) {
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
      if (c.events & CarEvent.WALL) wall = true;
    }
    expect(wall).toBe(true);
    expect(c.falling).toBe(false);
    expect(Math.abs(c.d)).toBeLessThan(9);
  });

  it('never goes over the barrier: a steep, fast hit crashes into it and loses most of the speed', () => {
    const c = createCarState();
    placeCar(c, 20, 0, 40);
    c.yawOffset = 0.6;
    const inp = createInput();
    inp.throttle = 1;
    let crash = false;
    let after = Infinity;
    for (let i = 0; i < 60; i++) {
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
      expect(c.falling).toBe(false);
      if (c.events & CarEvent.CRASH && !crash) { crash = true; after = c.v; }
    }
    expect(crash).toBe(true);
    expect(after).toBeLessThan(40 * 0.5);
  });

  it('flies off the track when airborne over the barrier top, hits the wall when lower', () => {
    const fly = (y: number) => {
      const c = createCarState();
      placeCar(c, 20, 0, 40);
      c.d = 5.5;
      c.yawOffset = 0.5;
      c.airborne = true;
      c.y = y;
      c.vy = 2;
      for (let i = 0; i < 40 && !c.falling && !(c.events & CarEvent.WALL); i++) stepCar(c, createInput(), sky, carStats('rookie'), SIM_DT);
      return c.falling;
    };
    expect(fly(2.2)).toBe(true);
    expect(fly(0.4)).toBe(false);
    // Leaving a side kicker beside the wall (higher than the barrier) and drifting out a little only brushes it:
    // the car stays on and lands on the road (user: it went off at the first touch).
    const brush = createCarState();
    placeCar(brush, 20, 0, 40);
    brush.d = 9 - 0.95;
    brush.yawOffset = 0.04;
    brush.airborne = true;
    brush.y = 1.8;
    brush.vy = 3;
    let crashed = false;
    let crashV = 0;
    for (let i = 0; i < 120; i++) {
      stepCar(brush, createInput(), sky, carStats('rookie'), SIM_DT);
      expect(brush.falling).toBe(false);
      if (brush.events & CarEvent.CRASH && !crashed) { crashed = true; crashV = brush.v; expect(Math.abs(brush.d)).toBeLessThanOrEqual(9 - 1.05 + 1e-6); }
    }
    expect(brush.airborne).toBe(false);
    // It came down with its side over the barrier: thrown back in as a crash, losing a lot of speed.
    expect(crashed).toBe(true);
    expect(crashV).toBeLessThan(40 * 0.6);
    // Mid-jump the barrier doesn't matter: a car out past it that comes back over the road before it is down to the
    // barrier's height lands on the road.
    const back = createCarState();
    placeCar(back, 20, 0, 40);
    back.d = 10.5;
    back.yawOffset = -0.3;
    back.airborne = true;
    back.y = 3;
    back.vy = 0;
    for (let i = 0; i < 120 && back.airborne; i++) {
      stepCar(back, createInput(), sky, carStats('rookie'), SIM_DT);
      expect(back.falling).toBe(false);
      expect(back.events & CarEvent.CRASH).toBe(0); // lands inside: no crash
    }
    expect(back.airborne).toBe(false);
    expect(Math.abs(back.d)).toBeLessThan(9);
    // Where there is no barrier (Sunset's open straight) even a low flying car goes off.
    const sunset = buildTrack(SUNSET);
    const c = createCarState();
    placeCar(c, 850, 4, 40);
    c.yawOffset = 0.4;
    c.airborne = true;
    c.y = 0.4;
    for (let i = 0; i < 40 && !c.falling; i++) stepCar(c, createInput(), sunset, carStats('rookie'), SIM_DT);
    expect(c.falling).toBe(true);
  });

  it('nearly stops on a square hit at full speed, keeps its speed on a glancing touch', () => {
    const hit = (yaw: number, v: number) => {
      const c = createCarState();
      placeCar(c, 20, 0, v);
      c.yawOffset = yaw;
      const inp = createInput();
      let before = c.v;
      for (let i = 0; i < 600 && !(c.events & CarEvent.WALL); i++) { before = c.v; stepCar(c, inp, sky, carStats('apex'), SIM_DT); }
      expect(c.events & CarEvent.WALL).toBeTruthy();
      return c.v / before;
    };
    expect(hit(1.3, 45)).toBeLessThan(0.06);
    expect(hit(0.08, 45)).toBeGreaterThan(0.85);
    // The same 30 deg hit costs a bigger share at full speed than at low speed.
    expect(hit(0.52, 45)).toBeLessThan(hit(0.52, 12) - 0.1);
  });

  it('keeps its heading with no input: no steering assist', () => {
    const S = createSample();
    let bendS = 0;
    for (let s = 0; s < sky.length; s++) {
      sampleTrack(sky, s, S);
      if (S.curvR > 1 / 200) { bendS = s; break; }
    }
    const c = createCarState();
    placeCar(c, bendS, 0, 30);
    const inp = createInput();
    inp.throttle = 1;
    let hit = false;
    for (let i = 0; i < 60 * 6 && !hit; i++) {
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
      if (c.events & (CarEvent.WALL | CarEvent.FELL)) hit = true;
    }
    expect(hit).toBe(true);
  });

  it('respawns where it fell, standing still', () => {
    // Rolling into a gap too slowly to clear it.
    const sun = buildTrack(SUNSET);
    const g = sun.gaps[0]!;
    const c = createCarState();
    placeCar(c, g.s0 - 3, 0, 6);
    const inp = createInput();
    const progress = new RacerProgress(sun);
    progress.init(c.s);
    let fellAt = -1;
    let respawned = false;
    for (let i = 0; i < 60 * 4 && !respawned; i++) {
      const res = driveTick(c, progress, inp, sun, carStats('rookie'), SIM_DT);
      if (c.falling && fellAt < 0) fellAt = c.fallS;
      if (res === 1) respawned = true;
    }
    expect(respawned).toBe(true);
    expect(Math.abs(c.s - fellAt)).toBeLessThan(150); // moved back before the gap's kicker run-up
    expect(c.d).toBeCloseTo(0, 1);
  });

  it('launches off a kicker and lands', () => {
    const j = sky.jumps.find((x) => x.d0 === undefined)!; // a full-width kicker
    const c = createCarState();
    placeCar(c, j.s - 60, 0, 45);
    const inp = createInput();
    inp.throttle = 1;
    let took = false, landed = false, maxY = 0;
    for (let i = 0; i < 60 * 4; i++) {
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
      if (c.events & CarEvent.TAKEOFF) took = true;
      if (c.events & (CarEvent.LAND_GOOD | CarEvent.LAND_BAD)) landed = true;
      maxY = Math.max(maxY, c.y);
    }
    expect(took).toBe(true);
    expect(landed).toBe(true);
    expect(maxY).toBeGreaterThan(j.height + 1);
  });

  it('gets round the loop even when too slow (auto-assist)', () => {
    const neon = buildTrack(NEON);
    const loop = neon.loops[0]!;
    const c = createCarState();
    placeCar(c, loop.s0 - 20, 0, 15);
    const inp = createInput();
    inp.throttle = 1;
    const progress = new RacerProgress(neon);
    progress.init(c.s);
    for (let i = 0; i < 60 * 6; i++) driveTick(c, progress, inp, neon, carStats('rookie'), SIM_DT);
    expect(progress.unwrapped - (loop.s0 - 20 - neon.length)).toBeGreaterThan(0);
    expect(c.falling).toBe(false);
    expect(c.s).toBeGreaterThan(loop.s1);
  });

  it('steers across the loop like any road: holds its lane hands-off, changes lane on input, never stalls', () => {
    const neon = buildTrack(NEON);
    const loop = neon.loops[0]!;
    const run = (steer: number, brake: boolean): { minD: number; maxD: number; minV: number; wentOver: boolean } => {
      const c = createCarState();
      placeCar(c, loop.s0 - 20, 0, 40);
      const inp = createInput();
      const r = { minD: 0, maxD: 0, minV: Infinity, wentOver: false };
      for (let i = 0; i < 60 * 8 && c.s < loop.s1; i++) {
        const inside = c.s > loop.s0 + 5;
        inp.steer = inside ? steer : 0;
        inp.throttle = brake ? 0 : 1;
        inp.brake = brake ? 1 : 0;
        stepCar(c, inp, neon, carStats('rookie'), SIM_DT);
        if (c.falling) r.wentOver = true;
        if (!inside) continue;
        r.minD = Math.min(r.minD, c.d);
        r.maxD = Math.max(r.maxD, c.d);
        r.minV = Math.min(r.minV, c.v);
      }
      return r;
    };
    const straight = run(0, false);
    expect(Math.max(-straight.minD, straight.maxD)).toBeLessThan(0.1);
    const right = run(1, false);
    expect(right.maxD).toBeGreaterThan(5);
    expect(right.wentOver).toBe(false);
    const left = run(-1, false);
    expect(left.minD).toBeLessThan(-5);
    const braking = run(0.3, true);
    expect(braking.minV).toBeGreaterThan(20);
    expect(braking.maxD).toBeGreaterThan(2);
  });

  it('falls into the gap when too slow and respawns at a checkpoint', () => {
    const sun = buildTrack(SUNSET);
    const g = sun.gaps[0]!;
    const c = createCarState();
    placeCar(c, g.s0 - 5, 0, 8);
    const inp = createInput();
    const progress = new RacerProgress(sun);
    progress.init(c.s);
    let fell = false;
    for (let i = 0; i < 60 * 3; i++) {
      inp.throttle = 1;
      driveTick(c, progress, inp, sun, carStats('rookie'), SIM_DT);
      if (c.falling) fell = true;
    }
    expect(fell).toBe(true);
    expect(c.falling).toBe(false);
  });

  it('drifting charges nitro', () => {
    const c = createCarState();
    placeCar(c, 10, 0, 40);
    const inp = createInput();
    inp.throttle = 1;
    inp.drift = true;
    inp.steer = 0.6;
    for (let i = 0; i < 60; i++) {
      c.yawOffset = 0; // stay on the road
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    }
    expect(c.nitro).toBe(0); // nothing during the drift
    inp.drift = false;
    stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    expect(c.nitro).toBeGreaterThan(8);
  });

  it('a drift holds its entry speed, picks up a little when held long, and pays out as nitro, not a turbo', () => {
    const c = createCarState();
    placeCar(c, 10, 0, 26);
    const inp = createInput();
    inp.throttle = 1;
    inp.drift = true;
    inp.steer = 0.6;
    stepCar(c, inp, sky, carStats('rookie'), SIM_DT); // the drift starts at the end of this tick
    expect(c.drifting).toBe(true);
    const v0 = c.v;
    for (let i = 0; i < 55; i++) {
      c.yawOffset = 0;
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
      expect(Math.abs(c.v - v0)).toBeLessThan(0.05);
    }
    // Held long, it slowly picks up a little.
    for (let i = 0; i < 120; i++) {
      c.yawOffset = 0;
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    }
    expect(c.drifting).toBe(true);
    expect(c.v).toBeGreaterThan(v0 + 0.3);
    // Nitro already in the bar can still be fired mid-drift; the drift itself adds none until it ends.
    c.nitro = 50;
    inp.nitro = true;
    stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    expect(c.nitroActive).toBe(true);
    expect(c.nitro).toBeLessThan(50);
    inp.nitro = false;
    stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    c.nitro = 0;
    expect(c.v).toBeLessThan(v0 + 4);
    const before = c.nitro;
    inp.drift = false;
    stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    expect(c.events & CarEvent.DRIFT_BOOST).toBeTruthy();
    expect(c.boostTime).toBe(0);
    expect(c.nitroActive).toBe(false);
    expect(c.nitro).toBeGreaterThan(before + 10);
  });
});

describe('input frames', () => {
  it('round-trips through the ghost encoding exactly', () => {
    const a = createInput();
    a.steer = -0.4321;
    a.throttle = 1;
    a.nitro = true;
    a.reset = true;
    quantizeInput(a);
    const buf = new Uint8Array(2);
    encodeFrame(a, buf, 0);
    const b = decodeFrame(buf, 0, createInput());
    expect(b).toEqual(a);
  });

  it('base64 round-trips', () => {
    for (let n = 0; n < 9; n++) {
      const bytes = new Uint8Array(n).map((_, i) => (i * 97 + 13) & 255);
      expect(Array.from(fromBase64(toBase64(bytes)))).toEqual(Array.from(bytes));
    }
  });
});

function quickConfig(trackId: string, laps: number, skill: number): RaceConfig {
  return {
    mode: 'quick',
    trackId,
    reversed: false,
    laps,
    timeOfDay: 'day',
    hazardDensity: 0.5,
    seed: 42,
    rubberBand: 0,
    coins: true,
    racers: [
      { id: 'a', name: 'A', carId: 'rookie', color: 1, kind: 'bot', skill },
      { id: 'b', name: 'B', carId: 'sprinter', color: 2, kind: 'bot', skill },
      { id: 'c', name: 'C', carId: 'phantom', color: 3, kind: 'bot', skill },
    ],
  };
}

describe('race session', () => {
  for (const trackId of ['skyline', 'neon', 'sunset']) {
    it(`bots finish a lap of ${trackId} in a sensible time`, () => {
      const s = new LocalRaceSession(quickConfig(trackId, 1, 0.7));
      let guard = 0;
      while (!s.over && guard++ < 60 * 200) s.tick(SIM_DT);
      expect(s.over).toBe(true);
      const st = s.standings();
      const finishers = st.filter((r) => !r.estimated);
      expect(finishers.length).toBeGreaterThanOrEqual(1);
      const t = st[0]!.finishTime;
      expect(t).toBeGreaterThan(55);
      expect(t).toBeLessThan(110);
      expect(st.map((r) => r.position)).toEqual([1, 2, 3]);
    });
  }

  it('emits countdown then go', () => {
    const s = new LocalRaceSession(quickConfig('skyline', 1, 0.5));
    const seen: string[] = [];
    for (let i = 0; i < 60 * 4; i++) {
      s.tick(SIM_DT);
      for (const e of s.drainEvents()) seen.push(e.type === 'countdown' ? `c${e.n}` : e.type);
    }
    expect(seen.slice(0, 4)).toEqual(['c3', 'c2', 'c1', 'go']);
  });

  it('is deterministic for a given seed', () => {
    const run = () => {
      const s = new LocalRaceSession(quickConfig('neon', 1, 0.6));
      for (let i = 0; i < 60 * 40; i++) s.tick(SIM_DT);
      return s.racers.map((r) => r.car.s.toFixed(6));
    };
    expect(run()).toEqual(run());
  });
});

describe('ghost', () => {
  it('replays a recorded lap through step to the same final state', () => {
    const cfg: RaceConfig = {
      ...quickConfig('skyline', 2, 0.5),
      mode: 'timetrial',
      coins: false,
      racers: [{ id: 'you', name: 'You', carId: 'drifter', color: 1, kind: 'human' }],
    };
    const s = new LocalRaceSession(cfg);
    const rec = new GhostRecorder();
    const inp = createInput();
    const driver = new BotDriver(0.6, 5);
    let lapEnd: { s: number; d: number; v: number } | null = null;
    let ghost = null;
    let t = 0;
    while (!s.over && t++ < 60 * 200) {
      // A bot drives the "human" car, plus a reset and some tricks.
      const r = s.racers[0]!;
      driver.update(r.car, s.track, r.stats, SIM_DT, inp);
      inp.trick = inp.trick || t % 50 === 0;
      inp.reset = t === 2500;
      s.setInput(0, inp);
      if (rec.recording) rec.push(r.input);
      s.tick(SIM_DT);
      for (const e of s.drainEvents()) {
        if (e.type === 'go') rec.begin(r.car, r.progress);
        if (e.type === 'lap' && !ghost) {
          ghost = rec.finish('skyline', 'drifter', 1, 42);
          lapEnd = { s: r.car.s, d: r.car.d, v: r.car.v };
        }
      }
    }
    expect(ghost).not.toBeNull();
    const player = new GhostPlayer(ghost!, s.track);
    while (!player.done) player.tick();
    expect(player.car.s).toBeCloseTo(lapEnd!.s, 9);
    expect(player.car.d).toBeCloseTo(lapEnd!.d, 9);
    expect(player.car.v).toBeCloseTo(lapEnd!.v, 9);
  });

  it('replays a flying lap that collected nitro bottles and fired nitro to the same end', () => {
    // A skilled bot collects bottles and fires nitro; the ghost must collect them too or it falls behind (it ended up
    // to 200 m off on Sunset before the replay shared the session's bottle pickups).
    const cfg: RaceConfig = {
      mode: 'timetrial', trackId: 'sunset', reversed: false, laps: 2, timeOfDay: 'day', hazardDensity: 0.3, seed: 7, rubberBand: 0, coins: false,
      racers: [{ id: 'you', name: 'You', carId: 'apex', color: 1, kind: 'human' }],
    };
    const s = new LocalRaceSession(cfg);
    const r = s.racers[0]!;
    const driver = new BotDriver(1, 5);
    const inp = createInput();
    const rec = new GhostRecorder();
    let lap2: ReturnType<GhostRecorder['finish']> = null;
    let end = { s: 0, d: 0, v: 0 };
    let t = 0;
    while (!s.over && t++ < 60 * 400) {
      driver.update(r.car, s.track, r.stats, SIM_DT, inp);
      s.setInput(0, inp);
      if (rec.recording && s.phase === 'racing' && !r.finished) rec.push(r.input);
      s.tick(SIM_DT);
      for (const e of s.drainEvents()) {
        if (e.type === 'go') rec.begin(r.car, r.progress);
        if (e.type === 'lap') rec.begin(r.car, r.progress);
        if (e.type === 'finish') {
          lap2 = rec.finish('sunset', 'apex', 1, 7);
          end = { s: r.car.s, d: r.car.d, v: r.car.v };
        }
      }
    }
    expect(lap2).not.toBeNull();
    const player = new GhostPlayer(lap2!, s.track);
    expect(player.standingStart).toBe(false);
    while (!player.done) player.tick();
    expect(player.car.s).toBeCloseTo(end.s, 6);
    expect(player.car.d).toBeCloseTo(end.d, 6);
    expect(player.car.v).toBeCloseTo(end.v, 6);
    // Still a full lap under today's physics; a lap whose inputs no longer drive it round is caught.
    expect(ghostReplays(lap2!, s.track)).toBe(true);
    const bytes = fromBase64(lap2!.frames);
    for (let i = 0; i < bytes.length; i += 2) bytes[i] = 0; // no throttle anywhere
    expect(ghostReplays({ ...lap2!, frames: toBase64(bytes) }, s.track)).toBe(false);
  });
});

describe('campaign and economy', () => {
  it('has 30 levels with a rival every 5th', () => {
    expect(LEVELS.length).toBe(30);
    for (const l of LEVELS) expect(!!l.rival).toBe(l.level % 5 === 0);
    expect(LEVELS[0]!.tutorial).toBe(true);
  });

  it('builds 3-car race configs', () => {
    for (const l of LEVELS) {
      const cfg = levelRaceConfig(l, { name: 'You', carId: 'rookie', color: 0xe8303a }, 1);
      expect(cfg.racers.length).toBe(3);
      expect(cfg.racers.filter((r) => r.kind === 'human').length).toBe(1);
    }
  });

  it('pays stars only once', () => {
    const o = { position: 1, coinsCollected: 80, coinsTotal: 100, tricksLanded: 1, beatRival: null };
    const first = payout(o, 0);
    expect(first.stars).toBe(65);
    expect(first.total).toBe(80 + 50 + 65);
    expect(payout(o, 7).stars).toBe(0);
  });
});

describe('slipstream and nitro for attacking', () => {
  // The player's car and a 'remote' car whose state the test writes, so the leader goes exactly where we want.
  // The player is held on the centre line (this tests the race rules, not steering).
  function duel(): { s: LocalRaceSession; me: LocalRaceSession['racers'][number]; other: LocalRaceSession['racers'][number] } {
    const s = new LocalRaceSession({
      mode: 'quick', trackId: 'skyline', reversed: false, laps: 3, timeOfDay: 'day', hazardDensity: 0, seed: 1, rubberBand: 0, coins: false,
      racers: [
        { id: 'me', name: 'Me', carId: 'rookie', color: 1, kind: 'human' },
        { id: 'other', name: 'Other', carId: 'rookie', color: 2, kind: 'remote' },
      ],
    });
    while (s.phase === 'countdown') s.tick(SIM_DT);
    return { s, me: s.racers[0]!, other: s.racers[1]! };
  }
  const throttle = createInput();
  throttle.throttle = 1;
  function drive(s: LocalRaceSession, me: LocalRaceSession['racers'][number], move: () => void, ticks: number): number {
    let flags = 0;
    for (let t = 0; t < ticks; t++) {
      me.car.d = 0;
      me.car.yawOffset = 0;
      move();
      s.setInput(0, throttle);
      s.tick(SIM_DT);
      flags |= me.car.events;
    }
    return flags;
  }

  it('a car in the slipstream goes faster than its top speed and gains nitro; off to the side it does not', () => {
    const top = carStats('rookie').topSpeed;
    for (const offset of [0, 2.4]) {
      const { s, me, other } = duel();
      me.car.v = top;
      me.car.nitro = 0;
      drive(s, me, () => {
        other.car.s = (me.car.s + 12) % s.track.length;
        other.car.d = offset;
        other.car.v = top;
      }, 180);
      if (offset === 0) {
        expect(me.car.draft).toBeGreaterThan(0.8);
        expect(me.car.v).toBeGreaterThan(top * 1.03);
        expect(me.car.nitro).toBeGreaterThan(6);
      } else {
        expect(me.car.draft).toBe(0);
        expect(me.car.v).toBeLessThanOrEqual(top + 0.01);
      }
    }
  });

  it('pulling out of the slipstream fires the slingshot', () => {
    const { s, me, other } = duel();
    me.car.v = 40;
    drive(s, me, () => {
      other.car.s = (me.car.s + 10) % s.track.length;
      other.car.d = 0;
      other.car.v = 40;
    }, 120);
    // We pull out of its wake gradually, the way a driver does (here the car ahead drifts a lane over in 0.6 s).
    let d = 0;
    const flags = drive(s, me, () => {
      other.car.s = (me.car.s + 10) % s.track.length;
      other.car.d = d = Math.min(3.5, d + 0.1);
    }, 40);
    expect(flags & CarEvent.SLINGSHOT).toBeTruthy();
    expect(me.car.slingshot).toBeGreaterThan(0);
    // Once: the fading draft does not fire it again.
    let fired = 0;
    for (let t = 0; t < 30; t++) {
      drive(s, me, () => { other.car.s = (me.car.s + 10) % s.track.length; other.car.d = 3.5; }, 1);
      if (me.car.events & CarEvent.SLINGSHOT) fired++;
    }
    expect(fired).toBe(0);
  });

  it('passing a car pays nitro once; swapping straight back does not pay again', () => {
    const { s, me, other } = duel();
    me.car.v = 40;
    me.car.nitro = 0;
    let gap = 15;
    const ahead = (): void => {
      other.car.s = (me.car.s + gap) % s.track.length;
      other.car.d = 3.5; // a lane over: an ordinary overtake
      other.car.v = 30;
    };
    const bonuses = (): string[] =>
      s.drainEvents().flatMap((e) => (e.type === 'nitroBonus' ? [`${e.kind}:${e.amount}`] : []));
    drive(s, me, () => { ahead(); gap -= 0.4; }, 60); // 15 m behind -> 9 m ahead
    expect(bonuses()).toEqual(['overtake:10']);
    expect(me.car.nitro).toBeGreaterThanOrEqual(10);
    // It gets back in front and we pass it again within PASS_COOLDOWN: no second bonus.
    gap = 6;
    drive(s, me, () => { ahead(); gap -= 0.4; }, 40);
    expect(bonuses()).toEqual([]);
  });

  it('a pass with the cars side by side and almost touching is a close pass', () => {
    const { s, me, other } = duel();
    me.car.v = 40;
    let gap = 8;
    drive(s, me, () => {
      other.car.s = (me.car.s + gap) % s.track.length;
      other.car.d = 2.6; // sides 0.5 m apart
      other.car.v = 30;
      gap -= 0.4;
    }, 40);
    expect(s.drainEvents().filter((e) => e.type === 'nitroBonus').map((e) => (e.type === 'nitroBonus' ? e.kind : ''))).toEqual(['closePass']);
  });
});
