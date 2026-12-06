import { REVERSE_MAX, type CarId } from '@apex/shared';

/**
 * Sampled engine sounds for the player's car. Each sound profile is a folder in public/audio/cars/<profile>/ holding
 * start.mp3 (crank, then idle), gear-1..6.mp3 (a pull through each gear), release.mp3 (lifting off, then a low
 * rumble) and rev-1..3.mp3 (blips while waiting on the grid). Every car points at a profile; cars without their own
 * recordings yet share car-1.
 */
export const CAR_SOUND_PROFILE: Record<CarId, string> = {
  rookie: 'car-1',
  sprinter: 'car-1',
  drifter: 'car-1',
  bruiser: 'car-1',
  phantom: 'car-1',
  apex: 'car-1',
};

/**
 * Upper end of gears 1-5 as a share of the car's top speed; 6th covers the rest (and nitro beyond it). For a car
 * that shows 200 km/h: 1st to 60, 2nd to 94, 3rd to 124, 4th to 152, 5th to 178, then 6th.
 */
export const GEAR_SPLIT = [0.3, 0.47, 0.62, 0.76, 0.89];

export const CAR_CLIPS = ['start', 'release', 'gear-1', 'gear-2', 'gear-3', 'gear-4', 'gear-5', 'gear-6', 'rev-1', 'rev-2', 'rev-3'] as const;
export type CarClip = (typeof CAR_CLIPS)[number];

export interface CarSoundBank {
  profile: string;
  buffers: Map<CarClip, AudioBuffer>;
  /** Loudness gain per clip (gains.json). */
  gains: Map<CarClip, number>;
}

/** Seconds cut off the end of a gear clip: the recordings fade or start the next shift there. */
const GEAR_TAIL = 0.25;
/** Seconds from the starter turning to the engine running (the crank part of start.mp3). */
const CRANK_TIME = 1.05;
/** Crossfade lengths, seconds. */
const XF_LOOP = 0.16;
const XF_SHIFT = 0.07;
const XF_LIFT = 0.18;

/** Which part of a clip repeats when the car stays in that state longer than the recording lasts. */
function sustainWindow(clip: CarClip, len: number): [number, number] | null {
  if (clip === 'start') return [Math.min(2.5, len * 0.4), len - 0.3];
  if (clip === 'release') return [Math.min(2, len * 0.55), len - 0.2];
  if (clip === 'gear-6') return [Math.max(0, len - GEAR_TAIL - 3), len - GEAR_TAIL];
  if (clip.startsWith('gear-')) {
    const end = len - GEAR_TAIL;
    return [end - Math.min(0.8, end * 0.5), end];
  }
  return null;
}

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

/** The player's engine: door, start, idle, gear pulls synced to speed, lift-off, and revs on the grid. */
export class PlayerEngine {
  private readonly out: GainNode;
  private cur: Layer | null = null;
  private state: EngineState = 'off';
  private gear = 0;
  private lastT: number;
  private rev: AudioBufferSourceNode | null = null;
  private lastRev = -1;
  private revEnded = 0;
  /** Automatic revs played on the grid so far (rev-1, rev-2, rev-3). */
  private autoRevs = 0;
  private seekAt = 0;
  private readonly startAt: number;
  private disposed = false;

  constructor(
    private readonly ctx: AudioContext,
    dest: AudioNode,
    private readonly bank: CarSoundBank,
    private readonly topSpeed: number,
    level: number,
    /** Seconds to wait before the starter turns (the door shut plays first). */
    startDelay: number,
  ) {
    this.out = ctx.createGain();
    this.out.gain.value = level;
    // Presence: lift the rasp of the exhaust and trim some low rumble, so the engine cuts through the music and wind.
    const low = ctx.createBiquadFilter();
    low.type = 'lowshelf';
    low.frequency.value = 140;
    low.gain.value = -3;
    const high = ctx.createBiquadFilter();
    high.type = 'peaking';
    high.frequency.value = 2600;
    high.Q.value = 0.7;
    high.gain.value = 5;
    this.out.connect(low).connect(high).connect(dest);
    this.lastT = ctx.currentTime;
    this.startAt = ctx.currentTime + startDelay;
    if (startDelay <= 0) this.ignite(0);
    else window.setTimeout(() => this.ignite(0), startDelay * 1000);
  }

