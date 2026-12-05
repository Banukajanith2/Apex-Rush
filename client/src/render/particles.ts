import * as THREE from 'three';
import { softDotTexture } from './textures';

export interface ParticleSpec {
  life: number;
  size0: number;
  size1: number;
  color: THREE.Color;
  alpha: number;
  gravity: number;
  drag: number;
}

/**
 * Pooled point-sprite particle system: one draw call, no allocations per frame.
 * Positions, colours and sizes are written into preallocated typed arrays.
 */
export class ParticleSystem {
  readonly points: THREE.Points;
  private readonly cap: number;
  private readonly pos: Float32Array;
  private readonly vel: Float32Array;
  private readonly col: Float32Array;
  private readonly size: Float32Array;
  private readonly life: Float32Array;
  private readonly maxLife: Float32Array;
  private readonly s0: Float32Array;
  private readonly s1: Float32Array;
  private readonly a0: Float32Array;
  private readonly grav: Float32Array;
  private readonly drag: Float32Array;
  private readonly base: Float32Array;
  private readonly aPos: THREE.BufferAttribute;
  private readonly aCol: THREE.BufferAttribute;
  private readonly aSize: THREE.BufferAttribute;
  private next = 0;
  private live = 0;
  /** Scales spawn counts (quality setting). */
  density = 1;

  constructor(capacity: number, additive: boolean, private readonly texture: THREE.Texture = softDotTexture()) {
    this.cap = capacity;
    this.pos = new Float32Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.col = new Float32Array(capacity * 4);
    this.base = new Float32Array(capacity * 3);
    this.size = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
    this.maxLife = new Float32Array(capacity);
    this.s0 = new Float32Array(capacity);
    this.s1 = new Float32Array(capacity);
    this.a0 = new Float32Array(capacity);
    this.grav = new Float32Array(capacity);
    this.drag = new Float32Array(capacity);
    const geo = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(new Float32Array(capacity * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(new Float32Array(capacity), 1).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.aPos);
    geo.setAttribute('color', this.aCol);
    geo.setAttribute('size', this.aSize);
    geo.setDrawRange(0, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: texture }, scale: { value: 600 } },
      vertexShader: /* glsl */ `
        attribute float size; attribute vec4 color; varying vec4 vColor; uniform float scale;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * scale / max(-mv.z, 0.1);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map; varying vec4 vColor;
        void main() {
          vec4 t = texture2D(map, gl_PointCoord);
          gl_FragColor = vec4(vColor.rgb, vColor.a * t.a);
          if (gl_FragColor.a < 0.004) discard;
        }`,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      toneMapped: false,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }

  setScale(viewportHeight: number, fovDeg: number): void {
    (this.points.material as THREE.ShaderMaterial).uniforms.scale!.value = viewportHeight / (2 * Math.tan((fovDeg * Math.PI) / 360));
  }

  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, spec: ParticleSpec, jitterLife = 0.3): void {
    const i = this.next;
    this.next = (this.next + 1) % this.cap;
    const i3 = i * 3;
    this.pos[i3] = x;
    this.pos[i3 + 1] = y;
    this.pos[i3 + 2] = z;
    this.vel[i3] = vx;
    this.vel[i3 + 1] = vy;
    this.vel[i3 + 2] = vz;
    this.base[i3] = spec.color.r;
    this.base[i3 + 1] = spec.color.g;
    this.base[i3 + 2] = spec.color.b;
    const l = spec.life * (1 + (Math.random() - 0.5) * jitterLife);
    this.life[i] = l;
    this.maxLife[i] = l;
    this.s0[i] = spec.size0;
    this.s1[i] = spec.size1;
    this.a0[i] = spec.alpha;
    this.grav[i] = spec.gravity;
    this.drag[i] = spec.drag;
  }

  update(dt: number): void {
    let n = 0;
    const P = this.aPos.array as Float32Array;
    const C = this.aCol.array as Float32Array;
    const S = this.aSize.array as Float32Array;
    for (let i = 0; i < this.cap; i++) {
      if (this.life[i]! <= 0) continue;
      this.life[i] -= dt;
      const l = this.life[i]!;
      if (l <= 0) continue;
      const i3 = i * 3;
      const k = Math.max(0, 1 - this.drag[i]! * dt);
      this.vel[i3] *= k;
      this.vel[i3 + 1] = this.vel[i3 + 1]! * k - this.grav[i]! * dt;
      this.vel[i3 + 2] *= k;
      this.pos[i3] += this.vel[i3]! * dt;
      this.pos[i3 + 1] += this.vel[i3 + 1]! * dt;
      this.pos[i3 + 2] += this.vel[i3 + 2]! * dt;
      const t = 1 - l / this.maxLife[i]!;
      const o3 = n * 3;
      P[o3] = this.pos[i3]!;
      P[o3 + 1] = this.pos[i3 + 1]!;
      P[o3 + 2] = this.pos[i3 + 2]!;
      const o4 = n * 4;
      C[o4] = this.base[i3]!;
      C[o4 + 1] = this.base[i3 + 1]!;
      C[o4 + 2] = this.base[i3 + 2]!;
      C[o4 + 3] = this.a0[i]! * (1 - t) * Math.min(1, t * 8);
      S[n] = this.s0[i]! + (this.s1[i]! - this.s0[i]!) * t;
      n++;
    }
    this.live = n;
    this.points.geometry.setDrawRange(0, n);
    this.aPos.needsUpdate = this.aCol.needsUpdate = this.aSize.needsUpdate = true;
    this.aPos.clearUpdateRanges();
    this.aPos.addUpdateRange(0, n * 3);
    this.aCol.clearUpdateRanges();
    this.aCol.addUpdateRange(0, n * 4);
    this.aSize.clearUpdateRanges();
    this.aSize.addUpdateRange(0, n);
  }

  get count(): number {
    return this.live;
  }

  dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
    this.texture.dispose();
  }
}

