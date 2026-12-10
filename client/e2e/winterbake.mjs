// Bakes Frostpeak's tree billboards (tools/winterbake.ts) into public/env/winter/. Needs the dev server on :5180.
// Usage: node e2e/winterbake.mjs <folder with dlB/ and dlV/ from the winter downloads> [survey <out.png>]
// The models (Sketchfab, CC-BY: see CREDITS.md) are served to the page from a local server on :5199.
import { chromium } from 'playwright';
import http from 'node:http';
import { createReadStream, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [src, mode, arg] = process.argv.slice(2);
if (!src) throw new Error('usage: node e2e/winterbake.mjs <winter download folder> [survey <out.png>]');
/** The Snow House pines to use (indices from the survey, tallest first). */
const KAYA = [2, 8, 5];

const srv = http.createServer((q, s) => {
  s.setHeader('Access-Control-Allow-Origin', '*');
  createReadStream(join(src, decodeURIComponent(q.url.slice(1)))).on('error', () => { s.statusCode = 404; s.end(); }).pipe(s);
}).listen(5199);
const url = (f) => 'http://localhost:5199/' + f;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--js-flags=--max-old-space-size=4096'] });
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
page.on('pageerror', (e) => console.error(e));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto('http://localhost:5180/tools/winterbake.html');
await page.waitForFunction(() => window.winterBakeReady, null, { timeout: 120000 });
const data = (u) => Buffer.from(u.split(',')[1], 'base64');
if (mode === 'survey') {
  const r = await page.evaluate((u) => window.winterBake.survey(u), url('dlV/house_snow_kayacutt.glb'));
  console.log(r.list.join('\n'));
  writeFileSync(arg, data(r.sheet));
} else {
  const r = await page.evaluate(([u, k]) => window.winterBake.bake(u, k), [
    { fir: url('dlB/fir_pack_lolipop.glb'), scan: url('dlB/snowy_fir_whitewash.glb'), house: url('dlV/house_snow_kayacutt.glb') },
    KAYA,
  ]);
  const out = join(root, 'public', 'env', 'winter');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'trees.webp'), data(r.color));
  writeFileSync(join(out, 'trees-glow.webp'), data(r.glow));
  console.log(JSON.stringify(r.tiles));
}
await browser.close();
srv.close();
