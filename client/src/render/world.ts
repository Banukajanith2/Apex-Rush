import * as THREE from 'three';
import { createSample, Rng, sampleTrack, type TimeOfDay, type Track, type TrackSample } from '@apex/shared';
import { SKIES, THEMES, type SkyStyle, type ThemeStyle } from './themes';
import { createLighting, createSky, skyEnvironment, type Lighting } from './sky';
import { buildTrackVisual, type TrackVisual } from './trackMesh';
import { addBeacons, addGantries, addLamps, addMesas, addPeaks, addPiers, addPylons, addTowers, hazardModel } from './scenery';
import type { QualityProfile } from './renderer';

const _S = createSample();
const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _sc = new THREE.Vector3();
const _r = new THREE.Vector3();
const _u = new THREE.Vector3();
const _b = new THREE.Vector3();

/** Matrix for an object sitting on the track at (s, d, y), oriented with the track frame. */
export function frameMatrix(track: Track, s: number, d: number, y: number, out: THREE.Matrix4, scale = 1, f: TrackSample = _S): THREE.Matrix4 {
  sampleTrack(track, s, f);
  _r.set(f.rx, f.ry, f.rz);
  _u.set(f.ux, f.uy, f.uz);
  _b.set(-f.tx, -f.ty, -f.tz);
  out.makeBasis(_r, _u, _b);
  _q.setFromRotationMatrix(out);
  _p.set(f.px + f.rx * d + f.ux * y, f.py + f.ry * d + f.uy * y, f.pz + f.rz * d + f.uz * y);
  _sc.set(scale, scale, scale);
  return out.compose(_p, _q, _sc);
}

export interface World {
  scene: THREE.Scene;
  track: Track;
  theme: ThemeStyle;
  sky: SkyStyle;
  lighting: Lighting;
  trackVisual: TrackVisual;
  coins: THREE.InstancedMesh;
  update(time: number, cameraPos: THREE.Vector3, coinTaken: Uint8Array | null): void;
  dispose(): void;
}

