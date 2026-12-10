import * as THREE from 'three';
import { createSample, inRange, sampleTrack, type Track } from '@apex/shared';
import { envPackIfReady, loadEnvPack, type EnvPack } from './envPack';
import type { SkyStyle } from './themes';
import type { FenceSpan } from './village';

/**
 * Frostpeak with the Christmas decorations (improvements.md step 10): strings of bulbs hung along the barrier's steel
 * rail, sagging from post to post, in red, green, gold, blue and warm white, with a slow chase; lit at dusk and night,
 * coloured glass by day. Wreaths (Jerovdl, CC-BY) hang on the rail now and then, on alternating sides. The bulb is
 * tronk's Christmas Lights bulb (CC-BY), both baked into the village pack. Drawn in chunks along the lap, near ones
 * only.
 */

/** Post spacing of the rail is ~4 m; the wire hangs from just under the rail top and sags between posts. */
const WIRE_D = 0.27;
const WIRE_TOP = 1.33;
const SAG = 0.14;
/** Bulbs per span between posts (none at the posts). */
const PER_SPAN = 6;
/** Bulb scale over the baked size (~5 cm long): a C9-sized bulb. */
const BULB_SCALE = 3.2;
const CHUNK = 60;
const WREATH_STEP = 104;
const WREATH_SCALE = 1.0;
const COLORS = [
  new THREE.Color(1, 0.06, 0.03),
  new THREE.Color(0.08, 0.95, 0.18),
  new THREE.Color(1, 0.6, 0.06),
  new THREE.Color(0.12, 0.3, 1),
  new THREE.Color(1, 0.82, 0.55),
];
const WREATH_PARTS: [string, number][] = [
  ['wreath_base', 0x091a0b], ['wreath_pine1', 0x0d2b12], ['wreath_pine2', 0x17451a], ['wreath_pine3', 0x265c21],
  ['wreath_bauble', 0x9e080a], ['wreath_ribbon', 0x800a0f], ['wreath_gold', 0xe0a833],
];

export interface RoadLights {
  update(time: number, camera: THREE.Vector3): void;
  dispose(): void;
}

interface Chunk {
  group: THREE.Group;
  centre: THREE.Vector3;
  bulbs: THREE.Matrix4[];
  tints: THREE.Color[];
  phases: number[];
  wire: number[];
  wreaths: THREE.Matrix4[];
}

