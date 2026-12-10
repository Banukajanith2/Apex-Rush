import * as THREE from 'three';
import { createSample, Rng, sampleTrack, type Range, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';
import type { PassBy } from './scenery';
import { worldDetail } from './photoDetail';
import { haloTexture } from './textures';
import { snowOnTop } from './village';
import { artRect, galleryArtTexture, POSTERS, TAGS, BANNERS } from './galleryArt';
import { buildBoard } from './galleryBoard';
import type { SnowLight } from './snowfall';

/**
 * Frostpeak's snow-shed gallery (improvements.md "Frostpeak Pass"): an avalanche gallery over the tunnel range of the
 * flat high run. A concrete roof sits on a retaining wall on the hill side and on columns along the open valley side,
 * where the light (and the view) comes in between the columns. The hill is filled up behind the wall to the roof, so
 * slides would run over it; wing walls hold the slope beyond the portals. Downstand ribs under the roof at every
 * column, a row of ceiling lamps (off by day, softer at dusk, full at night, like the road lamps), icicles along the
 * valley edge. The track's tunnel rules already apply here (no gantries, side routes or lamp posts).
 * Only what the driver sees is built: no back of the wall below the fill, no roof drainage, no column footings.
 */

const S = createSample();
type Disp = { dispose(): void }[];
const smooth = (x: number, a: number, b: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Cross-section, in metres: lateral offsets measured towards the hill from the road's edge line, heights over the road. */
const WALL_IN = 0.8; // inner face of the hill wall, past the road edge (the barrier stands in front)
const WALL_OUT = 1.8;
const EDGE = 1.75; // valley edge of the roof, past the other road edge
const SOFFIT = 6.7; // roof underside
const ROOF_HILL = 7.6; // roof top at the wall (falls to the valley for drainage)
const ROOF_VALLEY = 7.25;
const BEAM_W = 0.65; // valley edge beam: width and bottom
const BEAM_Y = 5.85;
const BAY = 7.5; // column spacing
const WING = 26; // wing walls beyond each portal
const FOOT = -4; // the wall goes this far under the road (into the fill)

export interface GalleryPlan {
  span: Range;
  /** Side of the hill in this direction's d (+1 right). */
  hill: number;
  keepOut(x: number, z: number): boolean;
  /** The fill behind the wall, up to the roof: weight 0..1 and the height (like the village's shelf). */
  level(x: number, z: number, d: number, out: { w: number; y: number }, cell?: number): void;
}

interface Sample {
  s: number;
  x: number;
  y: number;
  z: number;
  rx: number;
  rz: number;
  hw: number;
}

/** The gallery's lap range and hill side, or null. Frostpeak only (its one tunnel range is the gallery). */
export function planGallery(track: Track): GalleryPlan | null {
  if (track.id !== 'frostpeak' || !track.tunnels.length) return null;
  const span = track.tunnels[0]!;
  // The hill is on the left going forward; reversed, the same side is on the right.
  const hill = track.reversed ? 1 : -1;
  const L = track.length;
  const wrap = (s: number): number => ((s % L) + L) % L;
  const samples: Sample[] = [];
  for (let s = span.s0 - 70; s <= span.s1 + 70; s += 3) {
    sampleTrack(track, wrap(s), S);
    const h = Math.hypot(S.rx, S.rz);
    samples.push({ s, x: S.px, y: S.py, z: S.pz, rx: S.rx / h, rz: S.rz / h, hw: S.width / 2 });
  }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of samples) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z);
  }
  const REACH = 130;
  const nearest = (x: number, z: number): { p: Sample; d2: number } | null => {
    if (x < x0 - REACH || x > x1 + REACH || z < z0 - REACH || z > z1 + REACH) return null;
    let best: Sample | null = null;
    let bd = Infinity;
    for (const p of samples) {
      const d2 = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d2 < bd) { bd = d2; best = p; }
    }
    return best && bd < REACH * REACH ? { p: best, d2: bd } : null;
  };
  /** Distance outside the gallery along the road (0 inside). */
  const outside = (s: number): number => Math.max(0, span.s0 - s, s - span.s1);
  return {
    span,
    hill,
    keepOut(x, z) {
      const n = nearest(x, z);
      if (!n) return false;
      const p = n.p;
      const lat = ((x - p.x) * p.rx + (z - p.z) * p.rz) * hill;
      const o = outside(p.s);
      // Over the roof and the wall top, and the column line on the valley side.
      if (lat > 0) return o < WING + 4 && lat < p.hw + 9;
      return o < 6 && lat > -(p.hw + 7);
    },
    level(x, z, d, out, cell = 0) {
      out.w = 0;
      const n = nearest(x, z);
      if (!n) return;
      const p = n.p;
      const lat = ((x - p.x) * p.rx + (z - p.z) * p.rz) * hill;
      // Only behind the wall (the road's own ground and the valley side stay as they are), and not where another road
      // part is nearer than the gallery's own.
      if (lat < p.hw + WALL_OUT || Math.sqrt(n.d2) - d > 10) return;
      const o = outside(p.s);
      const top = wallTop(o);
      out.w = smooth(lat, p.hw + WALL_OUT + 0.5, p.hw + 8) * (1 - smooth(lat, 70, 120)) * (1 - smooth(o, WING, WING + 30));
      out.y = p.y + top + 0.32 * (lat - p.hw - WALL_OUT);
      // The ground grid's triangles reach about one cell (7-11 m by quality) across: a fill rising right behind the wall
      // was drawn sloping up in front of it, through the barrier onto the road (inside the gallery and past the wing
      // ends, user). Keep it under the road edge for a cell past the wall, then let it climb; the roof and the wall
      // hide the dip from the road.
      out.y = Math.min(out.y, p.y - 0.35 + 2.5 * Math.max(0, lat - p.hw - WALL_OUT - cell));
    },
  };
}

