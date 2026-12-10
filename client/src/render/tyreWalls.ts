import * as THREE from 'three';
import { createSample, inRange, Rng, sampleTrack, TrackFlag, type Track } from '@apex/shared';
import { canvas, finish } from './textures';
import { villageSpan } from './village';

/**
 * Tyre walls on the outside of the tighter bends (valley tracks): stacks of five old tyres, painted in red and white
 * runs, standing where the concrete barrier would be (trackMesh leaves the barrier and rail out there). The physical
 * wall is unchanged: the stacks' inner face sits on the road edge, like the barrier's foot.
 */
const S = createSample();
type Disp = { dispose(): void }[];

export interface Bend {
  s0: number;
  s1: number;
  /** curvR sign: +1 bends right. */
  dir: number;
}
export interface TyreRun {
  s0: number;
  s1: number;
  /** Side of the road (+1 right). */
  side: number;
}

/** Bends tighter than ~160 m radius (the ones with chevron boards), at least 16 m long. */
export function tightBends(track: Track): Bend[] {
  const L = track.length;
  const THRESH = 0.0062;
  const bends: Bend[] = [];
  let run: Bend | null = null;
  for (let s = 0; s < L; s += 2) {
    const k = sampleTrack(track, s, S).curvR;
    const dir = Math.sign(k);
    if (Math.abs(k) > THRESH && (!run || run.dir === dir)) {
      if (!run) run = { s0: s, s1: s, dir };
      run.s1 = s;
    } else if (run) {
      if (run.s1 - run.s0 > 16) bends.push(run);
      run = null;
    }
  }
  if (run && run.s1 - run.s0 > 16) bends.push(run);
  return bends;
}

/** Where a barrier can stand at all (no gaps, loops, ramps, open edges or steep sections). */
export function barrierBlocked(track: Track, s: number): boolean {
  sampleTrack(track, ((s % track.length) + track.length) % track.length, S);
  return (S.flags & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.OPEN_EDGE | TrackFlag.RAMP)) !== 0 || S.uy < 0.95 || inRange(track, track.loops, s, 25);
}

/** Tyre-wall runs: the outside of every tight bend, from 24 m before it to 10 m after it. */
export function tyreWallRuns(track: Track): TyreRun[] {
  const runs = tightBends(track).map((b) => ({ s0: b.s0 - 24, s1: b.s1 + 10, side: -b.dir }));
  // None through Frostpeak's village (wooden fences there).
  const v = villageSpan(track);
  if (!v) return runs;
  return runs.flatMap((r) => {
    const out: TyreRun[] = [];
    if (r.s0 < v.s0) out.push({ ...r, s1: Math.min(r.s1, v.s0 - 2) });
    if (r.s1 > v.s1) out.push({ ...r, s0: Math.max(r.s0, v.s1 + 2) });
    return out.filter((x) => x.s1 - x.s0 > 12);
  });
}

/** Whether s (any lap position) on this side lies in a tyre-wall run. */
export function inTyreRun(runs: TyreRun[], L: number, s: number, side: number): boolean {
  for (const r of runs) {
    if (r.side !== side) continue;
    const a = (((s - r.s0) % L) + L) % L;
    if (a <= r.s1 - r.s0) return true;
  }
  return false;
}

const TYRES = 5;
const TYRE_H = 0.22;
const R_OUT = 0.31;
const R_GROOVE = 0.262;
const R_HOLE = 0.165;
/** Height of a stack (also used by the chevron posts). */
export const TYRE_TOP = TYRES * TYRE_H;

/**
 * One stack as a single mesh: each tyre is three rings (lower shoulder, tread, upper shoulder) with its own normals, so
 * the grooves between tyres stay sharp; a top tyre's sidewall and the dark hole. Vertex colour darkens the shoulders and
 * the grime at the foot.
 */
