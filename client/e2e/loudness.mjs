/* global fetch, OfflineAudioContext -- these run inside page.evaluate (browser). */
/**
 * Measures the loudness of every file in public/audio (music, sfx, cars/<profile>) (K-weighted, gated RMS, an approximation of LUFS)
 * and writes src/audio/gains.json with the gain that brings each file to its group's target.
 * Needs the dev server on :5180. Usage: node e2e/loudness.mjs
 */
import { chromium } from 'playwright';
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const carDirs = readdirSync(join(root, 'public/audio/cars')).map((d) => `cars/${d}`);
const files = ['music', 'sfx/ui', 'sfx/race', ...carDirs].flatMap((g) => readdirSync(join(root, 'public/audio', g)).filter((f) => f.endsWith('.mp3')).map((f) => `${g}/${f}`));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('http://localhost:5180/');
const result = await page.evaluate(async (list) => {
  const out = {};
  for (const f of list) {
    const bytes = await (await fetch(`/audio/${f}`)).arrayBuffer();
    const ctx = new OfflineAudioContext(2, 48000, 48000);
    const buf = await ctx.decodeAudioData(bytes);
    // K-weighting: high shelf +4 dB at 1.68 kHz, high pass at 38 Hz.
    const off = new OfflineAudioContext(buf.numberOfChannels, buf.length, buf.sampleRate);
    const src = off.createBufferSource();
    src.buffer = buf;
    const shelf = off.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 1681;
    shelf.gain.value = 4;
    const hp = off.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 38;
    hp.Q.value = 0.5;
    src.connect(shelf).connect(hp).connect(off.destination);
    src.start();
    const k = await off.startRendering();
    const sr = k.sampleRate;
    const block = Math.min(k.length, Math.round(sr * 0.4));
    const hop = Math.max(1, Math.round(block / 4));
    const blocks = [];
    let peak = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    }
    for (let s = 0; s + block <= k.length; s += hop) {
      let ms = 0;
      for (let c = 0; c < k.numberOfChannels; c++) {
        const d = k.getChannelData(c);
        let a = 0;
        for (let i = s; i < s + block; i++) a += d[i] * d[i];
        ms += a / block;
      }
      blocks.push(ms);
    }
    const lufs = (ms) => -0.691 + 10 * Math.log10(ms + 1e-12);
    let gated = blocks.filter((m) => lufs(m) > -70);
    const mean = gated.reduce((a, b) => a + b, 0) / Math.max(1, gated.length);
    gated = gated.filter((m) => lufs(m) > lufs(mean) - 10);
    const loud = lufs(gated.reduce((a, b) => a + b, 0) / Math.max(1, gated.length));
    out[f] = { lufs: +loud.toFixed(1), peakDb: +(20 * Math.log10(peak)).toFixed(1), seconds: +buf.duration.toFixed(2) };
  }
  return out;
}, files);
await browser.close();

// Targets: music sits under the engines, sfx are short and need a little more level.
const TARGET = { music: -20, sfx: -18, cars: -18 };
const gains = {};
for (const [f, m] of Object.entries(result)) {
  const g = f.split('/')[0];
  // Bus levels in AudioEngine sit well below unity and a compressor follows, so no peak clamp; just cap the boost.
  const gain = Math.min(8, 10 ** ((TARGET[g] - m.lufs) / 20));
  gains[f] = +gain.toFixed(3);
  console.log(f.padEnd(24), `${m.lufs} LUFS`.padEnd(12), `peak ${m.peakDb} dB`.padEnd(16), `${m.seconds}s`.padEnd(10), `gain ${gains[f]}`);
}
writeFileSync(join(root, 'src/audio/gains.json'), JSON.stringify(gains, null, 2) + '\n');
