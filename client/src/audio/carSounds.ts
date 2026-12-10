import { REVERSE_MAX, type CarId } from '@apex/shared';

/**
 * Sampled engine sounds for the player's car. Each sound profile is a folder in public/audio/cars/<profile>/:
 *   gear-1..N.mp3  a pull through each gear (N = 4, 5 or 6); the last gear's end repeats while the throttle is held
 *   rev-1..3.mp3   revs on the grid (optional)
 *   idle.mp3       neutral idle (optional)
 *   start.mp3      starter crank then idle; release.mp3 lifting off then a low rumble (car-1 only so far)
 * Anything a profile doesn't have comes from car-1 (the reference set with every clip).
 */
export interface SoundProfile {
  gears: 4 | 5 | 6;
  /** Own rev clips (rev-1..revs); 0 = car-1's revs. */
  revs: number;
  /** Has its own idle.mp3. */
  idle: boolean;
  /** Has its own start.mp3 / release.mp3. */
  start: boolean;
  release: boolean;
  /** Extra presence for darker recordings, dB (peak around 3 kHz plus a little air above 6 kHz). */
  presence: number;
}

/** Folder car-4 is kept in "SFX New" for a future car. */
export const SOUND_PROFILES: Record<string, SoundProfile> = {
  'car-1': { gears: 6, revs: 3, idle: false, start: true, release: true, presence: 0 },
  'car-2': { gears: 6, revs: 0, idle: false, start: false, release: false, presence: 5 },
  'car-3': { gears: 4, revs: 1, idle: false, start: false, release: false, presence: 2 },
  'car-5': { gears: 4, revs: 1, idle: false, start: false, release: false, presence: 0 },
  // car-6 has an idle.mp3 ("Neutral Gear"), but it is a revving engine (as bright as its 1st-gear pull), so a stopped
  // Apex sounded like it was still driving (user, 2026-12-10). It idles on car-1's rumble like the others.
  'car-6': { gears: 5, revs: 2, idle: false, start: false, release: false, presence: 0 },
  'car-7': { gears: 4, revs: 1, idle: false, start: false, release: false, presence: 5 },
};

/** Which recording each car drives with. */
export const CAR_SOUND_PROFILE: Record<CarId, string> = {
  rookie: 'car-1',
  sprinter: 'car-5',
  drifter: 'car-3',
  bruiser: 'car-7',
  phantom: 'car-2',
  apex: 'car-6',
};

/**
 * Upper end of every gear but the last, as a share of the car's top speed; the last gear covers the rest (and nitro
 * beyond it). Six gears on a car that shows 200 km/h: 1st to 60, 2nd to 94, 3rd to 124, 4th to 152, 5th to 178.
 */
export const GEAR_SPLITS: Record<4 | 5 | 6, number[]> = {
  4: [0.38, 0.62, 0.84],
  5: [0.33, 0.53, 0.71, 0.87],
  6: [0.3, 0.47, 0.62, 0.76, 0.89],
};

/** How many gears a car's engine sound has (and the speedometer shows). */
export function gearCount(carId: CarId): 4 | 5 | 6 {
  return SOUND_PROFILES[CAR_SOUND_PROFILE[carId] ?? 'car-1']?.gears ?? 6;
}

/**
 * The gear for a speed `r` (share of the car's top speed), shared by the engine sound and the speedometer. `current`
 * (0 = none) adds hysteresis: a shift down waits until a little below the shift-up point, so the gear doesn't flicker.
 */
export function gearAt(r: number, gears: number, current: number): number {
  const sp = GEAR_SPLITS[gears as 4 | 5 | 6] ?? GEAR_SPLITS[6];
  let g = 1;
  while (g < gears && r > sp[g - 1]!) g++;
  if (current > g && r > sp[g - 1]! - 0.025) return current;
  return g;
}

export type CarClip = 'start' | 'release' | 'idle' | `gear-${number}` | `rev-${number}`;