export function buildWorld(track: Track, timeOfDay: TimeOfDay, quality: QualityProfile, renderer: THREE.WebGLRenderer, showCoins: boolean): World {
  const theme = THEMES[track.theme];
  const sky = SKIES[timeOfDay];
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(sky.fog, sky.fogDensity);
  scene.background = new THREE.Color(sky.fog);
  const disposables: { dispose(): void }[] = [];

  const env = skyEnvironment(renderer, sky);
  scene.environment = env;
  scene.environmentIntensity = sky.envIntensity;
  disposables.push(env);

  const lighting = createLighting(sky, scene, quality.shadowSize);
  const rng = new Rng(track.length * 1000 + track.theme.length);

  // Track bounds.
  const pts: THREE.Vector3[] = [];
  const box = new THREE.Box3();
  for (let s = 0; s < track.length; s += 15) {
    sampleTrack(track, s, _S);
    const v = new THREE.Vector3(_S.px, _S.py, _S.pz);
    pts.push(v);
    box.expandByPoint(v);
  }
  const center = box.getCenter(new THREE.Vector3());
  const radius = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
  const distToTrack = (x: number, z: number): number => {
    let best = Infinity;
    for (const p of pts) {
      const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
  const city = theme.scenery === 'city';
  const cloudY = box.min.y - 48;
  const groundY = city ? box.min.y - 170 : cloudY - 140;

  const skyRig = createSky(sky, center, radius, cloudY, () => rng.next(), city ? 0 : Math.round(34 * quality.scenery), !city);
  scene.add(skyRig.group, skyRig.world);
  disposables.push(skyRig);

  const trackVisual = buildTrackVisual(track, theme, sky);
  scene.add(trackVisual.group);
  disposables.push(trackVisual);

  addPiers(scene, track, theme, groundY, disposables);
  addLamps(scene, track, theme, sky, disposables);
  addGantries(scene, track, theme, sky, track.name, disposables);
  const beacons: THREE.Vector3[] = addPylons(scene, track, theme, sky, disposables);

  const sc = quality.scenery;
  if (theme.scenery === 'peaks') {
    addPeaks(scene, rng, center, radius, cloudY, Math.round(9 * sc) + 3, disposables);
    // A distant cluster of super-tall towers rising out of the clouds.
    const a = rng.range(0, Math.PI * 2);
    const cx = center.x + Math.cos(a) * (radius + 900);
    const cz = center.z + Math.sin(a) * (radius + 900);
    const spots = [];
    for (let i = 0; i < Math.round(26 * sc); i++) {
      const w = rng.range(26, 46);
      spots.push({ x: cx + rng.range(-260, 260), z: cz + rng.range(-260, 260), h: rng.range(180, 460), w, d: w * rng.range(0.7, 1.2) });
    }
    beacons.push(...addTowers(scene, rng, spots, cloudY - 120, sky.lampsOn ? 0.35 : 0.02, sky.lampsOn ? 1.4 : 0, disposables));
  }
  if (theme.scenery === 'mesas') addMesas(scene, rng, center, radius, cloudY, Math.round(30 * sc) + 6, disposables);
  if (city) {
    const spots = [];
    for (let i = 0; i < Math.round(170 * sc); i++) {
      let x = 0;
      let z = 0;
      for (let k = 0; k < 30; k++) {
        x = rng.range(box.min.x - 1000, box.max.x + 1000);
        z = rng.range(box.min.z - 1000, box.max.z + 1000);
        if (distToTrack(x, z) > 48) break;
      }
      const far = distToTrack(x, z) > 380;
      const w = rng.range(22, 44);
      spots.push({ x, z, h: rng.range(110, 300) * (far ? 1.35 : 1), w, d: w * rng.range(0.7, 1.3) });
    }
    beacons.push(...addTowers(scene, rng, spots, groundY, sky.lampsOn ? 0.3 : 0.04, sky.lampsOn ? 1.1 : 0.1, disposables));
    addCityGround(scene, center, groundY, sky, disposables);
  }
  if (sky.lampsOn) addBeacons(scene, beacons, disposables);

  // Hazards.
  if (track.hazards.length) {
    const { geo, mat, extra } = hazardModel(theme);
    const inst = new THREE.InstancedMesh(geo, mat, track.hazards.length);
    track.hazards.forEach((h, i) => inst.setMatrixAt(i, frameMatrix(track, h.s, h.d, 0, _m)));
    inst.castShadow = true;
    scene.add(inst);
    disposables.push(geo, mat, ...extra);
  }

  // Coins: brushed gold tokens.
  const coinGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.12, 24).rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xe9b949, metalness: 1, roughness: 0.28, emissive: new THREE.Color(0xff9a1a), emissiveIntensity: sky.lampsOn ? 0.5 : 0.2 });
  const coins = new THREE.InstancedMesh(coinGeo, coinMat, Math.max(1, track.coins.length));
  coins.count = showCoins ? track.coins.length : 0;
  coins.frustumCulled = false;
  scene.add(coins);
  disposables.push(coinGeo, coinMat);
  const coinBase = track.coins.map((c) => frameMatrix(track, c.s, c.d, c.y, new THREE.Matrix4()));
  const spin = new THREE.Matrix4();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);

  return {
    scene,
    track,
    theme,
    sky,
    lighting,
    trackVisual,
    coins,
    update(time: number, cameraPos: THREE.Vector3, coinTaken: Uint8Array | null) {
      trackVisual.update(time);
      skyRig.update(time, cameraPos);
      if (coins.count > 0) {
        spin.makeRotationY(time * 3);
        for (let i = 0; i < coinBase.length; i++) {
          if (coinTaken && coinTaken[i]) coins.setMatrixAt(i, hidden);
          else coins.setMatrixAt(i, _m.multiplyMatrices(coinBase[i]!, spin));
        }
        coins.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh || (o as THREE.Points).isPoints) m.geometry?.dispose();
      });
    },
  };
}

/** City floor far below: street grid with warm lights at night, dull concrete by day. */
function addCityGround(scene: THREE.Scene, center: THREE.Vector3, y: number, sky: SkyStyle, disp: { dispose(): void }[]): void {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      base: { value: new THREE.Color(sky.lampsOn ? 0x0d0f14 : 0x5b5d61) },
      lamp: { value: new THREE.Color(0xffb46a).multiplyScalar(sky.lampsOn ? 1.6 : 0) },
      fogCol: { value: new THREE.Color(sky.fog) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW; varying float vDepth;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 base; uniform vec3 lamp; uniform vec3 fogCol; varying vec3 vW; varying float vDepth;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 cell = vW.xz / 60.0;
        vec2 g = abs(fract(cell) - 0.5);
        float street = smoothstep(0.47, 0.49, max(g.x, g.y));
        vec2 lp = fract(vW.xz / 15.0) - 0.5;
        float dots = smoothstep(0.18, 0.0, length(lp)) * street;
        float block = hash(floor(cell));
        vec3 c = base * (0.7 + block * 0.6) + lamp * (street * 0.25 + dots * 1.2);
        float fog = 1.0 - exp(-vDepth * 0.0009);
        gl_FragColor = vec4(mix(c, fogCol, fog), 1.0);
        #include <colorspace_fragment>
      }`,
    fog: false,
  });
  const geo = new THREE.PlaneGeometry(12000, 12000).rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(geo, mat);
  ground.position.set(center.x, y, center.z);
  scene.add(ground);
  disp.push(geo, mat);
}
