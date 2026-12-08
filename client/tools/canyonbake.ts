// Offline bake for the Sunset canyon (run with `node e2e/canyonbake.mjs <asset folder>`, dev server on :5180).
// - Rocks, cliff pieces and dead wood from Poly Haven (CC0): simplified to a few hundred triangles each.
// - Shrubs and quiver trees from Poly Haven (CC0): rendered from the side into one billboard atlas (WebP with alpha).
// - Textures re-encoded at the size the game needs.
// The game loads the baked pack from public/env/canyon/.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { PackManifest } from '../src/render/envPack';
import { PackWriter, reencode, simplifyRock, toBase64, writeMesh } from './bakeUtil';

type Json = Record<string, unknown>;

interface MeshInput {
  name: string;
  json: string;
  bin: string;
  tris: number;
  /** Which glTF mesh to take (models with several loose pieces). */
  mesh?: number;
}

interface PlantInput {
  json: string;
  bin: string;
  /** Image uri (as in the glTF) -> data URL. */
  files: Record<string, string>;
  /** The scan's alpha mask for its leaf and twig cards (they are alpha-blended over a jpg without alpha). */
  alpha?: string;
  /** One billboard tile per view: [name, yaw in radians, node]. Scans with several plants in a row: one node each. */
  views: [string, number, number?][];
}

const TILE = 512;

async function parseGltf(json: string, bin: string, files: Record<string, string> | null): Promise<THREE.Group> {
  const g = JSON.parse(json) as { buffers: { uri: string }[]; images?: { uri: string }[]; textures?: unknown; materials?: { pbrMetallicRoughness?: Json; normalTexture?: unknown; occlusionTexture?: unknown }[] };
  g.buffers[0]!.uri = 'data:application/octet-stream;base64,' + bin;
  if (files) {
    for (const im of g.images ?? []) im.uri = files[im.uri] ?? im.uri;
  } else {
    // Geometry only: textures are copied separately.
    delete g.images;
    delete g.textures;
    for (const m of g.materials ?? []) {
      delete m.normalTexture;
      delete m.occlusionTexture;
      if (m.pbrMetallicRoughness) {
        delete m.pbrMetallicRoughness['baseColorTexture'];
        delete m.pbrMetallicRoughness['metallicRoughnessTexture'];
      }
    }
  }
  return (await new GLTFLoader().parseAsync(JSON.stringify(g), '')).scene;
}

async function texturesLoaded(root: THREE.Object3D): Promise<void> {
  const pending: { complete?: boolean; naturalWidth?: number; width?: number }[] = [];
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    for (const mm of m ? (Array.isArray(m) ? m : [m]) : []) {
      for (const v of Object.values(mm)) if (v instanceof THREE.Texture && v.image) pending.push(v.image as HTMLImageElement);
    }
  });
  const done = (im: { complete?: boolean; naturalWidth?: number; width?: number }): boolean => (im.complete ?? true) && ((im.naturalWidth ?? im.width ?? 0) > 0);
  for (let i = 0; i < 300 && pending.some((im) => !done(im)); i++) await new Promise((r) => setTimeout(r, 50));
}

/** Billboard atlas: one row of square tiles, filled one plant at a time. */
class PlantAtlas {
  readonly canvas = document.createElement('canvas');
  private readonly r: THREE.WebGLRenderer;
  private next = 0;
  readonly tiles: Record<string, { tile: number; aspect: number }> = {};
  constructor(count: number) {
    this.canvas.width = TILE * count;
    this.canvas.height = TILE;
    this.r = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    // A dull olive-brown fringe: the colour the alpha edge blends towards when mipmapped.
    this.r.setClearColor(0x4a4630, 0);
    this.r.autoClear = false;
    this.r.clear();
  }

