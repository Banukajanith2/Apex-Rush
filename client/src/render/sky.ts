import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { sunDirection, type SkyStyle } from './themes';
import { cloudSpriteTexture } from './textures';
import { photoDome, photoSkyReady, type PhotoSky } from './photoSky';

export interface SkyRig {
  group: THREE.Group;
  /** Moves with the camera (dome); world-fixed parts live in `world`. */
  world: THREE.Group;
  update(time: number, cameraPos: THREE.Vector3): void;
  dispose(): void;
}

function physicalSky(style: SkyStyle): Sky {
  const p = style.sky!;
  const sky = new Sky();
  sky.scale.setScalar(4500);
  const u = sky.material.uniforms;
  u['turbidity']!.value = p.turbidity;
  u['rayleigh']!.value = p.rayleigh;
  u['mieCoefficient']!.value = p.mie;
  u['mieDirectionalG']!.value = p.g;
  u['cloudCoverage']!.value = p.clouds;
  u['cloudDensity']!.value = 0.45;
  u['cloudElevation']!.value = 0.55;
  u['sunPosition']!.value.set(...sunDirection(style));
  // Scales the sun disc (the stock uniform is an on/off float): a low dusk sun is otherwise blinding once bloom spreads it.
  u['showSunDisc']!.value = p.sunDisc;
  // Exposure control (the stock shader bakes 0.04 in; our tone mapping runs in post).
  u['skyExposure'] = { value: p.exposure };
  sky.material.fragmentShader = sky.material.fragmentShader
    .replace('uniform float time;', 'uniform float time;\nuniform float skyExposure;')
    .replace('gl_FragColor = vec4( texColor, 1.0 );', 'gl_FragColor = vec4( texColor * skyExposure, 1.0 );');
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

function nightDome(style: SkyStyle): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      top: { value: new THREE.Color(style.top) },
      horizon: { value: new THREE.Color(style.horizon) },
      moonDir: { value: new THREE.Vector3(...sunDirection(style)) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 moonDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.0);
        vec3 col = mix(horizon, top, pow(smoothstep(0.0, 0.6, h), 0.55));
        // City glow low on the horizon.
        col += vec3(0.16, 0.11, 0.07) * exp(-abs(d.y) * 14.0);
        float md = max(dot(d, normalize(moonDir)), 0.0);
        col += vec3(0.75, 0.8, 1.0) * (smoothstep(0.99955, 0.9997, md) * 4.0 + pow(md, 60.0) * 0.08);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  return dome;
}

const cloudSeaFrag = /* glsl */ `
uniform vec3 lit; uniform vec3 shade; uniform vec3 fogCol; uniform vec3 sunDir; uniform float time; uniform float density;
varying vec3 vW; varying float vDist;
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.3); a *= 0.5; }
  return v;
}
void main() {
  vec2 p = vW.xz / 420.0 + vec2(time * 0.004, time * 0.0015);
  float n = fbm(p);
  float n2 = fbm(p * 3.1 + 4.0);
  float h = n * 0.75 + n2 * 0.25;
  // Fake lighting: brighter where the height field faces the sun.
  float e = 0.06;
  float hx = fbm(p + vec2(e, 0.0)) - n;
  float hz = fbm(p + vec2(0.0, e)) - n;
  vec3 nrm = normalize(vec3(-hx * 9.0, 1.0, -hz * 9.0));
  float diff = clamp(dot(nrm, normalize(sunDir)) * 0.6 + 0.5, 0.0, 1.0);
  vec3 col = mix(shade, lit, smoothstep(0.3, 0.75, h) * 0.55 + diff * 0.45);
  float cover = smoothstep(0.32 - density * 0.25, 0.58 - density * 0.2, h);
  // Denser with distance so the sea reads as a solid layer towards the horizon.
  cover = max(cover, smoothstep(700.0, 2600.0, vDist));
  float fog = 1.0 - exp(-vDist * 0.00055);
  col = mix(col, fogCol, fog * 0.85);
  gl_FragColor = vec4(col, cover);
  #include <colorspace_fragment>
}`;

function cloudSea(style: SkyStyle, y: number): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      lit: { value: new THREE.Color(style.cloudLit) },
      shade: { value: new THREE.Color(style.cloudShade) },
      fogCol: { value: new THREE.Color(style.fog) },
      sunDir: { value: new THREE.Vector3(...sunDirection(style)) },
      time: { value: 0 },
      density: { value: style.sky ? 0.55 : 0.4 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW; varying float vDist;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: cloudSeaFrag,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000, 1, 1).rotateX(-Math.PI / 2), mat);
  mesh.position.y = y;
  mesh.renderOrder = -5;
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * Sky dome (physical by day/dusk, gradient + moon at night), a cloud sea under the track and a
 * scattering of cumulus billboards rising out of it.
 */
