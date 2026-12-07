import * as THREE from 'three';
import { envTexture } from './envPack';

/**
 * Photo detail (Poly Haven CC0 scans, baked into public/env by scratch `detail.mjs`): a grey map normalised to a
 * mean of 0.5 multiplies the material's own colour, so the procedural textures keep their colours, paint lines and
 * wear and gain real aggregate grain; the scan's normal map adds the relief. Two ways to place it:
 * - `uvDetail`: in the material's uv space (the road: u across, v along), scaled to the scan's real size.
 * - `worldDetail`: triplanar in world space (barriers, deck, piers), so it never stretches on odd uvs.
 */
const cache = new Map<string, THREE.Texture>();
function detailTexture(file: string, normal: boolean): THREE.Texture {
  let t = cache.get(file);
  if (!t) {
    t = envTexture(file);
    // Data, not colour: no sRGB decode (the env loader marks everything without -n as sRGB).
    if (!normal) t.colorSpace = THREE.NoColorSpace;
    cache.set(file, t);
  }
  return t;
}

/** Road-style detail: tiles `scale` times over the material's uv range; the normal map replaces any bump map. */
export function uvDetail(mat: THREE.MeshStandardMaterial, name: string, scale: [number, number], strength: number, normalScale: number): void {
  const detail = detailTexture(`${name}.jpg`, false);
  // A clone so this material's repeat doesn't change the shared texture.
  const nrm = detailTexture(`${name}-n.jpg`, true).clone();
  nrm.repeat.set(scale[0], scale[1]);
  nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping;
  nrm.needsUpdate = true;
  mat.normalMap = nrm;
  mat.normalScale.set(normalScale, normalScale);
  mat.bumpMap = null;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.uniforms['detailMap'] = { value: detail };
    sh.uniforms['detailScale'] = { value: new THREE.Vector2(scale[0], scale[1]) };
    sh.uniforms['detailStrength'] = { value: strength };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D detailMap; uniform vec2 detailScale; uniform float detailStrength;')
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\n  diffuseColor.rgb *= max(0.0, 1.0 + (texture2D(detailMap, vMapUv * detailScale).r * 2.0 - 1.0) * detailStrength);',
      );
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|uvDetail';
  mat.needsUpdate = true;
}

/** Triplanar detail in world space; `size` = metres per tile. Albedo only (no normal map: the uvs don't fit it). */
export function worldDetail(mat: THREE.MeshStandardMaterial, name: string, size: number, strength: number): void {
  const detail = detailTexture(`${name}.jpg`, false);
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.uniforms['wdMap'] = { value: detail };
    sh.uniforms['wdSize'] = { value: size };
    sh.uniforms['wdStrength'] = { value: strength };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWdPos; varying vec3 vWdN;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 wdP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wdP = instanceMatrix * wdP;
        #endif
        vWdPos = (modelMatrix * wdP).xyz;
        vWdN = normalize(mat3(modelMatrix) * objectNormal);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D wdMap; uniform float wdSize; uniform float wdStrength; varying vec3 vWdPos; varying vec3 vWdN;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          vec3 w = pow(abs(normalize(vWdN)), vec3(4.0));
          w /= (w.x + w.y + w.z);
          vec3 q = vWdPos / wdSize;
          float d = texture2D(wdMap, q.zy).r * w.x + texture2D(wdMap, q.xz).r * w.y + texture2D(wdMap, q.xy).r * w.z;
          diffuseColor.rgb *= max(0.0, 1.0 + (d * 2.0 - 1.0) * wdStrength);
        }`,
      );
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|worldDetail';
  mat.needsUpdate = true;
}

/** Starts loading the detail maps (title screen), like the terrain textures. */
export const DETAIL_TEXTURES = ['detail-asphalt.jpg', 'detail-asphalt-n.jpg', 'detail-concrete.jpg', 'detail-castconcrete.jpg'];
export function preloadDetail(): void {
  for (const f of DETAIL_TEXTURES) detailTexture(f, f.endsWith('-n.jpg'));
}
