import { smootherstep } from '../math.js';

/** Per-control-point flags authored by the builder. */
export const PointFlag = {
  OPEN_EDGE: 1,
  LOOP: 2,
  GAP: 4,
} as const;

export interface RawPoint {
  x: number;
  y: number;
  z: number;
  width: number;
  /** Roll in radians; positive tilts the surface toward the driver's right. */
  bank: number;
  flags: number;
  /** Builder distance from the start (approximately arc length). */
  dist: number;
}

/** A barrel roll's axis line in world space: through (x, y, z), horizontal direction (dx, dz). */
export interface RollAxis {
  x: number;
  y: number;
  z: number;
  dx: number;
  dz: number;
}

/** Features in builder distance; mapped onto spline arc length by buildTrack. */
export type AuthorFeature =
  | { type: 'jump'; dist: number; length: number; height: number }
  | { type: 'gap'; d0: number; d1: number }
  | { type: 'loop'; d0: number; d1: number }
  | { type: 'roll'; d0: number; d1: number; radius: number; side: number; axis: RollAxis }
  | { type: 'boost'; dist: number; d: number; w: number }
  | { type: 'coins'; d0: number; d1: number; lat0: number; lat1: number; spacing: number }
  | { type: 'hazard'; dist: number; d: number }
  | { type: 'tutorial'; dist: number; key: string }
  | { type: 'tunnel'; d0: number; d1: number }
  | { type: 'chicane'; dist: number };

export interface CurveOpts {
  /** Bank magnitude in degrees (applied into the turn). */
  bank?: number;
  /** Height change across the curve (helix). */
  rise?: number;
}

/**
 * Turtle-style track author. A layout function is called with a builder and issues
 * commands (straight, curve, climb, loop, ramp, gap...). Two `flex()` straights are
 * solved automatically so every track closes exactly.
 */
export class TrackBuilder {
  readonly step = 4;
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  dist = 0;
  width = 18;
  private widthTarget = 18;
  private openEdge = false;
  readonly points: RawPoint[] = [];
  readonly features: AuthorFeature[] = [];
  /** Headings at flex points recorded during the measuring pass. */
  readonly flexYaws: number[] = [];
  private flexIndex = 0;

  constructor(private readonly flexLengths: number[] = [], private readonly flexRises: number[] = []) {
    this.emit(0, 0);
  }

  private fx(): number {
    return Math.cos(this.yaw);
  }
  private fz(): number {
    return Math.sin(this.yaw);
  }

  private emit(bank: number, flags: number): void {
    const dw = this.widthTarget - this.width;
    const maxDw = this.step * 0.12;
    this.width += Math.max(-maxDw, Math.min(maxDw, dw));
    this.points.push({
      x: this.x,
      y: this.y,
      z: this.z,
      width: this.width,
      bank,
      flags: flags | (this.openEdge ? PointFlag.OPEN_EDGE : 0),
      dist: this.dist,
    });
  }

  setWidth(w: number): this {
    this.widthTarget = w;
    return this;
  }

  open(on: boolean): this {
    this.openEdge = on;
    return this;
  }

  straight(len: number, flags = 0): this {
    if (len <= 0) return this;
    const n = Math.max(1, Math.ceil(len / this.step));
    const seg = len / n;
    for (let i = 0; i < n; i++) {
      this.x += this.fx() * seg;
      this.z += this.fz() * seg;
      this.dist += seg;
      this.emit(0, flags);
    }
    return this;
  }

