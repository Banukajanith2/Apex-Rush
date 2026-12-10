// Offline bake of Frostpeak Pass's tree billboards (run with `node e2e/winterbake.mjs <winter download folder>`, dev
// server on :5180). Renders snowy firs from three Sketchfab CC-BY models into one 4 x 4 atlas (WebP with alpha) plus a
// glow atlas for the Christmas bulbs:
// - "Realistic fir trees pack" (lolipop): six green firs, snow added on the up-facing branches here.
// - "Snowy fir" (whitewashstudio): one scanned snowy fir, two sides.
// - "Snow House" (kayacutt): its snowy pines, cut out of the merged scene mesh by position, each with and without its
//   string of bulbs (the bulbs are lit only in December in the game).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const TILE = 512;
export const COLS = 4;
export const ROWS = 4;

export interface TileInfo {
  name: string;
  tile: number;
  /** Tile width / tree height (the tile is square; the base sits on its bottom edge). */
  aspect: number;
  /** Has bulbs in the glow atlas. */
  lit: boolean;
}

const load = (url: string): Promise<THREE.Group> => new GLTFLoader().loadAsync(url).then((g) => g.scene);

/** Snow on the up-facing side of the branch cards (the fir pack is green). */
function snowOn(m: THREE.MeshStandardMaterial): void {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <lights_physical_fragment>',
      `{
        float up = inverseTransformDirection(normal, viewMatrix).y;
        float jit = fract(sin(dot(floor(gl_FragCoord.xy / 3.0), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        float sn = smoothstep(-0.15, 0.3, up + jit * 0.4);
        diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.62, 0.7, 0.72), vec3(0.93, 0.95, 0.98), sn * 0.92);
      }
      #include <lights_physical_fragment>`,
    );
  };
  m.needsUpdate = true;
}

class Atlas {
  readonly color = document.createElement('canvas');
  readonly glow = document.createElement('canvas');
  private readonly rc: THREE.WebGLRenderer;
  private readonly rg: THREE.WebGLRenderer;
  private next = 0;
  readonly tiles: TileInfo[] = [];
  constructor() {
    for (const c of [this.color, this.glow]) {
      c.width = TILE * COLS;
      c.height = TILE * ROWS;
    }
    this.rc = new THREE.WebGLRenderer({ canvas: this.color, alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
    this.rg = new THREE.WebGLRenderer({ canvas: this.glow, alpha: false, antialias: true, preserveDrawingBuffer: true });
    for (const r of [this.rc, this.rg]) {
      r.outputColorSpace = THREE.SRGBColorSpace;
      r.autoClear = false;
      r.setScissorTest(true);
    }
    // A dark blue-green fringe: what the alpha edge blends towards when mipmapped.
    this.rc.setClearColor(0x34403c, 0);
    this.rc.clear();
    this.rg.setClearColor(0x000000, 1);
    this.rg.clear();
  }

  /** Renders `root` (a tree standing at its origin, any scale) into the next tile, seen from +z after turning by yaw. */
  add(name: string, root: THREE.Object3D, yaw: number, bulbs: THREE.Object3D | null): void {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xe8eef8, 0x5a6270, 2.0));
    const key = new THREE.DirectionalLight(0xfff4e8, 1.4);
    key.position.set(0.4, 1, 1);
    scene.add(key);
    const holder = new THREE.Group();
    holder.rotation.y = yaw;
    holder.add(root);
    if (bulbs) holder.add(bulbs);
    scene.add(holder);
    holder.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const h = box.max.y - box.min.y;
    const w = Math.max(box.max.x - box.min.x, 0.01);
    const half = Math.max(w / 2, h / 2) * 1.02;
    const cx = (box.max.x + box.min.x) / 2;
    const depth = Math.max(box.max.z - box.min.z, h) * 4;
    const cam = new THREE.OrthographicCamera(-half, half, box.min.y + half * 2, box.min.y, -depth, depth);
    cam.position.set(cx, 0, box.max.z + depth / 2);
    cam.lookAt(cx, 0, box.max.z + depth / 2 - 1);
    const t = this.next++;
    const x = (t % COLS) * TILE;
    // WebGL viewports count from the bottom: row 0 is the top row of the image.
    const y = (ROWS - 1 - Math.floor(t / COLS)) * TILE;
    this.rc.setViewport(x, y, TILE, TILE);
    this.rc.setScissor(x, y, TILE, TILE);
    this.rc.render(scene, cam);
    if (bulbs) {
      // Glow: the bulbs on black, hidden where branches in front cover them.
      const black = new THREE.MeshBasicMaterial({ color: 0 });
      const glowM = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
      const keep = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
      holder.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        keep.set(m, m.material);
        let inBulbs = false;
        for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p === bulbs) inBulbs = true;
        m.material = inBulbs ? glowM : black;
      });
      this.rg.setViewport(x, y, TILE, TILE);
      this.rg.setScissor(x, y, TILE, TILE);
      this.rg.render(scene, cam);
      for (const [m, mat] of keep) m.material = mat;
    }
    this.tiles.push({ name, tile: t, aspect: (half * 2) / h, lit: !!bulbs });
    holder.remove(root);
    if (bulbs) holder.remove(bulbs);
  }
}

