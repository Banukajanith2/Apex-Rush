import * as THREE from 'three';

/**
 * Snow on the cars (Frostpeak only, races only: not the garage or the lobby). The paint material (one per car, it
 * carries the car's own livery) gets snow on the panels that face up (roof, bonnet, boot deck, spoiler top), broken
 * into lumps by noise in the car's own frame (so it rides with the car), shaded at the rims, with no clearcoat or
 * metal under it. `amount` (1 = full cover) falls as the car drives: the lumps shrink away one by one as speed builds.
 * When the car slows almost to a stop out in the open, the falling snow settles again and the lumps grow back (user:
 * "make sure they come back if we slow down"); under the gallery roof nothing settles.
 */
export interface CarSnow {
  amount: { value: number };
  /** Blows snow off a car going at speed v (m/s) for dt seconds, or lets it settle again when slow and not sheltered. */
  blow(v: number, dt: number, sheltered: boolean): void;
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
      .replace('#include <common>', '#include <common>\n#define SNOW_SHARE 0.6\nuniform float uCarSnow;\nvarying vec3 vCarP;\nfloat carSnow = 0.0;\n' + NOISE)
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
        {
          float up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          // Patches: big shapes plus a finer edge; each patch's own value decides when it blows away.
          float big = csNoise(vCarP * 1.4);
          float fine = csNoise(vCarP * 5.0 + 7.1);
          // Lumps only (user: no dust-like specks): smooth shapes, no fine grain.
          float keep = big * 0.75 + fine * 0.25;
          float cover = smoothstep(0.74, 0.88, up + (fine - 0.5) * 0.18);
          // At full cover about 60% of the flat panels hold snow (user: a solid white roof and bonnet was too much, then
          // "bigger lumps, cover more" after 42%).
          float lv = SNOW_SHARE * uCarSnow;
          float stay = smoothstep(1.0 - lv, 1.0 - lv + 0.025, keep);
          carSnow = cover * stay * step(0.001, uCarSnow);
          // A lump has some thickness: its rim is a little shaded, the middle bright.
          float body = smoothstep(1.0 - lv + 0.02, 1.0 - lv + 0.12, keep);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.97) * mix(0.8, 1.0, body), carSnow);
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
      );
  };
  const base = paint.customProgramCacheKey.bind(paint);
  paint.customProgramCacheKey = () => base() + '|carsnow';
  paint.needsUpdate = true;
  return {
    amount,
    blow(v, dt, sheltered) {
      // Gone in about 30 s of normal racing: more the faster the car goes.
      const f = Math.min(1.2, Math.max(0, v - 6) / 40);
      amount.value = Math.max(0, amount.value - dt * f * f * 0.045);
      // Settles again under ~15 km/h: full cover after about 40 s standing still.
      if (!sheltered && v < 4) amount.value = Math.min(1, amount.value + dt * 0.025 * (1 - v / 4));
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
