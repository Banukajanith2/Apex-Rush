import * as THREE from 'three';
import { sunOnCars } from './spotPatch';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { CarId, WheelSetup } from '@apex/shared';
import type { CarFactory, CarModel } from './carFactory';
import { flameClock } from './nitroFlame';

/**
 * The multiplayer lobby stage (user: "like the garage, 3 cars instead of 1, a different background; each car on its
 * own disc, not rotating, parked facing forward at different angles"). A dark launch stage: a curved LED wall behind,
 * a glossy black floor, a lighting truss, and three static plates whose edge lights take each racer's paint. A car
 * that changes drops onto its plate with the garage's bounce.
 */

/** Top of a plate: the car stands here. */
const DECK = 0.05;
const PLATE_R = 2.45;

/** One place in the lineup: position on the floor and the way the nose points (0 = straight at the camera). */
export interface LineupSpot {
  x: number;
  z: number;
  /** Radians; positive turns the nose towards screen right. */
  yaw: number;
}

export interface Lineup {
  name: string;
  /** Left, centre, right. */
  spots: [LineupSpot, LineupSpot, LineupSpot];
}

/** The lineups the host chooses from (lobby setting `lineup`). Side plates touch the middle one (centres 2 x PLATE_R apart). */
export const LINEUPS: Lineup[] = [
  {
    // Side cars a little back and turned in, noses towards the middle: an arrowhead aimed at the camera (brought
    // forward from 2.6 m behind, user).
    name: 'Showdown',
    spots: [{ x: -4.77, z: -0.9, yaw: 0.5 }, { x: 0, z: 0.4, yaw: 0 }, { x: 4.77, z: -0.9, yaw: -0.5 }],
  },
  {
    // All three turned the same way, side by side on one line (user: not stepped back). Turned the same *as seen*:
    // the camera (x 0, z 12.5) looks at the side cars from 0.36 rad off straight ahead, so with one world yaw the
    // right car looked more side-on and the left one more head-on (user). Each side car is corrected by that angle.
    name: 'Echelon',
    spots: [{ x: -4.94, z: -0.6, yaw: 0.98 }, { x: 0, z: -0.6, yaw: 0.62 }, { x: 4.94, z: -0.6, yaw: 0.26 }],
  },
];

/** What a place shows: a car and its look, or nothing (an empty plate). */
export interface StageCar {
  carId: CarId;
  color: number;
  vinyl: number;
  nitro: number;
  wheels?: WheelSetup;
}

const lookKey = (c: StageCar | null): string => (c ? `${c.carId}|${c.vinyl}|${c.nitro}|${JSON.stringify(c.wheels ?? null)}` : '');

/** Glossy floor reflection (as the garage's): blurred, fresnel-weighted, faded away from the lineup. */
const FLOOR_SHADER = {
  name: 'LobbyFloorReflection',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    strength: { value: 0.42 },
    texel: { value: new THREE.Vector2(1 / 512, 1 / 512) },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vWorld = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float strength;
    uniform vec2 texel;
    varying vec4 vUv;
    varying vec3 vWorld;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec2 uv = vUv.xy / vUv.w;
      vec3 c = texture2D(tDiffuse, uv).rgb * 0.2;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.785398;
        c += texture2D(tDiffuse, uv + vec2(cos(a), sin(a)) * texel * 2.2).rgb * 0.1;
      }
      c = c / (1.0 + dot(c, vec3(0.3, 0.5, 0.2)) * 0.7);
      vec3 toCam = normalize(cameraPosition - vWorld);
      float fres = 0.3 + 0.7 * pow(1.0 - clamp(toCam.y, 0.0, 1.0), 3.0);
      float fade = 1.0 - smoothstep(9.0, 17.0, length((vWorld.xz - vec2(0.0, -1.0)) * vec2(0.8, 1.2)));
      gl_FragColor = vec4(c * color * strength * fres * fade, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/**
 * The LED wall: a curved screen of dots. Slow diagonal light bands in deep blue and violet with a warm amber sweep
 * now and then, a faint horizon line, and the dot grid itself. Kept dark so the cars stand out against it.
 */
function ledWallMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float time;
      varying vec2 vUv;
      void main() {
        // Dot grid: 360 x 64 LEDs over the wall.
        vec2 g = vUv * vec2(360.0, 64.0);
        vec2 f = fract(g) - 0.5;
        float dot = smoothstep(0.42, 0.18, length(f));
        vec2 cell = (floor(g) + 0.5) / vec2(360.0, 64.0);
        float x = cell.x * 6.0;
        float y = cell.y;
        // Diagonal bands drifting sideways.
        float b1 = 0.5 + 0.5 * sin(x * 3.1 - y * 4.0 + time * 0.35);
        float b2 = 0.5 + 0.5 * sin(x * 1.7 + y * 2.6 - time * 0.22 + 1.3);
        vec3 col = mix(vec3(0.02, 0.05, 0.16), vec3(0.16, 0.05, 0.28), b2) * (0.35 + 0.65 * b1 * b1);
        // An amber sweep crossing the wall every ~9 s.
        float sweep = fract(time * 0.11);
        float d = abs(cell.x - (sweep * 1.6 - 0.3) - (y - 0.5) * 0.25);
        col += vec3(1.0, 0.55, 0.08) * smoothstep(0.09, 0.0, d) * 0.55;
        // Horizon glow low on the wall and a fade to black at the top.
        col += vec3(0.25, 0.12, 0.05) * smoothstep(0.35, 0.0, y) * 0.5;
        col *= smoothstep(1.0, 0.55, y);
        gl_FragColor = vec4(col * (0.08 + dot * 0.92) * 1.4, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
  });
}