export function createSky(
  style: SkyStyle,
  center: THREE.Vector3,
  radius: number,
  cloudY: number,
  rand: () => number,
  cloudCount: number,
  withSea = true,
  /** A photographed sky (valley track); until its jpg has loaded the physical sky stands in. */
  photo?: PhotoSky,
): SkyRig {
  const group = new THREE.Group();
  group.name = 'sky';
  const world = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const usePhoto = !!photo && photoSkyReady(photo);
  let dome: THREE.Mesh = usePhoto ? photoDome(style, photo) : style.sky ? physicalSky(style) : nightDome(style);
  let waiting = !!photo && !usePhoto;
  group.add(dome);
  disposables.push(dome.geometry, dome.material as THREE.Material);

  if (style.stars) {
    const n = 1800;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rand();
      const th = rand() * Math.PI * 2;
      const y = 0.04 + Math.pow(u, 0.7) * 0.96;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * r * 3800, y * 3800, Math.sin(th) * r * 3800], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 });
    const stars = new THREE.Points(g, m);
    stars.frustumCulled = false;
    group.add(stars);
    disposables.push(g, m);
  }

  const sea = cloudSea(style, cloudY);
  sea.position.x = center.x;
  sea.position.z = center.z;
  sea.visible = withSea;
  world.add(sea);
  disposables.push(sea.geometry, sea.material as THREE.Material);

  // Cumulus billboards.
  const tex = cloudSpriteTexture();
  disposables.push(tex);
  const lit = new THREE.Color(style.cloudLit);
  for (let i = 0; i < cloudCount; i++) {
    const mat = new THREE.SpriteMaterial({ map: tex, color: lit.clone().lerp(new THREE.Color(style.cloudShade), rand() * 0.35), transparent: true, depthWrite: false, fog: true, opacity: 0.75 });
    disposables.push(mat);
    const s = new THREE.Sprite(mat);
    const a = rand() * Math.PI * 2;
    const d = radius * (1.1 + rand() * 1.4) + 700;
    const size = 220 + rand() * 380;
    s.scale.set(size * (1.4 + rand() * 0.8), size, 1);
    s.position.set(center.x + Math.cos(a) * d, cloudY + size * (0.15 + rand() * 0.35), center.z + Math.sin(a) * d);
    world.add(s);
  }

  return {
    group,
    world,
    update(time: number, cameraPos: THREE.Vector3) {
      group.position.copy(cameraPos);
      (sea.material as THREE.ShaderMaterial).uniforms['time']!.value = time;
      if (waiting && photoSkyReady(photo!)) {
        // The photo arrived: swap it in for the stand-in sky.
        waiting = false;
        group.remove(dome);
        dome.geometry.dispose();
        (dome.material as THREE.Material).dispose();
        dome = photoDome(style, photo!);
        group.add(dome);
        disposables.push(dome.geometry, dome.material as THREE.Material);
      }
      if (style.sky && dome instanceof Sky) dome.material.uniforms['time']!.value = time;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}

/** Environment map from the sky (so paint and glass reflect the actual sky, with clouds below). */
export function skyEnvironment(renderer: THREE.WebGLRenderer, style: SkyStyle, groundColor?: number, photo?: PhotoSky): THREE.Texture {
  const scene = new THREE.Scene();
  const dome = photo && photoSkyReady(photo) ? photoDome(style, photo, 50, photo.envGain) : style.sky ? physicalSky(style) : nightDome(style);
  dome.scale.setScalar(50);
  // No sun disc in the reflections: the sun light already gives the highlight, and a mirrored disc on glossy paint
  // blooms into a blinding ball when the sun is low ahead (dusk).
  const u = (dome.material as THREE.ShaderMaterial).uniforms;
  if (style.sky && u['showSunDisc']) u['showSunDisc'].value = 0;
  scene.add(dome);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(90, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: groundColor ?? new THREE.Color(style.cloudLit).lerp(new THREE.Color(style.cloudShade), 0.4) }),
  );
  floor.position.y = -12;
  scene.add(floor);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(scene, 0.02, 0.1, 200).texture;
  pmrem.dispose();
  dome.geometry.dispose();
  (dome.material as THREE.Material).dispose();
  floor.geometry.dispose();
  (floor.material as THREE.Material).dispose();
  return tex;
}

