import * as THREE from 'three';
import type { SkyStyle } from './themes';

/** How many lamps light the snow at once (the nearest to the camera; snowfall.ts fills the list). */
export const MAX_SNOW_LAMPS = 8;

/**
 * Frostpeak (step 12): light on the snow itself. Shared uniforms: the nearest lamps (position + reach, colour), filled
 * a few times a second by the snowfall (`buildSnowfall(..., lamps)`), and the glitter strength for the time of day.
 */
export interface SnowLamps {
  p: { value: THREE.Vector4[] };
  c: { value: THREE.Color[] };
  glitter: { value: number };
}

export function createSnowLamps(sky: SkyStyle): SnowLamps {
  const night = sky.lampsOn && !sky.sky;
  const dusk = sky.lampsOn && !!sky.sky;
  return {
    p: { value: Array.from({ length: MAX_SNOW_LAMPS }, () => new THREE.Vector4(0, -1e5, 0, 1)) },
    c: { value: Array.from({ length: MAX_SNOW_LAMPS }, () => new THREE.Color(0, 0, 0)) },
    // Grains flash in whatever lights them directly: the headlights at night, the low sun by day (kept faint there).
    glitter: { value: night ? 9 : dusk ? 4 : 1.6 },
  };
}

/**
 * Adds to a snow material (MeshStandardMaterial, after its own patch):
 * - warm pools under the nearest lamps: the lamp's light falling on the snow (by distance and the surface's facing),
 *   times the snow's own colour, so lit snow reads as a soft orange-white pool round each lamp;
 * - glitter: a sparse set of ice grains (2.5 cm cells in world space) that each flash in a narrow band of view
 *   directions, scaled by the direct light reaching that point (headlights, moon, sun). Only within ~30 m: further
 *   out the grains are under a pixel and would shimmer.
 */
export function addSnowLighting(mat: THREE.MeshStandardMaterial, lamps: SnowLamps, key: string, glitter = true): void {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.uniforms.uSnLampP = lamps.p;
    sh.uniforms.uSnLampC = lamps.c;
    sh.uniforms.uSnGlitter = lamps.glitter;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSnW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSnW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform vec4 uSnLampP[${MAX_SNOW_LAMPS}];
        uniform vec3 uSnLampC[${MAX_SNOW_LAMPS}];
        uniform float uSnGlitter;
        varying vec3 vSnW;
        vec3 snHash(vec3 p) {
          p = mod(p, 1024.0);
          p = fract(p * vec3(0.1031, 0.1030, 0.0973));
          p += dot(p, p.yxz + 33.33);
          return fract((p.xxy + p.yxx) * p.zyx);
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
        {
          vec3 wn = inverseTransformDirection(normal, viewMatrix);
          vec3 pool = vec3(0.0);
          for (int i = 0; i < ${MAX_SNOW_LAMPS}; i++) {
            vec3 L = uSnLampP[i].xyz - vSnW;
            float d = length(L);
            float R = uSnLampP[i].w * 1.6;
            float a = 1.0 - smoothstep(0.0, R, d);
            pool += uSnLampC[i] * a * max(dot(wn, L / max(d, 0.001)), 0.0);
          }
          totalEmissiveRadiance += diffuseColor.rgb * pool * 0.6;
        }`,
      );
    if (glitter) {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        /* glsl */ `{
          float gd = length(vSnW - cameraPosition);
          float gf = 1.0 - smoothstep(10.0, 30.0, gd);
          if (gf > 0.0) {
            vec3 cell = floor(vSnW * 28.0);
            vec3 h = snHash(cell);
            vec3 V = normalize(cameraPosition - vSnW);
            // Each grain is a tiny mirror facing a random way; lights near the eye (headlights) glint back from the
            // grains that face the camera, so a grain flashes as the view lines up with it.
            vec3 facet = normalize(snHash(cell + 17.0) * 2.0 - 1.0);
            float flash = step(0.86, h.y) * smoothstep(0.84, 0.97, abs(dot(facet, V)));
            outgoingLight += flash * gf * uSnGlitter * reflectedLight.directDiffuse;
          }
        }
        #include <opaque_fragment>`,
      );
    }
  };
  const prevKey = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => prevKey() + '|snowlight-' + key + (glitter ? 'g' : '');
}