/** Triangles of `mesh` (world space) whose centroid's grid cell is in `cells`, as a new mesh with the same material. */
function cutOut(mesh: THREE.Mesh, cells: Set<number>, cell: number, key: (i: number, j: number) => number): THREE.Mesh | null {
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  g.applyMatrix4(mesh.matrixWorld);
  const pos = g.getAttribute('position');
  const keep: number[] = [];
  for (let t = 0; t < pos.count; t += 3) {
    const cx = (pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3;
    const cz = (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3;
    if (cells.has(key(Math.floor(cx / cell), Math.floor(cz / cell)))) keep.push(t);
  }
  if (!keep.length) return null;
  const out = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(g.attributes)) {
    const src = a as THREE.BufferAttribute;
    const arr = new (src.array.constructor as Float32ArrayConstructor)(keep.length * 3 * src.itemSize);
    keep.forEach((t, k) => {
      for (let v = 0; v < 3; v++) for (let c = 0; c < src.itemSize; c++) arr[(k * 3 + v) * src.itemSize + c] = src.array[(t + v) * src.itemSize + c]!;
    });
    out.setAttribute(name, new THREE.BufferAttribute(arr, src.itemSize, src.normalized));
  }
  g.dispose();
  return new THREE.Mesh(out, mesh.material);
}

interface KayaTree {
  cells: Set<number>;
  x: number;
  z: number;
  w: number;
  h: number;
  tris: number;
}

const CELL = 25;
const key = (i: number, j: number): number => (i + 4096) * 8192 + (j + 4096);

/** The Snow House's pines: connected groups of grid cells holding tree triangles (wood_base_0). */
function kayaTrees(scene: THREE.Group): { trees: KayaTree[]; meshes: Record<string, THREE.Mesh> } {
  scene.updateMatrixWorld(true);
  const meshes: Record<string, THREE.Mesh> = {};
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes[o.name] = o as THREE.Mesh;
  });
  const wood = meshes['wood_base_0']!;
  const g = wood.geometry.index ? wood.geometry.toNonIndexed() : wood.geometry.clone();
  g.applyMatrix4(wood.matrixWorld);
  const pos = g.getAttribute('position');
  const count = new Map<number, number>();
  const top = new Map<number, number>();
  const bot = new Map<number, number>();
  for (let t = 0; t < pos.count; t += 3) {
    const cx = (pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2)) / 3;
    const cy = (pos.getY(t) + pos.getY(t + 1) + pos.getY(t + 2)) / 3;
    const cz = (pos.getZ(t) + pos.getZ(t + 1) + pos.getZ(t + 2)) / 3;
    const k = key(Math.floor(cx / CELL), Math.floor(cz / CELL));
    count.set(k, (count.get(k) ?? 0) + 1);
    top.set(k, Math.max(top.get(k) ?? -1e9, cy));
    bot.set(k, Math.min(bot.get(k) ?? 1e9, cy));
  }
  const seen = new Set<number>();
  const trees: KayaTree[] = [];
  for (const k0 of count.keys()) {
    if (seen.has(k0)) continue;
    const cells = new Set<number>();
    const stack = [k0];
    seen.add(k0);
    while (stack.length) {
      const k = stack.pop()!;
      cells.add(k);
      const i = Math.floor(k / 8192) - 4096;
      const j = (k % 8192) - 4096;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = key(i + di!, j + dj!);
        if (count.has(n) && !seen.has(n)) {
          seen.add(n);
          stack.push(n);
        }
      }
    }
    let tris = 0, x = 0, z = 0, lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9;
    for (const k of cells) {
      const n = count.get(k)!;
      tris += n;
      const i = Math.floor(k / 8192) - 4096;
      const j = (k % 8192) - 4096;
      x += (i + 0.5) * CELL * n;
      z += (j + 0.5) * CELL * n;
      x0 = Math.min(x0, i * CELL);
      x1 = Math.max(x1, (i + 1) * CELL);
      lo = Math.min(lo, bot.get(k)!);
      hi = Math.max(hi, top.get(k)!);
    }
    trees.push({ cells, x: x / tris, z: z / tris, w: x1 - x0, h: hi - lo, tris });
  }
  g.dispose();
  trees.sort((a, b) => b.h - a.h);
  return { trees, meshes };
}

