import type { CarId } from '@apex/shared';
import GAINS from './gains.json';
import { CAR_SOUND_PROFILE, PlayerEngine, SOUND_PROFILES, profileFiles, soundEnd, type CarSoundBank, type PlayerEngineInput } from './carSounds';

/**
 * All game audio. Music and the sampled effects live in public/audio (see CREDITS.md); engines, drift screech, nitro
 * whoosh, wind and the smaller one-shots are synthesised with Web Audio. Every file is played through a per-file
 * loudness gain from gains.json (measured by e2e/loudness.mjs), so the files can stay untouched on disk.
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

const AUDIO_BASE = `${import.meta.env.BASE_URL}audio/`;
const FILE_GAIN = GAINS as Record<string, number>;
/** Frostpeak's wind ambience (not preloaded with the other samples: only winter races decode it). */
const COLD_WIND = 'race/freezing-winter-wind';
/** Its level at a standstill, after the loudness gain: under the engine (~-17 dB) and the race music. */
const COLD_WIND_LEVEL = 0.45;
const RACE_TRACKS = Array.from({ length: 10 }, (_, i) => `music/race-${String(i + 1).padStart(2, '0')}.mp3`);
const MENU_TRACK = 'music/menu-theme.mp3';
/** Music bus level at music volume 1. */
const MUSIC_LEVEL = 0.55;
/** Race music has to sit over four engines, wind and tyres: it plays this much louder than the menu theme (+8 dB). */
const RACE_MUSIC_BOOST = 2.5;
/** Seconds of overlap when one race track hands over to the next. */
const CROSSFADE = 6;
/** Race music fades in over this many seconds after the start. */
const RACE_FADE_IN = 7;

export type SampleName =
  | 'ui/move' | 'ui/select' | 'ui/back' | 'ui/purchase' | 'ui/car-select'
  | 'race/brake' | 'race/coin' | 'race/crash' | 'race/nitro' | 'race/start'
  | 'race/door' | 'race/horn' | 'race/drift-1' | 'race/drift-2' | 'race/drift-3' | 'race/drift-4';
const SAMPLES: SampleName[] = [
  'ui/move', 'ui/select', 'ui/back', 'ui/purchase', 'ui/car-select',
  'race/brake', 'race/coin', 'race/crash', 'race/nitro', 'race/start',
  'race/door', 'race/horn', 'race/drift-1', 'race/drift-2', 'race/drift-3', 'race/drift-4',
];
const DRIFTS: SampleName[] = ['race/drift-1', 'race/drift-2', 'race/drift-3', 'race/drift-4'];
/** Player engine samples, relative to the other race sounds. */
const PLAYER_ENGINE_LEVEL = 1.5;
/** Startup decode rate (before the AudioContext exists). */
const DECODE_RATE = 48000;
/** Drift screech samples. */
const DRIFT_LEVEL = 0.5;
/** The door shuts, then the starter turns this many seconds later. */
const DOOR_TO_START = 0.5;

/** The player's car for a race: its engine plays samples instead of the synth voice. */
export interface PlayerCarSound {
  index: number;
  carId: CarId;
  topSpeed: number;
}

/** One streamed music file: an <audio> element routed through its own fade gain. */
interface Deck {
  file: string;
  el: HTMLAudioElement;
  src: MediaElementAudioSourceNode;
  fade: GainNode;
  handedOver: boolean;
}

type MusicMode = 'off' | 'menu' | 'race';

