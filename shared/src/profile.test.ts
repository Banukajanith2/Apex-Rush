import { describe, expect, it } from 'vitest';
import { addFeats, cleanProfile, earnedTitles, EMPTY_CAREER, levelOf, MAX_LEVEL, raceXp, xpToNext, type RaceFeats } from './profile.js';

const feats = (o: Partial<RaceFeats> = {}): RaceFeats => ({
  mode: 'quick', position: 1, laps: 2, driftTime: 10, drifts: 4, overtakes: 3, closePasses: 1, tricks: 1, slingshots: 2, nitroTime: 8, coins: 20, rivalBeaten: null, personalBest: false, ...o,
});

describe('profile', () => {
  it('levels follow the XP curve and stop at the cap', () => {
    expect(levelOf(0)).toEqual({ level: 1, into: 0, need: 200 });
    expect(levelOf(199).level).toBe(1);
    expect(levelOf(200)).toEqual({ level: 2, into: 0, need: xpToNext(2) });
    expect(levelOf(1e9)).toEqual({ level: MAX_LEVEL, into: 0, need: 0 });
  });

  it('a race pays for finishing, placing and what was done on the way', () => {
    const parts = raceXp(feats({ rivalBeaten: 'VEX' }));
    const total = parts.reduce((a, p) => a + p.xp, 0);
    expect(parts.map((p) => p.label)).toContain('VEX defeated');
    expect(total).toBeGreaterThan(400);
    expect(raceXp(feats({ position: 0, driftTime: 0, drifts: 0, overtakes: 0, closePasses: 0, tricks: 0, slingshots: 0, coins: 0 }))).toEqual([]);
  });

  it('career adds up and earns titles', () => {
    let c = { ...EMPTY_CAREER, rivals: [] as string[] };
    for (let i = 0; i < 14; i++) c = addFeats(c, feats({ rivalBeaten: i < 3 ? ['VEX', 'MARROW', 'KANE'][i]! : 'VEX' }));
    expect(c.races).toBe(14);
    expect(c.wins).toBe(14);
    expect(c.driftTime).toBe(140);
    expect(c.rivals).toEqual(['VEX', 'MARROW', 'KANE']);
    const got = earnedTitles({ career: c, level: 5, stars: 0, mpWins: 0 });
    expect(got).toContain('street-rookie');
    expect(got).toContain('sideways');
    expect(got).toContain('rival-slayer');
    expect(got).not.toContain('drift-king');
  });

  it('cleans stored profiles', () => {
    expect(cleanProfile(null)).toBeNull();
    const p = cleanProfile({ xp: -5, title: 'nope', career: { wins: 'x', drifts: 3, rivals: ['VEX', 2] }, seen: ['sideways', 'bogus'] })!;
    expect(p.xp).toBe(0);
    expect(p.title).toBe('street-rookie');
    expect(p.career.wins).toBe(0);
    expect(p.career.drifts).toBe(3);
    expect(p.career.rivals).toEqual(['VEX']);
    expect(p.seen).toEqual(['sideways']);
    expect(p.avatar).toBe(0);
    expect(cleanProfile({ avatar: 3 })!.avatar).toBe(3);
    expect(cleanProfile({ avatar: 5 })!.avatar).toBe(5);
    expect(cleanProfile({ avatar: 9 })!.avatar).toBe(0);
    expect(cleanProfile({ avatar: 1.5 })!.avatar).toBe(0);
  });
});
