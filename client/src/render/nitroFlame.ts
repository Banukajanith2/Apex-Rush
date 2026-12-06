import * as THREE from 'three';
import { NITRO_COLORS, cleanNitro } from '@apex/shared';

/**
 * Animated nitro flame: a tapered tube (bulge just behind the nozzle, long tail) drawn with a shader. A white-hot
 * core at the nozzle with faint shock diamonds fades into the nitro colour; noise scrolls down the flame so the
 * tail tears and flickers; the tip wobbles. A soft glow sprite sits on the nozzle so the flame still reads when
 * seen from straight behind (where the tube is nearly edge-on).
 *
 * All flames share one clock (`flameClock`, set once per frame by CarView / the garage).
 */
export const flameClock = { value: 0 };

const LENGTH = 1.9;

function buildGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const bulge = 0.72 + 0.28 * Math.min(1, t / 0.14);
    const r = Math.max(0.006, 0.12 * Math.pow(1 - t, 0.7) * bulge);
    pts.push(new THREE.Vector2(r, t * LENGTH));
  }
  // Lathe around Y (uv.x = around, uv.y = along), then point it backwards (+Z).
  return new THREE.LatheGeometry(pts, 18).rotateX(Math.PI / 2);
}

export const flameGeometry = buildGeometry();

let glowTex: THREE.CanvasTexture | null = null;
function glowTexture(): THREE.CanvasTexture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

const vertex = /* glsl */ `
uniform float uTime;
uniform float uSeed;
varying float vT;
varying float vA;
varying float vFacing;
varying float vSeed;
void main() {
  vT = uv.y;
  vA = uv.x * 6.2831853;
  // Each flame gets its own phase from where it sits (two exhausts on one car must not move in step).
  vSeed = uSeed + modelMatrix[3][0] * 7.3 + modelMatrix[3][2] * 3.1;
  vec3 p = position;
  float w = vT * vT;
  p.x += (sin(uTime * 21.0 + vSeed + vT * 6.0) * 0.05 + sin(uTime * 37.0 + vSeed * 2.0) * 0.022) * w;
  p.y += cos(uTime * 17.0 + vSeed * 1.3 + vT * 5.0) * 0.04 * w;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vec3 nrm = normalize(mat3(modelMatrix) * normal);
  vFacing = abs(dot(nrm, normalize(cameraPosition - wp.xyz)));
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const fragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uCore;
uniform float uTime;
varying float vT;
varying float vA;
varying float vFacing;
varying float vSeed;
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main() {
  float flow = vT * 5.0 - uTime * 16.0 + vSeed;
  vec2 ring = vec2(cos(vA), sin(vA));
  float n = noise(vec3(ring * 1.4, flow)) * 0.62 + noise(vec3(ring * 3.2, flow * 2.3 + 11.0)) * 0.38;
  // Ragged tail: the end of the flame is eaten away by the noise.
  float tail = smoothstep(0.0, 0.6, (1.0 - vT) + (n - 0.5) * 0.55);
  // White-hot near the nozzle, with standing shock diamonds.
  float hot = smoothstep(0.5, 0.0, vT + (n - 0.5) * 0.12);
  float diamonds = mix(1.0, 0.78 + 0.22 * cos(vT * 36.0 - 1.2), hot);
  // Soft sides: brightest where the tube faces the camera.
  float edge = 0.3 + 0.7 * pow(vFacing, 1.4);
  float a = clamp(tail * edge * (0.5 + 0.75 * n) * diamonds, 0.0, 1.0);
  vec3 col = mix(uColor, uCore, hot);
  gl_FragColor = vec4(col, a);
}
`;

export interface FlameSet {
  material: THREE.ShaderMaterial;
  glow: THREE.SpriteMaterial;
  /** Builds one flame (tube plus nozzle glow) for an exhaust. */
  make(): THREE.Mesh;
  setColor(index: number): void;
  dispose(): void;
}

/** One flame material per car (its colour), plus the nozzle glow. */
export function createFlames(index: number): FlameSet {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color() },
      uCore: { value: new THREE.Color() },
      uTime: flameClock,
      uSeed: { value: Math.random() * 100 },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const glow = new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const setColor = (i: number): void => {
    const nc = NITRO_COLORS[cleanNitro(i)]!;
    (material.uniforms.uColor!.value as THREE.Color).setHex(nc.flame).multiplyScalar(nc.glow);
    // The hot core: blue/green/orange go towards white; red gets its own orange-yellow (a white-hot red
    // reads as pink after tone mapping).
    (material.uniforms.uCore!.value as THREE.Color).setHex(nc.inner ?? 0xffffff).lerp(new THREE.Color(nc.core), nc.inner === undefined ? 0.35 : 0).multiplyScalar(nc.inner === undefined ? 1.7 : 1.6);
    glow.color.setHex(nc.flame).multiplyScalar(Math.min(1.6, nc.glow * 0.6));
  };
  setColor(index);
  return {
    material,
    glow,
    make() {
      const f = new THREE.Mesh(flameGeometry, material);
      f.frustumCulled = false;
      const s = new THREE.Sprite(glow);
      s.scale.setScalar(0.62);
      s.position.z = 0.08;
      s.userData.flame = true;
      f.add(s);
      return f;
    },
    setColor,
    dispose() {
      material.dispose();
      glow.dispose();
    },
  };
}
