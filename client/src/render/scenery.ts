import { worldDetail } from './photoDetail';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, inRange, sampleTrack, TrackFlag, type Rng, type Track } from '@apex/shared';
import { onGround, type SkyStyle, type ThemeStyle } from './themes';
import type { WetLight } from './wetStreaks';
import { ledBoard, type LedBoard } from './ledBoard';
import { villageSpan } from './village';
import { concreteTexture, coneTexture, facadeTextures, haloTexture, signTexture } from './textures';

const S = createSample();
type Disp = { dispose(): void }[];

/** A roadside object the car can whoosh past: track position, lateral offset (0 = spans the road), loudness class. */
export interface PassBy {
  s: number;
  d: number;
  size: number;
}

// ---------------------------------------------------------------------------------------------
// Noise
// ---------------------------------------------------------------------------------------------

function hash3(x: number, y: number, z: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144665) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise2(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash3(xi, yi, 0, seed);
  const b = hash3(xi + 1, yi, 0, seed);
  const c = hash3(xi, yi + 1, 0, seed);
  const d = hash3(xi + 1, yi + 1, 0, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm2(x: number, y: number, seed: number, oct = 5): number {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < oct; i++) {
    s += a * noise2(x, y, seed + i * 31);
    x *= 2.02;
    y *= 2.02;
    a *= 0.5;
  }
  return s;
}

export function ridged(x: number, y: number, seed: number): number {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < 5; i++) {
    const n = 1 - Math.abs(noise2(x, y, seed + i * 17) * 2 - 1);
    s += a * n * n;
    x *= 2.1;
    y *= 2.1;
    a *= 0.5;
  }
  return s;
}

// ---------------------------------------------------------------------------------------------
// Terrain features (heightfields on a disc)
// ---------------------------------------------------------------------------------------------

type Palette = (h: number, slope: number, n: number, out: THREE.Color) => void;

function heightfield(res: number, height: (x: number, z: number) => number, palette: Palette, seed: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(2, 2, res, res).rotateX(-Math.PI / 2);
  const p = g.attributes['position'] as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const nrm = g.attributes['normal'] as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    palette(p.getY(i), 1 - nrm.getY(i), noise2(p.getX(i) * 9, p.getZ(i) * 9, seed), c);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Desert buttes with layered strata, standing out of the cloud sea. */
export function addMesas(scene: THREE.Scene, rng: Rng, center: THREE.Vector3, radius: number, cloudY: number, count: number, disp: Disp): void {
  const geos: THREE.BufferGeometry[] = [];
  const bands = [0xa4583a, 0xc27a4e, 0x8e4a35, 0xd29a68, 0xb0634a].map((c) => new THREE.Color(c));
  const talus = new THREE.Color(0x9a6a50);
  for (let i = 0; i < count; i++) {
    const seed = 300 + i * 11;
    const g = heightfield(
      80,
      (x, z) => {
        const r = Math.hypot(x, z) * (1 + (fbm2(x * 2 + seed, z * 2, seed, 3) - 0.5) * 0.5);
        const plateau = 1 - THREE.MathUtils.smoothstep(r, 0.48, 0.58);
        const apron = (1 - THREE.MathUtils.smoothstep(r, 0.55, 1)) * 0.22;
        return Math.max(plateau, apron) + fbm2(x * 8, z * 8, seed + 5, 3) * 0.03;
      },
      (h, slope, n, out) => {
        const band = Math.floor(h * 14 + n * 0.8);
        out.copy(bands[((band % bands.length) + bands.length) % bands.length]!);
        if (slope < 0.25) out.lerp(talus, 0.5);
        out.multiplyScalar(0.85 + n * 0.3);
      },
      seed,
    );
    const R = rng.range(160, 420);
    const H = rng.range(160, 380);
    const a = rng.range(0, Math.PI * 2);
    const d = radius + rng.range(250, 2000);
    g.scale(R, H, R);
    g.rotateY(rng.range(0, 6));
    g.translate(center.x + Math.cos(a) * d, cloudY - 40, center.z + Math.sin(a) * d);
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false)!;
  for (const g of geos) g.dispose();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  scene.add(new THREE.Mesh(merged, mat));
  disp.push(merged, mat);
}

// ---------------------------------------------------------------------------------------------
// Towers
// ---------------------------------------------------------------------------------------------

function boxUv(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  const p = g.attributes['position'] as THREE.BufferAttribute;
  const n = g.attributes['normal'] as THREE.BufferAttribute;
  const uv = g.attributes['uv'] as THREE.BufferAttribute;
  // Facade texture: 8 bays x 16 floors per tile, ~3.6 m per floor and bay.
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i));
    const ny = Math.abs(n.getY(i));
    const px = p.getX(i);
    const py = p.getY(i) + h / 2;
    const pz = p.getZ(i);
    if (ny > 0.5) uv.setXY(i, 0.01, 0.01);
    else uv.setXY(i, (nx > 0.5 ? pz : px) / 28.8, py / 57.6);
  }
  g.translate(x, y + h / 2, z);
  return g;
}

