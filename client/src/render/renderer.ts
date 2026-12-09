import * as THREE from 'three';
import { BlendFunction, BloomEffect, Effect, EffectAttribute, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { sunDirection, type Grade, type SkyStyle } from './themes';

export type Quality = 'low' | 'medium' | 'high';

export interface QualityProfile {
  shadowSize: number;
  bloom: boolean;
  particles: number;
  pixelRatio: number;
  msaa: number;
  scenery: number;
  /** Screen-space ambient occlusion (N8AO): 'full', 'half' resolution, or off. */
  ao: 'full' | 'half' | 'off';
}

export const QUALITY: Record<Quality, QualityProfile> = {
  low: { shadowSize: 0, bloom: false, particles: 0.35, pixelRatio: 1, msaa: 0, scenery: 0.5, ao: 'off' },
  medium: { shadowSize: 1024, bloom: true, particles: 0.7, pixelRatio: 1.5, msaa: 0, scenery: 0.8, ao: 'off' },
  high: { shadowSize: 2048, bloom: true, particles: 1, pixelRatio: 2, msaa: 4, scenery: 1, ao: 'full' },
};

const gradeFrag = /* glsl */ `
uniform float saturation;
uniform float contrast;
uniform vec3 shadowTint;
uniform vec3 highTint;
uniform float grain;
uniform float seed;
uniform float blur;
uniform vec2 pan;
uniform vec2 sunUv;
uniform float sunAmt;
uniform float aspect;
uniform float halation;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}


void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb;
  // Motion blur: a zoom blur along the direction of travel (speed, nitro), plus a sideways smear while the camera
  // turns. The middle of the screen, where the car is, stays sharp.
  vec2 dir = uv - vec2(0.5, 0.52);
  float edge = smoothstep(0.08, 0.6, length(dir * vec2(1.2, 1.0)));
  vec2 stepv = (dir * blur * 0.017 + pan) * edge;
  if (dot(stepv, stepv) > 1e-8) {
    // Jittered start per pixel: smooth streaks instead of 12 ghost copies. Red and blue sample a little further
    // out and in than green: a touch of chromatic fringing at the edges at speed.
    float j = hash(uv * 911.0 + seed);
    vec2 ca = dir * blur * edge * 0.004;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      vec2 q = uv - stepv * (float(i) + j);
      acc += vec3(texture2D(inputBuffer, q - ca).r, texture2D(inputBuffer, q).g, texture2D(inputBuffer, q + ca).b);
    }
    c = acc / 12.0;
  }
  // Daytime sun: a small warm glow where the sun is, by how much the camera faces it, dimmed where the sky by the sun
  // is blocked (buildings, mountains, cloud: the luminance of a few samples at the nearest on-screen point).
  if (sunAmt > 0.001) {
    vec2 near = clamp(sunUv, vec2(0.04), vec2(0.96));
    float vis = 0.0;
    for (int k = 0; k < 5; k++) {
      vec2 o = vec2(float(k - 2) * 0.045, abs(float(k - 2)) * -0.03);
      vec3 s = texture2D(inputBuffer, clamp(near + o, 0.0, 1.0)).rgb;
      vis += smoothstep(0.35, 0.8, dot(s, vec3(0.2126, 0.7152, 0.0722)));
    }
    vis /= 5.0;
    vec2 dv = (uv - sunUv) * vec2(aspect, 1.0);
    float d = length(dv);
    // Only a small soft glow around the sun itself, and only while it can be seen (user: the old wide glow and the
    // veil brightened the whole screen). The haze (HazeEffect) does the rest.
    float glow = 0.16 * exp(-d * 5.0) + 0.03 * exp(-d * 1.8);
    vec3 warm = vec3(1.0, 0.9, 0.74);
    vec3 g = warm * glow * sunAmt * vis;
    c = 1.0 - (1.0 - c) * (1.0 - min(g, vec3(0.95)));
  }
  // Halation (film): bright highlights bleed a thin red-orange fringe into their surroundings. 8 fixed taps on two
  // rings (a per-pixel random turn made thin lights speckle); only what is brighter around than here adds, so flat
  // bright areas stay clean.
  if (halation > 0.001) {
    float a0 = 0.3927;
    vec2 rad = vec2(0.0062 / aspect, 0.0062);
    float hal = 0.0;
    for (int k = 0; k < 8; k++) {
      float a = a0 + float(k) * 0.7854;
      vec2 o = vec2(cos(a), sin(a)) * rad * (1.0 + 0.6 * float(k & 1));
      vec3 s = texture2D(inputBuffer, uv + o).rgb;
      hal += smoothstep(0.5, 0.95, dot(s, vec3(0.2126, 0.7152, 0.0722)));
    }
    hal /= 8.0;
    float here = smoothstep(0.5, 0.95, dot(c, vec3(0.2126, 0.7152, 0.0722)));
    c += vec3(1.0, 0.32, 0.1) * max(hal - here, 0.0) * halation;
  }
  // Tunnel vision: the corners darken as the speed builds.
  c *= 1.0 - smoothstep(0.35, 0.95, length(dir * vec2(1.25, 1.0))) * min(blur, 1.4) * 0.32;
  vec3 p = pow(max(c, 0.0), vec3(1.0 / 2.2));
  float l = dot(p, vec3(0.2126, 0.7152, 0.0722));
  p += shadowTint * (1.0 - smoothstep(0.0, 0.55, l)) + highTint * smoothstep(0.45, 1.0, l);
  p = clamp(p, 0.0, 1.0);
  p = mix(p, p * p * (3.0 - 2.0 * p), contrast);
  float l2 = dot(p, vec3(0.2126, 0.7152, 0.0722));
  p = mix(vec3(l2), p, saturation);
  p += (hash(uv * 1733.0 + seed) - 0.5) * grain;
  outputColor = vec4(pow(max(p, 0.0), vec3(2.2)), inputColor.a);
}
`;

const hazeFrag = /* glsl */ `
uniform vec3 hazeColor;
uniform vec3 sunColor;
uniform float hazeAmt;
uniform float density;
uniform vec2 sunUv;
uniform float sunFacing;
uniform float aspect;

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec3 c = inputColor.rgb;
  // The sky keeps its photo: only geometry hazes, by distance, so far hills and mountains melt into the horizon.
  if (depth < 0.99999 && hazeAmt > 0.001) {
    float dist = -getViewZ(depth);
    float h = (1.0 - exp(-dist * density)) * hazeAmt;
    // Warmer towards the sun (light scattered by the haze), never brighter: a bright haze washed far rock to white.
    float sunward = exp(-length((uv - sunUv) * vec2(aspect, 1.0)) * 1.4) * sunFacing;
    vec3 col = mix(hazeColor, hazeColor * sunColor, sunward * 0.6);
    c = mix(c, col, h);
  }
  outputColor = vec4(c, inputColor.a);
}
`;

/**
 * Daytime aerial haze before tone mapping: geometry fades towards the horizon colour with distance (a light, warm
 * veil towards the sun). Cinematic depth instead of glare over the whole frame.
 */
export class HazeEffect extends Effect {
  constructor() {
    super('HazeEffect', hazeFrag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, THREE.Uniform>([
        ['hazeColor', new THREE.Uniform(new THREE.Color())],
        ['sunColor', new THREE.Uniform(new THREE.Color(1.08, 0.94, 0.76))],
        ['hazeAmt', new THREE.Uniform(0)],
        ['density', new THREE.Uniform(0.0026)],
        ['sunUv', new THREE.Uniform(new THREE.Vector2())],
        ['sunFacing', new THREE.Uniform(0)],
        ['aspect', new THREE.Uniform(1)],
      ]),
    });
  }
}

