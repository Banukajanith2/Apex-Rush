import * as THREE from 'three';

/**
 * Extra lines run for every spot light inside a material's light loop, right after the light is read
 * (`directLight` is in scope, `UNROLLED_LOOP_INDEX` is the light's index). Several features add lines to the
 * same material (night headlights dimmed on car bodies, the garage sun tamed on cars), so they all go through
 * this one patch: two separate patches would each replace the light chunk and the second would find nothing.
 */
const SPOT_LINE = 'getSpotLightInfo( spotLight, geometryPosition, directLight );';
const DIR_LINE = 'getDirectionalLightInfo( directionalLight, directLight );';

interface SpotPatch {
  lines: Map<string, string>;
  /** Lines run after each directional light (the sun) is read, like `lines` for spot lights. */
  dirLines: Map<string, string>;
  uniforms: Record<string, THREE.IUniform>;
}

export function addSpotLine(m: THREE.Material, key: string, line: string, uniforms: Record<string, THREE.IUniform> = {}, dir = false): void {
  if (!(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;
  let p = m.userData.spotPatch as SpotPatch | undefined;
  if (p?.lines.has(key) || p?.dirLines.has(key)) return;
  if (!p) {
    const patch: SpotPatch = { lines: new Map(), dirLines: new Map(), uniforms: {} };
    p = patch;
    m.userData.spotPatch = patch;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      Object.assign(sh.uniforms, patch.uniforms);
      const decl = Object.keys(patch.uniforms).map((u) => `uniform float ${u};\n`).join('');
      sh.fragmentShader = decl + sh.fragmentShader.replace(
        '#include <lights_fragment_begin>',
        THREE.ShaderChunk.lights_fragment_begin
          .replace(SPOT_LINE, `${SPOT_LINE}\n${[...patch.lines.values()].join('\n')}`)
          .replace(DIR_LINE, `${DIR_LINE}\n${[...patch.dirLines.values()].join('\n')}`),
      );
    };
    const base = m.customProgramCacheKey.bind(m);
    m.customProgramCacheKey = () => `${base()}|spot:${[...patch.lines.keys()].join(',')}|dir:${[...patch.dirLines.keys()].join(',')}`;
  }
  (dir ? p.dirLines : p.lines).set(key, line);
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
 * The race sun's share on car bodies (directional lights). Races set it below 1 (RaceController) and put it back to 1
 * when they end, so the garage and lobby lights (also directional) stay at full strength on the same materials.
 */
export const sunOnCars = { value: 1 };

/**
 * Guard for the 'headlights' lines: headlights are the only spots with decay 1 in a race, so other spots (decay 2,
 * such as the Downtown start lights on the grid) keep their full strength on cars, coins and kickers.
 */
export const HEADLIGHT_ONLY = 'if ( spotLight.decay < 1.5 )';