/** Glass and steel towers. `lit` share of windows glows (night/dusk). Returns roof positions. */
export function addTowers(
  scene: THREE.Scene,
  rng: Rng,
  spots: { x: number; z: number; h: number; w: number; d: number }[],
  baseY: number,
  litShare: number,
  emissive: number,
  disp: Disp,
): THREE.Vector3[] {
  const geos: THREE.BufferGeometry[] = [];
  const roofs: THREE.Vector3[] = [];
  for (const t of spots) {
    geos.push(boxUv(t.w, t.h, t.d, t.x, baseY, t.z));
    // Set-back crown and roof plant.
    if (rng.chance(0.6)) {
      const h2 = t.h * rng.range(0.08, 0.2);
      geos.push(boxUv(t.w * 0.72, h2, t.d * 0.72, t.x, baseY + t.h, t.z));
      roofs.push(new THREE.Vector3(t.x, baseY + t.h + h2, t.z));
    } else {
      roofs.push(new THREE.Vector3(t.x, baseY + t.h, t.z));
    }
    geos.push(boxUv(t.w * 0.3, 3, t.d * 0.3, t.x + t.w * 0.15, roofs[roofs.length - 1]!.y, t.z));
  }
  if (!geos.length) return roofs;
  const merged = mergeGeometries(geos, false)!;
  for (const g of geos) g.dispose();
  const fac = facadeTextures(7, litShare);
  const mat = new THREE.MeshStandardMaterial({
    map: fac.map,
    emissiveMap: fac.emissive,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: emissive,
    metalness: 0.55,
    roughness: 0.22,
    envMapIntensity: 1.1,
  });
  scene.add(new THREE.Mesh(merged, mat));
  disp.push(merged, mat, fac.map, fac.emissive);
  return roofs;
}