/** Colour grade (split toning, S-curve, saturation), film grain and radial speed blur. */
export class GradeEffect extends Effect {
  constructor() {
    super('GradeEffect', gradeFrag, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, THREE.Uniform>([
        ['saturation', new THREE.Uniform(0.9)],
        ['contrast', new THREE.Uniform(0.25)],
        ['shadowTint', new THREE.Uniform(new THREE.Vector3())],
        ['highTint', new THREE.Uniform(new THREE.Vector3())],
        ['grain', new THREE.Uniform(0.03)],
        ['seed', new THREE.Uniform(0)],
        ['blur', new THREE.Uniform(0)],
        ['pan', new THREE.Uniform(new THREE.Vector2())],
        ['sunUv', new THREE.Uniform(new THREE.Vector2())],
        ['sunAmt', new THREE.Uniform(0)],
        ['aspect', new THREE.Uniform(1)],
        ['halation', new THREE.Uniform(0.3)],
      ]),
    });
  }

  set(g: Grade): void {
    const u = this.uniforms;
    u.get('saturation')!.value = g.saturation;
    u.get('contrast')!.value = g.contrast;
    (u.get('shadowTint')!.value as THREE.Vector3).set(...g.shadowTint);
    (u.get('highTint')!.value as THREE.Vector3).set(...g.highTint);
    u.get('grain')!.value = g.grain;
  }

  override update(_r: THREE.WebGLRenderer, _i: THREE.WebGLRenderTarget, dt?: number): void {
    const s = this.uniforms.get('seed')!;
    s.value = ((s.value as number) + (dt ?? 0.016) * 7.3) % 100;
  }
}

const NEUTRAL: Grade = { saturation: 0.92, contrast: 0.2, shadowTint: [-0.01, 0, 0.015], highTint: [0.02, 0.01, -0.01], grain: 0.025 };

const _fwd = new THREE.Vector3();
const _sun = new THREE.Vector3();

