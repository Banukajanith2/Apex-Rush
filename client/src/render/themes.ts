import type { ThemeId, TimeOfDay } from '@apex/shared';

/** Structural style per track theme. */
export interface ThemeStyle {
  /** Asphalt base tone (sRGB hex). */
  asphalt: number;
  /** Lane paint. */
  paint: number;
  /** Edge line paint. */
  edgePaint: number;
  /** Concrete barriers, deck and piers. */
  concrete: number;
  /** Steel (rails, gantries, light poles). */
  steel: number;
  /** Architectural accent light (LED strips under the rail, gantry boards). */
  led: number;
  /** Rumble strip colours. */
  rumbleA: number;
  rumbleB: number;
  hazard: 'cone' | 'block' | 'barrel';
  /**
   * 'street': ground-level city streets (kerbs, pavements, buildings on both sides; see downtown.ts).
   * 'valley': real ground under the deck, forest, rocks, a lake and mountains (see terrain.ts).
   * 'canyon': real ground too, desert: red rock walls, mesas, dry riverbeds, scrub and dead wood (terrain.ts, canyon.ts).
   * 'winter': real ground, a snowy mountain pass (Frostpeak). Until its own ground (step 3) it builds the valley's.
   */
  scenery: 'harbour' | 'mesas' | 'street' | 'valley' | 'canyon' | 'winter';
  /** Road roughness (lower = wetter, more reflective). */
  roadRough: number;
}

/** Sky, light and colour grade per time of day. */
export interface SkyStyle {
  /** Physical sky (Preetham) parameters; null = night dome. */
  sky: { elevation: number; azimuth: number; turbidity: number; rayleigh: number; mie: number; g: number; clouds: number; exposure: number; sunDisc: number } | null;
  /** Night dome colours. */
  top: number;
  horizon: number;
  fog: number;
  fogDensity: number;
  sun: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  /** Cloud sea below the track: lit top colour and shadowed colour. */
  cloudLit: number;
  cloudShade: number;
  stars: boolean;
  /** Street lamps and LEDs switched on. */
  lampsOn: boolean;
  ledBoost: number;
  envIntensity: number;
  grade: Grade;
}

export interface Grade {
  saturation: number;
  contrast: number;
  shadowTint: [number, number, number];
  highTint: [number, number, number];
  grain: number;
}

export const THEMES: Record<ThemeId, ThemeStyle> = {
  skyline: {
    asphalt: 0x3a3c40,
    paint: 0xe8e6df,
    edgePaint: 0xe8e6df,
    concrete: 0xb9b6ae,
    steel: 0x8d939b,
    led: 0x9fdcff,
    rumbleA: 0xb8302a,
    rumbleB: 0xe6e3dc,
    hazard: 'cone',
    scenery: 'valley',
    roadRough: 0.86,
  },
  neon: {
    asphalt: 0x26272b,
    paint: 0xdedcd4,
    edgePaint: 0xf0c44a,
    concrete: 0x75767a,
    steel: 0x5e646c,
    led: 0x39d2ff,
    rumbleA: 0x1e2024,
    rumbleB: 0xd9d6cc,
    hazard: 'block',
    scenery: 'harbour',
    roadRough: 0.42,
  },
  sunset: {
    asphalt: 0x403a37,
    paint: 0xece2cf,
    edgePaint: 0xf2c35a,
    concrete: 0xc4ad95,
    steel: 0x8a8076,
    led: 0xffb05a,
    rumbleA: 0xb33a26,
    rumbleB: 0xeee3d0,
    hazard: 'barrel',
    scenery: 'canyon',
    roadRough: 0.9,
  },
  downtown: {
    asphalt: 0x3a3b3e,
    paint: 0xe6e4dc,
    edgePaint: 0xe6e4dc,
    concrete: 0xb4afa6,
    steel: 0x23272b,
    led: 0xffcf8a,
    rumbleA: 0xb8302a,
    rumbleB: 0xe6e3dc,
    hazard: 'cone',
    scenery: 'street',
    roadRough: 0.8,
  },
  // Frostpeak Pass: a cold, slightly darker asphalt, white/red kerbs, cold LEDs.
  winter: {
    asphalt: 0x37393d,
    paint: 0xe9ebee,
    edgePaint: 0xe9ebee,
    concrete: 0xbfc2c4,
    steel: 0x8f979f,
    led: 0xbfe6ff,
    rumbleA: 0xb8302a,
    rumbleB: 0xeef0f2,
    hazard: 'cone',
    scenery: 'winter',
    roadRough: 0.86,
  },
};

