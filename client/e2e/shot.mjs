// Ad-hoc screenshot helper: node e2e/shot.mjs "<url query>" out.png [seconds] [keys]
import { chromium } from '@playwright/test';
const [, , query = '', out = 'e2e/screenshots/shot.png', secs = '6', keys = ''] = process.argv;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: Number(process.env.W ?? 1280), height: Number(process.env.H ?? 720) } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));
await page.goto('http://localhost:5180/' + query);
for (const k of keys.split(',').filter(Boolean)) await page.keyboard.down(k);
await page.waitForTimeout(Number(secs) * 1000);
await page.screenshot({ path: out });
const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }));
console.log('fps(swiftshader):', fps);
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
