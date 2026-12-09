import { describe, expect, it } from 'vitest';
import { TrackBuilder, runLayout } from './builder.js';
import { buildTrack, createSample, sampleTrack, surfaceHeight, TrackFlag, type TrackDef } from './track.js';
import { TRACKS } from '../tracks/index.js';
import { loopDelta } from '../math.js';

const square: TrackDef = {
  id: 'test-square',
  name: 'Test',
  theme: 'skyline',
  defaultTime: 'day',
  layout: (b: TrackBuilder) => {
    b.straight(100);
    b.flex();
    b.curve(90, 60);
    b.flex();
    b.straight(100);
    b.curve(90, 60);
    b.straight(200);
    b.curve(90, 60);
    b.straight(160);
    b.curve(90, 60);
    b.straight(60);
  },
};

describe('builder', () => {
  it('closes a circuit with solved flex straights', () => {
    const b = runLayout(square.layout);
    expect(b.points.length).toBeGreaterThan(50);
    const first = b.points[0]!;
    const last = b.points[b.points.length - 1]!;
    expect(Math.hypot(last.x - first.x, last.z - first.z)).toBeLessThan(6);
  });

  it('rejects layouts that do not turn 360 degrees', () => {
    expect(() => runLayout((b) => { b.straight(10); b.flex(); b.curve(90, 50); b.flex(); })).toThrow(/360/);
  });
});

describe('frame sampling', () => {
  const t = buildTrack(square);
  const S = createSample();

  it('produces orthonormal frames', () => {
    for (let s = 0; s < t.length; s += 7.3) {
      sampleTrack(t, s, S);
      const tu = S.tx * S.ux + S.ty * S.uy + S.tz * S.uz;
      const tr = S.tx * S.rx + S.ty * S.ry + S.tz * S.rz;
      const ur = S.ux * S.rx + S.uy * S.ry + S.uz * S.rz;
      expect(Math.abs(tu)).toBeLessThan(0.02);
      expect(Math.abs(tr)).toBeLessThan(0.02);
      expect(Math.abs(ur)).toBeLessThan(0.02);
      expect(Math.hypot(S.tx, S.ty, S.tz)).toBeCloseTo(1, 5);
    }
  });

  it('interpolates positions continuously and wraps', () => {
    sampleTrack(t, 0, S);
    const x0 = S.px, z0 = S.pz;
    sampleTrack(t, t.length, S);
    expect(S.px).toBeCloseTo(x0, 3);
    expect(S.pz).toBeCloseTo(z0, 3);
    sampleTrack(t, 10.25, S);
    const a = { x: S.px, z: S.pz };
    sampleTrack(t, 10.5, S);
    expect(Math.hypot(S.px - a.x, S.pz - a.z)).toBeCloseTo(0.25, 1);
  });

  it('has positive curvature in right bends matching 1/radius', () => {
    // The first curve starts after straight(100) + flex.
    let maxK = 0;
    for (let s = 0; s < t.length; s += 1) {
      sampleTrack(t, s, S);
      maxK = Math.max(maxK, S.curvR);
    }
    expect(maxK).toBeGreaterThan(0.8 / 60);
    expect(maxK).toBeLessThan(1.25 / 60);
  });

  it('flips curvature sign when reversed', () => {
    const r = buildTrack(square, { reversed: true });
    let minK = 0;
    for (let s = 0; s < r.length; s += 1) {
      sampleTrack(r, s, S);
      minK = Math.min(minK, S.curvR);
    }
    expect(minK).toBeLessThan(-0.8 / 60);
  });
});

describe('shipped tracks', () => {
  for (const def of TRACKS) {
    for (const reversed of [false, true]) {
      describe(`${def.id}${reversed ? ' reversed' : ''}`, () => {
        const t = buildTrack(def, { reversed, hazardDensity: 1, seed: 3 });
        const S = createSample();

        it('lap length suits 80-100 s', () => {
          expect(t.length).toBeGreaterThan(3000);
          expect(t.length).toBeLessThan(4500);
        });

        it('never flips the up vector, even through loops and barrel rolls', () => {
          let pux = 0, puy = 1, puz = 0;
          for (let s = 0; s < t.length; s += 0.5) {
            sampleTrack(t, s, S);
            const dot = S.ux * pux + S.uy * puy + S.uz * puz;
            expect(dot).toBeGreaterThan(0.95);
            pux = S.ux; puy = S.uy; puz = S.uz;
            if (!(S.flags & (TrackFlag.LOOP | TrackFlag.ROLL))) expect(S.uy).toBeGreaterThan(0.7);
          }
        });

        it('starts on a level straight long enough for the grid', () => {
          for (let s = -40; s <= 20; s += 2) {
            sampleTrack(t, s, S);
            expect(Math.abs(S.curvR)).toBeLessThan(0.002);
            expect(S.uy).toBeGreaterThan(0.99);
          }
        });

        it('does not intersect itself', () => {
          const step = 4;
          const pts: [number, number, number][] = [];
          for (let s = 0; s < t.length; s += step) {
            sampleTrack(t, s, S);
            pts.push([S.px, S.py, S.pz]);
          }
          let minD = Infinity;
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const along = Math.min(j - i, pts.length - (j - i)) * step;
              if (along < 120) continue;
              const [ax, ay, az] = pts[i]!;
              const [bx, by, bz] = pts[j]!;
              const dy = Math.abs(ay - by);
              const dh = Math.hypot(ax - bx, az - bz);
              if (dy < 9) minD = Math.min(minD, dh);
            }
          }
          expect(minD).toBeGreaterThan(19);
        });

        it('has checkpoints in order and ramps with a lip', () => {
          expect(t.checkpoints.length).toBe(7);
          for (let i = 1; i < t.checkpoints.length; i++) expect(t.checkpoints[i]!).toBeGreaterThan(t.checkpoints[i - 1]!);
          for (const j of t.jumps) {
            const d = j.d0 === undefined ? 0 : (j.d0 + j.d1!) / 2; // side kickers rise only under their span
            expect(surfaceHeight(t, j.s - 0.5, d)).toBeGreaterThan(j.height * 0.9);
            expect(surfaceHeight(t, j.s + 0.5, d)).toBe(0);
          }
        });
      });
    }
  }
});

describe('street tracks', () => {
  for (const def of TRACKS.filter((t) => t.solidWalls)) {
    it(`${def.id} is mostly bends, has its tunnel with a chicane inside, and kerbs that can't be cleared`, () => {
      for (const reversed of [false, true]) {
        const t = buildTrack(def, { reversed, hazardDensity: 1, seed: 3 });
        const S = createSample();
        let bends = 0;
        for (let s = 0; s < t.length; s += 4) {
          sampleTrack(t, s, S);
          if (Math.abs(S.curvR) > 0.002) bends += 4;
        }
        expect(bends / t.length).toBeGreaterThan(0.6);
        expect(t.tunnels.length).toBe(1);
        const tn = t.tunnels[0]!;
        expect(t.roadblocks.some((r) => loopDelta(tn.s0, r.s, t.length) > 0 && loopDelta(r.s, tn.s1, t.length) > 0)).toBe(true);
        expect(t.solidWalls).toBe(true);
      }
    });
  }
});
