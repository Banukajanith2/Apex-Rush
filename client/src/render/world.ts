import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSample, inRange, Rng, sampleTrack, TrackFlag, type TimeOfDay, type Track, type TrackSample } from '@apex/shared';
import { SKIES, THEMES, type SkyStyle, type ThemeStyle } from './themes';
import { createLighting, createSky, type Lighting } from './sky';
import { buildTrackVisual, type TrackVisual } from './trackMesh';
import { windowTexture } from './textures';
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
  scene.fog = new THREE.Fog(sky.fog, sky.fogNear, sky.fogFar);
  const disposables: { dispose(): void }[] = [];

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = env;
  scene.environmentIntensity = timeOfDay === 'night' ? 0.35 : 0.6;
  disposables.push(env);

  const skyGroup = createSky(sky);
  scene.add(skyGroup);
  const lighting = createLighting(sky, scene, quality.shadowSize);

  const trackVisual = buildTrackVisual(track, theme, sky);
  scene.add(trackVisual.group);
  disposables.push(trackVisual);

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
  const distToTrack = (x: number, z: number): number => {
    let best = Infinity;
    for (const p of pts) {
      const d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z);
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };

  const groundY = -150;
  // Ground far below.
  {
    const g = new THREE.CircleGeometry(5000, 48).rotateX(-Math.PI / 2);
    const mat =
      theme.scenery === 'city'
        ? gridMaterial(sky.ground, theme.neon, sky.neonBoost)
        : new THREE.MeshStandardMaterial({ color: sky.ground, roughness: 1 });
    const ground = new THREE.Mesh(g, mat);
    ground.position.set(center.x, groundY, center.z);
    scene.add(ground);
    disposables.push(g, mat);
  }

  // Supports: pillars from the deck down to the ground.
  {
    const geo = new THREE.CylinderGeometry(1.3, 1.8, 1, 8).translate(0, -0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ color: theme.deck, roughness: 0.7 });
    const spots: number[] = [];
    for (let s = 60; s < track.length; s += 110) {
      sampleTrack(track, s, _S);
      if (_S.flags & (TrackFlag.LOOP | TrackFlag.GAP) || _S.uy < 0.9 || inRange(track, track.gaps, s, 10)) continue;
      spots.push(s);
    }
    const inst = new THREE.InstancedMesh(geo, mat, spots.length);
    spots.forEach((s, i) => {
      sampleTrack(track, s, _S);
      const top = _S.py - 1.6;
      _m.compose(_p.set(_S.px, top, _S.pz), _q.identity(), _sc.set(1, top - groundY, 1));
      inst.setMatrixAt(i, _m);
    });
    scene.add(inst);
    disposables.push(geo, mat);
  }

  // Decorative rings spanning the track.
  {
    const geo = new THREE.TorusGeometry(1, 0.09, 10, 48);
    const ringCol = new THREE.Color(theme.ring);
    const mat =
      theme.scenery === 'city'
        ? new THREE.MeshBasicMaterial({ color: ringCol.clone().multiplyScalar(2.2 * sky.neonBoost), toneMapped: false })
        : new THREE.MeshStandardMaterial({ color: ringCol, roughness: 0.35, metalness: 0.1, emissive: ringCol, emissiveIntensity: 0.15 });
    const spots: number[] = [];
    for (let s = 220; s < track.length - 100; s += 26) {
      sampleTrack(track, s, _S);
      if (Math.abs(_S.curvR) > 0.012 || _S.flags & (TrackFlag.LOOP | TrackFlag.GAP | TrackFlag.RAMP)) continue;
      // Clusters of 4-6 rings, like a tunnel, every ~600 m.
      const k = Math.floor(s / 600);
      const into = s - k * 600;
      if (into < 300 || into > 300 + 26 * 5) continue;
      spots.push(s);
    }
    const inst = new THREE.InstancedMesh(geo, mat, spots.length);
    spots.forEach((s, i) => {
      sampleTrack(track, s, _S);
      frameMatrix(track, s, 0, 2, _m, _S.width / 2 + 5);
      inst.setMatrixAt(i, _m);
    });
    inst.castShadow = false;
    scene.add(inst);
    disposables.push(geo, mat);
  }

  // Start gate and checkpoint arches.
  {
    const arch = new THREE.TorusGeometry(1, 0.05, 8, 32, Math.PI);
    const neon = new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.neonAlt).multiplyScalar(1.5 * sky.neonBoost), toneMapped: false, transparent: true, opacity: 0.85 });
    const inst = new THREE.InstancedMesh(arch, neon, track.checkpoints.length);
    track.checkpoints.forEach((s, i) => {
      sampleTrack(track, s, _S);
      frameMatrix(track, s, 0, 0, _m, _S.width / 2 + 1.5);
      inst.setMatrixAt(i, _m);
    });
    scene.add(inst);
    // Start gate: a chunky arch with a checkered banner.
    sampleTrack(track, 0, _S);
    const R = _S.width / 2 + 2.5;
    const gateGeo = new THREE.TorusGeometry(R, 0.55, 10, 40, Math.PI);
    const gateMat = new THREE.MeshStandardMaterial({ color: 0xe9edf5, metalness: 0.6, roughness: 0.3 });
    const gate = new THREE.Mesh(gateGeo, gateMat);
    frameMatrix(track, 0, 0, 0, gate.matrix);
    gate.matrixAutoUpdate = false;
    gate.castShadow = true;
    scene.add(gate);
    const stripGeo = new THREE.TorusGeometry(R, 0.6, 6, 40, Math.PI);
    const strip = new THREE.Mesh(stripGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.neon).multiplyScalar(2 * sky.neonBoost), toneMapped: false, wireframe: true }));
    strip.matrix.copy(gate.matrix);
    strip.matrixAutoUpdate = false;
    scene.add(strip);
    disposables.push(arch, neon, gateGeo, gateMat, stripGeo, strip.material as THREE.Material);
  }

  // Theme scenery.
  const sceneryCount = quality.scenery;
  if (theme.scenery === 'clouds' || theme.scenery === 'mesas') {
    addClouds(scene, rng, box, distToTrack, Math.round(90 * sceneryCount), timeOfDay, theme, disposables);
    addIslands(scene, rng, box, distToTrack, Math.round(26 * sceneryCount), theme, disposables);
  }
  if (theme.scenery === 'mesas') addMesas(scene, rng, box, distToTrack, Math.round(60 * sceneryCount), groundY, disposables);
  if (theme.scenery === 'city') addCity(scene, rng, box, distToTrack, Math.round(140 * sceneryCount), groundY, theme, sky, disposables);

  // Hazards.
  if (track.hazards.length) {
    const { geo, mat } = hazardModel(theme, sky);
    const inst = new THREE.InstancedMesh(geo, mat, track.hazards.length);
    track.hazards.forEach((h, i) => inst.setMatrixAt(i, frameMatrix(track, h.s, h.d, 0, _m)));
    inst.castShadow = true;
    scene.add(inst);
    disposables.push(geo, mat);
  }

  // Coins.
  const coinGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.14, 20).rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xffc83d,
    metalness: 0.8,
    roughness: 0.25,
    emissive: new THREE.Color(0xffa000),
    emissiveIntensity: 0.9,
  });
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
      skyGroup.position.copy(cameraPos);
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
        if (m.isMesh || (o as THREE.Points).isPoints) {
          m.geometry?.dispose();
        }
      });
    },
  };
}