interface NoiseLoop {
  src: AudioBufferSourceNode;
  gain: GainNode;
  filter: BiquadFilterNode;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  /** Engines, screech, whoosh and wind: silenced as a group while the race is paused. */
  private raceBus!: GainNode;
  private noise!: AudioBuffer;
  private engines: EngineVoice[] = [];
  private screech: NoiseLoop | null = null;
  private whoosh: NoiseLoop | null = null;
  /** Metal-on-concrete grind while a car slides along a wall. */
  private scrapeLoop: NoiseLoop | null = null;
  private wind: NoiseLoop | null = null;
  /** 0-1: a colder wind (Frostpeak): thinner and hissier, with slow mountain gusts that blow even when standing. */
  windCold = 0;
  /** Frostpeak's recorded wind (sfx/race/freezing-winter-wind.mp3), decoded on the first winter race only. */
  private coldBuf: Promise<AudioBuffer | null> | null = null;
  /** Its level node (ducked by speed and in the gallery) and the timer that queues the next overlapping copy. */
  private coldGain: GainNode | null = null;
  private coldTimer = 0;
  private coldVoices: AudioBufferSourceNode[] = [];
  private volume = 0.8;
  private musicVolume = 0.7;
  private sfxVolume = 1;
  private muted = false;
  private music!: GainNode;
  private buffers = new Map<SampleName, AudioBuffer>();
  private decks: Deck[] = [];
  private musicMode: MusicMode = 'off';
  /** Race music waits for the start (fadeInRaceMusic) instead of playing over the countdown. */
  private raceMusicLive = false;
  private queue: string[] = [];
  private lastRaceTrack = '';
  private ducked = false;
  private lastUi = 0;
  /** Car count of a race started before the first user gesture; its voices are created on unlock. */
  private pendingRace = 0;
  private pendingPlayer: PlayerCarSound | undefined;
  /** Decoded engine profiles (public/audio/cars/<profile>), loaded in the background after the startup sounds. */
  private banks = new Map<string, Promise<CarSoundBank | null>>();
  private bytes = new Map<string, Promise<ArrayBuffer | null>>();
  private offline: OfflineAudioContext | null = null;
  private playerEngine: PlayerEngine | null = null;
  private playerIndex = -1;
  /** Bumped by every startRace/stopRace, so a bank that finishes loading late doesn't start an old race's engine. */
  private raceToken = 0;
  /** The drift screech currently playing (a chain of samples while the slide lasts). */
  private driftVoice: { src: AudioBufferSourceNode; gain: GainNode; name: SampleName; started: number; len: number } | null = null;
  private lastDrift: SampleName | null = null;
  private hornVoice: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  /** Menu theme element created at page load so it is already buffered when the first gesture arrives. */
  private menuEl: HTMLAudioElement | null = null;

  private loadTotal = 0;
  private loadDone = 0;
  /** Resolves when every sample is decoded and the menu theme can play through (failures count as done). */
  readonly loaded: Promise<void>;

  constructor() {
    // Browsers allow downloading and decoding before any gesture, only playback has to wait.
    if (typeof window === 'undefined') {
      this.loaded = Promise.resolve();
      return;
    }
    const el = new Audio();
    el.preload = 'auto';
    const theme = new Promise<void>((res) => {
      el.addEventListener('canplaythrough', () => res(), { once: true });
      el.addEventListener('error', () => res(), { once: true });
    });
    el.src = `${AUDIO_BASE}${MENU_TRACK}`;
    this.menuEl = el;
    const tasks = [...this.loadSamples(), theme];
    this.loadTotal = tasks.length;
    for (const t of tasks) void t.then(() => this.loadDone++);
    this.loaded = Promise.all(tasks).then(() => undefined);
    // Engine sounds aren't needed on the title screen: fetch them once the startup sounds are in.
    // Only the bytes: a profile is decoded when a race with that car starts (decoded, every car would take ~60 MB).
    void this.loaded.then(() => {
      for (const profile of new Set(Object.values(CAR_SOUND_PROFILE))) for (const [, file] of profileFiles(profile)) void this.fileBytes(file);
    });
  }

