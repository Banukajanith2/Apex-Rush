import { describe, expect, it } from 'vitest';
import { festive } from './season.js';

describe('season', () => {
  it('is festive in December only, by local date', () => {
    expect(festive(new Date(2026, 11, 1, 0, 0))).toBe(true);
    expect(festive(new Date(2026, 11, 31, 23, 59))).toBe(true);
    expect(festive(new Date(2026, 10, 30, 23, 59))).toBe(false);
    expect(festive(new Date(2027, 0, 1, 0, 0))).toBe(false);
    expect(festive(new Date(2027, 6, 15))).toBe(false);
  });

  it('can be forced either way for testing', () => {
    expect(festive(new Date(2027, 6, 15), 'christmas')).toBe(true);
    expect(festive(new Date(2026, 11, 24), 'winter')).toBe(false);
    expect(festive(new Date(2026, 11, 24), 'auto')).toBe(true);
  });
});
