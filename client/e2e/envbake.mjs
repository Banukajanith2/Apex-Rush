// Bakes the environment pack (tools/envbake.ts) into public/env/. Needs the dev server on :5180.
// Usage: node e2e/envbake.mjs <folder with the downloaded Poly Haven assets>
// The folder holds aerial_grass_rock/, cliff_side/, brown_mud_leaves_01/, coast_sand_01/ (1k jpg: Diffuse, nor_gl)
// and rock_moss_set_01/, rock_face_01/ (1k glTF with textures/). Tree textures come from @dgreenheck/ez-tree.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) throw new Error('usage: node e2e/envbake.mjs <asset folder>');
const out = join(root, 'public', 'env');
mkdirSync(out, { recursive: true });
const ez = join(root, '..', 'node_modules', '@dgreenheck', 'ez-tree', 'src', 'lib', 'assets');

const b64 = (p) => readFileSync(p).toString('base64');
const jpg = (p) => 'data:image/jpeg;base64,' + b64(p);

const ground = { grass: 'aerial_grass_rock', cliff: 'cliff_side', forest: 'brown_mud_leaves_01', sand: 'coast_sand_01' };
const images = [];
for (const [k, id] of Object.entries(ground)) {
  images.push({ name: `ground-${k}.jpg`, data: jpg(join(src, id, `${id}_Diffuse_1k.jpg`)), size: 1024, quality: 0.82 });
  images.push({ name: `ground-${k}-n.jpg`, data: jpg(join(src, id, `${id}_nor_gl_1k.jpg`)), size: 1024, quality: 0.86 });
}
images.push({ name: 'rock-moss.jpg', data: jpg(join(src, 'rock_moss_set_01/textures/rock_moss_set_01_diff_1k.jpg')), size: 1024, quality: 0.82 });
images.push({ name: 'rock-moss-n.jpg', data: jpg(join(src, 'rock_moss_set_01/textures/rock_moss_set_01_nor_gl_1k.jpg')), size: 1024, quality: 0.86 });
images.push({ name: 'rock-face.jpg', data: jpg(join(src, 'rock_face_01/textures/rock_face_01_diff_1k.jpg')), size: 1024, quality: 0.82 });
images.push({ name: 'rock-face-n.jpg', data: jpg(join(src, 'rock_face_01/textures/rock_face_01_nor_gl_1k.jpg')), size: 1024, quality: 0.86 });
for (const bark of ['pine', 'birch']) {
  images.push({ name: `bark-${bark}.jpg`, data: jpg(join(ez, 'bark', `${bark}_color_1k.jpg`)), size: 512, quality: 0.82 });
  images.push({ name: `bark-${bark}-n.jpg`, data: jpg(join(ez, 'bark', `${bark}_normal_1k.jpg`)), size: 512, quality: 0.86 });
}
// Leaf cards keep their alpha: copied as they are.
copyFileSync(join(ez, 'leaves', 'pine_color.png'), join(out, 'leaves-pine.png'));
copyFileSync(join(ez, 'leaves', 'aspen_color.png'), join(out, 'leaves-aspen.png'));

const rock = (name, id, tris) => ({ name, json: readFileSync(join(src, id, `${id}.gltf`), 'utf8'), bin: b64(join(src, id, `${id}.bin`)), tris });
const rocks = [rock('rock', 'rock_moss_set_01', [420]), rock('cliff', 'rock_face_01', [1000])];

const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on('pageerror', (e) => console.error(e));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto('http://localhost:5180/tools/envbake.html');
await page.waitForFunction(() => window.envBakeReady, null, { timeout: 120000 });
const res = await page.evaluate((input) => window.envBake(input), { rocks, images });
writeFileSync(join(out, 'env.json'), JSON.stringify(res.manifest));
writeFileSync(join(out, 'env.bin'), Buffer.from(res.bin, 'base64'));
for (const [name, url] of Object.entries(res.files)) writeFileSync(join(out, name), Buffer.from(url.split(',')[1], 'base64'));
console.log(res.log.join('\n'));
console.log('wrote', Object.keys(res.files).length + 2, 'files to public/env');
await browser.close();
