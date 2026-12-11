import * as THREE from 'three';
import { MAX_SNOW_LAMPS, type SnowLamps } from './snowLight';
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
 * snow falls under the gallery roof: the gallery is passed as a few boxes and flakes inside them are dropped (the
 * last 3 m at each mouth stay open: snow blows in there).
 *
 * Speed: each flake's motion relative to the camera over a short exposure (`EXPOSURE`) is projected to the screen;
 * the point sprite grows to cover that path and draws a soft streak along it (a crystal when slow).
 * Lamps: road lamps, porch lamps and the gallery mouths register as `SnowLight`s; each frame the nearest
 * `MAX_LAMPS` to the camera light up the flakes round them in their colour.
 */

const BOX = new THREE.Vector3(56, 28, 56);
const MAX_SHELTERS = 8;
const MAX_LAMPS = MAX_SNOW_LAMPS;
/** Shutter time for the streaks (s): a 1/50 s exposure. */
const EXPOSURE = 0.02;
/** Longest streak on screen (drawing-buffer px): keeps the fill cost bounded at top speed. */
const MAX_STREAK = 56;
/** Open snow at each gallery mouth (m inside the roof). */
const MOUTH_OPEN = 3;

/** A light the flakes catch: position, colour x strength, reach (m). */
export interface SnowLight {
  pos: THREE.Vector3;
  color: THREE.Color;
  radius: number;
}

export interface Snowfall {
  update(time: number, cameraPos: THREE.Vector3): void;
  /** More lights (e.g. built after the snow). */
  addLights(lights: SnowLight[]): void;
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
      // The two end pieces stop MOUTH_OPEN inside the mouths; inner joins overlap a little.
      const s0 = r.s0 + (len * i) / n + (i === 0 ? MOUTH_OPEN : -0.75);
      const s1 = r.s0 + (len * (i + 1)) / n - (i === n - 1 ? MOUTH_OPEN : -0.75);
      sampleTrack(track, (s0 + s1) / 2 % track.length, S);
      const h = Math.hypot(S.tx, S.tz);
      // Roof top ~7.6 m over the road; the structure reaches ~2 m past each road edge.
      c.push(new THREE.Vector4(S.px, S.py, S.pz, S.py + 7.8));
      a.push(new THREE.Vector4(S.tx / h, S.tz / h, (s1 - s0) / 2, S.width / 2 + 2.2));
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
  /** Shared with the snow ground (snowLight.ts): this fills the nearest lamps in it. */
  lamps?: SnowLamps,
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
  const vel = { value: new THREE.Vector3() };
  // Share of the flakes shown: all when slow, ~30% at top speed (user: "too much when speeding up"). Each client
  // uses its own camera's speed, so in multiplayer every player sees snow for their own speed.
  const keep = { value: 1 };
  const res = { value: new THREE.Vector2(1600, 900) };
  const lampP = lamps?.p ?? { value: Array.from({ length: MAX_LAMPS }, () => new THREE.Vector4(0, -1e5, 0, 1)) };
  const lampC = lamps?.c ?? { value: Array.from({ length: MAX_LAMPS }, () => new THREE.Color(0, 0, 0)) };
  const lights: SnowLight[] = [];
  const time = { value: 0 };
  const cam = { value: new THREE.Vector3() };