/** Ribbon trail laid on the track (drift marks). One ring buffer per wheel. */
export class TrailRibbon {
  readonly mesh: THREE.Mesh;
  private readonly cap: number;
  private readonly pos: THREE.BufferAttribute;
  private readonly alpha: THREE.BufferAttribute;
  private head = 0;
  private hasPrev = false;
  private readonly prevL = new THREE.Vector3();
  private readonly prevR = new THREE.Vector3();
  private readonly ages: Float32Array;

  constructor(segments: number, color: THREE.Color) {
    this.cap = segments;
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(segments * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.alpha = new THREE.BufferAttribute(new Float32Array(segments * 4), 1).setUsage(THREE.DynamicDrawUsage);
    this.ages = new Float32Array(segments);
    const idx: number[] = [];
    for (let i = 0; i < segments; i++) {
      const b = i * 4;
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    geo.setAttribute('position', this.pos);
    geo.setAttribute('alpha', this.alpha);
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: { color: { value: color } },
      vertexShader: /* glsl */ `attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `uniform vec3 color; varying float vA; void main(){ gl_FragColor = vec4(color, vA); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
  }

  /** Add a segment from the previous point to (center ± side*halfWidth). */
  add(center: THREE.Vector3, side: THREE.Vector3, halfWidth: number, strength: number): void {
    const l = _a.copy(center).addScaledVector(side, -halfWidth);
    const r = _b.copy(center).addScaledVector(side, halfWidth);
    if (this.hasPrev && this.prevL.distanceToSquared(l) > 0.04 && this.prevL.distanceToSquared(l) < 25) {
      const i = this.head;
      this.head = (this.head + 1) % this.cap;
      const p = this.pos.array as Float32Array;
      const o = i * 12;
      p.set([this.prevL.x, this.prevL.y, this.prevL.z, this.prevR.x, this.prevR.y, this.prevR.z, r.x, r.y, r.z, l.x, l.y, l.z], o);
      this.ages[i] = strength;
      this.pos.needsUpdate = true;
    }
    if (!this.hasPrev || this.prevL.distanceToSquared(l) > 0.04) {
      this.prevL.copy(l);
      this.prevR.copy(r);
    }
    this.hasPrev = true;
  }

  break(): void {
    this.hasPrev = false;
  }

  update(dt: number): void {
    const a = this.alpha.array as Float32Array;
    for (let i = 0; i < this.cap; i++) {
      if (this.ages[i]! <= 0) {
        if (a[i * 4]! !== 0) a.fill(0, i * 4, i * 4 + 4);
        continue;
      }
      this.ages[i] = Math.max(0, this.ages[i]! - dt * 0.18);
      const v = this.ages[i]!;
      a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = a[i * 4 + 3] = v;
    }
    this.alpha.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

/** Streaks near the camera that sell speed. */
export class SpeedLines {
  readonly lines: THREE.LineSegments;
  private readonly n: number;
  private readonly data: Float32Array;
  private readonly attr: THREE.BufferAttribute;
  private readonly mat: THREE.LineBasicMaterial;

  /**
   * `rMin`/`rMax`: ring the lines spawn in around the view axis (m); `maxOpacity` caps their alpha; `stretch`
   * scales their length and speed (the slipstream set is tighter, brighter and longer than the speed set).
   */
  constructor(count = 48, private readonly rMin = 2.2, private readonly rMax = 5.7, private readonly maxOpacity = 0.16, color = 0xffffff, private readonly stretch = 1) {
    this.n = count;
    this.data = new Float32Array(count * 4); // angle, radius, depth, speed jitter
    for (let i = 0; i < count; i++) this.respawn(i, Math.random() * 40);
    const geo = new THREE.BufferGeometry();
    this.attr = new THREE.BufferAttribute(new Float32Array(count * 6), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.attr);
    this.mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    this.lines = new THREE.LineSegments(geo, this.mat);
    this.lines.frustumCulled = false;
    this.lines.renderOrder = 6;
  }

  private respawn(i: number, depth = 40): void {
    this.data[i * 4] = Math.random() * Math.PI * 2;
    this.data[i * 4 + 1] = this.rMin + Math.random() * (this.rMax - this.rMin);
    this.data[i * 4 + 2] = depth;
    this.data[i * 4 + 3] = 0.7 + Math.random() * 0.6;
  }

  /** Lines live in camera space: attach to the camera. */
  update(dt: number, speed: number, intensity: number): void {
    this.mat.opacity = Math.min(this.maxOpacity, intensity * this.maxOpacity * 0.75);
    this.lines.visible = intensity > 0.02;
    if (!this.lines.visible) return;
    const p = this.attr.array as Float32Array;
    for (let i = 0; i < this.n; i++) {
      const o = i * 4;
      this.data[o + 2] -= speed * 1.6 * this.stretch * this.data[o + 3]! * dt;
      if (this.data[o + 2]! < 1) this.respawn(i);
      const a = this.data[o]!;
      const r = this.data[o + 1]!;
      const z = -this.data[o + 2]!;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 0.6;
      const len = (1.5 + speed * 0.05) * this.stretch;
      p.set([x, y, z, x, y, z - len], i * 6);
    }
    this.attr.needsUpdate = true;
  }

  dispose(): void {
    this.lines.geometry.dispose();
    this.mat.dispose();
  }
}