/** Red obstruction lights on roofs (night and dusk). */
export function addBeacons(scene: THREE.Scene, points: THREE.Vector3[], disp: Disp): THREE.PointsMaterial | null {
  if (!points.length) return null;
  const g = new THREE.BufferGeometry().setFromPoints(points.map((p) => p.clone().add(new THREE.Vector3(0, 2, 0))));
  const dot = haloTexture();
  const m = new THREE.PointsMaterial({ color: new THREE.Color(0xff2a20).multiplyScalar(3), map: dot, size: 12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  scene.add(new THREE.Points(g, m));
  disp.push(g, m, dot);
  return m;
}

// ---------------------------------------------------------------------------------------------
// Track furniture
// ---------------------------------------------------------------------------------------------

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();

/** Bridge piers under the deck down into the clouds: hammerhead column + crosshead. */
export function addPiers(scene: THREE.Scene, track: Track, theme: ThemeStyle, groundY: number, disp: Disp): void {
  const spots: number[] = [];
  for (let s = 40; s < track.length; s += 64) {
    sampleTrack(track, s, S);
    if (S.flags & (TrackFlag.LOOP | TrackFlag.GAP) || S.uy < 0.9 || inRange(track, track.gaps, s, 14) || inRange(track, track.loops, s, 30)) continue;
    spots.push(s);
  }
  const col = new THREE.BoxGeometry(3.2, 1, 2.2).translate(0, -0.5, 0);
  const head = new THREE.BoxGeometry(1, 1.6, 2.6).translate(0, -0.8, 0);
  const tex = concreteTexture(new THREE.Color(theme.concrete).multiplyScalar(0.85).getHex(), 21);
  tex.repeat.set(1, 20);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, envMapIntensity: 0.3 });
  if (onGround(theme)) worldDetail(mat, 'detail-castconcrete', 2.7, 1.2);
  const cols = new THREE.InstancedMesh(col, mat, spots.length);
  const heads = new THREE.InstancedMesh(head, mat, spots.length);
  spots.forEach((s, i) => {
    sampleTrack(track, s, S);
    const top = S.py - 0.55 - 2.3;
    const yaw = Math.atan2(S.tx, S.tz);
    _q.setFromEuler(_e.set(0, yaw, 0));
    cols.setMatrixAt(i, _m.compose(_p.set(S.px, top - 1.6, S.pz), _q, _s.set(1, Math.max(1, top - 1.6 - groundY), 1)));
    heads.setMatrixAt(i, _m.compose(_p.set(S.px, top, S.pz), _q, _s.set(Math.max(4, S.width - 5), 1, 1)));
  });
  cols.castShadow = false;
  scene.add(cols, heads);
  disp.push(col, head, tex, mat);
}