/** Owns the WebGL renderer and the post-processing chain. */
export class GameRenderer {
  readonly renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private grade: GradeEffect | null = null;
  private gradeStyle: Grade = NEUTRAL;
  quality: Quality = 'high';
  profile: QualityProfile = QUALITY.high;
  exposure = 1;
  /** Screen-space smear per tap while the camera turns (set by the race each frame). */
  readonly panBlur = new THREE.Vector2();
  /** 0..1 radial blur amount (speed). */
  speedBlur = 0;
  /** Direction to the sun for the daytime glare (null: no glare, e.g. dusk, night, the garage). */
  private sunDir: THREE.Vector3 | null = null;
  private haze: HazeEffect | null = null;
  /** How far the daytime haze goes at most (far mountains) and its brightness (linear luminance, fog colour's hue). */
  hazeMax = 0.4;
  /** Builds the haze pass (it needs a depth texture). Off: no haze at all, for cost checks. */
  useHaze = true;
  hazeLevel = 0.25;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // The default preset never goes through setQuality (applySettings only calls it on a change).
    this.renderer.shadowMap.enabled = this.profile.shadowSize > 0;
    window.addEventListener('resize', () => this.resize());
  }

  /**
   * The GPU the browser gave us, e.g. "Intel(R) UHD Graphics". A page cannot pick the GPU: on a
   * dual-GPU Windows laptop Chrome and Edge ignore powerPreference and use whatever Windows assigns
   * the browser (tested: always the iGPU), so Settings shows this and how to change it.
   */
  gpuInfo(): { name: string; integrated: boolean } {
    const gl = this.renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const raw = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    // "ANGLE (Intel, Intel(R) UHD Graphics (0x0000A78B) Direct3D11 vs_5_0 ps_5_0, D3D11)" -> "Intel(R) UHD Graphics"
    const angle = /^ANGLE \([^,]+, (.+?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*| OpenGL.*| Metal.*)?(?:, [^,]+)?\)$/i.exec(raw);
    const name = (angle?.[1] ?? raw).trim();
    const integrated = /\b(UHD|HD Graphics|Iris)\b|Intel\(R\) Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics/i.test(name) && !/\bArc\b/i.test(name);
    return { name, integrated };
  }

  setQuality(q: Quality): void {
    this.quality = q;
    this.profile = QUALITY[q];
    this.renderer.shadowMap.enabled = this.profile.shadowSize > 0;
    this.rebuild();
  }

  setView(scene: THREE.Scene, camera: THREE.PerspectiveCamera, grade?: Grade, sky?: SkyStyle): void {
    // Glare by day only (user: "slightly more sun glare or haze at day time, cinematic").
    this.sunDir = sky?.sky && !sky.lampsOn ? new THREE.Vector3(...sunDirection(sky)).normalize() : null;
    this.scene = scene;
    this.camera = camera;
    this.gradeStyle = grade ?? NEUTRAL;
    this.speedBlur = 0;
    this.rebuild();
  }

  private rebuild(): void {
    this.composer?.dispose();
    this.composer = null;
    this.grade = null;
    this.haze = null;
    this.resize();
    if (!this.scene || !this.camera) return;
    const r = this.renderer;
    if (!this.profile.bloom) {
      r.toneMapping = THREE.ACESFilmicToneMapping;
      r.toneMappingExposure = this.exposure;
      return;
    }
    r.toneMapping = THREE.NoToneMapping;
    const composer = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: this.profile.msaa });
    composer.addPass(new RenderPass(this.scene, this.camera));
    if (this.profile.ao !== 'off') {
      // Contact shadows where things meet: under cars, along barriers, between rocks and trees and the ground.
      const ao = new N8AOPostPass(this.scene, this.camera, 1, 1);
      ao.configuration.aoRadius = 2.2;
      ao.configuration.distanceFalloff = 1;
      ao.configuration.intensity = 2.2;
      ao.configuration.gammaCorrection = false;
      // Glass, particles and sprites would be drawn a second time for it: not worth it.
      ao.configuration.transparencyAware = false;
      ao.setQualityMode(this.profile.ao === 'full' ? 'Medium' : 'Low');
      ao.configuration.halfRes = this.profile.ao === 'half';
      composer.addPass(ao);
    }
    const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.95, luminanceSmoothing: 0.3, intensity: 0.9, radius: 0.75 });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    const vignette = new VignetteEffect({ offset: 0.3, darkness: 0.5 });
    if (this.useHaze) {
      this.haze = new HazeEffect();
      composer.addPass(new EffectPass(this.camera, this.haze, bloom, tone, vignette));
    } else composer.addPass(new EffectPass(this.camera, bloom, tone, vignette));
    this.grade = new GradeEffect();
    this.grade.set(this.gradeStyle);
    composer.addPass(new EffectPass(this.camera, this.grade));
    this.composer = composer;
    this.resize();
  }

  resize(): void {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.profile.pixelRatio, 2));
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h, false);
    if (this.camera) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  }

  /**
   * Compile every material in the current scene, hidden ones included (nitro flames, particles, skid
   * marks, ghost). three compiles lazily on first draw, which froze the race for 100-160 ms each time
   * something was first shown. Call once the scene is complete.
   */
  prewarm(): void {
    if (!this.scene || !this.camera) return;
    const hidden: THREE.Object3D[] = [];
    const culled: THREE.Object3D[] = [];
    const textures = new Set<THREE.Texture>();
    this.scene.traverse((o) => {
      // Draw everything once, wherever it is: the shadow pass culls to the 60 m box around the car.
      if (o.frustumCulled) {
        culled.push(o);
        o.frustumCulled = false;
      }
      if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
      const mat = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (mat) for (const m of Array.isArray(mat) ? mat : [mat]) for (const v of Object.values(m)) if (v instanceof THREE.Texture) textures.add(v);
    });
    for (const t of textures) this.renderer.initTexture(t);
    const r = this.renderer;
    // Programs depend on the output colour space: the composer draws into a linear render target,
    // the screen is sRGB. Bind a throwaway target of the same kind so the right variants get built,
    // and render once so the shadow-depth variants compile too.
    const rt = this.composer ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null;
    const prevTarget = r.getRenderTarget();
    r.setRenderTarget(rt);
    r.compile(this.scene, this.camera);
    if (rt) r.render(this.scene, this.camera);
    r.setRenderTarget(prevTarget);
    rt?.dispose();
    // Drivers compile in parallel; the first draw with a program then waits for it (that was the
    // stall, inside getProgramInfoLog). Touch each program now so the wait happens while loading.
    for (const p of r.info.programs ?? []) (p as unknown as { getUniforms(): unknown }).getUniforms();
    for (const o of hidden) o.visible = false;
    for (const o of culled) o.frustumCulled = true;
  }

  /**
   * Compiles one object's materials for `scene`'s lights (a car swapped into the menu background while another scene
   * shows), into the composer's kind of target like prewarm(), so its first draw doesn't stall.
   */
  warmObject(obj: THREE.Object3D, scene: THREE.Scene, camera: THREE.Camera): void {
    const r = this.renderer;
    const rt = this.composer ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null;
    const prevTarget = r.getRenderTarget();
    r.setRenderTarget(rt);
    r.compile(obj, camera, scene);
    r.setRenderTarget(prevTarget);
    rt?.dispose();
    for (const p of r.info.programs ?? []) (p as unknown as { getUniforms(): unknown }).getUniforms();
  }

  render(dt: number): void {
    if (!this.scene || !this.camera) return;
    if (this.grade) {
      this.grade.uniforms.get('blur')!.value = this.speedBlur;
      (this.grade.uniforms.get('pan')!.value as THREE.Vector2).copy(this.panBlur);
      const u = this.grade.uniforms;
      u.get('aspect')!.value = this.camera.aspect;
      let amt = 0;
      if (this.sunDir) {
        const cam = this.camera;
        cam.getWorldDirection(_fwd);
        const facing = _fwd.dot(this.sunDir);
        amt = THREE.MathUtils.smoothstep(facing, 0.05, 0.75);
        if (amt > 0) {
          // Project the sun's direction (unclamped: it is usually above the frame).
          _sun.copy(this.sunDir).transformDirection(cam.matrixWorldInverse);
          const p = _sun.applyMatrix4(cam.projectionMatrix);
          (u.get('sunUv')!.value as THREE.Vector2).set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
        }
      }
      u.get('sunAmt')!.value = amt * 0.8;
      if (this.haze) {
        const hu = this.haze.uniforms;
        const fog = this.scene.fog as THREE.FogExp2 | null;
        // Day only; the colour follows the fog (the photo sky's horizon once it has loaded).
        hu.get('hazeAmt')!.value = this.sunDir && fog ? this.hazeMax : 0;
        if (fog) {
          // Scaled to the same brightness on every track: a pale fog (the canyon) otherwise hazed far rock to white.
          const l = 0.2126 * fog.color.r + 0.7152 * fog.color.g + 0.0722 * fog.color.b;
          (hu.get('hazeColor')!.value as THREE.Color).copy(fog.color).multiplyScalar(THREE.MathUtils.clamp(this.hazeLevel / Math.max(l, 1e-3), 0.4, 1.8));
        }
        hu.get('sunFacing')!.value = amt;
        (hu.get('sunUv')!.value as THREE.Vector2).copy(u.get('sunUv')!.value as THREE.Vector2);
        hu.get('aspect')!.value = this.camera.aspect;
      }
    }
    if (this.composer) this.composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }
}
