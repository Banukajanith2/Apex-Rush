// Renders the facade kit modules (tools/citybake.ts) into PNG tiles for tools/citytex.py. Needs the dev server on :5180.
// Usage: node e2e/citybake.mjs <download folder> <out folder>
// The download folder holds ph/<id>/<id>_1k.gltf (+ .bin, textures/) for the Poly Haven modular facade kits.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [, , src, out] = process.argv;
if (!src || !out) throw new Error('usage: node e2e/citybake.mjs <download folder> <out folder>');
mkdirSync(out, { recursive: true });
const b64 = (p) => readFileSync(p).toString('base64');

// [kit id, wall materials, glass materials, modules [tile name, wall node, extra nodes...]]
const KITS = [
  ['modular_urban_apartments_facade', ['modular_urban_apartments_facade_plaster'], ['modular_urban_apartments_facade_glass'], [
    ['apt-plain', 'wall_standard_standard_01'],
    ['apt-large-1', 'wall_window_centered_large_01', 'window_centered_large_01'],
    ['apt-large-2', 'wall_window_centered_large_02', 'window_centered_large_02'],
    ['apt-large-3', 'wall_window_centered_large_03', 'window_centered_large_03'],
    ['apt-small-1', 'wall_window_centered_small_01', 'window_centered_small_01'],
    ['apt-small-2', 'wall_window_centered_small_02', 'window_centered_small_02'],
    ['apt-small-3', 'wall_window_centered_small_03', 'window_centered_small_03'],
    ['apt-double-1', 'wall_window_centered_double_01', 'window_centered_double_01'],
    ['apt-double-2', 'wall_window_centered_double_02', 'window_centered_double_02'],
    ['apt-double-3', 'wall_window_centered_double_03', 'window_centered_double_03'],
    ['apt-offset-1', 'wall_window_offset_small_01', 'window_offset_small_01'],
    ['apt-offset-3', 'wall_window_offset_small_03', 'window_offset_small_03'],
    ['apt-balcony-1', 'wall_door_window_small_01', 'door_window_small_01'],
    ['apt-balcony-5', 'wall_door_window_small_05', 'door_window_small_05'],
    ['apt-door-large', 'wall_door_centered_large_01', 'door_centered_large_01'],
    ['apt-door-small', 'wall_door_centered_small_01', 'door_centered_small_01'],
  ]],
  ['modular_factory_facade', ['modular_factory_facade_brick'], ['modular_factory_facade_windows_glass'], [
    ['fac-plain', 'wall_standard_standard_01'],
    ['fac-large-1', 'wall_window_centered_large_01', 'window_centered_large_01'],
    ['fac-large-2', 'wall_window_centered_large_02', 'window_centered_large_02'],
    ['fac-medium-1', 'wall_window_centered_medium_01', 'window_centered_medium_01'],
    ['fac-medium-2', 'wall_window_centered_medium_02', 'window_centered_medium_02'],
    ['fac-double-1', 'wall_window_centered_double_01', 'window_centered_double_01'],
    ['fac-double-2', 'wall_window_centered_double_02', 'window_centered_double_02'],
    ['fac-small-1', 'wall_window_centered_small_01', 'window_centered_small_01'],
    ['fac-garage', 'wall_door_garage_door_01', 'door_garage_door_01'],
    ['fac-door', 'wall_door_centered_large_01', 'door_centered_large_01'],
  ]],
];

const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
page.on('pageerror', (e) => console.error(e));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto('http://localhost:5180/tools/citybake.html');
await page.waitForFunction(() => window.cityBakeReady, null, { timeout: 120000 });
const regions = {};
for (const [id, wall, glass, mods] of KITS) {
  const dir = join(src, 'ph', id);
  const files = {};
  for (const f of readdirSync(join(dir, 'textures'))) files[`textures/${f}`] = 'data:image/jpeg;base64,' + b64(join(dir, 'textures', f));
  const kit = { json: readFileSync(join(dir, `${id}_1k.gltf`), 'utf8'), bin: b64(join(dir, `${id}.bin`)), files, wall, glass };
  console.log(id, await page.evaluate((k) => window.cityBake.loadKit(k), kit));
  for (const [name, ...nodes] of mods) {
    const res = await page.evaluate((m) => window.cityBake.module(m), { name, nodes });
    for (const k of ['colour', 'normal', 'mask']) writeFileSync(join(out, `${name}-${k}.png`), Buffer.from(res[k].split(',')[1], 'base64'));
    regions[name] = res.region.map((v) => Math.round(v * 1000) / 1000);
    console.log(' ', name, regions[name].join(' '));
  }
}
writeFileSync(join(out, 'regions.json'), JSON.stringify(regions, null, 1));
await browser.close();
