import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSample, Rng, sampleTrack, type Track } from '@apex/shared';
import type { SkyStyle } from './themes';
import { canvas, concreteTexture, finish } from './textures';
import { tightBends } from './tyreWalls';
import type { GroundProbe } from './terrain';

/**
 * Grandstands (valley tracks): a long covered stand by the start straight and a smaller one on the outside of the
 * tightest bend. Stepped concrete tiers on the ground behind the barrier, plastic seats in blocks of colour, a crowd
 * holding up swaying signs and waving flags here and there (the rest sit still), a cantilevered roof with a sponsor fascia, banners along the front wall and
 * lights under the roof after dusk. `planGrandstands` gets the bare ground from the terrain before it places trees: a
 * stand goes only on dry ground at road level with woods behind it (never on a lake or a bridge), and the terrain then
 * clears the woods and rocks under it.
 */
const S = createSample();
type Disp = { dispose(): void }[];

export interface StandPlan {
  /** Lap position of the stand's middle and its side of the road (+1 right). */
  s: number;
  side: number;
  len: number;
  rows: number;
  /** Front-bottom corner where the stand starts, at road height. */
  origin: THREE.Vector3;
  /** Unit vectors: along the stand (in the build direction), outward from the road. */
  along: THREE.Vector3;
  out: THREE.Vector3;
  /** Track range the stand faces (for the catch fence in front of it). */
  s0: number;
  s1: number;
  /** The terrain fills a level pad under it (the main stand: always at the start line, even over water). */
  pad?: boolean;
}

const ROW_D = 0.85;
const RISE = 0.45;
/** First tread above the road: over the barrier rail, so the front row sees the cars. */
const Y0 = 2.3;
/** Gap between the road edge and the front wall. */
const SETBACK = 6;
const depthOf = (rows: number): number => rows * ROW_D + 0.3;

function plan(track: Track, s: number, side: number, len: number, rows: number): StandPlan | null {
  const L = track.length;
  sampleTrack(track, ((s % L) + L) % L, S);
  const r = new THREE.Vector3(S.rx, 0, S.rz).normalize();
  const out = r.clone().multiplyScalar(side);
  // A proper rotation with columns (out, up, along): along = out x up.
  const along = new THREE.Vector3().crossVectors(out, new THREE.Vector3(0, 1, 0));
  const front = new THREE.Vector3(S.px, S.py, S.pz).addScaledVector(out, S.width / 2 + SETBACK);
  const origin = front.clone().addScaledVector(along, -len / 2);
  // Nothing else of the track may come near: every footprint point keeps 24 m from road parts more than 120 m away.
  const depth = depthOf(rows) + 4;
  const pts: THREE.Vector3[] = [];
  for (let a = 0; a <= len; a += len / 8) for (let b = 0; b <= depth; b += depth / 3) pts.push(origin.clone().addScaledVector(along, a).addScaledVector(out, b));
  for (let q = 0; q < L; q += 6) {
    const ds = Math.abs(q - s) % L;
    if (Math.min(ds, L - ds) < 120) continue;
    sampleTrack(track, q, S);
    for (const p of pts) if (Math.hypot(p.x - S.px, p.z - S.pz) < S.width / 2 + 24) return null;
  }
  return { s, side, len, rows, origin, along, out, s0: s - len / 2 - 6, s1: s + len / 2 + 6 };
}

/**
 * Whether the ground suits a stand: dry land at about road height under the whole footprint and the gap in front
 * (never over the lake, at most 12 m under the road, not buried in a cutting), and woods behind it.
 */
function siteOk(p: StandPlan, g: GroundProbe): boolean {
  const depth = depthOf(p.rows);
  const roadY = p.origin.y;
  for (let a = 0; a <= p.len; a += p.len / 10) {
    for (let b = -SETBACK + 2; b <= depth + 4; b += 2) {
      const x = p.origin.x + p.along.x * a + p.out.x * b;
      const z = p.origin.z + p.along.z * a + p.out.z * b;
      const h = g.heightAt(x, z);
      if (h < g.waterY + 3 || roadY - h > 12 || h - roadY > 2.5) return false;
    }
  }
  let woods = 0;
  let n = 0;
  for (let a = -10; a <= p.len + 10; a += p.len / 8) {
    for (let b = depth + 8; b <= depth + 48; b += 8) {
      woods += g.forestAt(p.origin.x + p.along.x * a + p.out.x * b, p.origin.z + p.along.z * a + p.out.z * b);
      n++;
    }
  }
  return woods / n >= 0.3;
}

/**
 * The main stand by the start line and one on the outside of a tight bend (the tightest that has a good site). With
 * the ground given, each goes only where `siteOk` allows; with no good site that stand is left out.
 */
