import * as THREE from 'three';
import { envTexture } from './envPack';

/**
 * Photo detail (Poly Haven CC0 scans, baked into public/env by scratch `detail.mjs`): a grey map normalised to a
 * mean of 0.5 multiplies the material's own colour, so the procedural textures keep their colours, paint lines and
 * wear and gain real grain. `worldDetail` places it triplanar in world space (barriers, deck, piers), so it never
 * stretches on odd uvs. The road has its own full photo material: `roadPhoto` below.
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
export const DETAIL_TEXTURES = ['detail-concrete.jpg', 'detail-castconcrete.jpg'];
export function preloadDetail(): void {
  for (const f of DETAIL_TEXTURES) detailTexture(f, false);
  for (const f of ROAD_TEXTURES) envTexture(f);
}

/**
 * Real asphalt on the road (ambientCG Asphalt031 + Asphalt022, CC0; files in public/env/road, baked by scratch
 * `bake/road.py`). The photo is the road surface, tiled at its real size (`TILE` m): its colour, normal map and
 * roughness. The procedural road texture stays on top for what a photo can't know: the lane paint (detected as
 * pixels much brighter than the theme's asphalt), tyre-polished bands, sealed patches and cracks (its tone relative to
 * the plain asphalt shades the photo). The photo is tinted to the theme's asphalt colour, so every track keeps its own
 * tone, and a large worn-patch layer (`MACRO` m) breaks up the tiling.
 */
const TILE = 2;
const MACRO = 8;
/** Linear mean of asphalt.jpg (all channels about equal) and of asphalt-r.jpg (0..1). */
const PHOTO_MEAN = 0.1887;
const ROUGH_MEAN = 0.524;
export const ROAD_TEXTURES = ['road/asphalt.jpg', 'road/asphalt-n.jpg', 'road/asphalt-r.jpg', 'road/macro.jpg'];

/** `lanes` = metres the road uv spans across, `vLen` = metres per unit of v along. */
export function roadPhoto(mat: THREE.MeshStandardMaterial, asphalt: number, lanes: number, vLen: number, wet: boolean): void {
  const col = envTexture('road/asphalt.jpg');
  const rough = detailTexture('road/asphalt-r.jpg', false);
  const macro = detailTexture('road/macro.jpg', false);
  const tile = new THREE.Vector2(lanes / TILE, Math.round(vLen / TILE));
  const nrm = detailTexture('road/asphalt-n.jpg', true).clone();
  nrm.repeat.copy(tile);
  nrm.wrapS = nrm.wrapT = THREE.RepeatWrapping;
  nrm.anisotropy = 8;
  nrm.needsUpdate = true;
  mat.normalMap = nrm;
  const ns = wet ? 0.4 : 1.3;
  mat.normalScale.set(ns, ns);
  mat.bumpMap = null;
  const base = new THREE.Color(asphalt); // linear (three's working colour space)
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.uniforms['rpCol'] = { value: col };
    sh.uniforms['rpRough'] = { value: rough };
    sh.uniforms['rpMacro'] = { value: macro };
    sh.uniforms['rpTile'] = { value: tile };
    sh.uniforms['rpMacroTile'] = { value: new THREE.Vector2(lanes / MACRO, Math.round(vLen / MACRO)) };
    sh.uniforms['rpBase'] = { value: new THREE.Vector3(base.r, base.g, base.b) };
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D rpCol; uniform sampler2D rpRough; uniform sampler2D rpMacro; uniform vec2 rpTile; uniform vec2 rpMacroTile; uniform vec3 rpBase;',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
          vec3 proc = diffuseColor.rgb;
          float baseL = dot(rpBase, LW);
          float procL = dot(proc, LW);
          // Paint: well above the plain asphalt (worn speckles fall back to asphalt).
          float paint = smoothstep(baseL * 2.2, baseL * 4.5, procL);
          // The procedural tone (bands, patches, cracks) shades the photo; its own fine grain is mostly ignored.
          float shade = clamp(mix(1.0, procL / baseL, 0.8), 0.45, 1.25);
          // The stones a little stronger than the photo: at chase-camera distance real contrast reads as flat grey.
          vec3 photo = max(vec3(0.0), 1.0 + (texture2D(rpCol, vMapUv * rpTile).rgb / ${PHOTO_MEAN.toFixed(4)} - 1.0) * 1.7);
          float m = 1.0 + (texture2D(rpMacro, vMapUv * rpMacroTile).r - 0.5) * 1.1;
          vec3 road = photo * rpBase * shade * m;
          // Paint takes the stones' relief in its colour too, a little.
          vec3 lines = proc * mix(1.0, dot(photo, LW), 0.35);
          diffuseColor.rgb = mix(road, lines, paint);
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * texture2D(rpRough, vMapUv * rpTile).g / ${ROUGH_MEAN.toFixed(3)}, 0.04, 1.0);`,
      );
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|roadPhoto';
  mat.needsUpdate = true;
}