/** One Snow House pine moved to the origin: its tree and snow parts, and (separately) its bulbs. */
function kayaTree(t: KayaTree, meshes: Record<string, THREE.Mesh>): { tree: THREE.Group; bulbs: THREE.Group | null } {
  const tree = new THREE.Group();
  for (const n of ['wood_base_0', 'snow_snow_0']) {
    const m = meshes[n] && cutOut(meshes[n], t.cells, CELL, key);
    if (m) tree.add(m);
  }
  const lm = meshes['light_light_0'] && cutOut(meshes['light_light_0'], t.cells, CELL, key);
  const box = new THREE.Box3().setFromObject(tree);
  const shift = new THREE.Vector3(-t.x, -box.min.y, -t.z);
  tree.children.forEach((c) => c.position.copy(shift));
  let bulbs: THREE.Group | null = null;
  if (lm) {
    bulbs = new THREE.Group();
    lm.position.copy(shift);
    // Bulbs as warm yellow-white in the colour picture (by day they read as unlit glass beads).
    lm.material = new THREE.MeshBasicMaterial({ color: 0xffe6a8 });
    bulbs.add(lm);
  }
  return { tree, bulbs };
}

interface Bake {
  /** Lists the Snow House's pines (for picking) and renders a contact sheet of them, numbered left to right. */
  survey(url: string): Promise<{ list: string[]; sheet: string }>;
  bake(urls: { fir: string; scan: string; house: string }, kaya: number[]): Promise<{ color: string; glow: string; tiles: TileInfo[] }>;
}

declare global {
  interface Window {
    winterBake: Bake;
    winterBakeReady: boolean;
  }
}

window.winterBake = {
  async survey(url) {
    const { trees, meshes } = kayaTrees(await load(url));
    const a = new Atlas();
    const list: string[] = [];
    trees.slice(0, 16).forEach((t, i) => {
      const { tree, bulbs } = kayaTree(t, meshes);
      a.add('k' + i, tree, 0, bulbs);
      list.push(`${i}: at ${t.x.toFixed(0)},${t.z.toFixed(0)} w ${t.w.toFixed(0)} h ${t.h.toFixed(0)} tris ${t.tris} bulbs ${bulbs ? 'yes' : 'no'}`);
    });
    return { list, sheet: a.color.toDataURL('image/png') };
  },
  async bake(urls, kaya) {
    const a = new Atlas();
    // Fir pack: LOD0 of trees 1-6 (7-9 are seedlings).
    const fir = await load(urls.fir);
    fir.updateMatrixWorld(true);
    const firs: THREE.Group[] = [];
    for (const n of ['', '_2', '_3', '_4', '_5', '_6']) {
      const g = new THREE.Group();
      let cx = 0, cz = 0;
      for (const part of ['Bark_Mat_0', 'Brunches_Mat_0']) {
        const src = fir.getObjectByName(`Christmas_tree${n}_LOD0_${part}`) as THREE.Mesh | undefined;
        if (!src) throw new Error('fir part missing: ' + n + part);
        const m = new THREE.Mesh(src.geometry.clone().applyMatrix4(src.matrixWorld), (src.material as THREE.MeshStandardMaterial).clone());
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.side = THREE.DoubleSide;
        if (part.startsWith('Brunches')) {
          snowOn(mat);
          m.geometry.computeBoundingBox();
          const b = m.geometry.boundingBox!;
          cx = (b.min.x + b.max.x) / 2;
          cz = (b.min.z + b.max.z) / 2;
        }
        g.add(m);
      }
      g.children.forEach((c) => c.position.set(-cx, 0, -cz));
      firs.push(g);
    }
    firs.forEach((g, i) => a.add('fir' + (i + 1), g, i * 0.9, null));
    // The scanned snowy fir: two sides.
    const scan = await load(urls.scan);
    scan.updateMatrixWorld(true);
    const sb = new THREE.Box3().setFromObject(scan);
    for (const [i, yaw] of [0, 1.9].entries()) {
      const g = new THREE.Group();
      scan.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        // The scan's needles are blue-grey: tinted towards green so it sits with the other firs.
        const mat = (m.material as THREE.MeshStandardMaterial).clone();
        mat.color.set(0x9fb59a);
        const c = new THREE.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld), mat);
        c.position.set(-(sb.min.x + sb.max.x) / 2, -sb.min.y, -(sb.min.z + sb.max.z) / 2);
        g.add(c);
      });
      a.add('scan' + (i + 1), g, yaw, null);
    }
    // Snow House pines: plain, then with bulbs.
    const { trees, meshes } = kayaTrees(await load(urls.house));
    for (const i of kaya) {
      const { tree, bulbs } = kayaTree(trees[i]!, meshes);
      a.add('pine' + i, tree, 0.4, null);
      if (bulbs) a.add('pine' + i + 'lit', kayaTree(trees[i]!, meshes).tree, 0.4, bulbs);
    }
    return { color: a.color.toDataURL('image/webp', 0.9), glow: a.glow.toDataURL('image/webp', 0.85), tiles: a.tiles };
  },
};
window.winterBakeReady = true;
