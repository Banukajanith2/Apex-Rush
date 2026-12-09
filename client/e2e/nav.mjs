// node e2e/nav.mjs "<query>" out.png "Enter,wait:500,ArrowDown,..." [preWaitMs]
import { chromium } from '@playwright/test';
const [, , query = '', out = 'e2e/screenshots/nav.png', seq = '', pre = '2500'] = process.argv;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));
await page.goto('http://localhost:5180/' + query);
await page.waitForTimeout(Number(pre));
for (const step of seq.split(',').filter(Boolean)) {
  if (step.startsWith('wait:')) await page.waitForTimeout(Number(step.slice(5)));
  else if (step.startsWith('hold:')) { const [k, ms] = step.slice(5).split('@'); await page.keyboard.down(k); await page.waitForTimeout(Number(ms)); await page.keyboard.up(k); }
  else if (step.startsWith('eval:')) await page.evaluate(step.slice(5));
  else { await page.keyboard.press(step); await page.waitForTimeout(250); }
}
await page.waitForTimeout(800);
await page.screenshot({ path: out });
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
