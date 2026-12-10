import * as THREE from 'three';
import { CarEvent, NITRO_COLORS, SMOKE_COLORS, cleanNitro, cleanWheels, type Racer } from '@apex/shared';
import { ParticleSystem, TrailRibbon, type ParticleSpec } from './particles';
import type { CarView } from './carView';
import type { ChaseCamera } from './chaseCamera';
import { TyreMarks } from './tyreMarks';
import { smokeAtlasTexture } from './textures';
import { Debris } from './debris';
import { Sparks } from './sparks';

const spec = (o: Partial<Omit<ParticleSpec, 'color'>> & { color: number }): ParticleSpec => ({
  life: 0.8, size0: 0.5, size1: 1.5, alpha: 0.8, gravity: 0, drag: 1.5, ...o, color: new THREE.Color(o.color),
});

const SMOKE = spec({ color: 0xe8e6f0, life: 0.9, size0: 0.8, size1: 3.4, alpha: 0.35, gravity: -1.2, drag: 2.5 });
const DUST = spec({ color: 0xd8c8b0, life: 0.7, size0: 1, size1: 4, alpha: 0.45, gravity: 1, drag: 3 });
const FLAME_HOT = spec({ color: 0x9fdcff, life: 0.16, size0: 0.55, size1: 0.15, alpha: 0.9, drag: 4 });
const FLAME = spec({ color: 0xff7a2a, life: 0.24, size0: 0.6, size1: 0.2, alpha: 0.8, drag: 3 });
const SPARKLE = spec({ color: 0xffe27a, life: 0.5, size0: 0.35, size1: 0.05, alpha: 1, gravity: -2, drag: 2.5 });
const BOOST = spec({ color: 0x52f2ff, life: 0.35, size0: 0.5, size1: 0.1, alpha: 0.9, drag: 2 });
// Wall hits: white-hot and orange sparks, a short fire flash at the contact, concrete dust, flying debris.
const FIRE_FLASH = spec({ color: 0xff8a30, life: 0.09, size0: 1.8, size1: 0.6, alpha: 0.9, drag: 12 });
const FIRE_CORE = spec({ color: 0xfff2c8, life: 0.06, size0: 1.1, size1: 0.4, alpha: 1, drag: 12 });
const WALL_DUST = spec({ color: 0xa8a296, life: 1.2, size0: 0.8, size1: 3.4, alpha: 0.29, gravity: -0.4, drag: 2.4 });
// Frostpeak's edge snow (render/roadSnow.ts): chunks thrown up and back that fall, and a fine powder cloud.
const SNOW_SPRAY = spec({ color: 0xe6ebf2, life: 0.8, size0: 0.45, size1: 1.8, alpha: 0.7, gravity: 6, drag: 3.2 });
const SNOW_POWDER = spec({ color: 0xe2e8f0, life: 1.3, size0: 1.0, size1: 4.2, alpha: 0.32, gravity: -0.2, drag: 2.8 });
const CRASH_SMOKE = spec({ color: 0xd0ced4, life: 1.3, size0: 0.8, size1: 3.6, alpha: 0.26, gravity: -1.2, drag: 2.2 });
/** Bits of plastic, carbon, glass and trim (the car's own paint is added per car). */
const DEBRIS_COLORS = [0x1a1b1e, 0x2c2e33, 0x4a4d52, 0x9fb7c4, 0x0e0f10];

const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _side = new THREE.Vector3();
const _back = new THREE.Vector3();

