// Bakes Downtown's facade dressing meshes (tools/citydress.ts) into public/env/city/dress.json + dress.bin.
// Needs the dev server on :5180. Usage: node e2e/citydress.mjs <download folder>
// The folder holds ph/<id>/ with the Poly Haven 1k glTF (<id>_1k.gltf + .bin). Textures: tools/citytex.py.
import { chromium } from 'playwright';
import { createReadStream, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) throw new Error('usage: node e2e/citydress.mjs <download folder>');
const out = join(root, 'public', 'env', 'city');
const b64 = (p) => readFileSync(p).toString('base64');
const asset = (id) => {
  const dir = join(src, 'ph', id);
  const files = readdirSync(dir);
  return { json: readFileSync(join(dir, files.find((f) => f.endsWith('.gltf'))), 'utf8'), bin: b64(join(dir, files.find((f) => f.endsWith('.bin')))) };
};

// [pack name, asset id, nodes, materials kept (group order), triangles per group, base the prop at y = 0]
const FE = 'modular_fire_escape';
const MESHES = [
  ['pipe', 'modular_metal_gutter', ['modular_metal_gutter_section'], ['modular_metal_gutter'], 40, true],
  // Plain painted metal: simplified by shape only, painted from a blurred layer (flat uv).
  ['pipe-top', 'modular_metal_gutter', ['modular_metal_gutter_funnel'], ['modular_metal_gutter'], 28, true, [0.5, 0.5]],
  ['pipe-foot', 'modular_metal_gutter', ['modular_metal_gutter_outlet'], ['modular_metal_gutter'], 28, true, [0.5, 0.5]],
  ['fe-platform', FE, ['modular_fire_escape_platform_middle'], ['modular_fire_escape_02'], 160, false, [0.5, 0.5]],
  ['fe-railing', FE, ['modular_fire_escape_railing_middle'], ['modular_fire_escape_01'], 150, false, [0.5, 0.5]],
  ['fe-stairs', FE, ['modular_fire_escape_stairs'], ['modular_fire_escape_01'], 640, false, [0.5, 0.5]],
  ['fe-ladder', FE, ['modular_fire_escape_ladder_bottom'], ['modular_fire_escape_01'], 200, false, [0.5, 0.5]],
  ['camera', 'security_camera_01', ['security_camera_01'], ['security_camera_01', 'security_camera_01_glass'], 120, false],
  ['floodlight', 'security_light', ['security_light', 'security_light_glass'], ['security_light', 'security_light_bulb', 'security_light_glass'], 70, false],
  ['ubox-a', 'utility_box_01', ['utility_box_01_box'], ['utility_box_01'], 160, true],
  ['ubox-b', 'utility_box_02', ['utility_box_02'], ['utility_box_02'], 180, true],
  // Street furniture (step 5): hydrants (the chain is dropped: 14k triangles of thin links), one straight bench
  // with a back from the modular seating kit, a metal bin, a cafe table with two chairs, a potted plant.
  ['hydrant', 'fire_hydrant', ['fire_hydrant', 'fire_hydrant_cap_01', 'fire_hydrant_cap_02', 'fire_hydrant_cap_03'], ['fire_hydrant'], 320, true],
  ['hydrant-aged', 'fire_hydrant', ['fire_hydrant_aged', 'fire_hydrant_cap_01_aged', 'fire_hydrant_cap_02_aged', 'fire_hydrant_cap_03_aged'], ['fire_hydrant_aged'], 320, true],
  // The bench's timber slats (its cast frame stalls the simplifier: the game builds that from painted metal).
  ['bench', 'modular_street_seating', ['seat', 'seat_back'], ['modular_street_seating_timber'], 120, false],
  ['can', 'metal_trash_can', ['metal_trash_can', 'metal_trash_can_lid', 'metal_trash_can_handle_left', 'metal_trash_can_handle_right'], ['metal_trash_can'], 260, true],
  ['can-rust', 'metal_trash_can', ['metal_trash_can_rust', 'metal_trash_can_rust_lid', 'metal_trash_can_rust_handle_left', 'metal_trash_can_rust_handle_right'], ['metal_trash_can_rust'], 260, true],
  ['terrace', 'outdoor_table_chair_set_01', ['outdoor_table_chair_set_01_chair_01', 'outdoor_table_chair_set_01_table', 'outdoor_table_chair_set_01_chair_02'],
    ['outdoor_table_chair_set_01_chair', 'outdoor_table_chair_set_01_table'], [1100, 450], true, [0.5, 0.5]],
  ['plant', 'potted_plant_02', ['potted_plant_02_pot', 'potted_plant_02_leaves'], ['potted_plant_02_pot', 'potted_plant_02_leaves'], [80, 380], false],
  ['plant-dirt', 'potted_plant_02', ['potted_plant_02_dirt'], ['potted_plant_02_pot'], 30, false, [0.5, 0.5]],
  // Tunnel (step 7): the long caged luminaire for the ceiling row (hangs from its origin) and a bulkhead wall lamp.
  ['tunnel-lamp', 'caged_hanging_light', ['caged_hanging_light'], ['caged_hanging_light'], 900, false],
  ['bulkhead', 'industrial_wall_lamp', ['industrial_wall_lamp'], ['industrial_wall_lamp', 'industrial_wall_lamp_glass'], [140, 60], false],
  // Old town (step 8): the heritage lantern on its post (the bulb is dropped: the game lights the glass at night).
  ['lantern', 'street_lamp_01', ['street_lamp_01'], ['street_lamp_01', 'street_lamp_01_glass'], [900, 60], true],
];

