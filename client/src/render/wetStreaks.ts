import * as THREE from 'three';

/**
 * Reflections of lights on a wet road: on wet asphalt a lamp shows as a long streak running from the point where it
 * mirrors (between the lamp's foot and the viewer) towards the viewer. Screen-space reflections would cost a full
 * extra pass; this is one instanced, additive quad per light, laid on the road plane in the vertex shader each frame
 * from the camera position, so it follows the view without any CPU work. Cars occlude it through the depth test.
 */
export interface WetLight {
  /** The light itself (lamp head). */
  pos: THREE.Vector3;
  /** Road point under it and the road's normal there (the plane the streak lies on). */
  foot: THREE.Vector3;
  normal: THREE.Vector3;
  color: THREE.Color;
  /** The road there: centre line point, unit right vector and half width (the streak is clipped to the road). */
  center: THREE.Vector3;
  right: THREE.Vector3;
  halfWidth: number;
}

const vert = /* glsl */ `
attribute vec3 lightPos;
attribute vec3 footPos;
attribute vec3 roadN;
attribute vec3 lightCol;
attribute vec4 roadC;
attribute vec2 roadR;
varying vec2 vUv;
varying float vEdge;
varying vec3 vCol;
varying vec3 vWorld;
uniform vec4 shape;
uniform float fadeK;
varying float vFade;
varying vec2 vLocal;

void main() {
  vUv = uv;
  vCol = lightCol;
  float h = max(lightPos.y - footPos.y, 0.5);
  float hc = cameraPosition.y - footPos.y;
  vec2 toCam = cameraPosition.xz - footPos.xz;
  float dist = length(toCam);
  vec2 dir = dist > 0.01 ? toCam / dist : vec2(0.0, 1.0);
  vec2 side = vec2(-dir.y, dir.x);
  // The mirror point: where the line from the camera to the lamp's image under the road meets the road.
  vec2 m = footPos.xz + toCam * (h / (h + max(hc, 0.2)));
  // Longer the flatter the view; it starts a little behind the mirror point and runs mostly towards the viewer.
  // shape: length per metre of distance, max length, base width, width per metre of length.
  float len = clamp(3.0 + dist * shape.x, 3.0, shape.y);
  float along = mix(-0.25, 0.75, uv.y) * len;
  float across = (uv.x - 0.5) * (shape.z + len * shape.w);
  vLocal = vec2(across, along);
  vec2 xz = m + dir * along + side * across;
  // On the road plane through the foot (sloped and banked roads too).
  float y = footPos.y - (roadN.x * (xz.x - footPos.x) + roadN.z * (xz.y - footPos.z)) / max(roadN.y, 0.3) + 0.04;
  vec3 world = vec3(xz.x, y, xz.y);
  vWorld = world;
  // Signed distance inside the road edge (bends curve away over a streak's length; a margin covers it).
  vEdge = roadC.w - abs(dot(world.xz - roadC.xz, roadR));
  // Gone when the camera is below the light's plane or right under it, faded with distance.
  vFade = step(0.2, hc) * smoothstep(2.0, 8.0, dist) * exp(-dist * fadeK);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;

const frag = /* glsl */ `
uniform float strength;
uniform float water;
uniform float time;
varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vCol;
varying vec3 vWorld;
varying float vFade;
varying float vEdge;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  float x = abs(vUv.x - 0.5) * 2.0;
  // Bright core near the mirror point, a long soft tail towards the viewer.
  float core = exp(-pow((vUv.y - 0.25) * 5.0, 2.0));
  float tail = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.4, 0.9, vUv.y));
  float profile = exp(-x * x * 6.0) * (0.3 * tail + 0.8 * core);
  // Wet asphalt breaks it up: smooth patches mirror more than the grain around them.
  float n = noise(vWorld.xz * 1.6) * 0.6 + noise(vWorld.xz * 5.0) * 0.4;
  float a = profile * smoothstep(0.25, 0.85, n) * 1.4;
  if (water > 0.5) {
    // Water: the column breaks into ripple bars across it that drift and flicker; it frays wider towards the viewer.
    // Mostly a function of the distance along the column, barely across it, so the breaks read as horizontal bars.
    float bars = noise(vec2(vLocal.x * 0.12, vLocal.y * 0.8 - time * 1.4)) * 0.7 + noise(vec2(vLocal.x * 0.3 + 7.0, vLocal.y * 2.1 + time * 0.9)) * 0.3;
    bars = smoothstep(0.3, 0.7, bars) * (0.65 + 0.35 * noise(vec2(vLocal.y * 0.13 + time * 0.3, 3.0)));
    float wx = exp(-x * x * (4.0 - 2.5 * vUv.y));
    a = wx * (0.25 * tail + 0.9 * core + 0.35 * smoothstep(0.1, 0.7, vUv.y)) * bars * 1.6;
  }
  a *= vFade * strength * smoothstep(0.3, 1.2, vEdge);
  gl_FragColor = vec4(vCol * a, 1.0);
}`;

/** Streak shapes: on the wet road, and long shimmering columns on open water. */
export interface StreakStyle {
  strength: number;
  /** Length per metre of viewing distance, max length, base width, width per metre of length, fade per metre. */
  lenK: number;
  lenMax: number;
  width: number;
  widthK: number;
  fadeK: number;
  water: boolean;
}
export const ROAD_STREAKS: StreakStyle = { strength: 0.7, lenK: 0.28, lenMax: 26, width: 0.6, widthK: 0.012, fadeK: 0.006, water: false };
export const WATER_STREAKS: StreakStyle = { strength: 0.9, lenK: 0.45, lenMax: 170, width: 1.6, widthK: 0.03, fadeK: 0.0028, water: true };

export function addWetStreaks(scene: THREE.Scene, lights: WetLight[], style: StreakStyle = ROAD_STREAKS): { dispose(): void; update(time: number): void } {
  const quad = new THREE.PlaneGeometry(1, 1, 1, 6);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = quad.index;
  geo.setAttribute('position', quad.getAttribute('position'));
  geo.setAttribute('uv', quad.getAttribute('uv'));
  const n = lights.length;
  const lp = new Float32Array(n * 3);
  const fp = new Float32Array(n * 3);
  const rn = new Float32Array(n * 3);
  const lc = new Float32Array(n * 3);
  const rc = new Float32Array(n * 4);
  const rr = new Float32Array(n * 2);
  lights.forEach((l, i) => {
    l.pos.toArray(lp, i * 3);
    l.foot.toArray(fp, i * 3);
    l.normal.toArray(rn, i * 3);
    lc[i * 3] = l.color.r;
    lc[i * 3 + 1] = l.color.g;
    lc[i * 3 + 2] = l.color.b;
    l.center.toArray(rc, i * 4);
    rc[i * 4 + 3] = l.halfWidth;
    const len = Math.hypot(l.right.x, l.right.z) || 1;
    rr[i * 2] = l.right.x / len;
    rr[i * 2 + 1] = l.right.z / len;
  });
  geo.setAttribute('lightPos', new THREE.InstancedBufferAttribute(lp, 3));
  geo.setAttribute('footPos', new THREE.InstancedBufferAttribute(fp, 3));
  geo.setAttribute('roadN', new THREE.InstancedBufferAttribute(rn, 3));
  geo.setAttribute('lightCol', new THREE.InstancedBufferAttribute(lc, 3));
  geo.setAttribute('roadC', new THREE.InstancedBufferAttribute(rc, 4));
  geo.setAttribute('roadR', new THREE.InstancedBufferAttribute(rr, 2));
  geo.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      strength: { value: style.strength },
      shape: { value: new THREE.Vector4(style.lenK, style.lenMax, style.width, style.widthK) },
      fadeK: { value: style.fadeK },
      water: { value: style.water ? 1 : 0 },
      time: { value: 0 },
    },
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  // The quads are placed in the shader: the bounds of the geometry say nothing.
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  scene.add(mesh);
  return {
    update: (time: number) => {
      mat.uniforms['time']!.value = time;
    },
    dispose: () => {
      scene.remove(mesh);
      quad.dispose();
      geo.dispose();
      mat.dispose();
    },
  };
}
