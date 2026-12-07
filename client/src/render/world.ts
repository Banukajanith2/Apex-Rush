import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, ROADBLOCK, Rng, sampleTrack, type TimeOfDay, type Track, type TrackSample } from '@apex/shared';
import { roadIsWet, SKIES, THEMES, type SkyStyle, type ThemeStyle } from './themes';
import { createLighting, createSky, skyEnvironment, type Lighting } from './sky';
import { PHOTO_SKIES, photoHorizon, photoSkyReady, withPhotoSun } from './photoSky';
import { buildTrackVisual, type TrackVisual } from './trackMesh';
import { coinTextures, nitroBottleTexture, roadblockTexture } from './textures';
import { addBeacons, addGantries, addLamps, addMesas, addPiers, addPylons, addTowers, hazardModel, type PassBy } from './scenery';
import type { QualityProfile } from './renderer';
import { buildDowntown, type Downtown } from './downtown';
import { addRoadDetail } from './roadDetail';
import { addWetStreaks } from './wetStreaks';
import { addRoadside } from './roadside';
import { buildTerrain, type Terrain } from './terrain';
import { addGrandstands, planGrandstands, standKeepOut, standPad, type Fan, type Grandstands, type StandPlan } from './grandstands';

const _S = createSample();
const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _sc = new THREE.Vector3();
const _r = new THREE.Vector3();
const _u = new THREE.Vector3();
const _b = new THREE.Vector3();
const _e = new THREE.Euler();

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
  /** Roadside objects for pass-by whooshes, sorted by s. */
  passBys: PassBy[];
  /** Ground height under a world point (tracks with real ground), for cars that fall off the road. */
  groundAt: ((x: number, z: number) => number) | null;
  update(time: number, cameraPos: THREE.Vector3, taken: PickupsTaken | null): void;
  /** Start lights: 0 dark, 1-3 red pairs (3, 2, 1), 4 green (GO). */
  setStartLights(step: number): void;
  /** Text on the start/finish gantry's LED panel. */
  setStartBoard(text: string): void;
  dispose(): void;
}

/** What the local player took this lap (hidden until the next lap). */
export interface PickupsTaken {
  coins: Uint8Array;
  bottles: Uint8Array;
  boxes: Uint8Array;
}

