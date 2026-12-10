import * as THREE from 'three';
import { createSample, Rng, sampleTrack, type Range, type Track } from '@apex/shared';
import { envTexture } from './envPack';
import type { SkyStyle } from './themes';

/**
 * Falling snow on Frostpeak (improvements.md step 6). One `Points` draw: every flake has a fixed seed position in a
 * box; the vertex shader moves it (fall, wind, sway) and wraps it into the box round the camera, so the flakes are
 * anchored in the world (they don't move with the camera) and there is no JS per flake. Each flake is one of the
 * photographed snow crystals from kayacutt's "Snow House" (CC-BY, `winter/flakes.png`, a 2x2 atlas), turned and
 * slowly spinning; flakes too small on screen to show their shape fade to a soft dot (no shimmer). Faded near the
 * lens and towards the box edge. At night they light up in the headlights' cone ahead of the chase camera. With the
 * Christmas decorations a second layer of small warm-gold glowing dots falls with the snow (as in that model). No
 * snow falls under the gallery roof: the gallery is passed as a few boxes and flakes inside them are dropped.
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

export function buildSnowfall(
  scene: THREE.Scene,
  track: Track,
  sky: SkyStyle,
  quality: number,
  shelters: Range[],
  festive = false,
): Snowfall {
  const night = sky.lampsOn && !sky.sky;
  const dusk = sky.lampsOn && !!sky.sky;
  // Flake colour without headlights: a soft white by day, cooler and dimmer at dusk, faint blue at night.
  const base = night ? new THREE.Color(0.2, 0.24, 0.32) : dusk ? new THREE.Color(0.62, 0.62, 0.7) : new THREE.Color(1.0, 1.02, 1.06);
  const wrng = new Rng(Math.round(track.length) + 5);
  const wa = wrng.range(0, Math.PI * 2);
  const wind = new THREE.Vector2(Math.cos(wa), Math.sin(wa)).multiplyScalar(wrng.range(0.8, 2.0));
  const { c, a } = shelterBoxes(track, shelters);
  const atlas = envTexture('winter/flakes.png');
  atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping;

  const layers: { points: THREE.Points; geo: THREE.BufferGeometry; mat: THREE.ShaderMaterial }[] = [];
  const scale = { value: 600 };
  const time = { value: 0 };
  const cam = { value: new THREE.Vector3() };

  /** One layer: count flakes of size [s0, s1] m; glow = the Christmas dots (additive, no texture). */
  const layer = (count: number, s0: number, s1: number, glow: boolean, rngSeed: number): void => {
    const rng = new Rng(rngSeed);
    const seed = new Float32Array(count * 3);
    const extra = new Float32Array(count * 4);
    const look = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      seed.set([rng.next() * BOX.x, rng.next() * BOX.y, rng.next() * BOX.z], i * 3);
      // Size (m), fall speed (m/s), sway phase, sway amount.
      extra.set([rng.range(s0, s1), rng.range(0.8, 1.5), rng.range(0, 6.283), rng.range(0.15, 0.55)], i * 4);
      // Crystal tile (0-3), start angle, spin (rad/s; the dots use it as a twinkle rate).
      look.set([rng.int(4), rng.range(0, 6.283), rng.range(-1.2, 1.2)], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(seed, 3));
    geo.setAttribute('extra', new THREE.BufferAttribute(extra, 4));
    geo.setAttribute('look', new THREE.BufferAttribute(look, 3));
    // Never culled: the wrap puts the flakes round the camera wherever it is.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
      defines: glow ? { GLOW: '' } : {},
      uniforms: {
        uTime: time,
        uCam: cam,
        uBox: { value: BOX },
        uWind: { value: wind },
        uScale: scale,
        uBase: { value: base },
        uBeam: { value: night ? 1.6 : dusk ? 0.6 : 0 },
        // The dots: faint by day, brighter at dusk, glowing at night (bloom).
        uGlow: { value: night ? 6.0 : dusk ? 3.5 : 1.6 },
        uAtlas: { value: atlas },
        uShelterC: { value: c },
        uShelterA: { value: a },
      },
      vertexShader: /* glsl */ `
        attribute vec4 extra;
        attribute vec3 look;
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
        varying float vPx;
        varying vec3 vLook;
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
          float px = extra.x * uScale / max(dist, 0.1);
          #ifdef GLOW
            // Glowing dots stay at least 4 px (a light reads even when tiny); fade with distance instead.
            gl_PointSize = max(4.0, px * 4.0);
            vAlpha *= 1.0 - smoothstep(24.0, 34.0, dist);
          #else
            gl_PointSize = max(1.0, px);
            // Tiny flakes far away: fade instead of shrinking below a pixel (no shimmer).
            vAlpha *= clamp(px, 0.0, 1.0);
          #endif
          vPx = px;
          vLook = vec3(look.x, look.y + look.z * t, look.z * t * 3.0 + extra.z);
          if (vAlpha <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uBase;
        uniform float uGlow;
        uniform sampler2D uAtlas;
        varying float vAlpha;
        varying float vLight;
        varying float vPx;
        varying vec3 vLook;
        void main() {
          vec2 q = gl_PointCoord * 2.0 - 1.0;
          float r = dot(q, q);
          #ifdef GLOW
            // A hot core with a soft falloff, twinkling.
            float a = exp(-r * 5.0) * vAlpha * (0.65 + 0.35 * sin(vLook.z));
            if (a < 0.004) discard;
            gl_FragColor = vec4(vec3(1.0, 0.78, 0.3) * uGlow * a, 1.0);
          #else
            // The crystal: rotate the point's square, pick the tile.
            float ca = cos(vLook.y), sa = sin(vLook.y);
            vec2 rq = vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y) * 0.5 + 0.5;
            float tile = floor(vLook.x + 0.5);
            vec2 uv = (rq + vec2(mod(tile, 2.0), floor(tile / 2.0))) * 0.5;
            vec4 tex = (rq.x > 0.0 && rq.x < 1.0 && rq.y > 0.0 && rq.y < 1.0) ? texture2D(uAtlas, uv) : vec4(0.0);
            // Under ~4 px the shape can't show: a soft dot instead.
            float shape = smoothstep(2.5, 6.0, vPx);
            float soft = (1.0 - smoothstep(0.2, 1.0, r)) * 0.75;
            float a = mix(soft, min(1.0, tex.a * 1.25), shape) * vAlpha;
            if (a < 0.01) discard;
            vec3 crystal = mix(vec3(1.0), tex.rgb * 1.15, shape);
            vec3 col = crystal * (uBase + vec3(1.0, 0.97, 0.9) * vLight);
            gl_FragColor = vec4(col, a * min(1.0, 0.8 + vLight * 0.3));
          #endif
        }`,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = 2;
    scene.add(points);
    layers.push({ points, geo, mat });
  };

  // Count by quality (scenery 0.5 Low / 0.8 Medium / 1 High). Sizes like the model's crystals (4-15 cm).
  layer(quality >= 1 ? 7000 : quality >= 0.8 ? 3600 : 1500, 0.05, 0.13, false, 9091);
  if (festive) layer(quality >= 1 ? 3000 : quality >= 0.8 ? 1800 : 800, 0.01, 0.02, true, 4471);

  const size = new THREE.Vector2();
  layers[0]!.points.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(size);
    const pc = camera as THREE.PerspectiveCamera;
    scale.value = (size.y / (2 * Math.tan(THREE.MathUtils.degToRad(pc.fov) / 2))) * pc.zoom;
  };
  return {
    update(t, cameraPos) {
      time.value = t;
      cam.value.copy(cameraPos);
    },
    dispose() {
      for (const l of layers) {
        scene.remove(l.points);
        l.geo.dispose();
        l.mat.dispose();
      }
    },
  };
}
