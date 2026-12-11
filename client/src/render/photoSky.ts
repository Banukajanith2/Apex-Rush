import * as THREE from 'three';
import type { TimeOfDay } from '@apex/shared';
import { envTexture } from './envPack';
import type { SkyStyle } from './themes';

/**
 * Photographed skies (Poly Haven CC0 "pure sky" HDRIs) for the valley track: the upper part of the HDRI (down to 8 deg
 * under the horizon) baked by scratch `hdrsky.mjs` to an 8-bit sRGB jpg at a known scale, so the shader can bring the
 * radiance back (texel / scale) and set its own brightness (`gain`). The dome is turned so the photo's sun sits at the
 * game's sun azimuth, and the valley uses the photo's sun elevation for its light, so shadows match the sky.
 */
export interface PhotoSky {
  file: string;
  /** u (0..1, image x) of the sun and its elevation in degrees, measured from the HDRI. */
  sunU: number;
  sunElev: number;
  /** Elevation (deg) of the image's bottom row. */
  minElev: number;
  /** Final brightness of a texel at 1.0 (the bake maps the bright sky to 0.9). */
  gain: number;
  /** Brightness of the sky in the reflection/ambient environment, relative to `gain` (the physical sky it replaces lit more). */
  envGain: number;
  /** Light settings for this sky that differ from the time of day's defaults (SKIES), e.g. a warmer, lower sun. */
  light?: Partial<SkyStyle>;
}

export const PHOTO_SKIES: Partial<Record<TimeOfDay, PhotoSky>> = {
  // Kloofendal 48d Partly Cloudy (Pure Sky), Greg Zaal / Jarod Guest.
  day: { file: 'sky-day.jpg', sunU: 0.5951, sunElev: 47.9, minElev: -8, gain: 1.25, envGain: 4.4 },
  // Qwantani Sunset (Pure Sky), Greg Zaal / Jarod Guest.
  dusk: { file: 'sky-dusk.jpg', sunU: 0.6, sunElev: 6, minElev: -8, gain: 1.1, envGain: 2 },
};

/** The canyon (Sunset) has its own skies: a hard, clear desert day and a low sun on the horizon at dusk. */
export const CANYON_SKIES: Partial<Record<TimeOfDay, PhotoSky>> = {
  // Syferfontein 18d Clear (Pure Sky), Greg Zaal / Jarod Guest.
  day: { file: 'canyon/sky-day.jpg', sunU: 0.6, sunElev: 18.4, minElev: -8, gain: 1.25, envGain: 4.4 },
  // Industrial Sunset 02 (Pure Sky), Greg Zaal / Jarod Guest.
  dusk: { file: 'canyon/sky-dusk.jpg', sunU: 0.6, sunElev: 2.2, minElev: -8, gain: 1.1, envGain: 2 },
};

/**
 * Frostpeak (winter): a clear, cold mountain day, a blue-hour dusk, and the only photographed night sky (stars and the
 * Milky Way over our own moonlit gradient: `tools/skybake.py --regrade --flat-below 6`). Baked by tools/skybake.py.
 */
export const WINTER_SKIES: Partial<Record<TimeOfDay, PhotoSky>> = {
  // Pizzo Pernice (Pure Sky), Poly Haven.
  // The light is warmer and lower than the photo's sun (a low winter sun): yellow-orange, strong enough over a dimmer
  // sky fill that the snow shows sunlit and shaded sides (with the full fill it read as flat white).
  day: {
    file: 'winter/sky-day.jpg', sunU: 0.6007, sunElev: 26, minElev: -8, gain: 1.15, envGain: 2.3,
    light: { sun: 0xffc47e, sunIntensity: 4.2, hemiIntensity: 0.32, envIntensity: 0.34, grade: { saturation: 0.92, contrast: 0.32, shadowTint: [-0.018, 0.0, 0.03], highTint: [0.05, 0.026, -0.022], grain: 0.028 } },
  },
  // Qwantani Dusk 1 (Pure Sky), Poly Haven: the sun sits behind a cloud just over the horizon (the glow over it reads ~20 deg).
  // Darker than the other dusks, lit by a strong yellow-orange low sun.
  dusk: {
    file: 'winter/sky-dusk.jpg', sunU: 0.5946, sunElev: 10, minElev: -8, gain: 0.72, envGain: 1.4,
    light: { sun: 0xffa846, sunIntensity: 2.5, hemiSky: 0x8a8aa8, hemiIntensity: 0.34, envIntensity: 0.28, grade: { saturation: 0.95, contrast: 0.34, shadowTint: [-0.025, -0.005, 0.035], highTint: [0.05, 0.036, -0.04], grain: 0.032 } },
  },
  // Qwantani Night (Pure Sky), Poly Haven, regraded.
  night: {
    file: 'winter/sky-night.jpg', sunU: 0.5, sunElev: 40, minElev: -8, gain: 0.075, envGain: 1.25,
    light: { sunIntensity: 0.62, hemiIntensity: 0.9, envIntensity: 0.42 },
  },
};

