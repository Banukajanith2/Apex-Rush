import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { layer, layerMetres } from './cityFacades';

/**
 * Downtown street furniture (step 5 of the Downtown overhaul). Scanned Poly Haven pieces come from the dress pack
 * (hydrants, bench slats, bins, cafe sets, potted plants; e2e/citydress.mjs); the rest is built here from simple
 * shapes with real materials from the building texture arrays (painted metal, galvanised steel, corten, concrete;
 * tools/citytex.py `mat-*` layers), uvs in metres. Everything is merged per map cell on the building material and drawn
 * only near the camera; the lit parts (lamp lenses, signal lenses) go into a small glow mesh per cell.
 * Local frame of every piece: x across the street (+x towards the road for kerb pieces built that way), y up, z along.
 */
export const FURN_DIST = 320;
export const FURN_DIST_LOW = 200;

export interface Piece {
  geo: THREE.BufferGeometry;
  layers: number[];
}

/** Box-projected uvs in metres / tile size: every face takes the two axes across its normal. */
function metreUv(g: THREE.BufferGeometry, m: number): THREE.BufferGeometry {
  g = g.index ? g.toNonIndexed() : g;
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    const [u, v] = ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax >= az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u / m;
    uv[i * 2 + 1] = v / m;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Pieces of one material, merged, with uvs for that layer. */
function part(mat: string, ...geos: THREE.BufferGeometry[]): [THREE.BufferGeometry, number] {
  const m = layerMetres(mat);
  const keep = geos.map((g) => {
    const h = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(h.attributes)) if (k !== 'position' && k !== 'normal') h.deleteAttribute(k);
    return h;
  });
  const merged = mergeGeometries(keep)!;
  const out = metreUv(merged, m);
  return [out, layer(mat)];
}

function piece(...parts: [THREE.BufferGeometry, number][]): Piece {
  const geo = mergeGeometries(parts.map(([g]) => g), true)!;
  // The building geometry builder wants an index.
  geo.setIndex(Array.from({ length: geo.getAttribute('position').count }, (_, i) => i));
  return { geo, layers: parts.map(([, l]) => l) };
}

const cyl = (r0: number, r1: number, h: number, seg: number, y = 0): THREE.BufferGeometry =>
  new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, y + h / 2, 0);
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);

/** LED floodlight head: a slim housing with cooling fins on the back, lens on +z (a glow piece). */
function floodHead(): THREE.BufferGeometry {
  const g = mergeGeometries([new THREE.BoxGeometry(0.46, 0.32, 0.1), ...[-0.12, 0, 0.12].map((y) => new THREE.BoxGeometry(0.42, 0.025, 0.06).translate(0, y, -0.08))])!;
  return g.rotateX(FLOOD_TILT);
}
export const FLOOD_TILT = 0.5;
export const TOWER_H = 7.8;
export const TOWER_TILT = 0.2;
/** Tower heads: [height, offset along the street] in the tower's frame. */
export const TOWER_HEADS: [number, number][] = [
  [TOWER_H + 0.12, -0.42],
  [TOWER_H + 0.12, 0.42],
  [TOWER_H - 0.3, -0.42],
  [TOWER_H - 0.3, 0.42],
];

/** Modern street light: a 7.6 m tapered pole, an arm reaching ARM m out over the road (+x), a slim LED head. */
export const LIGHT_H = 7.45;
export const LIGHT_ARM = 1.85;

let cache: Record<string, Piece> | null = null;