function hazardModel(theme: ThemeStyle, sky: SkyStyle): { geo: THREE.BufferGeometry; mat: THREE.Material } {
  if (theme.hazard === 'cone') {
    const geo = new THREE.ConeGeometry(0.5, 1.2, 12).translate(0, 0.6, 0);
    return { geo, mat: new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.5, emissive: 0xff5a00, emissiveIntensity: 0.15 }) };
  }
  if (theme.hazard === 'barrel') {
    const geo = new THREE.CylinderGeometry(0.55, 0.55, 1.2, 14).translate(0, 0.6, 0);
    return { geo, mat: new THREE.MeshStandardMaterial({ color: 0xd8342c, roughness: 0.45, metalness: 0.4 }) };
  }
  const geo = new THREE.BoxGeometry(1.1, 1.1, 1.1).translate(0, 0.55, 0);
  return { geo, mat: new THREE.MeshStandardMaterial({ color: 0x1a0b33, emissive: new THREE.Color(theme.neonAlt).multiplyScalar(1.4 * sky.neonBoost), emissiveIntensity: 0.6 }) };
}

type Dist = (x: number, z: number) => number;

function addClouds(scene: THREE.Scene, rng: Rng, box: THREE.Box3, dist: Dist, count: number, tod: TimeOfDay, theme: ThemeStyle, disp: { dispose(): void }[]): void {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const col = tod === 'day' ? 0xffffff : tod === 'dusk' ? 0xffd2c0 : 0x5b4a9a;
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true, emissive: col, emissiveIntensity: tod === 'night' ? 0.15 : 0.25 });
  void theme;
  const puffs = 6;
  const inst = new THREE.InstancedMesh(geo, mat, count * puffs);
  let n = 0;
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0;
    for (let t = 0; t < 20; t++) {
      x = rng.range(box.min.x - 900, box.max.x + 900);
      z = rng.range(box.min.z - 900, box.max.z + 900);
      if (dist(x, z) > 70) break;
    }
    const below = rng.chance(0.55);
    const y = below ? rng.range(-90, -30) : rng.range(40, 160);
    const size = rng.range(10, 26);
    for (let p = 0; p < puffs; p++) {
      const s = size * rng.range(0.5, 1);
      _m.compose(
        _p.set(x + rng.range(-1.6, 1.6) * size, y + rng.range(-0.25, 0.35) * size, z + rng.range(-1, 1) * size),
        _q.setFromAxisAngle(_u.set(0, 1, 0), rng.range(0, 6)),
        _sc.set(s * 1.3, s * 0.75, s),
      );
      inst.setMatrixAt(n++, _m);
    }
  }
  inst.count = n;
  scene.add(inst);
  disp.push(geo, mat);
}

