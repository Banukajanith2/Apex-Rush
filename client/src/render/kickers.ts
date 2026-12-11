import * as THREE from 'three';
import {
  CarEvent, SIM_DT, carStats, createCarState, createInput, createSample, placeCar, sampleTrack, stepCar, surfaceHeight,
  type Jump, type Track, type TrackSample,
} from '@apex/shared';
import { padColor, XMAS_CHEVRONS, XMAS_EDGE, type SkyStyle, type ThemeStyle } from './themes';
import { envTexture } from './envPack';
import { addSpotLine, HEADLIGHT_ONLY } from './spotPatch';
import { canvas, chevronTexture, finish } from './textures';
import { decalTextures } from './roadDetail';

/**
 * Stunt kickers, built like real event ramps: a diamond-plate steel deck (ambientCG DiamondPlate008C, CC0) on a red
 * painted steel truss (ambientCG PaintedMetal004, CC0) with side rails, LED edge strips, chevron lights running up to
 * the lip, warning boards before each ramp and tyre-scuffed landing zones. The physics shape is unchanged
 * (`surfaceHeight`); this only dresses it.
 */
export const KICKER_TEXTURES = ['kicker/deck-c.jpg', 'kicker/deck-n.jpg', 'kicker/deck-r.jpg', 'kicker/frame-c.jpg', 'kicker/frame-n.jpg', 'kicker/frame-r.jpg'];

/** Deck plate tile (m). */
const DECK_TILE = 1.4;
/** Deck plate thickness shown at the edges (m). */
const DECK_T = 0.14;
const BAR = 0.11;
const RAIL_H = 0.55;

