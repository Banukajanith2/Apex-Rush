import * as THREE from 'three';
import { createSample, hasSurface, sampleTrack, surfaceHeight, TrackFlag, type Track, type TrackSample } from '@apex/shared';
import { roadIsWet, type SkyStyle, type ThemeStyle } from './themes';
import { inTyreRun, tyreWallRuns } from './tyreWalls';
import { uvDetail, worldDetail } from './photoDetail';
import { addSpotLine } from './spotPatch';
import { checkerTexture, chevronTexture, concreteTexture, roadTextures, rumbleTexture } from './textures';

const RUMBLE_W = 0.7;
/** Barrier: top height, crest width. */
const BAR_H = 0.9;
const BAR_T = 0.5;
/** Steel rail on top of the barrier. */
const RAIL_Y0 = 1.12;
const RAIL_Y1 = 1.38;
/** Deck slab and box girder below the road. */
const SLAB = 0.55;
const GIRDER = 2.3;

class GeoBuilder {
  pos: number[] = [];
  uv: number[] = [];
  idx: number[] = [];
  vert(x: number, y: number, z: number, u: number, v: number): number {
    this.pos.push(x, y, z);
    this.uv.push(u, v);
    return this.pos.length / 3 - 1;
  }
  quad(a: number, b: number, c: number, d: number): void {
    this.idx.push(a, b, c, a, c, d);
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

interface Row {
  s: number;
  f: TrackSample;
  open: boolean;
  /** Surface exists between this row and the next. */
  solidNext: boolean;
}

type Sec = [number, number, number, number];

/** Cross-section strip from (d0,y0) to (d1,y1) per row, joined along the track. */
function strip(
  gb: GeoBuilder,
  rows: Row[],
  section: (r: Row) => Sec | null,
  vScale: number,
  uSpan: [number, number] = [0, 1],
  include: (a: Row, b: Row) => boolean = (a) => a.solidNext,
): void {
  let prev: [number, number] | null = null;
  for (let i = 0; i <= rows.length; i++) {
    const r = rows[i % rows.length]!;
    const sec = section(r);
    if (!sec) {
      prev = null;
      continue;
    }
    const [d0, y0, d1, y1] = sec;
    const f = r.f;
    const v = (i * (rows[1]!.s - rows[0]!.s)) / vScale;
    const a = gb.vert(f.px + f.rx * d0 + f.ux * y0, f.py + f.ry * d0 + f.uy * y0, f.pz + f.rz * d0 + f.uz * y0, uSpan[0], v);
    const b = gb.vert(f.px + f.rx * d1 + f.ux * y1, f.py + f.ry * d1 + f.uy * y1, f.pz + f.rz * d1 + f.uz * y1, uSpan[1], v);
    if (prev && i > 0) {
      const pr = rows[(i - 1) % rows.length]!;
      if (include(pr, r)) gb.quad(prev[0], prev[1], b, a);
    }
    prev = [a, b];
  }
}

/** Mirrors a right-side section (d >= 0, listed outward) to the left side with reversed winding. */
function both(gb: GeoBuilder, rows: Row[], right: (r: Row) => Sec, vScale: number, include?: (a: Row, b: Row, side: number) => boolean): void {
  strip(gb, rows, right, vScale, [0, 1], include && ((a, b) => include(a, b, 1)));
  strip(
    gb,
    rows,
    (r) => {
      const [d0, y0, d1, y1] = right(r);
      return [-d1, y1, -d0, y0];
    },
    vScale,
    [1, 0],
    include && ((a, b) => include(a, b, -1)),
  );
}

export interface TrackVisual {
  group: THREE.Group;
  boostMaterial: THREE.MeshBasicMaterial;
  /** Rail post positions (s, side) for instanced dressing. */
  update(time: number): void;
  dispose(): void;
}

export function buildTrackVisual(track: Track, theme: ThemeStyle, sky: SkyStyle): TrackVisual {
  const group = new THREE.Group();
  group.name = 'track';
  const rows: Row[] = [];
  const n = Math.ceil(track.length / 2);
  const step = track.length / n;
  for (let i = 0; i < n; i++) {
    const s = i * step;
    const f = sampleTrack(track, s, createSample());
    const mid = s + step / 2;
    rows.push({
      s,
      f,
      open: (f.flags & TrackFlag.OPEN_EDGE) !== 0,
      solidNext: hasSurface(track, mid) && hasSurface(track, s + step * 0.05) && hasSurface(track, s + step * 0.95),
    });
  }

  const disposables: { dispose(): void }[] = [];
  const road = new GeoBuilder();
  const rumble = new GeoBuilder();
  const barrier = new GeoBuilder();
  const rail = new GeoBuilder();
  const led = new GeoBuilder();
  const deck = new GeoBuilder();

  const hw = (r: Row): number => r.f.width / 2;
  // City streets: asphalt from kerb to kerb; downtown.ts builds the kerbs, pavements and buildings.
  const street = theme.scenery === 'street';
  const edge = street ? 0 : RUMBLE_W;
  strip(road, rows, (r) => [-hw(r) + edge, 0, hw(r) - edge, 0], 24);
  if (!street) both(rumble, rows, (r) => [hw(r) - RUMBLE_W, 0.025, hw(r), 0.025], 8);

  // Valley tracks: tyre walls stand in place of the barrier on the outside of the tight bends (tyreWalls.ts).
  const tyreRuns = theme.scenery === 'valley' ? tyreWallRuns(track) : [];
  const tyres = (a: Row, b: Row, side: number): boolean => tyreRuns.length > 0 && (inTyreRun(tyreRuns, track.length, a.s, side) || inTyreRun(tyreRuns, track.length, b.s, side));
  const walledAny = (a: Row, b: Row): boolean => !street && a.solidNext && !a.open && !b.open;
  const walled = (a: Row, b: Row, side: number): boolean => walledAny(a, b) && !tyres(a, b, side);
  // Under the tyres: the slab's top and outer edge.
  const tyreBase = (a: Row, b: Row, side: number): boolean => walledAny(a, b) && tyres(a, b, side);
  const openOnly = (a: Row, b: Row): boolean => !street && a.solidNext && (a.open || b.open);
  // Jersey barrier: sloped foot, near-vertical face, crest, outer face down to the slab edge.
  both(barrier, rows, (r) => [hw(r), 0, hw(r) + 0.14, 0.28], 8, walled);
  both(barrier, rows, (r) => [hw(r) + 0.14, 0.28, hw(r) + 0.2, BAR_H], 8, walled);
  both(barrier, rows, (r) => [hw(r) + 0.2, BAR_H, hw(r) + BAR_T, BAR_H], 8, walled);
  both(barrier, rows, (r) => [hw(r) + BAR_T, BAR_H, hw(r) + BAR_T, -SLAB], 8, walled);
  // Steel rail: inner face and top.
  both(rail, rows, (r) => [hw(r) + 0.3, RAIL_Y0, hw(r) + 0.3, RAIL_Y1], 4, walled);
  both(rail, rows, (r) => [hw(r) + 0.3, RAIL_Y1, hw(r) + 0.42, RAIL_Y1], 4, walled);
  both(rail, rows, (r) => [hw(r) + 0.42, RAIL_Y1, hw(r) + 0.42, RAIL_Y0], 4, walled);
  // LED line under the rail.
  both(led, rows, (r) => [hw(r) + 0.31, RAIL_Y0 - 0.05, hw(r) + 0.31, RAIL_Y0 - 0.01], 4, walled);
  // Open edges: low kerb and the slab edge.
  both(barrier, rows, (r) => [hw(r), 0.025, hw(r) + 0.3, 0.12], 8, openOnly);
  both(barrier, rows, (r) => [hw(r) + 0.3, 0.12, hw(r) + 0.3, -SLAB], 8, openOnly);
  both(barrier, rows, (r) => [hw(r), 0, hw(r) + BAR_T, 0], 8, tyreBase);
  both(barrier, rows, (r) => [hw(r) + BAR_T, 0, hw(r) + BAR_T, -SLAB], 8, tyreBase);
  // Slab underside and box girder.
  const outer = (r: Row): number => hw(r) + BAR_T;
  const web = (r: Row): number => Math.max(2, hw(r) - 2.2);
  if (!street) {
    both(deck, rows, (r) => [outer(r), -SLAB, web(r), -SLAB], 8);
    both(deck, rows, (r) => [web(r), -SLAB, web(r) - 1.1, -SLAB - GIRDER], 8);
    strip(deck, rows, (r) => [web(r) - 1.1, -SLAB - GIRDER, -web(r) + 1.1, -SLAB - GIRDER], 8);
  }

  // End caps where the surface stops (gaps).
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i]!;
    const prev = rows[(i - 1 + rows.length) % rows.length]!;
    if (a.solidNext !== prev.solidNext) {
      const f = a.f;
      const w = outer(a);
      const wb = web(a) - 1.1;
      const P = (d: number, y: number): number => deck.vert(f.px + f.rx * d + f.ux * y, f.py + f.ry * d + f.uy * y, f.pz + f.rz * d + f.uz * y, 0, 0);
      const q = [P(-w, 0), P(w, 0), P(w, -SLAB), P(-w, -SLAB)] as const;
      const g2 = [P(-wb, -SLAB), P(wb, -SLAB), P(wb, -SLAB - GIRDER), P(-wb, -SLAB - GIRDER)] as const;
      for (const quad of [q, g2]) {
        if (a.solidNext) deck.quad(quad[3], quad[2], quad[1], quad[0]);
        else deck.quad(quad[0], quad[1], quad[2], quad[3]);
      }
    }
  }