export interface CarSoundBank {
  profile: string;
  gears: number;
  buffers: Map<CarClip, AudioBuffer>;
  /** Loudness gain per clip (gains.json, keyed by the file it came from). */
  gains: Map<CarClip, number>;
  /** Where each clip's sound really ends (fades and trailing silence cut off), seconds. */
  ends: Map<CarClip, number>;
  revs: CarClip[];
  presence: number;
}

/** The file each clip of a profile plays: its own, or car-1's. */
export function profileFiles(profile: string): [CarClip, string][] {
  const p = SOUND_PROFILES[profile] ?? SOUND_PROFILES['car-1']!;
  const own = (clip: CarClip): [CarClip, string] => [clip, `cars/${profile}/${clip}.mp3`];
  const ref = (clip: CarClip): [CarClip, string] => [clip, `cars/car-1/${clip}.mp3`];
  const out: [CarClip, string][] = [];
  for (let g = 1; g <= p.gears; g++) out.push(own(`gear-${g}`));
  if (p.revs) for (let r = 1; r <= p.revs; r++) out.push(own(`rev-${r}`));
  else for (let r = 1; r <= 3; r++) out.push(ref(`rev-${r}`));
  out.push(p.start ? own('start') : ref('start'));
  out.push(p.release ? own('release') : ref('release'));
  if (p.idle) out.push(own('idle'));
  return out;
}

/** Last moment the clip is still near its normal level (40 ms RMS windows over -9 dB under the median). */
export function soundEnd(buf: AudioBuffer): number {
  const d = buf.getChannelData(0);
  const w = Math.max(1, Math.round(buf.sampleRate * 0.04));
  const rms: number[] = [];
  for (let s = 0; s + w <= d.length; s += w) {
    let a = 0;
    for (let i = s; i < s + w; i++) a += d[i]! * d[i]!;
    rms.push(Math.sqrt(a / w));
  }
  if (!rms.length) return buf.duration;
  const median = [...rms].sort((a, b) => a - b)[rms.length >> 1]!;
  let last = rms.length - 1;
  while (last > 0 && rms[last]! < median * 0.35) last--;
  return Math.min(buf.duration, ((last + 1) * w) / buf.sampleRate);
}

/**
 * The steadiest stretch of a clip between `from` and `to` (seconds), `len` long: where its pitch (zero crossings per
 * 0.1 s, a little smoothed) moves least. The last gear repeats only this, so the repeat never jumps in pitch.
 */
export function steadyWindow(buf: AudioBuffer, from: number, to: number, len: number): [number, number] {
  if (to - from <= len) return [from, to];
  const d = buf.getChannelData(0);
  const fr = Math.round(buf.sampleRate * 0.1);
  const zc: number[] = [];
  for (let s = Math.floor(from * buf.sampleRate); s + fr <= Math.min(d.length, to * buf.sampleRate); s += fr) {
    let c = 0;
    for (let i = s + 1; i < s + fr; i++) if (d[i - 1]! < 0 !== d[i]! < 0) c++;
    zc.push(c);
  }
  const sm = zc.map((_, i) => (zc[Math.max(0, i - 1)]! + zc[i]! + zc[Math.min(zc.length - 1, i + 1)]!) / 3);
  const n = Math.max(2, Math.round(len / 0.1));
  let best = 0;
  let bestSpread = Infinity;
  for (let i = 0; i + n <= sm.length; i++) {
    let lo = Infinity, hi = -Infinity, sum = 0;
    for (let k = i; k < i + n; k++) {
      lo = Math.min(lo, sm[k]!);
      hi = Math.max(hi, sm[k]!);
      sum += sm[k]!;
    }
    // Relative spread, so bright and dark recordings compare alike.
    const spread = (hi - lo) / Math.max(1, sum / n);
    if (spread < bestSpread) {
      bestSpread = spread;
      best = i;
    }
  }
  const a = from + best * 0.1;
  return [a, Math.min(to, a + n * 0.1)];
}

/**
 * A long loop [a, b] inside `from..to`, at least `minLen` long, whose two ends sound alike: the 0.6 s that follow `a`
 * match the 0.6 s that follow `b` in loudness and pitch (zero crossings), so a fade from b back to a keeps the
 * recording's own swell going instead of cutting it. For the long last-gear clips that rise and fall in waves.
 */
