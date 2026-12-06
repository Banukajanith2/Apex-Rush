import { describe, expect, it } from 'vitest';
import { CARS, PART_KEYS, PART_LEVELS, STAT_KEYS, carStats, cleanUpgrades, maxUpgrades, stockUpgrades, totalUpgradeCost, upgradeCost, upgradeStars, upgradedRating, upgradesAt } from './cars.js';

describe('car upgrades (garage parts)', () => {
  it('the ratings in CARS are the fully upgraded car; stock is lower (Rookie speed 3 of 5)', () => {
    expect(upgradedRating('rookie', stockUpgrades()).speed).toBe(3);
    expect(upgradedRating('rookie', maxUpgrades('rookie')).speed).toBe(5);
    for (const c of CARS) {
      const max = upgradedRating(c.id, maxUpgrades(c.id));
      for (const k of STAT_KEYS) expect(max[k]).toBeCloseTo(c.rating[k], 9);
      for (const k of STAT_KEYS) expect(upgradedRating(c.id, stockUpgrades())[k]).toBeGreaterThan(0);
    }
  });

  it('each part star raises the stats it feeds and nothing else', () => {
    const u = stockUpgrades();
    u.engine = 2;
    const r = upgradedRating('apex', u);
    const s = upgradedRating('apex', stockUpgrades());
    expect(r.speed).toBeGreaterThan(s.speed);
    expect(r.accel).toBeGreaterThan(s.accel);
    expect(r.handling).toBe(s.handling);
    expect(r.nitro).toBe(s.nitro);
  });

  it('no upgrades given means fully upgraded (multiplayer, old ghosts)', () => {
    expect(carStats('apex')).toEqual(carStats('apex', false, maxUpgrades('apex')));
    expect(carStats('apex', false, stockUpgrades()).topSpeed).toBeLessThan(carStats('apex').topSpeed);
  });

  it('balanced cars ignore upgrades', () => {
    expect(carStats('rookie', true, stockUpgrades())).toEqual(carStats('rookie', true));
  });

  it('stars cost more each level and more on dearer cars; the bill stays near the old per-stat total', () => {
    expect(upgradeCost('rookie', 'engine', 1)).toBeGreaterThan(upgradeCost('rookie', 'engine', 0));
    expect(upgradeCost('apex', 'engine', 0)).toBeGreaterThan(upgradeCost('rookie', 'engine', 0));
    expect(totalUpgradeCost('rookie')).toBeGreaterThan(900);
    expect(totalUpgradeCost('rookie')).toBeLessThan(1100);
    expect(totalUpgradeCost('apex')).toBeGreaterThan(7000);
    expect(totalUpgradeCost('apex')).toBeLessThan(8200);
  });

  it('cleans untrusted levels into range', () => {
    expect(cleanUpgrades('rookie', { engine: 99, turbo: -3, brakes: 'x', tyres: 1.7 })).toEqual({ ...stockUpgrades(), engine: PART_LEVELS, tyres: 1 });
    expect(cleanUpgrades('rookie', null)).toEqual(stockUpgrades());
  });

  it('turns records from before parts (levels per stat) into parts at the same progress', () => {
    expect(cleanUpgrades('rookie', { speed: 2, accel: 2, handling: 2, nitro: 2 })).toEqual(maxUpgrades('rookie'));
    expect(cleanUpgrades('rookie', { speed: 0, accel: 0, handling: 0, nitro: 0 })).toEqual(stockUpgrades());
    const half = cleanUpgrades('rookie', { speed: 1, accel: 1, handling: 1, nitro: 1 });
    for (const p of PART_KEYS) expect(half[p]).toBeGreaterThanOrEqual(2);
    expect(upgradedRating('rookie', half).speed).toBeCloseTo(4, 0);
  });

  it('bots get a share of the stars, spread over every part', () => {
    expect(upgradesAt('apex', 0)).toEqual(stockUpgrades());
    expect(upgradesAt('apex', 1)).toEqual(maxUpgrades('apex'));
    const h = upgradesAt('apex', 0.5);
    expect(upgradeStars(h)).toBe(Math.round(PART_KEYS.length * PART_LEVELS * 0.5));
    for (const p of PART_KEYS) expect(Math.abs(h[p] - PART_LEVELS / 2)).toBeLessThanOrEqual(0.5);
  });
});