class Geo {
  pos: number[] = [];
  uv: number[] = [];
  idx: number[] = [];
  v(p: THREE.Vector3, u: number, v: number): number {
    this.pos.push(p.x, p.y, p.z);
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

const at = (f: TrackSample, d: number, y: number, out = new THREE.Vector3()): THREE.Vector3 =>
  out.set(f.px + f.rx * d + f.ux * y, f.py + f.ry * d + f.uy * y, f.pz + f.rz * d + f.uz * y);

function linearTex(file: string): THREE.Texture {
  const t = envTexture(file);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** Yellow-and-black warning board: a ramp-and-car pictogram over "JUMP" (or "SIDE JUMP" with an arrow). */
function boardTexture(side: number): THREE.CanvasTexture {
  const [c, g] = canvas(256, 160);
  g.fillStyle = '#f2b705';
  g.fillRect(0, 0, 256, 160);
  // Hazard border.
  g.save();
  g.beginPath();
  g.rect(0, 0, 256, 160);
  g.rect(12, 12, 232, 136);
  g.clip('evenodd');
  g.fillStyle = '#111';
  for (let x = -160; x < 256; x += 28) {
    g.beginPath();
    g.moveTo(x, 160);
    g.lineTo(x + 14, 160);
    g.lineTo(x + 174, 0);
    g.lineTo(x + 160, 0);
    g.fill();
  }
  g.restore();
  g.fillStyle = '#111';
  // Ramp wedge and a car leaving it.
  g.beginPath();
  g.moveTo(40, 92);
  g.lineTo(118, 92);
  g.lineTo(118, 60);
  g.closePath();
  g.fill();
  g.save();
  g.translate(160, 50);
  g.rotate(-0.35);
  g.fillRect(-24, -8, 48, 13);
  g.fillRect(-12, -17, 24, 10);
  g.beginPath();
  g.arc(-13, 6, 6, 0, Math.PI * 2);
  g.arc(13, 6, 6, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.font = 'bold 40px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  if (side === 0) g.fillText('JUMP', 128, 136);
  else {
    // The text leaves room for an arrow towards the side the ramp is on.
    g.font = 'bold 34px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
    g.fillText('SIDE JUMP', side > 0 ? 112 : 144, 134);
    g.save();
    g.translate(side > 0 ? 218 : 38, 122);
    g.scale(side, 1);
    g.beginPath();
    g.moveTo(-10, -10);
    g.lineTo(6, 0);
    g.lineTo(-10, 10);
    g.fill();
    g.restore();
  }
  return finish(c, true, false);
}

/** Where a car launched off this kicker at racing speed comes down (s, d), from the real car physics. */
function landingSpot(track: Track, j: Jump, d: number): number | null {
  const c = createCarState();
  placeCar(c, (j.s - j.length - 30 + track.length) % track.length, d, 40);
  const input = createInput();
  input.throttle = 1;
  const stats = carStats('phantom');
  let air = false;
  for (let i = 0; i < 60 * 8; i++) {
    stepCar(c, input, track, stats, SIM_DT);
    if (c.events & CarEvent.TAKEOFF) air = true;
    if (air && c.events & (CarEvent.LAND_GOOD | CarEvent.LAND_BAD)) return c.s;
    if (c.falling) return null;
  }
  return null;
}

export interface Kickers {
  update(time: number): void;
}

export function buildKickers(track: Track, theme: ThemeStyle, sky: SkyStyle, group: THREE.Group, disposables: { dispose(): void }[], festive = false): Kickers {
  const jumps = track.jumps;
  if (!jumps.length) return { update() {} };
  const night = sky.lampsOn;
  const L = track.length;
  const deck = new Geo();
  const frame = new Geo();
  const chev = new Geo();
  const edge = new Geo();
  const bars: THREE.Matrix4[] = [];
  const boards: { m: THREE.Matrix4; side: number }[] = [];
  const marks: { s: number; d: number; len: number; yaw: number; stain: boolean }[] = [];
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const C = new THREE.Vector3();
  const D = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);
  const q = new THREE.Quaternion();
  const bar = (p: THREE.Vector3, r: THREE.Vector3, t = BAR): void => {
    const dir = B.copy(r).sub(p);
    const len = dir.length();
    if (len < 0.05) return;
    q.setFromUnitVectors(Z, dir.normalize());
    bars.push(new THREE.Matrix4().compose(C.copy(p).add(r).multiplyScalar(0.5), q, new THREE.Vector3(t, t, len)));
  };

  for (const j of jumps) {
    const side = j.d0 === undefined ? 0 : Math.sign(j.d0 + j.d1!);
    const mid = j.d0 === undefined ? 0 : (j.d0 + j.d1!) / 2;
    const steps = Math.max(8, Math.ceil(j.length * 2));
    const rows: { s: number; f: TrackSample; h: number; lo: number; hi: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const s = j.s - j.length + (i / steps) * j.length - 0.02;
      const f = sampleTrack(track, s, createSample());
      rows.push({
        s,
        f,
        h: surfaceHeight(track, s, mid) + 0.04,
        lo: Math.max(-(f.width / 2 - 0.05), j.d0 ?? -Infinity),
        hi: Math.min(f.width / 2 - 0.05, j.d1 ?? Infinity),
      });
    }
    const s0 = rows[0]!.s;
    // Deck plate: tiled at the plate's real size, with its thickness showing along the edges.
    let prev: number[] | null = null;
    let prevE: number[] | null = null;
    let prevC: number[] | null = null;
    for (const r of rows) {
      const v = (r.s - s0) / DECK_TILE;
      const a = deck.v(at(r.f, r.lo, r.h, A), r.lo / DECK_TILE, v);
      const b = deck.v(at(r.f, r.hi, r.h, A), r.hi / DECK_TILE, v);
      if (prev) deck.quad(prev[0]!, prev[1]!, b, a);
      prev = [a, b];
      // Fascia on both edges (painted frame steel).
      const fe = [
        frame.v(at(r.f, r.lo, r.h, A), (r.s - s0) / 2, 0), frame.v(at(r.f, r.lo, r.h - DECK_T, A), (r.s - s0) / 2, 0.1),
        frame.v(at(r.f, r.hi, r.h - DECK_T, A), (r.s - s0) / 2, 0.1), frame.v(at(r.f, r.hi, r.h, A), (r.s - s0) / 2, 0),
      ];
      if (prevE) {
        frame.quad(prevE[0]!, fe[0]!, fe[1]!, prevE[1]!);
        frame.quad(prevE[3]!, prevE[2]!, fe[2]!, fe[3]!);
        // Underside, so the deck isn't see-through from below.
        frame.quad(prevE[1]!, fe[1]!, fe[2]!, prevE[2]!);
      }
      prevE = fe;
      // Chevron light band up the middle half of the deck.
      const w = (r.hi - r.lo) * 0.25;
      const cm = (r.hi + r.lo) / 2;
      const cv = (r.s - s0) / 2.6;
      const cc = [chev.v(at(r.f, cm - w, r.h + 0.012, A), 0, cv), chev.v(at(r.f, cm + w, r.h + 0.012, A), 1, cv)];
      if (prevC) chev.quad(prevC[0]!, prevC[1]!, cc[1]!, cc[0]!);
      prevC = cc;
    }
    // LED strips along both top edges and across the lip.
    for (const dSel of [(r: (typeof rows)[0]) => r.lo + 0.06, (r: (typeof rows)[0]) => r.hi - 0.06]) {
      let pe: number[] | null = null;
      for (const r of rows) {
        const d = dSel(r);
        const e = [edge.v(at(r.f, d - 0.05, r.h + 0.015, A), 0, 0), edge.v(at(r.f, d + 0.05, r.h + 0.015, A), 1, 0)];
        if (pe) edge.quad(pe[0]!, pe[1]!, e[1]!, e[0]!);
        pe = e;
      }
    }
    const lip = rows[rows.length - 1]!;
    const lipIn = rows[rows.length - 2]!;
    {
      const f = lip.f;
      const g = lipIn.f;
      edge.quad(
        edge.v(at(g, lipIn.lo, lipIn.h + 0.016, A), 0, 0), edge.v(at(g, lipIn.hi, lipIn.h + 0.016, A), 1, 0),
        edge.v(at(f, lip.hi, lip.h + 0.016, A), 1, 0), edge.v(at(f, lip.lo, lip.h + 0.016, A), 0, 0),
      );
      // The lip's back plate (red steel), from the road to under the deck.
      const yb = lip.h - DECK_T;
      frame.quad(
        frame.v(at(f, lip.lo, yb, A), 0, 0), frame.v(at(f, lip.hi, yb, A), (lip.hi - lip.lo) / 2, 0),
        frame.v(at(f, lip.hi, 0, A), (lip.hi - lip.lo) / 2, yb / 2), frame.v(at(f, lip.lo, 0, A), 0, yb / 2),
      );
    }
    // Truss under both edges: posts every ~2 m, X braces between them, a foot rail, cross beams under the deck.
    const postEvery = Math.max(1, Math.round(2 / (j.length / steps)));
    for (const edgeD of [(r: (typeof rows)[0]) => r.lo + 0.08, (r: (typeof rows)[0]) => r.hi - 0.08]) {
      let last: (typeof rows)[0] | null = null;
      for (let i = 0; i < rows.length; i += postEvery) {
        const r = rows[Math.min(rows.length - 1, i)]!;
        if (r.h - DECK_T < 0.25) continue;
        const d = edgeD(r);
        bar(at(r.f, d, 0, A).clone(), at(r.f, d, r.h - DECK_T, D).clone());
        if (last) {
          const dl = edgeD(last);
          bar(at(last.f, dl, 0.12, A).clone(), at(r.f, d, r.h - DECK_T - 0.08, D).clone(), BAR * 0.75);
          bar(at(last.f, dl, last.h - DECK_T - 0.08, A).clone(), at(r.f, d, 0.12, D).clone(), BAR * 0.75);
          bar(at(last.f, dl, 0.06, A).clone(), at(r.f, d, 0.06, D).clone());
        }
        last = r;
      }
    }
    for (const r of [rows[Math.floor(rows.length * 0.6)]!, lip]) {
      if (r.h - DECK_T < 0.3) continue;
      bar(at(r.f, r.lo + 0.08, r.h - DECK_T - 0.05, A).clone(), at(r.f, r.hi - 0.08, r.h - DECK_T - 0.05, D).clone());
    }
    // Side rails on the outer edges (both on a full-width kicker; the wall side on a side kicker).
    const railEdges = side === 0 ? [-1, 1] : [side];
    for (const e of railEdges) {
      let lastTop: THREE.Vector3 | null = null;
      for (let i = Math.floor(rows.length * 0.25); i < rows.length; i += postEvery) {
        const r = rows[i]!;
        const d = e < 0 ? r.lo + 0.05 : r.hi - 0.05;
        const top = at(r.f, d, r.h + RAIL_H, A).clone();
        bar(at(r.f, d, r.h, D).clone(), top, BAR * 0.6);
        if (lastTop) bar(lastTop, top, BAR * 0.7);
        lastTop = top;
      }
      const d = e < 0 ? lip.lo + 0.05 : lip.hi - 0.05;
      const top = at(lip.f, d, lip.h + RAIL_H, A).clone();
      bar(at(lip.f, d, lip.h, D).clone(), top, BAR * 0.6);
      if (lastTop) bar(lastTop, top, BAR * 0.7);
    }
    // Warning boards on the barrier crest, 35 m before the ramp, facing the cars.
    const bs = (j.s - j.length - 35 + L) % L;
    const bf = sampleTrack(track, bs, createSample());
    for (const e of side === 0 ? [-1, 1] : [side]) {
      const d = e * (bf.width / 2 + 0.25);
      const p = at(bf, d, 0.9, new THREE.Vector3());
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(bf.rx, bf.ry, bf.rz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-bf.tx, 0, -bf.tz).normalize());
      m.setPosition(p);
      boards.push({ m, side });
      // Two posts.
      for (const o of [-0.8, 0.8]) bar(at(bf, d + o, 0.9, A).clone(), at(bf, d + o, 2.1, D).clone(), 0.09);
    }
    // Landing zone: tyre scuffs and impact stains where cars come down.
    const land = landingSpot(track, j, mid);
    if (land !== null) {
      for (let k = 0; k < 5; k++) {
        marks.push({ s: land - 2 + k * 2.2 + Math.random() * 2, d: mid + (Math.random() - 0.5) * (side === 0 ? 7 : 2), len: 5 + Math.random() * 7, yaw: (Math.random() - 0.5) * 0.12, stain: false });
      }
      for (let k = 0; k < 3; k++) marks.push({ s: land - 1 + Math.random() * 6, d: mid + (Math.random() - 0.5) * (side === 0 ? 6 : 1.5), len: 3.5, yaw: 0, stain: true });
    }
  }

  // ---- Materials -----------------------------------------------------------------------------------------------
  const deckC = envTexture('kicker/deck-c.jpg');
  const deckN = linearTex('kicker/deck-n.jpg');
  const deckR = linearTex('kicker/deck-r.jpg');
  const frameC = envTexture('kicker/frame-c.jpg');
  const frameN = linearTex('kicker/frame-n.jpg');
  const frameR = linearTex('kicker/frame-r.jpg');
  // Worn tread plate: mostly metal, matte enough not to mirror the sky into a white slab.
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckC, normalMap: deckN, roughnessMap: deckR, metalness: 0.55, roughness: 1, envMapIntensity: 0.55,
    normalScale: new THREE.Vector2(1.2, 1.2),
  });
  // The ramp tilts up into the headlight beams a few metres ahead: take only part of them (spot lights = headlights).
  addSpotLine(deckMat, 'headlights', `${HEADLIGHT_ONLY} directLight.color *= 0.3;`);
  const frameMat = new THREE.MeshStandardMaterial({ map: frameC, normalMap: frameN, roughnessMap: frameR, metalness: 0.35, roughness: 1, envMapIntensity: 0.6, side: THREE.DoubleSide });
  // Same colour as the boost pads (user); Christmas: red and green chevrons, red edges.
  const led = new THREE.Color(festive ? XMAS_EDGE : padColor(sky));
  const chevTex = chevronTexture(false, festive ? XMAS_CHEVRONS : undefined);
  const chevMat = new THREE.MeshBasicMaterial({
    map: chevTex, color: (festive ? new THREE.Color(0xffffff) : led.clone()).multiplyScalar(night ? 2.6 : 1.4), transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
  });
  const edgeMat = new THREE.MeshBasicMaterial({ color: led.clone().multiplyScalar(night ? 3 : 1.6), toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 });
  disposables.push(deckMat, frameMat, chevTex, chevMat, edgeMat);

