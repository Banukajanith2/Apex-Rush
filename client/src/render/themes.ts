import type { ThemeId, TimeOfDay } from '@apex/shared';

/** Structural colours per track theme. */
export interface ThemeStyle {
  road: number;
  roadLine: number;
  curbA: number;
  curbB: number;
  deck: number;
  wall: number;
  /** Emissive neon edge colour (HDR multiplier applied separately). */
  neon: number;
  neonAlt: number;
  ring: number;
  hazard: 'cone' | 'block' | 'barrel';
  scenery: 'clouds' | 'city' | 'mesas';
}

/** Lighting and sky per time of day. */
export interface SkyStyle {
  top: number;
  horizon: number;
  bottom: number;
  fog: number;
  fogNear: number;
  fogFar: number;
  sun: number;
  sunIntensity: number;
  sunDir: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  ground: number;
  stars: boolean;
  neonBoost: number;
  exposure: number;
}

export const THEMES: Record<ThemeId, ThemeStyle> = {
  skyline: {
    road: 0x343a8c,
    roadLine: 0x8fb4ff,
    curbA: 0x5cc8ff,
    curbB: 0xeaf6ff,
    deck: 0x2a6fd6,
    wall: 0x4fb6f5,
    neon: 0x6ee7ff,
    neonAlt: 0xffffff,
    ring: 0xff8a4c,
    hazard: 'cone',
    scenery: 'clouds',
  },
  neon: {
    road: 0x22104f,
    roadLine: 0xff4fd8,
    curbA: 0xff2bd6,
    curbB: 0x2af0ff,
    deck: 0x3a1a78,
    wall: 0x5a22b8,
    neon: 0xff2bd6,
    neonAlt: 0x2af0ff,
    ring: 0x2af0ff,
    hazard: 'block',
    scenery: 'city',
  },
  sunset: {
    road: 0x4a2d63,
    roadLine: 0xffc26b,
    curbA: 0xff7a2f,
    curbB: 0xfff0d6,
    deck: 0xb8462f,
    wall: 0xe0603a,
    neon: 0xffa53d,
    neonAlt: 0xff5b6e,
    ring: 0xffd166,
    hazard: 'barrel',
    scenery: 'mesas',
  },
};

export const SKIES: Record<TimeOfDay, SkyStyle> = {
  day: {
    top: 0x2f8cf5,
    horizon: 0xcfe6ff,
    bottom: 0xe9d9c0,
    fog: 0xcfe2fb,
    fogNear: 260,
    fogFar: 1500,
    sun: 0xfff4e0,
    sunIntensity: 2.6,
    sunDir: [0.45, 0.8, 0.3],
    hemiSky: 0xbfdcff,
    hemiGround: 0xf0d8b8,
    hemiIntensity: 1.25,
    ground: 0xe7cf9f,
    stars: false,
    neonBoost: 1,
    exposure: 1.0,
  },
  dusk: {
    top: 0x4b3b9a,
    horizon: 0xffa877,
    bottom: 0xd9886a,
    fog: 0xf0a585,
    fogNear: 220,
    fogFar: 1300,
    sun: 0xffb27a,
    sunIntensity: 2.3,
    sunDir: [-0.6, 0.32, 0.55],
    hemiSky: 0xb7a0ff,
    hemiGround: 0xffa070,
    hemiIntensity: 1.1,
    ground: 0xc98a5e,
    stars: false,
    neonBoost: 1.4,
    exposure: 1.0,
  },
  night: {
    top: 0x070624,
    horizon: 0x47237d,
    bottom: 0x1a0d36,
    fog: 0x2a1650,
    fogNear: 200,
    fogFar: 1200,
    sun: 0x9aa6ff,
    sunIntensity: 1.1,
    sunDir: [0.3, 0.75, -0.4],
    hemiSky: 0x6e5ad8,
    hemiGround: 0x2a1650,
    hemiIntensity: 0.9,
    ground: 0x150a2e,
    stars: true,
    neonBoost: 2.2,
    exposure: 1.05,
  },
};
