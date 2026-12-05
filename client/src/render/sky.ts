import * as THREE from 'three';
import type { SkyStyle } from './themes';

/** Gradient sky dome with a sun glow and optional stars. Follows the camera. */
export function createSky(style: SkyStyle): THREE.Group {
  const group = new THREE.Group();
  group.name = 'sky';
  const sunDir = new THREE.Vector3(...style.sunDir).normalize();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      top: { value: new THREE.Color(style.top) },
      horizon: { value: new THREE.Color(style.horizon) },
      bottom: { value: new THREE.Color(style.bottom) },
      sunColor: { value: new THREE.Color(style.sun) },
      sunDir: { value: sunDir },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunColor; uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 col = h > 0.0 ? mix(horizon, top, pow(smoothstep(0.0, 0.75, h), 0.7)) : mix(horizon, bottom, smoothstep(0.0, -0.25, h));
        float sd = max(dot(normalize(vDir), sunDir), 0.0);
        col += sunColor * (pow(sd, 900.0) * 3.0 + pow(sd, 12.0) * 0.28);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  group.add(dome);

  if (style.stars) {
    const n = 1400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const y = Math.abs(u) * 0.95 + 0.05;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * r * 3800, y * 3800, Math.sin(th) * r * 3800], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
    stars.frustumCulled = false;
    group.add(stars);
  }
  return group;
}

export interface Lighting {
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  sunOffset: THREE.Vector3;
  follow(target: THREE.Vector3): void;
}

export function createLighting(style: SkyStyle, scene: THREE.Scene, shadowSize: number): Lighting {
  const hemi = new THREE.HemisphereLight(style.hemiSky, style.hemiGround, style.hemiIntensity);
  const sun = new THREE.DirectionalLight(style.sun, style.sunIntensity);
  const sunOffset = new THREE.Vector3(...style.sunDir).normalize().multiplyScalar(80);
  if (shadowSize > 0) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    const cam = sun.shadow.camera;
    cam.left = -28;
    cam.right = 28;
    cam.top = 28;
    cam.bottom = -28;
    cam.near = 10;
    cam.far = 200;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
  }
  scene.add(hemi, sun, sun.target);
  return {
    hemi,
    sun,
    sunOffset,
    follow(target: THREE.Vector3) {
      sun.position.copy(target).add(sunOffset);
      sun.target.position.copy(target);
    },
  };
}
