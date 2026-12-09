import * as THREE from 'three';
import { flameClock } from './nitroFlame';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { CarId, WheelSetup } from '@apex/shared';
import type { CarFactory, CarModel } from './carFactory';
import { buildGarageRoom, DOOR, type GarageRoom } from './garageRoom';
import { ParticleSystem, type ParticleSpec } from './particles';
import { addSpotLine, sunOnCar, sunOnCars } from './spotPatch';

/** Top of the turntable plate: the car stands here and the floor reflection is taken at this height. */
const DECK = 0.03;
/** Sun spot intensity (no falloff, so it reads like a directional light's). */
const SUN_POWER = 2.0;

/**
 * Glossy floor: the mirrored scene, blurred a little, faded towards the edges and added over the floor (the
 * concrete under it stays as it is). It works like a thin clear coat: strong at grazing angles, faint from above.
 */
const FLOOR_SHADER = {
  name: 'GarageFloorReflection',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    strength: { value: 0.32 },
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
      // A soft 9-tap blur: polished concrete, not a mirror.
      vec3 c = texture2D(tDiffuse, uv).rgb * 0.2;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.785398;
        c += texture2D(tDiffuse, uv + vec2(cos(a), sin(a)) * texel * 2.6).rgb * 0.1;
      }
      // Soft-clamp hot spots (a sunlit rim seen from below mirrored as a white disc).
      c = c / (1.0 + dot(c, vec3(0.3, 0.5, 0.2)) * 0.8);
      vec3 toCam = normalize(cameraPosition - vWorld);
      float fres = 0.35 + 0.65 * pow(1.0 - clamp(toCam.y, 0.0, 1.0), 3.0);
      float fade = 1.0 - smoothstep(6.0, 12.5, length(vWorld.xz - vec2(-0.4, -1.5)));
      gl_FragColor = vec4(c * color * strength * fres * fade, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Light shafts: a soft additive volume from the door opening, dusty streaks, fading with distance and at its sides. */
function shaftMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, power: { value: 1 }, tint: { value: new THREE.Color(1.0, 0.72, 0.42) } },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      attribute vec3 local;
      varying vec3 vLocal;
      void main() {
        vLocal = local;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time;
      uniform float power;
      uniform vec3 tint;
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vLocal;
      float hash(float n) { return fract(sin(n) * 43758.5453); }
      void main() {
        // vLocal.z: 0 at the door, 1 at the far end; x across the opening (-0.5..0.5); y 1 at the top.
        float along = clamp(vLocal.z, 0.0, 1.0);
        float fade = smoothstep(0.0, 0.06, along) * pow(1.0 - along, 1.6);
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
        // Streaks: bands across the opening that drift slowly.
        float u = vLocal.x * 9.0 + time * 0.05;
        float band = 0.65 + 0.35 * sin(u * 3.1 + sin(u * 1.7 + time * 0.2) * 1.5) * sin(u * 1.3 + 1.0);
        float a = fade * edge * band * 0.1 * power;
        gl_FragColor = vec4(tint * a, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * The evening sun: about 14 degrees up and a little from the right, shining through the opening. Steep enough
 * that its mirror image off the bodywork goes over the camera (a lower sun glared off the roof straight into it),
 * low enough that the beam still reaches the car's wheels and the floor in front of the turntable.
 */
const SUN_DIR = new THREE.Vector3(-0.16, -Math.tan(THREE.MathUtils.degToRad(14)), 1).normalize();
const OPENING = new THREE.Vector3(DOOR.x, DOOR.gap * 0.5, DOOR.z);
const SUN_POS = OPENING.clone().addScaledVector(SUN_DIR, -30);
const SUN_AIM = OPENING.clone().addScaledVector(SUN_DIR, 10);

/** Where a sun ray entering the opening at (x, y) on the wall lands on the floor. */
function rayToFloor(x: number, y: number): THREE.Vector3 {
  const t = y / -SUN_DIR.y;
  return new THREE.Vector3(x, y, DOOR.z + 0.05).addScaledVector(SUN_DIR, t);
}

/**
 * The sunbeam: a wedge from the door opening down to where its top rays reach the floor. Attribute `local` gives
 * the shader x across the opening (-0.5..0.5) and z along the beam (0 at the door, 1 at the far end).
 */
function shaftGeometry(): THREE.BufferGeometry {
  const x0 = DOOR.x - DOOR.w / 2;
  const x1 = DOOR.x + DOOR.w / 2;
  const top = DOOR.gap - 0.03;
  const A = new THREE.Vector3(x0, 0, DOOR.z + 0.05);
  const B = new THREE.Vector3(x1, 0, DOOR.z + 0.05);
  const C = new THREE.Vector3(x1, top, DOOR.z + 0.05);
  const D = new THREE.Vector3(x0, top, DOOR.z + 0.05);
  const C2 = rayToFloor(x1, top);
  const D2 = rayToFloor(x0, top);
  const pos: number[] = [];
  const loc: number[] = [];
  const tri = (p: THREE.Vector3[], l: number[][]): void => {
    for (let i = 0; i < 3; i++) {
      pos.push(p[i]!.x, p[i]!.y, p[i]!.z);
      loc.push(l[i]![0]!, l[i]![1]!, l[i]![2]!);
    }
  };
  // Slanted top face, then the two side faces.
  tri([D, C, C2], [[-0.5, 1, 0], [0.5, 1, 0], [0.5, 0, 1]]);
  tri([D, C2, D2], [[-0.5, 1, 0], [0.5, 0, 1], [-0.5, 0, 1]]);
  tri([A, D, D2], [[-0.5, 0, 0], [-0.5, 1, 0], [-0.5, 0, 1]]);
  tri([B, C2, C], [[0.5, 0, 0], [0.5, 0, 1], [0.5, 1, 0]]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('local', new THREE.Float32BufferAttribute(loc, 3));
  g.computeVertexNormals();
  return g;
}

/** Dust motes drifting in the sunbeam: tiny additive points, bright only inside the shaft. */
class Motes {
  readonly points: THREE.Points;
  private readonly pos: Float32Array;
  private readonly seed: Float32Array;
  private readonly n = 260;
  constructor() {
    this.pos = new Float32Array(this.n * 3);
    this.seed = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) {
      this.seed[i] = Math.random() * 100;
      this.place(i, Math.random());
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,230,190,1)');
    gr.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(c);
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: 0.035, color: 0xffd9a8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    this.points.frustumCulled = false;
  }
  /** A random point inside the sunbeam, `f` of the way along it. */
  private place(i: number, f: number): void {
    const y = Math.random() * DOOR.gap * (1 - f);
    const p = rayToFloor(DOOR.x + (Math.random() - 0.5) * DOOR.w, DOOR.gap);
    const q = new THREE.Vector3(p.x, 0, DOOR.z).lerp(p, f);
    this.pos[i * 3] = q.x;
    this.pos[i * 3 + 1] = Math.max(0.05, y);
    this.pos[i * 3 + 2] = q.z;
  }
  update(dt: number, time: number): void {
    for (let i = 0; i < this.n; i++) {
      const s = this.seed[i]!;
      this.pos[i * 3] += Math.sin(time * 0.3 + s) * 0.04 * dt;
      this.pos[i * 3 + 1] += (Math.sin(time * 0.21 + s * 1.7) * 0.03 - 0.008) * dt;
      this.pos[i * 3 + 2] += Math.cos(time * 0.17 + s * 2.3) * 0.03 * dt;
      if (this.pos[i * 3 + 1]! < 0.02) this.place(i, Math.random());
    }
    (this.points.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }
  dispose(): void {
    this.points.geometry.dispose();
    const m = this.points.material as THREE.PointsMaterial;
    m.map?.dispose();
    m.dispose();
  }
}

/** Share of the low sun on the car while the garage shows (see tameSunOn). */
const SUN_ON_CAR = 0.22;

/**
 * The clearcoat paint and the glass mirrored the low sun into the camera as bloom blobs wherever the curved body
 * caught it. Car materials take only part of the sun; the floor, the room and the light shafts keep all of it.
 */
function tameSunOn(m: THREE.Material): void {
  addSpotLine(m, 'garageSun', 'if ( UNROLLED_LOOP_INDEX == 0 ) directLight.color *= sunOnCar;', { sunOnCar });
}

const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Workshop garage: the room from `garageRoom.ts`, low sun through the door, a glossy floor and a turntable. */
/**
 * The showroom camera's orbit angle round the turntable after `t` seconds. It sways between 0.55 and 1.55 rad (front
 * left of the car to its right side) and back, ~20 s a round trip: a steadily growing angle went round to the back
 * wall and through the tyre rack.
 */
const showroomOrbit = (t: number): number => 1.05 - 0.5 * Math.cos(t * 0.32);
/** How far the car's nose turns off the camera line in the showroom (a three-quarter view). */
const SHOWROOM_TURN = -0.62;

export class GarageScene {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 200);
  private model: CarModel | null = null;
  private readonly turntable = new THREE.Group();
  private angle = 0.6;
  private dragging = false;
  private lastX = 0;
  private spin = 0;
  private readonly env: THREE.Texture;
  private readonly ringMat: THREE.MeshBasicMaterial;
  private readonly disposables: { dispose(): void }[] = [];
  private readonly room: GarageRoom;
  /** Drop-in bounce when a car appears: the car falls onto the turntable, the body springs and rocks. */
  private readonly drop = { y: 0, vy: 0, heave: 0, heaveV: 0, pitch: 0, pitchV: 0 };
  private readonly reflector: Reflector;
  private readonly shaft: THREE.ShaderMaterial;
  private readonly motes = new Motes();
  /** Tyre-smoke preview: a burnout puff from the rear tyres in the chosen colour. */
  private readonly smoke = new ParticleSystem(500, false);
  private smokeTime = 0;
  private smokeSpec: ParticleSpec = { color: new THREE.Color(0xe8e6f0), life: 1.5, size0: 0.6, size1: 3.0, alpha: 0.3, gravity: -0.6, drag: 1.2 };
  private readonly sun: THREE.SpotLight;
  /** Workshop lights the showroom dims (light, base intensity). */
  private readonly dimmable: [THREE.Light, number][] = [];
  /** Showroom spots that snap on over the car in turn. */
  private readonly spots: THREE.SpotLight[] = [];
  /** Showroom: seconds since it started (-1: off) and the blend in and out (0..1). */
  private showT = -1;
  private showW = 0;
  private readonly homePos = new THREE.Vector3(0.4, 1.75, 8.9);
  private readonly homeLook = new THREE.Vector3(0.4, 0.95, 0);
  /** Camera framing offset (the garage UI lifts the car when the part cards cover the bottom). */
  private lift = 0;
  private liftNow = 0;
  private frameX = 0.5;
  private frameNow = 0.5;
  private frameSet = 0;
  private frameAspect = 0;
  private frameZoom = 1;
  private zoomNow = 1;

  constructor(renderer: THREE.WebGLRenderer, private readonly factory: CarFactory, private readonly canvas: HTMLCanvasElement) {
    const s = this.scene;
    s.background = new THREE.Color(0x0b0e11);
    s.fog = new THREE.Fog(0x0b0e11, 20, 48);
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    pmrem.dispose();
    s.environment = this.env;
    s.environmentIntensity = 0.62;

    const key = new THREE.DirectionalLight(0xfff4ea, 1.7);
    key.position.set(2, 9, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -5;
    key.shadow.camera.right = key.shadow.camera.top = 5;
    key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0x9fd8ff, 1.0);
    rim.position.set(-6, 3, -5);
    const hemi = new THREE.HemisphereLight(0x9aa8b8, 0x15171a, 0.4);
    s.add(key, rim, hemi);
    this.dimmable.push([key, key.intensity], [rim, rim.intensity], [hemi, hemi.intensity]);

    // Low evening sun through the half-open door: a warm spot from outside, shaped by the opening, throwing
    // the car's long shadow towards the camera.
    // No falloff (decay 0): it behaves like sunlight; the wall and the shutter cast its shadow, so it only
    // comes in through the opening.
    this.sun = new THREE.SpotLight(0xffb067, SUN_POWER, 0, 0.17, 0.25, 0);
    this.sun.position.copy(SUN_POS);
    this.sun.target.position.copy(SUN_AIM);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0002;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 2;
    this.sun.shadow.camera.near = 18;
    this.sun.shadow.camera.far = 60;
    s.add(this.sun, this.sun.target);

    // The workshop: floor, walls, props, lamps.
    this.room = buildGarageRoom();
    s.add(this.room.group);

    // Flush turntable: a dark brushed plate with an amber edge light, set into the floor.
    const discMat = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.6, metalness: 0.45 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.34, DECK, 96), discMat);
    disc.position.y = DECK / 2;
    disc.receiveShadow = true;
    this.turntable.add(disc);
    // Concentric brushed rings on the plate.
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x2a2f36 });
    for (const r of [1.2, 2.2]) {
      const ln = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.012, 96).rotateX(-Math.PI / 2), lineMat);
      ln.position.y = DECK + 0.001;
      this.turntable.add(ln);
      this.disposables.push(ln.geometry);
    }
    this.disposables.push(lineMat);
    this.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb21a).multiplyScalar(2.2), toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.33, 0.018, 6, 128).rotateX(Math.PI / 2), this.ringMat);
    ring.position.y = DECK;
    this.turntable.add(ring);
    s.add(this.turntable);
    this.disposables.push(discMat, disc.geometry, ring.geometry, this.ringMat);

    // Glossy floor and plate: one reflection plane just over the plate (2 cm above the concrete: unnoticeable).
    const size = new THREE.Vector2();
    renderer.getDrawingBufferSize(size);
    this.reflector = new Reflector(new THREE.PlaneGeometry(26, 22), {
      textureWidth: Math.max(256, Math.round(size.x * 0.5)),
      textureHeight: Math.max(256, Math.round(size.y * 0.5)),
      color: 0xffffff,
      clipBias: 0.003,
      multisample: 0,
      shader: FLOOR_SHADER,
    });
    const rm = this.reflector.material as THREE.ShaderMaterial;
    rm.transparent = true;
    rm.depthWrite = false;
    rm.blending = THREE.AdditiveBlending;
    (rm.uniforms.texel!.value as THREE.Vector2).set(1 / (size.x * 0.5), 1 / (size.y * 0.5));
    this.reflector.rotation.x = -Math.PI / 2;
    this.reflector.position.set(0, DECK + 0.002, 3);
    this.reflector.renderOrder = 2;
    s.add(this.reflector);
    this.disposables.push(this.reflector.geometry, rm, this.reflector.getRenderTarget());

    // Light shafts and dust in the sunbeam.
    this.shaft = shaftMaterial();
    const shaftGeo = shaftGeometry();
    const shaftMesh = new THREE.Mesh(shaftGeo, this.shaft);
    shaftMesh.renderOrder = 3;
    shaftMesh.frustumCulled = false;
    s.add(shaftMesh, this.motes.points, this.smoke.points);
    this.disposables.push(shaftGeo, this.shaft, this.motes, this.smoke);

    // Softbox strips over the turntable.
    const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.8), toneMapped: false });
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(6, 0.06, 0.3), strip);
      bar.position.set(-0.4, 6.4, -2 + i * 2);
      s.add(bar);
      this.disposables.push(bar.geometry);
    }
    this.disposables.push(strip);

    // Showroom spots: off until a car is bought.
    for (const [x, z] of [[-3.2, 2.6], [2.4, 2.8], [-0.4, -3.4]] as const) {
      const sp = new THREE.SpotLight(0xffffff, 0, 16, 0.42, 0.45, 1);
      sp.position.set(x, 6.6, z);
      sp.target.position.set(-0.4, 0.4, 0);
      s.add(sp, sp.target);
      this.spots.push(sp);
    }

    this.camera.position.copy(this.homePos);
    this.camera.lookAt(this.homeLook);
    this.turntable.position.x = -0.4;

    canvas.addEventListener('pointerdown', this.onDown);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
  }

  private onDown = (e: PointerEvent): void => {
    if (this.showT >= 0) return;
    this.dragging = true;
    this.lastX = e.clientX;
    this.canvas.style.cursor = 'grabbing';
  };
  private onMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.spin = (e.clientX - this.lastX) * 0.01;
    this.angle += this.spin;
    this.lastX = e.clientX;
  };
  private onUp = (): void => {
    if (this.dragging) this.canvas.style.cursor = '';
    this.dragging = false;
  };

  /** Seconds the nitro flames keep burning after a nitro colour is shown. */
  private flameTime = 0;

  show(id: CarId, color: number, vinyl = 0, nitro = 0, wheels?: WheelSetup): void {
    if (this.model) {
      this.turntable.remove(this.model.root);
      this.model.dispose();
    }
    this.model = this.factory.create(id, color, vinyl, nitro, wheels);
    this.flameTime = 0;
    this.model.root.position.y = DECK;
    this.model.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      for (const m of ([] as THREE.Material[]).concat(mesh.material)) tameSunOn(m);
    });
    this.turntable.add(this.model.root);
    Object.assign(this.drop, { y: 0.32, vy: 0, heave: 0, heaveV: 0, pitch: 0, pitchV: 0 });
    this.place();
  }

  /** Steps the drop: gravity on the whole car, then damped springs for body heave and pitch. */
  private bounce(dt: number): void {
    const b = this.drop;
    const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) / (1 / 240)));
    const h = Math.min(dt, 0.1) / n;
    for (let i = 0; i < n; i++) {
      if (b.y > 0 || b.vy > 0) {
        b.vy -= 18 * h;
        b.y += b.vy * h;
        if (b.y <= 0) {
          b.y = 0;
          // The tyres take a little of the hit back; the springs take the rest.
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
    this.place();
  }

  private place(): void {
    if (!this.model) return;
    const b = this.drop;
    this.model.root.position.y = DECK + b.y;
    this.model.body.position.y = b.heave;
    this.model.body.rotation.x = b.pitch;
  }

  setColor(color: number): void {
    this.model?.setColor(color);
  }

  setVinyl(index: number): void {
    this.model?.setVinyl(index);
  }

  setWheels(w: WheelSetup): void {
    this.model?.setWheels(w);
  }

  /** Sets the nitro colour and fires the flames for a moment so it can be seen. */
  showNitro(index: number): void {
    this.model?.setNitro(index);
    this.flameTime = 2.4;
  }

  /** Shows a tyre-smoke colour: the rear wheels spin up and smoke for a moment. */
  smokeBurst(hex: number): void {
    this.smokeSpec = { ...this.smokeSpec, color: new THREE.Color(hex), alpha: hex === 0x2a2a30 ? 0.45 : 0.34 };
    this.smokeTime = 1.5;
  }

  /** Raise the car in the frame (0..1) when the bottom of the screen is covered by the garage cards. */
  setLift(v: number): void {
    this.lift = v;
  }

  /**
   * Where the car's centre should land across the screen (0..1; 0.5 = middle). The garage UI covers the left
   * (car list) and right (info panel) unevenly, so it passes the middle of the free gap; the projection is shifted
   * (`setViewOffset`) rather than the camera moved, so the view angle stays the same. The showroom ignores it.
   */
  setFrameCenter(fx: number, gap = 1): void {
    this.frameX = fx;
    // Narrow gaps (small screens: the panels have minimum widths) zoom out a little so the car fits between them.
    this.frameZoom = THREE.MathUtils.clamp(gap / 0.57, 0.8, 1);
  }

  /** Turn the car to show a part of it (radians on the turntable), e.g. a wheel for the rim options. */
  faceWheel(): void {
    this.spin = 0;
    const target = 1.15;
    const k = Math.round((this.angle - target) / (Math.PI * 2));
    this.angle = target + k * Math.PI * 2;
  }

  /** Showroom shot for a newly bought car: workshop lights dim, spots snap on, the camera circles the car. */
  showroom(on: boolean): void {
    if (on) {
      this.showT = 0;
      this.spin = 0;
      this.dragging = false;
      this.drop.y = 0.5;
      this.drop.vy = 0;
    } else this.showT = -1;
  }

  get inShowroom(): boolean {
    return this.showT >= 0;
  }

  /** Fires `cb` as each showroom spotlight snaps on (index 0..2), for the clunk sounds. */
  onSpot: ((i: number) => void) | null = null;
  private spotsLit = 0;

  private updateShowroom(dt: number): void {
    const on = this.showT >= 0;
    this.showW = THREE.MathUtils.clamp(this.showW + (on ? dt / 1.1 : -dt / 0.8), 0, 1);
    const w = easeInOut(this.showW);
    if (on) this.showT += dt;
    const t = Math.max(0, this.showT);
    // Spots snap on in turn with a short flash, then settle.
    this.spots.forEach((sp, i) => {
      const at = 0.35 + i * 0.45;
      const lit = on && t >= at;
      if (lit && this.spotsLit <= i) {
        this.spotsLit = i + 1;
        this.onSpot?.(i);
      }
      const k = lit ? 1 + Math.max(0, 1 - (t - at) * 3) * 1.4 : 0;
      sp.intensity = THREE.MathUtils.lerp(sp.intensity, 34 * k * (on ? 1 : 0), Math.min(1, dt * (lit ? 30 : 6)));
    });
    if (!on) this.spotsLit = 0;
    for (const [l, base] of this.dimmable) l.intensity = base * (1 - 0.72 * w);
    this.scene.environmentIntensity = 0.62 * (1 - 0.55 * w);
    this.sun.intensity = SUN_POWER * (1 - 0.35 * w);

    // Camera: home (with the UI lift) blended with a slow low orbit around the car.
    this.liftNow += (this.lift - this.liftNow) * Math.min(1, dt * 5);
    const home = this.homePos.clone();
    const look = this.homeLook.clone();
    home.y += this.liftNow * 0.55;
    look.y -= this.liftNow * 0.55;
    if (w > 0) {
      // A slow low arc round the front; the car sits right of centre, leaving the left for its name.
      const a = showroomOrbit(t);
      const r = 8.9 - Math.min(1, t / 5) * 0.6;
      const orbit = new THREE.Vector3(-0.4 + Math.sin(a) * r, 0.9 + Math.sin(t * 0.35) * 0.12, Math.cos(a) * r);
      const right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
      home.lerp(orbit, w);
      look.lerp(new THREE.Vector3(-0.4, 0.55, 0).addScaledVector(right, -1.6), w);
    }
    this.camera.position.copy(home);
    this.camera.lookAt(look);
    // Where the turntable centre lands across the screen without a shift (0..1), then shift the projection by the
    // difference. setViewOffset sets the aspect to fullWidth / fullHeight, so the units are (aspect, 1).
    this.frameNow += (this.frameX - this.frameNow) * Math.min(1, dt * 5);
    this.camera.updateMatrixWorld();
    // The turntable centre at car height (the turntable sits at x = -0.4, under the door).
    const c = this.turntable.position.clone().setY(0.5).applyMatrix4(this.camera.matrixWorldInverse);
    const aspect = this.camera.aspect;
    this.zoomNow += (THREE.MathUtils.lerp(this.frameZoom, 1, w) - this.zoomNow) * Math.min(1, dt * 5);
    const zoomChanged = Math.abs(this.camera.zoom - this.zoomNow) > 1e-4;
    if (zoomChanged) this.camera.zoom = this.zoomNow;
    const ndc = (c.x / -c.z / (Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * aspect)) * this.camera.zoom;
    const shift = ((ndc + 1) / 2 - this.frameNow) * (1 - w);
    if (zoomChanged || Math.abs(shift - this.frameSet) > 1e-4 || aspect !== this.frameAspect) {
      this.frameSet = shift;
      this.frameAspect = aspect;
      if (Math.abs(shift) < 1e-4) this.camera.clearViewOffset();
      else this.camera.setViewOffset(aspect, 1, shift * aspect, 0, aspect, 1);
      this.camera.updateProjectionMatrix();
    }
  }

  update(dt: number, time: number): void {
    flameClock.value = time;
    sunOnCar.value = SUN_ON_CAR;
    sunOnCars.value = 1;
    if (this.model) {
      this.flameTime = Math.max(0, this.flameTime - dt);
      for (const fl of this.model.flames) {
        fl.visible = this.flameTime > 0;
        if (fl.visible) {
          const fade = Math.min(1, this.flameTime / 0.4);
          const breathe = 0.9 + Math.sin(time * 23 + fl.id) * 0.06 + Math.sin(time * 41 + fl.id * 2.1) * 0.04;
          fl.scale.set(fade, fade, breathe * 1.05 * fade);
        }
      }
    }
    if (this.showT >= 0) {
      // Showroom: turn the car so its nose points at the orbiting camera, a three-quarter view (not head-on), whichever
      // way it faced before. Angle 0 shows the tail to a camera on +z, so nose-to-camera is the orbit angle + pi.
      const t = Math.max(0, this.showT);
      const target = showroomOrbit(t) + Math.PI + SHOWROOM_TURN + Math.sin(t * 0.2) * 0.08;
      const diff = Math.atan2(Math.sin(target - this.angle), Math.cos(target - this.angle));
      this.angle += diff * Math.min(1, dt * 2.5);
      this.spin = 0;
    } else if (!this.dragging) {
      this.spin *= Math.exp(-dt * 2);
      this.angle += dt * 0.25 + this.spin;
    }
    this.turntable.rotation.y = this.angle;
    this.bounce(dt);
    const p = 0.85 + Math.sin(time * 1.6) * 0.15;
    const show = easeInOut(this.showW);
    this.ringMat.color.setRGB(2.2 * p + show * 1.2, 1.5 * p + show * 1.1, 0.25 * p + show * 0.9);
    this.shaft.uniforms.time!.value = time;
    this.shaft.uniforms.power!.value = 1 + show * 0.4;
    this.motes.update(dt, time);
    this.smokeTime = Math.max(0, this.smokeTime - dt);
    if (this.model && this.smokeTime > 0) {
      const m = this.model;
      m.root.updateMatrixWorld();
      for (const w of m.wheels.slice(2)) w.rotation.x -= dt * 40;
      const v = new THREE.Vector3();
      for (const c of m.rearContacts) {
        for (let k = 0; k < 1; k++) {
          v.copy(c).applyMatrix4(m.root.matrixWorld);
          this.smoke.emit(v.x + (Math.random() - 0.5) * 0.3, v.y + 0.15, v.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 1.6, 0.5 + Math.random() * 0.8, (Math.random() - 0.5) * 1.6, this.smokeSpec);
        }
      }
    }
    this.smoke.setScale(window.innerHeight, this.camera.fov);
    this.smoke.update(dt);
    this.updateShowroom(dt);
    this.room.update(time);
  }

  dispose(): void {
    this.model?.dispose();
    this.env.dispose();
    this.room.dispose();
    for (const d of this.disposables) d.dispose();
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
}