  const wet = roadIsWet(theme, sky);
  const roadTex = roadTextures(theme.asphalt, theme.paint, theme.edgePaint, wet);
  const rumbleTex = rumbleTexture(theme.rumbleA, theme.rumbleB);
  const concTex = concreteTexture(theme.concrete, 3);
  const deckTex = concreteTexture(new THREE.Color(theme.concrete).multiplyScalar(0.8).getHex(), 9);
  disposables.push(roadTex.map, roadTex.rough, rumbleTex, concTex, deckTex);
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex.map,
    roughnessMap: roadTex.rough,
    roughness: wet ? Math.min(theme.roadRough, 0.5) : theme.roadRough,
    metalness: 0,
    bumpMap: roadTex.map,
    bumpScale: 0.6,
    envMapIntensity: wet ? 1.4 : 0.6,
  });
  const rumbleMat = new THREE.MeshStandardMaterial({ map: rumbleTex, roughness: 0.7 });
  const barrierMat = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const railMat = new THREE.MeshStandardMaterial({ color: theme.steel, roughness: 0.38, metalness: 0.85, side: THREE.DoubleSide });
  const ledOn = sky.lampsOn ? sky.ledBoost : 0.15;
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.led).multiplyScalar(1 + 1.6 * ledOn), toneMapped: false });
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  disposables.push(roadMat, rumbleMat, barrierMat, railMat, ledMat, deckMat);
  if (theme.scenery === 'valley') {
    // Photo detail (CC0 scans): asphalt aggregate on the road (a 2 m scan; the road uv spans the lanes across and 24 m
    // along), fine concrete on the barriers, cast concrete with form-tie holes on the deck.
    const lanes = rows[0]!.f.width - 2 * RUMBLE_W;
    uvDetail(roadMat, 'detail-asphalt', [lanes / 2, 24 / 2], 1.0, 0.8);
    worldDetail(barrierMat, 'detail-concrete', 1.23, 1.6);
    worldDetail(deckMat, 'detail-castconcrete', 2.7, 1.2);
  }

  const meshes: [GeoBuilder, THREE.Material, boolean, boolean][] = [
    [road, roadMat, true, false],
    [rumble, rumbleMat, true, false],
    [barrier, barrierMat, true, true],
    [rail, railMat, false, true],
    [led, ledMat, false, false],
    [deck, deckMat, false, false],
  ];
  for (const [gb, mat, receive, cast] of meshes) {
    if (!gb.idx.length) continue;
    const geo = gb.build();
    disposables.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.receiveShadow = receive;
    m.castShadow = cast;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    group.add(m);
  }

  // Rail posts (instanced) every 2.5 m where there is a barrier.
  {
    const spots: [number, number][] = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]!;
      if (Math.round(r.s / 2) % 1 !== 0 || i % 2 !== 0) continue;
      const nx = rows[(i + 1) % rows.length]!;
      if (walled(r, nx, -1)) spots.push([i, -1]);
      if (walled(r, nx, 1)) spots.push([i, 1]);
    }
    const geo = new THREE.BoxGeometry(0.09, RAIL_Y0 - BAR_H + 0.05, 0.09).translate(0, (RAIL_Y0 + BAR_H) / 2, 0);
    const inst = new THREE.InstancedMesh(geo, railMat, spots.length);
    if (!spots.length) inst.visible = false;
    const m = new THREE.Matrix4();
    const basis = new THREE.Matrix4();
    spots.forEach(([i, side], k) => {
      const f = rows[i]!.f;
      const d = side * (hw(rows[i]!) + 0.36);
      basis.makeBasis(new THREE.Vector3(f.rx, f.ry, f.rz), new THREE.Vector3(f.ux, f.uy, f.uz), new THREE.Vector3(-f.tx, -f.ty, -f.tz));
      m.copy(basis).setPosition(f.px + f.rx * d, f.py + f.ry * d, f.pz + f.rz * d);
      inst.setMatrixAt(k, m);
    });
    disposables.push(geo);
    group.add(inst);
  }

  // Kickers: steel ramps with LED chevrons.
  const chev = chevronTexture(true);
  disposables.push(chev);
  const kickTop = new GeoBuilder();
  const kickSide = new GeoBuilder();
  for (const j of track.jumps) {
    const kr: Row[] = [];
    const steps = Math.ceil(j.length);
    for (let i = 0; i <= steps; i++) {
      const s = j.s - j.length + (i / steps) * j.length - 0.02;
      kr.push({ s, f: sampleTrack(track, s, createSample()), open: false, solidNext: i < steps });
    }
    // Full-width kickers span the road; side kickers only their own strip against the wall.
    const mid = j.d0 === undefined ? 0 : (j.d0 + j.d1!) / 2;
    const h = (r: Row): number => surfaceHeight(track, r.s, mid) + 0.04;
    const lo = (r: Row): number => Math.max(-(r.f.width / 2 - 0.05), j.d0 ?? -Infinity);
    const hi = (r: Row): number => Math.min(r.f.width / 2 - 0.05, j.d1 ?? Infinity);
    stripOpen(kickTop, kr, (r) => [lo(r), h(r), hi(r), h(r)], j.length / 2);
    stripOpen(kickSide, kr, (r) => [lo(r), 0, lo(r), h(r)], 4);
    stripOpen(kickSide, kr, (r) => [hi(r), h(r), hi(r), 0], 4);
    const r = kr[kr.length - 1]!;
    const f = r.f;
    const a = lo(r);
    const b = hi(r);
    const hh = h(r);
    const P = (d: number, y: number): number => kickSide.vert(f.px + f.rx * d + f.ux * y, f.py + f.ry * d + f.uy * y, f.pz + f.rz * d + f.uz * y, 0, 0);
    kickSide.quad(P(a, hh), P(b, hh), P(b, 0), P(a, 0));
  }
  if (track.jumps.length) {
    const glow = new THREE.Color(theme.led).multiplyScalar(0.6 + ledOn * 0.8);
    // Dark, matte painted steel: shiny steel mirrored the bright sky and the headlights into a white slab.
    const topMat = new THREE.MeshStandardMaterial({ color: 0x34383e, metalness: 0.3, roughness: 0.62, envMapIntensity: 0.45, emissive: glow, emissiveMap: chev, emissiveIntensity: 1 });
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x3c3f44, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide });
    // The ramp tilts up into the headlight beams a few metres ahead: take only part of them (spot lights = headlights).
    addSpotLine(topMat, 'headlights', 'directLight.color *= 0.3;');
    disposables.push(topMat, sideMat);
    const g1 = kickTop.build();
    const g2 = kickSide.build();
    disposables.push(g1, g2);
    const m1 = new THREE.Mesh(g1, topMat);
    m1.receiveShadow = true;
    group.add(m1, new THREE.Mesh(g2, sideMat));
  }

  // Boost strips.
  const boostTex = chevronTexture();
  boostTex.repeat.set(1, 2);
  disposables.push(boostTex);
  const boostMat = new THREE.MeshBasicMaterial({
    map: boostTex,
    color: new THREE.Color(theme.led).multiplyScalar(2.4),
    transparent: true,
    toneMapped: false,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  disposables.push(boostMat);
  const pads = new GeoBuilder();
  for (const p of track.boosts) {
    const pr: Row[] = [];
    for (let i = 0; i <= 6; i++) {
      const s = p.s + i;
      pr.push({ s, f: sampleTrack(track, s, createSample()), open: false, solidNext: i < 6 });
    }
    stripOpen(pads, pr, () => [p.d - p.w / 2, 0.04, p.d + p.w / 2, 0.04], 6, true);
  }
  if (track.boosts.length) {
    const g = pads.build();
    disposables.push(g);
    const m = new THREE.Mesh(g, boostMat);
    m.renderOrder = 2;
    group.add(m);
  }

  // Start / finish line.
  const checker = checkerTexture();
  disposables.push(checker);
  const line = new GeoBuilder();
  const lr: Row[] = [0, 2.5].map((s, i) => ({ s, f: sampleTrack(track, s, createSample()), open: false, solidNext: i === 0 }));
  stripOpen(line, lr, (r) => [-hw(r) + edge, 0.012, hw(r) - edge, 0.012], 2.5, true);
  const lineMat = new THREE.MeshStandardMaterial({ map: checker, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 });
  disposables.push(lineMat);
  const lineGeo = line.build();
  disposables.push(lineGeo);
  const lineMesh = new THREE.Mesh(lineGeo, lineMat);
  lineMesh.receiveShadow = true;
  group.add(lineMesh);

  return {
    group,
    boostMaterial: boostMat,
    update(time: number) {
      boostTex.offset.y = -time * 2.2;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}

/** Like strip() but for an open run of rows (no wrap), with optional uv along the run 0..1. */
function stripOpen(gb: GeoBuilder, rows: Row[], section: (r: Row) => Sec, vScale: number, normalizedV = false): void {
  let prev: [number, number] | null = null;
  const s0 = rows[0]!.s;
  const s1 = rows[rows.length - 1]!.s;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]!;
    const [d0, y0, d1, y1] = section(r);
    const f = r.f;
    const v = normalizedV ? (r.s - s0) / Math.max(1e-6, s1 - s0) : (r.s - s0) / vScale;
    const a = gb.vert(f.px + f.rx * d0 + f.ux * y0, f.py + f.ry * d0 + f.uy * y0, f.pz + f.rz * d0 + f.uz * y0, 0, v);
    const b = gb.vert(f.px + f.rx * d1 + f.ux * y1, f.py + f.ry * d1 + f.uy * y1, f.pz + f.rz * d1 + f.uz * y1, 1, v);
    if (prev) gb.quad(prev[0], prev[1], b, a);
    prev = [a, b];
  }
}
