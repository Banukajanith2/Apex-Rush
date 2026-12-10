import * as THREE from 'three';

/**
 * Snow on the cars (Frostpeak only, races only: not the garage or the lobby). The paint material (one per car, it
 * carries the car's own livery) gets snow on the panels that face up (roof, bonnet, boot deck, spoiler top), broken
 * into patches by noise in the car's own frame (so it rides with the car), thin and crisp at the edges, a little
 * sparkle, and no clearcoat or metal under it. `amount` (1 = full cover) falls as the car drives: the patches shrink
 * away one by one as speed builds and never come back during the race.
 */
export interface CarSnow {
  amount: { value: number };
  /** Blows snow off for a car going at speed v (m/s) for dt seconds. */
  blow(v: number, dt: number): void;
}

export function addCarSnow(paint: THREE.MeshPhysicalMaterial): CarSnow {
  const amount = { value: 1 };
  const prev = paint.onBeforeCompile;
  paint.onBeforeCompile = (sh, r) => {
    prev.call(paint, sh, r);
    sh.uniforms['uCarSnow'] = amount;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCarP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCarP = transformed;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n#define SNOW_SHARE 0.42\nuniform float uCarSnow;\nvarying vec3 vCarP;\nfloat carSnow = 0.0;\n' + NOISE)
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
        {
          float up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          // Patches: big shapes plus a finer edge; each patch's own value decides when it blows away.
          float big = csNoise(vCarP * 2.3);
          float fine = csNoise(vCarP * 9.0 + 7.1);
          float grain = csNoise(vCarP * 34.0 + 3.3);
          float keep = big * 0.62 + fine * 0.26 + grain * 0.12;
          float cover = smoothstep(0.8, 0.92, up + (fine - 0.5) * 0.18);
          // At full cover about 40% of the flat panels hold snow (user: a solid white roof and bonnet was too much).
          float lv = SNOW_SHARE * uCarSnow;
          float stay = smoothstep(1.0 - lv, 1.0 - lv + 0.04, keep);
          // A faint powder between the patches (grainy, never solid), so they read as snow, not paint.
          float dust = smoothstep(0.55, 0.85, grain) * 0.35 * smoothstep(0.0, 0.3, uCarSnow);
          carSnow = cover * max(stay, dust) * step(0.001, uCarSnow);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.97), carSnow);
          roughnessFactor = mix(roughnessFactor, 0.78, carSnow);
          metalnessFactor = mix(metalnessFactor, 0.0, carSnow);
          // Packed snow is a little bumpy: tilt the normal by the fine noise.
          normal = normalize(normal + carSnow * 0.25 * vec3(fine - 0.5, 0.0, csNoise(vCarP * 13.0) - 0.5));
        }`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        /* glsl */ `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat *= 1.0 - carSnow;
        #endif`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
        {
          // Sparkle: a few crystals catch the light, changing with the view so they twinkle as the camera moves.
          vec3 cell = floor(vCarP * 160.0);
          float h = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float tw = 0.5 + 0.5 * sin(dot(normalize(vViewPosition), vec3(41.0, 57.0, 73.0)) * 30.0 + h * 40.0);
          totalEmissiveRadiance += vec3(0.9, 0.95, 1.0) * carSnow * step(0.993, h) * tw * 0.8;
        }`,
      );
  };
  const base = paint.customProgramCacheKey.bind(paint);
  paint.customProgramCacheKey = () => base() + '|carsnow';
  paint.needsUpdate = true;
  return {
    amount,
    blow(v, dt) {
      if (amount.value <= 0) return;
      // Gone in about 30 s of normal racing: nothing at a standstill, more the faster the car goes.
      const f = Math.min(1.2, Math.max(0, v - 6) / 40);
      amount.value = Math.max(0, amount.value - dt * f * f * 0.045);
    },
  };
}

/** Smooth 3D value noise in 0..1. */
const NOISE = /* glsl */ `
float csHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float csNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(csHash(i), csHash(i + vec3(1, 0, 0)), f.x), mix(csHash(i + vec3(0, 1, 0)), csHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(csHash(i + vec3(0, 0, 1)), csHash(i + vec3(1, 0, 1)), f.x), mix(csHash(i + vec3(0, 1, 1)), csHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
`;