  for (const [geo, mat, shadow] of [[deck, deckMat, true], [frame, frameMat, true], [chev, chevMat, false], [edge, edgeMat, false]] as const) {
    const g = geo.build();
    disposables.push(g);
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = shadow;
    mesh.castShadow = shadow && mat === frameMat;
    if (!shadow) mesh.renderOrder = 2;
    group.add(mesh);
  }
  // Truss bars and posts: one instanced box. UVs scaled by the box so the paint doesn't stretch along long bars.
  if (bars.length) {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const inst = new THREE.InstancedMesh(box, frameMat, bars.length);
    bars.forEach((m, i) => inst.setMatrixAt(i, m));
    inst.castShadow = true;
    inst.receiveShadow = true;
    disposables.push(box);
    group.add(inst);
  }
  // Warning boards.
  for (const sd of [0, -1, 1]) {
    const list = boards.filter((b) => b.side === sd);
    if (!list.length) continue;
    const tex = boardTexture(sd);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: night ? 0.35 : 0.04 });
    const geo = new THREE.BoxGeometry(2.2, 1.4, 0.06).translate(0, 1.85, 0);
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((b, i) => inst.setMatrixAt(i, b.m));
    inst.castShadow = true;
    disposables.push(tex, mat, geo);
    group.add(inst);
  }
  // Landing scuffs (decals just above the road).
  if (marks.length) {
    const { skidTex, stainTex } = decalTextures();
    const mk = (tex: THREE.Texture, opacity: number): THREE.MeshBasicMaterial =>
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: 0x8a8a8a });
    const skidMat = mk(skidTex, 0.9);
    const stainMat = mk(stainTex, 0.75);
    const plane = new THREE.PlaneGeometry(1.9, 1).rotateX(-Math.PI / 2);
    disposables.push(skidTex, stainTex, skidMat, stainMat, plane);
    for (const [mat, list] of [[skidMat, marks.filter((m) => !m.stain)], [stainMat, marks.filter((m) => m.stain)]] as const) {
      const inst = new THREE.InstancedMesh(plane, mat, list.length);
      list.forEach((m, i) => {
        const f = sampleTrack(track, (m.s + L) % L, createSample());
        const y = surfaceHeight(track, (m.s + L) % L, m.d) + 0.02;
        const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(f.rx, f.ry, f.rz), new THREE.Vector3(f.ux, f.uy, f.uz), new THREE.Vector3(-f.tx, -f.ty, -f.tz));
        basis.multiply(new THREE.Matrix4().makeRotationY(m.yaw)).multiply(new THREE.Matrix4().makeScale(m.stain ? 2 : 1, 1, m.len));
        basis.setPosition(at(f, m.d, y, A));
        inst.setMatrixAt(i, basis);
      });
      inst.renderOrder = 1;
      group.add(inst);
    }
  }

  return {
    update(time: number) {
      // Chevrons run up the ramp towards the lip.
      chevTex.offset.y = -time * 1.8;
    },
  };
}
