import * as THREE from 'three';
import { createSample, sampleTrack, type Track } from '@apex/shared';
import { envPackIfReady, envTexture, loadEnvPack, type EnvPack } from './envPack';
import { snowOnTop } from './village';

/**
 * Frostpeak step 8: snowmen at the road edges (`track.snowmen`, placed in shared/track.ts so the item audit keeps
 * everything else clear of them). alixor22's snowman (Sketchfab, CC-BY), baked into the village pack with its top hat
 * cut off at the brim; with the Christmas decorations about half wear 3d-Pauer's Santa hat instead.
 * Visual only (user): a car that drives through one bursts it into snow (no effect on the car). Each client bursts
 * what its own cars touch, no network messages. A burst snowman comes back once no car is near (next lap).
 */

/** Horizontal reach of a hit: car half width plus the snowman's body. */
const HIT_R = 1.95;
/** A burst snowman stands again after this long, once no car is within RESPAWN_CLEAR metres. */
const RESPAWN_AFTER = 20;
const RESPAWN_CLEAR = 110;
/**
 * Santa hat fit (user: "didn't sit properly"), from the baked boxes: the fur band is centred at x -0.056 with its
 * bottom at 0.131 and the floppy tip hangs towards +x; the head (under the top hat's brim) is centred at x -0.04,
 * z -0.087. The band goes just above the eyes, the tip to the back.
 */
const SANTA_FUR = new THREE.Vector3(-0.056, 0.131, 0);
const SANTA_SCALE = 1.12;
const HEAD_TOP = new THREE.Vector3(-0.04, 1.255, -0.06);

export interface Snowmen {
  /** Bursts the snowmen these cars touch (calls `burst` for each), brings back old ones nobody is near. */
  update(time: number, cars: readonly THREE.Vector3[], burst: (pos: THREE.Vector3, car: number) => void): void;
  dispose(): void;
}

interface Man {
  pos: THREE.Vector3;
  base: THREE.Matrix4;
  santa: boolean;
  /** Time it burst, or -1 while standing. */
  gone: number;
  /** Scenery only (front yards): never hit. */
  fixed: boolean;
}

