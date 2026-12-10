import * as THREE from 'three';
import { createSample, hasSurface, inRange, Rng, sampleTrack, TrackFlag, type Track } from '@apex/shared';
import { onGround, type SkyStyle, type ThemeStyle } from './themes';
import { frameMatrix } from './world';
import { canvas, finish, prng } from './textures';
import { inTyreRun, TYRE_TOP, tyreWallRuns } from './tyreWalls';
import { inVillage } from './village';

/**
 * Close-to-the-road detail that sells speed: things flicking past at the edge of the eye, and a road surface with history.
 * - Reflector posts on the barrier crests every 16 m (amber right, white left), brighter after dusk as if catching the
 *   headlights. Bridge tracks only: the streets have kerbs, lanterns and bollards already.
 * - Rubber: pairs of skid marks in the braking zones before tight bends and the odd streak elsewhere, plus oil and
 *   water stains. One instanced mesh per decal kind.
 */
export function addRoadDetail(scene: THREE.Scene, track: Track, theme: ThemeStyle, sky: SkyStyle, disp: { dispose(): void }[]): void {
  const S = createSample();
  const rng = new Rng(Math.round(track.length * 7) + (track.reversed ? 1 : 0));
  const L = track.length;
  const m = new THREE.Matrix4();
  const tmp = new THREE.Matrix4();
  const avoid = (s: number): boolean => {
    sampleTrack(track, s, S);
    return (S.flags & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.RAMP)) !== 0 || !hasSurface(track, s) || inRange(track, track.loops, s, 10);
  };

  // Reflector posts.
  if (theme.scenery !== 'street') {
    const right: THREE.Matrix4[] = [];
    const left: THREE.Matrix4[] = [];
    // On tyre walls (valley tracks) the posts stand on the stacks.
    const tyres = onGround(theme) ? tyreWallRuns(track) : [];
    for (let s = 6; s < L - 4; s += 16) {
      sampleTrack(track, s, S);
      if (S.flags & (TrackFlag.GAP | TrackFlag.LOOP | TrackFlag.OPEN_EDGE) || inVillage(track, s, 2)) continue;
      const hw = S.width / 2;
      const yR = inTyreRun(tyres, L, s, 1) ? TYRE_TOP : 0.9;
      const yL = inTyreRun(tyres, L, s, -1) ? TYRE_TOP : 0.9;
      right.push(frameMatrix(track, s, hw + 0.24, yR, new THREE.Matrix4()));
      left.push(frameMatrix(track, s, -(hw + 0.24), yL, new THREE.Matrix4()));
    }
    const geo = new THREE.BoxGeometry(0.14, 0.5, 0.08).translate(0, 0.25, 0);
    // The face towards oncoming cars (+z of the frame faces back along the track) carries the reflector.
    const lens = new THREE.PlaneGeometry(0.11, 0.2).translate(0, 0.36, 0.041);
    const body = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.6 });
    const glow = sky.lampsOn ? 2.2 : 1;
    const amber = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa31a).multiplyScalar(glow), toneMapped: !sky.lampsOn });
    const white = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf2f4f8).multiplyScalar(glow * 0.8), toneMapped: !sky.lampsOn });
    disp.push(geo, lens, body, amber, white);
    for (const [mats, mat] of [
      [right, amber],
      [left, white],
    ] as const) {
      if (!mats.length) continue;
      const b = new THREE.InstancedMesh(geo, body, mats.length);
      const l = new THREE.InstancedMesh(lens, mat, mats.length);
      mats.forEach((x, i) => {
        b.setMatrixAt(i, x);
        l.setMatrixAt(i, x);
      });
      scene.add(b, l);
    }
  }

  // Rubber and stains.
  const skids: THREE.Matrix4[] = [];
  const stains: THREE.Matrix4[] = [];
  const skid = (s: number, d: number, len: number, yaw: number): void => {
    if (avoid(s) || avoid(s + len)) return;
    sampleTrack(track, s, S);
    const lim = S.width / 2 - 1.2;
    if (Math.abs(d) > lim) d = Math.sign(d) * lim;
    // The decal runs from s forwards; the frame's -z points along the track.
    frameMatrix(track, s + len / 2, d, 0.018, m);
    m.multiply(tmp.makeRotationY(yaw)).multiply(tmp.makeScale(1, 1, len));
    skids.push(m.clone());
  };
  // Braking zones: local curvature peaks.
  let last = -1e9;
  for (let s = 0; s < L; s += 4) {
    const k = Math.abs(sampleTrack(track, s, S).curvR);
    if (k < 0.009 || s - last < 120) continue;
    let peak = true;
    for (let o = -24; o <= 24 && peak; o += 4) if (Math.abs(sampleTrack(track, (s + o + L) % L, S).curvR) > k) peak = false;
    if (!peak) continue;
    last = s;
    const n = 2 + rng.int(3);
    for (let i = 0; i < n; i++) {
      const len = rng.range(9, 24);
      skid((s - rng.range(20, 70) - len + L) % L, rng.range(-4, 4), len, rng.range(-0.05, 0.05));
    }
  }
  // Streaks and stains along the lap.
  for (let s = 30; s < L - 30; s += rng.range(35, 80)) {
    if (rng.chance(0.45)) skid(s, rng.range(-5, 5), rng.range(5, 14), rng.range(-0.08, 0.08));
    if (rng.chance(0.55) && !avoid(s + 10)) {
      sampleTrack(track, s + 10, S);
      const d = rng.range(-S.width / 2 + 1.5, S.width / 2 - 1.5);
      frameMatrix(track, s + 10, d, 0.017, m);
      const sc = rng.range(1.2, 3.2);
      m.multiply(tmp.makeRotationY(rng.range(0, Math.PI * 2))).multiply(tmp.makeScale(sc, 1, sc * rng.range(0.6, 1.3)));
      stains.push(m.clone());
    }
  }
  const { skidTex, stainTex } = decalTextures();
  const wet = theme.roadRough < 0.6;
  const decal = (map: THREE.Texture, opacity: number): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({
      map,
      transparent: true,
      opacity,
      depthWrite: false,
      roughness: wet ? 0.3 : 0.8,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  const skidMat = decal(skidTex, 0.95);
  const stainMat = decal(stainTex, 0.6);
  // Unit quad: 1.9 m wide (a car's track) and 1 m long, scaled along the track per decal.
  const skidGeo = new THREE.PlaneGeometry(1.9, 1).rotateX(-Math.PI / 2);
  const stainGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  disp.push(skidTex, stainTex, skidMat, stainMat, skidGeo, stainGeo);
  for (const [geo, mat, mats] of [
    [skidGeo, skidMat, skids],
    [stainGeo, stainMat, stains],
  ] as const) {
    if (!mats.length) continue;
    const inst = new THREE.InstancedMesh(geo, mat, mats.length);
    mats.forEach((x, i) => inst.setMatrixAt(i, x));
    inst.receiveShadow = true;
    inst.renderOrder = 1;
    scene.add(inst);
  }
}

/** Skid marks: two rubber streaks (a car's wheels) fading in and out along the length; stains: soft dark blots. */
export function decalTextures(): { skidTex: THREE.CanvasTexture; stainTex: THREE.CanvasTexture } {
  const [c, g] = canvas(64, 256);
  const rnd = prng(31);
  g.clearRect(0, 0, 64, 256);
  for (const x0 of [6, 46]) {
    for (let y = 0; y < 256; y++) {
      const fade = Math.min(1, y / 40, (256 - y) / 70);
      const a = fade * (0.6 + rnd() * 0.3);
      g.fillStyle = `rgba(14,13,12,${a.toFixed(3)})`;
      g.fillRect(x0 + (rnd() - 0.5) * 1.5, y, 12, 1);
    }
  }
  const skidTex = finish(c, true, false);
  const [c2, g2] = canvas(128, 128);
  g2.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 9; i++) {
    const x = 64 + (rnd() - 0.5) * 50;
    const y = 64 + (rnd() - 0.5) * 50;
    const r = 12 + rnd() * 26;
    const gr = g2.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(12,11,10,0.55)');
    gr.addColorStop(1, 'rgba(12,11,10,0)');
    g2.fillStyle = gr;
    g2.fillRect(0, 0, 128, 128);
  }
  const stainTex = finish(c2, true, false);
  return { skidTex, stainTex };
}
