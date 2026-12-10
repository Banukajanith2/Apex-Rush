import { SEASON_OVERRIDES, type RaceConfig, type SeasonOverride } from '@apex/shared';

/**
 * Christmas decorations: the race's own choice (Quick Race / Time Trial option, the multiplayer host's setting;
 * user, 2026-12-10, instead of the December rule). The F3 "Season" override (or `?season=winter|christmas`) forces
 * them off or on for testing. Not saved: a reload goes back to the URL or 'auto'.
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
export function decorationsOn(config: RaceConfig): boolean {
  return override === 'auto' ? config.decorations ?? true : override === 'christmas';
}