function addIslands(scene: THREE.Scene, rng: Rng, box: THREE.Box3, dist: Dist, count: number, theme: ThemeStyle, disp: { dispose(): void }[]): void {
  const rockGeo = new THREE.ConeGeometry(1, 1.6, 7).rotateX(Math.PI).translate(0, -0.8, 0);
  const topGeo = new THREE.CylinderGeometry(1, 0.96, 0.25, 7).translate(0, 0.12, 0);
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, 1, 5).translate(0, 0.5, 0);
  const crownGeo = new THREE.IcosahedronGeometry(0.45, 0).translate(0, 1.25, 0);
  const sunset = theme.scenery === 'mesas';
  const rockMat = new THREE.MeshStandardMaterial({ color: sunset ? 0xa4553a : 0x8a7a8f, roughness: 1, flatShading: true });
  const topMat = new THREE.MeshStandardMaterial({ color: sunset ? 0xe0a160 : 0x6fd36a, roughness: 0.9, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: 1 });
  const crownMat = new THREE.MeshStandardMaterial({ color: sunset ? 0xd96a3b : 0x2fb35a, roughness: 0.9, flatShading: true });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, count);
  const tops = new THREE.InstancedMesh(topGeo, topMat, count);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count * 4);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, count * 4);
  let t = 0;
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0;
    for (let k = 0; k < 30; k++) {
      x = rng.range(box.min.x - 600, box.max.x + 600);
      z = rng.range(box.min.z - 600, box.max.z + 600);
      if (dist(x, z) > 80) break;
    }
    const y = rng.range(-60, 50);
    const r = rng.range(14, 40);
    const rot = _q.setFromAxisAngle(_u.set(0, 1, 0), rng.range(0, 6)).clone();
    rocks.setMatrixAt(i, _m.compose(_p.set(x, y, z), rot, _sc.set(r, r * rng.range(0.8, 1.4), r)));
    tops.setMatrixAt(i, _m.compose(_p.set(x, y, z), rot, _sc.set(r, r * 0.6, r)));
    const trees = 2 + rng.int(3);
    for (let k = 0; k < trees; k++) {
      const a = rng.range(0, Math.PI * 2);
      const d = rng.range(0, r * 0.6);
      const ts = rng.range(4, 8);
      _m.compose(_p.set(x + Math.cos(a) * d, y + 0.2, z + Math.sin(a) * d), rot, _sc.set(ts, ts, ts));
      trunks.setMatrixAt(t, _m);
      crowns.setMatrixAt(t, _m);
      t++;
    }
  }
  trunks.count = crowns.count = t;
  rocks.castShadow = false;
  scene.add(rocks, tops, trunks, crowns);
  disp.push(rockGeo, topGeo, trunkGeo, crownGeo, rockMat, topMat, trunkMat, crownMat);
}

