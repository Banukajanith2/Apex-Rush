// Bakes Frostpeak's village (tools/villagebake.ts) into public/env/winter/village.{json,bin} + v-*.jpg. Needs the dev
// server on :5180. Usage: node e2e/villagebake.mjs <folder with dlV/ and dlF/ from the winter downloads>
// The models (Sketchfab, CC-BY: see CREDITS.md) are served to the page from a local server on :5199.
import { chromium } from 'playwright';
import http from 'node:http';
import { createReadStream, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [src] = process.argv.slice(2);
if (!src) throw new Error('usage: node e2e/villagebake.mjs <winter download folder>');
const srv = http.createServer((q, s) => {
  s.setHeader('Access-Control-Allow-Origin', '*');
  createReadStream(join(src, decodeURIComponent(q.url.slice(1)))).on('error', () => { s.statusCode = 404; s.end(); }).pipe(s);
}).listen(5199);
const url = (f) => 'http://localhost:5199/' + f;
const C = ['wood_White_fence_0', 'wood001_White_fence_0', 'wood002_White_fence_0', 'wood003_White_fence_0', 'wood004_White_fence_0', 'wood005_White_fence_0', 'wood006_White_fence_0'];
/** Snowman: the top hat's brim sits at this share of the height. */
const SM_CUT = 0.775;
const XT = ['Christmas_tree_4_LOD1_Bark_Mat_0', 'Christmas_tree_4_LOD1_Brunches_Mat_0'];
const PIECES = [
  // Houses (iGauravRajput's old rusty-roof houses; base at y = 0, centred; their fronts are set in render/village.ts).
  { name: 'house_d', url: url('dlV/old_rusty_gaurav_d.glb'), tris: 7000, scale: 12, texSize: 1024, tex: 'v-house-d', permissive: false },
  { name: 'house_f', url: url('dlV/old_rusty_gaurav_f.glb'), tris: 6000, scale: 11, texSize: 1024, tex: 'v-house-f', permissive: false },
  { name: 'house_a', url: url('dlV/old_rusty_gaurav_a.glb'), tris: 6000, scale: 11, texSize: 1024, tex: 'v-house-a', permissive: false },
  { name: 'house_b', url: url('dlV/old_rusty_gaurav_b.glb'), tris: 6000, scale: 11, texSize: 1024, tex: 'v-house-b', permissive: false },
  { name: 'house_c', url: url('dlV/old_rusty_gaurav_c.glb'), tris: 6000, scale: 11, texSize: 1024, tex: 'v-house-c', permissive: false },
  // Fences: the long side along x, base at y = 0.
  { name: 'fence_rail', url: url('dlF/fence_trent.glb'), tris: 200, alongX: true, texSize: 512, tex: 'v-fence-rail' },
  { name: 'gateway', url: url('dlF/fencegate_trent.glb'), tris: 400, alongX: true, texSize: 512, tex: 'v-fence-rail' },
  { name: 'fence_split', url: url('dlF/fence_chitts.glb'), tris: 400, nodes: C, alongX: true, texSize: 512, tex: 'v-fence-split' },
  { name: 'gate_post', url: url('dlF/fence_chitts.glb'), tris: 40, nodes: [C[0]], texSize: 512, tex: 'v-fence-split' },
  // A gate leaf: one panel's two rails and its far post, hinged at the near end.
  // Village street lamp (danatomashevych's "Small winter scene": post, glass, wreath; the mailbox and floor not used).
  // All three framed by the post, 4.2 m tall; the wreath is shown with the Christmas decorations.
  { name: 'vlamp', url: url('dlB/winter_scene_lamp.glb'), tris: 2600, nodes: ['Object_9'], frame: ['Object_9'], height: 4.2, texSize: 1024, tex: 'v-lamp', permissive: false },
  { name: 'vlamp_glass', url: url('dlB/winter_scene_lamp.glb'), tris: 300, nodes: ['Object_11'], frame: ['Object_9'], height: 4.2, texSize: 64, tex: 'v-lamp-glass' },
  { name: 'vlamp_wreath', url: url('dlB/winter_scene_lamp.glb'), tris: 1800, nodes: ['Object_3'], frame: ['Object_9'], height: 4.2, texSize: 512, tex: 'v-lamp-wreath' },
  // Snowman (alixor22, one mesh + one texture): body and top hat cut apart at the brim so some can wear a Santa hat
  // (3d-Pauer's, three textured parts) with the decorations. 1.7 m tall with the top hat.
  { name: 'snowman', url: url('dlB/snowman_alixor22.glb'), tris: 3500, frame: ['*'], cut: [0, SM_CUT], height: 1.7, texSize: 1024, tex: 'v-snowman', permissive: false },
  { name: 'snowman_tophat', url: url('dlB/snowman_alixor22.glb'), tris: 500, frame: ['*'], cut: [SM_CUT, 1.01], height: 1.7, texSize: 1024, tex: 'v-snowman', permissive: false },
  { name: 'santa_hat', url: url('dlB/santa_hat_3dpauer.glb'), tris: 900, nodes: ['Object_4'], frame: ['*'], height: 0.5, texSize: 256, tex: 'v-santa-hat' },
  { name: 'santa_fur', url: url('dlB/santa_hat_3dpauer.glb'), tris: 900, nodes: ['Object_6'], frame: ['*'], height: 0.5, texSize: 256, tex: 'v-santa-fur' },
  { name: 'santa_bobble', url: url('dlB/santa_hat_3dpauer.glb'), tris: 80, nodes: ['Object_8'], frame: ['*'], height: 0.5, texSize: 256, tex: 'v-santa-fur' },
  // Yard props (user, 2026-12-11: the houses felt empty). Sketchfab CC-BY: swing set (Mehdi Shahsavan), picnic table
  // (Memorie), park bench (Nikita Filimonov), well (Jose Garcia: six parts with their own textures, framed together),
  // Christmas gifts (Saritasa: each box on its own, shown with the decorations).
  { name: 'swing', url: url('dlY/seesaw_mehdi.glb'), tris: 2500, frame: ['*'], height: 2.3, texSize: 1024, tex: 'v-swing', permissive: false },
  { name: 'picnic', url: url('dlY/bench_memorie.glb'), tris: 300, frame: ['*'], height: 0.78, texSize: 512, tex: 'v-picnic' },
  { name: 'bench', url: url('dlY/bench_ussr_nikita.glb'), tris: 600, frame: ['*'], scale: 1, texSize: 512, tex: 'v-bench' },
  { name: 'well_stone', url: url('dlY/well_jose.glb'), tris: 300, nodes: ['stone_tiles_Stone_tiles_0'], frame: ['*'], height: 2.9, texSize: 512, tex: 'v-well-stone', permissive: false },
  { name: 'well_rim', url: url('dlY/well_jose.glb'), tris: 300, nodes: ['concrete1_concrete_0'], frame: ['*'], height: 2.9, texSize: 512, tex: 'v-well-rim', permissive: false },
  { name: 'well_roof', url: url('dlY/well_jose.glb'), tris: 360, nodes: ['Wood_planks_wood_planks_0'], frame: ['*'], height: 2.9, texSize: 512, tex: 'v-well-roof', permissive: false },
  { name: 'well_wood', url: url('dlY/well_jose.glb'), tris: 700, nodes: ['Wood_wood_0'], frame: ['*'], height: 2.9, texSize: 512, tex: 'v-well-wood', permissive: false },
  { name: 'well_rope', url: url('dlY/well_jose.glb'), tris: 250, nodes: ['rope_Rope_0'], frame: ['*'], height: 2.9, texSize: 512, tex: 'v-well-rope', permissive: false },
  { name: 'well_crank', url: url('dlY/well_jose.glb'), tris: 400, nodes: ['Crank_Crank1_0'], frame: ['*'], height: 2.9, texSize: 512, tex: 'v-well-crank', permissive: false },
  { name: 'gift_1', url: url('dlY/gifts_saritasa.glb'), tris: 300, nodes: ['Christmas_Gift_01_Christmas_Gifts_0'], scale: 1, texSize: 1024, tex: 'v-gifts' },
  { name: 'gift_2', url: url('dlY/gifts_saritasa.glb'), tris: 300, nodes: ['Christmas_Gift_02_Christmas_Gifts_0'], scale: 1, texSize: 1024, tex: 'v-gifts' },
  { name: 'gift_3', url: url('dlY/gifts_saritasa.glb'), tris: 300, nodes: ['Christmas_Gift_03_Christmas_Gifts_0'], scale: 1, texSize: 1024, tex: 'v-gifts' },
  { name: 'gift_4', url: url('dlY/gifts_saritasa.glb'), tris: 300, nodes: ['Christmas_Gift_04_Christmas_Gifts_0'], scale: 1, texSize: 1024, tex: 'v-gifts' },
  // Ground lanterns by the benches (user, 2026-12-11; Sketchfab CC-BY "Lantern" by Boy Best): the iron frame, and the
  // glowing panes as their own piece (lit at dusk and night in village.ts).
  { name: 'lantern', url: url('dlL/lantern_boybest.glb'), tris: 2100, nodes: ['Metal_Metal_Base_0'], frame: ['*'], height: 0.5, texSize: 512, tex: 'v-lantern', permissive: false },
  { name: 'lantern_light', url: url('dlL/lantern_boybest.glb'), tris: 20, nodes: ['Light_Light_Base_0'], frame: ['*'], height: 0.5, texSize: 128, tex: 'v-lantern-light' },
  // Step 10 (user: tronk's Christmas Lights and Jerovdl's wreath along the walls, both Sketchfab CC-BY): one C7 bulb
  // (its glass and its socket, framed together; the string's wire is drawn by roadLights.ts) and the wreath's parts
  // (no textures: roadLights.ts colours each part).
  { name: 'xbulb', url: url('dlD/lights_tronk.glb'), tris: 60, nodes: ['bulb_0_RS_Material_1_0_0'], frame: ['bulb_0_RS_Material_1_0_0', 'bulb_0_RS_Material_1_2_0'], scale: 1, texSize: 64, tex: 'v-xbulb' },
  { name: 'xbulb_cap', url: url('dlD/lights_tronk.glb'), tris: 40, nodes: ['bulb_0_RS_Material_1_2_0'], frame: ['bulb_0_RS_Material_1_0_0', 'bulb_0_RS_Material_1_2_0'], scale: 1, texSize: 64, tex: 'v-xbulb' },
  { name: 'wreath_base', url: url('dlD/wreath_jerovdl.glb'), tris: 150, nodes: ['Object_4'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath' },
  { name: 'wreath_pine1', url: url('dlD/wreath_jerovdl.glb'), tris: 300, nodes: ['Object_5'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath', permissive: true },
  { name: 'wreath_pine2', url: url('dlD/wreath_jerovdl.glb'), tris: 360, nodes: ['Object_6'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath', permissive: true },
  { name: 'wreath_pine3', url: url('dlD/wreath_jerovdl.glb'), tris: 260, nodes: ['Object_7'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath', permissive: true },
  { name: 'wreath_bauble', url: url('dlD/wreath_jerovdl.glb'), tris: 240, nodes: ['Object_8'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath' },
  { name: 'wreath_ribbon', url: url('dlD/wreath_jerovdl.glb'), tris: 200, nodes: ['Object_9'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath' },
  { name: 'wreath_gold', url: url('dlD/wreath_jerovdl.glb'), tris: 200, nodes: ['Object_10'], frame: ['*'], scale: 1, texSize: 64, tex: 'v-wreath' },
  // A yard Christmas tree (LOLIPOP's fir pack, medium tree 1, LOD1): bark and branch cards (alpha kept); snow, baubles,
  // lights and the star are added in render/village.ts.
  { name: 'xtree_bark', url: url('dlB/fir_pack_lolipop.glb'), tris: 1300, nodes: ['Christmas_tree_4_LOD1_Bark_Mat_0'], frame: XT, height: 4.2, texSize: 512, tex: 'v-xtree-bark', permissive: false },
  { name: 'xtree_branch', url: url('dlB/fir_pack_lolipop.glb'), tris: 2700, nodes: ['Christmas_tree_4_LOD1_Brunches_Mat_0'], frame: XT, height: 4.2, texSize: 1024, tex: 'v-xtree-branch', alpha: true, permissive: false },
  { name: 'gate_leaf', url: url('dlF/fence_chitts.glb'), tris: 120, nodes: [C[1], C[2], C[6]], originX: 'min', texSize: 512, tex: 'v-fence-split' },
];
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--js-flags=--max-old-space-size=6144'] });
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on('pageerror', (e) => console.error(e));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto('http://localhost:5180/tools/villagebake.html');
await page.waitForFunction(() => window.villageBakeReady, null, { timeout: 120000 });
const r = await page.evaluate((p) => window.villageBake.bake(p), PIECES);
const out = join(root, 'public', 'env', 'winter');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'village.json'), r.json);
writeFileSync(join(out, 'village.bin'), Buffer.from(r.bin, 'base64'));
for (const [k, v] of Object.entries(r.tex)) writeFileSync(join(out, k + (v.startsWith('data:image/webp') ? '.webp' : '.jpg')), Buffer.from(v.split(',')[1], 'base64'));
console.log(r.info.join('\n'));
console.log('textures', Object.keys(r.tex).join(' '));
await browser.close();
srv.close();