const browser = await chromium.launch({ args: ['--mute-audio', '--js-flags=--max-old-space-size=8192', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e));
page.on('console', (m) => (m.type() === 'error' || m.text().startsWith('tree:')) && console.error(m.text()));
page.on('crash', () => console.error('PAGE CRASHED'));
await page.goto('http://localhost:5180/tools/citydress.html');
await page.waitForFunction(() => window.dressBakeReady, null, { timeout: 120000 });
await page.evaluate(() => window.dressBake.begin());
for (const [name, id, nodes, mats, tris, base, flat, flatGroups] of MESHES) {
  console.log(await page.evaluate((m) => window.dressBake.mesh(m), { name, ...asset(id), nodes, mats, tris, base, flat, flatGroups }));
}
// The aircon unit: a 10-triangle box with a picture of the real unit on its front (tools/citytex.py packs the
// pictures as texture layers, from <download folder>/../dress/).
console.log(await page.evaluate(() => window.dressBake.box({ name: 'aircon', w: 0.8, h: 0.5, d: 0.34 })));
const pics = join(src, '..', 'dress');
mkdirSync(pics, { recursive: true });
const ac = asset('exterior_aircon_unit');
const files = {};
const tdir = join(src, 'ph', 'exterior_aircon_unit', 'textures');
for (const f of readdirSync(tdir)) files[`textures/${f}`] = 'data:image/jpeg;base64,' + b64(join(tdir, f));
for (const [file, node] of [['ac-front.png', 'exterior_aircon_unit'], ['ac-front-rust.png', 'exterior_aircon_unit_rusted']]) {
  const url = await page.evaluate((p) => window.dressBake.impostor(p), { ...ac, files, node, size: 512 });
  writeFileSync(join(pics, file), Buffer.from(url.split(',')[1], 'base64'));
}
// Street trees (step 6): the scans (100-200 MB each, too big for evaluate or a route) come from a local server.
const server = createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (rel.includes('..')) return res.writeHead(403).end();
  createReadStream(join(src, 'ph', rel)).on('error', () => res.writeHead(404).end()).pipe(res);
});
await new Promise((r) => server.listen(5199, '127.0.0.1', r));
const TREES = [
  { name: 'tree-a', id: 'tree_small_02', wood: ['tree_small_02_trunk', 'tree_small_02_branches'], leaves: 'tree_small_02_leaves',
    cutBelow: 0, scale: [1.25, 1.4], crownFrom: 2.3, cluster: 0.025, woodTris: 600, barkM: 0.9, spacing: 0.8, card: 1.5, slab: 1.8 },
  { name: 'tree-b', id: 'jacaranda_tree', wood: ['jacaranda_tree_trunk'], leaves: 'jacaranda_tree_leaves',
    cutBelow: 1.5, scale: [0.22, 0.33], crownFrom: 2.6, cluster: 0.12, woodTris: 600, barkM: 0.9, spacing: 0.85, card: 1.6, slab: 4.5 },
];
for (const t of TREES) {
  const r = await page.evaluate((t) => window.dressBake.tree(t), { ...t, url: `http://127.0.0.1:5199/${t.id}/${t.id}_1k.gltf` });
  console.log(r.log);
  writeFileSync(join(pics, `${t.name}-clumps.png`), Buffer.from(r.clumps.split(',')[1], 'base64'));
}
server.close();
const res = await page.evaluate(() => window.dressBake.finish());
writeFileSync(join(out, 'dress.json'), JSON.stringify(res.manifest));
writeFileSync(join(out, 'dress.bin'), Buffer.from(res.bin, 'base64'));
console.log('wrote public/env/city/dress.json + dress.bin');
await browser.close();
