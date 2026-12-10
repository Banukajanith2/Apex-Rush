import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, inRange, Rng, sampleTrack, TrackFlag, type Track } from '@apex/shared';
import type { SkyStyle, ThemeStyle } from './themes';
import { pylonTowers, PYLON_REACH, type PassBy } from './scenery';
import { frameMatrix } from './world';
import { canvas, finish } from './textures';
import type { StandPlan } from './grandstands';
import { addTyreWalls, inTyreRun, tightBends, tyreWallRuns } from './tyreWalls';
import { inVillage } from './village';

/**
 * Track furniture on the barrier crest (bridge-style tracks with a barrier: Skyline so far):
 * - Chevron boards along the outside of the tighter bends, arrows pointing into the turn, a board every 9 m from
 *   just before the bend to its exit. Retroreflective after dusk (they light up a little, as if in the headlights).
 * - Tyre walls (tyreWalls.ts) on the outside of the same bends, the chevrons above them.
 * - Catch fences: steel posts every 3 m with chain-link between them, in runs of 140-260 m on alternating sides,
 *   never under the cable-stayed spans.
 *   The mesh is see-through, so the woods and mountains still show behind it.
 */
const S = createSample();
type Disp = { dispose(): void }[];

/** Height of the barrier crest and the top of the steel rail (trackMesh: BAR_H, RAIL_Y1). */
const CREST = 0.9;
const RAIL_TOP = 1.38;
const FENCE_TOP = 3.4;
/** Lamps stand on the crest every 34 m from s = 18 (scenery.addLamps): keep boards and fence posts off them. */
const nearLamp = (s: number): boolean => {
  const k = (s - 18) / 34;
  return Math.abs(k - Math.round(k)) * 34 < 2.5;
};

export function addRoadside(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, quality: number, disp: Disp, pass: PassBy[], stands: StandPlan[] = []): void {
  const L = track.length;
  const blocked = (s: number): boolean => {
    sampleTrack(track, s, S);
    return (S.flags & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.OPEN_EDGE | TrackFlag.RAMP)) !== 0 || S.uy < 0.95 || inRange(track, track.loops, s, 25) || inRange(track, track.tunnels, s, 6);
  };

  // ---- Tyre walls on the outside of the tight bends (in place of the barrier).
  const tyres = tyreWallRuns(track);
  addTyreWalls(scene, track, tyres, quality, disp);

  // ---- Chevrons.
  const right: THREE.Matrix4[] = [];
  const left: THREE.Matrix4[] = [];
  const bends = tightBends(track);
  const m = new THREE.Matrix4();
  const turn = new THREE.Matrix4();
  for (const b of bends) {
    // Outside of the bend: curvR > 0 bends right, so the boards stand on the left.
    const side = -b.dir;
    for (let s = b.s0 - 20; s <= b.s1 + 4; s += 9) {
      const ss = (s + L) % L;
      if (blocked(ss) || nearLamp(ss) || inVillage(track, ss, 4)) continue;
      sampleTrack(track, ss, S);
      const d = side * (S.width / 2 + 0.3);
      // Turned a little towards the cars coming into the bend.
      frameMatrix(track, ss, d, 0, m).multiply(turn.makeRotationY(side * 0.28));
      (b.dir > 0 ? right : left).push(m.clone());
      pass.push({ s: ss, d, size: 0 });
    }
  }
  if (right.length + left.length) {
    const tex = chevronBoardTexture();
    const texL = tex.clone();
    texL.repeat.x = -1;
    texL.offset.x = 1;
    texL.needsUpdate = true;
    const glow = sky.lampsOn ? 0.55 : 0;
    const face = (map: THREE.Texture): THREE.MeshStandardMaterial =>
      new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow, envMapIntensity: 0.4 });
    const faceR = face(tex);
    const faceL = face(texL);
    const back = new THREE.MeshStandardMaterial({ color: theme.steel, metalness: 0.6, roughness: 0.5 });
    // Board (box: +z face carries the chevron) on a post from the barrier crest.
    const board = new THREE.BoxGeometry(1.2, 0.9, 0.04).translate(0, 1.95, 0);
    const post = new THREE.BoxGeometry(0.08, 1.05, 0.06).translate(0, CREST + 0.52, -0.05);
    disp.push(tex, texL, faceR, faceL, back, board, post);
    for (const [mats, mat] of [
      [right, faceR],
      [left, faceL],
    ] as const) {
      if (!mats.length) continue;
      const bm = new THREE.InstancedMesh(board, [back, back, back, back, mat, back], mats.length);
      const pm = new THREE.InstancedMesh(post, back, mats.length);
      mats.forEach((x, i) => {
        bm.setMatrixAt(i, x);
        pm.setMatrixAt(i, x);
      });
      bm.castShadow = true;
      scene.add(bm, pm);
    }
  }

  // ---- Catch fences.
  const rng = new Rng(Math.round(L * 3) + (track.reversed ? 5 : 0));
  const runs: { s0: number; s1: number; side: number }[] = [];
  let side = rng.chance(0.5) ? 1 : -1;
  for (let s = 60; s < L - 60; ) {
    const len = rng.range(140, 260);
    runs.push({ s0: s, s1: Math.min(L - 40, s + len), side });
    side = -side;
    s += len + rng.range(180, 420);
  }
  // A catch fence in front of every grandstand; the random runs make way for it.
  for (const st of stands) {
    for (let i = runs.length - 1; i >= 0; i--) {
      const r = runs[i]!;
      if (r.s1 > st.s0 - 30 && r.s0 < st.s1 + 30) runs.splice(i, 1);
    }
    runs.push({ s0: st.s0, s1: st.s1, side: st.side });
  }
  // No fence on the cable-stayed spans: the stays come down to both edges of the road there.
  const towers = pylonTowers(track);
  const underStays = (s: number): boolean => towers.some((t) => Math.abs(s - t) < PYLON_REACH + 12);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const rail: number[] = [];
  const railIdx: number[] = [];
  const posts: THREE.Matrix4[] = [];
  const P = new THREE.Vector3();
  for (const r of runs) {
    let prev = -1;
    let prevR = -1;
    for (let s = r.s0; s <= r.s1; s += 3) {
      if (blocked(s) || underStays(s) || inTyreRun(tyres, L, s, r.side) || inVillage(track, s, 4)) {
        prev = prevR = -1;
        continue;
      }
      sampleTrack(track, s, S);
      const d = r.side * (S.width / 2 + 0.42);
      const at = (y: number): THREE.Vector3 => P.set(S.px + S.rx * d + S.ux * y, S.py + S.ry * d + S.uy * y, S.pz + S.rz * d + S.uz * y);
      const base = pos.length / 3;
      pos.push(...at(RAIL_TOP).toArray(), ...at(FENCE_TOP).toArray());
      // 0.5 m texture tiles along and up the fence.
      uv.push(s / 0.5, 0, s / 0.5, (FENCE_TOP - RAIL_TOP) / 0.5);
      if (prev >= 0) idx.push(prev, base, prev + 1, prev + 1, base, base + 1);
      prev = base;
      const rb = rail.length / 3;
      rail.push(...at(FENCE_TOP - 0.03).toArray(), ...at(FENCE_TOP + 0.04).toArray());
      if (prevR >= 0) railIdx.push(prevR, rb, prevR + 1, prevR + 1, rb, rb + 1);
      prevR = rb;
      if (!nearLamp(s)) posts.push(frameMatrix(track, s, d, 0, new THREE.Matrix4()));
    }
  }
  if (idx.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const tex = chainLinkTexture();
    // Alpha-blended: far away the mesh averages into a light haze instead of vanishing (alpha test) or shimmering.
    const mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xb9bec4, metalness: 0.55, roughness: 0.45, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.5 });
    const mesh = new THREE.Mesh(g, mat);
    mesh.renderOrder = 4;
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(rail, 3));
    rg.setIndex(railIdx);
    rg.computeVertexNormals();
    const steel = new THREE.MeshStandardMaterial({ color: theme.steel, metalness: 0.7, roughness: 0.45, side: THREE.DoubleSide });
    const railMesh = new THREE.Mesh(rg, steel);
    const postGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.035, 0.035, FENCE_TOP - CREST + 0.06, 6).translate(0, (FENCE_TOP + CREST) / 2, 0),
      new THREE.CylinderGeometry(0.05, 0.05, 0.05, 6).translate(0, FENCE_TOP + 0.06, 0),
    ])!;
    const pm = new THREE.InstancedMesh(postGeo, steel, Math.max(1, posts.length));
    posts.forEach((x, i) => pm.setMatrixAt(i, x));
    pm.count = posts.length;
    scene.add(mesh, railMesh, pm);
    disp.push(g, tex, mat, rg, steel, postGeo);
  }
}