export function furniturePieces(): Record<string, Piece> {
  if (cache) return cache;
  // Arm: a tube curving up and out from the pole top.
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 7.0, 0), new THREE.Vector3(0.15, 7.62, 0), new THREE.Vector3(LIGHT_ARM, LIGHT_H + 0.12, 0));
  const arm = new THREE.TubeGeometry(curve, 8, 0.045, 6, false);
  const head = new THREE.BoxGeometry(0.78, 0.09, 0.3).rotateZ(-0.05).translate(LIGHT_ARM - 0.1, LIGHT_H + 0.1, 0);
  const light = piece(
    part('mat-paint', cyl(0.17, 0.15, 0.55, 12), cyl(0.1, 0.06, 7.2, 10, 0.5), arm, head),
  );

  // Traffic signal: pole, a head with three hooded lenses on a backboard (the lenses are glow pieces).
  const visors = [0.3, 0, -0.3].map((y) =>
    new THREE.CylinderGeometry(0.14, 0.14, 0.2, 10, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, y + 0.5 + 0.02, 0.23),
  );
  const signalHead = piece(part('mat-paint', box(0.34, 1.0, 0.26), box(0.5, 1.16, 0.03, 0, -0.08, -0.14), ...visors));
  const signalPole = piece(part('mat-paint', cyl(0.08, 0.065, 3.3, 10), cyl(0.13, 0.12, 0.3, 10)));

  const signPost = piece(part('mat-galv', cyl(0.038, 0.038, 2.75, 8)));
  const bollard = piece(
    part('mat-paint', cyl(0.11, 0.1, 0.86, 10), new THREE.SphereGeometry(0.1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.86, 0)),
    part('mat-galv', cyl(0.106, 0.106, 0.07, 10, 0.68)),
  );
  // Litter bin: a green painted drum on a dark base with a lid ring and a slot.
  const bin = piece(
    part('mat-paint-green', cyl(0.27, 0.29, 0.82, 14, 0.06)),
    part('mat-paint', cyl(0.25, 0.25, 0.06, 14), cyl(0.31, 0.31, 0.08, 14, 0.86), cyl(0.2, 0.26, 0.08, 14, 0.94)),
  );
  // Tree planters: 1.3 m boxes, concrete or corten, with soil inside the rim (the trunk stands in the middle).
  const soil = new THREE.PlaneGeometry(1.14, 1.14).rotateX(-Math.PI / 2).translate(0, 0.46, 0);
  const planter = (mat: string): Piece => piece(part(mat, box(1.3, 0.48, 1.3)), [metreUv(soil.clone(), 1), layer('dress-soil')]);
  // Bench frame: two cast legs with back uprights (the slats are the scan, `bench` in the dress pack).
  const leg = (x: number): THREE.BufferGeometry[] => [
    box(0.06, 0.43, 0.5, x, 0, 0.0),
    box(0.06, 0.06, 0.58, x, 0.37, -0.02),
    new THREE.BoxGeometry(0.06, 0.5, 0.05).rotateX(-0.25).translate(x, 0.66, -0.3),
  ];
  const benchFrame = piece(part('mat-paint', ...leg(-0.78), ...leg(0.78)));

  // Tunnel (step 7). A 2 m cable tray section along z (open channel with two cables), a jet fan (galvanised drum
  // along z on two hangers, dark grilles at the ends; hangs from its origin) and an emergency exit sign box (the
  // lit face is a glow piece on its +z side).
  const tray = piece(
    part('mat-galv', box(0.3, 0.012, 2.0, 0, 0, 0), box(0.012, 0.08, 2.0, -0.15, 0, 0), box(0.012, 0.08, 2.0, 0.15, 0, 0)),
    part('mat-paint', cyl(0.025, 0.025, 2.0, 6).rotateX(Math.PI / 2).translate(-0.06, 0.04, -1.0), cyl(0.02, 0.02, 2.0, 6).rotateX(Math.PI / 2).translate(0.06, 0.035, -1.0)),
  );
  const drum = (r: number, len: number, z: number): THREE.BufferGeometry => cyl(r, r, len, 16).rotateX(Math.PI / 2).translate(0, -0.6 - r, z - len / 2);
  const jetfan = piece(
    part('mat-galv', drum(0.5, 2.6, 0), drum(0.56, 0.5, 1.55), drum(0.56, 0.5, -1.55), box(0.06, 0.6, 0.06, 0, -0.6, 0.9), box(0.06, 0.6, 0.06, 0, -0.6, -0.9),
      box(0.3, 0.04, 2.2, 0, -0.04, 0)),
    // Grilles: dark discs just outside the collar ends (centred on the drum axis, 1.16 m down), each with a hub and
    // four radial bars, so the ends read as fan grilles and not as the drum's galvanised caps.
    part('mat-paint', ...[1, -1].flatMap((e) => [
      cyl(0.53, 0.53, 0.02, 20).rotateX(Math.PI / 2).translate(0, -1.16, e > 0 ? 1.802 : -1.822),
      cyl(0.12, 0.12, 0.06, 12).rotateX(Math.PI / 2).translate(0, -1.16, e > 0 ? 1.81 : -1.87),
      ...[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((a) => new THREE.BoxGeometry(1.04, 0.035, 0.03).rotateZ(a).translate(0, -1.16, e * 1.84)),
    ])),
  );
  const exitSign = piece(part('mat-paint', box(0.64, 0.32, 0.07, 0, -0.16, 0.035)));

  // Floodlight for the start gantry: a bracket from the beam and an LED head facing +z, tilted down (FLOOD_TILT).
  const flood = piece(
    part('mat-paint', box(0.06, 0.5, 0.06, 0, -0.5, 0.1), floodHead().clone().translate(0, -0.5, 0.25)),
  );
  // Mobile lighting tower (the trailer kind brought in for night events): white trailer on outriggers, a galvanised
  // mast, a bar with four heads facing +x (the road), tilted down.
  const tower = piece(
    part('mat-paint-white', box(1.1, 0.9, 2.2, 0, 0.55, 0), box(0.9, 0.5, 0.6, 0, 1.45, -0.6)),
    part('mat-paint', cyl(0.3, 0.3, 0.16, 12).rotateZ(Math.PI / 2).translate(-0.62, 0.3, 0.2), cyl(0.3, 0.3, 0.16, 12).rotateZ(Math.PI / 2).translate(0.78, 0.3, 0.2),
      box(0.08, 0.08, 1.2, 0, 0.45, -1.7), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].flatMap(([x, z]) => [box(0.08, 0.62, 0.08, x! * 0.5, 0.02, z! * 1.0), box(0.26, 0.04, 0.26, x! * 0.5, 0, z! * 1.0)]),
      ...TOWER_HEADS.map(([y, z]) => floodHead().clone().rotateY(Math.PI / 2).rotateZ(-TOWER_TILT).translate(0.22, y, z))),
    part('mat-galv', cyl(0.11, 0.07, TOWER_H - 1.0, 8, 1.0), box(0.08, 0.08, 1.5, 0.12, TOWER_H - 0.1, 0)),
  );
  cache = {
    light,
    'signal-head': signalHead,
    'signal-pole': signalPole,
    'sign-post': signPost,
    bollard,
    bin,
    'planter-concrete': planter('mat-concrete'),
    'planter-corten': planter('mat-corten'),
    'bench-frame': benchFrame,
    flood,
    tower,
    tray,
    jetfan,
    'exit-sign': exitSign,
  };
  return cache;
}

