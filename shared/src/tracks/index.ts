import type { TrackDef } from '../track/track.js';
import type { TrackBuilder } from '../track/builder.js';

/** Skyline Run: daytime, gentle bends, two jumps. */
export const SKYLINE: TrackDef = {
  id: 'skyline',
  name: 'Skyline Run',
  theme: 'skyline',
  defaultTime: 'day',
  layout: (b: TrackBuilder) => {
    b.tutorial('throttle', 5);
    b.coins(60, 90, 0);
    b.straight(150);
    b.flex();
    b.tutorial('steer', -10);
    b.coins(20, 110, 4);
    b.curve(55, 170, { bank: 6 });
    b.hazard(40, -4).hazard(80, 4);
    b.coins(30, 80, -5, 5, 15);
    b.straight(140);
    b.curve(-35, 150, { bank: 4 });
    b.tutorial('jump', 5);
    b.straight(40);
    b.ramp(50, 3.2);
    b.tutorial('trick', 0);
    b.straight(120);
    b.tutorial('drift', 0);
    b.coins(30, 90, 5);
    b.curve(85, 120, { bank: 8 });
    b.tutorial('nitro', 10);
    b.coins(40, 70, -3);
    b.climb(200, 24);
    b.curve(75, 180, { bank: 6 });
    b.hazard(30, 0).hazard(70, -5).hazard(110, 5);
    b.coins(20, 120, -6, 6, 15);
    b.straight(140);
    b.curve(-45, 130, { bank: 6 });
    b.straight(80);
    b.coins(10, 100, 3);
    b.curve(70, 150, { bank: 8 });
    b.straight(60);
    b.ramp(60, 3.8);
    b.straight(140);
    b.climb(180, -24);
    b.hazard(40, 4).hazard(90, -3);
    b.coins(20, 140, 0);
    b.curve(60, 210, { bank: 5 });
    b.flex();
    b.coins(20, 120, -4, 4, 15);
    b.curve(95, 170, { bank: 7 });
    b.straight(110);
  },
};

/** Neon Circuit: synthwave night, a loop, banked bends, boost pads. */
export const NEON: TrackDef = {
  id: 'neon',
  name: 'Neon Circuit',
  theme: 'neon',
  defaultTime: 'night',
  layout: (b: TrackBuilder) => {
    b.boost(-5, 6, 90);
    b.coins(40, 120, 5);
    b.straight(170);
    b.curve(120, 105, { bank: 20 });
    b.hazard(30, 4).hazard(60, -4);
    b.coins(20, 100, -5, 5, 15);
    b.straight(130);
    b.curve(-40, 140, { bank: 10 });
    b.straight(210);
    b.loop(24, 1);
    b.coins(10, 100, 0);
    b.straight(140);
    b.curve(-80, 115, { bank: 20 });
    b.boost(5, 6, 40);
    b.straight(60);
    b.flex();
    b.curve(180, 100, { bank: 22 });
    b.hazard(40, 5).hazard(80, -5).hazard(120, 0);
    b.coins(30, 150, -5, 5, 15);
    b.straight(150);
    b.ramp(50, 3.4);
    b.straight(130);
    b.curve(30, 140, { bank: 8 });
    b.curve(-30, 140, { bank: 8 });
    b.boost(0, 8, 60);
    b.coins(20, 140, -4);
    b.straight(160);
    b.curve(90, 120, { bank: 18 });
    b.flex();
    b.hazard(30, -5).hazard(70, 5);
    b.coins(20, 100, 4, -4, 15);
    b.curve(90, 130, { bank: 18 });
    b.straight(120);
  },
};