/** A red chevron pointing right on a white board with a red border (mirrored for left bends). */
function chevronBoardTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 96);
  g.fillStyle = '#f2f0ea';
  g.fillRect(0, 0, 128, 96);
  g.fillStyle = '#d0201c';
  g.fillRect(0, 0, 128, 7);
  g.fillRect(0, 89, 128, 7);
  g.fillRect(0, 0, 6, 96);
  g.fillRect(122, 0, 6, 96);
  g.beginPath();
  g.moveTo(34, 14);
  g.lineTo(62, 14);
  g.lineTo(96, 48);
  g.lineTo(62, 82);
  g.lineTo(34, 82);
  g.lineTo(68, 48);
  g.closePath();
  g.fill();
  // Weathering: a faint grime gradient at the bottom.
  const gr = g.createLinearGradient(0, 60, 0, 96);
  gr.addColorStop(0, 'rgba(60,50,40,0)');
  gr.addColorStop(1, 'rgba(60,50,40,0.18)');
  g.fillStyle = gr;
  g.fillRect(0, 60, 128, 36);
  const t = finish(c, true, false);
  t.anisotropy = 8;
  return t;
}

/** Chain-link: wire diamonds on a transparent ground, one 0.5 m tile (6 diamonds each way). */
function chainLinkTexture(): THREE.CanvasTexture {
  const N = 128;
  const [c, g] = canvas(N, N);
  g.clearRect(0, 0, N, N);
  g.strokeStyle = 'rgba(225,230,235,0.95)';
  g.lineWidth = 2.2;
  const n = 6;
  const step = N / n;
  for (let i = -n; i <= 2 * n; i++) {
    g.beginPath();
    g.moveTo(i * step, 0);
    g.lineTo(i * step + N, N);
    g.stroke();
    g.beginPath();
    g.moveTo(i * step, N);
    g.lineTo(i * step + N, 0);
    g.stroke();
  }
  const t = finish(c, true, true);
  t.anisotropy = 8;
  return t;
}
