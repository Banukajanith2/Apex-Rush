import { describe, expect, it } from 'vitest';
import { maxUpgrades, stockUpgrades } from '@apex/shared';
import { SAVE_VERSION, defaultSave, migrate } from './saveStore';

describe('save migration', () => {
  it('a new save has a stock Rookie', () => {
    const s = defaultSave();
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.upgrades.rookie).toEqual(stockUpgrades());
  });

  it('cars owned before upgrades existed stay fully upgraded', () => {
    const s = migrate({ version: 1, coins: 10, ownedCars: ['rookie', 'apex'], selectedCar: 'apex' });
    expect(s.upgrades.rookie).toEqual(maxUpgrades('rookie'));
    expect(s.upgrades.apex).toEqual(maxUpgrades('apex'));
    expect(s.selectedCar).toBe('apex');
  });

  it('an owned car without upgrade data is stock; unknown cars are dropped', () => {
    const s = migrate({ ...defaultSave(), ownedCars: ['rookie', 'drifter', 'nope'], upgrades: {} } as unknown as Record<string, unknown>);
    expect(s.ownedCars).toEqual(['rookie', 'drifter']);
    expect(s.upgrades.drifter).toEqual(stockUpgrades());
  });
});
