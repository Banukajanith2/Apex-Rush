import type * as THREE from 'three';
import {
  BotDriver,
  DIFFICULTY_RUBBER,
  DIFFICULTY_SKILL,
  LEVELS,
  PAINTS,
  TIME_TRIAL_PB_BONUS,
  botRacer,
  getTrackDef,
  levelRaceConfig,
  passed,
  payout,
  starsFor,
  type PlayerChoice,
  type RaceConfig,
  type TimeOfDay,
} from '@apex/shared';
import { GameRenderer } from './render/renderer';
import { loadEnvPack, preloadEnv, trackAssets, envFilesReady, fileWeight, packWeight } from './render/envPack';
import { THEMES } from './render/themes';
import { photoSkyFor } from './render/photoSky';
import { loadingScreen, preloadLoadingShot, type LoadingScreen } from './ui/loadingScreen';
import { AutoQuality } from './render/autoQuality';
import * as MP from './ui/multiplayer';
import { ProceduralCarFactory, type CarFactory } from './render/carFactory';
import { HumanController, Keyboard } from './input/keyboard';
import { CAMERA_MODES } from './render/chaseCamera';
import { AudioEngine } from './audio/audio';
import { RaceScreen, type RaceResult, type RaceSetup } from './game/raceScreen';
import { RaceController } from './game/raceController';
import { GarageScene } from './render/garage';
import { LobbyScene } from './render/lobbyScene';
import { sunOnCar } from './render/spotPatch';
import { awardRace } from './save/profile';
import { LocalStorageSaveStore, type SaveData, type SaveStore } from './save/saveStore';
import { h } from './ui/dom';
import { MenuNav } from './ui/nav';
import * as M from './ui/menus';
import { wornVinyl } from './ui/paint';
import { DevPanel, type DevHost, type DevRaceOptions } from './ui/devPanel';
import { CAMPAIGN_LENGTH, CARS, TIME_TRIAL_SEED, cleanUpgrades, cleanWheels, countsForStats, maxUpgrades, stockUpgrades, humansIn, outcomeOf, parseRoomCode } from '@apex/shared';
import { playerStats } from './net/playerStats';
import { account } from './net/account';
import { addMatch, makeEntry } from './net/matchLog';

type Mode = 'menu' | 'garage' | 'lobby' | 'race';

/** Top-level game: owns renderer, input, audio, save and the current mode. */

/** The menu background (user): these three, each with only the player's car, shown in turn. */
const MENU_SCENES: { trackId: string; time: TimeOfDay }[] = [
  { trackId: 'skyline', time: 'day' },
  { trackId: 'neon', time: 'night' },
  { trackId: 'sunset', time: 'dusk' },
];
const MENU_SCENE_TIME = 24;
/** How long the title's logo intro plays before the menu maps start building (styles.css `logoInL` .. `logoBarIn`). */
const TITLE_LOGO_MS = 2600;
export class App implements M.MenuCtx, DevHost {
  readonly renderer: GameRenderer;
  readonly keyboard = new Keyboard();
  readonly human: HumanController;
  readonly factory: CarFactory = new ProceduralCarFactory();
  readonly audio = new AudioEngine();
  readonly store: SaveStore = new LocalStorageSaveStore();
  save: SaveData;
  mode: Mode = 'menu';
  race: RaceScreen | null = null;
  /** The loading screen while a race is being prepared (startRace), and a counter that cancels a stale load. */
  private loading: LoadingScreen | null = null;
  private loadToken = 0;
  /** The loading screen while the menu background is built after a race (null otherwise). */
  private menuLoading: LoadingScreen | null = null;
  /**
   * The menu background: one scene per MENU_SCENES entry, each with only the player's car, shown in turn. Built at
   * the first load (the title's loading bar waits for them) and again behind a loading screen after a race; thrown
   * away when a race starts, so the race has the memory.
   */
  private menuScenes: RaceController[] = [];
  private menuIdx = 0;
  private menuTimer = 0;
  private menuFading = false;
  private menuBuilding: Promise<void> | null = null;
  private menuToken = 0;
  /** The car shown in the menu scenes (lookKey), and a pending restyle after a garage change. */
  private menuLook = '';
  private restyleTimer = 0;
  private firstMenu = true;
  /** 0..1: how far the menu background is built (the title screen's loading bar includes it). */
  menuProgress = 0;
  private readonly bgFade = h('div', { class: 'bg-fade' });
  private garageScene: GarageScene | null = null;
  private lobbyScene: LobbyScene | null = null;
  private readonly screenLayer: HTMLElement;
  private readonly overlayLayer: HTMLElement;
  private screenBack: (() => void) | null = null;
  private overlayBack: (() => void) | null = null;
  private readonly nav: MenuNav;
  private last = 0;
  private time = 0;
  private lastSetup: RaceSetup | null = null;
  /** The online race in progress (multiplayer), with what its results screen buttons do. */
  private online: M.OnlineRace | null = null;
  /** Online races keep running in a hidden tab (no animation frames there): see startHiddenSim. */
  private hiddenSim = 0;
  private lastFrameAt = 0;
  private lastSimAt = 0;
  /** Seconds the hidden-tab timer simulated since the last animation frame (that frame must not step them again). */
  private simulatedSinceFrame = 0;
  private readonly autoQuality = new AutoQuality((q) => {
    this.save.settings.quality = q;
    this.persist();
    this.applySettings();
  });

