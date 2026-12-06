import { describe, expect, it } from 'vitest';
import { SHOP_VINYLS, VINYLS, cleanVinyl, rankSkinOpen, vinylFinish, vinylRank, vinylsFor } from './vinyls.js';

const idx = (id: string): number => VINYLS.findIndex((v) => v.id === id);

describe('vinyls', () => {
  it('rank skins only exist on the high-end cars', () => {
    expect(vinylsFor('rookie').some((i) => vinylRank(i))).toBe(false);
    expect(vinylsFor('sprinter').some((i) => vinylRank(i))).toBe(false);
    expect(vinylsFor('apex')).toContain(idx('predator'));
    expect(vinylsFor('phantom')).not.toContain(idx('predator'));
    expect(vinylsFor('bruiser')).toContain(idx('gilded'));
  });

  it('rank skins follow the current points, both up and down', () => {
    const plat = idx('platinum');
    expect(rankSkinOpen(plat, 'apex', 49)).toBe(false);
    expect(rankSkinOpen(plat, 'apex', 50)).toBe(true);
    expect(rankSkinOpen(plat, 'apex', 120)).toBe(true);
    expect(rankSkinOpen(plat, 'rookie', 120)).toBe(false);
    expect(rankSkinOpen(idx('predator'), 'apex', 99)).toBe(false);
  });

  it('shop list excludes the factory livery and rank skins; rank skins have a fixed finish', () => {
    expect(SHOP_VINYLS).not.toContain(0);
    expect(SHOP_VINYLS.every((i) => !vinylRank(i) && VINYLS[i]!.price > 0)).toBe(true);
    expect(vinylFinish(idx('gilded'))).not.toBeNull();
    expect(vinylFinish(idx('stripes'))).toBeNull();
    expect(cleanVinyl(999)).toBe(0);
  });
});
