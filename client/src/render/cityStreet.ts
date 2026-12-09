import * as THREE from 'three';
import { envTexture } from './envPack';
import type { SkyStyle } from './themes';

/**
 * Downtown street level from photo scans (Poly Haven / ambientCG, CC0; baked by tools/citytex.py into
 * public/env/city/): concrete paving slabs, concrete kerbs and gutters, yellow tactile paving at the crossings, drain
 * grates in the gutter and manhole covers on the road. Geometry uvs are in metres divided by each scan's real size.
 */
export const PAVE_TILE = 1.8;
export const KERB_TILE = 2;
export const TACTILE_TILE = 1.2;
/** Kerb stones are 1 m long: a dark joint every metre along. */
const KERB_STONE = 1;

export const CITY_STREET_TEXTURES = [
  'city/pave-c.jpg', 'city/pave-n.jpg', 'city/pave-r.jpg',
  'city/pave2-c.jpg', 'city/pave2-n.jpg', 'city/pave2-r.jpg',
  'city/pave3-c.jpg', 'city/pave3-n.jpg', 'city/pave3-r.jpg',
  'city/kerb-c.jpg', 'city/kerb-n.jpg', 'city/kerb-r.jpg',
  'city/tactile-c.jpg', 'city/tactile-n.jpg', 'city/tactile-r.jpg',
  'city/grate.png', 'city/manhole.png',
];

/** Large soft patches (the road's worn-patch map, already loaded on every track) so the slabs don't repeat visibly. */
function addMacro(mat: THREE.MeshStandardMaterial, metresPerTile: number, size: number, strength: number, key: string): void {
  const macro = envTexture('road/macro.jpg');
  macro.colorSpace = THREE.NoColorSpace;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.uniforms['csMacro'] = { value: macro };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D csMacro;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        diffuseColor.rgb *= 1.0 + (texture2D(csMacro, vMapUv * ${(metresPerTile / size).toFixed(4)}).r - 0.5) * ${strength.toFixed(2)};`,
      );
  };
  const k = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => k() + '|' + key;
}

/** Night (no sky): the street has been rained on, a little glossier. */
const wetNight = (sky: SkyStyle): boolean => sky.lampsOn && !sky.sky;

/** Tint per paving (the scans are light and clean: a little city grime; the red grid tiles toned down). */
const PAVE_TINT: Record<string, number> = { pave: 0xd8d4cc, pave2: 0xc4bcb4, pave3: 0xd0ccc4 };

/** Pavement of one kind (districts lay their own: cityDistricts.ts); every scan is 1.8 m square. */
export function pavementMaterial(sky: SkyStyle, kind: 'pave' | 'pave2' | 'pave3' = 'pave'): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: envTexture(`city/${kind}-c.jpg`),
    normalMap: envTexture(`city/${kind}-n.jpg`),
    roughnessMap: envTexture(`city/${kind}-r.jpg`),
    roughness: wetNight(sky) ? 0.62 : 1,
    color: PAVE_TINT[kind],
    side: THREE.DoubleSide,
    envMapIntensity: 0.5,
  });
  addMacro(mat, PAVE_TILE, 7, 0.8, 'cityPave');
  return mat;
}

/**
 * Kerb stones, gutter and the pavement's cut edge, one mesh. The vertex colour shades each part (the gutter collects
 * dirt), and a joint every metre along breaks the kerb into stones.
 */
export function kerbMaterial(sky: SkyStyle): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: envTexture('city/kerb-c.jpg'),
    normalMap: envTexture('city/kerb-n.jpg'),
    roughnessMap: envTexture('city/kerb-r.jpg'),
    roughness: wetNight(sky) ? 0.6 : 1,
    // The scan is a near-white cast concrete: kerbs in a street are grey with grime.
    color: 0x9a9893,
    vertexColors: true,
    side: THREE.DoubleSide,
    envMapIntensity: 0.5,
  });
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      {
        // v runs along the street in tiles of ${KERB_TILE} m.
        float a = fract(vMapUv.y * ${(KERB_TILE / KERB_STONE).toFixed(3)});
        float w = fwidth(vMapUv.y * ${(KERB_TILE / KERB_STONE).toFixed(3)}) * 1.5 + 0.006;
        diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.0, w, a) * smoothstep(0.0, w, 1.0 - a));
      }`,
    );
  };
  addMacro(mat, KERB_TILE, 9, 0.6, 'cityKerb');
  return mat;
}

export function tactileMaterial(sky: SkyStyle): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: envTexture('city/tactile-c.jpg'),
    normalMap: envTexture('city/tactile-n.jpg'),
    roughnessMap: envTexture('city/tactile-r.jpg'),
    roughness: wetNight(sky) ? 0.6 : 1,
    // Weathered yellow, not new paint.
    color: 0xc8bfa8,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    envMapIntensity: 0.5,
  });
}

/** Cut-out decal (drain grate, manhole cover) lying on the road or the gutter. */
export function decalMaterial(file: string, metal: number, rough: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: envTexture(file),
    alphaTest: 0.5,
    metalness: metal,
    roughness: rough,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
    envMapIntensity: 0.6,
  });
}
