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

/** Sunset Ridge: dusk, steep climbs, a gap jump, hazard barrels, one open-edge section. */
export const SUNSET: TrackDef = {
  id: 'sunset',
  name: 'Sunset Ridge',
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
  devOnly: true,
  layout: (b: TrackBuilder) => {
    // A city circuit (flat, unbanked streets): almost all bends, so the buildings on both sides hide everything past the next corner.
    b.coins(40, 50, 0);
    b.straight(90);
    b.curve(103, 76);
    b.straight(50);
    b.coins(0, 60, -3, 3);
    b.curve(65, 70);
    b.hazard(25, 4);
    b.curve(-48, 102);
    b.straight(50);
    b.ramp(40, 3.0);
    b.straight(120);
    b.curve(72, 104);
    b.coins(10, 70, 4, -4);
    b.curve(-51, 114);
    b.curve(90, 91);
    b.hazard(10, -4).hazard(30, 3);
    b.straight(40);
    b.curve(-89, 72);
    b.curve(90, 89);
    b.flex();
    b.curve(-61, 93);
    b.boost(0, 7, 20);
    b.curve(109, 103);
    b.tunnelStart();
    b.coins(20, 90, -3, 3);
    b.curve(25, 180);
    b.straight(30);
    b.curve(-25, 180);
    b.tunnelEnd();
    b.straight(50);
    b.curve(108, 128);
    b.hazard(40, 0);
    b.curve(-89, 89);
    b.flex();
    b.coins(0, 80, 0);
    b.curve(123, 82);
    b.curve(-75, 88);
    b.hazard(20, -4);
    b.curve(90, 75);
    b.curve(-77, 71);
    b.straight(70);
  },
};

export const TRACKS: readonly TrackDef[] = [SKYLINE, NEON, SUNSET];
/** Tracks still being designed: listed in the F3 dev suite only. */
export const DEV_TRACKS: readonly TrackDef[] = [DOWNTOWN];
export const ALL_TRACKS: readonly TrackDef[] = [...TRACKS, ...DEV_TRACKS];

export function getTrackDef(id: string): TrackDef {
  const t = ALL_TRACKS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown track ${id}`);
  return t;
}
