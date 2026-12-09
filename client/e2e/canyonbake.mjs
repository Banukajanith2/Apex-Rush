// Bakes the canyon pack (tools/canyonbake.ts) into public/env/canyon/. Needs the dev server on :5180.
// Usage: node e2e/canyonbake.mjs <folder with the downloaded Poly Haven assets>
// The folder holds one sub-folder per asset id: textures as <id>_Diffuse_1k.jpg / <id>_nor_gl_1k.jpg, models as the
// 1k glTF (<id>.gltf, <id>.bin, textures/).
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) throw new Error('usage: node e2e/canyonbake.mjs <asset folder>');
const out = join(root, 'public', 'env', 'canyon');
mkdirSync(out, { recursive: true });

const b64 = (p) => readFileSync(p).toString('base64');
const jpg = (p) => 'data:image/jpeg;base64,' + b64(p);

// Ground layers (1024 px).
const ground = {
  soil: 'red_laterite_soil_stones',
  gravel: 'sandy_gravel_02',
  sand: 'red_sand',
  bed: 'mud_cracked_dry_riverbed_002',
  cliff: 'rock_06',
  cliff2: 'rock_boulder_cracked',
};
const images = [];
for (const [k, id] of Object.entries(ground)) {
  images.push({ name: `ground-${k}.jpg`, data: jpg(join(src, id, `${id}_Diffuse_1k.jpg`)), size: 1024, quality: 0.82 });
  images.push({ name: `ground-${k}-n.jpg`, data: jpg(join(src, id, `${id}_nor_gl_1k.jpg`)), size: k === 'sand' ? 512 : 1024, quality: 0.86 });
}

// Meshes: [pack name, asset id, triangles, texture size, mesh index].
const MESHES = [
  ['cliff_a', 'namaqualand_cliff_01', 1400, 1024],
  ['cliff_b', 'namaqualand_cliff_02', 2000, 1024],
  ['boulder_a', 'namaqualand_boulder_02', 420, 512],
  ['boulder_b', 'namaqualand_boulder_03', 420, 512],
  ['boulder_c', 'namaqualand_boulder_04', 420, 512],
  ['boulder_d', 'namaqualand_boulder_05', 300, 512],
  ['boulder_e', 'namaqualand_boulder_06', 300, 512],
  ['log_a', 'dead_tree_trunk', 500, 512],
  ['log_b', 'dead_tree_trunk_02', 900, 512],
  ['snag', 'dead_quiver_trunk', 500, 512],
  ['stump', 'tree_stump_02', 450, 512],
  ['branches', 'dry_branches_medium_01', 300, 512, 0],
];
const meshes = [];
for (const [name, id, tris, size, mesh] of MESHES) {
  meshes.push({ name, json: readFileSync(join(src, id, `${id}.gltf`), 'utf8'), bin: b64(join(src, id, `${id}.bin`)), tris, mesh });
  images.push({ name: `${name}.jpg`, data: jpg(join(src, id, 'textures', `${id}_diff_1k.jpg`)), size, quality: 0.84 });
  images.push({ name: `${name}-n.jpg`, data: jpg(join(src, id, 'textures', `${id}_nor_gl_1k.jpg`)), size: Math.min(size, 512), quality: 0.86 });
}

// Billboard plants: [asset id, views [tile name, yaw, node]]. The shrub scans hold several plants in a row (one node
// each); the quiver trees are one plant, seen from two sides.
const PLANTS = [
  ['quiver_tree_01', [['quiver1', 0], ['quiver1b', 1.7]]],
  ['quiver_tree_02', [['quiver2', 0], ['quiver2b', 2.2]]],
  ['searsia_burchellii', [['burchA', 0, 0], ['burchB', 0.6, 1], ['burchC', 1.2, 2]]],
  ['searsia_lucida', [['lucidaA', 0, 0], ['lucidaB', 0.8, 1], ['lucidaC', 1.6, 2], ['lucidaD', 2.4, 3]]],
  ['wild_rooibos_bush', [['rooibosA', 0, 0], ['rooibosB', 1.1, 1]]],
];
const plants = [];
for (const [id, views] of PLANTS) {
  const files = {};
  for (const f of readdirSync(join(src, id, 'textures'))) files[`textures/${f}`] = jpg(join(src, id, 'textures', f));
  const a = join(src, id, 'textures', `${id}_alpha_1k.jpg`);
  plants.push({ json: readFileSync(join(src, id, `${id}.gltf`), 'utf8'), bin: b64(join(src, id, `${id}.bin`)), files, views, alpha: existsSync(a) ? jpg(a) : undefined });
}

const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on('pageerror', (e) => console.error(e));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto('http://localhost:5180/tools/canyonbake.html');
await page.waitForFunction(() => window.canyonBakeReady, null, { timeout: 120000 });
await page.evaluate((n) => window.canyonBake.begin(n), PLANTS.reduce((a, p) => a + p[1].length, 0));
for (const m of meshes) console.log(await page.evaluate((m) => window.canyonBake.mesh(m), m));
for (const p of plants) console.log(await page.evaluate((p) => window.canyonBake.plant(p), p));
for (const im of images) {
  const url = await page.evaluate((im) => window.canyonBake.image(im), im);
  writeFileSync(join(out, im.name), Buffer.from(url.split(',')[1], 'base64'));
}
const res = await page.evaluate(() => window.canyonBake.finish());
writeFileSync(join(out, 'plants.webp'), Buffer.from(res.atlas.split(',')[1], 'base64'));
writeFileSync(join(out, 'canyon.json'), JSON.stringify(res.manifest));
writeFileSync(join(out, 'canyon.bin'), Buffer.from(res.bin, 'base64'));
console.log('wrote', images.length + 3, 'files to public/env/canyon');
await browser.close();