/** Street lights on the barrier crests (alternating sides) with glowing heads after dusk. */
/** Street lamps along the road; returns the lit lamps (for reflections on a wet road), none by day. */
export function addLamps(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, disp: Disp, pass: PassBy[] = []): WetLight[] {
  const spots: { s: number; side: number }[] = [];
  const village = villageSpan(track);
  let side = 1;
  for (let s = 18; s < track.length - 10; s += 34) {
    sampleTrack(track, s, S);
    if (S.flags & (TrackFlag.LOOP | TrackFlag.GAP | TrackFlag.OPEN_EDGE | TrackFlag.RAMP) || S.uy < 0.95 || inRange(track, track.loops, s, 25) || inRange(track, track.tunnels, s, 22)) continue;
    // Frostpeak's village has its own lanterns (village.ts).
    if (village && inRange(track, [village], s, 6)) continue;
    spots.push({ s, side });
    pass.push({ s, d: side * (S.width / 2 + 0.36), size: 0 });
    side = -side;
  }
  // From under the barrier top down to the ground, hidden inside the barrier where there is one (Frostpeak's village has
  // fences instead: standing on the barrier top, the poles floated there).
  const pole = new THREE.CylinderGeometry(0.09, 0.14, 10.4, 8).translate(0, 5.2 - 0.5, 0);
  const arm = new THREE.BoxGeometry(2.6, 0.12, 0.12).translate(-1.3, 9.2, 0);
  const lampHead = new THREE.BoxGeometry(0.9, 0.16, 0.36).translate(-2.5, 9.15, 0);
  const steel = new THREE.MeshStandardMaterial({ color: theme.steel, metalness: 0.8, roughness: 0.45 });
  const on = sky.lampsOn;
  // Frostpeak (winter, user): off by day, lit at dusk but softer than at night (dusk keeps its sky light), full at night.
  const level = theme.scenery === 'winter' && sky.sky ? 0.45 : 1;
  const headMat = new THREE.MeshBasicMaterial({ color: on ? new THREE.Color(0xffe2b0).multiplyScalar(5 * level) : new THREE.Color(0x8a8d92), toneMapped: !on });
  const poles = new THREE.InstancedMesh(pole, steel, spots.length);
  const arms = new THREE.InstancedMesh(arm, steel, spots.length);
  const heads = new THREE.InstancedMesh(lampHead, headMat, spots.length);
  const glow: THREE.Vector3[] = [];
  const pool: THREE.Vector3[] = [];
  const wet: WetLight[] = [];
  const basis = new THREE.Matrix4();
  spots.forEach(({ s, side }, i) => {
    sampleTrack(track, s, S);
    const d = side * (S.width / 2 + 0.36);
    // Arm points across the road: local -x is towards the centre when mirrored on the left.
    const rx = new THREE.Vector3(S.rx, S.ry, S.rz).multiplyScalar(side);
    const up = new THREE.Vector3(S.ux, S.uy, S.uz);
    const fwd = new THREE.Vector3().crossVectors(rx, up);
    basis.makeBasis(rx, up, fwd).setPosition(S.px + S.rx * d, S.py + S.ry * d, S.pz + S.rz * d);
    poles.setMatrixAt(i, basis);
    arms.setMatrixAt(i, basis);
    heads.setMatrixAt(i, basis);
    const hp = new THREE.Vector3(-2.5, 9.0, 0).applyMatrix4(basis);
    glow.push(hp);
    pool.push(new THREE.Vector3(-2.5, 0.05, 0).applyMatrix4(basis));
    wet.push({ pos: hp, foot: new THREE.Vector3(-2.5, 0, 0).applyMatrix4(basis), normal: up.clone(), color: new THREE.Color(0xffc98a), center: new THREE.Vector3(S.px, S.py, S.pz), right: new THREE.Vector3(S.rx, S.ry, S.rz), halfWidth: S.width / 2 });
  });
  poles.castShadow = true;
  scene.add(poles, arms, heads);
  disp.push(pole, arm, lampHead, steel, headMat);
  if (on && glow.length) {
    // No glow sprite round the head (user: only the lamp's real lit shape; bloom adds what a real lamp shows).
    // Pools of light on the asphalt.
    const dot = haloTexture();
    const pg = new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0xffc98a).multiplyScalar(0.35 * level), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const pools = new THREE.InstancedMesh(pg, pm, pool.length);
    pool.forEach((p, i) => {
      sampleTrack(track, spots[i]!.s, S);
      basis.makeBasis(new THREE.Vector3(S.rx, S.ry, S.rz), new THREE.Vector3(S.ux, S.uy, S.uz), new THREE.Vector3(-S.tx, -S.ty, -S.tz)).setPosition(p);
      pools.setMatrixAt(i, basis);
    });
    pools.renderOrder = 1;
    scene.add(pools);
    disp.push(dot, pg, pm);
  }
  return on ? wet : [];
}

/** The start lights on the start gantry: step 0 = dark, 1-3 = that many red pairs lit (3, 2, 1), 4 = all green (GO). */
export interface StartLights {
  set(step: number): void;
}