export function planGrandstands(track: Track, ground?: GroundProbe): StandPlan[] {
  const L = track.length;
  const ok = (p: StandPlan | null): p is StandPlan => !!p && (!ground || siteOk(p, ground));
  const plans: StandPlan[] = [];
  // The main stand is always at the start line (user). The terrain fills a pad under it, so it never stands in water;
  // the side that needs the least fill (more land there already) wins.
  const fill = (p: StandPlan): number => {
    if (!ground) return 0;
    let f = 0;
    for (let a = 0; a <= p.len; a += p.len / 8) {
      for (let b = 0; b <= depthOf(p.rows) + 40; b += 8) {
        f += Math.max(0, p.origin.y - 1 - ground.heightAt(p.origin.x + p.along.x * a + p.out.x * b, p.origin.z + p.along.z * a + p.out.z * b));
      }
    }
    return f;
  };
  const sides = [plan(track, 14, -1, 72, 11), plan(track, 14, 1, 72, 11)].filter((p): p is StandPlan => !!p);
  sides.sort((a, b) => fill(a) - fill(b));
  if (sides[0]) plans.push({ ...sides[0], pad: true });
  const bends = tightBends(track)
    .map((b) => {
      let k = 0;
      for (let s = b.s0; s <= b.s1; s += 4) k = Math.max(k, Math.abs(sampleTrack(track, s, S).curvR));
      return { ...b, k };
    })
    .sort((a, b) => b.k - a.k);
  const farFromMain = (s: number): boolean => plans.every((m) => Math.min(Math.abs(m.s - s) % L, L - (Math.abs(m.s - s) % L)) > 150);
  bendLoop: for (const b of bends) {
    const mid = (b.s0 + b.s1) / 2;
    const q = (b.s1 - b.s0) / 4;
    // The stand faces the middle of the bend, or a quarter either side of it.
    for (const s of [mid, mid - q, mid + q]) {
      const ss = (s + L) % L;
      if (!farFromMain(ss)) continue;
      const p = plan(track, ss, -b.dir, 44, 8);
      if (ok(p)) {
        plans.push(p);
        break bendLoop;
      }
    }
  }
  return plans;
}

/**
 * Pad weight under the padded stands: 1 under the stand, the gap to the road and 40 m of ground behind it (room for
 * trees), easing out over 50 m so the fill slopes down to the water or the land around it.
 */
export function standPad(plans: StandPlan[]): (x: number, z: number) => number {
  const pads = plans.filter((p) => p.pad);
  return (x, z) => {
    let w = 0;
    for (const p of pads) {
      const dx = x - p.origin.x;
      const dz = z - p.origin.z;
      const a = dx * p.along.x + dz * p.along.z;
      const b = dx * p.out.x + dz * p.out.z;
      const da = Math.max(-30 - a, a - (p.len + 30), 0);
      const db = Math.max(-SETBACK - 14 - b, b - (depthOf(p.rows) + 45), 0);
      const d = Math.hypot(da, db);
      const t = Math.max(0, 1 - d / 50);
      w = Math.max(w, t * t * (3 - 2 * t));
    }
    return w;
  };
}

/** Whether a ground point lies under a stand (with a margin): no trees, rocks or grass there. */
export function standKeepOut(plans: StandPlan[]): (x: number, z: number) => boolean {
  return (x, z) => {
    for (const p of plans) {
      const dx = x - p.origin.x;
      const dz = z - p.origin.z;
      const a = dx * p.along.x + dz * p.along.z;
      const b = dx * p.out.x + dz * p.out.z;
      if (a > -9 && a < p.len + 9 && b > -SETBACK + 1 && b < depthOf(p.rows) + 12) return true;
    }
    return false;
  };
}

// Mostly dark and neutral clothes with some team colours, as in a real crowd (bright rainbows looked like toys).
const SHIRTS = [0x1d1f24, 0x2a2d33, 0x3b3f46, 0x5a5e66, 0xbfbab0, 0xe6e2da, 0x23324f, 0x34465e, 0x4a3a2c, 0x6b2224, 0xa8231f, 0x2a5aa8, 0xd59a1a, 0x2f6b45, 0x1d1f24, 0x2a2d33];
// Frostpeak (step 9): puffer jackets and parkas in a cold palette; with the decorations, Christmas red, green and white.
const COATS = [0x1c2740, 0x2a2d33, 0x18191c, 0x9e1f22, 0x1f5f66, 0xb8861b, 0xd9dde2, 0x45502e, 0x5a1a26, 0x24489a, 0x5c6068, 0x1c2740, 0x18191c];
const XMAS_COATS = [0xb3161c, 0x8a1118, 0x1d6b37, 0x14472a, 0xe8e6e0, 0xb3161c, 0x1d6b37, 0x1d1f24, 0x2a2d33, 0x1c2740];
const KNITS = [0xb3161c, 0xe8e6e0, 0x1d6b37, 0x24489a, 0xd59a1a, 0x2a2d33, 0x6b2224, 0x1f5f66, 0x8a8f96];
/** Christmas signs and flags held up with the decorations, next to the racers' own. */
const XMAS_FANS: Fan[] = [
  { name: 'MERRY CHRISTMAS', number: '25', color: 0xb3161c },
  { name: 'HO HO HO', number: '25', color: 0x1d6b37 },
];
const SKIN = [0xf1c8a5, 0xd9a47c, 0xb57a52, 0x8a5636, 0x5e3a24, 0xe9b98f];

/** Sponsor panels for the front wall and the roof fascia: made-up names on alternating grounds. */
function bannerTexture(names: string[], grounds: string[], inks: string[]): THREE.CanvasTexture {
  const PW = 512;
  const H = 64;
  const [c, g] = canvas(PW * names.length, H);
  names.forEach((n, i) => {
    g.fillStyle = grounds[i % grounds.length]!;
    g.fillRect(i * PW, 0, PW, H);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(i * PW, 0, PW, 4);
    g.fillStyle = inks[i % inks.length]!;
    g.font = 'italic 900 40px "Barlow Condensed", "Arial Narrow", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(n, i * PW + PW / 2, H / 2 + 2);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(i * PW + PW - 3, 0, 3, H);
  });
  const t = finish(c, true, true);
  t.anisotropy = 8;
  return t;
}

