import * as THREE from 'three';

/**
 * Black rubber left on the road by every drift, from every car, kept for the rest of the race. One ring buffer of
 * quads (one draw call for the whole field); when it is full the oldest marks give way. Each rear wheel draws its own
 * strip: a mark fades in where the slide starts and its darkness follows how hard the car is sliding.
 */
const CAP = 16000;
const MIN_STEP = 0.35;
const MAX_STEP = 3;
const HALF_W = 0.12;
/** Rubber colour (linear), the alpha does the rest. */
const RUBBER = new THREE.Color(0x0c0b0a);

interface Wheel {
  has: boolean;
  l: THREE.Vector3;
  r: THREE.Vector3;
  a: number;
}

const _l = new THREE.Vector3();
const _r = new THREE.Vector3();

export class TyreMarks {
  readonly mesh: THREE.Mesh;
  private readonly pos: THREE.BufferAttribute;
  private readonly col: THREE.BufferAttribute;
  private readonly wheels: Wheel[] = [];
  private head = 0;
  private count = 0;
  private dirtyLo = Infinity;
  private dirtyHi = -1;

  constructor() {
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(CAP * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.col = new THREE.BufferAttribute(new Float32Array(CAP * 4 * 4), 4).setUsage(THREE.DynamicDrawUsage);
    const idx = new Uint32Array(CAP * 6);
    for (let i = 0; i < CAP; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
    geo.setAttribute('position', this.pos);
    geo.setAttribute('color', this.col);
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setDrawRange(0, 0);
    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    // Over the painted skid decals (renderOrder 1), under the glowing drift trails (3).
    this.mesh.renderOrder = 2;
  }

  /**
   * Wheel `w` touches the road at `at` while sliding; `side` is the car's right vector, `strength` 0..1 how dark the
   * rubber is. Call every frame the wheel slides, `lift(w)` when it stops.
   */
  add(w: number, at: THREE.Vector3, side: THREE.Vector3, strength: number): void {
    let wh = this.wheels[w];
    if (!wh) wh = this.wheels[w] = { has: false, l: new THREE.Vector3(), r: new THREE.Vector3(), a: 0 };
    _l.copy(at).addScaledVector(side, -HALF_W);
    _r.copy(at).addScaledVector(side, HALF_W);
    const a = Math.min(1, Math.max(0, strength)) * 0.85;
    if (!wh.has) {
      // The first point: the strip fades in from nothing.
      wh.l.copy(_l);
      wh.r.copy(_r);
      wh.a = 0;
      wh.has = true;
      return;
    }
    const step = wh.l.distanceTo(_l);
    if (step < MIN_STEP) return;
    if (step > MAX_STEP) {
      // A respawn or a jump: start a new strip.
      wh.l.copy(_l);
      wh.r.copy(_r);
      wh.a = 0;
      return;
    }
    this.quad(wh.l, wh.r, wh.a, _l, _r, a);
    wh.l.copy(_l);
    wh.r.copy(_r);
    wh.a = a;
  }

  lift(w: number): void {
    const wh = this.wheels[w];
    if (wh) wh.has = false;
  }

  private quad(l0: THREE.Vector3, r0: THREE.Vector3, a0: number, l1: THREE.Vector3, r1: THREE.Vector3, a1: number): void {
    const i = this.head;
    this.head = (this.head + 1) % CAP;
    this.count = Math.min(CAP, this.count + 1);
    const p = this.pos.array as Float32Array;
    p.set([l0.x, l0.y, l0.z, r0.x, r0.y, r0.z, l1.x, l1.y, l1.z, r1.x, r1.y, r1.z], i * 12);
    const c = this.col.array as Float32Array;
    const { r, g, b } = RUBBER;
    c.set([r, g, b, a0, r, g, b, a0, r, g, b, a1, r, g, b, a1], i * 16);
    this.dirtyLo = Math.min(this.dirtyLo, i);
    this.dirtyHi = Math.max(this.dirtyHi, i);
  }

  /** Uploads the quads written since the last frame. */
  update(): void {
    if (this.dirtyHi < 0) return;
    const lo = this.dirtyLo;
    const n = this.dirtyHi - lo + 1;
    this.pos.clearUpdateRanges();
    this.col.clearUpdateRanges();
    this.pos.addUpdateRange(lo * 12, n * 12);
    this.col.addUpdateRange(lo * 16, n * 16);
    this.pos.needsUpdate = true;
    this.col.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, this.count * 6);
    this.dirtyLo = Infinity;
    this.dirtyHi = -1;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