export function addGantries(
  scene: THREE.Scene,
  track: Track,
  theme: ThemeStyle,
  sky: SkyStyle,
  trackName: string,
  disp: Disp,
  pass: PassBy[] = [],
): { lights: StartLights | null; board: LedBoard | null } {
  let lights: StartLights | null = null;
  let led: LedBoard | null = null;
  const steel = new THREE.MeshStandardMaterial({ color: theme.steel, metalness: 0.8, roughness: 0.42 });
  disp.push(steel);
  const basis = new THREE.Matrix4();
  const place = (s: number, obj: THREE.Object3D): void => {
    sampleTrack(track, s, S);
    basis.makeBasis(new THREE.Vector3(S.rx, S.ry, S.rz), new THREE.Vector3(S.ux, S.uy, S.uz), new THREE.Vector3(-S.tx, -S.ty, -S.tz)).setPosition(S.px, S.py, S.pz);
    obj.matrixAutoUpdate = false;
    obj.matrix.copy(basis);
    scene.add(obj);
  };
  const gantry = (s: number, lines: string[], start: boolean): void => {
    pass.push({ s, d: 0, size: 1 });
    sampleTrack(track, s, S);
    const hw = S.width / 2 + 0.36;
    const H = start ? 8.2 : 7.2;
    const grp = new THREE.Group();
    // Down to the ground (inside the barrier where there is one; Frostpeak's village has none).
    const legGeo = new THREE.BoxGeometry(0.42, H + 1.4, 0.42).translate(0, (H + 1.4) / 2 - 0.5, 0);
    const beamGeo = new THREE.BoxGeometry(hw * 2 + 0.6, 0.5, 0.5);
    const beam2Geo = new THREE.BoxGeometry(hw * 2 + 0.6, 0.18, 0.18);
    disp.push(legGeo, beamGeo, beam2Geo);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, steel);
      leg.position.x = sx * hw;
      leg.castShadow = true;
      grp.add(leg);
    }
    const top = new THREE.Mesh(beamGeo, steel);
    top.position.y = H + 0.9;
    const low = new THREE.Mesh(beam2Geo, steel);
    low.position.y = H - 1.4;
    grp.add(top, low);
    // The start gantry carries an LED panel (READY / SET / GO, LAP n/N, FINISH), set from the race each frame.
    if (start) {
      led = ledBoard(9, 2.25, sky.lampsOn);
      led.object.position.set(0, H - 0.2, 0.2);
      led.set('');
      grp.add(led.object);
      disp.push(led);
      lights = startLights(grp, H - 1.52, disp);
      place(s, grp);
      return;
    }
    // Sign board facing oncoming drivers (+z side of the frame faces backwards along the track).
    const tex = signTexture(lines, theme.led);
    const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: new THREE.Color(0xffffff), emissiveMap: tex, emissiveIntensity: sky.lampsOn ? 0.35 : 0.05 });
    const boardGeo = new THREE.PlaneGeometry(start ? 9 : 7, start ? 2.25 : 1.75);
    disp.push(tex, boardMat, boardGeo);
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.set(start ? 0 : hw * 0.35, H - 0.2, 0.3);
    grp.add(board);
    place(s, grp);
  };
  const village = villageSpan(track);
  gantry(0, [], true);
  track.checkpoints.forEach((s, i) => {
    if (s < 30 || inRange(track, track.tunnels, s, 12)) return;
    // No steel gantries in Frostpeak's village (user: the metal doesn't match it).
    if (village && inRange(track, [village], s, 15)) return;
    gantry(s, [trackName.toUpperCase(), `SECTOR ${i + 1}`], false);
  });
  return { lights, board: led };
}

/**
 * Start lights (user: like real circuits, changing with 3, 2, 1, GO): a black panel under the start gantry's board with six
 * columns of lamps under hoods, a red row over a green row (user: one of each). On 3, 2 and 1 another pair of columns turns red; at GO
 * the reds go out and every green comes on. Lamps are one instanced mesh with per-lamp colour (unlit: dark glass).
 */