export function matchedLoop(buf: AudioBuffer, from: number, to: number, minLen: number): [number, number] {
  const d = buf.getChannelData(0);
  const sr = buf.sampleRate;
  const hop = 0.05;
  const fr = Math.round(sr * 0.1);
  const zc: number[] = [];
  const lv: number[] = [];
  for (let t = from; (t + 0.1) * sr <= Math.min(d.length, to * sr); t += hop) {
    const s = Math.floor(t * sr);
    let c = 0, e = 0;
    for (let i = s + 1; i < s + fr; i++) {
      if (d[i - 1]! < 0 !== d[i]! < 0) c++;
      e += d[i]! * d[i]!;
    }
    zc.push(c);
    lv.push(Math.log(Math.sqrt(e / fr) + 1e-4));
  }
  const W = 12;
  const minN = Math.round(minLen / hop);
  let best: [number, number] = [from, to];
  let bestScore = Infinity;
  for (let i = 0; i + W < zc.length; i++) {
    for (let j = i + minN; j + W <= zc.length; j++) {
      let s = 0;
      for (let k = 0; k < W; k++) {
        s += Math.abs(lv[i + k]! - lv[j + k]!) * 2 + Math.abs(zc[i + k]! - zc[j + k]!) / Math.max(1, (zc[i + k]! + zc[j + k]!) / 2);
      }
      // A slight pull towards longer loops: the longer the repeat, the less it is heard.
      s = s / W - (j - i) * hop * 0.004;
      if (s < bestScore) {
        bestScore = s;
        best = [from + i * hop, from + j * hop];
      }
    }
  }
  return best;
}

/** Seconds always cut off a gear clip's end: the recordings often start the next shift there. */
const GEAR_TAIL = 0.12;
/** Seconds from the starter turning to the engine running (the crank part of start.mp3). */
const CRANK_TIME = 1.05;
/** Crossfade lengths, seconds. */
const XF_LOOP = 0.16;
/** The last gear's repeat: long overlaps from random points of its steady stretch (a drone with no audible seam). */
const XF_SUSTAIN = 0.45;
const SUSTAIN_LEN = 1.5;
const XF_SHIFT = 0.07;
const XF_LIFT = 0.18;

/** One playing source with its own fade gain; `pos` is our estimate of its read position in the clip. */
interface Layer {
  clip: CarClip;
  src: AudioBufferSourceNode;
  gain: GainNode;
  level: number;
  pos: number;
  rate: number;
  sustain: [number, number] | null;
}

type EngineState = 'off' | 'idle' | 'drive' | 'lift';

export interface PlayerEngineInput {
  /** m/s, negative in reverse. */
  v: number;
  throttle: number;
  brake: number;
  nitro: boolean;
  airborne: boolean;
  /** True while waiting on the grid. */
  countdown: boolean;
  /** Seconds until GO (0 once racing). */
  countdownLeft: number;
}

/** Equal-power fade in a few linear steps (a straight linear crossfade dips ~3 dB in the middle and sounds dull). */
function fade(p: AudioParam, from: number, to: number, t: number, dur: number): void {
  p.cancelScheduledValues(t);
  p.setValueAtTime(from, t);
  const steps = 6;
  for (let k = 1; k <= steps; k++) {
    const x = k / steps;
    const shape = to > from ? Math.sin((x * Math.PI) / 2) : Math.cos((x * Math.PI) / 2);
    p.linearRampToValueAtTime(to > from ? from + (to - from) * shape : to + (from - to) * shape, t + dur * x);
  }
}

/** The player's engine: start, idle, grid revs, gear pulls synced to speed, lift-off. */
export class PlayerEngine {
  private readonly out: GainNode;
  private cur: Layer | null = null;
  private state: EngineState = 'off';
  private gear = 0;
  private lastT: number;
  private rev: AudioBufferSourceNode | null = null;
  private lastRev = -1;
  private readonly steady = new WeakMap<AudioBuffer, [number, number]>();
  private revEnded = 0;
  /** Automatic revs played on the grid so far. */
  private autoRevs = 0;
  private seekAt = 0;
  private readonly startAt: number;
  private readonly splits: number[];
  private readonly top: number;
  private disposed = false;