export interface Lighting {
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  sunOffset: THREE.Vector3;
  /** Moves the sun (and its shadow box) with the focused car; `forward` (the camera's view) shifts the box ahead. */
  follow(target: THREE.Vector3, forward?: THREE.Vector3): void;
}

/**
 * Sun shadow box per track: half its width (m), how far ahead of the car its centre sits, and the sun's distance.
 * The box follows the car; where it ends, shadows end. Downtown's buildings throw long shadows across the whole street,
 * so a short box drew a hard line ~30 m ahead with the road past it suddenly sunlit, a light band that travelled with
 * the car (user, 2026-12-10). Streets get a long box reaching ~100 m ahead (towers stand up to ~150 m: the sun sits far
 * enough back to keep them in it); the open tracks keep sharper shadows in a smaller box, shifted ahead too.
 */
export interface ShadowReach {
  half: number;
  ahead: number;
  sunDist: number;
}
/**
 * Shadows fade out over the outer part of the shadow box instead of stopping at its border, so where the box ends
 * there is no line, just a soft fade (user, 2026-12-10). Patched once into three's shadow lookup (every getShadow
 * variant ends with this return; shadowCoord is already divided there). Point-light shadows don't use it.
 */
const SHADOW_RETURN = 'return mix( 1.0, shadow, shadowIntensity );';
if (THREE.ShaderChunk.shadowmap_pars_fragment.includes(SHADOW_RETURN)) {
  THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll(
    SHADOW_RETURN,
    `vec2 shEdge = abs( shadowCoord.xy * 2.0 - 1.0 );
			float shFade = smoothstep( 0.72, 0.98, max( shEdge.x, shEdge.y ) );
			return mix( 1.0, shadow, shadowIntensity * ( 1.0 - shFade ) );`,
  );
} else console.warn('shadow edge fade: three shadow chunk changed, fade not applied');

export const SHADOW_OPEN: ShadowReach = { half: 32, ahead: 10, sunDist: 80 };
export const SHADOW_STREET: ShadowReach = { half: 62, ahead: 40, sunDist: 260 };

export function createLighting(style: SkyStyle, scene: THREE.Scene, shadowSize: number, reach: ShadowReach = SHADOW_OPEN): Lighting {
  const hemi = new THREE.HemisphereLight(style.hemiSky, style.hemiGround, style.hemiIntensity);
  const sun = new THREE.DirectionalLight(style.sun, style.sunIntensity);
  const dir = new THREE.Vector3(...sunDirection(style));
  // Keep shadows readable when the sun is near the horizon, and lift a low sun's light above the chase camera's line:
  // at 0.25 its highlight on the car roof mirrored straight into the camera and bloomed into a glare ball (dusk).
  if (dir.y < 0.5) dir.y = 0.5;
  const sunOffset = dir.normalize().multiplyScalar(reach.sunDist);
  if (shadowSize > 0) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    const cam = sun.shadow.camera;
    cam.left = -reach.half;
    cam.right = reach.half;
    cam.top = reach.half;
    cam.bottom = -reach.half;
    cam.near = 10;
    cam.far = reach.sunDist + 120;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
  }
  scene.add(hemi, sun, sun.target);
  // Two axes across the light: the box centre snaps to whole shadow texels along them, so the shadow edges don't
  // crawl as the box moves with the car.
  const bu = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
  const bv = new THREE.Vector3().crossVectors(dir, bu).normalize();
  const texel = shadowSize > 0 ? (2 * reach.half) / shadowSize : 0;
  const c = new THREE.Vector3();
  return {
    hemi,
    sun,
    sunOffset,
    follow(target: THREE.Vector3, forward?: THREE.Vector3) {
      c.copy(target);
      if (forward) {
        const fx = forward.x;
        const fz = forward.z;
        const l = Math.hypot(fx, fz);
        if (l > 1e-3) {
          c.x += (fx / l) * reach.ahead;
          c.z += (fz / l) * reach.ahead;
        }
      }
      if (texel > 0) {
        const a = c.dot(bu);
        const b = c.dot(bv);
        c.addScaledVector(bu, Math.round(a / texel) * texel - a).addScaledVector(bv, Math.round(b / texel) * texel - b);
      }
      sun.position.copy(c).add(sunOffset);
      sun.target.position.copy(c);
    },
  };
}