function startLights(grp: THREE.Group, top: number, disp: Disp): StartLights {
  const COLS = 6;
  const ROWS = 2;
  const PITCH = 0.58;
  const W = COLS * PITCH + 0.4;
  const Hp = ROWS * PITCH + 0.3;
  // Square top, rounded bottom corners (user), extruded 0.4 m deep and centred like a box.
  const R = 0.32;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, Hp / 2);
  shape.lineTo(W / 2, Hp / 2);
  shape.lineTo(W / 2, -Hp / 2 + R);
  shape.quadraticCurveTo(W / 2, -Hp / 2, W / 2 - R, -Hp / 2);
  shape.lineTo(-W / 2 + R, -Hp / 2);
  shape.quadraticCurveTo(-W / 2, -Hp / 2, -W / 2, -Hp / 2 + R);
  shape.closePath();
  const panelGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.2);
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x0d0e10, roughness: 0.6, metalness: 0.3 });
  const panel = new THREE.Mesh(panelGeo, panelMat);
  const y = top - Hp;
  panel.position.set(0, y + Hp / 2, 0.1);
  panel.castShadow = true;
  grp.add(panel);
  // Two hanger rods up to the lower beam.
  const rodGeo = new THREE.BoxGeometry(0.1, 0.3, 0.1);
  for (const sx of [-1, 1]) {
    const rod = new THREE.Mesh(rodGeo, panelMat);
    rod.position.set(sx * (W / 2 - 0.4), top + 0.1, 0);
    grp.add(rod);
  }
  disp.push(rodGeo);
  // Column dividers and a hood over every lamp.
  const hoodGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0, 0.1);
  const hoodMat = new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: 0.7, side: THREE.DoubleSide });
  const lampGeo = new THREE.CircleGeometry(0.2, 20);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
  const n = COLS * ROWS;
  const hoods = new THREE.InstancedMesh(hoodGeo, hoodMat, n);
  const lamps = new THREE.InstancedMesh(lampGeo, lampMat, n);
  const m = new THREE.Matrix4();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      const x = (c - (COLS - 1) / 2) * PITCH;
      const yy = y + Hp - 0.15 - PITCH / 2 - r * PITCH;
      m.makeTranslation(x, yy, 0.31);
      lamps.setMatrixAt(i, m);
      hoods.setMatrixAt(i, m);
    }
  }
  grp.add(hoods, lamps);
  disp.push(panelGeo, panelMat, hoodGeo, hoodMat, lampGeo, lampMat);
  const RED = new THREE.Color(0xff2216).multiplyScalar(5);
  const GREEN = new THREE.Color(0x22ff5a).multiplyScalar(4);
  const RED_OFF = new THREE.Color(0x2a0806);
  const GREEN_OFF = new THREE.Color(0x06200c);
  let shown = -1;
  const set = (step: number): void => {
    if (step === shown) return;
    shown = step;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const green = r === ROWS - 1;
        const on = green ? step === 4 : step >= 1 && step <= 3 && c < step * 2;
        lamps.setColorAt(r * COLS + c, green ? (on ? GREEN : GREEN_OFF) : on ? RED : RED_OFF);
      }
    }
    lamps.instanceColor!.needsUpdate = true;
  };
  set(0);
  return { set };
}

/** Cable-stayed pylons on the longest straight: two A-frame towers with fanned stays. */
/** Where the cable-stayed towers stand (s of each tower): mid-span of the two longest straights. Their cables reach
 * `PYLON_REACH` metres either way along both sides of the road. */
export const PYLON_REACH = 77;
export function pylonTowers(track: Track): number[] {
  const runs: { s: number; len: number }[] = [];
  let start = -1;
  for (let s = 0; s < track.length; s += 5) {
    sampleTrack(track, s, S);
    const straight = Math.abs(S.curvR) < 0.0025 && Math.abs(S.curvU) < 0.003 && !(S.flags & (TrackFlag.LOOP | TrackFlag.GAP | TrackFlag.RAMP | TrackFlag.OPEN_EDGE));
    if (straight && start < 0) start = s;
    if ((!straight || s + 5 >= track.length) && start >= 0) {
      runs.push({ s: start, len: s - start });
      start = -1;
    }
  }
  runs.sort((a, b) => b.len - a.len);
  const out: number[] = [];
  for (const run of runs.slice(0, 2)) {
    if (run.len < 160) continue;
    out.push(...(run.len > 320 ? [run.s + run.len * 0.3, run.s + run.len * 0.7] : [run.s + run.len / 2]));
  }
  return out;
}