  /** Positive degrees turn right. */
  curve(deg: number, radius: number, opts: CurveOpts = {}): this {
    const rad = (deg * Math.PI) / 180;
    const arc = Math.abs(rad) * radius;
    const n = Math.max(2, Math.ceil(arc / this.step));
    const seg = arc / n;
    const dyaw = rad / n;
    const bankMag = ((opts.bank ?? 0) * Math.PI) / 180;
    const y0 = this.y;
    const rise = opts.rise ?? 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      this.yaw += dyaw / 2;
      this.x += this.fx() * seg;
      this.z += this.fz() * seg;
      this.yaw += dyaw / 2;
      this.y = y0 + rise * smootherstep(t);
      this.dist += seg;
      const env = Math.min(smootherstep(t / 0.3), smootherstep((1 - t) / 0.3));
      this.emit(Math.sign(deg) * bankMag * env, 0);
    }
    return this;
  }

  climb(len: number, height: number): this {
    const n = Math.max(2, Math.ceil(len / this.step));
    const seg = len / n;
    const y0 = this.y;
    for (let i = 1; i <= n; i++) {
      this.x += this.fx() * seg;
      this.z += this.fz() * seg;
      this.y = y0 + height * smootherstep(i / n);
      this.dist += seg;
      this.emit(0, 0);
    }
    return this;
  }

  /** Vertical loop with a sideways offset so entry and exit do not overlap. side: +1 right, -1 left. */
  loop(radius: number, side = 1): this {
    const offset = (this.width + 4) * side;
    const n = Math.ceil((2 * Math.PI * radius) / this.step);
    const x0 = this.x;
    const y0 = this.y;
    const z0 = this.z;
    const fx = this.fx();
    const fz = this.fz();
    const rx = -fz;
    const rz = fx;
    const d0 = this.dist;
    const stepLen = Math.hypot((2 * Math.PI * radius) / n, offset / n);
    for (let i = 1; i <= n; i++) {
      const th = (i / n) * Math.PI * 2;
      const lat = offset * smootherstep(i / n);
      this.x = x0 + fx * radius * Math.sin(th) + rx * lat;
      this.z = z0 + fz * radius * Math.sin(th) + rz * lat;
      this.y = y0 + radius * (1 - Math.cos(th));
      this.dist += stepLen;
      this.emit(0, PointFlag.LOOP);
    }
    this.y = y0;
    this.features.push({ type: 'loop', d0, d1: this.dist });
    return this;
  }

  /**
   * Barrel roll on a straight: over `len` m the road turns a full circle about an axis `radius` m above it, so the
   * cars ride up one wall, across the ceiling and down the other (side: +1 up the right wall first). The centre line
   * is a helix round that axis and the bank turns 0 -> 360 deg with it, so the surface always faces the axis. The
   * builder ends back on the axis line, as after a straight of `len` m (layout closure is unchanged).
   */
  roll(len: number, side = 1, radius = 8): this {
    const fx = this.fx();
    const fz = this.fz();
    const rx = -fz * side;
    const rz = fx * side;
    const x0 = this.x;
    const y0 = this.y;
    const z0 = this.z;
    const d0 = this.dist;
    const helix = Math.hypot(len, 2 * Math.PI * radius);
    const n = Math.max(8, Math.ceil((helix / this.step) * 2));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const phi = 2 * Math.PI * smootherstep(t);
      const a = len * t;
      const x = x0 + fx * a + rx * radius * Math.sin(phi);
      const y = y0 + radius * (1 - Math.cos(phi));
      const z = z0 + fz * a + rz * radius * Math.sin(phi);
      this.dist += Math.hypot(x - this.x, y - this.y, z - this.z);
      this.x = x;
      this.y = y;
      this.z = z;
      // Positive bank lowers the right edge; rolling up the right wall raises it.
      this.emit(-side * phi, 0);
    }
    this.x = x0 + fx * len;
    this.y = y0;
    this.z = z0 + fz * len;
    this.features.push({ type: 'roll', d0, d1: this.dist, radius, side, axis: { x: x0, y: y0 + radius, z: z0, dx: fx, dz: fz } });
    return this;
  }

  /** Straight that ends in a kicker lip. */
  ramp(len: number, height = 3.2): this {
    this.straight(len);
    this.features.push({ type: 'jump', dist: this.dist, length: Math.min(len, 26), height });
    return this;
  }

  /** Missing surface; a kicker is derived in front of it in whichever direction the track runs. */
  gap(len: number): this {
    const d0 = this.dist;
    this.straight(len, PointFlag.GAP);
    this.features.push({ type: 'gap', d0, d1: this.dist });
    return this;
  }

  /** A concrete roadblock chicane starting `ahead` m on (two staggered rows; only placed when hazards are on). */
  chicane(ahead = 0): this {
    this.features.push({ type: 'chicane', dist: this.dist + ahead });
    return this;
  }

  private tunnelFrom = -1;
  /** The road from here to tunnelEnd() runs through a building (the client builds it over the road). */
  tunnelStart(): this {
    this.tunnelFrom = this.dist;
    return this;
  }
  tunnelEnd(): this {
    if (this.tunnelFrom >= 0) this.features.push({ type: 'tunnel', d0: this.tunnelFrom, d1: this.dist });
    this.tunnelFrom = -1;
    return this;
  }

  boost(d = 0, w = 7, ahead = 0): this {
    this.features.push({ type: 'boost', dist: this.dist + ahead, d, w });
    return this;
  }

  coins(ahead: number, len: number, lat0: number, lat1 = lat0, spacing = 13): this {
    this.features.push({ type: 'coins', d0: this.dist + ahead, d1: this.dist + ahead + len, lat0, lat1, spacing });
    return this;
  }

  hazard(ahead: number, d: number): this {
    this.features.push({ type: 'hazard', dist: this.dist + ahead, d });
    return this;
  }

  tutorial(key: string, ahead = 0): this {
    this.features.push({ type: 'tutorial', dist: this.dist + ahead, key });
    return this;
  }

  /** Auto-length straight (possibly sloped) solved so the circuit closes. Use exactly two. */
  flex(): this {
    const i = this.flexIndex++;
    this.flexYaws[i] = this.yaw;
    const len = this.flexLengths[i] ?? 0;
    const rise = this.flexRises[i] ?? 0;
    if (len > 0) {
      if (Math.abs(rise) > 0.01) this.climb(len, rise);
      else this.straight(len);
    }
    return this;
  }
}

