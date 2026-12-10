/**
 * The Christmas look (decorations, Santa hats, bulb strings) shows only in December, by the player's local date.
 * Cosmetic only: nothing in the simulation reads it, so online players on either side of midnight on 30 Nov / 1 Jan
 * may see different decorations and still race the same race.
 */
export type SeasonOverride = 'auto' | 'winter' | 'christmas';

export const SEASON_OVERRIDES: readonly SeasonOverride[] = ['auto', 'winter', 'christmas'];

/** True when the Christmas decorations should show: December (local time), unless overridden for testing. */
export function festive(date: Date, override: SeasonOverride = 'auto'): boolean {
  if (override === 'christmas') return true;
  if (override === 'winter') return false;
  return date.getMonth() === 11;
}
