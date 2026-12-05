/**
 * All game audio, synthesised with Web Audio (no samples, no licensing).
 * Continuous voices: engine per car, drift screech, nitro whoosh, wind. Plus one-shot effects.
 */
interface EngineVoice {
  osc1: OscillatorNode;
  osc2: OscillatorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  pan: StereoPannerNode;
  rpm: number;
}

const GEARS = [0, 13, 24, 34, 44, 54, 80];

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private noise!: AudioBuffer;
  private engines: EngineVoice[] = [];
  private screech: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private whoosh: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private wind: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private volume = 0.8;
  private muted = false;

  /** Must be called from a user gesture at least once. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master.connect(comp).connect(this.ctx.destination);
      this.sfx = this.ctx.createGain();
      this.sfx.connect(this.master);
      const len = this.ctx.sampleRate * 2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolume();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  setVolume(v: number, muted: boolean): void {
    this.volume = v;
    this.muted = muted;
    this.applyVolume();
  }

  private applyVolume(): void {
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.9, this.ctx.currentTime, 0.05);
  }

  private noiseLoop(filterType: BiquadFilterType, freq: number, q: number): { gain: GainNode; filter: BiquadFilterNode } {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    return { gain, filter };
  }

  /** Create continuous voices for a race with `cars` cars. Index `local` is the player. */
  startRace(cars: number): void {
    if (!this.ctx) return;
    this.stopRace();
    const ctx = this.ctx;
    for (let i = 0; i < cars; i++) {
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      const osc2 = ctx.createOscillator();
      osc2.type = 'square';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 3;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      const pan = ctx.createStereoPanner();
      const g2 = ctx.createGain();
      g2.gain.value = 0.5;
      osc1.connect(filter);
      osc2.connect(g2).connect(filter);
      filter.connect(gain).connect(pan).connect(this.master);
      osc1.start();
      osc2.start();
      this.engines.push({ osc1, osc2, filter, gain, pan, rpm: 0 });
    }
    this.screech = this.noiseLoop('bandpass', 1900, 7);
    this.whoosh = this.noiseLoop('lowpass', 900, 1);
    this.wind = this.noiseLoop('lowpass', 400, 0.7);
  }

  stopRace(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const e of this.engines) {
      e.gain.gain.setTargetAtTime(0, t, 0.05);
      e.osc1.stop(t + 0.3);
      e.osc2.stop(t + 0.3);
    }
    this.engines = [];
    for (const v of [this.screech, this.whoosh, this.wind]) v?.gain.gain.setTargetAtTime(0, t, 0.05);
    this.screech = this.whoosh = this.wind = null;
  }

  /** Per-frame update of a car's engine. distance in metres to the listener, pan -1..1. */
  engine(i: number, speed: number, throttle: number, nitro: boolean, distance: number, pan: number, airborne: boolean): void {
    const e = this.engines[i];
    if (!e || !this.ctx) return;
    const v = Math.max(0, speed);
    let g = 1;
    while (g < GEARS.length - 1 && v > GEARS[g]!) g++;
    const lo = GEARS[g - 1]!;
    const hi = GEARS[g]!;
    const frac = (v - lo) / (hi - lo);
    let rpm = 0.25 + frac * 0.75;
    if (airborne) rpm = Math.min(1.1, rpm + 0.25 * throttle);
    e.rpm += (rpm - e.rpm) * 0.2;
    const f = 55 + e.rpm * 95 + g * 6 + (nitro ? 18 : 0);
    const t = this.ctx.currentTime;
    e.osc1.frequency.setTargetAtTime(f, t, 0.03);
    e.osc2.frequency.setTargetAtTime(f * 0.5, t, 0.03);
    e.filter.frequency.setTargetAtTime(500 + e.rpm * 1500 + throttle * 700 + (nitro ? 900 : 0), t, 0.05);
    const att = 1 / (1 + (distance / 25) ** 2);
    const base = distance < 1 ? 0.09 + throttle * 0.06 : 0.13;
    e.gain.gain.setTargetAtTime(base * att, t, 0.05);
    e.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.05);
  }

  loops(drift: number, nitro: boolean, speed: number): void {
    if (!this.ctx || !this.screech || !this.whoosh || !this.wind) return;
    const t = this.ctx.currentTime;
    this.screech.gain.gain.setTargetAtTime(drift * 0.16, t, 0.04);
    this.screech.filter.frequency.setTargetAtTime(1700 + Math.random() * 500, t, 0.02);
    this.whoosh.gain.gain.setTargetAtTime(nitro ? 0.22 : 0, t, 0.08);
    this.whoosh.filter.frequency.setTargetAtTime(nitro ? 2600 : 800, t, 0.25);
    const w = Math.max(0, speed - 15) / 50;
    this.wind.gain.gain.setTargetAtTime(Math.min(0.12, w * 0.12), t, 0.1);
    this.wind.filter.frequency.setTargetAtTime(300 + w * 900, t, 0.1);
  }

  // ---- One-shots ----------------------------------------------------------

  private tone(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, delay = 0): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private burst(type: BiquadFilterType, freq: number, dur: number, vol: number, q = 1, delay = 0): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.sfx);
    src.start(t, Math.random());
    src.stop(t + dur + 0.02);
  }

  coin(): void {
    this.tone('sine', 1318, 1318, 0.09, 0.16);
    this.tone('sine', 1975, 1975, 0.16, 0.12, 0.05);
  }
  beep(go: boolean): void {
    this.tone('square', go ? 880 : 440, go ? 880 : 440, go ? 0.5 : 0.22, 0.12);
  }
  thud(strength: number): void {
    this.tone('sine', 120, 38, 0.3, Math.min(0.5, 0.18 + strength * 0.02));
    this.burst('lowpass', 500, 0.18, 0.25);
  }
  wall(strength: number): void {
    this.burst('bandpass', 1100, 0.16, Math.min(0.45, 0.1 + strength * 0.03), 2);
    this.tone('triangle', 180, 90, 0.12, 0.12);
  }
  hazard(): void {
    this.burst('lowpass', 900, 0.3, 0.5);
    this.tone('square', 160, 60, 0.2, 0.15);
  }
  boost(): void {
    this.tone('sawtooth', 220, 880, 0.35, 0.08);
    this.burst('highpass', 2000, 0.4, 0.12);
  }
  nitroStart(): void {
    this.burst('bandpass', 700, 0.35, 0.25, 0.8);
  }
  trick(): void {
    [660, 880, 1100, 1320].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.1, i * 0.06));
  }
  driftBoost(): void {
    this.tone('sawtooth', 300, 700, 0.25, 0.07);
  }
  launch(good: boolean): void {
    if (good) this.tone('sawtooth', 300, 1200, 0.4, 0.09);
  }
  lap(): void {
    this.tone('triangle', 880, 880, 0.12, 0.12);
    this.tone('triangle', 1175, 1175, 0.2, 0.12, 0.1);
  }
  finish(position: number): void {
    const notes = position === 1 ? [523, 659, 784, 1047] : position === 2 ? [523, 659, 784] : [440, 523, 659];
    notes.forEach((f, i) => this.tone('triangle', f, f, 0.35, 0.14, i * 0.12));
  }
  star(i: number): void {
    this.tone('sine', 988 + i * 200, 988 + i * 200, 0.3, 0.13);
  }
  fall(): void {
    this.tone('sine', 600, 80, 0.9, 0.12);
  }
  click(): void {
    this.tone('square', 1400, 900, 0.04, 0.05);
  }
  hover(): void {
    this.tone('sine', 2200, 2200, 0.025, 0.025);
  }
  purchase(): void {
    [784, 988, 1318].forEach((f, i) => this.tone('triangle', f, f, 0.2, 0.12, i * 0.07));
  }
  error(): void {
    this.tone('square', 220, 150, 0.18, 0.08);
  }
}