/** Drop-in bounce of one place (as the garage's). */
interface Drop {
  y: number;
  vy: number;
  heave: number;
  heaveV: number;
  pitch: number;
  pitchV: number;
}

class Place {
  readonly group = new THREE.Group();
  model: CarModel | null = null;
  key = '';
  color = -1;
  readonly drop: Drop = { y: 0, vy: 0, heave: 0, heaveV: 0, pitch: 0, pitchV: 0 };
  readonly ring: THREE.MeshBasicMaterial;
  readonly glow: THREE.MeshBasicMaterial;
  readonly spot: THREE.SpotLight;
  /** The ring's colour as it eases to the racer's paint. */
  readonly ringNow = new THREE.Color(0x3a4250);
  readonly ringTo = new THREE.Color(0x3a4250);

  constructor(plateGeo: THREE.BufferGeometry, ringGeo: THREE.BufferGeometry, glowGeo: THREE.BufferGeometry, plateMat: THREE.Material) {
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = DECK / 2;
    plate.receiveShadow = true;
    this.ring = new THREE.MeshBasicMaterial({ color: this.ringNow, toneMapped: false });
    const ring = new THREE.Mesh(ringGeo, this.ring);
    ring.position.y = DECK;
    this.glow = new THREE.MeshBasicMaterial({ color: this.ringNow, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const glow = new THREE.Mesh(glowGeo, this.glow);
    glow.position.y = 0.006;
    glow.renderOrder = 3;
    this.group.add(plate, ring, glow);
    this.spot = new THREE.SpotLight(0xffffff, 26, 18, 0.36, 0.55, 1);
    this.spot.position.set(0, 8.5, 3.2);
    this.spot.target.position.set(0, 0.3, 0);
    this.group.add(this.spot, this.spot.target);
  }
}

export class LobbyScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 200);
  private readonly env: THREE.Texture;
  private readonly places: Place[] = [];
  private readonly disposables: { dispose(): void }[] = [];
  private readonly wall: THREE.ShaderMaterial;
  private readonly reflector: Reflector | null = null;
  private lineup = 0;
  /** The free part of the screen the cars must fit in (fractions: left, top, right, bottom). */
  private frame = { l: 0.05, t: 0.25, r: 0.95, b: 0.72 };
  private frameKey = '';
  private readonly tmp = new THREE.Vector3();