  /** One layer: count flakes of size [s0, s1] m; glow = the Christmas dots (additive, no texture). */
  const layer = (count: number, s0: number, s1: number, glow: boolean, rngSeed: number, box = BOX, fade = new THREE.Vector4(0.6, 2.2, 1e5, 1e5), amt = 1): void => {
    const rng = new Rng(rngSeed);
    const seed = new Float32Array(count * 3);
    const extra = new Float32Array(count * 4);
    const look = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      seed.set([rng.next() * box.x, rng.next() * box.y, rng.next() * box.z], i * 3);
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
        uBox: { value: box },
        uFade: { value: fade },
        uKeep: keep,
        uAmt: { value: amt },
        uWind: { value: wind },
        uScale: scale,
        uBase: { value: base },
        uBeam: { value: night ? 1.6 : dusk ? 0.6 : 0 },
        // The dots: faint by day, brighter at dusk, glowing at night (bloom).
        uGlow: { value: night ? 4.5 : dusk ? 2.6 : 1.2 },
        uAtlas: { value: atlas },
        uShelterC: { value: c },
        uShelterA: { value: a },
        uVel: vel,
        uRes: res,
        uLampP: lampP,
        uLampC: lampC,
      },
      vertexShader: /* glsl */ `
        attribute vec4 extra;
        attribute vec3 look;
        uniform float uTime;
        uniform vec3 uCam;
        uniform vec3 uBox;
        uniform vec4 uFade;
        uniform float uKeep;
        uniform float uAmt;
        uniform vec2 uWind;
        uniform float uScale;
        uniform float uBeam;
        uniform vec3 uVel;
        uniform vec2 uRes;
        uniform vec4 uShelterC[${MAX_SHELTERS}];
        uniform vec4 uShelterA[${MAX_SHELTERS}];
        uniform vec4 uLampP[${MAX_LAMPS}];
        uniform vec3 uLampC[${MAX_LAMPS}];
        varying float vAlpha;
        varying vec3 vLight;
        varying float vPx;
        varying float vSize;
        varying vec2 vStreak;
        varying vec3 vLook;
        void main() {
          float t = uTime;
          vec3 p = position;
          p.y -= t * extra.y;
          vec2 drift = uWind * (0.7 + extra.y * 0.3);
          p.xz += drift * t;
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
          // This layer's distance band (the far layers fade in where the nearer ones fade out).
          vAlpha *= smoothstep(uFade.x, uFade.y, dist) * (1.0 - smoothstep(uFade.z, uFade.w, dist)) * uAmt;
          // Fewer flakes at speed (user): each flake has a fixed rank (its sway phase); the highest go first, softly.
          vAlpha *= 1.0 - smoothstep(uKeep - 0.06, uKeep, extra.z / 6.2832);
          // Headlights: a cone ahead of the chase camera, a little under its axis, reaching ~45 m.
          vec2 off = mv.xy / max(dist, 0.1) - vec2(0.0, -0.1);
          float beam = uBeam * (1.0 - smoothstep(0.08, 0.32, length(off * vec2(0.7, 1.4)))) * (1.0 - smoothstep(12.0, 45.0, dist)) * smoothstep(2.0, 5.0, dist);
          vLight = vec3(1.0, 0.97, 0.9) * beam;
          // Lamps: brightest under the head, a little above it.
          for (int i = 0; i < ${MAX_LAMPS}; i++) {
            vec4 lp = uLampP[i];
            vec3 d = p - lp.xyz;
            float f = 1.0 - smoothstep(0.0, lp.w, length(d * vec3(1.0, 0.7, 1.0)));
            vLight += uLampC[i] * f * f * (d.y < 0.0 ? 1.0 : 0.35);
          }
          // Where the flake was EXPOSURE ago, relative to the camera: the streak runs from there to here.
          vec3 v = vec3(drift.x, -extra.y, drift.y) - uVel;
          vec4 c0 = projectionMatrix * mv;
          vec4 c1 = projectionMatrix * (viewMatrix * vec4(p - v * ${EXPOSURE.toFixed(3)}, 1.0));
          vec2 s0 = c0.xy / c0.w * 0.5 * uRes;
          vec2 s1 = c1.xy / max(c1.w, 0.05) * 0.5 * uRes;
          vec2 sd = s0 - s1;
          float sl = length(sd);
          if (sl > ${MAX_STREAK.toFixed(1)}) sd *= ${MAX_STREAK.toFixed(1)} / sl;
          if (c1.w <= 0.05) sd = vec2(0.0);
          float px = extra.x * uScale / max(dist, 0.1);
          #ifdef GLOW
            // Glowing dots stay at least 4 px (a light reads even when tiny); fade with distance instead.
            px = max(4.0, px * 4.0);
            vAlpha *= 1.0 - smoothstep(24.0, 34.0, dist);
          #else
            // Tiny flakes far away: fade instead of shrinking below a pixel (no shimmer).
            vAlpha *= clamp(px, 0.0, 1.0);
            px = max(1.0, px);
          #endif
          // The sprite sits half a streak back and grows to cover the whole path.
          gl_Position = c0 - vec4(sd * 0.5 / (0.5 * uRes) * c0.w, 0.0, 0.0);
          vPx = px;
          vStreak = sd;
          vSize = px + length(sd) + 1.0;
          gl_PointSize = vSize;
          vLook = vec3(look.x, look.y + look.z * t, look.z * t * 3.0 + extra.z);
          if (vAlpha <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uBase;
        uniform float uGlow;
        uniform sampler2D uAtlas;
        varying float vAlpha;
        varying vec3 vLight;
        varying float vPx;
        varying float vSize;
        varying vec2 vStreak;
        varying vec3 vLook;
        void main() {
          // Pixel offset from the sprite's centre (gl_PointCoord runs down the screen).
          vec2 o = (gl_PointCoord - 0.5) * vSize * vec2(1.0, -1.0);
          float len = length(vStreak);
          // Distance to the streak (a segment through the centre), in flake radii.
          vec2 h = vStreak * 0.5;
          float k = len > 0.001 ? clamp(dot(o + h, vStreak) / (len * len), 0.0, 1.0) : 0.5;
          vec2 dq = o + h - vStreak * k;
          // How much of a streak this is: none while the path is under the flake's size.
          float st = smoothstep(0.6, 2.0, len / vPx);
          // A streak is a thin line (a big near flake would make a fat bar), brightest at its head.
          float rad = mix(vPx * 0.5, clamp(vPx * 0.1, 0.7, 1.8), st);
          float r = dot(dq, dq) / (rad * rad);
          float tail = mix(1.0, 0.55 * mix(0.25, 1.0, k), st);
          // A streak spreads the flake's light along its path.
          float spread = mix(1.0, clamp(vPx * 1.6 / (len + vPx), 0.3, 1.0), st);
          #ifdef GLOW
            float a = exp(-r * 5.0) * vAlpha * (0.65 + 0.35 * sin(vLook.z)) * spread * tail;
            if (a < 0.004) discard;
            gl_FragColor = vec4(vec3(1.0, 0.78, 0.3) * uGlow * a, 1.0);
          #else
            // The crystal (at the streak's head): rotate the flake's square, pick the tile.
            vec2 q = (o - h) / (vPx * 0.5);
            float ca = cos(vLook.y), sa = sin(vLook.y);
            vec2 rq = vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y) * 0.5 + 0.5;
            float tile = floor(vLook.x + 0.5);
            vec2 uv = (rq + vec2(mod(tile, 2.0), floor(tile / 2.0))) * 0.5;
            vec4 tex = (rq.x > 0.0 && rq.x < 1.0 && rq.y > 0.0 && rq.y < 1.0) ? texture2D(uAtlas, uv) : vec4(0.0);
            // Under ~4 px (or streaking) the shape can't show: a soft dot / streak instead.
            float shape = smoothstep(2.5, 6.0, vPx) * (1.0 - st);
            float soft = (1.0 - smoothstep(0.2, 1.0, r)) * 0.75 * tail;
            float a = mix(soft, min(1.0, tex.a * 1.25), shape) * vAlpha;
            if (a < 0.01) discard;
            vec3 crystal = mix(vec3(1.0), tex.rgb * 1.15, shape);
            vec3 col = crystal * (uBase + vLight);
            gl_FragColor = vec4(col, a * min(1.0, 0.8 + dot(vLight, vec3(0.1))));
          #endif
        }`,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.renderOrder = 2;
    points.name = glow ? 'snow-glow' : 'snow';
    scene.add(points);
    layers.push({ points, geo, mat });
  };

  // Count by quality (scenery 0.5 Low / 0.8 Medium / 1 High). Sizes like the model's crystals (4-15 cm).
  layer(quality >= 1 ? 11500 : quality >= 0.8 ? 5700 : 2400, 0.05, 0.13, false, 9091);
  // Depth (user: "only round my car"): the near box ends ~25 m out, so two sparser layers of bigger specks carry the
  // snow into the distance (a far flake can't be resolved anyway; these read as the fine texture of falling snow).
  layer(quality >= 1 ? 20000 : quality >= 0.8 ? 12300 : 5500, 0.12, 0.22, false, 7177, new THREE.Vector3(140, 60, 140), new THREE.Vector4(14, 24, 50, 64));
  layer(quality >= 1 ? 16700 : quality >= 0.8 ? 10500 : 5300, 0.3, 0.5, false, 3313, new THREE.Vector3(360, 110, 360), new THREE.Vector4(46, 64, 130, 170), 0.85);
  if (festive) layer(quality >= 1 ? 1500 : quality >= 0.8 ? 900 : 420, 0.01, 0.02, true, 4471);

  layers[0]!.points.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(res.value);
    const pc = camera as THREE.PerspectiveCamera;
    scale.value = (res.value.y / (2 * Math.tan(THREE.MathUtils.degToRad(pc.fov) / 2))) * pc.zoom;
  };
  // Camera velocity from its positions (smoothed); a jump (respawn, camera cut) resets it.
  const last = new THREE.Vector3();
  let lastT = -1;
  const step = new THREE.Vector3();
  const near: { d: number; l: SnowLight }[] = [];
  let lampTick = -1;
  return {
    update(t, cameraPos) {
      time.value = t;
      cam.value.copy(cameraPos);
      const dt = t - lastT;
      if (lastT >= 0 && dt > 0) {
        step.subVectors(cameraPos, last).divideScalar(dt);
        if (step.length() > 150) vel.value.set(0, 0, 0);
        else vel.value.lerp(step, Math.min(1, dt * 12));
        const v = vel.value.length();
        const x = Math.min(1, Math.max(0, (v - 8) / 47));
        // User: "too much when speeding up", then "almost disappears at full speed": down to 65% at top speed.
        const want = 1 - 0.35 * x * x * (3 - 2 * x);
        keep.value += (want - keep.value) * Math.min(1, dt * 2.5);
      }
      if (dt !== 0) {
        last.copy(cameraPos);
        lastT = t;
      }
      // The nearest lamps, a few times a second.
      if (lights.length && Math.abs(t - lampTick) > 0.2) {
        lampTick = t;
        near.length = 0;
        for (const l of lights) {
          const d = l.pos.distanceToSquared(cameraPos);
          if (d < 70 * 70) near.push({ d, l });
        }
        near.sort((x, y) => x.d - y.d);
        for (let k = 0; k < MAX_LAMPS; k++) {
          const n = near[k];
          if (n) {
            lampP.value[k]!.set(n.l.pos.x, n.l.pos.y, n.l.pos.z, n.l.radius);
            lampC.value[k]!.copy(n.l.color);
          } else {
            lampP.value[k]!.set(0, -1e5, 0, 1);
            lampC.value[k]!.setRGB(0, 0, 0);
          }
        }
      }
    },
    addLights(more) {
      lights.push(...more);
      lampTick = -1;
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