export type Layout = (b: TrackBuilder) => void;

/** Runs a layout twice, solving the two flex straights so the end meets the start. */
export function runLayout(layout: Layout): TrackBuilder {
  const probe = new TrackBuilder();
  layout(probe);
  const turns = probe.yaw / (Math.PI * 2);
  if (Math.abs(Math.abs(turns) - 1) > 1e-6) {
    throw new Error(`Track layout must turn exactly 360 degrees, got ${(turns * 360).toFixed(2)}`);
  }
  if (probe.flexYaws.length !== 2) throw new Error('Track layout needs exactly two flex() straights');
  const [y1, y2] = probe.flexYaws as [number, number];
  // Solve a*h1 + b*h2 = -residual (xz).
  const rx = probe.x;
  const rz = probe.z;
  const h1x = Math.cos(y1);
  const h1z = Math.sin(y1);
  const h2x = Math.cos(y2);
  const h2z = Math.sin(y2);
  const det = h1x * h2z - h1z * h2x;
  if (Math.abs(det) < 0.2) throw new Error('flex() straights are too close to parallel');
  const a = (-rx * h2z + rz * h2x) / det;
  const b = (-h1x * rz + h1z * rx) / det;
  if (a < 20 || b < 20) {
    throw new Error(`Track does not close with positive flex lengths (a=${a.toFixed(1)}, b=${b.toFixed(1)})`);
  }
  const ry = probe.y;
  const b2 = new TrackBuilder([a, b], [(-ry * a) / (a + b), (-ry * b) / (a + b)]);
  layout(b2);
  const err = Math.hypot(b2.x, b2.y, b2.z);
  if (err > 0.5) throw new Error(`Track closure error ${err.toFixed(2)} m`);
  // The last point duplicates the first.
  b2.points.pop();
  return b2;
}
