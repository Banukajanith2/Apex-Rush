import { describe, expect, it } from 'vitest';
import { CarEvent, createCarState, placeCar, stepCar } from './car.js';
import { carStats } from './cars.js';
import { SIM_DT } from './constants.js';
import { createInput, decodeFrame, encodeFrame, quantizeInput } from './input.js';
import { LocalRaceSession, type RaceConfig } from './race.js';
import { BotDriver } from './bot.js';
import { GhostPlayer, GhostRecorder, fromBase64, toBase64 } from './ghost.js';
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

  it('goes over the rail on a steep, fast hit', () => {
    const c = createCarState();
    placeCar(c, 20, 0, 40);
    c.yawOffset = 0.6;
    const inp = createInput();
    inp.throttle = 1;
    let fell = false;
    for (let i = 0; i < 60; i++) {
      stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
      if (c.events & CarEvent.FELL) fell = true;
    }
    expect(fell).toBe(true);
    expect(c.falling).toBe(true);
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
    const c = createCarState();
    placeCar(c, 600, 0, 40);
    c.yawOffset = 0.7;
    const inp = createInput();
    inp.throttle = 1;
    const progress = new RacerProgress(sky);
    progress.init(c.s);
    let fellAt = -1;
    let respawned = false;
    for (let i = 0; i < 60 * 4 && !respawned; i++) {
      const res = driveTick(c, progress, inp, sky, carStats('rookie'), SIM_DT);
      if (c.falling && fellAt < 0) fellAt = c.fallS;
      if (res === 1) respawned = true;
    }
    expect(respawned).toBe(true);
    expect(Math.abs(c.s - fellAt)).toBeLessThan(60);
    expect(c.d).toBeCloseTo(0, 1);
  });

  it('launches off a kicker and lands', () => {
    const j = sky.jumps[0]!;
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
    for (let i = 0; i < 60; i++) stepCar(c, inp, sky, carStats('rookie'), SIM_DT);
    expect(c.nitro).toBeGreaterThan(8);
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
