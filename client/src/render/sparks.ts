import * as THREE from 'three';

/**
 * Grinding sparks as motion streaks: each spark is a short line from where it is back along its velocity (what a
 * camera sees of a glowing chip of metal), white-hot at first, cooling to orange and dull red. They fall, bounce
 * off the road and skid along it. Additive, unlit, brighter than white so bloom picks them up. One draw call.
 */
export class Sparks {
  readonly lines: THREE.LineSegments;
  private readonly cap: number;
  private readonly pos: Float32Array;
  private readonly vel: Float32Array;
  private readonly floor: Float32Array;
  private readonly life: Float32Array;
  private readonly maxLife: Float32Array;
  private readonly heat: Float32Array;
  private readonly aPos: THREE.BufferAttribute;
  private readonly aCol: THREE.BufferAttribute;
  private next = 0;

  constructor(capacity = 900) {
    this.cap = capacity;
    this.pos = new Float32Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.floor = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
    this.maxLife = new Float32Array(capacity);
    this.heat = new Float32Array(capacity);
    const geo = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(new Float32Array(capacity * 6), 3).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(new Float32Array(capacity * 6), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.aPos);
    geo.setAttribute('color', this.aCol);
    geo.setDrawRange(0, 0);
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    });
    this.lines = new THREE.LineSegments(geo, mat);
    this.lines.frustumCulled = false;
    this.lines.renderOrder = 6;
  }

  /** `heat` 0-1: 1 starts white-hot, lower starts already orange. `floorY` = road height under the hit. */
  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, floorY: number, life: number, heat: number): void {
    const i = this.next;
    this.next = (this.next + 1) % this.cap;
    const i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.floor[i] = floorY;
    this.life[i] = this.maxLife[i] = life;
    this.heat[i] = heat;
  }

  update(dt: number): void {
    const P = this.aPos.array as Float32Array;
    const C = this.aCol.array as Float32Array;
    let n = 0;
    if (dt > 0) {
      for (let i = 0; i < this.cap; i++) {
        if (this.life[i]! <= 0) continue;
        this.life[i]! -= dt;
        if (this.life[i]! <= 0) continue;
        const i3 = i * 3;
        const drag = Math.max(0, 1 - 1.2 * dt);
        this.vel[i3]! *= drag;
        this.vel[i3 + 1] = this.vel[i3 + 1]! * drag - 15 * dt;
        this.vel[i3 + 2]! *= drag;
        this.pos[i3]! += this.vel[i3]! * dt;
        this.pos[i3 + 1]! += this.vel[i3 + 1]! * dt;
        this.pos[i3 + 2]! += this.vel[i3 + 2]! * dt;
        if (this.pos[i3 + 1]! < this.floor[i]!) {
          // Hits the road: bounces low and skids on, losing heat.
          this.pos[i3 + 1] = this.floor[i]!;
          this.vel[i3 + 1] = Math.abs(this.vel[i3 + 1]!) * 0.35;
          this.vel[i3]! *= 0.75;
          this.vel[i3 + 2]! *= 0.75;
          this.life[i]! *= 0.8;
        }
      }
    }
    for (let i = 0; i < this.cap; i++) {
      const l = this.life[i]!;
      if (l <= 0) continue;
      const i3 = i * 3;
      const t = 1 - l / this.maxLife[i]!; // 0 new .. 1 dead
      // Temperature: white-hot -> yellow -> orange -> dull red, fading out.
      const temp = Math.max(0, this.heat[i]! - t * 1.1);
      const bright = (1 - t) * (1.2 + temp * 2.6);
      const r = bright;
      const g = bright * (0.25 + temp * 0.7);
      const b = bright * (0.04 + temp * temp * 0.55);
      // Streak: as long as 1/50 s of motion (a camera's shutter), at least 4 cm, at most 0.9 m.
      const vx = this.vel[i3]!;
      const vy = this.vel[i3 + 1]!;
      const vz = this.vel[i3 + 2]!;
      const sp = Math.hypot(vx, vy, vz) || 1;
      const len = Math.min(0.9, Math.max(0.04, sp * 0.02)) / sp;
      const o = n * 6;
      P[o] = this.pos[i3]!; P[o + 1] = this.pos[i3 + 1]!; P[o + 2] = this.pos[i3 + 2]!;
      P[o + 3] = this.pos[i3]! - vx * len; P[o + 4] = this.pos[i3 + 1]! - vy * len; P[o + 5] = this.pos[i3 + 2]! - vz * len;
      C[o] = r; C[o + 1] = g; C[o + 2] = b;
      C[o + 3] = r * 0.15; C[o + 4] = g * 0.1; C[o + 5] = b * 0.05; // the tail fades into the dark
      n++;
    }
    this.lines.geometry.setDrawRange(0, n * 2);
    this.aPos.needsUpdate = this.aCol.needsUpdate = true;
    this.aPos.clearUpdateRanges();
    this.aPos.addUpdateRange(0, n * 6);
    this.aCol.clearUpdateRanges();
    this.aCol.addUpdateRange(0, n * 6);
  }

  dispose(): void {
    this.lines.geometry.dispose();
    (this.lines.material as THREE.Material).dispose();
  }
}
