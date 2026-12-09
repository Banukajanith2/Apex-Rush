import { describe, expect, it } from 'vitest';
import { buildTrack } from './track/track.js';
import { itemClashes } from './track/items.js';
import { TRACKS } from './tracks/index.js';

describe('track items', () => {
  it('nothing placed on a track overlaps anything else, on any track, either way round', () => {
    for (const def of TRACKS) {
      for (const reversed of [false, true]) {
        for (const hazardDensity of [0, 0.5, 1]) {
          const t = buildTrack(def, { reversed, hazardDensity, seed: 11 });
          expect(itemClashes(t), `${def.id}${reversed ? ' reversed' : ''} hazards ${hazardDensity}`).toEqual([]);
        }
      }
    }
  });

  it('the audit catches a barrel inside a coin and a coin buried in a kicker ramp', () => {
    const t = buildTrack(TRACKS[0]!, { hazardDensity: 1, seed: 11 });
    const coin = t.coins.find((c) => c.y < 2)!;
    t.hazards.push({ s: coin.s, d: coin.d });
    expect(itemClashes(t).some((c) => c.includes('barrel') && c.includes('coin'))).toBe(true);
    const t2 = buildTrack(TRACKS[0]!, { hazardDensity: 0, seed: 11 });
    const kicker = t2.jumps.find((j) => j.d0 === undefined)!;
    t2.coins.push({ s: kicker.s - 2, d: 0, y: 0.9 });
    expect(itemClashes(t2).some((c) => c.includes('kicker') && c.includes('coin'))).toBe(true);
  });
});