  /** The starter turns over and the engine settles into idle (start.mp3 loops its idle part). */
  private ignite(offset: number): void {
    if (this.disposed || this.state !== 'off') return;
    this.state = 'idle';
    this.crossfade('start', offset, 0.02);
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
    const top = Math.max(10, this.topSpeed);
    if (drive) {
      // Reverse has one gear: the 1st-gear pull, over the reverse speed range.
      const g = reversing ? 1 : this.gearFor(speed / top);
      const frac = reversing ? Math.min(1, speed / REVERSE_MAX) : this.gearFrac(g, speed / top);
      if (this.state !== 'drive' || g !== this.gear) {
        const prev = this.state;
        const up = g > this.gear;
        this.state = 'drive';
        this.gear = g;
        const clip = `gear-${g}` as CarClip;
        // Up a gear: the pull starts from the bottom. Down a gear or back on the throttle: where the speed sits in it.
        // 6th is one long pull, played through from the start.
        const offset = g === 6 ? 0 : up && prev === 'drive' ? 0 : frac * this.usable(clip);
        this.crossfade(clip, offset, prev === 'drive' ? XF_SHIFT : XF_LIFT);
      } else if (this.cur && g < 6) {
        // Keep the clip roughly in step with the speed: speed up or slow down a little, re-seek when far off.
        const target = frac * this.usable(this.cur.clip);
        const err = target - this.cur.pos;
        if (err < -0.9 && now - this.seekAt > 0.5) {
          this.seekAt = now;
          this.crossfade(this.cur.clip, target, XF_LOOP);
        } else {
          // Only ever faster, never slower than recorded: a slowed clip drops in pitch and sounds dull.
          this.setRate(Math.min(1.35, Math.max(1, 1 + err * 0.8)) * (i.nitro ? 1.03 : 1) * (i.airborne ? 1.06 : 1));
        }
      } else if (this.cur) {
        this.setRate((i.nitro ? 1.03 : 1) * (i.airborne ? 1.06 : 1));
      }
      return;
    }
    // Off the throttle.
    this.gear = 0;
    if (speed < Math.max(5, top * 0.12)) {
      if (this.state !== 'idle') {
        this.state = 'idle';
        const s = this.bank.buffers.get('start');
        this.crossfade('start', s ? sustainWindow('start', s.duration)![0] : 0, 0.3);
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
   * On the grid, after the starter: the engine revs on its own (rev-1, rev-2, rev-3 in order) while the countdown
   * leaves room, then idles until GO. Holding W on the grid adds more blips, one after another.
   */
  private updateGrid(i: PlayerEngineInput, now: number): void {
    const cranked = now - this.startAt > CRANK_TIME;
    if (cranked && !this.rev && now - this.revEnded > 0.1) {
      let n = -1;
      if (this.autoRevs < 3 && i.countdownLeft > 0.55) n = this.autoRevs++;
      else if (i.throttle > 0.1) {
        n = Math.floor(Math.random() * 3);
        if (n === this.lastRev) n = (n + 1) % 3;
      }
      if (n >= 0) {
        this.playRev(n, now);
        return;
      }
    }
    if (!this.rev && this.cur) this.cur.gain.gain.setTargetAtTime(this.cur.level, now, 0.15);
  }

  private playRev(n: number, now: number): void {
    const clip = `rev-${n + 1}` as CarClip;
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
    // The idle dips under the blip.
    this.cur?.gain.gain.setTargetAtTime(this.cur.level * 0.45, now, 0.05);
  }

  private stopRev(): void {
    if (!this.rev) return;
    this.rev = null;
    if (this.cur) this.cur.gain.gain.setTargetAtTime(this.cur.level, this.ctx.currentTime, 0.1);
  }

  private gearFor(r: number): number {
    // Hysteresis: shift down only a little below the shift-up point, so the gear doesn't flicker on a boundary.
    let g = 1;
    while (g < 6 && r > GEAR_SPLIT[g - 1]!) g++;
    if (this.state === 'drive' && this.gear > g && r > GEAR_SPLIT[g - 1]! - 0.025) return this.gear;
    return g;
  }

  private gearFrac(g: number, r: number): number {
    const lo = g === 1 ? 0 : GEAR_SPLIT[g - 2]!;
    const hi = g === 6 ? 1 : GEAR_SPLIT[g - 1]!;
    return Math.min(1, Math.max(0, (r - lo) / (hi - lo)));
  }

  /** Seconds of a clip that are a clean pull (before the sustain loop takes over). */
  private usable(clip: CarClip): number {
    const b = this.bank.buffers.get(clip);
    if (!b) return 1;
    return sustainWindow(clip, b.duration)?.[1] ?? b.duration;
  }

  private setRate(rate: number): void {
    const c = this.cur;
    if (!c || Math.abs(c.rate - rate) < 0.004) return;
    c.rate = rate;
    c.src.playbackRate.setTargetAtTime(rate, this.ctx.currentTime, 0.04);
  }

  /** Moves the read-position estimates on and loops the sustain part of a clip with a crossfade. */
  private advance(elapsed: number): void {
    const c = this.cur;
    if (!c) return;
    c.pos += elapsed * c.rate;
    if (c.sustain && c.pos >= c.sustain[1] - XF_LOOP) {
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
      old.gain.gain.cancelScheduledValues(t);
      old.gain.gain.setValueAtTime(old.gain.gain.value, t);
      old.gain.gain.linearRampToValueAtTime(0, t + xf);
      old.src.stop(t + xf + 0.05);
      const g = old.gain;
      old.src.onended = () => g.disconnect();
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const sustain = sustainWindow(clip, buf.duration);
    if (sustain) {
      src.loop = true;
      src.loopStart = sustain[0];
      src.loopEnd = sustain[1];
    }
    const level = this.bank.gains.get(clip) ?? 1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + xf);
    src.connect(gain).connect(this.out);
    const start = Math.max(0, Math.min(offset, buf.duration - 0.05));
    src.start(t, start);
    this.cur = { clip, src, gain, level, pos: start, rate, sustain };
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
