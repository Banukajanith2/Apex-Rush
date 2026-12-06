import { addFeats, countStars, DEFAULT_TITLE, earnedTitles, levelOf, raceXp, type RaceFeats, type TitleCtx, type XpPart } from '@apex/shared';
import type { SaveData } from './saveStore';

/** What one race did to the profile (the results screen animates it). */
export interface XpGain {
  before: number;
  after: number;
  parts: XpPart[];
  total: number;
  /** Titles earned by this race (ids). */
  newTitles: string[];
}

export function titleCtx(s: SaveData): TitleCtx {
  return {
    career: s.profile.career,
    level: levelOf(s.profile.xp).level,
    stars: s.campaign.stars.reduce((a, m) => a + countStars(m), 0),
    mpWins: s.mp.stats.first,
  };
}

/** Pays a race's XP into the profile, adds it to the career and hands out titles it earned. */
export function awardRace(s: SaveData, f: RaceFeats): XpGain {
  const p = s.profile;
  const parts = raceXp(f);
  const total = parts.reduce((a, x) => a + x.xp, 0);
  const before = p.xp;
  p.xp += total;
  p.career = addFeats(p.career, f);
  const fresh = earnedTitles(titleCtx(s)).filter((id) => !p.seen.includes(id));
  p.seen.push(...fresh);
  // Still wearing the starter title: put the new one on (it can be changed on the profile screen).
  if (fresh.length && p.title === DEFAULT_TITLE) p.title = fresh[fresh.length - 1]!;
  return { before, after: p.xp, parts, total, newTitles: fresh };
}