  /** The bytes of a file, fetched once (decoding detaches a buffer, so callers get a copy). */
  private fileBytes(file: string): Promise<ArrayBuffer | null> {
    let p = this.bytes.get(file);
    if (!p) {
      p = fetch(`${AUDIO_BASE}${file}`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
      this.bytes.set(file, p);
    }
    return p.then((b) => (b ? b.slice(0) : null));
  }

  /**
   * Decodes at the sound card's own rate once the context exists: a buffer at another rate is resampled on every
   * playback, which costs some top end. Before the first gesture an OfflineAudioContext at 48 kHz does it.
   */
  private decode(bytes: ArrayBuffer): Promise<AudioBuffer> {
    if (this.ctx) return this.ctx.decodeAudioData(bytes);
    const OAC = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    this.offline ??= new OAC(2, 1, DECODE_RATE);
    return this.offline.decodeAudioData(bytes);
  }

  /** Fetches and decodes one engine profile (cached). Null if it can't be loaded: the synth engine plays instead. */
  private loadBank(profile: string): Promise<CarSoundBank | null> {
    let p = this.banks.get(profile);
    if (p) return p;
    const def = SOUND_PROFILES[profile] ?? SOUND_PROFILES['car-1']!;
    p = (async () => {
      const bank: CarSoundBank = { profile, gears: def.gears, buffers: new Map(), gains: new Map(), ends: new Map(), revs: [], presence: def.presence };
      await Promise.all(profileFiles(profile).map(async ([clip, file]) => {
        try {
          const bytes = await this.fileBytes(file);
          if (!bytes) return;
          const buf = await this.decode(bytes);
          bank.buffers.set(clip, buf);
          bank.gains.set(clip, FILE_GAIN[file] ?? 1);
          bank.ends.set(clip, soundEnd(buf));
        } catch {
          // Missing clip: that state stays silent or keeps the previous clip.
        }
      }));
      bank.revs = (['rev-1', 'rev-2', 'rev-3'] as const).filter((c) => bank.buffers.has(c));
      for (let g = 1; g <= def.gears; g++) if (!bank.buffers.has(`gear-${g}`)) return null;
      return bank.buffers.has('start') ? bank : null;
    })();
    this.banks.set(profile, p);
    return p;
  }

  /** 0..1 share of the startup audio that is ready. */
  get loadProgress(): number {
    return this.loadTotal ? this.loadDone / this.loadTotal : 1;
  }
  private brakeVoice: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

  /** Must be called from a user gesture at least once. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      // A safety compressor that only catches peaks. (The old one had the default 30 dB knee, so it was squeezing
      // everything from about -29 dB up: engine and music lost their punch and sounded dull.)
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -8;
      comp.knee.value = 6;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      this.master.connect(comp).connect(this.ctx.destination);
      this.sfx = this.ctx.createGain();
      this.sfx.connect(this.master);
      this.raceBus = this.ctx.createGain();
      this.raceBus.connect(this.sfx);
      this.music = this.ctx.createGain();
      this.music.connect(this.master);
      const len = this.ctx.sampleRate * 2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolume();
      // The sound card runs at another rate than the startup decode: decode again so nothing is resampled on playback.
      if (this.ctx.sampleRate !== DECODE_RATE) {
        this.banks.clear();
        void Promise.all(SAMPLES.map(async (name) => {
          const bytes = await this.fileBytes(`sfx/${name}.mp3`);
          if (bytes) this.buffers.set(name, await this.decode(bytes).catch(() => this.buffers.get(name)!));
        }));
      }
      // Music asked for before the first gesture starts now.
      const mode = this.musicMode;
      this.musicMode = 'off';
      if (mode === 'menu') this.playMenuMusic();
      else if (mode === 'race') this.prepareRaceMusic();
      if (this.pendingRace) this.startRace(this.pendingRace, this.pendingPlayer);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  private loadSamples(): Promise<void>[] {
    // An OfflineAudioContext decodes without a gesture (and without the autoplay warning); AudioBuffers work in any context.
    return SAMPLES.map(async (name) => {
      try {
        const bytes = await this.fileBytes(`sfx/${name}.mp3`);
        if (bytes) this.buffers.set(name, await this.decode(bytes));
      } catch {
        // Missing or undecodable: the synthesised fallback plays instead.
      }
    });
  }

  /** Plays a sample through its loudness gain. Returns null if it is not loaded (caller falls back to synthesis). */
  private play(name: SampleName, vol = 1, rate = 1): { src: AudioBufferSourceNode; gain: GainNode } | null {
    const buf = this.buffers.get(name);
    if (!this.ctx || !buf) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = vol * (FILE_GAIN[`sfx/${name}.mp3`] ?? 1);
    src.connect(g).connect(this.sfx);
    src.start();
    if (name.startsWith('ui/')) this.lastUi = performance.now();
    return { src, gain: g };
  }

  // ---- Music -----------------------------------------------------------------

  /** Opening, menus, garage and results: the menu theme on a loop. Keeps playing if it already is. */
  playMenuMusic(): void {
    if (this.musicMode === 'menu') return;
    this.musicMode = 'menu';
    this.raceMusicLive = false;
    if (!this.ctx) return;
    this.fadeOutAll(1.5);
    const d = this.deck(MENU_TRACK, true);
    if (d) this.fadeIn(d, 1.5);
  }

  /** Entering a race: the menu theme fades out and the track stays quiet through the countdown. */
  prepareRaceMusic(): void {
    this.musicMode = 'race';
    this.raceMusicLive = false;
    if (!this.ctx) return;
    this.fadeOutAll(1.2);
  }

  /** Called at GO: the first track of the race playlist fades in slowly. */
  fadeInRaceMusic(): void {
    if (this.musicMode !== 'race' || this.raceMusicLive || !this.ctx) return;
    this.raceMusicLive = true;
    this.nextRaceTrack(RACE_FADE_IN, 1.5);
  }

  /** Dev panel: cross-fade to the next race track now. */
  devNextTrack(): void {
    if (this.musicMode !== 'race' || !this.raceMusicLive || !this.ctx) return;
    for (const d of this.decks) if (!d.handedOver) {
      d.handedOver = true;
      this.fadeOut(d, 2);
    }
    this.nextRaceTrack(2);
  }

  /** Dev panel: play one sample at its normal level. */
  devPlay(name: SampleName): void {
    this.unlock();
    this.play(name, 0.8);
  }

  /** Pause menu: music drops under. */
  duckMusic(on: boolean): void {
    this.ducked = on;
    this.applyVolume();
  }

  stopMusic(): void {
    this.musicMode = 'off';
    this.raceMusicLive = false;
    this.fadeOutAll(1);
  }

  /** Shuffled playlist; a reshuffle never repeats the track that just played. */
  private takeRaceTrack(): string {
    if (!this.queue.length) {
      this.queue = [...RACE_TRACKS];
      for (let i = this.queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.queue[i], this.queue[j]] = [this.queue[j]!, this.queue[i]!];
      }
      if (this.queue[0] === this.lastRaceTrack) this.queue.push(this.queue.shift()!);
    }
    this.lastRaceTrack = this.queue.shift()!;
    return this.lastRaceTrack;
  }