function addMesas(scene: THREE.Scene, rng: Rng, box: THREE.Box3, dist: Dist, count: number, groundY: number, disp: { dispose(): void }[]): void {
  const geo = new THREE.CylinderGeometry(0.8, 1, 1, 7).translate(0, 0.5, 0);
  const colors = [0xc8643f, 0xb2513a, 0xd98b56, 0x9e4a3c];
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
  const inst = new THREE.InstancedMesh(geo, mat, count * 2);
  const col = new THREE.Color();
  let n = 0;
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0;
    for (let k = 0; k < 30; k++) {
      x = rng.range(box.min.x - 800, box.max.x + 800);
      z = rng.range(box.min.z - 800, box.max.z + 800);
      if (dist(x, z) > 60) break;
    }
    const h = rng.range(60, 190);
    const r = rng.range(18, 60);
    const rot = _q.setFromAxisAngle(_u.set(0, 1, 0), rng.range(0, 6)).clone();
    inst.setMatrixAt(n, _m.compose(_p.set(x, groundY, z), rot, _sc.set(r, h, r)));
    inst.setColorAt(n++, col.setHex(colors[i % colors.length]!));
    // Lighter cap layer.
    inst.setMatrixAt(n, _m.compose(_p.set(x, groundY + h, z), rot, _sc.set(r * 0.82, 6, r * 0.82)));
    inst.setColorAt(n++, col.setHex(0xe8b07a));
  }
  inst.count = n;
  scene.add(inst);
  disp.push(geo, mat);
}

function addCity(scene: THREE.Scene, rng: Rng, box: THREE.Box3, dist: Dist, count: number, groundY: number, theme: ThemeStyle, sky: SkyStyle, disp: { dispose(): void }[]): void {
  const geo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const win = windowTexture();
  win.repeat.set(1, 1);
  const mat = new THREE.MeshStandardMaterial({ color: 0x140a2e, roughness: 0.6, metalness: 0.3, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: 1.4 * sky.neonBoost });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const capGeo = new THREE.BoxGeometry(1, 0.4, 1);
  const capMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.neon).multiplyScalar(2 * sky.neonBoost), toneMapped: false });
  const caps = new THREE.InstancedMesh(capGeo, capMat, count);
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0;
    for (let k = 0; k < 30; k++) {
      x = rng.range(box.min.x - 900, box.max.x + 900);
      z = rng.range(box.min.z - 900, box.max.z + 900);
      if (dist(x, z) > 45) break;
    }
    const h = rng.range(60, 260) * (dist(x, z) > 400 ? 1.4 : 1);
    const w = rng.range(18, 40);
    const d = rng.range(18, 40);
    inst.setMatrixAt(i, _m.compose(_p.set(x, groundY, z), _q.identity(), _sc.set(w, h, d)));
    caps.setMatrixAt(i, _m.compose(_p.set(x, groundY + h, z), _q.identity(), _sc.set(w * 1.02, 1, d * 1.02)));
  }
  scene.add(inst, caps);
  disp.push(geo, mat, win, capGeo, capMat);
}

function gridMaterial(base: number, line: number, boost: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      base: { value: new THREE.Color(base) },
      line: { value: new THREE.Color(line).multiplyScalar(1.2 * boost) },
      fogColor: { value: new THREE.Color(0x2a1650) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW; varying float vDepth;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 base; uniform vec3 line; varying vec3 vW; varying float vDepth;
      void main() {
        vec2 g = abs(fract(vW.xz / 40.0 - 0.5) - 0.5) / fwidth(vW.xz / 40.0);
        float l = 1.0 - min(min(g.x, g.y), 1.0);
        float fade = 1.0 - smoothstep(300.0, 2200.0, vDepth);
        vec3 c = mix(base, line, l * fade);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}