  async add(scene: THREE.Object3D, views: [string, number, number?][], alpha: THREE.Texture | null): Promise<void> {
    await texturesLoaded(scene);
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[]) {
        // Leaves are alpha-blended in the scan: cut them out with the mask instead (no sorting, crisp edges).
        if (m.transparent && alpha) {
          m.alphaMap = alpha;
          m.alphaTest = 0.5;
        }
        m.transparent = false;
        m.depthWrite = true;
        m.side = THREE.DoubleSide;
        m.needsUpdate = true;
      }
    });
    const nodes = [...scene.children];
    for (const [name, yaw, node] of views) {
      // One plant of the scan, moved to the origin.
      const root = nodes[node ?? 0]!;
      root.position.set(0, 0, 0);
      const scene = new THREE.Scene();
      // Soft light, mostly from above and the front: the game shades the billboard as a rounded crown on top of this.
      scene.add(new THREE.HemisphereLight(0xf4ecdc, 0x5a4634, 1.9));
      const key = new THREE.DirectionalLight(0xfff0dc, 1.5);
      key.position.set(0.4, 1, 1);
      scene.add(key);
      const holder = new THREE.Group();
      holder.rotation.y = yaw;
      holder.add(root);
      scene.add(holder);
      holder.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(holder);
      const h = box.max.y - box.min.y;
      const w = Math.max(box.max.x - box.min.x, 0.01);
      const half = Math.max(w / 2, h / 2) * 1.02;
      const cx = (box.max.x + box.min.x) / 2;
      const cam = new THREE.OrthographicCamera(-half, half, box.min.y + half * 2, box.min.y, -1000, 1000);
      cam.position.set(cx, 0, 500);
      cam.lookAt(cx, 0, 0);
      const t = this.next++;
      this.r.setViewport(t * TILE, 0, TILE, TILE);
      this.r.setScissor(t * TILE, 0, TILE, TILE);
      this.r.setScissorTest(true);
      this.r.render(scene, cam);
      // The tile is square (2 * half on each side, base at its bottom edge): aspect = tile size / plant height, so a
      // plant drawn h tall is a square quad h * aspect on each side.
      this.tiles[name] = { tile: t, aspect: (half * 2) / h };
      holder.remove(root);
    }
  }

  finish(): string {
    const data = this.canvas.toDataURL('image/webp', 0.9);
    this.r.dispose();
    return data;
  }
}

/** One asset per call (all of them at once was too much for the page): begin, mesh / plant / image, finish. */
interface Bake {
  begin(plantTiles: number): void;
  mesh(m: MeshInput): Promise<string>;
  plant(p: PlantInput): Promise<string>;
  image(im: { name: string; data: string; size: number; quality: number }): Promise<string>;
  finish(): { manifest: PackManifest; bin: string; atlas: string };
}

declare global {
  interface Window {
    canyonBake: Bake;
  }
}

let w = new PackWriter();
let atlas: PlantAtlas | null = null;
let manifest: PackManifest = { meshes: {}, impostors: { tileW: TILE, tileH: TILE, trees: {} } };

window.canyonBake = {
  begin(plantTiles) {
    w = new PackWriter();
    atlas = new PlantAtlas(plantTiles);
    manifest = { meshes: {}, impostors: { tileW: TILE, tileH: TILE, trees: {} } };
  },
  async mesh(m) {
    const scene = await parseGltf(m.json, m.bin, null);
    const meshes: THREE.Mesh[] = [];
    scene.traverse((o) => (o as THREE.Mesh).isMesh && meshes.push(o as THREE.Mesh));
    const src = meshes[m.mesh ?? 0]!;
    const before = (src.geometry.getIndex()?.count ?? 0) / 3;
    const g = await simplifyRock(src, m.tris);
    manifest.meshes[m.name] = writeMesh(w, g);
    const b = g.boundingBox!;
    return `${m.name}: ${before} -> ${g.getIndex()!.count / 3} tris, ${(b.max.x - b.min.x).toFixed(1)} x ${(b.max.y - b.min.y).toFixed(1)} x ${(b.max.z - b.min.z).toFixed(1)} m`;
  },
  async plant(p) {
    let alpha: THREE.Texture | null = null;
    if (p.alpha) {
      alpha = await new THREE.TextureLoader().loadAsync(p.alpha);
      alpha.flipY = false;
    }
    await atlas!.add(await parseGltf(p.json, p.bin, p.files), p.views, alpha);
    return 'plant ' + p.views.map((v) => v[0]).join(', ');
  },
  image(im) {
    return reencode(im.data, im.size, im.quality);
  },
  finish() {
    manifest.impostors.trees = atlas!.tiles;
    return { manifest, bin: toBase64(w.bytes()), atlas: atlas!.finish() };
  },
};
(window as unknown as { canyonBakeReady: boolean }).canyonBakeReady = true;