export class Effects {
  /** Smoke and dust: billowy puffs from a 2x2 atlas, each turning slowly. */
  readonly smoke = new ParticleSystem(1400, false, smokeAtlasTexture(), 2);
  readonly glow = new ParticleSystem(1800, true);
  /** Debris from wall hits: 3D shards that tumble, bounce on the road and shrink away. */
  readonly debris = new Debris(360);
  /** Lumps of snow from burst snowmen (Frostpeak). */
  readonly snowLumps = new Debris(260, true);
  /** Grinding sparks as motion streaks. */
  readonly sparks = new Sparks(1200);
  private readonly trails: TrailRibbon[][] = [];
  /** Rubber left by every drift, from every car, for the rest of the race. */
  readonly marks = new TyreMarks();
  private density = 1;
  /** Per car: touching a wall last frame (a scrape raises WALL every tick). */
  private readonly inContact: boolean[] = [];
  /** Per car: nitro particles in its nitro colour (hot core at the nozzle, trailing flame). */
  private readonly nitroFx: { hot: ParticleSpec; flame: ParticleSpec }[] = [];
  /** Per car: drift smoke in its tyre-smoke colour (coloured smoke is a bit denser so it reads). */
  private readonly smokeFx: ParticleSpec[] = [];
  /** Per car: debris colours (dark bits, glass, and its paint twice: most of a car's skin is painted). */
  private readonly debrisFx: number[][] = [];
  /** Per car: seconds of tyre smoke left after a crash (the wheels lock and skid). */
  private readonly crashSmoke: number[] = [];

  /** Dev free camera "Hide cars": hides the cars' particles, sparks, debris and light trails (tyre marks stay). */
  setCarFxVisible(on: boolean): void {
    for (const o of [this.smoke.points, this.glow.points, this.debris.mesh, this.snowLumps.mesh, this.sparks.lines]) o.visible = on;
    for (const pair of this.trails) for (const t of pair) t.mesh.visible = on;
  }

  constructor(scene: THREE.Scene, private readonly camera: THREE.PerspectiveCamera, views: CarView[], racers: readonly Racer[], trailColor: number) {
    scene.add(this.smoke.points, this.glow.points, this.debris.mesh, this.snowLumps.mesh, this.sparks.lines, this.marks.mesh);
    if (!camera.parent) scene.add(camera);
    views.forEach((_, i) => {
      const nc = NITRO_COLORS[cleanNitro(racers[i]!.config.nitro)]!;
      const sm = cleanWheels(racers[i]!.config.wheels).smoke;
      this.smokeFx.push(sm === 0 ? SMOKE : { ...SMOKE, color: new THREE.Color(SMOKE_COLORS[sm]!.hex), alpha: sm === 1 ? 0.5 : 0.42 });
      this.debrisFx.push([...DEBRIS_COLORS, racers[i]!.config.color, racers[i]!.config.color, racers[i]!.config.color]);
      this.nitroFx.push({ hot: { ...FLAME_HOT, color: new THREE.Color(nc.core) }, flame: { ...FLAME, color: new THREE.Color(nc.tail) } });
      const color = new THREE.Color(racers[i]!.config.kind === 'human' ? trailColor : racers[i]!.config.color).multiplyScalar(0.9);
      const pair = [new TrailRibbon(220, color), new TrailRibbon(220, color)];
      for (const t of pair) scene.add(t.mesh);
      this.trails.push(pair);
    });
  }

  /** Crash dust and smoke are unlit sprites: dim them at dusk and night so they don't glow white in the dark. */
  private wallDust = WALL_DUST;
  private crashSmokeFx = CRASH_SMOKE;
  private snowSpray = SNOW_SPRAY;
  private snowPowder = SNOW_POWDER;
  /** Frostpeak: is (s, d) in the edge snow? */
  private snowAt: ((s: number, d: number) => boolean) | null = null;
  setSnow(fn: ((s: number, d: number) => boolean) | null): void {
    this.snowAt = fn;
  }
  setLight(k: number): void {
    this.snowSpray = { ...SNOW_SPRAY, color: SNOW_SPRAY.color.clone().multiplyScalar(Math.max(0.35, k)) };
    this.snowPowder = { ...SNOW_POWDER, color: SNOW_POWDER.color.clone().multiplyScalar(Math.max(0.35, k)) };
    this.wallDust = { ...WALL_DUST, color: WALL_DUST.color.clone().multiplyScalar(k) };
    this.crashSmokeFx = { ...CRASH_SMOKE, color: CRASH_SMOKE.color.clone().multiplyScalar(k) };
  }

  setDensity(d: number): void {
    this.density = d;
  }

  private chance(p: number): boolean {
    return Math.random() < p * this.density;
  }