export const SKIES: Record<TimeOfDay, SkyStyle> = {
  day: {
    sky: { elevation: 34, azimuth: 150, turbidity: 3.2, rayleigh: 1.25, mie: 0.004, g: 0.82, clouds: 0.32, exposure: 0.5, sunDisc: 1 },
    top: 0x3d6fb5,
    horizon: 0xc9d8e6,
    fog: 0xc3d3e2,
    fogDensity: 0.00028,
    sun: 0xfff1dc,
    sunIntensity: 2.6,
    hemiSky: 0xb5cde6,
    hemiGround: 0x8a7f72,
    hemiIntensity: 0.6,
    cloudLit: 0xe6eaef,
    cloudShade: 0x8e9db0,
    stars: false,
    lampsOn: false,
    ledBoost: 0.6,
    envIntensity: 0.45,
    grade: { saturation: 0.86, contrast: 0.28, shadowTint: [-0.012, 0.004, 0.018], highTint: [0.03, 0.016, -0.012], grain: 0.028 },
  },
  dusk: {
    sky: { elevation: 3.2, azimuth: 250, turbidity: 7.5, rayleigh: 2.6, mie: 0.0028, g: 0.8, clouds: 0.25, exposure: 0.4, sunDisc: 0.1 },
    top: 0x3a3f6e,
    horizon: 0xf0a070,
    fog: 0xc99079,
    fogDensity: 0.00045,
    sun: 0xffa865,
    sunIntensity: 1.35,
    hemiSky: 0x8b8fbf,
    hemiGround: 0x6b4a3c,
    hemiIntensity: 0.7,
    cloudLit: 0xffc49a,
    cloudShade: 0x6a5a78,
    stars: false,
    lampsOn: true,
    ledBoost: 1.2,
    envIntensity: 0.5,
    grade: { saturation: 0.9, contrast: 0.32, shadowTint: [-0.02, 0.0, 0.03], highTint: [0.045, 0.02, -0.02], grain: 0.032 },
  },
  night: {
    sky: null,
    top: 0x03050c,
    horizon: 0x1d2438,
    fog: 0x161b2a,
    fogDensity: 0.0006,
    sun: 0x9fb4ff,
    sunIntensity: 0.8,
    hemiSky: 0x3a4766,
    hemiGround: 0x1a1512,
    hemiIntensity: 1.2,
    cloudLit: 0x3a4258,
    cloudShade: 0x11141d,
    stars: true,
    lampsOn: true,
    ledBoost: 2.0,
    envIntensity: 0.5,
    grade: { saturation: 0.9, contrast: 0.3, shadowTint: [-0.01, 0.006, 0.026], highTint: [0.04, 0.022, -0.01], grain: 0.038 },
  },
};

/** Tracks on real ground (terrain.ts): tyre walls, photo detail on the road, grandstands, roadside chevrons. */
export function onGround(theme: ThemeStyle): boolean {
  return theme.scenery === 'valley' || theme.scenery === 'canyon' || theme.scenery === 'winter';
}

/** Whether the road is wet: the Neon theme always, the valley at night (a rain-washed mountain road under the lamps). */
export function roadIsWet(theme: ThemeStyle, sky: SkyStyle): boolean {
  return theme.roadRough < 0.6 || (theme.scenery === 'valley' && !sky.sky);
}

/** Unit vector towards the sun (or moon) for a time of day. */
export function sunDirection(sky: SkyStyle): [number, number, number] {
  const el = ((sky.sky?.elevation ?? 40) * Math.PI) / 180;
  const az = ((sky.sky?.azimuth ?? 210) * Math.PI) / 180;
  return [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
}

/** Boost pads and kicker LEDs on every map (user, 2026-12-10): orange by day and at dusk, cyan at night. */
export function padColor(sky: SkyStyle): number {
  return sky.sky ? 0xff6a1a : 0x39d2ff;
}

/** Frostpeak with the Christmas decorations: pad and ramp chevrons alternate these (red, green); ramp edges are red. */
export const XMAS_CHEVRONS: [string, string] = ['#ff0618', '#00f060'];
export const XMAS_EDGE = 0xff2a30;