export function addPylons(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, disp: Disp, pass: PassBy[] = []): THREE.Vector3[] {
  const tops: THREE.Vector3[] = [];
  const steel = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.concrete).multiplyScalar(0.95), roughness: 0.8, metalness: 0.1 });
  const cablePts: THREE.Vector3[] = [];
  const basis = new THREE.Matrix4();
  disp.push(steel);
  {
    const towers = pylonTowers(track);
    for (const ts of towers) {
      pass.push({ s: ts, d: 0, size: 1.5 });
      sampleTrack(track, ts, S);
      const hw = S.width / 2 + 1.6;
      const H = 46;
      const grp = new THREE.Group();
      for (const sx of [-1, 1]) {
        const legGeo = new THREE.BoxGeometry(1.4, H + 40, 1.8);
        disp.push(legGeo);
        const leg = new THREE.Mesh(legGeo, steel);
        // Lean the legs together towards the top.
        leg.position.set(sx * (hw + 2.5), (H - 40) / 2, 0);
        leg.rotation.z = sx * 0.06;
        leg.castShadow = true;
        grp.add(leg);
      }
      for (const y of [H - 6, H * 0.45]) {
        const xGeo = new THREE.BoxGeometry((hw + 2.5) * 2, 1.4, 1.6);
        disp.push(xGeo);
        const x = new THREE.Mesh(xGeo, steel);
        x.position.y = y;
        grp.add(x);
      }
      basis.makeBasis(new THREE.Vector3(S.rx, S.ry, S.rz), new THREE.Vector3(S.ux, S.uy, S.uz), new THREE.Vector3(-S.tx, -S.ty, -S.tz)).setPosition(S.px, S.py, S.pz);
      grp.matrixAutoUpdate = false;
      grp.matrix.copy(basis);
      scene.add(grp);
      for (const sx of [-1, 1]) {
        const anchor = new THREE.Vector3(sx * (hw + 0.9), H - 3, 0).applyMatrix4(basis);
        tops.push(new THREE.Vector3(sx * (hw + 0.9), H + 1, 0).applyMatrix4(basis));
        for (let k = 1; k <= 7; k++) {
          for (const dir of [-1, 1]) {
            const s2 = ts + dir * k * 11;
            sampleTrack(track, s2, S);
            const d = sx * (S.width / 2 + 0.9);
            cablePts.push(anchor.clone(), new THREE.Vector3(S.px + S.rx * d + S.ux * 1, S.py + S.ry * d + S.uy * 1, S.pz + S.rz * d + S.uz * 1));
          }
        }
      }
    }
  }
  if (cablePts.length) {
    const g = new THREE.BufferGeometry().setFromPoints(cablePts);
    const m = new THREE.LineBasicMaterial({ color: sky.lampsOn ? 0x8a93a3 : 0xd6dade, transparent: true, opacity: 0.8 });
    scene.add(new THREE.LineSegments(g, m));
    disp.push(g, m);
  }
  return tops;
}

/** Hazard models: traffic cone, oil drum, concrete block. */
export function hazardModel(theme: ThemeStyle): { geo: THREE.BufferGeometry; mat: THREE.Material; extra: THREE.Texture[] } {
  if (theme.hazard === 'cone') {
    const prof = [
      [0.0, 0.0],
      [0.42, 0.0],
      [0.42, 0.06],
      [0.3, 0.06],
      [0.07, 1.05],
      [0.0, 1.06],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(prof, 20);
    const uv = geo.attributes['uv'] as THREE.BufferAttribute;
    const pos = geo.attributes['position'] as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.06);
    const tex = coneTexture();
    tex.wrapS = THREE.RepeatWrapping;
    return { geo, mat: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), extra: [tex] };
  }
  if (theme.hazard === 'barrel') {
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 1.15, 18).translate(0, 0.575, 0);
    const tex = coneTexture();
    return { geo, mat: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.2 }), extra: [tex] };
  }
  const geo = new THREE.BoxGeometry(1.8, 0.9, 0.6).translate(0, 0.45, 0);
  const tex = concreteTexture(0x9a9893, 31);
  return { geo, mat: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), extra: [tex] };
}