  constructor(
    private readonly ctx: AudioContext,
    dest: AudioNode,
    private readonly bank: CarSoundBank,
    topSpeed: number,
    level: number,
    /** Seconds to wait before the starter turns (the door shut plays first). */
    startDelay: number,
  ) {
    this.top = bank.gears;
    this.splits = GEAR_SPLITS[bank.gears as 4 | 5 | 6] ?? GEAR_SPLITS[6];
    this.topSpeedMs = Math.max(10, topSpeed);
    this.out = ctx.createGain();
    this.out.gain.value = level;
    // Clarity: trim the boom under 120 Hz, lift the bite of the exhaust around 3 kHz and a little air above 7 kHz.
    // Darker recordings get more (profile presence).
    const low = ctx.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 120;
    low.gain.value = -3;
    const mid = ctx.createBiquadFilter();
    mid.type = 'peaking';
    mid.frequency.value = 2800;
    mid.Q.value = 0.8;
    mid.gain.value = 4 + bank.presence;
    const air = ctx.createBiquadFilter();
    air.type = 'highshelf';
    air.frequency.value = 7000;
    air.gain.value = 2 + bank.presence * 0.5;
    this.out.connect(low).connect(mid).connect(air).connect(dest);
    this.lastT = ctx.currentTime;
    this.startAt = ctx.currentTime + startDelay;
    if (startDelay <= 0) this.ignite();
    else window.setTimeout(() => this.ignite(), startDelay * 1000);
  }

  private readonly topSpeedMs: number;

  /** The starter turns over and the engine settles into idle. */
  private ignite(): void {
    if (this.disposed || this.state !== 'off') return;
    this.state = 'idle';
    this.crossfade('start', 0, 0.02);
    // A car with its own idle recording settles into it once the crank is done.
    if (this.bank.buffers.has('idle')) {
      window.setTimeout(() => {
        if (!this.disposed && this.state === 'idle' && this.cur?.clip === 'start') this.crossfade('idle', 0, 0.35);
      }, (CRANK_TIME + 0.4) * 1000);
    }
  }

  get running(): boolean {
    return this.state !== 'off';
  }

  update(i: PlayerEngineInput): void {
    if (this.disposed) return;
    const now = this.ctx.currentTime;
    const elapsed = now - this.lastT;
    this.lastT = now;
    this.advance(elapsed);
    if (this.state === 'off') return;

    if (i.countdown) {
      this.updateGrid(i, now);
      return;
    }
    this.stopRev();
    const speed = Math.abs(i.v);
    const reversing = i.v < -0.5 && i.brake > 0.5;
    const drive = i.throttle > 0.1 || reversing;
    const top = this.topSpeedMs;
    const lift = (i.nitro ? 1.03 : 1) * (i.airborne ? 1.06 : 1);
    if (drive) {
      // Reverse has one gear: the 1st-gear pull, over the reverse speed range.
      const g = reversing ? 1 : this.gearFor(speed / top);
      const frac = reversing ? Math.min(1, speed / REVERSE_MAX) : this.gearFrac(g, speed / top);
      if (this.state !== 'drive' || g !== this.gear) {
        const prev = this.state;
        const up = g > this.gear;
        this.state = 'drive';
        this.gear = g;
        const clip: CarClip = `gear-${g}`;
        // Up a gear: the pull starts from the bottom. Down a gear or back on the throttle: where the speed sits in it.
        // The last gear is one long pull, played through from the start, its end repeating while W is held.
        const offset = g === this.top ? 0 : up && prev === 'drive' ? 0 : frac * this.usable(clip);
        this.crossfade(clip, offset, prev === 'drive' ? XF_SHIFT : XF_LIFT);
      } else if (this.cur && g < this.top) {
        // Keep the clip roughly in step with the speed: a little faster when behind, re-seek when far ahead.
        const target = frac * this.usable(this.cur.clip);
        const err = target - this.cur.pos;
        if (err < -0.9 && now - this.seekAt > 0.5) {
          this.seekAt = now;
          this.crossfade(this.cur.clip, target, XF_LOOP);
        } else {
          // Only ever faster, never slower than recorded: a slowed clip drops in pitch and sounds dull.
          this.setRate(Math.min(1.35, Math.max(1, 1 + err * 0.8)) * lift);
        }
      } else if (this.cur) {
        this.setRate(lift);
      }
      return;
    }
    // Off the throttle.
    this.gear = 0;
    if (speed < Math.max(5, top * 0.12)) {
      if (this.state !== 'idle') {
        this.state = 'idle';
        if (this.bank.buffers.has('idle')) this.crossfade('idle', 0, 0.3);
        else this.crossfade('start', this.sustainOf('start')?.[0] ?? 0, 0.3);
      }
    } else if (this.state !== 'lift') {
      const fromLow = this.state === 'drive' && this.cur ? this.cur.pos < this.usable(this.cur.clip) * 0.35 : false;
      this.state = 'lift';
      // Lifting at low revs skips the high part at the start of the recording.
      this.crossfade('release', fromLow ? 1 : 0, XF_LIFT);
    }
    if (this.cur) this.setRate(1);
  }

