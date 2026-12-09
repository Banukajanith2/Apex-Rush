// node e2e/cars.mjs [angle] [outPrefix]: garage turntable screenshot of every car.
import { chromium } from '@playwright/test';
const [, , angle = '0.7', prefix = 'e2e/screenshots/car'] = process.argv;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));
await page.goto('http://localhost:5180/');
await page.waitForTimeout(2500);
const cars = [['rookie', 0x2a7fff], ['sprinter', 0xffb020], ['drifter', 0x8a3dff], ['bruiser', 0xe8eaee], ['phantom', 0x1d1f26], ['apex', 0xe0202e]];
for (const [id, col] of cars) {
  await page.evaluate(([id, col, a]) => {
    const app = window.__apex;
    app.ui.replaceChildren();
    const g = app.enterGarage();
    g.show(id, col);
    g.update = function () { this.turntable.rotation.y = a; };
    g.camera.position.set(-0.6, 2.2, 8.2); g.camera.lookAt(-0.6, 0.55, 0);
  }, [id, col, Number(angle)]);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${prefix}-${id}.png` });
}
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
