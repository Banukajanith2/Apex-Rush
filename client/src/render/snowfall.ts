import * as THREE from 'three';
import { createSample, Rng, sampleTrack, type Range, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';

/**
 * Falling snow on Frostpeak (improvements.md step 6). One `Points` draw: every flake has a fixed seed position in a
 * box; the vertex shader moves it (fall, wind, sway) and wraps it into the box round the camera, so the flakes are
 * anchored in the world (they don't move with the camera) and there is no JS per flake. Soft round sprites, faded near
 * the lens and towards the box edge. At night they light up in the headlights' cone ahead of the chase camera. No snow
 * falls under the gallery roof: the gallery is passed as a few boxes and flakes inside them are dropped.
 */

const BOX = new THREE.Vector3(56, 28, 56);
const MAX_SHELTERS = 8;

export interface Snowfall {
  update(time: number, cameraPos: THREE.Vector3): void;
  dispose(): void;
}

/** The gallery (or any covered range) as up to 8 boxes: centre, along-axis (x, z), half length, half width, roof top. */
function shelterBoxes(track: Track, ranges: Range[]): { c: THREE.Vector4[]; a: THREE.Vector4[] } {
  const S = createSample();
  const c: THREE.Vector4[] = [];
  const a: THREE.Vector4[] = [];
  for (const r of ranges) {
    const len = r.s1 - r.s0;
    const n = Math.min(MAX_SHELTERS - c.length, Math.max(1, Math.ceil(len / 40)));
    for (let i = 0; i < n; i++) {
      const s0 = r.s0 + (len * i) / n;
      const s1 = r.s0 + (len * (i + 1)) / n;
      sampleTrack(track, (s0 + s1) / 2 % track.length, S);
      const h = Math.hypot(S.tx, S.tz);
      // Roof top ~7.6 m over the road; the structure reaches ~2 m past each road edge.
      c.push(new THREE.Vector4(S.px, S.py, S.pz, S.py + 7.8));
      a.push(new THREE.Vector4(S.tx / h, S.tz / h, (s1 - s0) / 2 + 1.5, S.width / 2 + 2.2));
    }
  }
  while (c.length < MAX_SHELTERS) {
    c.push(new THREE.Vector4(0, -1e5, 0, -1e5));
    a.push(new THREE.Vector4(1, 0, 0, 0));
  }
  return { c, a };
}

export function buildSnowfall(scene: THREE.Scene, track: Track, sky: SkyStyle, quality: number, shelters: Range[]): Snowfall {
  // Count by quality (scenery 0.5 Low / 0.8 Medium / 1 High): 1.6k / 4k / 8k.
  const count = quality >= 1 ? 8000 : quality >= 0.8 ? 4000 : 1600;
  const rng = new Rng(9091);
  const seed = new Float32Array(count * 3);
  const extra = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    seed.set([rng.next() * BOX.x, rng.next() * BOX.y, rng.next() * BOX.z], i * 3);
    // Size (m), fall speed (m/s), sway phase, sway amount.
    extra.set([rng.range(0.04, 0.085), rng.range(0.8, 1.5), rng.range(0, 6.283), rng.range(0.15, 0.55)], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  geo.setAttribute('extra', new THREE.BufferAttribute(extra, 4));
  // Never culled: the wrap puts the flakes round the camera wherever it is.
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);

  const night = sky.lampsOn && !sky.sky;
  const dusk = sky.lampsOn && !!sky.sky;
  // Flake colour without headlights: a soft white by day, cooler and dimmer at dusk, faint blue at night.
  const base = night ? new THREE.Color(0.16, 0.19, 0.26) : dusk ? new THREE.Color(0.55, 0.55, 0.62) : new THREE.Color(0.92, 0.94, 0.98);
  const wrng = new Rng(Math.round(track.length) + 5);
  const wa = wrng.range(0, Math.PI * 2);
  const wind = new THREE.Vector2(Math.cos(wa), Math.sin(wa)).multiplyScalar(wrng.range(0.8, 2.0));
  const { c, a } = shelterBoxes(track, shelters);

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uCam: { value: new THREE.Vector3() },
      uBox: { value: BOX },
      uWind: { value: wind },
      uScale: { value: 600 },
      uBase: { value: base },
      uBeam: { value: night ? 1.6 : dusk ? 0.6 : 0 },
      uShelterC: { value: c },
      uShelterA: { value: a },
    },
    vertexShader: /* glsl */ `
      attribute vec4 extra;
      uniform float uTime;
      uniform vec3 uCam;
      uniform vec3 uBox;
      uniform vec2 uWind;
      uniform float uScale;
      uniform float uBeam;
      uniform vec4 uShelterC[${MAX_SHELTERS}];
      uniform vec4 uShelterA[${MAX_SHELTERS}];
      varying float vAlpha;
      varying float vLight;
      void main() {
        float t = uTime;
        vec3 p = position;
        p.y -= t * extra.y;
        p.xz += uWind * t * (0.7 + extra.y * 0.3);
        p.x += sin(t * 1.3 + extra.z) * extra.w;
        p.z += cos(t * 1.1 + extra.z * 1.7) * extra.w;
        // Wrap into the box round the camera (world-anchored cells).
        p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
        vec3 rel = p - uCam;
        float edge = max(abs(rel.x) / uBox.x, max(abs(rel.y) / uBox.y, abs(rel.z) / uBox.z)) * 2.0;
        vAlpha = 1.0 - smoothstep(0.65, 1.0, edge);
        // Under the gallery roof: none.
        for (int i = 0; i < ${MAX_SHELTERS}; i++) {
          vec4 sc = uShelterC[i];
          vec4 sa = uShelterA[i];
          vec2 d = p.xz - sc.xz;
          float al = dot(d, sa.xy);
          float ac = dot(d, vec2(-sa.y, sa.x));
          if (abs(al) < sa.z && abs(ac) < sa.w && p.y < sc.w && p.y > sc.y - 3.0) vAlpha = 0.0;
        }
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float dist = -mv.z;
        vAlpha *= smoothstep(0.6, 2.2, dist);
        // Headlights: a cone ahead of the chase camera, a little under its axis, reaching ~45 m.
        vec2 off = mv.xy / max(dist, 0.1) - vec2(0.0, -0.1);
        vLight = uBeam * (1.0 - smoothstep(0.08, 0.32, length(off * vec2(0.7, 1.4)))) * (1.0 - smoothstep(12.0, 45.0, dist)) * smoothstep(2.0, 5.0, dist);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, extra.x * uScale / max(dist, 0.1));
        // Tiny flakes far away: fade instead of shrinking below a pixel (no shimmer).
        vAlpha *= clamp(extra.x * uScale / max(dist, 0.1), 0.0, 1.0);
        if (vAlpha <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase;
      varying float vAlpha;
      varying float vLight;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r = dot(q, q);
        float a = (1.0 - smoothstep(0.25, 1.0, r)) * vAlpha;
        if (a < 0.01) discard;
        vec3 col = uBase + vec3(1.0, 0.97, 0.9) * vLight;
        gl_FragColor = vec4(col, a * min(1.0, 0.75 + vLight * 0.3));
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 2;
  const size = new THREE.Vector2();
  points.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(size);
    const cam = camera as THREE.PerspectiveCamera;
    mat.uniforms['uScale']!.value = (size.y / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2))) * cam.zoom;
  };
  scene.add(points);
  return {
    update(time, cameraPos) {
      mat.uniforms['uTime']!.value = time;
      (mat.uniforms['uCam']!.value as THREE.Vector3).copy(cameraPos);
    },
    dispose() {
      scene.remove(points);
      geo.dispose();
      mat.dispose();
    },
  };
}
