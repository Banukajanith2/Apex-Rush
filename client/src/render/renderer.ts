import * as THREE from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';

export type Quality = 'low' | 'medium' | 'high';

export interface QualityProfile {
  shadowSize: number;
  bloom: boolean;
  particles: number;
  pixelRatio: number;
  msaa: number;
  scenery: number;
}

export const QUALITY: Record<Quality, QualityProfile> = {
  low: { shadowSize: 0, bloom: false, particles: 0.35, pixelRatio: 1, msaa: 0, scenery: 0.5 },
  medium: { shadowSize: 1024, bloom: true, particles: 0.7, pixelRatio: 1.5, msaa: 0, scenery: 0.8 },
  high: { shadowSize: 2048, bloom: true, particles: 1, pixelRatio: 2, msaa: 4, scenery: 1 },
};

/** Owns the WebGL renderer and the post-processing chain. */
export class GameRenderer {
  readonly renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  quality: Quality = 'high';
  profile: QualityProfile = QUALITY.high;
  exposure = 1;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    window.addEventListener('resize', () => this.resize());
  }

  setQuality(q: Quality): void {
    this.quality = q;
    this.profile = QUALITY[q];
    this.renderer.shadowMap.enabled = this.profile.shadowSize > 0;
    this.rebuild();
  }

  setView(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    this.scene = scene;
    this.camera = camera;
    this.rebuild();
  }

  private rebuild(): void {
    this.composer?.dispose();
    this.composer = null;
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
    const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, intensity: 1.15, radius: 0.7 });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.42 });
    composer.addPass(new EffectPass(this.camera, bloom, tone, vignette));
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

  render(dt: number): void {
    if (!this.scene || !this.camera) return;
    if (this.composer) this.composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }
}