function stackGeometry(seg: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const ring = (r: number, y: number, ny: number, shade: number, v: number): number => {
    const base = pos.length / 3;
    const nh = Math.sqrt(1 - ny * ny);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push(c * r, y, s * r);
      nor.push(c * nh, ny, s * nh);
      col.push(shade, shade, shade);
      uv.push(j / seg, v);
    }
    return base;
  };
  const join = (a: number, b: number): void => {
    for (let j = 0; j < seg; j++) idx.push(a + j, b + j, a + j + 1, a + j + 1, b + j, b + j + 1);
  };
  for (let i = 0; i < TYRES; i++) {
    const y0 = i * TYRE_H;
    // Grime at the foot of the stack.
    const g = i === 0 ? 0.72 : i === 1 ? 0.9 : 1;
    const lo = ring(R_GROOVE, y0 + 0.004, -0.62, 0.42 * g, 0);
    const mid = ring(R_OUT, y0 + TYRE_H / 2, 0, 1 * g, 0.5);
    const hi = ring(R_GROOVE, y0 + TYRE_H - 0.004, 0.62, 0.42 * g, 1);
    join(lo, mid);
    join(mid, hi);
  }
  // Top: the upper tyre's sidewall (flat ring) and the hole, a dark disc a little lower.
  const top = TYRE_TOP - 0.004;
  const o = ring(R_GROOVE, top, 1, 0.55, 0);
  const inner = ring(R_HOLE, top - 0.01, 1, 0.5, 1);
  join(o, inner);
  const hole = ring(R_HOLE, top - 0.06, 1, 0.06, 0);
  const c = pos.length / 3;
  pos.push(0, top - 0.06, 0);
  nor.push(0, 1, 0);
  col.push(0.06, 0.06, 0.06);
  uv.push(0.5, 0.5);
  for (let j = 0; j < seg; j++) idx.push(hole + j, c, hole + j + 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

/** Worn tread blocks across the tread band (v 0..1 is one tyre's lower shoulder to upper shoulder). */
function treadTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 32;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#d8d8d8';
  g.fillRect(0, 0, W, H);
  const rng = new Rng(77);
  g.fillStyle = 'rgba(40,40,40,0.55)';
  // Blocks with a zigzag centre groove.
  for (let x = 0; x < W; x += 8) {
    g.fillRect(x, 6, 2, 8);
    g.fillRect(x + 4, 18, 2, 8);
  }
  g.fillRect(0, 15, W, 2);
  // Scuffs and paint chips.
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${rng.chance(0.5) ? '30,30,30' : '255,255,255'},${rng.range(0.05, 0.2)})`;
    g.fillRect(rng.range(0, W), rng.range(0, H), rng.range(2, 14), rng.range(1, 4));
  }
  return finish(c, true, true);
}

export function addTyreWalls(scene: THREE.Scene, track: Track, runs: TyreRun[], quality: number, disp: Disp): void {
  const L = track.length;
  const mats: THREE.Matrix4[] = [];
  const cols: THREE.Color[] = [];
  const rng = new Rng(Math.round(L) + 91);
  const RED = new THREE.Color(0xb8161c);
  const WHITE = new THREE.Color(0xe6e4de);
  const basis = new THREE.Matrix4();
  for (const r of runs) {
    let s = r.s0;
    let k = 0;
    // Paint comes in runs of two stacks: red, red, white, white...
    while (s <= r.s1) {
      const ss = ((s % L) + L) % L;
      sampleTrack(track, ss, S);
      const d = r.side * (S.width / 2 + R_OUT - 0.01);
      // Stacks touch along the outer edge of the bend, where the arc is longer than the centre line.
      const stretch = 1 + Math.abs(S.curvR) * Math.abs(d);
      if (!barrierBlocked(track, ss)) {
        basis.makeBasis(new THREE.Vector3(S.rx, S.ry, S.rz), new THREE.Vector3(S.ux, S.uy, S.uz), new THREE.Vector3(-S.tx, -S.ty, -S.tz));
        // A small random turn so the tread pattern doesn't line up from stack to stack.
        basis.multiply(new THREE.Matrix4().makeRotationY(rng.range(0, Math.PI * 2)));
        basis.setPosition(S.px + S.rx * d, S.py + S.ry * d - 0.01, S.pz + S.rz * d);
        mats.push(basis.clone());
        const c = (Math.floor(k / 2) % 2 === 0 ? RED : WHITE).clone().multiplyScalar(rng.range(0.82, 1));
        cols.push(c);
      }
      s += (R_OUT * 2 - 0.015) / stretch;
      k++;
    }
  }
  if (!mats.length) return;
  // Low: 7 sides (from the road a stack reads as round anyway; Sunset has ~2400 stacks).
  const geo = stackGeometry(quality >= 1 ? 14 : quality >= 0.8 ? 10 : 7);
  const tex = treadTexture();
  tex.repeat.set(3, 1);
  const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.82, metalness: 0, envMapIntensity: 0.5 });
  const inst = new THREE.InstancedMesh(geo, mat, mats.length);
  mats.forEach((m, i) => {
    inst.setMatrixAt(i, m);
    inst.setColorAt(i, cols[i]!);
  });
  inst.castShadow = true;
  inst.receiveShadow = true;
  inst.computeBoundingSphere();
  scene.add(inst);
  disp.push(geo, tex, mat);
}