/**
 * A car in this race the crowd supports (user: signs show the car's name in its paint, flags its door number in its
 * paint, so they change with every race, online too).
 */
export interface Fan {
  name: string;
  number: string;
  color: number;
}
const DEFAULT_FANS: Fan[] = [{ name: 'GO!', number: '1', color: 0xf0c419 }];
const css = (hex: number): string => '#' + hex.toString(16).padStart(6, '0');
/** Dark or light ink for text on a paint colour. */
const inkOn = (hex: number): string => {
  const c = new THREE.Color(hex);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.35 ? '#141518' : '#f4f4f2';
};
/** Where the hands hold the stick, above the seat (the sign sways about this point). */
const SIGN_PIVOT = 1.05;

/** A board on a stick held up over the head; the stick's uvs sit in the texture's dark bottom strip. */
function signGeometry(): THREE.BufferGeometry {
  const board = new THREE.PlaneGeometry(0.78, 0.48).translate(0, SIGN_PIVOT + 0.72, 0);
  const bu = board.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < bu.count; i++) bu.setY(i, 0.12 + bu.getY(i) * 0.88);
  const stick = new THREE.BoxGeometry(0.035, 0.62, 0.035).translate(0, SIGN_PIVOT + 0.2, -0.02);
  const su = stick.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < su.count; i++) su.setXY(i, 0.5, 0.04);
  // Facing the road: the people's local -z.
  const g = mergeGeometries([board, stick])!.rotateY(Math.PI);
  board.dispose();
  stick.dispose();
  return g;
}

/**
 * A pole held at the hands with a 0.95 x 0.62 m cloth at its top, flying to one side. `cloth` is 0 at the pole and 1
 * at the free end (the shader ripples by it); the pole's uvs sit in the texture's dark corner strip.
 */
function flagGeometry(): THREE.BufferGeometry {
  const W = 0.95;
  const cloth = new THREE.PlaneGeometry(W, 0.62, 12, 3).translate(W / 2, SIGN_PIVOT + 1.25, 0);
  const cu = cloth.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < cu.count; i++) cu.setY(i, 0.1 + cu.getY(i) * 0.9);
  const cp = cloth.getAttribute('position') as THREE.BufferAttribute;
  cloth.setAttribute('cloth', new THREE.Float32BufferAttribute(Array.from({ length: cp.count }, (_, i) => cp.getX(i) / W), 1));
  const pole = new THREE.CylinderGeometry(0.014, 0.018, 1.65, 5).translate(0, SIGN_PIVOT + 0.75, 0).toNonIndexed();
  const pu = pole.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < pu.count; i++) pu.setXY(i, 0.5, 0.04);
  pole.setAttribute('cloth', new THREE.Float32BufferAttribute(new Array(pu.count).fill(0), 1));
  // Facing the road (the people's local -z), like the signs.
  const g = mergeGeometries([cloth.toNonIndexed(), pole])!.rotateY(Math.PI);
  cloth.dispose();
  pole.dispose();
  return g;
}

/** Chequered (no fan) or a fan's flag: its paint with its door number in a roundel; dark strip at the bottom. */
function flagTexture(fan: Fan | null): THREE.CanvasTexture {
  const W = 192;
  const H = 140;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#202020';
  g.fillRect(0, 0, W, H);
  const fh = H * 0.9;
  g.fillStyle = fan ? css(fan.color) : '#ffffff';
  g.fillRect(0, 0, W, fh);
  if (!fan) {
    g.fillStyle = '#111111';
    const n = 6;
    const q = W / n;
    for (let y = 0; y * q < fh; y++) for (let x = 0; x < n; x++) if ((x + y) % 2) g.fillRect(x * q, y * q, q, Math.min(q, fh - y * q));
  } else {
    // The number in a roundel like the one on the car's doors, and a soft fold shade by the pole.
    const ink = inkOn(fan.color);
    g.fillStyle = ink;
    g.beginPath();
    g.arc(W / 2, fh / 2, fh * 0.38, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = css(fan.color);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `italic 900 ${Math.round(fh * 0.44)}px "Exo 2", Arial, sans-serif`;
    g.fillText(fan.number, W / 2, fh / 2 + fh * 0.03);
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0.15)');
    gr.addColorStop(0.15, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, fh);
  }
  return finish(c, true, false);
}

/** A board in the fan car's paint with its name in big letters and a dark border; dark strip at the bottom. */
function signTexture(fan: Fan): THREE.CanvasTexture {
  const text = fan.name.toUpperCase();
  const ink = inkOn(fan.color);
  const W = 256;
  const H = 180;
  const [c, g] = canvas(W, H);
  g.fillStyle = '#3a2a1c';
  g.fillRect(0, 0, W, H);
  const top = 0;
  const bh = H * 0.88;
  g.fillStyle = css(fan.color);
  g.fillRect(0, top, W, bh);
  g.strokeStyle = ink;
  g.lineWidth = 8;
  g.strokeRect(6, top + 6, W - 12, bh - 12);
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 92;
  g.font = `italic 900 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  while (g.measureText(text).width > W - 40 && size > 30) {
    size -= 4;
    g.font = `italic 900 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  }
  if (size < 64 && text.includes(' ')) {
    // A long message on two lines (MERRY / CHRISTMAS).
    const [l1, ...rest] = text.split(' ');
    const l2 = rest.join(' ');
    size = 70;
    const fit = (): void => { g.font = `italic 900 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`; };
    fit();
    while (Math.max(g.measureText(l1!).width, g.measureText(l2).width) > W - 36 && size > 26) { size -= 4; fit(); }
    g.fillText(l1!, W / 2, top + bh / 2 - size * 0.48 + 4);
    g.fillText(l2, W / 2, top + bh / 2 + size * 0.5 + 4);
  } else g.fillText(text, W / 2, top + bh / 2 + 4);
  return finish(c, true, false);
}

