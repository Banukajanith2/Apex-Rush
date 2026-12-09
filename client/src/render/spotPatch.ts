import * as THREE from 'three';

/**
 * Extra lines run for every spot light inside a material's light loop, right after the light is read
 * (`directLight` is in scope, `UNROLLED_LOOP_INDEX` is the light's index). Several features add lines to the
 * same material (night headlights dimmed on car bodies, the garage sun tamed on cars), so they all go through
 * this one patch: two separate patches would each replace the light chunk and the second would find nothing.
 */
const SPOT_LINE = 'getSpotLightInfo( spotLight, geometryPosition, directLight );';

interface SpotPatch {
  lines: Map<string, string>;
  uniforms: Record<string, THREE.IUniform>;
}

export function addSpotLine(m: THREE.Material, key: string, line: string, uniforms: Record<string, THREE.IUniform> = {}): void {
  if (!(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
  let p = m.userData.spotPatch as SpotPatch | undefined;
  if (p?.lines.has(key)) return;
  if (!p) {
    const patch: SpotPatch = { lines: new Map(), uniforms: {} };
    p = patch;
    m.userData.spotPatch = patch;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      Object.assign(sh.uniforms, patch.uniforms);
      const decl = Object.keys(patch.uniforms).map((u) => `uniform float ${u};\n`).join('');
      sh.fragmentShader = decl + sh.fragmentShader.replace(
        '#include <lights_fragment_begin>',
        THREE.ShaderChunk.lights_fragment_begin.replace(SPOT_LINE, `${SPOT_LINE}\n${[...patch.lines.values()].join('\n')}`),
      );
    };
    const base = m.customProgramCacheKey.bind(m);
    m.customProgramCacheKey = () => `${base()}|spot:${[...patch.lines.keys()].join(',')}`;
  }
  p.lines.set(key, line);
  Object.assign(p.uniforms, uniforms);
  m.needsUpdate = true;
}

/**
 * The garage sun's share on car materials (spot light 0 there: the only one casting shadows, so three sorts it
 * first). The garage sets it below 1 while it shows; anything else sets it back to 1, so the same patched
 * materials behave normally in races (where spot 0 is a headlight).
 */
export const sunOnCar = { value: 1 };

/**
 * Guard for the 'headlights' lines: headlights are the only spots with decay 1 in a race, so other spots (decay 2,
 * such as the Downtown start lights on the grid) keep their full strength on cars, coins and kickers.
 */
export const HEADLIGHT_ONLY = 'if ( spotLight.decay < 1.5 )';