/** Layers of the dress pack's furniture meshes, per material group. */
export function packLayers(): Record<string, number[]> {
  return {
    hydrant: [layer('dress-hydrant')],
    'hydrant-aged': [layer('dress-hydrant-aged')],
    bench: [layer('dress-bench-wood')],
    can: [layer('dress-can')],
    'can-rust': [layer('dress-can-rust')],
    terrace: [layer('dress-chair-flat'), layer('dress-table-flat')],
    plant: [layer('dress-pot'), layer('dress-leaves-cut')],
    'plant-dirt': [layer('dress-soil')],
    'tree-a-wood': [layer('tree-bark')],
    'tree-b-wood': [layer('tree-bark')],
    'tree-a-crown': [layer('tree-a-cut')],
    'tree-b-crown': [layer('tree-b-cut')],
    'tunnel-lamp': [layer('dress-cage')],
    bulkhead: [layer('dress-bulkhead'), layer('dress-bulkhead-glass')],
    // The glass shares the lantern's texture (the scan maps both onto one image).
    lantern: [layer('dress-lantern'), layer('dress-lantern')],
  };
}

/** Collects the lit parts of one map cell (lamp lenses, signal lenses) as vertex-coloured quads. */
export class GlowGeo {
  pos: number[] = [];
  col: number[] = [];
  /** A flat quad (w x d) centred on `m`'s origin, in its x/z plane, facing its +y (or -y when `down`). */
  quadXZ(m: THREE.Matrix4, w: number, d: number, c: THREE.Color, down: boolean): void {
    const pts = [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ].map(([x, z]) => new THREE.Vector3(x, 0, z).applyMatrix4(m));
    const order = down ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const k of order) {
      const p = pts[k]!;
      this.pos.push(p.x, p.y, p.z);
      this.col.push(c.r, c.g, c.b);
    }
  }
  /** A w x h quad in `m`'s x/y plane, facing +z. */
  quadZ(m: THREE.Matrix4, w: number, h: number, c: THREE.Color): void {
    const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(m));
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const p = pts[k]!;
      this.pos.push(p.x, p.y, p.z);
      this.col.push(c.r, c.g, c.b);
    }
  }
  /** A disc of radius r in `m`'s x/y plane, facing +z. */
  disc(m: THREE.Matrix4, r: number, c: THREE.Color): void {
    const N = 10;
    const ctr = new THREE.Vector3().applyMatrix4(m);
    const ring = Array.from({ length: N }, (_, i) => new THREE.Vector3(Math.cos((i / N) * Math.PI * 2) * r, Math.sin((i / N) * Math.PI * 2) * r, 0).applyMatrix4(m));
    for (let i = 0; i < N; i++) {
      for (const p of [ctr, ring[i]!, ring[(i + 1) % N]!]) {
        this.pos.push(p.x, p.y, p.z);
        this.col.push(c.r, c.g, c.b);
      }
    }
  }
  get empty(): boolean {
    return this.pos.length === 0;
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}