  /** Call per frame with each car's accumulated events since the last frame. */
  update(dt: number, views: CarView[], focus: number, chase: ChaseCamera, events: ArrayLike<number>, strengths: ArrayLike<number>): void {
    const h = window.innerHeight;
    this.smoke.setScale(h, this.camera.fov);
    this.glow.setScale(h, this.camera.fov);
    for (let i = 0; i < views.length; i++) {
      const view = views[i]!;
      const st = view.state;
      const ev = events[i]!;
      const strength = strengths[i]!;
      const wasContact = this.inContact[i] ?? false;
      this.inContact[i] = (ev & CarEvent.WALL) !== 0;
      if (!view.model.root.visible && st.blink <= 0) continue;
      const m = view.model.root.matrixWorld;
      view.model.root.updateMatrixWorld();
      _side.setFromMatrixColumn(m, 0).normalize();
      _back.copy(view.forward).negate();
      const isFocus = i === focus;

      // Drift smoke and glowing trails from the rear wheels.
      const grounded = !st.airborne && !st.falling;
      const sliding = grounded && (st.drifting || Math.abs(st.slip) > 0.15) && st.v > 12;
      // Rubber: darker the harder the car slides (a full drift near the maximum).
      const rubber = st.drifting ? 0.7 + Math.min(0.3, Math.abs(st.slip)) : Math.min(1, Math.abs(st.slip) * 2.2);
      const f = view.frame;
      view.model.rearContacts.forEach((c, k) => {
        const trail = this.trails[i]![k]!;
        // A wheel in the edge snow: snow spray instead of smoke, and only a faint mark in the slush.
        let inSnow = false;
        if (this.snowAt && grounded) {
          _v.copy(c).applyMatrix4(m);
          const wd = (_v.x - f.px) * f.rx + (_v.y - f.py) * f.ry + (_v.z - f.pz) * f.rz;
          inSnow = this.snowAt(st.s, wd);
          if (inSnow && st.v > 5) {
            const kick = Math.min(1, st.v / 35) * (sliding ? 1.6 : 1);
            if (this.chance(0.75 * kick)) {
              // Thrown up off the tyre: keeps much of the car's speed, then drags to a stop behind it.
              const sp = st.v * (0.45 + Math.random() * 0.25);
              const out = (wd >= 0 ? 1 : -1) * (1 + Math.random() * 3);
              this.smoke.emit(_v.x, _v.y + 0.15, _v.z, -_back.x * sp + f.rx * out, 2.5 + Math.random() * 3.5, -_back.z * sp + f.rz * out, this.snowSpray);
            }
            if (this.chance(0.3 * kick)) {
              const sp = st.v * (0.35 + Math.random() * 0.2);
              this.smoke.emit(_v.x, _v.y + 0.3, _v.z, -_back.x * sp + (Math.random() - 0.5) * 2, 0.8 + Math.random(), -_back.z * sp + (Math.random() - 0.5) * 2, this.snowPowder);
            }
          }
        }
        if (sliding) {
          _v.copy(c).applyMatrix4(m);
          this.marks.add(i * 2 + k, _w.copy(_v).addScaledVector(view.up, 0.015), _side, inSnow ? rubber * 0.3 : rubber);
          _w.copy(view.up).multiplyScalar(0.03);
          trail.add(_v.add(_w), _side, 0.18, st.drifting ? 1 : 0.5);
          if (!inSnow && this.chance(0.5)) {
            this.smoke.emit(_v.x, _v.y + 0.2, _v.z, _back.x * 3 + (Math.random() - 0.5) * 2, 1 + Math.random(), _back.z * 3 + (Math.random() - 0.5) * 2, this.smokeFx[i]!);
          }
        } else {
          trail.break();
          this.marks.lift(i * 2 + k);
        }
      });
      for (const t of this.trails[i]!) t.update(dt);

      // Nitro flames.
      if (st.nitroActive || st.boostTime > 0.3) {
        for (const e of view.model.exhausts) {
          _v.copy(e).applyMatrix4(m);
          const n = st.nitroActive ? 2 : 1;
          for (let k = 0; k < n; k++) {
            if (!this.chance(0.9)) continue;
            const sp = 4 + Math.random() * 4;
            this.glow.emit(_v.x, _v.y, _v.z, _back.x * sp, _back.y * sp + 0.5, _back.z * sp, k === 0 ? this.nitroFx[i]!.hot : st.nitroActive ? this.nitroFx[i]!.flame : BOOST);
          }
        }
      }

      // Wall hits: sparks, fire, dust, debris and tyre smoke, all scaled by how hard the car went in.
      if (ev & CarEvent.WALL) {
        const fresh = !wasContact || strength > 8;
        this.wallHit(i, view, ev, strength, fresh, isFocus, chase);
      }
      // Hazards and car-to-car bumps: a spray of sparks.
      if (ev & (CarEvent.HAZARD | CarEvent.BUMP)) {
        const side = st.d > 0 ? 1 : -1;
        _v.copy(view.position).addScaledVector(_side, side * 1).addScaledVector(view.up, 0.4);
        const n = Math.min(30, 8 + strength * 2);
        for (let k = 0; k < n; k++) {
          if (!this.chance(1)) continue;
          this.sparks.emit(
            _v.x, _v.y, _v.z,
            _back.x * 4 + (Math.random() - 0.5) * 7 + view.forward.x * st.v * 0.7,
            1 + Math.random() * 4,
            _back.z * 4 + (Math.random() - 0.5) * 7 + view.forward.z * st.v * 0.7,
            view.position.y + 0.02, 0.35 + Math.random() * 0.4, 0.6 + Math.random() * 0.4,
          );
        }
        if (isFocus) chase.addShake(Math.min(0.5, strength * 0.05 + (ev & CarEvent.HAZARD ? 0.4 : 0)));
      }
      // Locked wheels after a crash: smoke from all four tyres for a moment.
      if ((this.crashSmoke[i] ?? 0) > 0) {
        this.crashSmoke[i]! -= dt;
        if (grounded) {
          for (const c of view.model.rearContacts) {
            for (const fwd of [0, 2.6]) {
              if (!this.chance(0.3)) continue;
              _v.copy(c).applyMatrix4(m).addScaledVector(view.forward, fwd);
              this.smoke.emit(_v.x, _v.y + 0.25, _v.z, (Math.random() - 0.5) * 2.5 + view.forward.x * st.v * 0.4, 0.8 + Math.random(), (Math.random() - 0.5) * 2.5 + view.forward.z * st.v * 0.4, this.crashSmokeFx);
            }
          }
        }
      }

      // Landing dust and shake.
      if (ev & (CarEvent.LAND_GOOD | CarEvent.LAND_BAD)) {
        for (let k = 0; k < 18; k++) {
          if (!this.chance(1)) continue;
          const a = Math.random() * Math.PI * 2;
          this.smoke.emit(view.position.x, view.position.y + 0.3, view.position.z, Math.cos(a) * 6, 1.5, Math.sin(a) * 6, DUST);
        }
        if (isFocus) chase.addShake(Math.min(0.9, 0.2 + strength * 0.04 + (ev & CarEvent.LAND_BAD ? 0.4 : 0)));
        // A hard landing bottoms out the car: sparks from under the floor.
        if (strength > 6) {
          const floorY = view.position.y + 0.02;
          for (let k = 0; k < Math.min(40, (strength - 4) * 4); k++) {
            if (!this.chance(1)) continue;
            const along = (Math.random() - 0.5) * 3;
            const sx = (Math.random() - 0.5) * 1.6;
            this.sparks.emit(
              view.position.x + view.forward.x * along + _side.x * sx, view.position.y + 0.08, view.position.z + view.forward.z * along + _side.z * sx,
              view.forward.x * st.v * 0.7 + (Math.random() - 0.5) * 5, 0.5 + Math.random() * 2.5, view.forward.z * st.v * 0.7 + (Math.random() - 0.5) * 5,
              floorY, 0.3 + Math.random() * 0.4, 0.7 + Math.random() * 0.3,
            );
          }
        }
      }
      if (ev & CarEvent.BOOST_PAD) {
        for (let k = 0; k < 24; k++) {
          const a = Math.random() * Math.PI * 2;
          this.glow.emit(view.position.x, view.position.y + 0.5, view.position.z, Math.cos(a) * 5, Math.random() * 3, Math.sin(a) * 5, BOOST);
        }
      }
      if (ev & CarEvent.TRICK_DONE) {
        for (let k = 0; k < 30; k++) {
          const a = Math.random() * Math.PI * 2;
          this.glow.emit(view.position.x, view.position.y + 1, view.position.z, Math.cos(a) * 7, Math.random() * 5, Math.sin(a) * 7, SPARKLE);
        }
      }
    }
    this.smoke.update(dt);
    this.glow.update(dt);
    this.debris.update(dt);
    this.snowLumps.update(dt);
    this.sparks.update(dt);
    this.marks.update();
  }