export function buildWorld(
  track: Track,
  timeOfDay: TimeOfDay,
  quality: QualityProfile,
  renderer: THREE.WebGLRenderer,
  showCoins: boolean,
  showBoxes = false,
  /** The cars in this race: the crowd's signs and flags carry their names and numbers. */
  fans: Fan[] = [],
): World {
  const theme = THEMES[track.theme];
  // The valley track uses a photographed sky (day, dusk) and takes its sun elevation from the photo.
  const photo = theme.scenery === 'valley' ? PHOTO_SKIES[timeOfDay] : undefined;
  const sky = photo ? withPhotoSun(SKIES[timeOfDay], photo) : SKIES[timeOfDay];
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(sky.fog, sky.fogDensity);
  scene.background = new THREE.Color(sky.fog);
  const disposables: { dispose(): void }[] = [];

  const valley = theme.scenery === 'valley';
  // Valley tracks reflect green-brown ground, not a cloud sea.
  const envGround = valley ? (sky.sky ? 0x3d4632 : 0x0c0f0c) : undefined;
  let env = skyEnvironment(renderer, sky, envGround, photo);
  // Photo not loaded yet: reflections and fog are redone once it is (see update).
  let photoPending = !!photo && !photoSkyReady(photo);
  const photoFog = (): void => {
    const h = photo ? photoHorizon(photo) : null;
    if (h) (scene.fog as THREE.FogExp2).color.copy(h);
  };
  scene.environment = env;
  scene.environmentIntensity = sky.envIntensity;
  disposables.push({ dispose: () => env.dispose() });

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
  const street = theme.scenery === 'street';
  // Street level: haze sets in sooner, so the far cells can be dropped without a visible edge.
  if (street) (scene.fog as THREE.FogExp2).density = sky.fogDensity * 2.4;
  // Valley: the mountains need to read through the haze (at dusk the full density turned them to orange smoke).
  if (theme.scenery === 'valley') (scene.fog as THREE.FogExp2).density = sky.fogDensity * 0.75;
  const cloudY = box.min.y - 48;
  const groundY = city ? box.min.y - 170 : cloudY - 140;

  const skyRig = createSky(sky, center, radius, cloudY, () => rng.next(), city || street || valley ? 0 : Math.round(34 * quality.scenery), !city && !street && !valley, photo);
  if (photo && !photoPending) photoFog();
  scene.add(skyRig.group, skyRig.world);
  disposables.push(skyRig);

  const trackVisual = buildTrackVisual(track, theme, sky);
  scene.add(trackVisual.group);
  disposables.push(trackVisual);
  addRoadDetail(scene, track, theme, sky, disposables);

  const passBys: PassBy[] = [];
  if (!street) {
    addPiers(scene, track, theme, groundY, disposables);
    const lamps = addLamps(scene, track, theme, sky, disposables, passBys);
    // Wet road under lit lamps: their reflections streak down the asphalt towards the camera.
    if (lamps.length && roadIsWet(theme, sky)) disposables.push(addWetStreaks(scene, lamps));
  }
  const { lights: startLights, board: startBoard } = addGantries(scene, track, theme, sky, track.name, disposables, passBys);
  const beacons: THREE.Vector3[] = street ? [] : addPylons(scene, track, theme, sky, disposables, passBys);
  let downtown: Downtown | null = null;
  if (street) {
    downtown = buildDowntown(scene, track, theme, sky, quality, passBys);
    disposables.push(downtown);
    beacons.push(...downtown.roofs);
  }

  const sc = quality.scenery;
  let terrain: Terrain | null = null;
  let stands: Grandstands | null = null;
  if (valley) {
    // The terrain shows the stands its ground first, so they go on dry land by the woods, and it keeps them clear.
    let standPlans: StandPlan[] = [];
    terrain = buildTerrain(scene, track, sky, quality, center, radius, () => rng.next(), (ground) => {
      standPlans = planGrandstands(track, ground);
      return { keepOut: standKeepOut(standPlans), pad: standPad(standPlans) };
    });
    addRoadside(scene, track, theme, sky, quality.scenery, disposables, passBys, standPlans);
    disposables.push(terrain);
    stands = addGrandstands(scene, standPlans, terrain.heightAt, sky, quality.scenery, Math.round(track.length) + 13, fans);
    disposables.push(stands);
    // The city: a cluster of towers on the valley floor where the mountains open up.
    const t = terrain;
    const cx = center.x + Math.cos(t.cityAngle) * (radius + 1700);
    const cz = center.z + Math.sin(t.cityAngle) * (radius + 1700);
    const spots = [];
    let base = Infinity;
    for (let i = 0; i < Math.round(30 * sc); i++) {
      const w = rng.range(24, 44);
      const x = cx + rng.range(-320, 320);
      const z = cz + rng.range(-320, 320);
      base = Math.min(base, Math.max(t.waterY, t.heightAt(x, z)));
      spots.push({ x, z, h: rng.range(140, 420), w, d: w * rng.range(0.7, 1.2) });
    }
    beacons.push(...addTowers(scene, rng, spots, base - 20, sky.lampsOn ? 0.35 : 0.02, sky.lampsOn ? 1.4 : 0, disposables));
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

  // Roadblocks: rows of concrete jersey barriers, a red lamp on each blinking when the lights are on.
  const blocks: { s: number; d: number; len: number; yaw: number }[] = [];
  const brng = new Rng(Math.round(track.length) + 77);
  for (const b of track.roadblocks) {
    const span = b.d1 - b.d0;
    const n = Math.max(1, Math.round(span / ROADBLOCK.block));
    for (let i = 0; i < n; i++) {
      blocks.push({ s: b.s + brng.range(-0.08, 0.08), d: b.d0 + ((i + 0.5) * span) / n, len: span / n - 0.06, yaw: brng.range(-0.03, 0.03) });
    }
  }
  let lamps: THREE.InstancedMesh | null = null;
  let glows: THREE.Points | null = null;
  if (blocks.length) {
    const geo = roadblockGeometry();
    const tex = roadblockTexture();
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0 });
    const inst = new THREE.InstancedMesh(geo, mat, blocks.length);
    const sc = new THREE.Matrix4();
    const yaw = new THREE.Matrix4();
    blocks.forEach((b, i) => {
      frameMatrix(track, b.s, b.d, 0, _m);
      inst.setMatrixAt(i, _m.multiply(yaw.makeRotationY(b.yaw)).multiply(sc.makeScale(b.len / ROADBLOCK.block, 1, 1)));
    });
    inst.castShadow = true;
    inst.receiveShadow = true;
    scene.add(inst);
    disposables.push(geo, tex, mat);
    if (sky.lampsOn) {
      // Two emergency beacons per block, one near each end, with a glow sprite each so a row reads from far away
      // (and in the dark Downtown tunnel). Instance 2i is the left lamp of block i, 2i + 1 the right one.
      const lgeo = mergeGeometries([
        new THREE.CylinderGeometry(0.1, 0.12, 0.07, 14).translate(0, 0.035, 0).toNonIndexed(),
        new THREE.SphereGeometry(0.1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.07, 0).toNonIndexed(),
      ])!;
      const lmat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
      lamps = new THREE.InstancedMesh(lgeo, lmat, blocks.length * 2);
      const glowPos = new Float32Array(blocks.length * 2 * 3);
      const p = new THREE.Vector3();
      blocks.forEach((b, i) => {
        const inset = Math.min(0.45, b.len * 0.2);
        for (let k = 0; k < 2; k++) {
          const d = b.d + (k ? 1 : -1) * (b.len / 2 - inset);
          frameMatrix(track, b.s, d, ROADBLOCK.height, _m);
          lamps!.setMatrixAt(i * 2 + k, _m);
          p.set(0, 0.09, 0).applyMatrix4(_m).toArray(glowPos, (i * 2 + k) * 3);
        }
      });
      lamps.frustumCulled = false;
      scene.add(lamps);
      const ggeo = new THREE.BufferGeometry();
      ggeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
      ggeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(glowPos.length), 3));
      const gtex = glowSpriteTexture();
      const gmat = new THREE.PointsMaterial({ size: 2.2, map: gtex, vertexColors: true, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false });
      glows = new THREE.Points(ggeo, gmat);
      glows.frustumCulled = false;
      scene.add(glows);
      disposables.push(lgeo, lmat, ggeo, gtex, gmat);
    }
  }
  const lampOn = new THREE.Color(0xff2a1a).multiplyScalar(6);
  const lampOff = new THREE.Color(0x400806);

  // Coins: polished gold, embossed rim, wreath and car; reeded edge.
  const coinTex = coinTextures();
  const coinGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.12, 32).rotateX(Math.PI / 2);
  const coinFace = new THREE.MeshStandardMaterial({
    color: 0xd9d2c4, // the headlights at night are strong: keep the gold from blooming into a ball
    map: coinTex.face,
    bumpMap: coinTex.bump,
    bumpScale: 3,
    metalness: 0.55,
    roughness: 0.55,
    emissive: new THREE.Color(0xff9a1a),
    emissiveMap: coinTex.face,
    emissiveIntensity: sky.lampsOn ? 0.16 : 0.04,
  });
  const coinEdge = new THREE.MeshStandardMaterial({ map: coinTex.edge, color: 0xd9d2c4, metalness: 0.55, roughness: 0.55, emissive: new THREE.Color(0xff9a1a), emissiveIntensity: sky.lampsOn ? 0.12 : 0.03 });
  coinTex.edge.repeat.set(1, 1);
  const coinMat = [coinEdge, coinFace, coinFace];
  disposables.push(coinTex.face, coinTex.bump, coinTex.edge, coinEdge);
  const coins = new THREE.InstancedMesh(coinGeo, coinMat, Math.max(1, track.coins.length));
  coins.count = showCoins ? track.coins.length : 0;
  coins.frustumCulled = false;
  scene.add(coins);
  disposables.push(coinGeo, coinFace);
  const coinBase = track.coins.map((c) => frameMatrix(track, c.s, c.d, c.y, new THREE.Matrix4()));
  const spin = new THREE.Matrix4();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);

  // Nitro bottles: candy-blue tanks with an orange label, a chrome valve and a black star knob, turning as they bob.
  const bottleTex = nitroBottleTexture();
  const bottleGeo = nitroBottleGeometry();
  const bottleMat = [
    new THREE.MeshStandardMaterial({ map: bottleTex, metalness: 0.55, roughness: 0.28, emissive: new THREE.Color(0x3a6bff), emissiveMap: bottleTex, emissiveIntensity: sky.lampsOn ? 0.55 : 0.22 }),
    new THREE.MeshStandardMaterial({ color: 0xe3e7ec, metalness: 1, roughness: 0.18 }),
    new THREE.MeshStandardMaterial({ color: 0x18191b, metalness: 0.1, roughness: 0.55 }),
  ];
  disposables.push(bottleTex);
  const bottles = new THREE.InstancedMesh(bottleGeo, bottleMat, Math.max(1, track.bottles.length));
  bottles.count = track.bottles.length;
  bottles.frustumCulled = false;
  scene.add(bottles);
  disposables.push(bottleGeo, ...bottleMat);
  const bottleBase = track.bottles.map((b) => frameMatrix(track, b.s, b.d, b.y, new THREE.Matrix4()));

  // Mystery boxes (catch-up items only): translucent amber cubes with a question mark, tumbling slowly.
  const boxTex = questionTexture();
  const boxGeo = new THREE.BoxGeometry(1.3, 1.3, 1.3);
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: boxTex, emissive: new THREE.Color(0xffb21a), emissiveMap: boxTex, emissiveIntensity: sky.lampsOn ? 1.2 : 0.7, metalness: 0.1, roughness: 0.35, transparent: true, opacity: 0.92 });
  const boxes = new THREE.InstancedMesh(boxGeo, boxMat, Math.max(1, track.boxes.length));
  boxes.count = showBoxes ? track.boxes.length : 0;
  boxes.frustumCulled = false;
  scene.add(boxes);
  disposables.push(boxTex, boxGeo, boxMat);
  const boxBase = track.boxes.map((b) => frameMatrix(track, b.s, b.d, b.y, new THREE.Matrix4()));
  const tumble = new THREE.Matrix4();
  const bob = new THREE.Matrix4();

  return {
    scene,
    track,
    theme,
    sky,
    lighting,
    trackVisual,
    coins,
    passBys: passBys.sort((a, b) => a.s - b.s),
    groundAt: terrain ? (x, z) => Math.max(terrain!.heightAt(x, z), terrain!.waterY - 0.9) : null,
    setStartLights(step: number) {
      startLights?.set(step);
    },
    setStartBoard(text: string) {
      startBoard?.set(text);
    },
    update(time: number, cameraPos: THREE.Vector3, taken: PickupsTaken | null) {
      trackVisual.update(time);
      startBoard?.update();
      skyRig.update(time, cameraPos);
      if (photoPending && photo && photoSkyReady(photo)) {
        photoPending = false;
        const old = env;
        env = skyEnvironment(renderer, sky, envGround, photo);
        scene.environment = env;
        old.dispose();
        photoFog();
      }
      downtown?.update(cameraPos);
      terrain?.update(time, cameraPos);
      stands?.update(time);
      if (coins.count > 0) {
        spin.makeRotationY(time * 3);
        for (let i = 0; i < coinBase.length; i++) {
          if (taken?.coins[i]) coins.setMatrixAt(i, hidden);
          else coins.setMatrixAt(i, _m.multiplyMatrices(coinBase[i]!, spin));
        }
        coins.instanceMatrix.needsUpdate = true;
      }
      if (lamps) {
        // Emergency pattern: a quick double flash, left and right lamps alternating, each block on its own phase.
        const gc = glows!.geometry.getAttribute('color') as THREE.BufferAttribute;
        for (let i = 0; i < blocks.length; i++) {
          for (let k = 0; k < 2; k++) {
            const t = (time + i * 0.37 + k * 0.4) % 0.8;
            const on = t < 0.09 || (t > 0.16 && t < 0.25);
            const j = i * 2 + k;
            lamps.setColorAt(j, on ? lampOn : lampOff);
            const g = on ? 1 : 0.06;
            gc.setXYZ(j, g, g * 0.12, g * 0.06);
          }
        }
        lamps.instanceColor!.needsUpdate = true;
        gc.needsUpdate = true;
      }
      if (bottles.count > 0) {
        spin.makeRotationY(time * 2.2);
        for (let i = 0; i < bottleBase.length; i++) {
          bob.makeTranslation(0, Math.sin(time * 3 + i) * 0.12, 0).multiply(spin);
          bottles.setMatrixAt(i, taken?.bottles[i] ? hidden : _m.multiplyMatrices(bottleBase[i]!, bob));
        }
        bottles.instanceMatrix.needsUpdate = true;
      }
      if (boxes.count > 0) {
        for (let i = 0; i < boxBase.length; i++) {
          tumble.makeRotationFromEuler(_e.set(0.35, time * 1.4 + i * 0.7, 0.2));
          bob.makeTranslation(0, Math.sin(time * 2.4 + i) * 0.15, 0).multiply(tumble);
          boxes.setMatrixAt(i, taken?.boxes[i] ? hidden : _m.multiplyMatrices(boxBase[i]!, bob));
        }
        boxes.instanceMatrix.needsUpdate = true;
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

/** Mystery box face: amber panel, dark frame, bold question mark. */
function questionTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#ffb21a';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#3a2a08';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 118, 118);
  g.fillStyle = '#fff6dc';
  g.font = 'bold 96px "Barlow Condensed", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('?', 64, 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * One jersey barrier, ROADBLOCK.block long along local x, centred on x = 0, standing on y = 0, ROADBLOCK.depth deep in z:
 * a sloped base on three feet (two slots between them, like the real thing) under a tall slab.
 * UVs: u along the block, v = height, matching roadblockTexture.
 */
function roadblockGeometry(): THREE.BufferGeometry {
  const half = ROADBLOCK.block / 2;
  const hd = ROADBLOCK.depth / 2;
  const H = ROADBLOCK.height;
  const extrude = (pts: [number, number][], x0: number, x1: number): THREE.BufferGeometry => {
    const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, steps: 1 });
    // Shape (z, y) extruded along +z: turn the extrusion axis into +x.
    g.rotateY(Math.PI / 2).translate(x0, 0, 0);
    return g; // extrusions are already non-indexed
  };
  const FOOT = 0.17;
  const body = extrude([[-hd, FOOT], [hd, FOOT], [hd, 0.3], [0.2, 0.45], [0.13, H], [-0.13, H], [-0.2, 0.45], [-hd, 0.3]], -half, half);
  const feet = [[-half, -0.78], [-0.42, 0.42], [0.78, half]].map(([a, b]) => extrude([[-hd, 0], [hd, 0], [hd, FOOT], [-hd, FOOT]], a!, b!));
  const g = mergeGeometries([body, ...feet])!;
  const pos = g.attributes['position'] as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + half) / ROADBLOCK.block;
    uv[i * 2 + 1] = pos.getY(i) / H;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/**
 * Nitrous bottle, about 1.35 m tall and centred on its middle: groups 0 = body (wrap UVs: u around, v = height),
 * 1 = chrome valve and outlet, 2 = black star knob.
 */
export function nitroBottleGeometry(): THREE.BufferGeometry {
  const prof: [number, number][] = [
    [0, -0.55], [0.2, -0.55], [0.27, -0.54], [0.3, -0.5], [0.3, -0.3], [0.3, 0], [0.3, 0.3], [0.29, 0.37],
    [0.26, 0.43], [0.2, 0.49], [0.12, 0.53], [0.075, 0.55], [0, 0.55],
  ];
  const body = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 28).toNonIndexed();
  const pos = body.attributes['position'] as THREE.BufferAttribute;
  const uv = body.attributes['uv'] as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) + 0.55) / 1.1);
  const chrome = mergeGeometries([
    new THREE.CylinderGeometry(0.055, 0.07, 0.16, 14).translate(0, 0.63, 0).toNonIndexed(),
    new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10).rotateZ(Math.PI / 2).translate(0.07, 0.64, 0).toNonIndexed(),
    new THREE.CylinderGeometry(0.02, 0.02, 0.08, 8).translate(0, 0.74, 0).toNonIndexed(),
  ])!;
  const star = new THREE.Shape();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r = i % 2 ? 0.07 : 0.13;
    if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const knob = new THREE.ExtrudeGeometry(star, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 })
    .rotateX(-Math.PI / 2)
    .translate(0, 0.77, 0);
  for (const g of [chrome, knob]) g.deleteAttribute('uv');
  const strip = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    return g;
  };
  return mergeGeometries([strip(body.clone()).setAttribute('uv', uv), strip(chrome), strip(knob)].map((g, i) => {
    if (i > 0) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((g.attributes['position'] as THREE.BufferAttribute).count * 2), 2));
    return g;
  }), true)!;
}

/** Soft round glow for the roadblock beacons: a bright core falling off to nothing at the edge. */
function glowSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.18, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
