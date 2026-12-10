import * as THREE from 'three';

/**
 * Crash debris: small 3D shards (bodywork, carbon, glass, paint) that tumble through the air, bounce on the road,
 * slide to a stop and shrink away. One instanced mesh, a fixed pool, no allocations per frame.
 */
export class Debris {
  readonly mesh: THREE.InstancedMesh;
  private readonly cap: number;
  private readonly pos: Float32Array;
  private readonly vel: Float32Array;
  private readonly axis: Float32Array;
  private readonly spin: Float32Array;
  private readonly angle: Float32Array;
  private readonly scale: Float32Array;
  private readonly floor: Float32Array;
  private readonly life: Float32Array;
  private next = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly a = new THREE.Vector3();
  private readonly c = new THREE.Color();
  private static readonly LIFE = 3.2;

  /** `snow`: lumps of packed snow (round, matte, a soft bounce) instead of shards. */
  constructor(capacity = 320, private readonly snow = false) {
    this.cap = capacity;
    this.pos = new Float32Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.axis = new Float32Array(capacity * 3);
    this.spin = new Float32Array(capacity);
    this.angle = new Float32Array(capacity);
    this.scale = new Float32Array(capacity * 3);
    this.floor = new Float32Array(capacity);
    this.life = new Float32Array(capacity);
    const mat = snow
      ? new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.7, flatShading: true })
      : new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide });
    this.mesh = new THREE.InstancedMesh(snow ? lumpGeometry() : shardGeometry(), mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.count = capacity;
    this.m.makeScale(0, 0, 0);
    for (let i = 0; i < capacity; i++) {
      this.mesh.setMatrixAt(i, this.m);
      this.mesh.setColorAt(i, this.c.set(0x222222));
    }
  }

  /** One shard at (x, y, z) with velocity (vx, vy, vz), landing on a road at height `floorY`. `size` in metres. */
  emit(x: number, y: number, z: number, vx: number, vy: number, vz: number, floorY: number, color: number, size: number): void {
    const i = this.next;
    this.next = (this.next + 1) % this.cap;
    const i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.a.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    this.axis[i3] = this.a.x; this.axis[i3 + 1] = this.a.y; this.axis[i3 + 2] = this.a.z;
    this.spin[i] = this.snow ? 3 + Math.random() * 9 : 8 + Math.random() * 22;
    this.angle[i] = Math.random() * Math.PI * 2;
    if (this.snow) {
      // Lumps: roughly round, a little squashed.
      this.scale[i3] = size * (0.85 + Math.random() * 0.35);
      this.scale[i3 + 1] = size * (0.6 + Math.random() * 0.35);
      this.scale[i3 + 2] = size * (0.8 + Math.random() * 0.4);
    } else {
      // Irregular proportions: flat chips and splinters.
      this.scale[i3] = size * (0.6 + Math.random() * 0.9);
      this.scale[i3 + 1] = size * (0.15 + Math.random() * 0.25);
      this.scale[i3 + 2] = size * (0.5 + Math.random() * 0.8);
    }
    this.floor[i] = floorY;
    this.life[i] = Debris.LIFE * (0.7 + Math.random() * 0.5);
    this.mesh.setColorAt(i, this.c.set(color));
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(dt: number): void {
    if (dt <= 0) return;
    let any = false;
    for (let i = 0; i < this.cap; i++) {
      if (this.life[i]! <= 0) continue;
      any = true;
      const i3 = i * 3;
      this.life[i]! -= dt;
      if (this.life[i]! <= 0) {
        this.m.makeScale(0, 0, 0);
        this.mesh.setMatrixAt(i, this.m);
        continue;
      }
      const onGround = this.pos[i3 + 1]! <= this.floor[i]! + 0.01 && Math.abs(this.vel[i3 + 1]!) < 0.6;
      if (!onGround) {
        this.vel[i3 + 1]! -= 17 * dt;
        const air = 1 - 0.4 * dt;
        this.vel[i3]! *= air;
        this.vel[i3 + 2]! *= air;
      } else {
        // Sliding on the road: friction stops it, the tumble dies away.
        const f = Math.max(0, 1 - 7 * dt);
        this.vel[i3]! *= f;
        this.vel[i3 + 2]! *= f;
        this.vel[i3 + 1] = 0;
        this.spin[i]! *= f;
      }
      this.pos[i3]! += this.vel[i3]! * dt;
      this.pos[i3 + 1]! += this.vel[i3 + 1]! * dt;
      this.pos[i3 + 2]! += this.vel[i3 + 2]! * dt;
      if (this.pos[i3 + 1]! < this.floor[i]!) {
        // Bounce: lose most of the vertical speed and some of the rest; the hit changes the tumble.
        this.pos[i3 + 1] = this.floor[i]!;
        this.vel[i3 + 1] = -this.vel[i3 + 1]! * (this.snow ? 0.12 : 0.3);
        this.vel[i3]! *= 0.6;
        this.vel[i3 + 2]! *= 0.6;
        this.spin[i]! *= 0.5;
      }
      this.angle[i]! += this.spin[i]! * dt;
      // Lying still near the end of its life: shrink away.
      const fade = Math.min(1, this.life[i]! / 0.6);
      this.a.set(this.axis[i3]!, this.axis[i3 + 1]!, this.axis[i3 + 2]!);
      this.q.setFromAxisAngle(this.a, this.angle[i]!);
      this.p.set(this.pos[i3]!, this.pos[i3 + 1]! + this.scale[i3 + 1]! * 0.5, this.pos[i3 + 2]!);
      this.s.set(this.scale[i3]! * fade, this.scale[i3 + 1]! * fade, this.scale[i3 + 2]! * fade);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
    }
    if (any) this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}

/** A unit lump of snow: a low-poly ball with its surface pushed in and out. */
function lumpGeometry(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.5, 1);
  const p = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // Same displacement for shared corners (the geometry is non-indexed): hash the direction.
    const h = Math.sin(v.x * 12.9898 + v.y * 78.233 + v.z * 37.719) * 43758.5453;
    v.multiplyScalar(0.78 + (h - Math.floor(h)) * 0.4);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** A unit shard: an irregular flat pentagon with some thickness (a chip of bodywork or glass). */
function shardGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const pts: [number, number][] = [[-0.5, -0.3], [0.1, -0.5], [0.5, -0.05], [0.25, 0.45], [-0.4, 0.3]];
  shape.moveTo(pts[0]![0], pts[0]![1]);
  for (const [x, y] of pts.slice(1)) shape.lineTo(x, y);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  g.rotateX(Math.PI / 2); // flat in x-z, thickness along y
  g.computeVertexNormals();
  return g;
}