/** Height of the wall top over the road at a distance outside the portal (0 inside): the roof, falling along the wings. */
function wallTop(o: number): number {
  return Math.max(1.3, ROOF_HILL + 0.1 - (ROOF_HILL - 1.2) * smooth(o, 0, WING));
}

/**
 * Weathering on the vertical faces: dark rain streaks running down from the top (meltwater off the roof), formwork
 * panel joints every 2.5 m with tie holes, all in world space (works for the instanced columns too). Chained after the
 * material's other patches.
 */
function weathered(mat: THREE.MeshStandardMaterial, topY: number): void {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.uniforms['galTop'] = { value: topY };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float galTop;').replace(
      '#include <map_fragment>',
      /* glsl */ `#include <map_fragment>
      {
        vec3 wn = normalize(vWdN);
        float vert = 1.0 - smoothstep(0.35, 0.6, abs(wn.y));
        // Along the face: horizontal coordinate in the face's plane.
        float u = dot(vWdPos.xz, normalize(vec2(-wn.z, wn.x) + 1e-5));
        float col = floor(u * 2.3);
        float h1 = fract(sin(col * 12.9898) * 43758.5453);
        float h2 = fract(sin(col * 78.233 + 1.3) * 24634.6345);
        // Streaks hang from the roof line (the road is level through the gallery: one height for all).
        float len = 1.5 + h2 * 5.0;
        float below = max(0.0, galTop - vWdPos.y);
        float streak = smoothstep(0.55, 1.0, h1) * (1.0 - smoothstep(0.0, len, below)) * vert;
        // Formwork: vertical joints every 2.5 m, horizontal every 1.25 m (faint), tie holes at the crossings.
        float ju = abs(fract(u / 2.5 + 0.5) - 0.5) * 2.5;
        float jy = abs(fract(vWdPos.y / 1.25 + 0.5) - 0.5) * 1.25;
        float joint = (1.0 - smoothstep(0.008, 0.025, ju)) * 0.5 + (1.0 - smoothstep(0.006, 0.018, jy)) * 0.18;
        vec2 tq = vec2(fract(u / 0.625 + 0.5) - 0.5, fract(vWdPos.y / 0.625 + 0.5) - 0.5) * 0.625;
        float tie = (1.0 - smoothstep(0.012, 0.022, length(tq))) * 0.6;
        diffuseColor.rgb *= 1.0 - (streak * 0.38 + max(joint, tie) * 0.45) * vert;
      }`,
    );
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|weathered';
}

/**
 * Posters, tags and banners worn in place (user: "too perfect: add texture, blend them into the wall, some ripped").
 * Per piece (its seed): ragged paper edges; big rips that start at the edges, leaving a white torn-fibre rim and scraps
 * of backing paper stuck to the wall; sun fading; grain, damp stains and road grime low down. Tags: spray that misses
 * the pits of the rough concrete, worn patches. Banners (vinyl): only fading and dirt.
 * Attributes: artA = (x, y in metres inside the piece, width, height), artB = (seed, kind: 0 poster, 1 tag, 2 banner, 3 painted lettering).
 */