/** Night glow from the roof lights: the emissive takes each instance's own colour, not white. */
function tintEmissive(sh: THREE.WebGLProgramParametersWithUniforms): void {
  sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;');
}

export interface Grandstands {
  update(time: number): void;
  dispose(): void;
}

export function addGrandstands(
  scene: THREE.Scene,
  plans: StandPlan[],
  groundAt: (x: number, z: number) => number,
  sky: SkyStyle,
  quality: number,
  seed: number,
  racers: Fan[] = [],
  /** Frostpeak's winter crowd (coats, hats, scarves) and, with the decorations, its Christmas look. */
  look: { winter: boolean; festive: boolean } = { winter: false, festive: false },
): Grandstands {
  const { winter, festive } = look;
  const own = racers.length ? racers : DEFAULT_FANS;
  // Signs and flags: the racers' first, then the Christmas ones (their indices follow).
  const fans = festive ? [...own, ...XMAS_FANS] : own;
  const pickFan = (): number => (festive && rng.chance(0.4) ? own.length + rng.int(XMAS_FANS.length) : rng.int(own.length));
  const disp: Disp = [];
  const rng = new Rng(seed);
  const timeU = { value: 0 };
  const night = sky.lampsOn;

  const concTex = concreteTexture(0x9a978f, 11);
  concTex.repeat.set(0.25, 0.25);
  const conc = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.92, envMapIntensity: 0.35 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x4a4f56, metalness: 0.7, roughness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xd9dcdf, metalness: 0.4, roughness: 0.55, side: THREE.DoubleSide });
  const seatMat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0 });
  seatMat.onBeforeCompile = tintEmissive;
  seatMat.customProgramCacheKey = () => 'tint-emissive';
  const front = bannerTexture(['APEX RUSH', 'VORTEX OIL', 'KESTREL TYRES', 'NOVA FUEL', 'APEX RUSH', 'HALCYON'], ['#14171c', '#c11b22', '#f0b51e', '#1d4fa8'], ['#ffb21a', '#ffffff', '#14171c', '#ffffff']);
  const fascia = bannerTexture(['APEX RUSH', winter ? 'FROSTPEAK PASS' : 'SKYLINE RUN', 'APEX RUSH', festive ? 'SEASON\'S GREETINGS' : 'TITAN BRAKES'], ['#101317'], ['#ffb21a', '#ffffff']);
  const frontMat = new THREE.MeshStandardMaterial({ map: front, roughness: 0.6, emissive: 0xffffff, emissiveMap: front, emissiveIntensity: night ? 0.35 : 0 });
  const fasciaMat = new THREE.MeshStandardMaterial({ map: fascia, roughness: 0.6, emissive: 0xffffff, emissiveMap: fascia, emissiveIntensity: night ? 0.5 : 0 });
  const stripMat = new THREE.MeshBasicMaterial({ color: night ? new THREE.Color(0xfff1d6).multiplyScalar(2.4) : new THREE.Color(0x8d9196), toneMapped: !night });
  disp.push(concTex, conc, steel, roofMat, seatMat, front, fascia, frontMat, fasciaMat, stripMat);

  // People: a torso and a head (two instanced meshes, so shirts and skin take their own colours). They sit still
  // (user); about one in ten holds up a sign that sways from side to side.
  const crowdMat = (): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0 });
    m.onBeforeCompile = tintEmissive;
    m.customProgramCacheKey = () => 'tint-emissive';
    return m;
  };
  const bodyMat = crowdMat();
  const headMat = crowdMat();
  if (night) {
    // Lit by the lights under the roof.
    for (const m of [bodyMat, headMat, seatMat]) m.emissiveIntensity = 0.16;
  }
  disp.push(bodyMat, headMat);
  const bodyGeo = mergeGeometries([
    new THREE.BoxGeometry(0.4, 0.5, 0.26).translate(0, 0.66, 0),
    new THREE.BoxGeometry(0.36, 0.16, 0.42).translate(0, 0.46, -0.1),
  ])!;
  const headGeo = new THREE.IcosahedronGeometry(0.11, 1).translate(0, 1.04, 0);
  // Winter: a bulkier puffer torso with a quilted band, a scarf, and a hat (beanie with a bobble, or a Santa hat).
  const coatGeo = mergeGeometries([
    new THREE.BoxGeometry(0.46, 0.52, 0.32).translate(0, 0.67, 0),
    new THREE.BoxGeometry(0.47, 0.05, 0.33).translate(0, 0.72, 0),
    new THREE.BoxGeometry(0.38, 0.17, 0.44).translate(0, 0.46, -0.1),
  ])!;
  const scarfGeo = new THREE.BoxGeometry(0.3, 0.08, 0.27).translate(0, 0.94, 0);
  const beanieGeo = mergeGeometries([
    new THREE.SphereGeometry(0.118, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1).translate(0, 1.05, 0),
    new THREE.CylinderGeometry(0.122, 0.122, 0.05, 10, 1, true).translate(0, 1.065, 0),
  ])!;
  const pomGeo = new THREE.IcosahedronGeometry(0.04, 0).translate(0, 1.2, 0);
  // Santa hat: a cone drooping to one side, a white fur brim and bobble (two meshes: red and white).
  const SANTA_TILT = -0.65;
  const santaGeo = new THREE.ConeGeometry(0.118, 0.32, 10, 1, true).translate(0, 0.16, 0).rotateZ(SANTA_TILT).translate(0, 1.09, 0);
  const tip = new THREE.Vector3(0, 0.32, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), SANTA_TILT);
  const furGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.128, 0.128, 0.06, 10).translate(0, 1.09, 0).toNonIndexed(),
    new THREE.IcosahedronGeometry(0.045, 0).translate(tip.x, 1.09 + tip.y, tip.z),
  ])!;
  disp.push(coatGeo, scarfGeo, beanieGeo, pomGeo, santaGeo, furGeo);
  const scarves: THREE.Color[] = [];
  const beanies: THREE.Matrix4[] = [];
  const beanieCols: THREE.Color[] = [];
  const poms: THREE.Color[] = [];
  const santas: THREE.Matrix4[] = [];
  const seatGeo = mergeGeometries([new THREE.BoxGeometry(0.44, 0.06, 0.38).translate(0, 0.4, 0), new THREE.BoxGeometry(0.44, 0.42, 0.05).translate(0, 0.6, 0.2)])!;
  disp.push(bodyGeo, headGeo, seatGeo);

  const garlands: { len: number; at: (a: number) => THREE.Vector3 }[] = [];
  const lips: { len: number; at: (a: number) => THREE.Vector3 }[] = [];
  const seats: THREE.Matrix4[] = [];
  const seatCols: THREE.Color[] = [];
  const bodies: THREE.Matrix4[] = [];
  const bodyCols: THREE.Color[] = [];
  const heads: THREE.Color[] = [];
  const signs: THREE.Matrix4[] = [];
  const signCols: THREE.Color[] = [];
  const signKind: number[] = [];
  const flags: THREE.Matrix4[] = [];
  const flagCols: THREE.Color[] = [];
  /** Index into fans; fans.length = a chequered flag. */
  const flagKind: number[] = [];
  const SEAT_A = new THREE.Color(0xa86a0e);
  const SEAT_B = new THREE.Color(0x2b3138);
  const fill = quality >= 1 ? 0.7 : quality >= 0.8 ? 0.55 : 0.35;
  const basis = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const at = (p: StandPlan, a: number, b: number, y: number): THREE.Vector3 => p.origin.clone().addScaledVector(p.along, a).addScaledVector(p.out, b).setY(p.origin.y + y);

  for (const p of plans) {
    const D = depthOf(p.rows);
    const top = Y0 + (p.rows - 1) * RISE;
    const wall = top + 1.15;
    // Lowest ground under the footprint: the structure goes down to it.
    let g = Infinity;
    for (let a = 0; a <= p.len; a += p.len / 10) for (let b = 0; b <= D; b += D / 3) g = Math.min(g, groundAt(at(p, a, b, 0).x, at(p, a, b, 0).z));
    const B = Math.min(-0.8, g - p.origin.y - 0.6);
    // Stepped tiers: one extruded profile (shape x = outward, y = up), extruded along the stand.
    const sh = new THREE.Shape();
    sh.moveTo(0, B);
    sh.lineTo(0, Y0);
    for (let i = 0; i < p.rows; i++) {
      const y = Y0 + i * RISE;
      sh.lineTo((i + 1) * ROW_D, y);
      if (i < p.rows - 1) sh.lineTo((i + 1) * ROW_D, y + RISE);
    }
    sh.lineTo(p.rows * ROW_D, wall);
    sh.lineTo(D, wall);
    sh.lineTo(D, B);
    sh.closePath();
    const tiers = new THREE.ExtrudeGeometry(sh, { depth: p.len, bevelEnabled: false });
    basis.makeBasis(p.out, up, p.along).setPosition(p.origin);
    tiers.applyMatrix4(basis);
    const tm = new THREE.Mesh(tiers, conc);
    tm.castShadow = tm.receiveShadow = true;
    scene.add(tm);
    disp.push(tiers);

    // Banner band on the front wall, just under the first row.
    const bh = 1.15;
    const banner = new THREE.PlaneGeometry(p.len, bh);
    const bu = banner.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < bu.count; i++) bu.setX(i, bu.getX(i) * (p.len / 32));
    // Plane faces +z; turn it to face the road (-out) and place it along the wall.
    banner.applyMatrix4(new THREE.Matrix4().makeBasis(p.along, up, p.out.clone().negate()));
    banner.translate(...at(p, p.len / 2, -0.02, Y0 - 0.25 - bh / 2).toArray());
    const bm = new THREE.Mesh(banner, frontMat);
    scene.add(bm);
    disp.push(banner);

    // Seats and people, with an aisle every 12 m.
    const n = Math.floor(p.len / 0.52);
    for (let i = 0; i < p.rows; i++) {
      for (let k = 0; k < n; k++) {
        const a = (k + 0.5) * (p.len / n);
        if (a % 12 < 1.2 || a < 0.6 || a > p.len - 0.6) continue;
        const section = Math.floor(a / 12);
        const pos = at(p, a, i * ROW_D + 0.42, Y0 + i * RISE);
        // Seats face the road (-out): local +z (the seat back) points outward.
        const m = new THREE.Matrix4().makeBasis(p.along.clone().negate(), up, p.out).setPosition(pos);
        seats.push(m);
        seatCols.push((section % 2 ? SEAT_B : SEAT_A).clone().multiplyScalar(rng.range(0.9, 1)));
        if (rng.next() < fill) {
          const bmx = m.clone().multiply(new THREE.Matrix4().makeRotationY(rng.range(-0.25, 0.25)));
          bodies.push(bmx);
          const held = rng.next();
          if (held >= 0.08 && held < 0.14) {
            // A flag: one of the racing cars' (number in its paint), now and then a chequered one.
            flags.push(bmx.clone().multiply(new THREE.Matrix4().makeRotationY(rng.range(-0.4, 0.4))));
            flagCols.push(new THREE.Color(1, 1, 1).multiplyScalar(rng.range(0.85, 1)));
            flagKind.push(rng.chance(festive ? 0.12 : 0.2) ? fans.length : pickFan());
          } else if (held < 0.08) {
            signs.push(bmx.clone().multiply(new THREE.Matrix4().makeRotationY(-rng.range(-0.25, 0.25))));
            signCols.push(new THREE.Color(1, 1, 1).multiplyScalar(rng.range(0.85, 1)));
            signKind.push(pickFan());
          }
          const pal = festive ? XMAS_COATS : winter ? COATS : SHIRTS;
          bodyCols.push(new THREE.Color(pal[rng.int(pal.length)]!).multiplyScalar(rng.range(0.6, 0.9)));
          heads.push(new THREE.Color(SKIN[rng.int(SKIN.length)]!).multiplyScalar(0.85));
          if (winter) {
            scarves.push(new THREE.Color(KNITS[rng.int(KNITS.length)]!).multiplyScalar(rng.range(0.65, 0.9)));
            const hat = rng.next();
            if (festive && hat < 0.4) santas.push(bmx);
            else if (hat < 0.85) {
              beanies.push(bmx);
              const k = new THREE.Color(KNITS[rng.int(KNITS.length)]!).multiplyScalar(rng.range(0.65, 0.9));
              beanieCols.push(k);
              poms.push(rng.chance(0.5) ? new THREE.Color(0xe8e6e0).multiplyScalar(0.85) : k.clone().multiplyScalar(1.1));
            }
          }
        }
      }
    }

    // Roof: columns along the back, a slab cantilevered over the rows (rising a little to the front), a fascia board
    // with sponsors, and a light strip under the front edge.
    const roofY = wall + 3.4;
    const over = D + 1.4;
    const roof = new THREE.BoxGeometry(p.len + 2, 0.22, over);
    const tilt = new THREE.Matrix4().makeRotationX(-0.05);
    roof.applyMatrix4(tilt);
    // Local +z points at the road, so the tilt above lifts the front edge.
    roof.applyMatrix4(new THREE.Matrix4().makeBasis(p.along, up, p.out.clone().negate()));
    roof.translate(...at(p, p.len / 2, D - over / 2 + 0.2, roofY).toArray());
    const rm = new THREE.Mesh(roof, roofMat);
    rm.castShadow = true;
    rm.receiveShadow = true;
    scene.add(rm);
    disp.push(roof);
    const fGeo = new THREE.PlaneGeometry(p.len + 2, 0.9);
    const fu = fGeo.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < fu.count; i++) fu.setX(i, fu.getX(i) * ((p.len + 2) / 24));
    fGeo.applyMatrix4(new THREE.Matrix4().makeBasis(p.along, up, p.out.clone().negate()));
    const frontEdge = D - over + 0.2;
    // The tilted slab's front edge sits a little higher than its middle.
    fGeo.translate(...at(p, p.len / 2, frontEdge - 0.13, roofY + (over / 2) * 0.05 - 0.25).toArray());
    scene.add(new THREE.Mesh(fGeo, fasciaMat));
    disp.push(fGeo);
    {
      // The garland's line: just in front of the fascia board, along its lower edge.
      const gy = roofY + (over / 2) * 0.05 - 0.25 - 0.45;
      const gb = frontEdge - 0.2;
      garlands.push({ len: p.len + 1.6, at: (a: number) => at(p, a - 0.8, gb, gy) });
      // The roof lip above the fascia: a second, straight string of warm lights runs along it.
      const ly = roofY + (over / 2) * 0.05 - 0.25 + 0.5;
      lips.push({ len: p.len + 1.6, at: (a: number) => at(p, a - 0.8, frontEdge - 0.16, ly) });
    }
    const strip = new THREE.BoxGeometry(p.len - 1, 0.06, 0.25);
    strip.applyMatrix4(new THREE.Matrix4().makeBasis(p.along, up, p.out.clone().negate()));
    strip.translate(...at(p, p.len / 2, frontEdge + 0.8, roofY + (over / 2 - 0.8) * 0.05 - 0.15).toArray());
    scene.add(new THREE.Mesh(strip, stripMat));
    disp.push(strip);
    const cols: THREE.BufferGeometry[] = [];
    const nCol = Math.max(2, Math.round(p.len / 9) + 1);
    for (let i = 0; i < nCol; i++) {
      const a = (i / (nCol - 1)) * p.len;
      const base = at(p, a, D + 0.25, B);
      const h = roofY - B;
      const c = new THREE.BoxGeometry(0.35, h, 0.35).translate(base.x, base.y + h / 2, base.z);
      cols.push(c);
      // A raking strut from the back of the roof down to the wall top.
      const s0 = at(p, a, D + 0.25, roofY - 0.1);
      const s1 = at(p, a, D * 0.35, roofY + (D * 0.65 * 0.05) - 0.1);
      const len = s0.distanceTo(s1);
      const strut = new THREE.BoxGeometry(0.18, 0.3, len);
      strut.applyMatrix4(new THREE.Matrix4().lookAt(s0, s1, up));
      strut.translate((s0.x + s1.x) / 2, (s0.y + s1.y) / 2, (s0.z + s1.z) / 2);
      cols.push(strut);
    }
    const cg = mergeGeometries(cols)!;
    cols.forEach((c) => c.dispose());
    const cm = new THREE.Mesh(cg, steel);
    cm.castShadow = true;
    scene.add(cm);
    disp.push(cg);
  }

  const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, ms: THREE.Matrix4[], cs: THREE.Color[], shadow: boolean): void => {
    if (!ms.length) return;
    const im = new THREE.InstancedMesh(geo, mat, ms.length);
    ms.forEach((m, i) => {
      im.setMatrixAt(i, m);
      im.setColorAt(i, cs[i]!);
    });
    im.castShadow = shadow;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    scene.add(im);
  };
  inst(seatGeo, seatMat, seats, seatCols, false);
  inst(winter ? coatGeo : bodyGeo, bodyMat, bodies, bodyCols, quality >= 1);
  inst(headGeo, headMat, bodies, heads, false);
  if (winter) {
    inst(scarfGeo, bodyMat, bodies, scarves, false);
    inst(beanieGeo, bodyMat, beanies, beanieCols, false);
    inst(pomGeo, bodyMat, beanies, poms, false);
    inst(santaGeo, bodyMat, santas, santas.map(() => new THREE.Color(0xb3161c).multiplyScalar(0.8)), false);
    inst(furGeo, bodyMat, santas, santas.map(() => new THREE.Color(0xeeeeea).multiplyScalar(0.85)), false);
  }
  // Christmas garland along each roof fascia's lower edge (with the decorations): sagging green swags with baubles.
  if (festive) {
    const swags: THREE.BufferGeometry[] = [];
    const balls: THREE.Matrix4[] = [];
    const ballCols: THREE.Color[] = [];
    const BAUBLES = [0xc0141c, 0xd8a420, 0xc9ccd2, 0x1d6b37, 0xc0141c, 0xd8a420];
    for (const g of garlands) {
      const span = 4;
      const n = Math.max(1, Math.round(g.len / span));
      for (let i = 0; i < n; i++) {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 8; k++) {
          const t = k / 8;
          const a = (i + t) * (g.len / n);
          pts.push(g.at(a).setY(g.at(a).y - 0.32 * Math.sin(Math.PI * t)));
        }
        swags.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.07, 5, false));
        // Baubles hang at the swag's low point and where swags meet.
        for (const [t, drop] of [[0.5, 0.36], [0, 0.12]] as const) {
          const a = (i + t) * (g.len / n);
          const p = g.at(a).setY(g.at(a).y - drop - 0.08);
          balls.push(new THREE.Matrix4().compose(p, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1).multiplyScalar(t ? 1 : 1.3)));
          ballCols.push(new THREE.Color(BAUBLES[rng.int(BAUBLES.length)]!));
        }
      }
    }
    if (swags.length) {
      const geo = mergeGeometries(swags)!;
      swags.forEach((q) => q.dispose());
      const mat = new THREE.MeshStandardMaterial({ color: 0x1f4a2a, roughness: 0.95 });
      if (night) { mat.emissive.set(0x1f4a2a); mat.emissiveIntensity = 0.5; }
      scene.add(new THREE.Mesh(geo, mat));
      const ballGeo = new THREE.SphereGeometry(0.075, 10, 7);
      const ballMat = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.6, emissive: 0xffffff, emissiveIntensity: night ? 0.25 : 0 });
      ballMat.onBeforeCompile = tintEmissive;
      ballMat.customProgramCacheKey = () => 'tint-emissive';
      disp.push(geo, mat, ballGeo, ballMat);
      inst(ballGeo, ballMat, balls, ballCols, false);
    }

    // Warm fairy lights: wound round every garland swag and strung along the roof lip above the fascia. Dim by day,
    // softer at dusk, full at night; each bulb twinkles slowly on its own beat.
    const fairy: THREE.Matrix4[] = [];
    const one = new THREE.Quaternion();
    const unit = new THREE.Vector3(1, 1, 1);
    for (const g of garlands) {
      const n = Math.max(1, Math.round(g.len / 4));
      const per = Math.round(g.len / n / 0.3);
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < per; k++) {
          const t = k / per;
          const a = (i + t) * (g.len / n);
          const ang = k * 2.3;
          const pt = g.at(a);
          pt.y += -0.32 * Math.sin(Math.PI * t) + Math.sin(ang) * 0.085;
          // Round the tube: the sideways part goes towards / away from the road (any horizontal normal reads the same).
          const side = g.at(Math.min(g.len, a + 0.1)).sub(g.at(Math.max(0, a - 0.1))).normalize();
          pt.addScaledVector(new THREE.Vector3(-side.z, 0, side.x), Math.cos(ang) * 0.085);
          fairy.push(new THREE.Matrix4().compose(pt, one, unit));
        }
      }
    }
    for (const g of lips) {
      const n = Math.max(1, Math.round(g.len / 1.8));
      const per = 5;
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < per; k++) {
          const t = (k + 0.5) / per;
          const pt = g.at((i + t) * (g.len / n));
          pt.y -= 0.07 * Math.sin(Math.PI * t);
          fairy.push(new THREE.Matrix4().compose(pt, one, unit));
        }
      }
    }
    if (fairy.length) {
      const lit = night ? (sky.sky ? 2.2 : 3.4) : 0.25;
      const fGeo = new THREE.SphereGeometry(0.05, 6, 4);
      const fMat = new THREE.MeshStandardMaterial({ color: 0xfff1cf, roughness: 0.4, emissive: 0xffc977, emissiveIntensity: lit });
      fMat.onBeforeCompile = (sh) => {
        sh.uniforms['wTime'] = timeU;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float wTime;\nvarying float vTw;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vec3 wO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float wPh = fract(sin(dot(wO.xz + wO.y, vec2(12.9898, 78.233))) * 43758.5453);
            vTw = 0.45 + 0.55 * smoothstep(-0.6, 0.6, sin(wTime * (0.9 + 0.8 * wPh) + wPh * 6.2832));`,
          );
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vTw;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vTw;');
      };
      fMat.customProgramCacheKey = () => 'stand-fairy';
      disp.push(fGeo, fMat);
      const im = new THREE.InstancedMesh(fGeo, fMat, fairy.length);
      fairy.forEach((m, i) => im.setMatrixAt(i, m));
      im.computeBoundingSphere();
      im.name = 'stand-fairy';
      scene.add(im);
    }
  }

  // Signs: one instanced mesh per racing car. Each sways about the hands (local origin of the sign) on its own beat.
  if (signs.length) {
    const geo = signGeometry();
    disp.push(geo);
    fans.forEach((fan, k) => {
      const ms = signs.filter((_, i) => signKind[i] === k);
      if (!ms.length) return;
      const cs = signCols.filter((_, i) => signKind[i] === k);
      const tex = signTexture(fan);
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: night ? 0.2 : 0 });
      mat.onBeforeCompile = (sh) => {
        tintEmissive(sh);
        sh.uniforms['sTime'] = timeU;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float sTime;').replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec3 sO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float sPh = fract(sin(dot(sO.xz, vec2(12.9898, 78.233))) * 43758.5453);
          float sA = 0.38 * sin(sTime * (2.6 + 1.8 * sPh) + sPh * 6.2832);
          vec3 sP = transformed - vec3(0.0, ${SIGN_PIVOT.toFixed(2)}, 0.0);
          transformed = vec3(cos(sA) * sP.x - sin(sA) * sP.y, sin(sA) * sP.x + cos(sA) * sP.y, sP.z) + vec3(0.0, ${SIGN_PIVOT.toFixed(2)} + 0.06 * sin(sTime * 5.0 + sPh * 9.0), 0.0);`,
        );
      };
      mat.customProgramCacheKey = () => 'crowd-sign';
      disp.push(tex, mat);
      inst(geo, mat, ms, cs, false);
    });
  }

  // Flags: the cloth ripples (a travelling wave that grows away from the pole) and the pole swings in slow arcs.
  if (flags.length) {
    const geo = flagGeometry();
    disp.push(geo);
    for (let k = 0; k <= fans.length; k++) {
      const ms = flags.filter((_, i) => flagKind[i] === k);
      if (!ms.length) continue;
      const cs = flagCols.filter((_, i) => flagKind[i] === k);
      const tex = flagTexture(k < fans.length ? fans[k]! : null);
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: night ? 0.2 : 0 });
      mat.onBeforeCompile = (sh) => {
        tintEmissive(sh);
        sh.uniforms['fTime'] = timeU;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float fTime;\nattribute float cloth;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vec3 fO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
            float fPh = fract(sin(dot(fO.xz, vec2(12.9898, 78.233))) * 43758.5453);
            float fT = fTime * (1.0 + 0.4 * fPh) + fPh * 20.0;
            // Cloth: a wave running out from the pole, bigger towards the free end, and a little droop.
            float fW = cloth * cloth;
            transformed.z += fW * 0.16 * sin(cloth * 7.0 - fT * 9.0) + cloth * 0.05 * sin(fT * 3.1);
            transformed.y += fW * (0.03 * sin(cloth * 5.0 - fT * 7.0) - 0.06);
            // Pole: waved in arcs about the hands.
            float fA = 0.55 * sin(fT * 2.2);
            vec3 fP = transformed - vec3(0.0, ${SIGN_PIVOT.toFixed(2)}, 0.0);
            transformed = vec3(cos(fA) * fP.x - sin(fA) * fP.y, sin(fA) * fP.x + cos(fA) * fP.y, fP.z) + vec3(0.0, ${SIGN_PIVOT.toFixed(2)}, 0.0);`,
          );
      };
      mat.customProgramCacheKey = () => 'crowd-flag';
      disp.push(tex, mat);
      inst(geo, mat, ms, cs, false);
    }
  }

  return {
    update(time) {
      timeU.value = time;
    },
    dispose() {
      for (const d of disp) d.dispose();
    },
  };
}