/** Sunset Canyon: a desert canyon; steep climbs, a gap jump, hazard barrels, one open-edge section. */
export const SUNSET: TrackDef = {
  id: 'sunset',
  name: 'Sunset Canyon',
  theme: 'sunset',
  defaultTime: 'dusk',
  layout: (b: TrackBuilder) => {
    b.coins(50, 90, 0);
    b.straight(140);
    b.hazard(40, -4).hazard(80, 4);
    b.climb(170, 42);
    b.coins(20, 90, 5);
    b.curve(40, 130, { bank: 8 });
    b.boost(0, 16, 50);
    b.straight(110);
    b.gap(30);
    b.coins(30, 60, 0);
    b.straight(110);
    b.curve(-40, 120, { bank: 8 });
    b.setWidth(13).open(true);
    b.hazard(50, -3).hazard(110, 3).hazard(170, -2);
    b.coins(30, 170, 3, -3, 15);
    b.straight(230);
    b.open(false).setWidth(18);
    b.climb(190, -42);
    b.curve(90, 115, { bank: 12 });
    b.hazard(40, 4).hazard(80, -4).hazard(120, 0);
    b.straight(140);
    b.curve(60, 120, { bank: 8 });
    b.coins(20, 100, -4);
    b.climb(150, 34);
    b.curve(50, 110, { bank: 8 });
    b.flex();
    b.straight(60);
    b.ramp(50, 3.4);
    b.straight(130);
    b.climb(160, -34);
    b.curve(-40, 150, { bank: 6 });
    b.hazard(30, 5).hazard(60, -5);
    b.coins(20, 110, -5, 5, 15);
    b.straight(120);
    b.curve(110, 150, { bank: 8 });
    b.flex();
    b.coins(20, 100, 0);
    b.curve(90, 140, { bank: 10 });
    b.straight(110);
  },
};

/**
 * Downtown: a street canyon. Almost all bends, so the walls of buildings on both sides hide everything past the next
 * corner; one stretch runs through a building. Dev suite only for now.
 */
export const DOWNTOWN: TrackDef = {
  id: 'downtown',
  name: 'Downtown',
  theme: 'downtown',
  defaultTime: 'day',
  solidWalls: true,
  layout: (b: TrackBuilder) => {
    // A city circuit (flat, unbanked streets), mostly bends so the buildings hide what lies past the next corner.
    // Long straights: two kicker runs and one open stretch (side kicker / roadblocks); a 300 m tunnel with a chicane.
    b.coins(40, 50, 0);
    b.straight(90);
    b.curve(-88, 139);
    b.coins(20, 100, -4, 4);
    b.curve(74, 106);
    b.hazard(40, 4);
    b.flex();
    b.curve(-35, 126);
    b.coins(10, 60, 3);
    b.chicane(15);
    b.curve(46, 148);
    b.curve(76, 84);
    b.flex();
    b.coins(0, 80, -4, 4);
    b.curve(-42, 75);
    b.curve(56, 149);
    b.coins(10, 40, 0);
    b.straight(50);
    b.ramp(40, 3.0);
    b.straight(170);
    b.curve(-69, 75);
    b.coins(10, 80, 4, -4);
    b.curve(61, 141);
    b.hazard(40, 3);
    b.curve(58, 122);
    // Wall ride (user, 2026-12-09): the tunnel, its road and its two roadblock rows are unchanged; a one-lane support
    // ramp near the entrance curves up the right wall onto the vault, which a car can ride over the ceiling and down
    // the left side to a second ramp that brings it back onto the road. A coin line leads up from the first ramp.
    b.tunnelStart(true);
    b.wallRamp(30, 50, 1).wallRamp(210, 50, -1);
    b.coins(20, 60, -3);
    b.coins(48, 32, 5.5, 11, 6);
    b.coins(86, 64, 13, 22, 9);
    b.curve(15, 300);
    b.chicane(25);
    b.hazard(105, 4).hazard(120, -3.5);
    b.coins(85, 60, 0);
    b.straight(150);
    b.curve(-15, 300);
    b.tunnelEnd();
    b.curve(55, 122);
    b.coins(10, 90, 4, -4);
    b.curve(-57, 114);
    b.curve(89, 99);
    b.coins(20, 80, -3, 3);
    b.straight(200);
    b.curve(-85, 95);
    b.hazard(30, -4);
    b.curve(81, 76);
    b.boost(10, 7, 0);
    b.straight(40);
    b.ramp(36, 2.8);
    b.straight(160);
    b.coins(20, 100, 0, 4);
    b.curve(104, 114);
    b.curve(-52, 119);
    b.hazard(30, 0);
    b.curve(88, 92);
    b.straight(70);
  },
};

/** Every track. The campaign's 30 levels use the first three only (Downtown is for quick race, time trial and multiplayer). */
export const TRACKS: readonly TrackDef[] = [SKYLINE, NEON, SUNSET, DOWNTOWN];

export function getTrackDef(id: string): TrackDef {
  const t = TRACKS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown track ${id}`);
  return t;
}
