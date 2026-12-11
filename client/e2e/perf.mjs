// Frame-time probe on the real GPU (not SwiftShader): node e2e/perf.mjs [quality] [seconds]
// Runs an autopilot race per track/time of day and prints frame-time percentiles and draw calls per frame.
// Needs the dev server on :5180. Vsync caps the result at the display rate unless the GPU is the bottleneck.
import { chromium } from '@playwright/test';
const [, , quality = 'high', secs = '12'] = process.argv;
// RUNS=skyline:day,skyline:night picks the track/time pairs; the default covers every track.
const runs = process.env.RUNS ? process.env.RUNS.split(',').map((r) => r.split(':')) : [
  ['skyline', 'day'], ['skyline', 'dusk'], ['neon', 'night'], ['neon', 'day'], ['sunset', 'dusk'], ['sunset', 'day'], ['downtown', 'day'],
];
const browser = await chromium.launch({
  headless: false,
  args: ['--mute-audio', '--ignore-gpu-blocklist', '--use-angle=d3d11', process.env.IGPU ? '--force_low_power_gpu' : '--force_high_performance_gpu', ...(process.env.NOVSYNC ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []), '--window-size=1600,940', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('http://localhost:5180/');
await page.waitForFunction(() => window.__apex);
await page.evaluate((q) => { const app = window.__apex; app.save.settings.quality = q; app.save.settings.autoQuality = false; app.persist(); }, quality);
console.log('gpu:', await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
}));
for (const [track, time, season] of runs) {
  // A third field picks the season (RUNS=frostpeak:night:christmas); WAIT (ms) covers slower loading screens.
  await page.goto(`http://localhost:5180/?track=${track}&time=${time}&laps=3&autopilot${season ? `&season=${season}` : ''}`);
  await page.waitForTimeout(Number(process.env.WAIT ?? 9000)); // loading screen + countdown
  // HIDE=village,snowmen hides top-level scene children by name (cost tests).
  if (process.env.HIDE) await page.evaluate((names) => { for (const c of window.__apex.race.rc.world.scene.children) if (names.includes(c.name)) c.visible = false; }, process.env.HIDE.split(','));
  const r = await page.evaluate((ms) => new Promise((res) => {
    const app = window.__apex;
    const gl = app.renderer.renderer;
    gl.info.autoReset = false;
    const dts = []; const calls = []; const tris = [];
    let last = performance.now();
    const t0 = last;
    const f = () => {
      const now = performance.now();
      dts.push(now - last); last = now;
      calls.push(gl.info.render.calls); tris.push(gl.info.render.triangles);
      gl.info.reset();
      if (now - t0 < ms) requestAnimationFrame(f);
      else {
        gl.info.autoReset = true;
        dts.shift(); calls.shift(); tris.shift();
        const s = [...dts].sort((a, b) => a - b);
        const pct = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))];
        const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
        res({ frames: dts.length, fps: 1000 / avg(dts), p50: pct(0.5), p95: pct(0.95), p99: pct(0.99), max: s.at(-1), over20: dts.filter((d) => d > 20).length, calls: Math.round(avg(calls)), maxCalls: Math.max(...calls), ktris: Math.round(avg(tris) / 1000), quality: app.renderer.quality });
      }
    };
    requestAnimationFrame(f);
  }), Number(secs) * 1000);
  console.log(`${track}/${time}${season ? `/${season}` : ''} [${r.quality}] fps ${r.fps.toFixed(1)}  p50 ${r.p50.toFixed(1)}  p95 ${r.p95.toFixed(1)}  p99 ${r.p99.toFixed(1)}  max ${r.max.toFixed(0)} ms  >20ms ${r.over20}/${r.frames}  calls ${r.calls} (max ${r.maxCalls})  tris ${r.ktris}k`);
}
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