/**
 * The photographed sky for a track's scenery and time, if it has one. The valley and the canyon use photos at day and
 * dusk; by day the open tracks (harbour, mesas) use one too: the simulated sky's pale horizon and matching fog washed
 * their long views over the water / cloud sea to white. Downtown's streets hide the horizon.
 */
export function photoSkyFor(scenery: string, time: TimeOfDay): PhotoSky | undefined {
  if (scenery === 'canyon') return CANYON_SKIES[time];
  if (scenery === 'winter') return WINTER_SKIES[time];
  if (scenery === 'valley' || (time === 'day' && (scenery === 'harbour' || scenery === 'mesas'))) return PHOTO_SKIES[time];
  return undefined;
}

/** The sky style with the photo's sun elevation and light overrides (the azimuth stays the game's; the dome turns to it). */
export function withPhotoSun(style: SkyStyle, photo: PhotoSky): SkyStyle {
  const s = photo.light ? { ...style, ...photo.light } : style;
  return s.sky ? { ...s, sky: { ...s.sky, elevation: photo.sunElev } } : s;
}

export function photoSkyTexture(photo: PhotoSky): THREE.Texture {
  const t = envTexture(photo.file);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Whether the jpg has arrived (TextureLoader sets `image` on load). */
export function photoSkyReady(photo: PhotoSky): boolean {
  const img = photoSkyTexture(photo).image as HTMLImageElement | undefined;
  return !!img && (img.complete ?? true) && (img.width ?? 0) > 0;
}

export function preloadPhotoSkies(): void {
  for (const p of Object.values(PHOTO_SKIES)) if (p) photoSkyTexture(p);
}

export function preloadCanyonSkies(): void {
  for (const p of Object.values(CANYON_SKIES)) if (p) photoSkyTexture(p);
}

export function preloadWinterSkies(): void {
  for (const p of Object.values(WINTER_SKIES)) if (p) photoSkyTexture(p);
}

/** A camera-centred dome drawing the photo (behind everything, like the physical sky). */
export function photoDome(style: SkyStyle, photo: PhotoSky, radius = 4500, boost = 1): THREE.Mesh {
  const az = ((style.sky?.azimuth ?? 210) * Math.PI) / 180;
  // Our sun direction's atan(z, x) is pi/2 - az; shift u so the photo's sun lands there.
  const uOffset = photo.sunU - 0.5 - (Math.PI / 2 - az) / (Math.PI * 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      map: { value: photoSkyTexture(photo) },
      uOffset: { value: uOffset },
      minElev: { value: (photo.minElev * Math.PI) / 180 },
      gain: { value: photo.gain * boost },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform float uOffset; uniform float minElev; uniform float gain;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float u = atan(d.z, d.x) / 6.2831853 + 0.5 + uOffset;
        float e = asin(clamp(d.y, -1.0, 1.0));
        float v = clamp((e - minElev) / (1.5707963 - minElev), 0.002, 0.998);
        // Explicit gradients: the atan seam would otherwise pick the smallest mip in a one-pixel column.
        vec2 uv = vec2(u, v);
        vec2 dx = dFdx(uv), dy = dFdy(uv);
        dx.x -= floor(dx.x + 0.5); dy.x -= floor(dy.x + 0.5);
        vec3 c = textureGrad(map, uv, dx, dy).rgb;
        gl_FragColor = vec4(c * gain, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  return dome;
}

/**
 * The haze colour near the horizon (linear, at the dome's brightness), read from the loaded image: the valley fog
 * takes it so the mountains fade into the photo's own horizon instead of a fixed colour.
 */
export function photoHorizon(photo: PhotoSky): THREE.Color | null {
  if (!photoSkyReady(photo)) return null;
  const img = photoSkyTexture(photo).image as HTMLImageElement;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, 256, 64);
  // Rows from the horizon (elevation 0) up to ~3 deg.
  const rowAt = (deg: number): number => Math.round((1 - (deg - photo.minElev) / (90 - photo.minElev)) * 63);
  const y0 = rowAt(3);
  const y1 = rowAt(0);
  const data = g.getImageData(0, y0, 256, Math.max(1, y1 - y0 + 1)).data;
  let r = 0;
  let gg = 0;
  let b = 0;
  const n = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]!;
    gg += data[i + 1]!;
    b += data[i + 2]!;
  }
  const col = new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace);
  return col.multiplyScalar(photo.gain);
}