  /**
   * On the grid, after the starter: the engine revs on its own (the car's rev clips in order) while the countdown
   * leaves room, then idles until GO. Holding W on the grid adds more revs, one after another.
   */
  private updateGrid(i: PlayerEngineInput, now: number): void {
    const revs = this.bank.revs;
    const cranked = now - this.startAt > CRANK_TIME;
    if (cranked && !this.rev && now - this.revEnded > 0.1 && revs.length) {
      let n = -1;
      if (this.autoRevs < revs.length && i.countdownLeft > 0.55) n = this.autoRevs++;
      else if (i.throttle > 0.1) {
        n = Math.floor(Math.random() * revs.length);
        if (n === this.lastRev && revs.length > 1) n = (n + 1) % revs.length;
      }
      if (n >= 0) {
        this.playRev(revs[n]!, n, now);
        return;
      }
    }
    if (!this.rev && this.cur) this.cur.gain.gain.setTargetAtTime(this.cur.level, now, 0.15);
  }

  private playRev(clip: CarClip, n: number, now: number): void {
    const buf = this.bank.buffers.get(clip);
    if (!buf) return;
    this.lastRev = n;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = this.bank.gains.get(clip) ?? 1;
    src.connect(g).connect(this.out);
    src.start();
    src.onended = () => {
      g.disconnect();
      if (this.rev === src) {
        this.rev = null;
        this.revEnded = this.ctx.currentTime;
      }
    };
    this.rev = src;
    // The idle dips under the rev.
    this.cur?.gain.gain.setTargetAtTime(this.cur.level * 0.4, now, 0.05);
  }

  private stopRev(): void {
    if (!this.rev) return;
    this.rev = null;
    if (this.cur) this.cur.gain.gain.setTargetAtTime(this.cur.level, this.ctx.currentTime, 0.1);
  }

  private gearFor(r: number): number {
    return gearAt(r, this.top, this.state === 'drive' ? this.gear : 0);
  }

  private gearFrac(g: number, r: number): number {
    const sp = this.splits;
    const lo = g === 1 ? 0 : sp[g - 2]!;
    const hi = g === this.top ? 1 : sp[g - 1]!;
    return Math.min(1, Math.max(0, (r - lo) / (hi - lo)));
  }