export function buildRoadLights(scene: THREE.Scene, track: Track, sky: SkyStyle, walledAt: (s: number, side: number) => boolean, quality: number, fences: () => FenceSpan[] = () => []): RoadLights {
  const root = new THREE.Group();
  root.name = 'road-lights';
  scene.add(root);
  const own: { dispose(): void }[] = [];
  const lvl = !sky.lampsOn ? 0 : sky.sky ? 0.7 : 1;
  const reach = (lvl > 0 ? 280 : 170) * (quality < 0.6 ? 0.65 : 1);
  let chunks: Chunk[] = [];
  let glass: THREE.MeshStandardMaterial | null = null;
  let dead = false;

  const L = track.length;
  const S = createSample();
  const at = (s: number, side: number, d: number, y: number, out: THREE.Vector3): THREE.Vector3 => {
    sampleTrack(track, ((s % L) + L) % L, S);
    const dd = side * (S.width / 2 + d);
    return out.set(S.px + S.rx * dd + S.ux * y, S.py + S.ry * dd + S.uy * y, S.pz + S.rz * dd + S.uz * y);
  };
  const ok = (s: number, side: number): boolean => walledAt(s, side) && !inRange(track, track.tunnels, ((s % L) + L) % L);

  const build = (pack: EnvPack): void => {
    if (dead) return;
    const nChunks = Math.ceil(L / CHUNK);
    chunks = Array.from({ length: nChunks }, (_, i) => ({
      group: new THREE.Group(), centre: at((i + 0.5) * CHUNK, 0, 0, 0, new THREE.Vector3()),
      bulbs: [], tints: [], phases: [], wire: [], wreaths: [],
    }));
    const chunkOf = (s: number): Chunk => chunks[Math.floor((((s % L) + L) % L) / CHUNK) % nChunks]!;

    // Wreaths first: the bulbs make room for them.
    const wreathAt: { s: number; side: number }[] = [];
    let side = 1;
    for (let s = 40; s < L - 30; s += WREATH_STEP) {
      for (let k = 0; k < 6; k++) {
        const ss = s + k * 7;
        if (!ok(ss - 1, side) || !ok(ss + 1, side)) continue;
        wreathAt.push({ s: ss, side });
        sampleTrack(track, ss, S);
        // Faces the road; hangs on the rail with its back just in front of the barrier's crest.
        const z = new THREE.Vector3(-S.rx * side, -S.ry * side, -S.rz * side);
        const y = new THREE.Vector3(S.ux, S.uy, S.uz);
        const x = new THREE.Vector3().crossVectors(y, z);
        const p = at(ss, side, 0.12, 1.07 - 0.375 * WREATH_SCALE, new THREE.Vector3());
        chunkOf(ss).wreaths.push(new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(WREATH_SCALE, WREATH_SCALE, WREATH_SCALE)).setPosition(p));
        break;
      }
      side = -side;
    }

    const a = new THREE.Vector3(), b = new THREE.Vector3(), down = new THREE.Vector3(), tan = new THREE.Vector3(), side3 = new THREE.Vector3();
    const M = new THREE.Matrix4(), R = new THREE.Matrix4();
    const SC = new THREE.Vector3(BULB_SCALE, BULB_SCALE, BULB_SCALE), PIVOT = new THREE.Vector3(0.025, -0.014, 0);
    let bulbIndex = 0;
    /**
     * One sagging string between two attach points: `wire(t, out)` gives the wire at t (0..1), `frame(t)` sets `down`
     * and `tan` there; `skip(t)` leaves a bulb out (wreaths).
     */
    const hang = (ch: Chunk, wire: (t: number, out: THREE.Vector3) => void, frame: (t: number) => void, n: number, skip?: (t: number) => boolean, seg = 8): void => {
      for (let k = 0; k < seg; k++) {
        wire(k / seg, a);
        wire((k + 1) / seg, b);
        ch.wire.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
      for (let k = 1; k <= n; k++) {
        const t = (k - 0.5) / n;
        if (skip?.(t)) continue;
        wire(t, a);
        frame(t);
        // Hangs down from the wire (local +x = cap to tip), turned a little at random.
        tan.applyAxisAngle(down, Math.sin(bulbIndex * 7.13) * 0.35);
        side3.crossVectors(down, tan);
        R.makeBasis(down, tan, side3);
        // A little out of plumb, as real strings hang.
        R.multiply(M.makeRotationY(Math.sin(bulbIndex * 3.7) * 0.25));
        const m = new THREE.Matrix4().copy(R).scale(SC);
        // The cap end (local -0.025, 0.014, 0) sits on the wire.
        const off = PIVOT.clone().applyMatrix4(m);
        m.setPosition(a.x + off.x, a.y + off.y, a.z + off.z);
        ch.bulbs.push(m);
        ch.tints.push(COLORS[bulbIndex % COLORS.length]!);
        // Neighbours blink in turn (user: slow, not fast); a slight drift along the string so it isn't all in step.
        ch.phases.push((bulbIndex % 2) * Math.PI + bulbIndex * 0.013);
        bulbIndex++;
      }
    };

    // Strings along the barrier: post to post every ~4 m where it stands.
    const nSpans = Math.floor(L / 4);
    const span = L / nSpans;
    for (const sd of [-1, 1]) {
      for (let i = 0; i < nSpans; i++) {
        const s0 = i * span;
        if (!ok(s0 + 0.2, sd) || !ok(s0 + span - 0.2, sd)) continue;
        const sag = SAG * (0.85 + 0.3 * Math.abs(Math.sin(i * 12.9898 + sd)));
        hang(
          chunkOf(s0 + span / 2),
          (t, out) => void at(s0 + t * span, sd, WIRE_D, WIRE_TOP - sag * 4 * t * (1 - t), out),
          (t) => {
            sampleTrack(track, (((s0 + t * span) % L) + L) % L, S);
            down.set(-S.ux, -S.uy, -S.uz);
            tan.set(S.tx, S.ty, S.tz);
          },
          PER_SPAN,
          (t) => wreathAt.some((w) => w.side === sd && Math.abs(w.s - (s0 + t * span)) < 0.6),
        );
      }
    }

    // The start gantry's legs (0.42 m square, standing at the barrier, up to the top beam at ~9 m): a string wound
    // round each one from just above the rail.
    {
      const legC = new THREE.Vector3();
      sampleTrack(track, 0, S);
      const up = new THREE.Vector3(S.ux, S.uy, S.uz), fw = new THREE.Vector3(S.tx, S.ty, S.tz), rt = new THREE.Vector3(S.rx, S.ry, S.rz);
      const y0 = 1.5, y1 = 8.7, R0 = 0.3, PITCH = 0.55;
      const turns = (y1 - y0) / PITCH;
      const len = turns * Math.hypot(2 * Math.PI * R0, PITCH);
      for (const sd of [-1, 1]) {
        at(0, sd, 0.36, 0, legC);
        const ang = (t: number): number => t * turns * Math.PI * 2 * sd;
        hang(
          chunkOf(0),
          (t, out) => void out.copy(legC).addScaledVector(up, y0 + (y1 - y0) * t).addScaledVector(rt, Math.cos(ang(t)) * R0).addScaledVector(fw, Math.sin(ang(t)) * R0),
          (t) => {
            down.copy(up).negate();
            // Along the winding: the circle's tangent.
            tan.copy(rt).multiplyScalar(-Math.sin(ang(t))).addScaledVector(fw, Math.cos(ang(t))).multiplyScalar(sd).normalize();
          },
          Math.round(len / 0.35),
          undefined,
          Math.round(turns * 12),
        );
      }
    }

    // The village's wooden fences (no barrier there): from post top to post top on the road side of the top rail.
    for (const f of fences()) {
      const len = f.a.distanceTo(f.b);
      const sag = 0.1 + 0.02 * len;
      const mid = f.a.clone().lerp(f.b, 0.5);
      let best = 0, bd = Infinity;
      chunks.forEach((c, k) => { const d = c.centre.distanceToSquared(mid); if (d < bd) { bd = d; best = k; } });
      hang(
        chunks[best]!,
        (t, out) => void out.lerpVectors(f.a, f.b, t).addScaledVector(f.toRoad, 0.13).setY(f.a.y + (f.b.y - f.a.y) * t + f.top - 0.05 - sag * 4 * t * (1 - t)),
        () => {
          down.set(0, -1, 0);
          tan.subVectors(f.b, f.a).setY(0).normalize();
        },
        Math.max(3, Math.round(len / 0.62)),
      );
    }

    glass = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, envMapIntensity: 0.8 });
    const glassU = { uTime: { value: 0 }, uLit: { value: lvl > 0 ? (sky.sky ? 2.0 : 3.2) : 0.12 } };
    glass.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, glassU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aPhase;\nuniform float uTime;\nvarying float vTw;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  // Blinking (user: slow, then "not noticeable, faster"): neighbours fade on and off in turn, ~2.5 s a cycle.\n  vTw = 0.12 + 0.88 * smoothstep(-0.35, 0.35, sin(uTime * 2.5 + aPhase));');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uLit;\nvarying float vTw;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance = vColor.rgb * uLit * vTw;');
    };
    glass.customProgramCacheKey = () => 'xmas-bulb';
    (glass.userData as { u?: typeof glassU }).u = glassU;
    const cap = new THREE.MeshStandardMaterial({ color: 0x2c3a2c, roughness: 0.6, metalness: 0.3 });
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x14261a, roughness: 0.7 });
    const wreathMats = WREATH_PARTS.map(([, c]) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0 }));
    wreathMats[6]!.metalness = 0.6;
    wreathMats[6]!.roughness = 0.35;
    wreathMats[4]!.roughness = 0.3;
    own.push(glass, cap, wireMat, ...wreathMats);
    const bulbGeo = pack.geometry('xbulb');
    const capGeo = pack.geometry('xbulb_cap');

    for (const ch of chunks) {
      if (ch.bulbs.length) {
        const gi = new THREE.InstancedMesh(bulbGeo, glass, ch.bulbs.length);
        const ci = new THREE.InstancedMesh(capGeo, cap, ch.bulbs.length);
        const phase = new Float32Array(ch.bulbs.length);
        ch.bulbs.forEach((m, k) => {
          gi.setMatrixAt(k, m);
          ci.setMatrixAt(k, m);
          gi.setColorAt(k, ch.tints[k]!);
          phase[k] = ch.phases[k]!;
        });
        const g2 = bulbGeo.clone();
        g2.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
        own.push(g2);
        gi.geometry = g2;
        gi.computeBoundingSphere();
        ci.computeBoundingSphere();
        ch.group.add(gi, ci);
      }
      if (ch.wire.length) {
        // A thin crossed ribbon per segment (1 cm).
        const pos: number[] = [];
        const w = 0.006;
        for (let k = 0; k < ch.wire.length; k += 6) {
          const [ax, ay, az, bx, by, bz] = ch.wire.slice(k, k + 6) as [number, number, number, number, number, number];
          const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1;
          const nx = (-dz / l) * w, nz = (dx / l) * w;
          pos.push(ax, ay - w, az, bx, by - w, bz, bx, by + w, bz, ax, ay - w, az, bx, by + w, bz, ax, ay + w, az);
          pos.push(ax - nx, ay, az - nz, bx - nx, by, bz - nz, bx + nx, by, bz + nz, ax - nx, ay, az - nz, bx + nx, by, bz + nz, ax + nx, ay, az + nz);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        own.push(geo);
        ch.group.add(new THREE.Mesh(geo, wireMat));
      }
      if (ch.wreaths.length) {
        WREATH_PARTS.forEach(([name], k) => {
          const im = new THREE.InstancedMesh(pack.geometry(name), wreathMats[k]!, ch.wreaths.length);
          ch.wreaths.forEach((m, j) => im.setMatrixAt(j, m));
          im.computeBoundingSphere();
          ch.group.add(im);
        });
      }
      ch.group.visible = false;
      root.add(ch.group);
    }
    (wireMat as THREE.Material).side = THREE.DoubleSide;
    Object.assign(root.userData, { bulbs: bulbIndex, wreaths: wreathAt });
  };

  const ready = envPackIfReady('village');
  if (ready) build(ready);
  else void loadEnvPack('village').then(build, () => undefined);

  return {
    update(time: number, camera: THREE.Vector3) {
      if (glass) (glass.userData as { u: { uTime: { value: number } } }).u.uTime.value = time;
      const r2 = reach * reach;
      for (const ch of chunks) ch.group.visible = ch.centre.distanceToSquared(camera) < r2;
    },
    dispose() {
      dead = true;
      root.removeFromParent();
      for (const d of own) d.dispose();
    },
  };
}
