import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, inRange, sampleTrack, TrackFlag, type Rng, type Track } from '@apex/shared';
import type { SkyStyle, ThemeStyle } from './themes';
import { concreteTexture, coneTexture, facadeTextures, signTexture, softDotTexture } from './textures';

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

function noise2(x: number, y: number, seed: number): number {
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

function fbm2(x: number, y: number, seed: number, oct = 5): number {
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

function ridged(x: number, y: number, seed: number): number {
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

/** Snow-capped peaks that rise out of the cloud sea. */
export function addPeaks(scene: THREE.Scene, rng: Rng, center: THREE.Vector3, radius: number, cloudY: number, count: number, disp: Disp): void {
  const geos: THREE.BufferGeometry[] = [];
  const rock = new THREE.Color(0x5d5a57);
  const rockDark = new THREE.Color(0x3b3a3c);
  const snow = new THREE.Color(0xf1f4f8);
  for (let i = 0; i < count; i++) {
    const seed = 100 + i * 7;
    const g = heightfield(
      90,
      (x, z) => {
        const r = Math.hypot(x, z);
        const base = Math.max(0, 1 - r);
        const shape = Math.pow(base, 1.5);
        return shape * (0.55 + 0.6 * ridged(x * 1.6 + seed, z * 1.6, seed)) - 0.02;
      },
      (h, slope, n, out) => {
        out.copy(rock).lerp(rockDark, n * 0.6);
        const snowLine = 0.42 + n * 0.12;
        if (h > snowLine && slope < 0.55) out.lerp(snow, Math.min(1, (h - snowLine) * 6) * (1 - slope * 1.2));
      },
      seed,
    );
    const R = rng.range(420, 900);
    const H = rng.range(520, 1050);
    const a = rng.range(0, Math.PI * 2);
    const d = radius + rng.range(700, 2200);
    g.scale(R, H, R);
    g.rotateY(rng.range(0, 6));
    g.translate(center.x + Math.cos(a) * d, cloudY - 60, center.z + Math.sin(a) * d);
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false)!;
  for (const g of geos) g.dispose();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  scene.add(new THREE.Mesh(merged, mat));
  disp.push(merged, mat);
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
  const dot = softDotTexture();
  const m = new THREE.PointsMaterial({ color: new THREE.Color(0xff2a20).multiplyScalar(3), map: dot, size: 9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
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
export function addLamps(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, disp: Disp, pass: PassBy[] = []): void {
  const spots: { s: number; side: number }[] = [];
  let side = 1;
  for (let s = 18; s < track.length - 10; s += 34) {
    sampleTrack(track, s, S);
    if (S.flags & (TrackFlag.LOOP | TrackFlag.GAP | TrackFlag.OPEN_EDGE | TrackFlag.RAMP) || S.uy < 0.95 || inRange(track, track.loops, s, 25)) continue;
    spots.push({ s, side });
    pass.push({ s, d: side * (S.width / 2 + 0.36), size: 0 });
    side = -side;
  }
  const pole = new THREE.CylinderGeometry(0.09, 0.14, 9, 8).translate(0, 4.5 + 0.9, 0);
  const arm = new THREE.BoxGeometry(2.6, 0.12, 0.12).translate(-1.3, 9.2, 0);
  const lampHead = new THREE.BoxGeometry(0.9, 0.16, 0.36).translate(-2.5, 9.15, 0);
  const steel = new THREE.MeshStandardMaterial({ color: theme.steel, metalness: 0.8, roughness: 0.45 });
  const on = sky.lampsOn;
  const headMat = new THREE.MeshBasicMaterial({ color: on ? new THREE.Color(0xffe2b0).multiplyScalar(5) : new THREE.Color(0x8a8d92), toneMapped: !on });
  const poles = new THREE.InstancedMesh(pole, steel, spots.length);
  const arms = new THREE.InstancedMesh(arm, steel, spots.length);
  const heads = new THREE.InstancedMesh(lampHead, headMat, spots.length);
  const glow: THREE.Vector3[] = [];
  const pool: THREE.Vector3[] = [];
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
  });
  poles.castShadow = true;
  scene.add(poles, arms, heads);
  disp.push(pole, arm, lampHead, steel, headMat);
  if (on && glow.length) {
    const dot = softDotTexture();
    const g = new THREE.BufferGeometry().setFromPoints(glow);
    const m = new THREE.PointsMaterial({ color: new THREE.Color(0xffd9a0).multiplyScalar(1.6), map: dot, size: 1.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const pts = new THREE.Points(g, m);
    scene.add(pts);
    // Pools of light on the asphalt.
    const pg = new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0xffc98a).multiplyScalar(0.35), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const pools = new THREE.InstancedMesh(pg, pm, pool.length);
    pool.forEach((p, i) => {
      sampleTrack(track, spots[i]!.s, S);
      basis.makeBasis(new THREE.Vector3(S.rx, S.ry, S.rz), new THREE.Vector3(S.ux, S.uy, S.uz), new THREE.Vector3(-S.tx, -S.ty, -S.tz)).setPosition(p);
      pools.setMatrixAt(i, basis);
    });
    pools.renderOrder = 1;
    scene.add(pools);
    disp.push(dot, g, m, pg, pm);
  }
}

/** Overhead sign gantries at checkpoints, and the start/finish gantry with a light bar. */
export function addGantries(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, trackName: string, disp: Disp, pass: PassBy[] = []): void {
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
    const legGeo = new THREE.BoxGeometry(0.42, H, 0.42).translate(0, H / 2 + 0.9, 0);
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
    // Sign board facing oncoming drivers (+z side of the frame faces backwards along the track).
    const tex = signTexture(lines, theme.led);
    const boardMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: new THREE.Color(0xffffff), emissiveMap: tex, emissiveIntensity: sky.lampsOn ? 0.35 : 0.05 });
    const boardGeo = new THREE.PlaneGeometry(start ? 9 : 7, start ? 2.25 : 1.75);
    disp.push(tex, boardMat, boardGeo);
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.set(start ? 0 : hw * 0.35, H - 0.2, 0.3);
    grp.add(board);
    if (start) {
      // Start light bar.
      const barGeo = new THREE.BoxGeometry(hw * 1.6, 0.22, 0.12);
      const barMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.led).multiplyScalar(2.5), toneMapped: false });
      disp.push(barGeo, barMat);
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(0, H + 0.4, 0.32);
      grp.add(bar);
    }
    place(s, grp);
  };
  gantry(0, ['START / FINISH', trackName.toUpperCase()], true);
  track.checkpoints.forEach((s, i) => {
    if (s < 30 || inRange(track, track.tunnels, s, 12)) return;
    gantry(s, [trackName.toUpperCase(), `SECTOR ${i + 1}`], false);
  });
}

/** Cable-stayed pylons on the longest straight: two A-frame towers with fanned stays. */
export function addPylons(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, disp: Disp, pass: PassBy[] = []): THREE.Vector3[] {
  // Find straight runs.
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
  const tops: THREE.Vector3[] = [];
  const steel = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.concrete).multiplyScalar(0.95), roughness: 0.8, metalness: 0.1 });
  const cablePts: THREE.Vector3[] = [];
  const basis = new THREE.Matrix4();
  disp.push(steel);
  for (const run of runs.slice(0, 2)) {
    if (run.len < 160) continue;
    const towers = run.len > 320 ? [run.s + run.len * 0.3, run.s + run.len * 0.7] : [run.s + run.len / 2];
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
