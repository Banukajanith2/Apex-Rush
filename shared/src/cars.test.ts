import { describe, expect, it } from 'vitest';
import { CARS, STAT_KEYS, carStats, cleanUpgrades, maxUpgrades, stockUpgrades, upgradeCost, upgradeSteps, upgradedRating, upgradesAt } from './cars.js';

describe('car upgrades', () => {
  it('the ratings in CARS are the fully upgraded car; stock is lower (Rookie speed 3 of 5)', () => {
    expect(upgradedRating('rookie', stockUpgrades()).speed).toBe(3);
    expect(upgradedRating('rookie', maxUpgrades('rookie')).speed).toBe(5);
    for (const c of CARS) {
      expect(upgradedRating(c.id, maxUpgrades(c.id))).toEqual(c.rating);
      for (const k of STAT_KEYS) expect(upgradedRating(c.id, stockUpgrades())[k]).toBeGreaterThan(0);
    }
  });

  it('no upgrades given means fully upgraded (multiplayer, old ghosts)', () => {
    expect(carStats('apex')).toEqual(carStats('apex', false, maxUpgrades('apex')));
    expect(carStats('apex', false, stockUpgrades()).topSpeed).toBeLessThan(carStats('apex').topSpeed);
  });

  it('balanced cars ignore upgrades', () => {
    expect(carStats('rookie', true, stockUpgrades())).toEqual(carStats('rookie', true));
  });

  it('steps cost more each level and more on dearer cars', () => {
    expect(upgradeCost('rookie', 1)).toBeGreaterThan(upgradeCost('rookie', 0));
    expect(upgradeCost('apex', 0)).toBeGreaterThan(upgradeCost('rookie', 0));
  });

  it('cleans untrusted levels into range', () => {
    expect(cleanUpgrades('rookie', { speed: 99, accel: -3, handling: 'x', nitro: 1.7 })).toEqual({ speed: upgradeSteps('rookie', 'speed'), accel: 0, handling: 0, nitro: 1 });
    expect(cleanUpgrades('rookie', null)).toEqual(stockUpgrades());
  });

  it('bots get a share of the steps', () => {
    expect(upgradesAt('apex', 0)).toEqual(stockUpgrades());
    expect(upgradesAt('apex', 1)).toEqual(maxUpgrades('apex'));
  });
});