function weatherArt(mat: THREE.MeshStandardMaterial): void {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 artA; attribute vec2 artB; varying vec4 vArtA; varying vec2 vArtB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvArtA = artA; vArtB = artB;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec4 vArtA; varying vec2 vArtB;
        float artH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float artN(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(artH(i), artH(i + vec2(1.0, 0.0)), f.x), mix(artH(i + vec2(0.0, 1.0)), artH(i + vec2(1.0)), f.x), f.y);
        }
        float artF(vec2 p) { return artN(p) * 0.55 + artN(p * 2.13 + 7.1) * 0.3 + artN(p * 4.37 + 3.3) * 0.15; }`,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `#include <map_fragment>
        {
          vec2 lp = vArtA.xy;
          vec2 sz = vArtA.zw;
          float seed = vArtB.x * 61.0;
          float kind = vArtB.y;
          float e = min(min(lp.x, sz.x - lp.x), min(lp.y, sz.y - lp.y));
          float n1 = artF(lp * 9.0 + seed);
          float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          float fade = 0.15 + fract(seed * 0.731) * 0.5;
          if (kind < 0.5) {
            // Paper: ragged edge.
            if (e < 0.008 + 0.03 * n1) diffuseColor.a = 0.0;
            // Rips from the edges inwards; how torn depends on the piece (some nearly whole, some mostly gone).
            float torn = fract(seed * 0.377);
            float t = artF(lp * 2.4 + seed * 1.7) + (1.0 - smoothstep(0.0, 0.45, e)) * 0.3 + n1 * 0.1 - (1.08 - torn * 0.5);
            if (t > 0.0) {
              float fibre = 1.0 - smoothstep(0.0, 0.03, t);
              float scrap = smoothstep(0.56, 0.66, artF(lp * 11.0 + seed * 2.3)) * (1.0 - smoothstep(0.04, 0.3, t));
              float b = max(fibre, scrap * 0.8);
              if (b < 0.08) diffuseColor.a = 0.0;
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.48, 0.43) * (0.75 + 0.25 * n1), b);
            }
            // Peeled-back corner shadow line along the rip: no (flat); a faint crease net instead.
            float crease = 1.0 - smoothstep(0.0, 0.012, abs(artN(lp * vec2(3.0, 1.2) + seed) - 0.5));
            diffuseColor.rgb *= 1.0 - crease * 0.18;
            // Sun fading, paper grain, damp stains, road grime up from the bottom.
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * 0.85 + vec3(0.06, 0.055, 0.045), fade);
            diffuseColor.rgb *= 0.88 + 0.12 * artN(lp * 140.0);
            float stain = smoothstep(0.5, 0.78, artF(lp * 2.8 + seed * 3.9));
            diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.62, 0.48), stain * 0.6);
            diffuseColor.rgb *= 0.7 + 0.3 * smoothstep(0.0, 0.7, lp.y + n1 * 0.2);
          } else if (kind < 1.5) {
            // Spray on rough concrete: the paint misses the pits; worn patches; faded.
            float speck = smoothstep(0.28, 0.5, artF(lp * 38.0 + seed));
            float worn = smoothstep(0.55, 0.75, artF(lp * 1.6 + seed * 2.1));
            diffuseColor.a *= mix(0.35, 1.0, speck) * (1.0 - worn * 0.6);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum), fade * 0.7);
          } else if (kind > 2.5) {
            // Painted lettering: the paint misses the concrete's pits, a little faded, no worn-off patches.
            float speck = smoothstep(0.22, 0.42, artF(lp * 30.0 + seed));
            diffuseColor.a *= mix(0.45, 1.0, speck);
            diffuseColor.rgb *= 0.9 + 0.1 * artN(lp * 6.0);
          } else {
            // Vinyl banner: faded, dirt running down from the top edge.
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * 0.85 + 0.04, fade * 0.8);
            float run = smoothstep(0.4, 0.9, artN(vec2(lp.x * 6.0 + seed, 0.0))) * smoothstep(sz.y * 0.3, sz.y, lp.y);
            diffuseColor.rgb *= 1.0 - run * 0.45 - 0.15 * artN(lp * 30.0) - 0.12;
          }
        }`,
      );
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => key() + '|weatherArt';
}

/** Light on a wall from a ceiling lamp: falls off down the wall and sideways (cosine), zero at the edges. */
function washTexture(): THREE.Texture {
  const W = 64, H = 64;
  const data = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) {
    const v = j / (H - 1); // 0 bottom .. 1 top (DataTexture rows run bottom up)
    const down = Math.pow(v, 1.6) * (1 - Math.pow(v, 12) * 0.5);
    for (let i = 0; i < W; i++) {
      const u = (i / (W - 1)) * 2 - 1;
      const side = Math.pow(Math.cos((u * Math.PI) / 2), 2);
      const k = Math.round(255 * down * side);
      data.set([k, k, k, 255], (j * W + i) * 4);
    }
  }
  const t = new THREE.DataTexture(data, W, H);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export interface Gallery {
  dispose(): void;
}

export function buildGallery(
  scene: THREE.Scene,
  track: Track,
  plan: GalleryPlan,
  heightAt: (x: number, z: number) => number,
  sky: SkyStyle,
  shadows: boolean,
  pass: PassBy[],
  snowLights: SnowLight[] = [],
): Gallery {
  const disp: Disp = [];
  const { span, hill } = plan;
  const L = track.length;
  const wrap = (s: number): number => ((s % L) + L) % L;
  const rng = new Rng(2207);

  // ---- Lofts: a cross-section (lat towards the hill from the road edge, y) swept along the road.
  const pos: number[] = [];
  const col: number[] = [];
  const P = new THREE.Vector3();
  // Lateral offsets are given from the road edge on the hill side (lat >= 0) or the valley side (lat < 0, mirrored).
  /** Point at (s, c, y), c = offset from the centre line towards the hill. */
  const centreAt = (s: number, c: number, y: number): THREE.Vector3 => {
    sampleTrack(track, wrap(s), S);
    const d = c * hill;
    return P.set(S.px + S.rx * d + S.ux * y, S.py + S.ry * d + S.uy * y, S.pz + S.rz * d + S.uz * y);
  };
  const edgeAt = (s: number, lat: number, y: number): THREE.Vector3 => {
    sampleTrack(track, wrap(s), S);
    const hw = S.width / 2;
    return centreAt(s, lat >= 0 ? hw + lat : -(hw - lat), y);
  };
  /** Concrete shade: grime from road spray low on the faces, soot under the roof, a little variety per bay. */
  const shade = (y: number, s: number, under: boolean): [number, number, number] => {
    const grime = 1 - 0.32 * (1 - smooth(y, 0.2, 1.6));
    const soot = under ? 0.62 : 1;
    const bay = 0.94 + 0.06 * Math.sin(Math.floor(s / BAY) * 2.7);
    const k = grime * soot * bay;
    return [k, k * 0.99, k * 0.97];
  };
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, ca: number[], cb: number[]): void => {
    // a-b along the first sample, c-d along the next: two triangles a b d, a d c.
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z, a.x, a.y, a.z, d.x, d.y, d.z, c.x, c.y, c.z);
    col.push(...ca, ...cb, ...cb, ...ca, ...cb, ...ca);
  };
  const STEP = 2.5;
  /** Sweep the profile's edges from sA to sB (`prof(s)`: the points in order). The material is double-sided, so the winding only needs to be consistent. */
  const sweep = (sA: number, sB: number, prof: (s: number) => [number, number][], under: (y: number) => boolean): void => {
    const n = Math.max(1, Math.ceil((sB - sA) / STEP));
    for (let i = 0; i < n; i++) {
      const s0 = sA + ((sB - sA) * i) / n;
      const s1 = sA + ((sB - sA) * (i + 1)) / n;
      const p0 = prof(s0);
      const p1 = prof(s1);
      for (let k = 0; k < p0.length - 1; k++) {
        const [la, ya] = p0[k]!;
        const [lb, yb] = p0[k + 1]!;
        const [lc, yc] = p1[k]!;
        const [ld, yd] = p1[k + 1]!;
        const a = edgeAt(s0, la, ya).clone();
        const b = edgeAt(s0, lb, yb).clone();
        const c = edgeAt(s1, lc, yc).clone();
        const d = edgeAt(s1, ld, yd).clone();
        const u = under((ya + yb) / 2);
        const ca = shade(Math.min(ya, yb), s0, u);
        const cb = shade(Math.min(ya, yb), s0, u);
        if (hill > 0) quad(a, b, c, d, ca, cb);
        else quad(b, a, d, c, cb, ca);
      }
    }
  };
  /** A flat cap over a closed profile at s, facing along -t (start) or +t (end). */
  const cap = (s: number, prof: [number, number][], end: boolean): void => {
    const shape = prof.map(([l, y]) => new THREE.Vector2(l, y));
    const tris = THREE.ShapeUtils.triangulateShape(shape, []);
    const pts = prof.map(([l, y]) => edgeAt(s, l, y).clone());
    for (const t of tris) {
      const i = t[0]!;
      let j = t[1]!, k = t[2]!;
      // Shape winding decides the facing; flip so the cap faces out of the solid.
      const a = pts[i]!, b = pts[j]!, c = pts[k]!;
      const nrm = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
      sampleTrack(track, wrap(s), S);
      const out = end ? 1 : -1;
      if ((nrm.x * S.tx + nrm.y * S.ty + nrm.z * S.tz) * out < 0) [j, k] = [k, j];
      const A = pts[i]!, B = pts[j]!, C = pts[k]!;
      pos.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z);
      for (const q of [i, j, k]) {
        const [, y] = prof[q]!;
        col.push(...shade(y, s, false));
      }
    }
  };

  // The roof and the hill wall in one section, walked round so its faces point outwards:
  // wall foot (in) -> wall inner face up -> soffit to the valley -> edge beam -> roof top back to the hill -> wall outer face down.
  const roofProf = (): [number, number][] => [
    [WALL_IN, FOOT],
    [WALL_IN, SOFFIT],
    [-(EDGE - BEAM_W), SOFFIT],
    [-(EDGE - BEAM_W), BEAM_Y],
    [-EDGE, BEAM_Y],
    [-EDGE, ROOF_VALLEY],
    [WALL_OUT, ROOF_HILL],
    [WALL_OUT, FOOT],
  ];
  const soffit = (y: number): boolean => y > SOFFIT - 0.2 && y < SOFFIT + 0.2;
  sweep(span.s0, span.s1, roofProf, soffit);
  // Portal headers: a deeper beam across each mouth (the face the driver drives at).
  const PORTAL = 1.1;
  const header = (): [number, number][] => [
    [WALL_IN, SOFFIT - 0.9],
    [-EDGE, SOFFIT - 0.9],
    [-EDGE, ROOF_VALLEY + 0.25],
    [WALL_OUT, ROOF_HILL + 0.3],
    [WALL_OUT, SOFFIT - 0.9],
  ];
  const headerLoop = (): [number, number][] => [...header(), header()[0]!];
  sweep(span.s0 - 0.2, span.s0 + PORTAL, () => headerLoop().reverse(), () => false);
  sweep(span.s1 - PORTAL, span.s1 + 0.2, () => headerLoop().reverse(), () => false);
  cap(span.s0 - 0.2, header(), false);
  cap(span.s1 + 0.2, header(), true);
  // Ends of the roof section (hidden behind the headers except below them: the wall).
  cap(span.s0, roofProf(), false);
  cap(span.s1, roofProf(), true);

  // Wing walls: the hill wall carried on past each portal, its top falling with the fill behind it.
  const wingProf = (o: (s: number) => number) => (s: number): [number, number][] => {
    const t = wallTop(o(s));
    return [[WALL_IN, FOOT], [WALL_IN, t], [WALL_OUT, t + 0.15], [WALL_OUT, FOOT]];
  };
  const before = (s: number): number => span.s0 - s;
  const after = (s: number): number => s - span.s1;
  sweep(span.s0 - WING, span.s0, wingProf(before), () => false);
  sweep(span.s1, span.s1 + WING, wingProf(after), () => false);
  const endWing = (o: number): [number, number][] => {
    const t = wallTop(o);
    return [[WALL_IN, FOOT], [WALL_IN, t], [WALL_OUT, t + 0.15], [WALL_OUT, FOOT]];
  };
  cap(span.s0 - WING, endWing(WING), false);
  cap(span.s1 + WING, endWing(WING), true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const concrete = new THREE.MeshStandardMaterial({ color: 0x8e8b85, roughness: 0.92, metalness: 0, vertexColors: true, side: THREE.DoubleSide });
  snowOnTop(concrete, 'gallery', 0.95);
  worldDetail(concrete, 'detail-castconcrete', 2.7, 1.5);
  sampleTrack(track, wrap((span.s0 + span.s1) / 2), S);
  const topY = S.py + ROOF_VALLEY;
  weathered(concrete, topY);
  const shell = new THREE.Mesh(geo, concrete);
  shell.castShadow = shadows;
  shell.receiveShadow = true;
  scene.add(shell);
  disp.push(geo, concrete);

  // ---- Columns, ribs, lamps: instanced in the track frame (the shared material reads vertex colours: give them one).
  const tint = (g: THREE.BufferGeometry, k: number): THREE.BufferGeometry => {
    const c = new Float32Array(g.attributes['position']!.count * 3).fill(k);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  };
  const M = new THREE.Matrix4();
  const basis = new THREE.Matrix4();
  const R = new THREE.Vector3(), U = new THREE.Vector3(), B = new THREE.Vector3();
  /** Frame at (s, lat from the hill-side edge as in edgeAt, y), x across the road towards the hill. */
  const frame = (s: number, lat: number, y: number, sx = 1, sy = 1, sz = 1, centre = false): THREE.Matrix4 => {
    const p = (centre ? centreAt(s, lat, y) : edgeAt(s, lat, y)).clone();
    R.set(S.rx * hill, S.ry * hill, S.rz * hill);
    U.set(S.ux, S.uy, S.uz);
    B.crossVectors(R, U);
    basis.makeBasis(R, U, B).scale(new THREE.Vector3(sx, sy, sz));
    return M.copy(basis).setPosition(p);
  };
  /** The same frame, placed by d from the road's centre line towards the hill. */
  const frameC = (s: number, d: number, y: number): THREE.Matrix4 => frame(s, d, y, 1, 1, 1, true);
  const n = Math.max(2, Math.round((span.s1 - span.s0) / BAY));
  const colS: number[] = [];
  for (let i = 0; i <= n; i++) colS.push(span.s0 + ((span.s1 - span.s0) * i) / n);

  // Columns: from the ground on the valley side up into the edge beam.
  const colGeo = tint(new THREE.BoxGeometry(0.55, 1, 0.7).translate(0, 0.5, 0), 0.9);
  const columns = new THREE.InstancedMesh(colGeo, concrete, colS.length);
  const cl = -(EDGE - BEAM_W / 2);
  colS.forEach((s, i) => {
    const p = edgeAt(s, cl, 0).clone();
    sampleTrack(track, wrap(s), S);
    const ground = Math.max(S.py - 30, Math.min(S.py - 0.4, heightAt(p.x, p.z) - 0.3));
    const foot = ground - S.py;
    columns.setMatrixAt(i, frame(s, cl, foot, 1, BEAM_Y + 0.05 - foot, 1));
    pass.push({ s: wrap(s), d: -hill * (S.width / 2 + EDGE - BEAM_W / 2), size: 0 });
  });
  pass.push({ s: wrap(span.s0), d: 0, size: 2 }, { s: wrap(span.s1), d: 0, size: 2 });
  columns.castShadow = shadows;
  columns.receiveShadow = true;
  scene.add(columns);
  disp.push(colGeo);

  // Ribs: downstand beams under the roof across the road at every column (not at the portals: the headers are there).
  const ribGeo = tint(new THREE.BoxGeometry(1, 0.5, 0.42).translate(0.5, -0.25, 0), 0.6);
  const ribs = new THREE.InstancedMesh(ribGeo, concrete, colS.length - 2);
  let ri = 0;
  for (let i = 1; i < colS.length - 1; i++) {
    sampleTrack(track, wrap(colS[i]!), S);
    const w = S.width + WALL_IN + (EDGE - BEAM_W);
    ribs.setMatrixAt(ri++, frame(colS[i]!, -(EDGE - BEAM_W), SOFFIT + 0.01, w, 1, 1));
  }
  ribs.receiveShadow = true;
  scene.add(ribs);
  disp.push(ribGeo);

  // ---- Ceiling lamps in the middle of every other bay: a slim housing with a lens; lit at dusk (softer) and night.
  const lampS: number[] = [];
  for (let i = 0; i < colS.length - 1; i++) lampS.push((colS[i]! + colS[i + 1]!) / 2);
  const lit = sky.lampsOn;
  const level = sky.sky ? 0.45 : 1;
  // The mouths' light on the falling snow (render/snowfall.ts): the first lamps' glow spilling out.
  if (lit) {
    for (const ms of [span.s0 + 2, span.s1 - 2]) {
      snowLights.push({ pos: centreAt(ms, 0, SOFFIT - 1).clone(), color: new THREE.Color(1, 0.88, 0.69).multiplyScalar(1.3 * level), radius: 11 });
    }
  }
  const housingGeo = new THREE.BoxGeometry(0.42, 0.16, 1.5).translate(0, -0.08, 0);
  const lensGeo = new THREE.PlaneGeometry(0.32, 1.36).rotateX(Math.PI / 2).translate(0, -0.165, 0);
  const steel = new THREE.MeshStandardMaterial({ color: 0x4a4e54, roughness: 0.5, metalness: 0.6 });
  const lensMat = new THREE.MeshBasicMaterial({ color: lit ? new THREE.Color(0xffe0b0).multiplyScalar(4 * level) : new THREE.Color(0x7e8288), toneMapped: !lit });
  const housings = new THREE.InstancedMesh(housingGeo, steel, lampS.length);
  const lenses = new THREE.InstancedMesh(lensGeo, lensMat, lampS.length);
  lampS.forEach((s, i) => {
    const m = frameC(s, 0, SOFFIT);
    housings.setMatrixAt(i, m);
    lenses.setMatrixAt(i, m);
  });
  scene.add(housings, lenses);
  disp.push(housingGeo, lensGeo, steel, lensMat);
  if (lit) {
    // Pools of light on the road under the lamps (no glow sprite round the lamp: user's rule).
    const dot = haloTexture();
    const pg = new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2);
    const pm = new THREE.MeshBasicMaterial({ map: dot, color: new THREE.Color(0xffd29a).multiplyScalar(0.34 * level), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const pools = new THREE.InstancedMesh(pg, pm, lampS.length);
    lampS.forEach((s, i) => {
      pools.setMatrixAt(i, frameC(s, 0, 0.05));
    });
    pools.renderOrder = 1;
    // A soft wash on the hill wall between the lamps (without it the wall is black at night).
    // Wide, overlapping panels: a smooth band, brightest just under the roof, fading down the wall and to the sides.
    const wt = washTexture();
    const wg = new THREE.PlaneGeometry(BAY * 1.9, SOFFIT).translate(0, SOFFIT / 2, 0).rotateY(-Math.PI / 2);
    const wm = new THREE.MeshBasicMaterial({ map: wt, color: new THREE.Color(0xffd29a).multiplyScalar(0.2 * level), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    const wash = new THREE.InstancedMesh(wg, wm, lampS.length);
    lampS.forEach((s, i) => wash.setMatrixAt(i, frame(s, WALL_IN - 0.08, 0)));
    wash.renderOrder = 1;
    scene.add(pools, wash);
    disp.push(dot, pg, pm, wt, wg, wm);
  }

  // ---- Posters, banners and graffiti on the hill wall (render/galleryArt.ts). Laid out by distance along the wall
  // from the forward entrance, so both directions see the same wall.
  const art = buildArt();
  function buildArt(): THREE.Mesh {
    const ap: number[] = [], auv: number[] = [], ac: number[] = [], aa: number[] = [], ab: number[] = [];
    const arng = new Rng(808);
    const len = span.s1 - span.s0;
    const sOf = (o: number): number => (track.reversed ? span.s1 - o : span.s0 + o);
    const Rv = new THREE.Vector3(), Uv = new THREE.Vector3(), Bv = new THREE.Vector3();
    /** A quad centred at wall distance o, height y, w x h metres, turned by tilt, inset off the wall by `off`. */
    // lx0 / seed: for a piece drawn in strips (the title), where this strip starts inside it and the shared seed.
    const put = (o: number, y: number, w: number, h: number, tilt: number, rect: [number, number, number, number], tint: number, off: number, kind: number, lx0 = 0, seedIn = -1): void => {
      const seed = seedIn >= 0 ? seedIn : arng.next();
      const c = edgeAt(sOf(o), WALL_IN - off, y).clone();
      Rv.set(S.rx * hill, S.ry * hill, S.rz * hill).normalize();
      Uv.set(S.ux, S.uy, S.uz);
      // The viewer faces the wall (along R): their right is R x U.
      Bv.crossVectors(Rv, Uv).normalize();
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const corner = (sx: number, sy: number): THREE.Vector3 => {
        const lx = (sx * w) / 2, ly = (sy * h) / 2;
        const bx = lx * ct - ly * st, uy = lx * st + ly * ct;
        return c.clone().addScaledVector(Bv, bx).addScaledVector(Uv, uy);
      };
      const [u0, v0, u1, v1] = rect;
      const q = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, -1), corner(1, 1), corner(-1, 1)];
      const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]];
      const loc = [[0, 0], [w, 0], [w, h], [0, 0], [w, h], [0, h]];
      q.forEach((p, k) => {
        ap.push(p.x, p.y, p.z);
        aa.push(lx0 + loc[k]![0]!, loc[k]![1]!, w, h);
        ab.push(seed, kind);
        auv.push(uv[k]![0]!, uv[k]![1]!);
        ac.push(tint, tint * 0.98, tint * 0.95);
      });
    };
    // Banners high on the wall, one bay each, in a few bays spread along it.
    // The name, big, high on the wall in the middle (no banner there).
    const TW = 15;
    const tMid = len / 2;
    // In strips, each on the wall: one flat 15 m quad sank into the curved wall at one end (the F went missing).
    {
      const [u0, v0, u1, v1] = artRect('title', 0);
      const N = 10;
      const tSeed = arng.next();
      for (let k = 0; k < N; k++) {
        // Each strip overlaps its neighbours by 3 cm (same texels), so no wall shows between them on the bend.
        const a = Math.max(0, k / N - 0.03 / TW), b = Math.min(1, (k + 1) / N + 0.03 / TW);
        put(tMid + (a + b - 1) * TW / 2, 5.1, (b - a) * TW, TW / 8, 0, [u0 + (u1 - u0) * a, v0, u0 + (u1 - u0) * b, v1], 0.92, 0.01, 3, a * TW, tSeed);
      }
    }
    const bays: number[] = [];
    for (let b = 3; b < n - 2; b += 6) if (Math.abs(((b + 0.5) * len) / n - tMid) > TW / 2 + 4) bays.push(b);
    bays.forEach((b, i) => {
      const o = ((b + 0.5) * len) / n;
      put(o, 4.75, 6, 0.75, 0, artRect('banner', i % BANNERS), 1, 0.06, 2);
    });
    // The lower wall: posters scattered one by one (now and then a pair, or one pasted over an older faded one) at
    // different heights with bare wall between them, and spray tags (user: "too close, too many in one place;
    // scatter them over the wall like in real life").
    let o = arng.range(4, 9);
    let tag = 0;
    const pw = 1.05, ph = 1.48;
    while (o < len - 5) {
      const pick = arng.next();
      if (pick < 0.8) {
        const k = arng.chance(0.2) ? 2 : 1;
        const y0 = arng.range(1.85, 3.4);
        for (let j = 0; j < k; j++) {
          const x = o + pw / 2;
          if (arng.chance(0.22)) put(x + arng.range(-0.3, 0.3), y0 + arng.range(-0.2, 0.2), pw, ph, arng.range(-0.06, 0.06), artRect('poster', arng.int(POSTERS)), 0.55, 0.008, 0);
          put(x, y0 + arng.range(-0.12, 0.12), pw, ph, arng.range(-0.05, 0.05), artRect('poster', arng.int(POSTERS)), arng.range(0.82, 1), 0.014, 0);
          o += pw + arng.range(0.1, 0.5);
        }
      } else {
        const w = arng.range(3.2, 4.6);
        put(o + w / 2, arng.range(2.2, 3.0), w, (w * 460) / 1024, arng.range(-0.03, 0.03), artRect('tag', tag++ % TAGS), arng.range(0.6, 0.78), 0.004, 1);
        o += w;
      }
      o += arng.range(1.2, 5);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(auv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(ac, 3));
    g.setAttribute('artA', new THREE.Float32BufferAttribute(aa, 4));
    g.setAttribute('artB', new THREE.Float32BufferAttribute(ab, 2));
    g.computeVertexNormals();
    const tex = galleryArtTexture();
    const m = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.82, metalness: 0, transparent: true, depthWrite: false, alphaTest: 0.02, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // Weather them into the wall: rips and paper wear first, then the wall's own concrete grain, formwork joints and
    // rain streaks run across them like across the wall.
    weatherArt(m);
    worldDetail(m, 'detail-castconcrete', 2.7, 1.0);
    weathered(m, topY);
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = true;
    scene.add(mesh);
    disp.push(g, tex, m);
    return mesh;
  }

  // ---- The billboard on the entrance's portal beam (this direction's entrance: the other end when reversed), its
  // back against the header face, centred on the header's height (user) and over the road.
  const boardRoot = new THREE.Group();
  {
    const s = span.s0 - 0.25;
    sampleTrack(track, wrap(s), S);
    const right = new THREE.Vector3(S.rx, S.ry, S.rz).normalize();
    const up = new THREE.Vector3(S.ux, S.uy, S.uz).normalize();
    const back = new THREE.Vector3(-S.tx, -S.ty, -S.tz).normalize();
    boardRoot.matrixAutoUpdate = false;
    // Header: from SOFFIT - 0.9 up to the roof top + ~0.3; the board's face is 4.66 m tall.
    const mid = (SOFFIT - 0.9 + (ROOF_HILL + ROOF_VALLEY) / 2 + 0.28) / 2;
    const y0 = mid - 4.66 / 2;
    boardRoot.matrix.makeBasis(right, up, back).setPosition(S.px + up.x * y0, S.py + up.y * y0, S.pz + up.z * y0);
    boardRoot.matrixWorldNeedsUpdate = true;
    scene.add(boardRoot);
  }
  const board = buildBoard(boardRoot, sky, ['WELCOME TO', 'FROSTPEAK MOUNTAIN']);
  disp.push(board);

  // ---- Icicles along the valley edge (outside, under the edge beam), in runs with gaps.
  const ice: THREE.Matrix4[] = [];
  const iceGeo = new THREE.ConeGeometry(0.05, 1, 5).rotateX(Math.PI).translate(0, -0.5, 0);
  for (let s = span.s0 + 0.5; s < span.s1 - 0.5; s += rng.range(0.22, 0.5)) {
    if (rng.chance(0.25)) { s += rng.range(1, 4); continue; }
    const len = rng.chance(0.15) ? rng.range(0.7, 1.3) : rng.range(0.12, 0.55);
    const r = rng.range(0.7, 1.5);
    ice.push(frame(s, -EDGE + rng.range(0.04, 0.2), BEAM_Y, r, len, r).clone());
  }
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xdcecf6, roughness: 0.12, metalness: 0, envMapIntensity: 1.4, transparent: true, opacity: 0.85 });
  const icicles = new THREE.InstancedMesh(iceGeo, iceMat, ice.length);
  ice.forEach((m, i) => icicles.setMatrixAt(i, m));
  scene.add(icicles);
  disp.push(iceGeo, iceMat);

  return {
    dispose() {
      for (const d of disp) d.dispose();
      for (const m of [shell, columns, ribs, housings, lenses, icicles, art, boardRoot]) scene.remove(m);
    },
  };
}