  constructor(renderer: THREE.WebGLRenderer, private readonly factory: CarFactory, reflect: boolean) {
    const s = this.scene;
    s.background = new THREE.Color(0x05060a);
    s.fog = new THREE.Fog(0x05060a, 26, 60);
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    s.environment = this.env;
    s.environmentIntensity = 0.45;

    // Light: a soft key from above the camera (the only shadow), a cool rim from behind, a dim fill.
    const key = new THREE.DirectionalLight(0xfff2e6, 1.25);
    key.position.set(3, 12, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -11;
    key.shadow.camera.right = 11;
    key.shadow.camera.top = 7;
    key.shadow.camera.bottom = -7;
    key.shadow.radius = 4;
    key.shadow.bias = -0.0004;
    const rim = new THREE.DirectionalLight(0x7fb4ff, 1.3);
    rim.position.set(-4, 5, -9);
    const rim2 = new THREE.DirectionalLight(0xc58cff, 0.7);
    rim2.position.set(6, 4, -9);
    const hemi = new THREE.HemisphereLight(0x8090a8, 0x0a0b0e, 0.35);
    s.add(key, rim, rim2, hemi);

    // Floor: near-black polished stone.
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.42, metalness: 0.2 });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64).rotateX(-Math.PI / 2), floorMat);
    floor.receiveShadow = true;
    s.add(floor);
    this.disposables.push(floor.geometry, floorMat);

    // The LED wall: a 150-degree curve behind the lineup, with a dark frame line top and bottom.
    this.wall = ledWallMaterial();
    const wallGeo = new THREE.CylinderGeometry(19, 19, 9, 96, 1, true, Math.PI * 0.5 + Math.PI * 0.08, Math.PI * 0.84);
    const wall = new THREE.Mesh(wallGeo, this.wall);
    wall.position.set(0, 4.5 + 0.35, 4);
    s.add(wall);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.5, metalness: 0.6 });
    for (const y of [0.18, 9.5]) {
      const trim = new THREE.Mesh(new THREE.CylinderGeometry(19.05, 19.05, 0.36, 96, 1, true, Math.PI * 0.5 + Math.PI * 0.08, Math.PI * 0.84), trimMat);
      trim.position.set(0, y, 4);
      trim.material.side = THREE.DoubleSide;
      s.add(trim);
      this.disposables.push(trim.geometry);
    }
    this.disposables.push(wallGeo, this.wall, trimMat);

    // Lighting truss over the stage: two square-section beams with lamp heads.
    const truss = new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.45, metalness: 0.8 });
    const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4e0).multiplyScalar(2.4), toneMapped: false });
    const beam = new THREE.BoxGeometry(24, 0.4, 0.4);
    const head = new THREE.CylinderGeometry(0.22, 0.3, 0.5, 16);
    const lens = new THREE.CircleGeometry(0.2, 16).rotateX(Math.PI / 2);
    for (const z of [-3.5, 3.2]) {
      const b = new THREE.Mesh(beam, truss);
      b.position.set(0, 8.9, z);
      s.add(b);
      for (let i = -5; i <= 5; i++) {
        const hd = new THREE.Mesh(head, truss);
        hd.position.set(i * 2.1, 8.5, z);
        const ln = new THREE.Mesh(lens, lampMat);
        ln.position.set(i * 2.1, 8.24, z);
        s.add(hd, ln);
      }
    }
    this.disposables.push(truss, lampMat, beam, head, lens);

    // The three plates: brushed dark metal with a light ring in the racer's paint and a soft glow on the floor.
    const plateGeo = new THREE.CylinderGeometry(PLATE_R, PLATE_R + 0.06, DECK, 96);
    const ringGeo = new THREE.TorusGeometry(PLATE_R + 0.02, 0.028, 6, 128).rotateX(Math.PI / 2);
    const glowGeo = new THREE.RingGeometry(PLATE_R, PLATE_R + 1.1, 96).rotateX(-Math.PI / 2);
    // The glow fades outwards: vertex colours from the inner to the outer edge (additive, so black = nothing).
    const pos = glowGeo.getAttribute('position');
    const col: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getZ(i));
      const k = Math.pow(1 - (r - PLATE_R) / 1.1, 2);
      col.push(k, k, k);
    }
    glowGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.5, metalness: 0.55 });
    this.disposables.push(plateGeo, ringGeo, glowGeo, plateMat);
    for (let i = 0; i < 3; i++) {
      const p = new Place(plateGeo, ringGeo, glowGeo, plateMat);
      p.glow.vertexColors = true;
      s.add(p.group);
      this.places.push(p);
      this.disposables.push(p.ring, p.glow);
    }

    if (reflect) {
      const size = new THREE.Vector2();
      renderer.getDrawingBufferSize(size);
      const rf = new Reflector(new THREE.PlaneGeometry(40, 26), {
        textureWidth: Math.max(256, Math.round(size.x * 0.5)),
        textureHeight: Math.max(256, Math.round(size.y * 0.5)),
        color: 0xffffff,
        clipBias: 0.003,
        multisample: 0,
        shader: FLOOR_SHADER,
      });
      const rm = rf.material as THREE.ShaderMaterial;
      rm.transparent = true;
      rm.depthWrite = false;
      rm.blending = THREE.AdditiveBlending;
      (rm.uniforms.texel!.value as THREE.Vector2).set(1 / (size.x * 0.5), 1 / (size.y * 0.5));
      rf.rotation.x = -Math.PI / 2;
      rf.position.set(0, 0.004, 1);
      rf.renderOrder = 2;
      s.add(rf);
      this.reflector = rf;
      this.disposables.push(rf.geometry, rm, rf.getRenderTarget());
    }

    this.setLineup(0);
    // Close in with a wider lens: the cars fill the stage and the front car stands out.
    this.camera.fov = 38;
    this.camera.position.set(0, 2.5, 12.5);
    this.camera.lookAt(0, 0.75, -0.8);
  }

  get lineupIndex(): number {
    return this.lineup;
  }

  /** Park the cars another way (the host's choice). The cars drop in again in their new places. */
  setLineup(i: number): void {
    if (!LINEUPS[i] || (i === this.lineup && this.frameKey)) return;
    const moved = i !== this.lineup;
    this.lineup = i;
    if (moved) for (const p of this.places) if (p.model) Object.assign(p.drop, { y: 0.34, vy: 0 });
    const l = LINEUPS[i]!;
    l.spots.forEach((sp, k) => {
      const p = this.places[k]!;
      p.group.position.set(sp.x, 0, sp.z);
      p.group.rotation.y = 0;
      if (p.model) p.model.root.rotation.y = Math.PI + sp.yaw;
    });
    this.frameKey = '';
  }

  /**
   * Put a car on place `i` (0 left, 1 centre, 2 right), or clear it. A different car, design, nitro or wheels drops
   * in with a bounce; a paint change only repaints (it eases the ring colour too).
   */
  set(i: number, car: StageCar | null): void {
    const p = this.places[i]!;
    const k = lookKey(car);
    if (k !== p.key) {
      p.key = k;
      if (p.model) {
        p.group.remove(p.model.root);
        p.model.dispose();
        p.model = null;
      }
      if (car) {
        const m = this.factory.create(car.carId, car.color, car.vinyl, car.nitro, car.wheels);
        m.root.position.y = DECK;
        m.root.rotation.y = Math.PI + LINEUPS[this.lineup]!.spots[i]!.yaw;
        m.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) mesh.castShadow = true;
        });
        for (const fl of m.flames) fl.visible = false;
        p.group.add(m.root);
        p.model = m;
        p.color = car.color;
        Object.assign(p.drop, { y: 0.34, vy: 0, heave: 0, heaveV: 0, pitch: 0, pitchV: 0 });
      }
    } else if (car && p.model && car.color !== p.color) {
      p.color = car.color;
      p.model.setColor(car.color);
    }
    p.ringTo.set(car ? car.color : 0x3a4250);
  }

  /**
   * The free screen area for the cars (fractions of the window; the lobby's panels cover the rest). The camera's
   * projection is zoomed and shifted so the whole lineup fits in it.
   */
  setFrame(l: number, t: number, r: number, b: number): void {
    this.frame = { l, t, r, b };
  }

  /** Where a point `up` metres above place `i`'s centre lands on screen (CSS px), or null if the place is empty. */
  anchor(i: number, up: number, out: { x: number; y: number }): boolean {
    const p = this.places[i]!;
    if (!p.model) return false;
    this.tmp.set(0, up, 0).applyMatrix4(p.group.matrixWorld).project(this.camera);
    out.x = (this.tmp.x * 0.5 + 0.5) * window.innerWidth;
    out.y = (-this.tmp.y * 0.5 + 0.5) * window.innerHeight;
    return true;
  }

  private bounce(p: Place, dt: number): void {
    const b = p.drop;
    const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) / (1 / 240)));
    const h = Math.min(dt, 0.1) / n;
    for (let i = 0; i < n; i++) {
      if (b.y > 0 || b.vy > 0) {
        b.vy -= 18 * h;
        b.y += b.vy * h;
        if (b.y <= 0) {
          b.y = 0;
          b.heaveV += b.vy * 0.3;
          b.pitchV += b.vy * 0.12;
          b.vy = b.vy < -0.8 ? -b.vy * 0.22 : 0;
        }
      }
      b.heaveV += (-160 * b.heave - 6 * b.heaveV) * h;
      b.heave += b.heaveV * h;
      b.pitchV += (-110 * b.pitch - 4.5 * b.pitchV) * h;
      b.pitch += b.pitchV * h;
    }
    b.heave = Math.max(-0.09, Math.min(0.06, b.heave));
    if (p.model) {
      p.model.root.position.y = DECK + b.y;
      p.model.body.position.y = b.heave;
      p.model.body.rotation.x = b.pitch;
    }
  }

  /**
   * Fit the lineup into the free frame: project the three plates' footprints (and the cars' height) with no zoom or
   * shift, then zoom and shift the projection (setViewOffset, units of (aspect, 1) as in the garage).
   */
  private fit(): void {
    const cam = this.camera;
    const f = this.frame;
    const key = `${f.l.toFixed(3)}|${f.t.toFixed(3)}|${f.r.toFixed(3)}|${f.b.toFixed(3)}|${cam.aspect.toFixed(4)}|${this.lineup}`;
    if (key === this.frameKey) return;
    this.frameKey = key;
    cam.zoom = 1;
    cam.clearViewOffset();
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const sp of LINEUPS[this.lineup]!.spots) {
      // The car's footprint (about 2.1 x 4.6 m, turned with its yaw), not the plate: plates may run off the frame.
      const c = Math.cos(sp.yaw);
      const sn = Math.sin(sp.yaw);
      for (const [lx, lz] of [[-1.05, -2.3], [1.05, -2.3], [1.05, 2.3], [-1.05, 2.3]] as const) {
        for (const y of [0, 1.35]) {
          this.tmp.set(sp.x + lx * c + lz * sn, y, sp.z - lx * sn + lz * c).project(cam);
          x0 = Math.min(x0, this.tmp.x);
          x1 = Math.max(x1, this.tmp.x);
          y0 = Math.min(y0, this.tmp.y);
          y1 = Math.max(y1, this.tmp.y);
        }
      }
    }
    // Across, the outer plates' edges reach the frame's sides (user: "circles touch the window walls").
    let px0 = Infinity;
    let px1 = -Infinity;
    for (const sp of LINEUPS[this.lineup]!.spots) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        this.tmp.set(sp.x + Math.cos(ang) * PLATE_R, 0, sp.z + Math.sin(ang) * PLATE_R).project(cam);
        px0 = Math.min(px0, this.tmp.x);
        px1 = Math.max(px1, this.tmp.x);
      }
    }
    // Target box in NDC (y up).
    const tx0 = f.l * 2 - 1;
    const tx1 = f.r * 2 - 1;
    const ty0 = 1 - f.b * 2;
    const ty1 = 1 - f.t * 2;
    // Across, centre on the middle plate (the lineup is symmetric about it), not on the cars' outline: turned cars
    // bulge towards where their noses point, and centring on them pushed the Echelon off to one side (user).
    const mid = LINEUPS[this.lineup]!.spots[1]!;
    const pc = this.tmp.set(mid.x, 0, mid.z).project(cam).x;
    const halfX = Math.max(pc - px0, px1 - pc, pc - x0, x1 - pc);
    const z = Math.min((tx1 - tx0) / 2 / halfX, (ty1 - ty0) / (y1 - y0), 2);
    const cx = pc * z;
    const cy = ((y0 + y1) / 2) * z;
    const sx = (cx - (tx0 + tx1) / 2) / 2;
    const sy = ((ty0 + ty1) / 2 - cy) / 2;
    cam.zoom = z;
    const aspect = cam.aspect;
    cam.setViewOffset(aspect, 1, sx * aspect, sy, aspect, 1);
    cam.updateProjectionMatrix();
  }

  update(dt: number, time: number): void {
    flameClock.value = time;
    sunOnCars.value = 1;
    this.wall.uniforms.time!.value = time;
    this.fit();
    const k = Math.min(1, dt * 4);
    for (const p of this.places) {
      this.bounce(p, dt);
      p.ringNow.lerp(p.ringTo, k);
      const pulse = 0.85 + Math.sin(time * 1.7 + p.group.position.x) * 0.15;
      p.ring.color.copy(p.ringNow).multiplyScalar(2.2 * pulse);
      p.glow.color.copy(p.ringNow).multiplyScalar(0.55 * pulse);
      p.spot.intensity = p.model ? 26 : 8;
    }
    this.camera.updateMatrixWorld();
  }

  dispose(): void {
    for (const p of this.places) p.model?.dispose();
    this.env.dispose();
    for (const d of this.disposables) d.dispose();
  }
}
