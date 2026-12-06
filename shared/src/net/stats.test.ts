import { describe, expect, it } from 'vitest';
import { EMPTY_STATS, applyOutcome, cleanStats, countsForStats, humansIn, lossesOf, nextTier, outcomeOf, tierOf, winRate, type MpOutcome, type MpStats } from './stats.js';

function run(outcomes: MpOutcome[], from: MpStats = EMPTY_STATS): MpStats {
  return outcomes.reduce(applyOutcome, from);
}

describe('multiplayer stats', () => {
  it('counts places: a win is +1, 2nd keeps the points, 3rd or leaving is -1', () => {
    const s = run([1, 1, 2, 1, 3, 0]);
    expect(s).toEqual({ races: 6, first: 3, second: 1, third: 1, points: 1, streak: 0, best: 2 });
    expect(lossesOf(s)).toBe(3);
    expect(winRate(s)).toBe(0.5);
  });

  it('tracks the current and best win streak', () => {
    expect(run([1, 1, 1])).toMatchObject({ streak: 3, best: 3 });
    expect(run([1, 1, 1, 2, 1])).toMatchObject({ streak: 1, best: 3 });
    expect(run([1, 1, 1, 2, 1, 1, 1, 1])).toMatchObject({ streak: 4, best: 4 });
  });

  it('never goes below zero points', () => {
    expect(run([2, 3, 0, 2]).points).toBe(0);
    expect(run([2, 2, 1]).points).toBe(1);
    expect(run([1, 2, 2, 2]).points).toBe(1);
    expect(run([1, 3, 3]).points).toBe(0);
  });

  it('maps points to tiers at 10 / 20 / 50 / 100', () => {
    expect(tierOf(0).id).toBe('bronze');
    expect(tierOf(9).id).toBe('bronze');
    expect(tierOf(10).id).toBe('silver');
    expect(tierOf(19).id).toBe('silver');
    expect(tierOf(20).id).toBe('gold');
    expect(tierOf(50).id).toBe('platinum');
    expect(tierOf(99).id).toBe('platinum');
    expect(tierOf(100).id).toBe('apex');
    expect(tierOf(250).id).toBe('apex');
    expect(nextTier(7)).toEqual({ tier: expect.objectContaining({ id: 'silver' }), need: 3 });
    expect(nextTier(100)).toBeNull();
  });

  it('drops a tier on a loss at the boundary', () => {
    const silver = run(new Array<MpOutcome>(10).fill(1));
    expect(tierOf(silver.points).id).toBe('silver');
    expect(tierOf(applyOutcome(silver, 2).points).id).toBe('silver');
    expect(tierOf(applyOutcome(silver, 3).points).id).toBe('bronze');
  });

  it('needs two humans and maps positions', () => {
    const racers = [{ kind: 'human' }, { kind: 'remote', netBot: true }, { kind: 'remote' }, { kind: 'bot', netBot: true }] as never;
    expect(humansIn({ racers })).toBe(2);
    expect(countsForStats(1)).toBe(false);
    expect(countsForStats(2)).toBe(true);
    expect(outcomeOf(1)).toBe(1);
    expect(outcomeOf(3)).toBe(3);
    expect(outcomeOf(4)).toBe(0);
  });

  it('rejects malformed records from the network', () => {
    const ok = { races: 3, first: 2, second: 1, third: 0, points: 1, streak: 0, best: 2 };
    expect(cleanStats(ok)).toEqual(ok);
    expect(cleanStats({ ...ok, streak: 3, best: 3 })).toBeNull();
    expect(cleanStats({ ...ok, points: undefined })).toBeNull();
    expect(cleanStats(null)).toBeNull();
    expect(cleanStats({ races: 1, first: 2, second: 0, third: 0, points: 0 })).toBeNull();
    expect(cleanStats({ races: 5, first: 2, second: 0, third: 0, points: 3 })).toBeNull();
    expect(cleanStats({ races: 1.5, first: 0, second: 0, third: 0, points: 0 })).toBeNull();
    expect(cleanStats({ races: '1', first: 0, second: 0, third: 0, points: 0 })).toBeNull();
  });
});
