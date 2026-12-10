import * as THREE from 'three';
import { envTexture } from './envPack';

/**
 * Frostpeak's ground (terrain biome 'winter'): fresh snow (two scales), wind-packed snow in broad cold-blue patches,
 * snow over dirt (slush) along the road edge and on the woods floor, grey rock on steep ground with snow kept on its
 * ledges, and rock bands breaking up the high slopes. Same attributes as the valley ground: aux.x = slush (0..1, set
 * by the terrain from the road distance and the woods), aux.y = slow noise.
 * Low: one snow scale, no normal maps (the canyon and valley do the same).
 */
export function winterGroundMaterial(low: boolean): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, envMapIntensity: 0.45 });
  if (low) mat.defines = { TERRAIN_LOW: '' };
  const t = (f: string): { value: THREE.Texture } => ({ value: envTexture(f) });
  const uniforms = {
    tSnow: t('winter/ground-snow.jpg'),
    nSnow: t('winter/ground-snow-n.jpg'),
    tSlush: t('winter/ground-slush.jpg'),
    nSlush: t('winter/ground-slush-n.jpg'),
    tCliff: t('ground-cliff.jpg'),
    nCliff: t('ground-cliff-n.jpg'),
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aux;\nvarying vec3 vTW;\nvarying vec3 vTN;\nvarying vec2 vAux;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTW = (modelMatrix * vec4(position, 1.0)).xyz;\nvTN = normalize(mat3(modelMatrix) * normal);\nvAux = aux;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform sampler2D tSnow, nSnow, tSlush, nSlush, tCliff, nCliff;
        varying vec3 vTW; varying vec3 vTN; varying vec2 vAux;
        vec3 gN; float gRough;
        // Explicit gradients: layers are sampled only where they show (branches).
        vec4 tg(sampler2D s, vec2 uv, vec2 dx, vec2 dy) { return textureGrad(s, uv, dx, dy); }
        vec3 ng(sampler2D s, vec2 uv, vec2 dx, vec2 dy) { return textureGrad(s, uv, dx, dy).xyz * 2.0 - 1.0; }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        {
          vec3 N = normalize(vTN);
          vec3 dX = dFdx(vTW);
          vec3 dY = dFdy(vTW);
          float dist = length(vTW - cameraPosition);
          #ifdef TERRAIN_LOW
          float detail = 0.0;
          #else
          float detail = 1.0 - smoothstep(200.0, 1200.0, dist);
          #endif
          vec2 p = vTW.xz;
          float n = vAux.y;
          // Snow holds on slopes up to ~40 degrees; past that the rock shows. Bands of rock across the high slopes.
          float band = smoothstep(0.62, 0.8, sin(vTW.y / 31.0 + n * 14.0 + sin(vTW.x / 170.0) * 2.0) * 0.5 + 0.5) * smoothstep(0.45, 0.65, n) * smoothstep(60.0, 160.0, vTW.y) * smoothstep(0.93, 0.8, N.y);
          float steep = max(smoothstep(0.76, 0.6, N.y + (n - 0.5) * 0.12), band * 0.85);
          float slush = vAux.x * (1.0 - steep);
          // Fresh snow, a second scale against the repeat, then broad wind-packed patches (smoother, colder).
          vec3 col = tg(tSnow, p / 7.0, dX.xz / 7.0, dY.xz / 7.0).rgb;
          #ifndef TERRAIN_LOW
          col = mix(col, tg(tSnow, p / 31.0 + 0.41, dX.xz / 31.0, dY.xz / 31.0).rgb, 0.5);
          #endif
          float packed = smoothstep(0.42, 0.62, n);
          col *= mix(vec3(1.62, 1.66, 1.72), vec3(1.4, 1.5, 1.66), packed);
          vec3 nn = vec3(0.0, 0.0, 1.0);
          if (detail > 0.01) nn = ng(nSnow, p / 7.0, dX.xz / 7.0, dY.xz / 7.0) * vec3(1.0 - packed * 0.6, 1.0 - packed * 0.6, 1.0);
          if (slush > 0.01) {
            vec3 sc = tg(tSlush, p / 5.0, dX.xz / 5.0, dY.xz / 5.0).rgb * vec3(1.18, 1.18, 1.2);
            col = mix(col, sc, slush);
            if (detail > 0.01) nn = mix(nn, ng(nSlush, p / 5.0, dX.xz / 5.0, dY.xz / 5.0), slush);
          }
          vec3 nWorld = N + detail * 0.8 * (1.0 - steep) * vec3(nn.x, 0.0, -nn.y);
          if (steep > 0.01) {
            // Rock: projected along x and z so steep faces are not smeared; grey granite.
            vec2 wxz = abs(N.xz) + 0.001; wxz /= (wxz.x + wxz.y);
            vec2 ua = vTW.zy / 29.0, ub = vTW.xy / 29.0;
            vec2 uax = dX.zy / 29.0, uay = dY.zy / 29.0, ubx = dX.xy / 29.0, uby = dY.xy / 29.0;
            vec3 rock = vec3(0.0);
            if (wxz.x > 0.05) {
              rock += tg(tCliff, ua, uax, uay).rgb * wxz.x;
              #ifndef TERRAIN_LOW
              if (detail > 0.01) { vec3 c = ng(nCliff, ua, uax, uay); nWorld += detail * 0.9 * steep * wxz.x * vec3(0.0, c.y, c.x); }
              #endif
            }
            if (wxz.y > 0.05) {
              rock += tg(tCliff, ub, ubx, uby).rgb * wxz.y;
              #ifndef TERRAIN_LOW
              if (detail > 0.01) { vec3 c = ng(nCliff, ub, ubx, uby); nWorld += detail * 0.9 * steep * wxz.y * vec3(c.x, c.y, 0.0); }
              #endif
            }
            // Far off the texture's repeats line up into stripes across whole faces: fade to its mean grey.
            rock = mix(rock, vec3(0.3), smoothstep(250.0, 900.0, dist));
            float rl = dot(rock, vec3(0.299, 0.587, 0.114));
            rock = mix(vec3(rl), rock, 0.25) * vec3(0.92, 0.95, 1.0) * (0.7 + n * 0.45);
            // Snow stays on the rock's ledges (the faces that still look up).
            float ledge = smoothstep(0.35, 0.65, N.y + (rl - 0.35) * 0.8) * 0.75;
            col = mix(col, mix(rock, col, ledge), steep);
          }
          gN = normalize(nWorld);
          gRough = mix(0.82, 0.9, slush) + steep * 0.06;
          diffuseColor.rgb *= col;
        }`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);');
  };
  return mat;
}

/**
 * Frostpeak's frozen lake (replaces the valley's water): pale blue ice with the photo's cracked plates on top, two
 * layers of cracks and trapped bubbles seen through it (parallax: sampled where the view ray reaches 0.35 m and 0.9 m
 * down, fading with distance and depth), glossy where the wind swept it, matte snow drifts in patches and a few
 * pressure ridges (snowy lines). No real transparency. Low: one layer under the surface.
 */
export function iceMaterial(night: boolean, low: boolean): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0, envMapIntensity: night ? 0.55 : 0.6 });
  if (low) mat.defines = { ICE_LOW: '' };
  const t = (f: string): { value: THREE.Texture } => ({ value: envTexture(f) });
  const uniforms = { tIce: t('winter/ice.jpg'), nIce: t('winter/ice-n.jpg'), mIce: t('winter/ice-m.jpg') };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vIW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvIW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform sampler2D tIce, nIce, mIce;
        varying vec3 vIW;
        float iRough; vec3 iN;
        float iHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        float iNoise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(iHash(i), iHash(i + vec2(1, 0)), u.x), mix(iHash(i + vec2(0, 1)), iHash(i + vec2(1, 1)), u.x), u.y);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        {
          vec2 p = vIW.xz;
          vec3 V = normalize(cameraPosition - vIW);
          float dist = length(cameraPosition - vIW);
          float near = 1.0 - smoothstep(60.0, 700.0, dist);
          // Where the view ray is after sinking h metres into the ice.
          vec2 dive = -V.xz / max(V.y, 0.12);
          vec3 surf = texture2D(tIce, p / 5.0).rgb;
          vec3 col = surf * vec3(0.85, 1.1, 1.35) + vec3(0.015, 0.035, 0.06);
          float c0 = texture2D(mIce, p / 5.0).r;
          col = mix(col, vec3(0.82, 0.9, 0.96), c0 * 0.35 * near);
          #ifndef ICE_LOW
          float c1 = texture2D(mIce, (p + dive * 0.35) / 5.0 + 0.31).r;
          col += vec3(0.55, 0.7, 0.8) * c1 * 0.3 * near;
          #endif
          float web = texture2D(mIce, (p + dive * 0.9) / 8.0 + 0.57).g;
          col += vec3(0.45, 0.62, 0.75) * web * 0.22 * near;
          // Broad patches: snow drifts on top, wind-swept bare ice (glossy) between them.
          float n = iNoise(p / 70.0) * 0.65 + iNoise(p / 19.0) * 0.35;
          float drift = smoothstep(0.66, 0.8, n);
          float swept = 1.0 - smoothstep(0.3, 0.5, n);
          // Pressure ridges: long snowy lines where plates pushed together.
          float r = abs(iNoise(p / 340.0 + 4.1) - 0.5);
          float ridge = (1.0 - smoothstep(0.003, 0.012, r)) * 0.85;
          float snow = max(drift, ridge);
          col = mix(col, vec3(0.86, 0.9, 0.95) * (0.92 + n * 0.12), snow);
          iRough = mix(mix(0.22, 0.07, swept), 0.88, snow);
          vec3 tn = texture2D(nIce, p / 5.0).xyz * 2.0 - 1.0;
          iN = normalize(vec3(0.0, 1.0, 0.0) + vec3(tn.x, 0.0, -tn.y) * 0.35 * near * (1.0 - snow));
          diffuseColor.rgb *= col;
        }`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = iRough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(iN, 0.0)).xyz);');
  };
  return mat;
}