const hash = (i: number): number => {
  let h = Math.imul(i + 0x51ed27, 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};

/** `extra`: snowmen that are only scenery (the village's front yards): never hit-tested. */
export function buildSnowmen(scene: THREE.Scene, track: Track, festive: boolean, shadows: boolean, extra: { pos: THREE.Vector3; yaw: number }[] = []): Snowmen {
  const group = new THREE.Group();
  group.name = 'snowmen';
  scene.add(group);
  const own: { dispose(): void }[] = [];
  const S = createSample();
  const place = (pos: THREE.Vector3, yaw: number, i: number): Man => {
    const k = hash(i * 3 + 1) < 0.12 ? 1.0 : 1.3 + hash(i * 3 + 2) * 0.3;
    const lean = new THREE.Euler((hash(i * 7) - 0.5) * 0.1, yaw, (hash(i * 7 + 1) - 0.5) * 0.1, 'YXZ');
    const base = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(lean), new THREE.Vector3(k, k, k));
    return { pos, base, santa: festive && hash(i * 5 + 3) < 0.55, gone: -1, fixed: false };
  };
  const men: Man[] = track.snowmen.map((h, i) => {
    sampleTrack(track, h.s, S);
    const side = h.d > 0 ? 1 : -1;
    const pos = new THREE.Vector3(S.px + S.rx * h.d, S.py + S.ry * h.d - 0.05, S.pz + S.rz * h.d);
    // Face the oncoming cars, turned in towards the road.
    const fx = -S.tx - side * S.rx * 0.9, fz = -S.tz - side * S.rz * 0.9;
    return place(pos, Math.atan2(fx, fz) + (hash(i * 3) - 0.5) * 0.7, i);
  });
  extra.forEach((e, j) => men.push({ ...place(e.pos, e.yaw, 1000 + j), fixed: true }));

  const meshes: { im: THREE.InstancedMesh; who: number[]; local: THREE.Matrix4 }[] = [];
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const tmp = new THREE.Matrix4();
  const setShown = (m: number, on: boolean): void => {
    for (const part of meshes) {
      const at = part.who.indexOf(m);
      if (at < 0) continue;
      part.im.setMatrixAt(at, on ? tmp.multiplyMatrices(men[m]!.base, part.local) : zero);
      part.im.instanceMatrix.needsUpdate = true;
    }
  };

  let dead = false;
  const build = (pack: EnvPack): void => {
    if (dead || !men.length || !pack.manifest.meshes.snowman) return;
    const mat = (tex: string, normal: boolean, snow = 0): THREE.MeshStandardMaterial => {
      const m = new THREE.MeshStandardMaterial({ map: envTexture(tex + '.jpg'), roughness: 0.85, metalness: 0, envMapIntensity: 0.6 });
      if (normal) m.normalMap = envTexture(tex + '-n.jpg');
      if (snow > 0) snowOnTop(m, 'sm-' + tex, snow);
      own.push(m);
      return m;
    };
    const body = mat('winter/v-snowman', true);
    const add = (geo: string, m: THREE.Material, who: number[], local = new THREE.Matrix4()): void => {
      if (!who.length) return;
      const im = new THREE.InstancedMesh(pack.geometry(geo), m, who.length);
      im.castShadow = shadows;
      im.receiveShadow = true;
      who.forEach((w, i) => im.setMatrixAt(i, tmp.multiplyMatrices(men[w]!.base, local)));
      im.computeBoundingSphere();
      group.add(im);
      meshes.push({ im, who, local });
    };
    const all = men.map((_, i) => i);
    add('snowman', body, all);
    add('snowman_tophat', body, all.filter((i) => !men[i]!.santa));
    const santa = all.filter((i) => men[i]!.santa);
    if (santa.length) {
      const local = new THREE.Matrix4().makeTranslation(HEAD_TOP.x, HEAD_TOP.y, HEAD_TOP.z)
        .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
        .multiply(new THREE.Matrix4().makeRotationX(-0.08))
        .multiply(new THREE.Matrix4().makeScale(SANTA_SCALE, SANTA_SCALE, SANTA_SCALE))
        .multiply(new THREE.Matrix4().makeTranslation(-SANTA_FUR.x, -SANTA_FUR.y, -SANTA_FUR.z));
      add('santa_hat', mat('winter/v-santa-hat', false), santa, local);
      const fur = mat('winter/v-santa-fur', false);
      add('santa_fur', fur, santa, local);
      add('santa_bobble', fur, santa, local);
    }
    for (let i = 0; i < men.length; i++) if (men[i]!.gone >= 0) setShown(i, false);
  };
  const ready = envPackIfReady('village');
  if (ready) build(ready);
  else void loadEnvPack('village').then(build, () => undefined);

  return {
    update(time, cars, burst) {
      for (let i = 0; i < men.length; i++) {
        const m = men[i]!;
        if (m.fixed) continue;
        if (m.gone >= 0) {
          if (time - m.gone < RESPAWN_AFTER) continue;
          if (cars.some((c) => c.distanceToSquared(m.pos) < RESPAWN_CLEAR * RESPAWN_CLEAR)) continue;
          m.gone = -1;
          setShown(i, true);
          continue;
        }
        for (let c = 0; c < cars.length; c++) {
          const p = cars[c]!;
          const dx = p.x - m.pos.x, dz = p.z - m.pos.z;
          if (dx * dx + dz * dz > HIT_R * HIT_R || Math.abs(p.y - m.pos.y) > 2.5) continue;
          m.gone = time;
          setShown(i, false);
          burst(m.pos, c);
          break;
        }
      }
    },
    dispose() {
      dead = true;
      scene.remove(group);
      for (const o of own) o.dispose();
    },
  };
}
