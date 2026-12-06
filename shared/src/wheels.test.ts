import { describe, expect, it } from 'vitest';
import { cleanWheels, factoryWheels, isFactoryWheels, RIM_STYLES, SMOKE_COLORS } from './wheels';

describe('wheels', () => {
  it('keeps valid options and resets anything else to factory', () => {
    expect(cleanWheels({ rim: 3, rimColor: 2, caliper: 1, smoke: 4 })).toEqual({ rim: 3, rimColor: 2, caliper: 1, smoke: 4 });
    expect(cleanWheels({ rim: RIM_STYLES.length, rimColor: -1, caliper: 1.5, smoke: '2' })).toEqual(factoryWheels());
    expect(cleanWheels({ smoke: SMOKE_COLORS.length - 1 }).smoke).toBe(SMOKE_COLORS.length - 1);
  });

  it('treats missing or junk data as factory wheels', () => {
    for (const raw of [undefined, null, 7, 'x', []]) expect(isFactoryWheels(cleanWheels(raw))).toBe(true);
    expect(isFactoryWheels(cleanWheels({ caliper: 2 }))).toBe(false);
  });
});