  constructor(readonly canvas: HTMLCanvasElement, readonly ui: HTMLElement) {
    this.renderer = new GameRenderer(canvas);
    canvas.after(this.bgFade);
    this.human = new HumanController(this.keyboard);
    // Terrain textures and the tree/rock pack (Skyline, ~6.5 MB) download in the background once the title screen's
    // own sounds are in: started together, they slowed the loading bar to a crawl on a slow line.
    void this.audio.loaded.then(() => {
      preloadEnv();
      preloadLoadingShot();
    });
    this.save = this.store.load();
    this.screenLayer = h('div', { class: 'layer screens' });
    this.overlayLayer = h('div', { class: 'layer overlays' });
    ui.append(this.screenLayer, this.overlayLayer);
    // The move sound plays only when the arrow keys move the selection, never on mouse hover or automatic focus.
    this.nav = new MenuNav(() => (this.overlayLayer.firstElementChild as HTMLElement) ?? (this.screenLayer.firstElementChild as HTMLElement), () => this.audio.hover());
    const unlock = (): void => this.audio.unlock();
    window.addEventListener('keydown', unlock);
    window.addEventListener('pointerdown', unlock);
    // F3: developer test panel.
    this.dev = new DevPanel(this);
    ui.append(this.dev.root);
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'F3') return;
      e.preventDefault(); // F3 is the browser's find-in-page.
      this.dev.toggle();
    });
    this.applySettings();
  }

  readonly dev: DevPanel;

  get webgl(): THREE.WebGLRenderer {
    return this.renderer.renderer;
  }

  // ---- Dev panel (F3) ----------------------------------------------------------

  private lastDev: DevRaceOptions | null = null;

  startDevRace(o: DevRaceOptions): void {
    this.lastDev = o;
    const skill = DIFFICULTY_SKILL[o.difficulty];
    const level = o.difficulty === 'easy' ? 3 : o.difficulty === 'normal' ? 12 : 24;
    const bots = Array.from({ length: o.bots }, (_, i) => botRacer(i, level + i, skill - i * 0.05, o.color));
    const cfg: RaceConfig = {
      mode: 'quick',
      trackId: o.trackId,
      reversed: o.reversed,
      laps: o.laps,
      timeOfDay: o.timeOfDay,
      hazardDensity: o.hazards,
      seed: Date.now() & 0xffffff,
      rubberBand: DIFFICULTY_RUBBER[o.difficulty],
      coins: o.coins,
      balancedCars: o.balanced,
      catchUp: o.catchUp,
      racers: [...bots, { id: 'you', name: this.save.playerName, carId: o.carId, color: o.color, kind: 'human' }],
    };
    const track = getTrackDef(o.trackId);
    // The autopilot is switched on once the race is built (buildRace): it loads behind the loading screen first.
    this.startRace({ config: cfg, title: 'DEV TEST', subtitle: `${track.name} · ${o.timeOfDay}${o.reversed ? ' · reversed' : ''}`, dev: true });
  }

  devAddCoins(n: number): void {
    this.save.coins += n;
    this.persist();
  }

  devUnlockCars(): void {
    for (const c of CARS) if (!this.save.ownedCars.includes(c.id)) {
      this.save.ownedCars.push(c.id);
      this.save.upgrades[c.id] = stockUpgrades();
    }
    this.persist();
  }

  devMaxUpgrades(): void {
    for (const id of this.save.ownedCars) this.save.upgrades[id] = maxUpgrades(id);
    this.persist();
  }

  devUnlockLevels(): void {
    this.save.campaign.passed = new Array(CAMPAIGN_LENGTH).fill(true);
    this.persist();
  }

  start(): void {
    const p = new URLSearchParams(location.search);
    if (p.has('track')) {
      // Dev shortcut: straight into a quick race.
      this.startQuick({ trackId: p.get('track')!, laps: Number(p.get('laps') ?? 3), difficulty: 'normal', timeOfDay: (p.get('time') as TimeOfDay) ?? getTrackDef(p.get('track')!).defaultTime, reversed: p.has('rev') });
    } else if (p.has('level')) {
      this.startCampaign(Number(p.get('level')));
    } else if (p.has('room')) {
      // Invite link: straight to the join screen with the code filled in (one click joins; that click also unlocks audio).
      M.skipIntro();
      MP.multiplayerMenu(this, parseRoomCode(p.get('room')!) ?? '');
    } else {
      this.mainMenu();
    }
    // A save linked to a Google account signs in and syncs with its cloud copy.
    account(this).start();
    requestAnimationFrame((t) => this.loop(t));
  }

  // ---- MenuCtx ---------------------------------------------------------------

  persist(): void {
    account(this).touched();
    this.store.save(this.save);
    // A new car, paint, design, wheels or nitro in the garage: the menu scenes follow while the garage is on screen.
    if (this.menuScenes.length && this.mode === 'garage' && this.lookKey() !== this.menuLook) {
      clearTimeout(this.restyleTimer);
      this.restyleTimer = window.setTimeout(() => this.restyleMenuCar(), 250);
    }
  }

  /** The cloud copy of a Google-linked save arrived, or signing out started a new game (net/account.ts). */
  adoptSave(data: SaveData, redraw: boolean): void {
    this.save = data;
    this.persist();
    this.applySettings();
    if (!redraw || this.mode === 'race') return;
    // The title screen refreshes in place (rebuilding it would skip "press any key", which unlocks audio).
    if (!M.refreshMainMenu(this)) this.mainMenu();
  }

  racing(): boolean {
    return this.mode === 'race' || !!this.race;
  }

  show(el: HTMLElement, back?: () => void): void {
    // Any screen change ends a race that is still alive, whatever `mode` says: callers used to flip mode to 'menu' first,
    // which skipped this and left the race (and its engine sounds) running under the menus.
    if (this.race || this.loading) this.endRace();
    if (this.mode === 'race') this.mode = 'menu';
    // The lobby stage stays behind the lobby's own screens (room, race settings); any other screen leaves it.
    if (this.mode === 'lobby' && !el.classList.contains('lobby-stage')) this.mode = 'menu';
    // The menu background. At the first load it builds behind the title's loading bar; after a race (or a quality
    // change) behind a loading screen: built right away it froze the game for ~1.5 s per scene (the build, then the
    // first frame compiling its shaders; user). The lobby has its own stage and builds nothing.
    let deferred = false;
    if (this.menuScenes.length) {
      if (this.lookKey() !== this.menuLook) this.restyleMenuCar();
      this.restoreView();
    } else if (!this.menuBuilding && !el.classList.contains('lobby-stage')) {
      if (this.firstMenu) {
        this.firstMenu = false;
        void this.buildMenuScenes((p) => (this.menuProgress = p), TITLE_LOGO_MS);
      } else {
        deferred = true;
        this.loadMenuBackground();
      }
    }
    this.audio.playMenuMusic();
    this.overlay(null);
    this.swapScreen(el);
    this.screenBack = back ?? null;
    this.nav.enabled = !deferred;
    requestAnimationFrame(() => this.nav.focusFirst());
  }

  /**
   * Put a new screen in place with a directional transition: going back (Back button or Esc) slides the new screen
   * in from the left and the old one out to the right; going forward the other way round. A screen redrawing itself
   * (same kind of screen) swaps without animation.
   */
  private swapScreen(el: HTMLElement): void {
    const old = this.screenLayer.firstElementChild as HTMLElement | null;
    const dir = document.body.dataset.navDir === 'back' ? 'back' : 'fwd';
    delete document.body.dataset.navDir;
    const kind = (x: HTMLElement): string => `${x.className.replace(/\s*(enter|exit)-\w+|\s*screen-exit/g, '')}|${x.querySelector('h1')?.textContent ?? ''}`;
    const animate = !!old && old !== el && old.classList.contains('screen') && kind(old) !== kind(el) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || !old) {
      this.screenLayer.replaceChildren(el);
      return;
    }
    el.classList.add(`enter-${dir}`);
    // The old screen fades out on top while the new one waits underneath. It must stay where it is in the DOM:
    // removing and re-inserting it would restart every animation inside it (the screen flashed back in).
    for (const c of [...this.screenLayer.children]) if (c !== old) c.remove();
    this.screenLayer.insertBefore(el, old);
    // Inert and hidden: focus, the arrow keys and screen readers skip it.
    old.setAttribute('inert', '');
    old.setAttribute('aria-hidden', 'true');
    old.classList.add('screen-exit', `exit-${dir}`);
    setTimeout(() => old.remove(), 230);
  }

  overlay(el: HTMLElement | null, back?: () => void): void {
    this.overlayLayer.replaceChildren(...(el ? [el] : []));
    this.overlayBack = el ? (back ?? null) : null;
    if (el) requestAnimationFrame(() => this.nav.focusFirst());
  }

  gpuInfo(): { name: string; integrated: boolean } {
    return this.renderer.gpuInfo();
  }

  enableAutoQuality(): void {
    const st = this.save.settings;
    st.autoQuality = true;
    st.quality = 'high';
    this.autoQuality.restart();
  }

  mainMenu(): void {
    M.mainMenu(this);
  }

  applySettings(): void {
    const st = this.save.settings;
    this.audio.setVolume(st.volume, st.muted, st.musicVolume, st.sfxVolume);
    if (this.renderer.quality !== st.quality) {
      this.renderer.setQuality(st.quality);
      // World geometry density depends on quality: rebuild the menu scenes (behind a loading screen).
      if (this.menuScenes.length || this.menuBuilding) {
        this.disposeMenuScenes();
        if (this.mode === 'menu' || this.mode === 'garage') this.loadMenuBackground();
      }
      this.autoQuality.restart();
    }
    this.human.autoAccelerate = st.autoAccelerate;
    if (this.race) {
      this.race.hud.showFps = st.showFps;
      this.race.effects.setDensity(this.renderer.profile.particles);
    }
  }

  resetProgress(): void {
    // Singleplayer progress only: the multiplayer record (it lives online too), the settings, the name and the Google
    // account link stay (the reset is then saved to the account too).
    const { mp, settings, playerName, account: acc } = this.save;
    this.save = this.store.reset();
    Object.assign(this.save, { mp, settings, playerName, account: acc });
    this.persist();
    this.applySettings();
    this.mainMenu();
  }

  enterGarage(): GarageScene {
    if (!this.garageScene) this.garageScene = new GarageScene(this.renderer.renderer, this.factory, this.canvas);
    this.mode = 'garage';
    this.renderer.setView(this.garageScene.scene, this.garageScene.camera);
    return this.garageScene;
  }

  /** The multiplayer lobby's 3-car stage (render/lobbyScene.ts). Showing a screen without `lobby-stage` leaves it. */
  enterLobby(): LobbyScene {
    if (!this.lobbyScene) this.lobbyScene = new LobbyScene(this.renderer.renderer, this.factory, this.renderer.quality !== 'low');
    this.mode = 'lobby';
    this.renderer.setView(this.lobbyScene.scene, this.lobbyScene.camera);
    return this.lobbyScene;
  }

  leaveGarage(): void {
    this.mode = 'menu';
    sunOnCar.value = 1;
    this.restoreView();
  }

  private playerChoice(): PlayerChoice {
    const s = this.save;
    const id = s.selectedCar;
    return { name: s.playerName, carId: id, color: PAINTS[s.carColors[id] ?? 0]!.hex, vinyl: wornVinyl(s, id), nitro: s.carNitro[id] ?? 0, wheels: cleanWheels(s.carWheels[id]), upgrades: cleanUpgrades(id, s.upgrades[id]) };
  }

  startCampaign(level: number): void {
    const def = LEVELS[Math.max(1, Math.min(LEVELS.length, level)) - 1]!;
    const cfg = levelRaceConfig(def, this.playerChoice(), (Date.now() & 0xffff) + def.level * 101);
    const track = getTrackDef(def.trackId);
    this.startRace({ config: cfg, title: `LEVEL ${def.level}`, subtitle: `${track.name}${def.reversed ? ' · reversed' : ''}${def.rival ? ` · rival ${def.rival.name}` : ''}`, level: def });
  }

  startQuick(o: M.QuickOptions): void {
    const skill = DIFFICULTY_SKILL[o.difficulty];
    const me = this.playerChoice();
    const level = o.difficulty === 'easy' ? 3 : o.difficulty === 'normal' ? 12 : 24;
    const cfg: RaceConfig = {
      mode: 'quick',
      trackId: o.trackId,
      reversed: o.reversed,
      laps: o.laps,
      timeOfDay: o.timeOfDay,
      hazardDensity: 0.5,
      seed: Date.now() & 0xffffff,
      rubberBand: DIFFICULTY_RUBBER[o.difficulty],
      coins: true,
      decorations: this.save.settings.decorations,
      racers: [botRacer(0, level, skill, me.color), botRacer(1, level + 1, skill - 0.05, me.color), { id: 'you', ...me, kind: 'human' }],
    };
    this.startRace({ config: cfg, title: 'QUICK RACE', subtitle: `${getTrackDef(o.trackId).name}${o.reversed ? ' · reversed' : ''}` });
  }

  startTimeTrial(trackId: string, ghost: boolean): void {
    const me = this.playerChoice();
    const def = getTrackDef(trackId);
    const cfg: RaceConfig = {
      mode: 'timetrial',
      trackId,
      reversed: false,
      laps: 3,
      timeOfDay: def.defaultTime,
      hazardDensity: 0.3,
      seed: TIME_TRIAL_SEED,
      rubberBand: 0,
      coins: false,
      decorations: this.save.settings.decorations,
      racers: [{ id: 'you', ...me, kind: 'human' }],
    };
    this.startRace({ config: cfg, title: 'TIME TRIAL', subtitle: def.name, ghost: ghost ? (this.save.ghosts[trackId] ?? null) : null });
  }

  // ---- Races -------------------------------------------------------------------

  startOnlineRace(o: M.OnlineRace): void {
    const cfg = o.session.config;
    const track = getTrackDef(cfg.trackId);
    this.startRace({ config: cfg, session: o.session, net: o.net, title: 'ONLINE RACE', subtitle: `${track.name}${cfg.reversed ? ' · reversed' : ''}` });
    // Set after startRace (which ends any previous race); the hidden-tab simulation starts once the track is built.
    this.online = o;
  }

  /**
   * A hidden tab gets no animation frames, and an online race must not stop for everyone because one player switched
   * tabs (the host simulates the bots and decides the results). While frames are missing, a timer steps the simulation
   * without drawing. Hidden-tab timers can be throttled to once a second, so it catches up on the real time elapsed.
   */
  private startHiddenSim(): void {
    this.stopHiddenSim();
    this.lastSimAt = performance.now();
    this.hiddenSim = window.setInterval(() => {
      const now = performance.now();
      if (!this.race || !this.online) return this.stopHiddenSim();
      if (now - this.lastFrameAt > 250) {
        // Everything since the last frame or the last catch-up, whichever is later.
        const dt = (now - Math.max(this.lastSimAt, this.lastFrameAt)) / 1000;
        this.lastSimAt = now;
        this.race.rc.simulate(dt);
        this.simulatedSinceFrame += dt;
      }
    }, 100);
  }

  private stopHiddenSim(): void {
    clearInterval(this.hiddenSim);
    this.hiddenSim = 0;
  }

  /** Online race ended from outside (the host left): tear it down without results. */
  abortOnlineRace(): void {
    if (!this.online) return;
    this.online = null;
    this.endRace();
  }

  inOnlineRace(): boolean {
    return this.online !== null && (this.race !== null || this.loading !== null);
  }

  /**
   * Every race starts behind a loading screen: the track's files are downloaded if they are not here yet (packs,
   * ground textures, the photographed sky), then the world is built and the shaders warmed up while the screen covers
   * it. Online, the screen stays up until every player has loaded (the host holds the countdown, see raceNet.ts).
   */
  private startRace(setup: RaceSetup): void {
    this.menuLoading?.remove();
    this.menuLoading = null;
    this.endRace();
    this.disposeMenuScenes();
    // A race before the first menu (dev URLs, invite links): the menu then builds behind the loading screen.
    this.firstMenu = false;
    this.mode = 'race';
    this.screenLayer.replaceChildren();
    this.overlay(null);
    this.nav.enabled = false;
    this.lastSetup = setup;
    const token = ++this.loadToken;
    const t = getTrackDef(setup.config.trackId);
    this.loading = loadingScreen(document.getElementById('ui')!, setup.title, setup.subtitle);
    // Built after the screen has painted, so the menu doesn't freeze with no feedback.
    void this.loadRace(setup, token, THEMES[t.theme].scenery);
  }

  private async loadRace(setup: RaceSetup, token: number, scenery: string): Promise<void> {
    const ld = this.loading!;
    const live = (): boolean => token === this.loadToken;
    const opened = performance.now();
    const frame = (): Promise<void> => new Promise((res) => requestAnimationFrame(() => res()));
    const sky = photoSkyFor(scenery, setup.config.timeOfDay);
    const need = trackAssets(scenery, sky?.file ?? null);
    // The bar counts files, the big ones by their size (fileWeight); between two arrivals it creeps towards what is
    // still coming (files download side by side), so a big file never looks frozen.
    const total = need.files.reduce((n, f) => n + fileWeight(f), 0) + need.packs.reduce((n, p) => n + packWeight(p), 0);
    let done = 0;
    let lastArrival = performance.now();
    let shown = 0;
    const arrived = (n: number): void => {
      done += n;
      lastArrival = performance.now();
    };
    ld.progress(0, 'Loading the track');
    const assets = Promise.all([
      ...need.packs.map((p) => loadEnvPack(p).then(() => arrived(packWeight(p)), () => undefined)),
      envFilesReady(need.files, (f) => arrived(fileWeight(f))),
    ]).then(() => true);
    // A dead download must not hold the race forever (what is missing pops in when it arrives), but a slow one that
    // still moves is waited for: the race starts anyway only after STALL ms without a file arriving.
    const STALL = 20000;
    const stalled = new Promise<boolean>((res) => {
      const t = window.setInterval(() => {
        if (!live() || performance.now() - lastArrival > STALL) {
          clearInterval(t);
          res(false);
        }
        const at = total ? done / total : 1;
        const next = total ? Math.min(1, (done + Math.max(1, (total - done) * 0.85)) / total) : 1;
        shown = Math.max(shown, at) + (next - Math.max(shown, at)) * 0.025;
        ld.progress(Math.min(shown, next) * 0.7, 'Loading the track');
      }, 200);
      void assets.then(() => clearInterval(t));
    });
    await Promise.race([assets, stalled]);
    await frame();
    if (!live()) return;
    ld.progress(0.75, 'Building the track');
    await frame();
    await frame();
    if (!live()) return;
    this.buildRace(setup);
    ld.progress(0.95, 'Warming up');
    await frame();
    await frame();
    if (!live() || !this.race) return;
    const s = this.race.rc.session;
    s.markLoaded();
    ld.progress(1, 'Ready');
    if (this.online) {
      this.startHiddenSim();
      // Online: wait (the race renders behind the screen) until the host releases the countdown.
      while (s.holdStart && live()) {
        const waiting = 'loadingPlayers' in s ? (s as unknown as { loadingPlayers(): string[] }).loadingPlayers() : [];
        ld.progress(1, waiting.length ? `Waiting for ${waiting.join(', ')}` : 'Waiting for the other players');
        await new Promise((res) => setTimeout(res, 200));
      }
    } else {
      // Solo: the countdown starts as the screen goes, so nothing of it is missed.
      s.holdStart = true;
      await new Promise((res) => setTimeout(res, Math.max(0, 1500 - (performance.now() - opened))));
      if (!live()) return;
      s.holdStart = false;
    }
    if (!live()) return;
    this.loading = null;
    await ld.close();
  }

  private buildRace(setup: RaceSetup): void {
    this.human.reset();
    this.keyboard.clearPressed();
    this.audio.duckMusic(false);
    this.audio.prepareRaceMusic();
    const st = this.save.settings;
    this.race = new RaceScreen(setup, {
      renderer: this.renderer,
      factory: this.factory,
      human: this.human,
      keyboard: this.keyboard,
      audio: this.audio,
      ui: this.screenLayer,
      cameraMode: st.camera,
      showFps: st.showFps,
      trailColor: 0xff3d7f,
    });
    this.race.onResult = (r) => this.onResult(r);
    if (new URLSearchParams(location.search).has('autopilot')) this.race.rc.autopilot = new BotDriver(0.9, 3);
    else if (setup.dev && this.lastDev?.autopilot) this.race.rc.autopilot = this.race.rc.makeAutopilot();
  }

  private endRace(): void {
    this.loadToken++;
    this.loading?.remove();
    this.loading = null;
    const online = this.online;
    this.online = null;
    online?.ended();
    this.stopHiddenSim();
    if (!this.race) return;
    this.race.dispose();
    this.race = null;
    this.audio.duckMusic(false);
  }

  private pause(): void {
    if (!this.race || this.race.rc.session.over) return;
    if (this.online) {
      // Online: a menu over the running race (the others keep racing). Input is ignored while it is open.
      this.nav.enabled = true;
      this.human.reset();
      this.race.rc.inputBlocked = true;
      M.pauseMenu(this, {
        resume: () => {
          this.overlay(null);
          this.nav.enabled = false;
          if (this.race) this.race.rc.inputBlocked = false;
          this.keyboard.clearPressed();
        },
        quit: () => {
          const o = this.online;
          // Leaving a counted race before the results is a loss.
          const cfg = this.race?.rc.session.config;
          if (o && cfg && !this.race?.rc.session.over && countsForStats(humansIn(cfg))) {
            const ch = playerStats(this).record(0);
            const mine = cfg.racers.find((x) => x.kind === 'human');
            addMatch(this.save.mp.log, makeEntry({
              track: cfg.trackId, rev: cfg.reversed, laps: cfg.laps, car: mine?.carId ?? this.save.selectedCar, place: 0, time: null, best: null,
              pts: ch.after.points - ch.before.points, coins: 0,
              rows: cfg.racers.map((x) => ({ id: x.id, name: x.name, color: x.color, bot: x.kind === 'bot' || !!x.netBot, me: x.kind === 'human' })),
              cards: o.cards, left: true,
            }));
            this.persist();
          }
          this.endRace();
          o?.leaveRoom();
        },
      }, true);
      return;
    }
    this.race.setPaused(true);
    this.nav.enabled = true;
    this.audio.loops(0, false, 0);
    this.audio.brake(false);
    this.audio.duckMusic(true);
    M.pauseMenu(this, {
      resume: () => this.resume(),
      restart: () => this.lastSetup && this.restart(),
      quit: () => {
        // End the race first: show() only tears a race down while mode is still 'race'.
        this.endRace();
        this.mode = 'menu';
        this.mainMenu();
      },
    });
  }

  private resume(): void {
    this.overlay(null);
    this.nav.enabled = false;
    this.audio.duckMusic(false);
    this.race?.setPaused(false);
    this.keyboard.clearPressed();
  }

  private restart(): void {
    const s = this.lastSetup!;
    if (s.config.mode === 'campaign' && s.level) this.startCampaign(s.level.level);
    else if (s.config.mode === 'timetrial') this.startTimeTrial(s.config.trackId, !!s.ghost || !!this.save.ghosts[s.config.trackId]);
    else this.startRace({ ...s, config: { ...s.config, seed: (s.config.seed * 1103515245 + 12345) & 0xffffff } });
  }

  private onResult(r: RaceResult): void {
    const s = this.save;
    if (r.setup.dev) return this.devResult(r);
    const cfg = r.setup.config;
    const view: M.ResultsView = { result: r, payout: null, earnedStars: 0, newStars: 0, passed: null, newBest: false, pbBonus: 0, previousBest: s.bestLaps[cfg.trackId] ?? Infinity, rank: null };
    // Online races against at least one other human count for the multiplayer record (win +1 point, else -1).
    if (cfg.mode === 'multiplayer' && countsForStats(humansIn(cfg))) view.rank = playerStats(this).record(outcomeOf(r.position));
    s.stats.races++;
    if (r.position === 1 && cfg.mode !== 'timetrial') s.stats.wins++;
    const outcome = { position: r.position, coinsCollected: r.coinsCollected, coinsTotal: r.coinsTotal, tricksLanded: r.tricks, beatRival: r.beatRival };
    if (cfg.mode === 'campaign' && r.setup.level) {
      const i = r.setup.level.level - 1;
      const prev = s.campaign.stars[i] ?? 0;
      const p = payout(outcome, prev);
      view.payout = p;
      view.earnedStars = starsFor(outcome);
      view.newStars = p.newStars;
      view.passed = passed(outcome);
      s.campaign.stars[i] = prev | view.earnedStars;
      if (view.passed) s.campaign.passed[i] = true;
      s.coins += p.total;
      s.stats.coinsEarned += p.total;
    } else if (view.rank && view.rank.outcome !== 1 && view.rank.outcome !== 2) {
      // Ranked (counted) online race: 1st gets a point and coins, 2nd coins, 3rd nothing.
      view.noCoins = 'Ranked race: no coins for 3rd place';
    } else if (cfg.mode === 'quick' || cfg.mode === 'multiplayer') {
      // Multiplayer pays like a quick race (coins stay personal, in each player's own save).
      const p = payout(outcome, 7);
      view.payout = p;
      s.coins += p.total;
      s.stats.coinsEarned += p.total;
    }
    if (view.rank && this.online) {
      const me = r.standings.find((x) => x.isPlayer);
      addMatch(s.mp.log, makeEntry({
        track: cfg.trackId, rev: cfg.reversed, laps: cfg.laps, car: me?.carId ?? s.selectedCar, place: view.rank.outcome,
        time: me && !me.estimated && !me.left ? me.time : null, best: isFinite(r.bestLap) ? r.bestLap : null,
        pts: view.rank.after.points - view.rank.before.points, coins: view.payout?.total ?? 0,
        rows: r.standings.map((x) => ({ id: x.id, name: x.name, color: x.color, bot: x.bot, me: x.isPlayer })),
        cards: this.online.cards, left: false,
      }));
    }
    // Best lap and ghost: time trials only (user: records "not recorded properly"). Race laps carried slipstream,
    // bumps and catch-up items: they set times a solo lap can hardly match, and their ghosts couldn't be replayed.
    if (cfg.mode === 'timetrial' && !cfg.reversed && isFinite(r.bestLap) && r.bestLap < view.previousBest) {
      s.bestLaps[cfg.trackId] = r.bestLap;
      if (r.bestGhost) s.ghosts[cfg.trackId] = r.bestGhost;
      view.newBest = true;
      if (cfg.mode === 'timetrial' && isFinite(view.previousBest)) {
        view.pbBonus = TIME_TRIAL_PB_BONUS;
        s.coins += TIME_TRIAL_PB_BONUS;
      }
    }
    // Profile: XP, career and titles (every mode; dev races returned above).
    if (cfg.mode !== 'attract') {
      const rival = cfg.mode === 'campaign' && r.beatRival ? r.setup.level?.rival?.name ?? null : null;
      view.xp = awardRace(s, {
        mode: cfg.mode, position: r.position, laps: cfg.laps, ...r.feats, tricks: r.tricks, coins: r.coinsCollected,
        rivalBeaten: rival, personalBest: view.newBest && cfg.mode === 'timetrial',
      });
    }
    this.persist();
    this.nav.enabled = true;
    const lvl = r.setup.level;
    const canNext = cfg.mode === 'campaign' && lvl && view.passed && lvl.level < LEVELS.length;
    // Let the finish cinematic breathe a moment.
    setTimeout(() => {
      if (this.race?.setup !== r.setup) return;
      this.race.hud.clearCenter();
      // Engines, tyres and wind fade out behind the results; the music keeps playing.
      this.audio.pauseRace(true);
      const online = this.online;
      if (online && cfg.mode === 'multiplayer') {
        M.resultsScreen(this, view, {
          retry: () => online.backToLobby(),
          menu: () => online.leaveRoom(),
          retryLabel: 'Back to lobby',
          menuLabel: 'Leave room',
        });
        return;
      }
      M.resultsScreen(this, view, {
        next: canNext ? () => this.startCampaign(lvl!.level + 1) : undefined,
        retry: () => this.restart(),
        menu: () => {
          this.mode = 'menu';
          if (cfg.mode === 'campaign') M.campaign(this, lvl?.level);
          else if (cfg.mode === 'timetrial') M.timeTrial(this);
          else if (cfg.mode === 'quick') M.quickRace(this);
          else this.mainMenu();
        },
      });
    }, this.resultsDelay());
  }

  /**
   * Time to hold the finish shot before the results: at least 2 s after the player crossed the line, and never less
   * than 0.6 s after the race closed (when the finish grace already used that time up).
   */
  private resultsDelay(): number {
    const at = this.race?.finishedAt ?? 0;
    return at ? Math.max(600, 2000 - (performance.now() - at)) : 600;
  }

  /** Dev test race finished: show the results screen without touching the save. */
  private devResult(r: RaceResult): void {
    const view: M.ResultsView = { result: r, payout: null, earnedStars: 0, newStars: 0, passed: null, newBest: false, pbBonus: 0, previousBest: Infinity };
    this.nav.enabled = true;
    setTimeout(() => {
      if (this.race?.setup !== r.setup) return;
      this.race.hud.clearCenter();
      this.audio.pauseRace(true);
      M.resultsScreen(this, view, { retry: () => this.startDevRace(this.lastDev!), menu: () => this.mainMenu() });
    }, this.resultsDelay());
  }

  // ---- Attract mode (menu background) ------------------------------------------

  /** The menu scene on show (null while none is built). */
  private get attract(): RaceController | null {
    return this.menuScenes[this.menuIdx] ?? null;
  }

  /** Points the renderer at what the current mode shows (garage, lobby, or the menu scene). */
  private restoreView(): void {
    if (this.mode === 'garage' && this.garageScene) this.renderer.setView(this.garageScene.scene, this.garageScene.camera);
    else if (this.mode === 'lobby' && this.lobbyScene) this.renderer.setView(this.lobbyScene.scene, this.lobbyScene.camera);
    else if (this.mode !== 'race' && this.attract) {
      const a = this.attract;
      this.renderer.setView(a.world.scene, a.camera, a.world.sky.grade, a.world.sky);
    }
  }

  private disposeMenuScenes(): void {
    this.menuToken++;
    clearTimeout(this.restyleTimer);
    for (const rc of this.menuScenes) rc.dispose();
    this.menuScenes = [];
    this.menuIdx = 0;
    this.menuBuilding = null;
    this.bgFade.classList.remove('on');
    this.menuFading = false;
  }

  /** What the menu scenes' car looks like: the selected car with its paint, design, wheels and nitro. */
  private lookKey(): string {
    const c = this.playerChoice();
    return JSON.stringify([c.carId, c.color, c.vinyl, c.nitro, c.wheels]);
  }

  /** Puts the player's current car in every menu scene (a few ms each; the garage is on screen meanwhile). */
  private restyleMenuCar(): void {
    const c = this.playerChoice();
    for (const rc of this.menuScenes) {
      rc.restyleCar(0, this.factory, { carId: c.carId, color: c.color, vinyl: c.vinyl, nitro: c.nitro, wheels: c.wheels });
      this.renderer.warmObject(rc.views[0]!.model.root, rc.world.scene, rc.camera);
    }
    this.menuLook = this.lookKey();
  }

  /**
   * Builds the menu scenes one after another (each waits for its track's files first), compiling each one's shaders
   * as it is built so its first frame doesn't stall. `progress` gets 0..1.
   */
  private buildMenuScenes(progress: (p: number) => void, holdMs = 0): Promise<void> {
    if (this.menuBuilding) return this.menuBuilding;
    const token = ++this.menuToken;
    const live = (): boolean => token === this.menuToken && this.mode !== 'race';
    const frame = (): Promise<void> => new Promise((res) => requestAnimationFrame(() => res()));
    const n = MENU_SCENES.length;
    progress(0);
    // Each build blocks the main thread for about a second; the title's logo animation (and its bar) run on that
    // thread, so the first build waits until the logo has landed (downloads go on meanwhile).
    const hold = new Promise((res) => setTimeout(res, holdMs));
    const run = async (): Promise<void> => {
      for (let k = 0; k < n; k++) {
        const sc = MENU_SCENES[k]!;
        const scenery = THEMES[getTrackDef(sc.trackId).theme].scenery;
        const need = trackAssets(scenery, photoSkyFor(scenery, sc.time)?.file ?? null);
        const files = Promise.all([...need.packs.map((p) => loadEnvPack(p).catch(() => undefined)), envFilesReady(need.files)]);
        // A dead download must not hold the menu: what is missing pops in when it arrives.
        await Promise.race([files, new Promise((res) => setTimeout(res, 20000))]);
        await hold;
        await frame();
        if (!live()) return;
        const rc = this.buildMenuScene(sc);
        progress((k + 0.6) / n);
        await frame();
        if (!live()) {
          rc.dispose();
          return;
        }
        this.renderer.setView(rc.world.scene, rc.camera, rc.world.sky.grade, rc.world.sky);
        this.renderer.prewarm();
        this.menuScenes.push(rc);
        this.restoreView();
        progress((k + 1) / n);
        await frame();
      }
      this.menuLook = this.lookKey();
    };
    const p = run().finally(() => {
      if (token === this.menuToken) this.menuBuilding = null;
    });
    this.menuBuilding = p;
    return p;
  }

  private buildMenuScene(sc: { trackId: string; time: TimeOfDay }): RaceController {
    const c = this.playerChoice();
    const cfg: RaceConfig = {
      mode: 'attract',
      trackId: sc.trackId,
      reversed: false,
      laps: 99,
      timeOfDay: sc.time,
      hazardDensity: 0.3,
      seed: Date.now() & 0xffff,
      rubberBand: 0,
      coins: false,
      racers: [{ id: 'a', name: 'A', carId: c.carId, color: c.color, vinyl: c.vinyl, nitro: c.nitro, wheels: c.wheels, kind: 'bot', skill: 0.8 }],
    };
    const rc = new RaceController(cfg, this.renderer, this.factory, null, this.keyboard);
    rc.chase.orbit = true;
    rc.focus = 0;
    // Skip the countdown.
    for (let i = 0; i < 230; i++) rc.session.tick();
    this.restoreView();
    return rc;
  }

  /** Back from a race: the menu scenes are built behind a loading screen (Retry/Restart never come here). */
  private loadMenuBackground(): void {
    if (this.menuLoading) return;
    const ld = loadingScreen(document.getElementById('ui')!, 'Main menu', 'Back to the garage');
    this.menuLoading = ld;
    ld.root.classList.add('instant');
    ld.progress(0, 'Loading the menu');
    this.nav.enabled = false;
    void (async () => {
      // Let the card's text rise in before the builds block the page.
      await new Promise((res) => setTimeout(res, 450));
      await this.buildMenuScenes((p) => ld.progress(p * 0.98, p < 1 ? 'Loading the menu' : 'Ready'));
      if (this.menuLoading !== ld) return;
      ld.progress(1, 'Ready');
      this.menuLoading = null;
      if (this.mode !== 'race') this.nav.enabled = true;
      await ld.close();
    })();
  }

  /** Every MENU_SCENE_TIME seconds the menu fades to the next scene. */
  private nextMenuScene(): void {
    this.menuFading = true;
    this.bgFade.classList.add('on');
    window.setTimeout(() => {
      this.menuFading = false;
      if (!this.menuScenes.length) return;
      this.menuIdx = (this.menuIdx + 1) % this.menuScenes.length;
      this.menuTimer = 0;
      this.restoreView();
      this.bgFade.classList.remove('on');
    }, 650);
  }

  /** Debug/testing: advance the current race by `seconds` of simulation without rendering. */
  fastForward(seconds: number): void {
    const rc = this.race?.rc;
    if (!rc) return;
    for (let i = 0; i < Math.round(seconds * 60) && !rc.session.over; i++) rc.step();
  }

  // ---- Main loop -----------------------------------------------------------------

  private loop(t: number): void {
    this.lastFrameAt = performance.now();
    const rawMs = this.last ? t - this.last : 16.7;
    const dt = Math.min(0.1, rawMs / 1000);
    this.last = t;
    this.time += dt;
    const kb = this.keyboard;
    if (kb.consume('Escape')) {
      if (this.mode === 'race' && this.race) {
        if (this.overlayBack) this.overlayBack();
        else this.pause();
      } else if (this.overlayBack) {
        this.audio.back();
        this.overlayBack();
      } else if (this.screenBack) {
        this.audio.back();
        document.body.dataset.navDir = 'back';
        this.screenBack();
      }
    }
    if (this.mode === 'race' && this.race) {
      if (kb.consume('KeyC')) {
        const c = this.race.rc.chase;
        c.mode = CAMERA_MODES[(CAMERA_MODES.indexOf(c.mode) + 1) % CAMERA_MODES.length]!;
      }
      if (this.dev.infiniteNitro && this.race.rc.local) this.race.rc.local.car.nitro = 999;
      if (this.online) {
        // Online the race runs on real time: a slow or late frame first catches up without drawing
        // (solo races cap the frame time instead, which is kinder after a hitch).
        let owed = Math.max(0, rawMs / 1000 - this.simulatedSinceFrame);
        if (owed > 0.1) {
          this.race.rc.simulate(owed - 0.1);
          owed = 0.1;
        }
        this.race.frame(owed);
      } else this.race.frame(dt * this.dev.timeScale);
    } else if (this.mode === 'garage' && this.garageScene) {
      this.garageScene.update(dt, this.time);
      this.renderer.render(dt);
    } else if (this.mode === 'lobby' && this.lobbyScene) {
      this.lobbyScene.update(dt, this.time);
      this.renderer.render(dt);
    } else if (this.attract) {
      this.menuTimer += dt;
      if (this.menuTimer > MENU_SCENE_TIME && this.menuScenes.length > 1 && !this.menuFading) this.nextMenuScene();
      this.attract.frame(dt);
      if (this.save.settings.autoQuality) this.autoQuality.sample(rawMs, this.renderer.quality);
    }
    this.simulatedSinceFrame = 0;
    this.dev.afterRender();
    this.dev.frame();
    kb.clearPressed();
    requestAnimationFrame((tt) => this.loop(tt));
  }
}