  /** One car against a wall this frame (a scrape raises WALL every tick; `fresh` = the hit itself). */
  private wallHit(i: number, view: CarView, ev: number, strength: number, fresh: boolean, isFocus: boolean, chase: ChaseCamera): void {
    const st = view.state;
    const front = (ev & CarEvent.HIT_FRONT) !== 0;
    const side = ev & CarEvent.HIT_RIGHT ? 1 : -1;
    const crash = (ev & CarEvent.CRASH) !== 0;
    // In the road's frame: the wall's side is +-right, the bits fly back onto the road, and they keep only the car's
    // motion along the road (its heading still points into the wall, and would carry them through it).
    const f = view.frame;
    const along = Math.abs(st.v) * Math.max(0.3, Math.cos(st.yawOffset));
    const fx = f.tx * along;
    const fz = f.tz * along;
    if (front) {
      _v.copy(view.position).addScaledVector(view.forward, 2.1).addScaledVector(view.up, 0.5);
      _w.set(-f.tx, 0, -f.tz);
    } else {
      _v.copy(view.position).addScaledVector(view.up, 0.45);
      _v.x += f.rx * side * 1.05 + f.tx * 0.8;
      _v.y += f.ry * side * 1.05;
      _v.z += f.rz * side * 1.05 + f.tz * 0.8;
      _w.set(-f.rx * side, 0, -f.rz * side);
    }
    _w.normalize();
    const jitter = (a: number) => (Math.random() - 0.5) * a;

    // Sparks: a burst on the hit, a steady stream trailing the car while it scrapes along.
    const floorY = view.position.y + 0.02;
    // Riding along the wall: the faster, the more (a steady shower from the rubbing corner).
    const sparks = fresh ? Math.min(90, 16 + strength * 3.5) : Math.min(16, 1 + Math.abs(st.v) * 0.35);
    for (let k = 0; k < sparks; k++) {
      if (!this.chance(1)) continue;
      const sp = 1.5 + Math.random() * (3 + strength * 0.4);
      this.sparks.emit(
        _v.x + jitter(0.3), _v.y - 0.2 + jitter(0.3), _v.z + jitter(0.3),
        fx * (0.55 + Math.random() * 0.4) + _w.x * sp + jitter(4), Math.random() * (2.5 + strength * 0.2), fz * (0.55 + Math.random() * 0.4) + _w.z * sp + jitter(4),
        floorY, 0.3 + Math.random() * (fresh ? 0.7 : 0.4), 0.55 + Math.random() * 0.45,
      );
    }
    if (!fresh) {
      if (this.chance(0.06)) this.smoke.emit(_v.x, _v.y - 0.2, _v.z, fx * 0.3 + jitter(2), 0.6, fz * 0.3 + jitter(2), this.wallDust);
      return;
    }

    if (strength > 2) view.wallJolt(side, front, strength);
    const k = Math.min(1.6, strength / 18);
    // Fire: a flash of burning sparks at the contact on a real hit.
    if (strength > 5) {
      for (let n = 0; n < 2 + k * 3; n++) {
        this.glow.emit(_v.x + jitter(0.4), _v.y + jitter(0.3), _v.z + jitter(0.4), fx * 0.8, 0, fz * 0.8, n % 3 === 0 ? FIRE_CORE : FIRE_FLASH);
      }
    }
    // Concrete and road dust thrown up off the wall.
    for (let n = 0; n < 2 + k * 6; n++) {
      if (!this.chance(1)) continue;
      const sp = 1 + Math.random() * 4;
      this.smoke.emit(_v.x + jitter(1), _v.y - 0.2 + Math.random() * 0.6, _v.z + jitter(1), fx * 0.35 + _w.x * sp + jitter(3), 0.5 + Math.random() * 2.5, fz * 0.35 + _w.z * sp + jitter(3), this.wallDust);
    }
    // Debris: bits of bodywork, glass and paint, more and bigger the harder the hit.
    if (strength > 4) {
      const bits = this.debrisFx[i]!;
        for (let n = 0; n < Math.min(34, 3 + strength * 1.1); n++) {
        if (!this.chance(1)) continue;
        const sp = 1.5 + Math.random() * (2 + strength * 0.25);
        this.debris.emit(
          _v.x + jitter(0.8), _v.y + jitter(0.3), _v.z + jitter(0.8),
          fx * (0.4 + Math.random() * 0.5) + _w.x * sp + jitter(3), 1.5 + Math.random() * (2.5 + strength * 0.15), fz * (0.4 + Math.random() * 0.5) + _w.z * sp + jitter(3),
          floorY, bits[(Math.random() * bits.length) | 0]!, 0.05 + Math.random() * Math.random() * (0.1 + k * 0.08),
        );
      }
    }
    // A crash locks the wheels: tyre smoke for a moment, longer the harder it was.
    if (crash) this.crashSmoke[i] = Math.max(this.crashSmoke[i] ?? 0, Math.min(0.7, 0.2 + strength * 0.015));
    if (isFocus) chase.addShake(Math.min(crash ? 1.1 : 0.5, strength * (crash ? 0.045 : 0.05)));
  }

