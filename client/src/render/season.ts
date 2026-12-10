import { festive, SEASON_OVERRIDES, type SeasonOverride } from '@apex/shared';

/**
 * Season override for testing (F3 panel "Season", or `?season=winter|christmas` in the URL). Not saved: a reload
 * goes back to the URL or 'auto' (December = Christmas).
 */
const fromUrl = new URLSearchParams(location.search).get('season') as SeasonOverride | null;
let override: SeasonOverride = fromUrl && SEASON_OVERRIDES.includes(fromUrl) ? fromUrl : 'auto';

export function seasonOverride(): SeasonOverride {
  return override;
}

export function setSeasonOverride(v: SeasonOverride): void {
  override = v;
}

/** Read once per race build (RaceController), so a race never switches look half way. */
export function isFestive(): boolean {
  return festive(new Date(), override);
}