  private nextRaceTrack(fadeIn: number, delay = 0): void {
    const d = this.deck(this.takeRaceTrack(), false);
    if (!d) return;
    this.fadeIn(d, fadeIn, delay);
    // A race can outlast a track: shortly before the end, cross-fade into the next one.
    d.el.addEventListener('timeupdate', () => {
      if (d.handedOver || this.musicMode !== 'race' || !isFinite(d.el.duration)) return;
      if (d.el.duration - d.el.currentTime <= CROSSFADE) {
        d.handedOver = true;
        this.nextRaceTrack(CROSSFADE);
        this.fadeOut(d, CROSSFADE);
      }
    });
    // Safety net if timeupdate was too coarse to catch the window.
    d.el.addEventListener('ended', () => {
      if (!d.handedOver && this.musicMode === 'race') {
        d.handedOver = true;
        this.nextRaceTrack(2);
      }
      this.dropDeck(d);
    });
  }

  private deck(file: string, loop: boolean): Deck | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    let el: HTMLAudioElement;
    if (file === MENU_TRACK && this.menuEl) {
      el = this.menuEl;
      this.menuEl = null;
    } else {
      el = new Audio(`${AUDIO_BASE}${file}`);
    }
    el.loop = loop;
    el.preload = 'auto';
    const src = ctx.createMediaElementSource(el);
    const fade = ctx.createGain();
    fade.gain.value = 0;
    const trim = ctx.createGain();
    trim.gain.value = (FILE_GAIN[file] ?? 1) * (file === MENU_TRACK ? 1 : RACE_MUSIC_BOOST);
    src.connect(trim).connect(fade).connect(this.music);
    const d: Deck = { file, el, src, fade, handedOver: false };
    this.decks.push(d);
    void el.play().catch(() => this.dropDeck(d));
    return d;
  }

  private fadeIn(d: Deck, seconds: number, delay = 0): void {
    const t = this.ctx!.currentTime + delay;
    d.fade.gain.cancelScheduledValues(0);
    d.fade.gain.setValueAtTime(0, this.ctx!.currentTime);
    d.fade.gain.setValueAtTime(0.0001, t);
    // Equal-power-ish: a slow start sounds more natural than a linear ramp.
    d.fade.gain.setTargetAtTime(1, t, seconds / 3.5);
  }

  private fadeOut(d: Deck, seconds: number): void {
    const now = this.ctx!.currentTime;
    d.fade.gain.cancelScheduledValues(0);
    d.fade.gain.setValueAtTime(d.fade.gain.value, now);
    d.fade.gain.linearRampToValueAtTime(0, now + seconds);
    window.setTimeout(() => this.dropDeck(d), seconds * 1000 + 100);
  }

  private fadeOutAll(seconds: number): void {
    for (const d of [...this.decks]) {
      d.handedOver = true;
      this.fadeOut(d, seconds);
    }
  }

  private dropDeck(d: Deck): void {
    const i = this.decks.indexOf(d);
    if (i < 0) return;
    this.decks.splice(i, 1);
    d.el.pause();
    d.src.disconnect();
    d.fade.disconnect();
    d.el.removeAttribute('src');
    d.el.load();
  }

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  setVolume(v: number, muted: boolean, music = this.musicVolume, sfx = this.sfxVolume): void {
    this.volume = v;
    this.muted = muted;
    this.musicVolume = music;
    this.sfxVolume = sfx;
    this.applyVolume();
  }

  private applyVolume(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.9, t, 0.05);
    this.music.gain.setTargetAtTime(this.musicVolume * MUSIC_LEVEL * (this.ducked ? 0.35 : 1), t, 0.15);
    this.sfx.gain.setTargetAtTime(this.sfxVolume, t, 0.05);
  }

  private noiseLoop(filterType: BiquadFilterType, freq: number, q: number): NoiseLoop {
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
    src.connect(filter).connect(gain).connect(this.raceBus);
    src.start();
    return { src, gain, filter };
  }

  /**
   * Create continuous voices for a race with `cars` cars. With `player`, that car's engine plays its sampled sound
   * profile: the door shuts, the engine starts and idles, then gears follow the speed.
   */
  startRace(cars: number, player?: PlayerCarSound): void {
    this.pendingRace = cars;
    this.pendingPlayer = player;
    if (!this.ctx) return;
    this.stopRace();
    this.pendingRace = cars;
    this.pendingPlayer = player;
    const ctx = this.ctx;
    const token = this.raceToken;
    if (player) {
      this.playerIndex = player.index;
      this.play('race/door', 0.8);
      const t0 = performance.now();
      const profile = CAR_SOUND_PROFILE[player.carId] ?? 'car-1';
      // Keep one decoded profile at a time (the bytes stay cached).
      for (const k of [...this.banks.keys()]) if (k !== profile) this.banks.delete(k);
      void this.loadBank(profile).then((bank) => {
        if (!bank || token !== this.raceToken || !this.ctx) return;
        // A slow download: start the engine straight away instead of waiting the rest of the door delay.
        const late = (performance.now() - t0) / 1000;
        this.playerEngine = new PlayerEngine(this.ctx, this.raceBus, bank, player.topSpeed, PLAYER_ENGINE_LEVEL, Math.max(0, DOOR_TO_START - late));
      });
    }
    this.raceBus.gain.cancelScheduledValues(0);
    this.raceBus.gain.setValueAtTime(1, ctx.currentTime);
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
      filter.connect(gain).connect(pan).connect(this.raceBus);
      osc1.start();
      osc2.start();
      this.engines.push({ osc1, osc2, filter, gain, pan, rpm: 0 });
    }
    this.screech = this.noiseLoop('bandpass', 1900, 7);
    this.whoosh = this.noiseLoop('lowpass', 900, 1);
    this.wind = this.noiseLoop('lowpass', 400, 0.7);
    this.scrapeLoop = this.noiseLoop('bandpass', 1100, 1.6);
    if (this.windCold > 0) this.startColdWind();
  }

  /** Scraping along a wall: 0 = clear, else the car's speed (m/s). One continuous grind instead of a hit per tick. */
  scrape(speed: number): void {
    if (!this.ctx || !this.scrapeLoop) return;
    const t = this.ctx.currentTime;
    const k = speed > 0 ? Math.min(1, 0.3 + speed / 60) : 0;
    this.scrapeLoop.gain.gain.setTargetAtTime(k * 0.2, t, k > 0 ? 0.03 : 0.08);
    this.scrapeLoop.filter.frequency.setTargetAtTime(700 + k * 900, t, 0.1);
  }

  /** Pause menu: engines and loops fade out, then come back on resume. */
  pauseRace(paused: boolean): void {
    if (!this.ctx) return;
    this.raceBus.gain.setTargetAtTime(paused ? 0 : 1, this.ctx.currentTime, 0.06);
    if (paused) {
      this.brake(false);
      this.drift(false);
    }
  }

  stopRace(): void {
    this.pendingRace = 0;
    this.pendingPlayer = undefined;
    this.raceToken++;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.playerEngine?.dispose();
    this.playerEngine = null;
    this.playerIndex = -1;
    this.drift(false);
    if (this.hornVoice) {
      this.hornVoice.src.stop(t + 0.1);
      this.hornVoice = null;
    }
    for (const e of this.engines) {
      e.gain.gain.setTargetAtTime(0, t, 0.05);
      e.osc1.stop(t + 0.3);
      e.osc2.stop(t + 0.3);
    }
    this.engines = [];
    for (const v of [this.screech, this.whoosh, this.wind, this.scrapeLoop]) {
      v?.gain.gain.setTargetAtTime(0, t, 0.05);
      v?.src.stop(t + 0.3);
    }
    this.screech = this.whoosh = this.wind = this.scrapeLoop = null;
    this.stopColdWind();
  }

  /**
   * Frostpeak's ambience: the recorded freezing wind on a seamless loop. The clip (13.4 s) fades in and out at its
   * ends and gusts throughout, so copies of its middle (0.9-13.0 s) overlap with 2.5 s equal-power crossfades.
   * Runs through the race bus (fades with the pause menu); ducked at speed and in the gallery by `loops`.
   */
  startColdWind(): void {
    const ctx = this.ctx;
    if (!ctx || this.coldGain) return;
    const token = this.raceToken;
    this.coldBuf ??= (async () => {
      try {
        const bytes = await this.fileBytes(`sfx/${COLD_WIND}.mp3`);
        return bytes ? await this.decode(bytes) : null;
      } catch {
        return null;
      }
    })();
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.raceBus);
    this.coldGain = out;
    void this.coldBuf.then((buf) => {
      if (!buf || token !== this.raceToken || this.coldGain !== out) return;
      const fileGain = FILE_GAIN[`sfx/${COLD_WIND}.mp3`] ?? 1;
      const A = 0.9;
      const B = Math.min(buf.duration - 0.35, 13.0);
      const XF = 2.5;
      const len = B - A;
      const fadeIn = new Float32Array(32).map((_, i) => Math.sin((i / 31) * Math.PI / 2) * fileGain);
      const fadeOut = new Float32Array(32).map((_, i) => Math.cos((i / 31) * Math.PI / 2) * fileGain);
      const voice = (at: number): void => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.setValueCurveAtTime(fadeIn, at, XF);
        g.gain.setValueCurveAtTime(fadeOut, at + len - XF, XF);
        src.connect(g).connect(out);
        src.start(at, A, len);
        src.onended = () => { this.coldVoices = this.coldVoices.filter((v) => v !== src); g.disconnect(); };
        this.coldVoices.push(src);
      };
      let next = ctx.currentTime + 0.05;
      const queue = (): void => {
        if (this.coldGain !== out) return;
        while (next < ctx.currentTime + 3) {
          voice(next);
          next += len - XF;
        }
        this.coldTimer = window.setTimeout(queue, 1000);
      };
      queue();
    });
  }

  private stopColdWind(): void {
    window.clearTimeout(this.coldTimer);
    if (!this.ctx || !this.coldGain) return;
    const t = this.ctx.currentTime;
    this.coldGain.gain.setTargetAtTime(0, t, 0.15);
    for (const v of this.coldVoices) v.stop(t + 1);
    this.coldVoices = [];
    const g = this.coldGain;
    window.setTimeout(() => g.disconnect(), 1500);
    this.coldGain = null;
  }

  /** Per-frame update of a car's engine. distance in metres to the listener, pan -1..1. */
  engine(i: number, speed: number, throttle: number, nitro: boolean, distance: number, pan: number, airborne: boolean): void {
    const e = this.engines[i];
    if (!e || !this.ctx) return;
    if (i === this.playerIndex && this.playerEngine?.running) {
      // The sampled engine has taken over this car.
      e.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      return;
    }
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

  /** Per-frame update of the player's sampled engine (no-op until its sounds are loaded). */
  playerCar(input: PlayerEngineInput): void {
    this.playerEngine?.update(input);
  }

  /**
   * Drift screech from the recorded samples: a random one starts when the slide starts; a long slide chains the next
   * one in before the current one dies away; the end of the slide lets it fade.
   */
  drift(on: boolean, speed = 0): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const cur = this.driftVoice;
    if (!on) {
      if (cur) {
        cur.gain.gain.setTargetAtTime(0, t, 0.09);
        cur.src.stop(t + 0.5);
        this.driftVoice = null;
      }
      return;
    }
    if (cur && t - cur.started < cur.len * 0.55) return;
    let name = DRIFTS[Math.floor(Math.random() * DRIFTS.length)]!;
    if (name === this.lastDrift) name = DRIFTS[(DRIFTS.indexOf(name) + 1) % DRIFTS.length]!;
    const buf = this.buffers.get(name);
    if (!buf) return;
    this.lastDrift = name;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 0.96 + Math.random() * 0.08;
    const g = this.ctx.createGain();
    const level = DRIFT_LEVEL * Math.min(1, 0.55 + speed / 60) * (FILE_GAIN[`sfx/${name}.mp3`] ?? 1);
    // A chained sample fades in over the old one's tail; the first of a slide bites at once.
    g.gain.setValueAtTime(cur ? 0 : level * 0.6, t);
    g.gain.linearRampToValueAtTime(level, t + (cur ? 0.25 : 0.05));
    src.connect(g).connect(this.raceBus);
    // The recordings open with a short quiet lead-in: skip it.
    src.start(t, cur ? 0.12 : 0.18);
    if (cur) {
      cur.gain.gain.setTargetAtTime(0, t + 0.1, 0.12);
      cur.src.stop(t + 0.8);
    }
    this.driftVoice = { src, gain: g, name, started: t, len: buf.duration / src.playbackRate.value };
  }

  /** H: the horn. A new press restarts it. */
  horn(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.hornVoice) {
      this.hornVoice.gain.gain.setTargetAtTime(0, t, 0.02);
      this.hornVoice.src.stop(t + 0.1);
    }
    const v = this.play('race/horn', 0.7);
    if (!v) {
      this.tone('square', 415, 415, 0.5, 0.06);
      this.tone('square', 523, 523, 0.5, 0.05);
      return;
    }
    // Through the race bus, so pausing silences it like the engine.
    v.gain.disconnect();
    v.gain.connect(this.raceBus);
    this.hornVoice = v;
  }

  /** Another player's horn (online), heard from their car: quieter with distance, panned to its side. */
  hornAt(distance: number, pan: number): void {
    if (!this.ctx) return;
    const vol = 0.75 * Math.min(1, 14 / (14 + Math.max(0, distance - 6)));
    if (vol < 0.03) return;
    const v = this.play('race/horn', vol);
    if (!v) {
      this.tone('square', 415, 415, 0.5, 0.05 * vol);
      return;
    }
    const p = this.ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    v.gain.disconnect();
    v.gain.connect(p).connect(this.raceBus);
  }

  /** `draft`: 0-1 slipstream strength (an airy swell on the wind loop). */
  /**
   * Passing a roadside object (Burnout-style pass-by): a band-passed noise swell that sweeps down in pitch as it goes
   * by, panned to its side. `size` 0 = post or lamp, 1 = gantry or pylon, 2 = tunnel mouth; `near` 0..1 = how close.
   */
  passBy(size: number, pan: number, speed: number, near: number): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const k = Math.min(1, Math.max(0, (speed - 22) / 40));
    const vol = k * (0.05 + size * 0.05) * (0.35 + near * 0.65);
    if (vol < 0.004) return;
    const t = ctx.currentTime;
    const dur = 0.16 + size * 0.14 + (1 - k) * 0.08;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.4 - size * 0.35;
    const f0 = (size >= 2 ? 900 : 1700 + k * 1300) * (0.9 + Math.random() * 0.2);
    // Doppler: pitch high on the approach, falling as it passes.
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f0 * 0.45, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    src.connect(f).connect(g).connect(p).connect(this.raceBus);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.02);
  }

  loops(drift: number, nitro: boolean, speed: number, draft = 0, tunnel = 0): void {
    if (!this.ctx || !this.screech || !this.whoosh || !this.wind) return;
    const t = this.ctx.currentTime;
    // The recorded drift samples (drift()) replace the synth screech once they are loaded.
    const sampled = this.buffers.has('race/drift-1');
    this.screech.gain.gain.setTargetAtTime(sampled ? 0 : drift * 0.16, t, 0.04);
    // A slow wobble, not a new random pitch every frame (that sounded like static).
    this.screech.filter.frequency.setTargetAtTime(1800 + Math.sin(t * 7) * 140 + Math.sin(t * 2.3) * 90, t, 0.06);
    this.whoosh.gain.gain.setTargetAtTime(nitro ? 0.22 : 0, t, 0.08);
    this.whoosh.filter.frequency.setTargetAtTime(nitro ? 2600 : 800, t, 0.25);
    const w = Math.max(0, speed - 15) / 50;
    // In a tunnel the rush of air is louder and boomier, the walls close by.
    // Cold wind (Frostpeak): the recorded wind carries the gusts; the synth wind only turns thinner and hissier.
    const c = this.windCold * (1 - tunnel);
    const gust = 0;
    if (this.coldGain) {
      // Clear when standing or slow, under the engine and the rush of air at speed, muffled in the gallery.
      const duck = 1 - 0.45 * Math.min(1, Math.max(0, speed - 10) / 45);
      this.coldGain.gain.setTargetAtTime(COLD_WIND_LEVEL * duck * (1 - tunnel * 0.75), t, 0.3);
    }
    this.wind.gain.gain.setTargetAtTime(Math.min(0.12, w * 0.12) * (1 + tunnel * 1.4) + draft * 0.1 + gust, t, 0.1);
    this.wind.filter.frequency.setTargetAtTime((300 + w * 900) * (1 - tunnel * 0.4) * (1 + c * 0.55) + c * 450 + draft * 1400, t, 0.1);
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
    if (this.play('race/coin', 0.55, 0.96 + Math.random() * 0.08)) return;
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
    // Hard hits get the crash sample; light scrapes stay synthesised.
    if (strength > 4 && this.play('race/crash', Math.min(1, 0.25 + strength * 0.05), 0.92 + Math.random() * 0.16)) return;
    this.burst('bandpass', 1100, 0.16, Math.min(0.45, 0.1 + strength * 0.03), 2);
    this.tone('triangle', 180, 90, 0.12, 0.12);
  }
  /** A snowman burst by a car: a soft muffled thump of snow. `near` 0..1 (1 = at the listener). */
  snowPoof(near: number, pan: number): void {
    if (!this.ctx || near < 0.03) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const v = 0.08 + near * 0.32;
    for (const [type, f0, f1, dur, vol] of [['lowpass', 900, 220, 0.32, v], ['bandpass', 2600, 1200, 0.18, v * 0.45]] as const) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      src.connect(f).connect(g).connect(p).connect(this.raceBus);
      src.start(t, Math.random() * 1.5);
      src.stop(t + dur + 0.02);
    }
  }
  hazard(): void {
    if (this.play('race/crash', 0.8)) return;
    this.burst('lowpass', 900, 0.3, 0.5);
    this.tone('square', 160, 60, 0.2, 0.15);
  }
  boost(): void {
    this.tone('sawtooth', 220, 880, 0.35, 0.08);
    this.burst('highpass', 2000, 0.4, 0.12);
  }
  nitroStart(): void {
    if (this.play('race/nitro', 0.75)) return;
    this.burst('bandpass', 700, 0.35, 0.25, 0.8);
  }
  trick(): void {
    [660, 880, 1100, 1320].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.1, i * 0.06));
  }
  /** Pulled out of a slipstream. */
  slingshot(): void {
    this.burst('bandpass', 1600, 0.45, 0.22, 0.7);
    this.tone('sawtooth', 160, 620, 0.4, 0.06);
  }
  /** Nitro for attacking (overtake, close pass, bump): a quick rising chime, brighter for a close pass. */
  /** Nitro bottle: a bright rising blip; mystery box: a three-note arpeggio, higher the bigger the haul. */
  pickup(kind: 'bottle' | 'box', size = 0): void {
    if (kind === 'bottle') {
      this.tone('triangle', 660, 1320, 0.12, 0.1);
      this.burst('highpass', 3000, 0.12, 0.05);
      return;
    }
    const base = 523 * (1 + size * 0.5);
    this.tone('square', base, base, 0.08, 0.06);
    this.tone('square', base * 1.25, base * 1.25, 0.08, 0.06, 0.07);
    this.tone('triangle', base * 1.5, base * 2, 0.22, 0.09, 0.14);
  }
  nitroBonus(close: boolean): void {
    const f = close ? 990 : 784;
    this.tone('triangle', f, f * 1.5, 0.16, 0.11);
    this.tone('sine', f * 1.5, f * 2, 0.22, 0.08, 0.07);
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
    this.play('race/crash', 0.6, 0.8);
    this.tone('sine', 600, 80, 0.9, 0.12);
  }
  click(): void {
    if (this.play('ui/select', 0.8)) return;
    this.tone('square', 1400, 900, 0.04, 0.05);
  }
  hover(): void {
    // Keyboard move only (MenuNav). If the move itself already made a sound (e.g. switching cars), don't stack another.
    if (performance.now() - this.lastUi < 80) return;
    if (this.play('ui/move', 0.55)) return;
    this.tone('sine', 2200, 2200, 0.025, 0.025);
  }
  back(): void {
    if (this.play('ui/back', 0.7)) return;
    this.tone('square', 900, 600, 0.05, 0.05);
  }
  carSelect(): void {
    if (this.play('ui/car-select', 0.8)) return;
    this.tone('sine', 2200, 2200, 0.025, 0.025);
  }
  /** Confirm button that launches a race. */
  raceStart(): void {
    if (this.play('race/start', 0.9)) return;
    this.click();
  }
  /** Brake pressed at speed: tyre squeal sample, scaled by speed. Released early: it fades. */
  brake(on: boolean, speed = 0): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (on && !this.brakeVoice) {
      const v = this.play('race/brake', Math.min(1, 0.3 + (speed - 18) / 40));
      if (!v) return;
      const src = v.src;
      this.brakeVoice = v;
      src.onended = () => {
        if (this.brakeVoice?.src === src) this.brakeVoice = null;
      };
    } else if (!on && this.brakeVoice) {
      this.brakeVoice.gain.gain.setTargetAtTime(0, t, 0.08);
      this.brakeVoice.src.stop(t + 0.4);
      this.brakeVoice = null;
    }
  }
  purchase(): void {
    if (this.play('ui/purchase', 0.9)) return;
    [784, 988, 1318].forEach((f, i) => this.tone('triangle', f, f, 0.2, 0.12, i * 0.07));
  }
  error(): void {
    this.tone('square', 220, 150, 0.18, 0.08);
  }
}
