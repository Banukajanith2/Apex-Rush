import * as THREE from 'three';

/**
 * Snow on the cars (Frostpeak only, races only: not the garage or the lobby). The paint material (one per car, it
 * carries the car's own livery) gets snow on the panels that face up (roof, bonnet, boot deck, spoiler top), as big
 * lumps from noise in the car's own frame (so they ride with the car), shaded at the rims, with no clearcoat or metal
 * under them. Two layers (user, 2026-12-11), each at its own random places:
 * - packed: lumps that never blow off, even at full speed;
 * - loose: what the car starts with. Over ~150 km/h the wind takes it off lump by lump, faster the further over;
 *   under it snow settles back at the mirrored rate (as fast at 120 km/h as it blows off at 180), out in the open
 *   only (not under the gallery roof). Once it has all blown off, the next snow lands at new places.
 */
export interface CarSnow {
  /** The loose layer (1 = as at the start, full). */
  amount: { value: number };
  /** Blows snow off a car going at speed v (m/s) for dt seconds, or lets it settle when slower and not sheltered. */
  blow(v: number, dt: number, sheltered: boolean): void;
}

/** Share of the flat panels each layer covers when full. */
const PACKED_SHARE = 0.35;
const LOOSE_SHARE = 0.55;
/** The line (m/s, 150 km/h): snow blows off above it and settles below it. */
const SETTLE_V = 150 / 3.6;
/** Change a second per m/s away from the line, and the most it gets (5% a second: ~20 s from bare to full). */
const RATE_PER_MS = 0.0033;
const RATE_MAX = 0.05;

const randomOffset = (v: THREE.Vector4): THREE.Vector4 => v.set(Math.random() * 97, Math.random() * 97, Math.random() * 97, v.w);

export function addCarSnow(paint: THREE.MeshPhysicalMaterial): CarSnow {
  const amount = { value: 1 };
  // Per layer: noise offset (xyz) and level (w).
  const layers = [new THREE.Vector4(), new THREE.Vector4()].map(randomOffset);
  const uLayers = { value: layers };
  const sync = (): void => {
    layers[0]!.w = PACKED_SHARE;
    layers[1]!.w = LOOSE_SHARE * amount.value;
  };
  sync();
  const prev = paint.onBeforeCompile;
  paint.onBeforeCompile = (sh, r) => {
    prev.call(paint, sh, r);
    sh.uniforms['uSnowLayers'] = uLayers;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCarP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCarP = transformed;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uSnowLayers[2];\nvarying vec3 vCarP;\nfloat carSnow = 0.0;\n' + NOISE)
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
        {
          float up = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          float fine = csNoise(vCarP * 5.0 + 7.1);
          float cover = smoothstep(0.74, 0.88, up + (fine - 0.5) * 0.18);
          // Lumps only (user: no dust-like specks): big smooth shapes. Each layer has its own noise; the lumps it keeps
          // are the ones whose value is over 1 - level, so they shrink away one by one as the level falls.
          float stay = 0.0, body = 0.0;
          for (int i = 0; i < 2; i++) {
            vec4 L = uSnowLayers[i];
            if (L.w <= 0.001) continue;
            float keep = csNoise(vCarP * 1.4 + L.xyz) * 0.75 + csNoise(vCarP * 5.0 + L.zxy * 1.7) * 0.25;
            stay = max(stay, smoothstep(1.0 - L.w, 1.0 - L.w + 0.025, keep));
            body = max(body, smoothstep(1.0 - L.w + 0.02, 1.0 - L.w + 0.12, keep));
          }
          carSnow = cover * stay;
          // A lump has some thickness: its rim is a little shaded, the middle bright.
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
  paint.customProgramCacheKey = () => base() + '|carsnow2';
  paint.needsUpdate = true;
  return {
    amount,
    blow(v, dt, sheltered) {
      // The same rate both ways, by how far the speed is from the line.
      const rate = Math.min(RATE_MAX, Math.abs(v - SETTLE_V) * RATE_PER_MS) * dt;
      if (v > SETTLE_V) amount.value = Math.max(0, amount.value - rate);
      else if (!sheltered) {
        if (amount.value <= 0) randomOffset(layers[1]!);
        amount.value = Math.min(1, amount.value + rate);
      }
      sync();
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