  /** A snowman burst by a car (render/snowmen.ts): chunks of snow thrown along with the car, a powder cloud. */
  snowBurst(pos: THREE.Vector3, dirX: number, dirZ: number, speed: number): void {
    const carry = Math.min(speed, 45) * 0.42;
    const r = (k: number): number => (Math.random() - 0.5) * k;
    // User: medium chunks, small chunks and powder, all mixed.
    const lump = (size: number, spread: number, up: number): void => {
      this.snowLumps.emit(
        pos.x + r(1), pos.y + 0.3 + Math.random() * 1.7, pos.z + r(1),
        dirX * carry * (0.4 + Math.random() * 0.6) + r(spread), up * (0.4 + Math.random() * 0.6), dirZ * carry * (0.4 + Math.random() * 0.6) + r(spread),
        pos.y + 0.03, 0xf4f6fa, size,
      );
    };
    for (let n = 0; n < 9; n++) if (this.chance(1)) lump(0.14 + Math.random() * 0.14, 4, 4.5);
    for (let n = 0; n < 34; n++) if (this.chance(1)) lump(0.035 + Math.random() * 0.06, 7, 6.5);
    for (let n = 0; n < 26; n++) {
      if (!this.chance(1)) continue;
      this.smoke.emit(pos.x + r(1.1), pos.y + 0.3 + Math.random() * 1.8, pos.z + r(1.1), dirX * carry * 0.6 + r(5), 1 + Math.random() * 3, dirZ * carry * 0.6 + r(5), this.snowSpray);
    }
    for (let n = 0; n < 14; n++) {
      if (!this.chance(1)) continue;
      this.smoke.emit(pos.x + r(1.4), pos.y + 0.6 + Math.random() * 1.6, pos.z + r(1.4), dirX * carry * 0.35 + r(3), 0.6 + Math.random() * 1.2, dirZ * carry * 0.35 + r(3), this.snowPowder);
    }
  }

  coinSparkle(pos: THREE.Vector3): void {
    for (let k = 0; k < 14; k++) {
      const a = Math.random() * Math.PI * 2;
      this.glow.emit(pos.x, pos.y, pos.z, Math.cos(a) * 4, Math.random() * 4, Math.sin(a) * 4, SPARKLE);
    }
  }

  dispose(): void {
    this.smoke.dispose();
    this.glow.dispose();
    this.debris.dispose();
    this.snowLumps.dispose();
    this.sparks.dispose();
    for (const p of this.trails) for (const t of p) t.dispose();
    this.marks.dispose();
  }
}