  /** Which part of a clip repeats when the car stays in that state longer than the recording lasts. */
  private sustainOf(clip: CarClip): [number, number] | null {
    const buf = this.bank.buffers.get(clip);
    if (!buf) return null;
    const end = Math.min(this.bank.ends.get(clip) ?? buf.duration, buf.duration);
    if (clip === 'start') return [Math.min(2.5, end * 0.4), end - 0.3];
    if (clip === 'release') return [Math.min(2, end * 0.55), end - 0.2];
    if (clip === 'idle') return [Math.min(0.3, end * 0.1), end - 0.05];
    if (clip.startsWith('gear-')) {
      const e = Math.min(end, buf.duration - GEAR_TAIL);
      // The last gear repeats the steadiest 1.5 s of its second half (user: the plain repeat of its last 3 s was
      // obvious on the short 4-gear clips, which still climb in pitch there); the others their last 0.8 s.
      if (clip === `gear-${this.top}`) {
        let w = this.steady.get(buf);
        if (!w) {
          // Long 5/6-gear clips swell in waves: a long loop between two alike points (user: the random 1.5 s pieces
          // still sounded stitched on the Rookie, Phantom and Apex). Short 4-gear clips keep the steady piece.
          w = this.top >= 5 ? matchedLoop(buf, Math.max(0.8, e * 0.15), e, Math.min(8, (e - Math.max(0.8, e * 0.15)) * 0.55))
            : steadyWindow(buf, Math.max(e * 0.4, e - 6), e, SUSTAIN_LEN);
          this.steady.set(buf, w);
        }
        return w;
      }
      return [e - Math.min(0.8, e * 0.5), e];
    }
    return null;
  }

  /** Seconds of a clip that are a clean pull (before the sustain loop takes over). */
  private usable(clip: CarClip): number {
    return this.sustainOf(clip)?.[1] ?? this.bank.buffers.get(clip)?.duration ?? 1;
  }

  private setRate(rate: number): void {
    const c = this.cur;
    if (!c || Math.abs(c.rate - rate) < 0.004) return;
    c.rate = rate;
    c.src.playbackRate.setTargetAtTime(rate, this.ctx.currentTime, 0.04);
  }

  /** Moves the read-position estimate on and loops the sustain part of a clip with a crossfade. */
  private advance(elapsed: number): void {
    const c = this.cur;
    if (!c) return;
    c.pos += elapsed * c.rate;
    if (!c.sustain) return;
    if (c.clip === `gear-${this.top}`) {
      // Last gear: before the stretch runs out, fade over to a fresh random point in it (long equal-power overlap).
      const [a, b] = c.sustain;
      if (this.top >= 5) {
        // Matched loop: fade so the new voice reaches a just as the old one reaches b.
        if (c.pos >= b - XF_SUSTAIN * c.rate) this.crossfade(c.clip, Math.max(0, a - (b - c.pos)), XF_SUSTAIN, c.rate);
        return;
      }
      if (c.pos >= b - XF_SUSTAIN * c.rate - 0.05) {
        const room = Math.max(0, b - a - XF_SUSTAIN * 2 - 0.2);
        this.crossfade(c.clip, a + Math.random() * room, XF_SUSTAIN, c.rate);
      }
      return;
    }
    if (c.pos >= c.sustain[1] - XF_LOOP) {
      // A native loop is the safety net; the crossfade hides the seam.
      const back = c.pos - (c.sustain[1] - c.sustain[0]);
      this.crossfade(c.clip, Math.max(c.sustain[0], back), XF_LOOP, c.rate);
    }
  }

  private crossfade(clip: CarClip, offset: number, xf: number, rate = 1): void {
    const buf = this.bank.buffers.get(clip);
    if (!buf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const old = this.cur;
    if (old) {
      fade(old.gain.gain, old.gain.gain.value, 0, t, xf);
      old.src.stop(t + xf + 0.05);
      const g = old.gain;
      old.src.onended = () => g.disconnect();
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const sustain = this.sustainOf(clip);
    if (sustain && sustain[1] - sustain[0] > 0.2) {
      src.loop = true;
      src.loopStart = sustain[0];
      src.loopEnd = sustain[1];
    }
    const level = this.bank.gains.get(clip) ?? 1;
    const gain = ctx.createGain();
    fade(gain.gain, 0, level, t, xf);
    src.connect(gain).connect(this.out);
    const start = Math.max(0, Math.min(offset, buf.duration - 0.05));
    src.start(t, start);
    this.cur = { clip, src, gain, level, pos: start, rate, sustain: sustain && sustain[1] - sustain[0] > 0.2 ? sustain : null };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const t = this.ctx.currentTime;
    this.out.gain.setTargetAtTime(0, t, 0.05);
    this.cur?.src.stop(t + 0.3);
    this.rev?.stop(t + 0.3);
    window.setTimeout(() => this.out.disconnect(), 400);
  }
}
