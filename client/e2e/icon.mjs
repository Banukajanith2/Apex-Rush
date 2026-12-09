// Renders the app icon (tools/icon.html) and writes the PNGs into public/. Needs the dev server on :5180.
// Usage: node e2e/icon.mjs
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 1100 } });
page.on('pageerror', (e) => console.error(e));
await page.goto('http://localhost:5180/tools/icon.html');
await page.waitForFunction(() => window.iconReady, null, { timeout: 120000 });
const pngs = await page.evaluate(() => window.iconPngs());
const names = { 512: 'icon-512.png', 192: 'icon-192.png', 180: 'apple-touch-icon.png', 64: 'favicon-64.png', 32: 'favicon-32.png' };
for (const [size, url] of Object.entries(pngs)) writeFileSync(join(root, 'public', names[size]), Buffer.from(url.split(',')[1], 'base64'));
console.log('wrote', Object.values(names).join(', '));
await browser.close();
