/** Minimal allocation-free vector helpers. No DOM, no Three.js. */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const vec3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

export function setV(o: Vec3, x: number, y: number, z: number): Vec3 {
  o.x = x;
  o.y = y;
  o.z = z;
  return o;
}

export function copyV(o: Vec3, a: Vec3): Vec3 {
  o.x = a.x;
  o.y = a.y;
  o.z = a.z;
  return o;
}

export function dotV(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function crossV(o: Vec3, a: Vec3, b: Vec3): Vec3 {
  const x = a.y * b.z - a.z * b.y;
  const y = a.z * b.x - a.x * b.z;
  const z = a.x * b.y - a.y * b.x;
  o.x = x;
  o.y = y;
  o.z = z;
  return o;
}

export function lenV(a: Vec3): number {
  return Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
}

export function normalizeV(o: Vec3, a: Vec3 = o): Vec3 {
  const l = lenV(a) || 1;
  o.x = a.x / l;
  o.y = a.y / l;
  o.z = a.z / l;
  return o;
}

/** Rotate v around a unit axis by angle (Rodrigues). */
export function rotateAxisV(o: Vec3, v: Vec3, axis: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const d = dotV(axis, v) * (1 - c);
  const cx = axis.y * v.z - axis.z * v.y;
  const cy = axis.z * v.x - axis.x * v.z;
  const cz = axis.x * v.y - axis.y * v.x;
  const x = v.x * c + cx * s + axis.x * d;
  const y = v.y * c + cy * s + axis.y * d;
  const z = v.z * c + cz * s + axis.z * d;
  o.x = x;
  o.y = y;
  o.z = z;
  return o;
}

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
export const smootherstep = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const sign = (v: number): number => (v > 0 ? 1 : v < 0 ? -1 : 0);

/** Wrap s into [0, L). */
export function wrapS(s: number, L: number): number {
  s %= L;
  return s < 0 ? s + L : s;
}

/** Signed shortest distance from a to b along a loop of length L. */
export function loopDelta(a: number, b: number, L: number): number {
  let d = (b - a) % L;
  if (d > L / 2) d -= L;
  else if (d < -L / 2) d += L;
  return d;
}

/** Exponential approach factor that is frame-rate independent. */
export const damp = (rate: number, dt: number): number => 1 - Math.exp(-rate * dt);
