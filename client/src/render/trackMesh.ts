import * as THREE from 'three';
import { createSample, hasSurface, sampleTrack, surfaceHeight, TrackFlag, type Track, type TrackSample } from '@apex/shared';
import type { SkyStyle, ThemeStyle } from './themes';
import { checkerTexture, chevronTexture, curbTexture, roadTexture, wallTexture } from './textures';

const CURB_W = 1.4;
const WALL_H = 0.9;
const WALL_T = 0.7;
const DECK = 1.6;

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

/** Cross-section strip from (d0,y0) to (d1,y1) per row, joined along the track. */
function strip(
  gb: GeoBuilder,
  rows: Row[],
  section: (r: Row) => [number, number, number, number] | null,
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

export interface TrackVisual {
  group: THREE.Group;
  boostMaterial: THREE.MeshBasicMaterial;
  neonMaterials: THREE.MeshBasicMaterial[];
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
  const curb = new GeoBuilder();
  const wall = new GeoBuilder();
  const neon = new GeoBuilder();
  const deck = new GeoBuilder();

  const hw = (r: Row): number => r.f.width / 2;
  strip(road, rows, (r) => [-hw(r) + CURB_W, 0, hw(r) - CURB_W, 0], 24);
  strip(curb, rows, (r) => [-hw(r), 0.03, -hw(r) + CURB_W, 0.03], 8);
  strip(curb, rows, (r) => [hw(r) - CURB_W, 0.03, hw(r), 0.03], 8);

  const walled = (a: Row, b: Row): boolean => a.solidNext && !a.open && !b.open;
  for (const side of [-1, 1]) {
    // Inner face, top, outer face.
    strip(wall, rows, (r) => (side < 0 ? [-hw(r), WALL_H, -hw(r), 0] : [hw(r), 0, hw(r), WALL_H]), 6, [0, 1], walled);
    strip(neon, rows, (r) => (side < 0 ? [-hw(r) - WALL_T, WALL_H, -hw(r), WALL_H] : [hw(r), WALL_H, hw(r) + WALL_T, WALL_H]), 6, [0, 1], walled);
    strip(wall, rows, (r) => (side < 0 ? [-hw(r) - WALL_T, -DECK, -hw(r) - WALL_T, WALL_H] : [hw(r) + WALL_T, WALL_H, hw(r) + WALL_T, -DECK]), 6, [0, 1], walled);
    // Open edges: a low lip and a plain side face instead of the wall.
    const openOnly = (a: Row, b: Row): boolean => a.solidNext && (a.open || b.open);
    strip(curb, rows, (r) => (side < 0 ? [-hw(r) - 0.2, 0.03, -hw(r), 0.03] : [hw(r), 0.03, hw(r) + 0.2, 0.03]), 8, [0, 1], openOnly);
    strip(deck, rows, (r) => (side < 0 ? [-hw(r) - 0.2, -DECK, -hw(r) - 0.2, 0.03] : [hw(r) + 0.2, 0.03, hw(r) + 0.2, -DECK]), 6, [0, 1], openOnly);
  }
  strip(deck, rows, (r) => [hw(r) + WALL_T, -DECK, -hw(r) - WALL_T, -DECK], 6);
  // Front and back caps at gaps.
  for (let i = 0; i < rows.length; i++) {
    const a = rows[i]!;
    const prev = rows[(i - 1 + rows.length) % rows.length]!;
    if (a.solidNext !== prev.solidNext) {
      const r = a;
      const f = r.f;
      const w = hw(r) + WALL_T;
      const P = (d: number, y: number): number => deck.vert(f.px + f.rx * d + f.ux * y, f.py + f.ry * d + f.uy * y, f.pz + f.rz * d + f.uz * y, 0, 0);
      const q = [P(-w, 0), P(w, 0), P(w, -DECK), P(-w, -DECK)] as const;
      if (a.solidNext) deck.quad(q[3], q[2], q[1], q[0]);
      else deck.quad(q[0], q[1], q[2], q[3]);
    }
  }

  const roadTex = roadTexture(theme.road, theme.roadLine);
  const curbTex = curbTexture(theme.curbA, theme.curbB);
  const wallTex = wallTexture(theme.wall, theme.curbB);
  disposables.push(roadTex, curbTex, wallTex);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.75, metalness: 0.05 });
  const curbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.6 });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide });
  const neonCol = new THREE.Color(theme.neon).multiplyScalar(1.6 * sky.neonBoost);
  const neonMat = new THREE.MeshBasicMaterial({ color: neonCol, toneMapped: false });
  const deckMat = new THREE.MeshStandardMaterial({ color: theme.deck, roughness: 0.8, side: THREE.DoubleSide });
  disposables.push(roadMat, curbMat, wallMat, neonMat, deckMat);

  const meshes: [GeoBuilder, THREE.Material, boolean][] = [
    [road, roadMat, true],
    [curb, curbMat, true],
    [wall, wallMat, false],
    [neon, neonMat, false],
    [deck, deckMat, false],
  ];
  for (const [gb, mat, receive] of meshes) {
    const geo = gb.build();
    disposables.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.receiveShadow = receive;
    m.castShadow = false;
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    group.add(m);
  }

  // Kickers.
  const chev = chevronTexture();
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
    const h = (r: Row): number => surfaceHeight(track, r.s) + 0.04;
    const inner = (r: Row): number => r.f.width / 2 - 0.05;
    const top = (r: Row): [number, number, number, number] => [-inner(r), h(r), inner(r), h(r)];
    stripOpen(kickTop, kr, top, j.length / 2);
    stripOpen(kickSide, kr, (r) => [-inner(r), 0, -inner(r), h(r)], 4);
    stripOpen(kickSide, kr, (r) => [inner(r), h(r), inner(r), 0], 4);
    // Lip face.
    const r = kr[kr.length - 1]!;
    const f = r.f;
    const w = inner(r);
    const hh = h(r);
    const P = (d: number, y: number): number => kickSide.vert(f.px + f.rx * d + f.ux * y, f.py + f.ry * d + f.uy * y, f.pz + f.rz * d + f.uz * y, 0, 0);
    kickSide.quad(P(-w, hh), P(w, hh), P(w, 0), P(-w, 0));
  }
  if (track.jumps.length) {
    const neonAlt = new THREE.Color(theme.neonAlt).multiplyScalar(1.3 * sky.neonBoost);
    const topMat = new THREE.MeshStandardMaterial({ color: theme.curbA, emissive: neonAlt, emissiveMap: chev, emissiveIntensity: 0.9, roughness: 0.5 });
    const sideMat = new THREE.MeshStandardMaterial({ color: theme.deck, roughness: 0.7, side: THREE.DoubleSide });
    disposables.push(topMat, sideMat);
    const g1 = kickTop.build();
    const g2 = kickSide.build();
    disposables.push(g1, g2);
    const m1 = new THREE.Mesh(g1, topMat);
    m1.receiveShadow = true;
    group.add(m1, new THREE.Mesh(g2, sideMat));
  }

  // Boost pads.
  const boostTex = chevronTexture();
  boostTex.repeat.set(1, 2);
  disposables.push(boostTex);
  const boostMat = new THREE.MeshBasicMaterial({
    map: boostTex,
    color: new THREE.Color(theme.neonAlt === 0xffffff ? 0x52f2ff : theme.neonAlt).multiplyScalar(2.2),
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
    stripOpen(pads, pr, (_r) => [p.d - p.w / 2, 0.05, p.d + p.w / 2, 0.05], 6, true);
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
  stripOpen(line, lr, (r) => [-hw(r), 0.04, hw(r), 0.04], 2.5, true);
  const lineMat = new THREE.MeshStandardMaterial({ map: checker, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  disposables.push(lineMat);
  const lineGeo = line.build();
  disposables.push(lineGeo);
  group.add(new THREE.Mesh(lineGeo, lineMat));

  return {
    group,
    boostMaterial: boostMat,
    neonMaterials: [neonMat],
    update(time: number) {
      boostTex.offset.y = -time * 2.2;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}

/** Like strip() but for an open run of rows (no wrap), with optional uv along the run 0..1. */
function stripOpen(gb: GeoBuilder, rows: Row[], section: (r: Row) => [number, number, number, number], vScale: number, normalizedV = false): void {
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
