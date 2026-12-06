import { multiplayerMenu } from './multiplayer';
import {
  buildTrack,
  CARS,
  createSample,
  getTrackDef,
  sampleTrack,
  countStars,
  LEVELS,
  PAINTS,
  STAR_LABELS,
  TRACK_UNLOCK_LEVEL,
  TRACKS,
  getCarDef,
  tierOf,
  STAT_KEYS,
  NITRO_COLORS,
  NITRO_COST,
  PAINT_COST,
  SHOP_VINYLS,
  TIERS,
  VINYLS,
  vinylRank,
  vinylsFor,
  cleanUpgrades,
  stockUpgrades,
  upgradeCost,
  upgradeSteps,
  type StatKey,
  type CarId,
  type LocalRaceSession,
  type PlayerCard,
  type Difficulty,
  type Payout,
  type TimeOfDay,
} from '@apex/shared';
import type { AudioEngine } from '../audio/audio';
import type { SaveData } from '../save/saveStore';
import type { NetInfo, RaceResult } from '../game/raceScreen';
import type { GarageScene } from '../render/garage';
import { fmtTime, h, hexColor, ordinal, svgEl } from './dom';
import { ICONS } from './icons';
import { ownsVinyl, renitro, repaint, unlockVinyl, wearVinyl, wornVinyl } from './paint';
import { vinylThumb } from '../render/carFactory';
import { rankUpdate } from './rank';
import type { StatsChange } from '../net/playerStats';

export interface QuickOptions {
  trackId: string;
  laps: number;
  difficulty: Difficulty;
  timeOfDay: TimeOfDay;
  reversed: boolean;
}

/** An online race as the app runs it; multiplayer.ts decides what leaving it means. */
export interface OnlineRace {
  session: LocalRaceSession;
  net: NetInfo;
  backToLobby(): void;
  leaveRoom(): void;
  /** The race screen went away (any reason). */
  ended(): void;
  /** Every player's id and record when the race started, by peer id (for the match log). */
  cards: ReadonlyMap<string, PlayerCard>;
}

export interface MenuCtx {
  save: SaveData;
  persist(): void;
  audio: AudioEngine;
  /** Replace the current screen. `back` runs on Esc. */
  show(el: HTMLElement, back?: () => void): void;
  /** Show (or clear with null) a modal overlay above the screen. */
  overlay(el: HTMLElement | null, back?: () => void): void;
  mainMenu(): void;
  startCampaign(level: number): void;
  startQuick(o: QuickOptions): void;
  startTimeTrial(trackId: string, ghost: boolean): void;
  enterGarage(): GarageScene;
  leaveGarage(): void;
  applySettings(): void;
  /** Hand the graphics preset back to frame-time detection (Settings: Auto). */
  enableAutoQuality(): void;
  startOnlineRace(o: OnlineRace): void;
  abortOnlineRace(): void;
  inOnlineRace(): boolean;
  /** The GPU the browser is rendering on. */
  gpuInfo(): { name: string; integrated: boolean };
  resetProgress(): void;
}

export const TRACK_COLORS: Record<string, string> = { skyline: '#36a7ff', neon: '#ff2bd6', sunset: '#ff8a3d', downtown: '#e8c15a' };
const TIME_LABEL: Record<TimeOfDay, string> = { day: 'Day', dusk: 'Dusk', night: 'Night' };

export function levelUnlocked(save: SaveData, level: number): boolean {
  return level === 1 || save.campaign.passed[level - 2] === true;
}

export function trackUnlocked(save: SaveData, trackId: string): boolean {
  return levelUnlocked(save, TRACK_UNLOCK_LEVEL[trackId] ?? 1);
}

export function totalStars(save: SaveData): number {
  return save.campaign.stars.reduce((a, m) => a + countStars(m), 0);
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

export function btn(ctx: MenuCtx, label: string | Node, onClick: () => void, opts: { icon?: string; cls?: string; disabled?: boolean; auto?: boolean } = {}): HTMLButtonElement {
  const b = h(
    'button',
    { class: `btn ${opts.cls ?? ''}`, 'data-nav': true, disabled: opts.disabled, 'data-autofocus': opts.auto },
    opts.icon ? svgEl(opts.icon) : null,
    h('span', null, label),
  );
  b.addEventListener('click', () => {
    if (b.disabled) return;
    if (opts.icon === ICONS.back) ctx.audio.back();
    else if (opts.icon === ICONS.play) ctx.audio.raceStart();
    else ctx.audio.click();
    onClick();
  });
  return b;
}

function coinPill(save: SaveData): HTMLElement {
  return h('div', { class: 'pill' }, svgEl(ICONS.coin, 'coin'), h('b', { 'data-coins': true }, save.coins.toLocaleString()));
}

/** Refresh every coin counter on screen after spending (header pills). */
export function updateCoinPills(save: SaveData): void {
  document.querySelectorAll('[data-coins]').forEach((el) => (el.textContent = save.coins.toLocaleString()));
}

function starPill(save: SaveData): HTMLElement {
  return h('div', { class: 'pill' }, svgEl(ICONS.star, 'star-on'), h('b', null, `${totalStars(save)}`), h('span', { class: 'dim' }, `/${LEVELS.length * 3}`));
}

export function header(ctx: MenuCtx, title: string, back: () => void, extra: Node[] = []): HTMLElement {
  return h('header', { class: 'screen-head' },
    btn(ctx, 'Back', () => {
      // The next screen slides in from the left (App.swapScreen).
      document.body.dataset.navDir = 'back';
      back();
    }, { icon: ICONS.back, cls: 'ghost back-btn' }),
    h('h1', null, title),
    h('div', { class: 'head-right' }, ...extra, coinPill(ctx.save)),
  );
}

export function segmented<T extends string | number>(ctx: MenuCtx, options: { value: T; label: string }[], value: T, onChange: (v: T) => void): HTMLElement {
  const wrap = h('div', { class: 'seg' });
  const render = (cur: T): void => {
    wrap.replaceChildren(
      ...options.map((o) => {
        const b = h('button', { class: `seg-item${o.value === cur ? ' on' : ''}`, 'data-nav': true }, o.label);
        b.addEventListener('click', () => {
          ctx.audio.click();
          onChange(o.value);
          render(o.value);
          b.focus();
        });
        return b;
      }),
    );
  };
  render(value);
  return wrap;
}

function toggle(ctx: MenuCtx, on: boolean, onChange: (v: boolean) => void): HTMLButtonElement {
  const b = h('button', { class: `toggle${on ? ' on' : ''}`, 'data-nav': true, role: 'switch' }, h('i'));
  b.addEventListener('click', () => {
    ctx.audio.click();
    on = !on;
    b.classList.toggle('on', on);
    onChange(on);
  });
  return b;
}

function stars(mask: number, size = ''): HTMLElement {
  return h('div', { class: `stars ${size}` }, [0, 1, 2].map((i) => svgEl(mask & (1 << i) ? ICONS.star : ICONS.starOutline, mask & (1 << i) ? 'star-on' : 'star-off')));
}

/** Which GPU the game runs on, and how to switch to the gaming GPU when it is an integrated one. */
function gpuRow(ctx: MenuCtx): HTMLElement {
  const gpu = ctx.gpuInfo();
  const el = row('Graphics card', h('span', { class: `gpu-name${gpu.integrated ? ' weak' : ''}` }, gpu.name));
  if (!gpu.integrated || !/Windows/.test(navigator.userAgent)) return el;
  return h('div', { class: 'gpu-block' }, el,
    h('p', { class: 'gpu-hint' },
      'Running on built-in graphics. Browsers choose the graphics card, not the game. If this PC has an NVIDIA or AMD card: Windows Settings › System › Display › Graphics, pick your browser, Options › High performance, then restart the browser.'));
}

export function row(label: string, control: Node): HTMLElement {
  return h('div', { class: 'form-row' }, h('label', null, label), control);
}

// ---------------------------------------------------------------------------
// Main menu
// ---------------------------------------------------------------------------

/** The title screen ("press any key") plays once per page load, in front of the first main menu. */
let introPlayed = false;

/** Pages opened from an invite link go straight to the room; don't show the title screen later. */
export function skipIntro(): void {
  introPlayed = true;
}

export function mainMenu(ctx: MenuCtx): void {
  const s = ctx.save;
  const nextLevel = Math.min(LEVELS.length, s.campaign.passed.filter(Boolean).length + 1);
  const nextDef = LEVELS[nextLevel - 1]!;
  const nextTrack = TRACKS.find((t) => t.id === nextDef.trackId)!;
  const car = getCarDef(s.selectedCar);
  let i = 0;
  const item = (label: string, sub: string, onClick: () => void, auto = false): HTMLButtonElement => {
    i++;
    const b = h('button', { class: 'mm-item', 'data-nav': true, 'data-autofocus': auto },
      h('span', { class: 'mm-idx' }, String(i).padStart(2, '0')),
      h('span', { class: 'mm-label' }, label),
      h('span', { class: 'mm-sub' }, sub),
    );
    b.addEventListener('click', () => {
      ctx.audio.click();
      onClick();
    });
    b.addEventListener('mouseenter', () => b.focus());
    if (auto) b.classList.add('sel');
    return b;
  };
  const el = h('div', { class: 'screen main-menu' },
    h('div', { class: 'mm-veil' }),
    h('div', { class: 'mm-left' },
      h('div', { class: 'mm-brand' },
        h('div', { class: 'logo' }, h('span', { class: 'logo-a' }, 'Apex'), h('span', { class: 'logo-b' }, 'Rush')),
        h('div', { class: 'tagline' }, 'Elevated street racing'),
      ),
      h('nav', { class: 'mm-list' },
        item('Campaign', `Level ${nextLevel} · ${nextTrack.name}${nextDef.rival ? ` · vs ${nextDef.rival.name}` : ''}`, () => campaign(ctx), true),
        item('Quick Race', 'Pick a track, set the rules, race', () => quickRace(ctx)),
        item('Time Trial', 'Chase your ghost for a personal best', () => timeTrial(ctx)),
        item('Multiplayer', 'Race up to two friends online', () => multiplayerMenu(ctx)),
        item('Garage', `${car.name} · ${s.ownedCars.length}/${CARS.length} owned`, () => garage(ctx)),
        item('Settings', 'Audio, graphics, controls', () => settings(ctx, () => mainMenu(ctx))),
      ),
    ),
    h('div', { class: 'mm-top-right' }, starPill(s), coinPill(s)),
    h('div', { class: 'mm-foot' },
      h('span', null, h('kbd', null, '↑'), h('kbd', null, '↓'), ' Navigate'),
      h('span', null, h('kbd', null, 'Enter'), ' Select'),
      h('span', null, h('kbd', null, 'Esc'), ' Back'),
      h('span', { class: 'mm-credit' },
        'A game by ',
        h('a', { class: 'mm-author', href: 'https://banukajanith2.github.io/Portfolio/', target: '_blank', rel: 'noopener noreferrer' }, 'Banuka Janith'),
        h('a', {
          class: 'mm-gh', href: 'https://github.com/Banukajanith2', target: '_blank', rel: 'noopener noreferrer', title: 'GitHub', 'aria-label': 'GitHub',
          html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
        }),
      ),
    ),
    h('div', { class: 'mm-press' }, 'Loading…'),
  );
  const intro = !introPlayed;
  introPlayed = true;
  if (intro) el.classList.add('intro');
  keepSelection(el);
  ctx.show(el);
  if (intro) playIntro(ctx, el);
}

/**
 * The main menu always has one item lit (the yellow strip), from the first frame on: `.sel` marks the last item
 * that had focus. Clicks on empty space don't take focus away, and if focus still drops to the page (window
 * switch, a click outside the list) it goes back to that item.
 */
function keepSelection(el: HTMLElement): void {
  const items = (): HTMLElement[] => [...el.querySelectorAll<HTMLElement>('.mm-item')];
  el.addEventListener('focusin', (e) => {
    const t = e.target as HTMLElement;
    if (!t.classList.contains('mm-item')) return;
    for (const b of items()) b.classList.toggle('sel', b === t);
  });
  el.addEventListener('mousedown', (e) => {
    if (!(e.target as HTMLElement).closest('button, input, select, a, [data-nav]')) e.preventDefault();
  });
  const restore = (): void => {
    setTimeout(() => {
      if (!el.isConnected || el.classList.contains('intro')) return;
      const a = document.activeElement;
      if (a && a !== document.body && a !== document.documentElement) return;
      el.querySelector<HTMLElement>('.mm-item.sel')?.focus({ preventScroll: true });
    }, 0);
  };
  el.addEventListener('focusout', restore);
  window.addEventListener('focus', function onWin() {
    if (!el.isConnected) return window.removeEventListener('focus', onWin);
    restore();
  });
}

/**
 * Title screen: browsers only start audio after a gesture, so the first key/click is asked for up front. The title sits centred
 * over a blurred scene; the gesture unlocks audio and the screen morphs into the menu (title glides to its place, the rest fades in).
 */
function playIntro(ctx: MenuCtx, el: HTMLElement): void {
  const brand = el.querySelector<HTMLElement>('.mm-brand')!;
  const SCALE = 1.35;
  // Offset from the brand's menu position to the screen centre, measured without the transform.
  const place = (): void => {
    if (!el.classList.contains('intro')) return;
    brand.style.transition = 'none';
    brand.style.transform = 'none';
    const r = brand.getBoundingClientRect();
    brand.style.setProperty('--ix', `${innerWidth / 2 - (r.left + (r.width * SCALE) / 2)}px`);
    brand.style.setProperty('--iy', `${innerHeight * 0.44 - (r.top + (r.height * SCALE) / 2)}px`);
    brand.style.transform = '';
    void brand.offsetWidth;
    brand.style.transition = '';
    el.classList.add('placed');
  };
  requestAnimationFrame(place);
  void document.fonts?.ready.then(place);
  window.addEventListener('resize', place);

  // Loading: the title underline fills with real progress (sound effects, menu theme, fonts), then asks for a key.
  const label = el.querySelector<HTMLElement>('.mm-press')!;
  let fontsReady = !document.fonts;
  void document.fonts?.ready.then(() => (fontsReady = true));
  let audioReady = false;
  void ctx.audio.loaded.then(() => (audioReady = true));
  // Never strand the player on a stalled download: after 20 s the game starts with whatever has loaded.
  let timedOut = false;
  const timeout = window.setTimeout(() => (timedOut = true), 20000);
  let shown = 0;
  let ready = false;
  let lastT = performance.now();
  el.classList.add('loading');
  el.style.setProperty('--load', '0');
  const tick = (): void => {
    if (!el.isConnected || ready) return;
    const done = timedOut || (audioReady && fontsReady);
    const target = done ? 1 : Math.min(0.97, ctx.audio.loadProgress * 0.92 + (fontsReady ? 0.08 : 0));
    // Ease towards the real value so the bar moves smoothly even when everything is cached. Time-based: per frame,
    // a machine drawing the menu scene at 1-2 fps (no GPU) took minutes to fill a bar that had long loaded.
    const now = performance.now();
    const dt = Math.min(0.5, (now - lastT) / 1000);
    lastT = now;
    shown = Math.min(target, shown + Math.max((target - shown) * (1 - Math.exp(-dt * 6)), dt * 0.5));
    el.style.setProperty('--load', shown.toFixed(3));
    label.textContent = `Loading… ${Math.round(shown * 100)}%`;
    if (done && shown >= 1) {
      ready = true;
      window.clearTimeout(timeout);
      el.classList.remove('loading');
      el.classList.add('ready');
      label.textContent = 'Press any key to play';
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const dismiss = (): void => {
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('pointerdown', onPointer, true);
    window.removeEventListener('resize', place);
    ctx.audio.unlock();
    ctx.audio.click();
    el.classList.remove('intro');
    el.classList.add('revealing');
    setTimeout(() => {
      el.classList.remove('revealing');
      if (el.isConnected) el.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }, 1300);
  };
  const onKey = (e: KeyboardEvent): void => {
    // Leave browser shortcuts (reload, dev tools, ...) alone.
    if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return;
    // The key only wakes the game: it must not also activate a menu item or reach the game keyboard.
    e.preventDefault();
    e.stopPropagation();
    if (ready) dismiss();
  };
  const onPointer = (): void => {
    if (ready) dismiss();
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('pointerdown', onPointer, true);
}

// ---------------------------------------------------------------------------
// Campaign
// ---------------------------------------------------------------------------

export function campaign(ctx: MenuCtx, focusLevel?: number): void {
  const s = ctx.save;
  const firstOpen = Math.min(LEVELS.length, s.campaign.passed.filter(Boolean).length + 1);
  let selected = focusLevel ?? firstOpen;
  const detail = h('aside', { class: 'level-detail panel' });
  const grid = h('div', { class: 'level-grid' });

  const renderDetail = (): void => {
    const def = LEVELS[selected - 1]!;
    const unlocked = levelUnlocked(s, def.level);
    const mask = s.campaign.stars[def.level - 1] ?? 0;
    const track = TRACKS.find((t) => t.id === def.trackId)!;
    const car = getCarDef(s.selectedCar);
    detail.replaceChildren(
      h('div', { class: 'ld-head', style: `--tc:${TRACK_COLORS[def.trackId]}` },
        h('div', { class: 'ld-level' }, `LEVEL ${def.level}`),
        h('div', { class: 'ld-track' }, track.name, def.reversed ? h('span', { class: 'tag' }, 'Reversed') : null),
      ),
      def.rival
        ? h('div', { class: 'rival', style: `--rc:${hexColor(def.rival.color)}` }, svgEl(ICONS.skull), h('div', null, h('b', null, `RIVAL RACE: ${def.rival.name}`), h('small', null, `Beat ${def.rival.name} and finish top 2 to advance`)))
        : '',
      h('div', { class: 'ld-facts' },
        h('div', null, h('small', null, 'Laps'), h('b', null, String(def.laps))),
        h('div', null, h('small', null, 'Time'), h('b', null, TIME_LABEL[def.timeOfDay])),
        h('div', null, h('small', null, 'Rivals'), h('b', null, `${Math.round(def.botSkill * 10)}/10`)),
        h('div', null, h('small', null, 'Hazards'), h('b', null, def.hazardDensity === 0 ? 'None' : def.hazardDensity < 0.5 ? 'Few' : def.hazardDensity < 0.8 ? 'Some' : 'Many')),
      ),
      h('ul', { class: 'objectives' },
        STAR_LABELS.map((label, i) => h('li', { class: mask & (1 << i) ? 'done' : '' }, svgEl(mask & (1 << i) ? ICONS.star : ICONS.starOutline), label)),
      ),
      h('div', { class: 'ld-car' },
        h('i', { class: 'swatch', style: `background:${hexColor(PAINTS[s.carColors[s.selectedCar] ?? 0]!.hex)}` }),
        h('div', null, h('small', null, 'Your car'), h('b', null, car.name)),
        btn(ctx, 'Garage', () => garage(ctx, () => campaign(ctx, selected)), { icon: ICONS.car, cls: 'small ghost' }),
      ),
      unlocked
        ? btn(ctx, def.tutorial ? 'Start (tutorial)' : 'Start race', () => ctx.startCampaign(def.level), { icon: ICONS.play, cls: 'primary wide' })
        : h('div', { class: 'locked-note' }, svgEl(ICONS.lock), `Finish level ${def.level - 1} in the top 2 to unlock`),
    );
  };

  for (const def of LEVELS) {
    const unlocked = levelUnlocked(s, def.level);
    const mask = s.campaign.stars[def.level - 1] ?? 0;
    const card = h('button', {
      class: `level-card${unlocked ? '' : ' locked'}${def.rival ? ' rival-card' : ''}${s.campaign.passed[def.level - 1] ? ' passed' : ''}`,
      'data-nav': true,
      'data-autofocus': def.level === selected,
      style: `--tc:${TRACK_COLORS[def.trackId]}${def.rival ? `;--rc:${hexColor(def.rival.color)}` : ''}`,
    },
      h('div', { class: 'lc-num' }, String(def.level)),
      unlocked ? stars(mask, 'small') : h('div', { class: 'lc-lock' }, svgEl(ICONS.lock)),
      def.rival ? h('div', { class: 'lc-rival' }, def.rival.name) : h('div', { class: 'lc-laps' }, `${def.laps} lap${def.laps > 1 ? 's' : ''}`),
    );
    const pick = (): void => {
      selected = def.level;
      grid.querySelectorAll('.level-card').forEach((c) => c.classList.remove('sel'));
      card.classList.add('sel');
      renderDetail();
    };
    card.addEventListener('focus', () => pick());
    card.addEventListener('click', () => {
      ctx.audio.click();
      pick();
      if (unlocked) (detail.querySelector('.btn.primary') as HTMLElement | null)?.focus();
    });
    if (def.level === selected) card.classList.add('sel');
    grid.append(card);
  }
  renderDetail();
  ctx.show(
    h('div', { class: 'screen campaign' }, header(ctx, 'Campaign', () => mainMenu(ctx), [starPill(s)]), h('div', { class: 'campaign-body' }, h('div', { class: 'grid-wrap' }, grid), detail)),
    () => mainMenu(ctx),
  );
}

// ---------------------------------------------------------------------------
// Garage
// ---------------------------------------------------------------------------

export function garage(ctx: MenuCtx, back: () => void = () => mainMenu(ctx)): void {
  const s = ctx.save;
  const scene = ctx.enterGarage();
  let viewing: CarId = s.selectedCar;
  const list = h('div', { class: 'car-list' });
  const info = h('aside', { class: 'car-info panel' });
  const coins = h('div', { class: 'head-coins' });
  const leave = (): void => {
    ctx.leaveGarage();
    back();
  };

  const paintOf = (id: CarId): number => s.carColors[id] ?? 0;
  const refreshCoins = (): void => coins.replaceChildren(coinPill(s));

  const STAT_LABEL: Record<StatKey, string> = { speed: 'Speed', accel: 'Acceleration', handling: 'Handling', nitro: 'Nitro tank' };
  /** The stat just upgraded: its new box pops and its button keeps the focus after the redraw. */
  let justUpgraded: StatKey | null = null;
  /** A paint being previewed on an owned car, not paid for yet. */
  let pendingPaint: number | null = null;
  /** Body graphics being previewed on an owned car, not paid for yet. */
  let pendingVinyl: number | null = null;
  /** A nitro colour being previewed on an owned car, not paid for yet. */
  let pendingNitro: number | null = null;
  const nitroOf = (id: CarId): number => s.carNitro[id] ?? 0;
  const vinylOf = (id: CarId): number => wornVinyl(s, id);
  const upgrade = (k: StatKey): void => {
    const u = cleanUpgrades(viewing, s.upgrades[viewing]);
    if (u[k] >= upgradeSteps(viewing, k)) return;
    const cost = upgradeCost(viewing, u[k]);
    if (s.coins < cost) {
      ctx.audio.error();
      return;
    }
    s.coins -= cost;
    u[k]++;
    s.upgrades[viewing] = u;
    ctx.persist();
    ctx.audio.purchase();
    justUpgraded = k;
    renderInfo();
    refreshCoins();
    const again = info.querySelector<HTMLElement>(`[data-upg="${k}"]`) ?? info.querySelector<HTMLElement>('[data-nav]');
    again?.focus();
    justUpgraded = null;
  };

  const renderInfo = (): void => {
    const def = getCarDef(viewing);
    const owned = s.ownedCars.includes(viewing);
    const selected = s.selectedCar === viewing;
    const upg = owned ? cleanUpgrades(viewing, s.upgrades[viewing]) : stockUpgrades();
    const bars = STAT_KEYS.map((k) => {
      const steps = upgradeSteps(viewing, k);
      const max = def.rating[k];
      const now = max - steps + upg[k];
      let ctl: Node = h('span', { class: 'stat-max' }, 'Max');
      if (owned && upg[k] < steps) {
        const cost = upgradeCost(viewing, upg[k]);
        const b = h('button', { class: `upg-btn${s.coins < cost ? ' cant' : ''}`, 'data-nav': true, 'data-upg': k, title: `Upgrade ${STAT_LABEL[k].toLowerCase()} for ${cost} coins` },
          svgEl(ICONS.up), h('span', null, 'Upgrade'), svgEl(ICONS.coin, 'coin'), h('b', null, cost.toLocaleString()));
        b.addEventListener('click', () => upgrade(k));
        ctl = b;
      } else if (!owned) ctl = h('span', { class: 'stat-max dim' }, `Up to ${max}`);
      return h('div', { class: 'stat' },
        h('div', { class: 'stat-head' }, h('label', null, STAT_LABEL[k]), h('span', { class: 'stat-val' }, `${now}`, h('small', null, ` / ${max}`)), ctl),
        h('div', { class: 'bar' }, Array.from({ length: 10 }, (_, i) =>
          h('i', { class: i < now ? `on${justUpgraded === k && i === now - 1 ? ' new' : ''}` : i < max ? 'up' : '' }))),
      );
    });
    const done = STAT_KEYS.reduce((t, k) => t + upg[k], 0);
    const total = STAT_KEYS.reduce((t, k) => t + upgradeSteps(viewing, k), 0);
    const upgNote = h('div', { class: 'dim small-note upg-note' },
      owned ? (done >= total ? 'Fully upgraded.' : `Upgrades ${done}/${total}.`) : 'Stock ratings: outlined boxes are upgrades.',
      ' Online races use full upgrades.');
    // Owned cars: a click previews the paint; coins are only taken on "Confirm paint". A car you don't own
    // yet just picks the paint it comes in, free.
    const shown = (): number => pendingPaint ?? paintOf(viewing);
    const swatches = h('div', { class: 'swatches' },
      PAINTS.map((p, i) => {
        const sw = h('button', { class: `swatch-btn${paintOf(viewing) === i ? ' on' : ''}${pendingPaint === i ? ' pending' : ''}`, 'data-nav': true, title: p.name, style: `--sw:${hexColor(p.hex)}` });
        sw.addEventListener('click', () => {
          if (owned) {
            ctx.audio.click();
            pendingPaint = i === paintOf(viewing) ? null : i;
            scene.setColor(PAINTS[shown()]!.hex);
            renderInfo();
            info.querySelectorAll<HTMLElement>('.swatch-btn')[i]?.focus();
            return;
          }
          repaint(s, ctx.audio, viewing, i);
          ctx.persist();
          scene.setColor(p.hex);
          renderInfo();
          renderList();
          info.querySelectorAll<HTMLElement>('.swatch-btn')[i]?.focus();
        });
        sw.addEventListener('focus', () => scene.setColor(p.hex));
        sw.addEventListener('blur', () => scene.setColor(PAINTS[shown()]!.hex));
        return sw;
      }),
    );
    const paintName = h('span', { class: 'dim' }, PAINTS[shown()]!.name);
    let paintConfirm: HTMLElement | null = null;
    if (owned && pendingPaint !== null) {
      const pick = pendingPaint;
      const afford = s.coins >= PAINT_COST;
      paintConfirm = h('div', { class: 'paint-confirm' },
        btn(ctx, h('span', null, 'Confirm paint ', svgEl(ICONS.coin, 'coin'), ` ${PAINT_COST}`), () => {
          if (!repaint(s, ctx.audio, viewing, pick)) return;
          pendingPaint = null;
          ctx.persist();
          scene.setColor(PAINTS[pick]!.hex);
          renderInfo();
          renderList();
          refreshCoins();
          info.querySelectorAll<HTMLElement>('.swatch-btn')[pick]?.focus();
        }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
        btn(ctx, 'Cancel', () => {
          pendingPaint = null;
          scene.setColor(PAINTS[paintOf(viewing)]!.hex);
          renderInfo();
          info.querySelectorAll<HTMLElement>('.swatch-btn')[paintOf(viewing)]?.focus();
        }, { cls: 'small ghost' }),
        afford ? null : h('span', { class: 'dim' }, `Need ${PAINT_COST - s.coins} more`),
      );
    }
    // Body graphics: a strip of design tiles (thumbnails of this car in this paint). A click previews; an
    // unlocked design goes on free, a locked one costs its price (only for a car you own).
    const applied = vinylOf(viewing);
    const shownVinyl = pendingVinyl ?? applied;
    const paintHex = PAINTS[shown()]!.hex;
    const tierName = (i: number): string => TIERS.find((t) => t.id === vinylRank(i))?.name ?? '';
    const tiles = h('div', { class: 'vinyl-strip' },
      vinylsFor(viewing).map((i) => {
        const v = VINYLS[i]!;
        const have = ownsVinyl(s, viewing, i);
        const rank = vinylRank(i);
        const tile = h('button', { class: `vinyl-tile${i === applied ? ' on' : ''}${i === shownVinyl ? ' pending' : ''}${have ? '' : ' locked'}${rank ? ` rank rank-${rank}` : ''}`, 'data-nav': true, 'data-vinyl': i, title: rank ? `${v.name}: ${tierName(i)} rank skin` : v.name },
          h('img', { src: vinylThumb(viewing, paintHex, i), alt: '' }),
          h('span', { class: 'vt-name' }, v.name),
          h('span', { class: 'vt-price' }, i === 0 ? 'Free' : rank ? (have ? `${tierName(i)} rank` : `Reach ${tierName(i)}`) : have ? 'Unlocked' : h('span', null, svgEl(ICONS.coin, 'coin'), ` ${v.price.toLocaleString()}`)),
        );
        tile.addEventListener('click', () => {
          ctx.audio.click();
          if (have && owned) {
            // Unlocked: wear it straight away.
            wearVinyl(s, viewing, i);
            pendingVinyl = null;
            ctx.persist();
          } else pendingVinyl = i === applied ? null : i;
          scene.setVinyl(i);
          renderInfo();
          info.querySelector<HTMLElement>(`[data-vinyl="${i}"]`)?.focus();
        });
        return tile;
      }),
    );
    let vinylConfirm: HTMLElement | null = null;
    if (pendingVinyl !== null) {
      const pick = pendingVinyl;
      const price = VINYLS[pick]!.price;
      const afford = s.coins >= price;
      const cancel = btn(ctx, owned ? 'Cancel' : 'Back to factory', () => {
        pendingVinyl = null;
        scene.setVinyl(vinylOf(viewing));
        renderInfo();
        info.querySelector<HTMLElement>(`[data-vinyl="${vinylOf(viewing)}"]`)?.focus();
      }, { cls: 'small ghost' });
      vinylConfirm = vinylRank(pick)
        ? h('div', { class: 'paint-confirm' }, h('span', { class: 'dim' }, owned
          ? `Rank skin: reach ${tierName(pick)} in multiplayer to wear it. It locks again if your rank drops.`
          : `Rank skin: buy the car, then reach ${tierName(pick)} in multiplayer.`), cancel)
        : owned
        ? h('div', { class: 'paint-confirm' },
          btn(ctx, h('span', null, 'Unlock design ', svgEl(ICONS.coin, 'coin'), ` ${price.toLocaleString()}`), () => {
            if (!unlockVinyl(s, ctx.audio, viewing, pick)) return;
            pendingVinyl = null;
            ctx.persist();
            renderInfo();
            refreshCoins();
            info.querySelector<HTMLElement>(`[data-vinyl="${pick}"]`)?.focus();
          }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
          cancel,
          afford ? null : h('span', { class: 'dim' }, `Need ${(price - s.coins).toLocaleString()} more`))
        : h('div', { class: 'paint-confirm' }, h('span', { class: 'dim' }, 'Preview: buy the car to unlock designs.'), cancel);
    }
    const vinylBlock = h('div', { class: 'ci-vinyl' },
      h('label', null, 'Design ', h('span', { class: 'dim' }, VINYLS[shownVinyl]!.name),
        h('span', { class: 'paint-cost' }, `${SHOP_VINYLS.filter((i) => ownsVinyl(s, viewing, i)).length}/${SHOP_VINYLS.length} unlocked`)),
      tiles,
      vinylConfirm,
    );
    // Nitro colour: same flow as paint (owned cars preview, then "Confirm nitro" charges NITRO_COST).
    const shownNitro = pendingNitro ?? nitroOf(viewing);
    const nitroBtns = h('div', { class: 'nitro-colors' },
      NITRO_COLORS.map((n, i) => {
        const b = h('button', { class: `nitro-btn${nitroOf(viewing) === i ? ' on' : ''}${pendingNitro === i ? ' pending' : ''}`, 'data-nav': true, 'data-nitro': i, title: `${n.name} nitro`, style: `--nf:${hexColor(n.flame)};--nc:${hexColor(n.core)}` },
          h('i', { class: 'nf' }), h('span', null, n.name));
        b.addEventListener('click', () => {
          if (owned) {
            ctx.audio.click();
            pendingNitro = i === nitroOf(viewing) ? null : i;
          } else {
            renitro(s, ctx.audio, viewing, i);
            ctx.persist();
          }
          scene.showNitro(i);
          renderInfo();
          info.querySelector<HTMLElement>(`[data-nitro="${i}"]`)?.focus();
        });
        return b;
      }),
    );
    let nitroConfirm: HTMLElement | null = null;
    if (owned && pendingNitro !== null) {
      const pick = pendingNitro;
      const afford = s.coins >= NITRO_COST;
      nitroConfirm = h('div', { class: 'paint-confirm' },
        btn(ctx, h('span', null, 'Confirm nitro ', svgEl(ICONS.coin, 'coin'), ` ${NITRO_COST}`), () => {
          if (!renitro(s, ctx.audio, viewing, pick)) return;
          pendingNitro = null;
          ctx.persist();
          renderInfo();
          refreshCoins();
          info.querySelector<HTMLElement>(`[data-nitro="${pick}"]`)?.focus();
        }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
        btn(ctx, 'Cancel', () => {
          pendingNitro = null;
          scene.showNitro(nitroOf(viewing));
          renderInfo();
          info.querySelector<HTMLElement>(`[data-nitro="${nitroOf(viewing)}"]`)?.focus();
        }, { cls: 'small ghost' }),
        afford ? null : h('span', { class: 'dim' }, `Need ${NITRO_COST - s.coins} more`),
      );
    }
    const nitroBlock = h('div', { class: 'ci-paint ci-nitro' },
      h('label', null, 'Nitro ', h('span', { class: 'dim' }, NITRO_COLORS[shownNitro]!.name),
        h('span', { class: 'paint-cost' }, owned ? h('span', null, 'Change ', svgEl(ICONS.coin, 'coin'), ` ${NITRO_COST}`) : 'Comes with this colour')),
      nitroBtns, nitroConfirm);
    let action: HTMLElement;
    if (selected) action = h('div', { class: 'owned-note' }, svgEl(ICONS.check), 'Selected');
    else if (owned) {
      action = btn(ctx, 'Select', () => {
        s.selectedCar = viewing;
        ctx.persist();
        renderAll();
      }, { icon: ICONS.check, cls: 'primary wide' });
    } else {
      const afford = s.coins >= def.price;
      action = btn(ctx, h('span', null, 'Buy ', svgEl(ICONS.coin, 'coin'), ` ${def.price}`), () => {
        if (s.coins < def.price) {
          ctx.audio.error();
          return;
        }
        s.coins -= def.price;
        s.ownedCars.push(viewing);
        s.upgrades[viewing] = stockUpgrades();
        s.selectedCar = viewing;
        ctx.persist();
        ctx.audio.purchase();
        renderAll();
      }, { cls: `primary wide${afford ? '' : ' cant'}`, disabled: !afford });
    }
    info.replaceChildren(
      h('div', { class: 'ci-name' }, def.name),
      h('div', { class: 'ci-tag' }, def.tagline),
      h('div', { class: 'stats' }, bars),
      upgNote,
      vinylBlock,
      h('div', { class: 'ci-paint' }, h('label', null, 'Paint ', paintName, h('span', { class: 'paint-cost' }, owned ? h('span', null, 'Repaint ', svgEl(ICONS.coin, 'coin'), ` ${PAINT_COST}`) : 'Comes in this paint')), swatches, paintConfirm),
      nitroBlock,
      owned ? '' : h('div', { class: 'dim small-note' }, s.coins >= def.price ? `Repainting it later costs ${PAINT_COST} coins.` : `You need ${(def.price - s.coins).toLocaleString()} more coins.`),
      action,
    );
  };

  const renderList = (): void => {
    list.replaceChildren(
      ...CARS.map((c) => {
        const owned = s.ownedCars.includes(c.id);
        const item = h('button', { class: `car-item${c.id === viewing ? ' sel' : ''}${owned ? ' owned' : ''}`, 'data-nav': true, 'data-autofocus': c.id === viewing },
          h('i', { class: 'swatch', style: `background:${hexColor(PAINTS[paintOf(c.id)]!.hex)}` }),
          h('span', { class: 'ci-n' }, c.name),
          h('span', { class: 'ci-p' }, s.selectedCar === c.id ? 'SELECTED' : owned ? 'OWNED' : h('span', null, svgEl(ICONS.coin, 'coin'), ` ${c.price}`)),
        );
        const view = (): void => {
          if (viewing === c.id) return;
          viewing = c.id;
          pendingPaint = null;
          pendingVinyl = null;
          pendingNitro = null;
          ctx.audio.carSelect();
          scene.show(c.id, PAINTS[paintOf(c.id)]!.hex, vinylOf(c.id), nitroOf(c.id));
          list.querySelectorAll('.car-item').forEach((x) => x.classList.remove('sel'));
          item.classList.add('sel');
          renderInfo();
        };
        item.addEventListener('focus', () => view());
        item.addEventListener('click', () => view());
        return item;
      }),
    );
  };
  const renderAll = (): void => {
    renderList();
    renderInfo();
    refreshCoins();
  };
  scene.show(viewing, PAINTS[paintOf(viewing)]!.hex, vinylOf(viewing), nitroOf(viewing));
  renderAll();
  const head = h('header', { class: 'screen-head' }, btn(ctx, 'Back', () => {
    document.body.dataset.navDir = 'back';
    leave();
  }, { icon: ICONS.back, cls: 'ghost back-btn' }), h('h1', null, 'Garage'), h('div', { class: 'head-right' }, coins));
  ctx.show(h('div', { class: 'screen garage' }, head, h('div', { class: 'garage-body' }, list, h('div', { class: 'garage-hint dim' }, 'Drag to rotate'), info)), leave);
}

// ---------------------------------------------------------------------------
// Track picker shared by Quick Race and Time Trial
// ---------------------------------------------------------------------------

const outlineCache = new Map<string, string>();

/** SVG outline of a track (top view), cached. */
export function trackOutline(id: string): string {
  let svg = outlineCache.get(id);
  if (svg) return svg;
  const track = buildTrack(getTrackDef(id), { reversed: false, hazardDensity: 0, seed: 1 });
  const f = createSample();
  const pts: [number, number][] = [];
  for (let d = 0; d < track.length; d += 10) {
    sampleTrack(track, d, f);
    pts.push([f.px, f.pz]);
  }
  const xs = pts.map((p) => p[0]);
  const zs = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const k = 100 / Math.max(maxX - minX, maxZ - minZ);
  const ox = (100 - (maxX - minX) * k) / 2;
  const oz = (100 - (maxZ - minZ) * k) / 2;
  const d = pts.map(([x, z], i) => `${i ? 'L' : 'M'}${((x - minX) * k + ox).toFixed(1)} ${((z - minZ) * k + oz).toFixed(1)}`).join(' ') + 'Z';
  svg = `<svg viewBox="-6 -6 112 112" preserveAspectRatio="xMidYMid meet"><path d="${d}"/></svg>`;
  outlineCache.set(id, svg);
  return svg;
}

function trackCards(ctx: MenuCtx, current: string, onPick: (id: string) => void, sub: (id: string) => string): HTMLElement {
  const s = ctx.save;
  const wrap = h('div', { class: 'track-cards' });
  for (const t of TRACKS) {
    const unlocked = trackUnlocked(s, t.id);
    const card = h('button', { class: `track-card${t.id === current ? ' sel' : ''}${unlocked ? '' : ' locked'}`, 'data-nav': true, disabled: !unlocked, style: `--tc:${TRACK_COLORS[t.id]}` },
      h('div', { class: `tc-art ${t.id}`, html: trackOutline(t.id) }),
      h('div', { class: 'tc-name' }, t.name),
      h('div', { class: 'tc-sub' }, unlocked ? sub(t.id) : h('span', null, svgEl(ICONS.lock), ` Campaign level ${TRACK_UNLOCK_LEVEL[t.id]}`)),
    );
    card.addEventListener('click', () => {
      ctx.audio.click();
      wrap.querySelectorAll('.track-card').forEach((c) => c.classList.remove('sel'));
      card.classList.add('sel');
      onPick(t.id);
    });
    wrap.append(card);
  }
  return wrap;
}

export function quickRace(ctx: MenuCtx): void {
  const o: QuickOptions = { trackId: 'skyline', laps: 2, difficulty: 'normal', timeOfDay: 'day', reversed: false };
  const def = (id: string): TimeOfDay => TRACKS.find((t) => t.id === id)!.defaultTime;
  o.timeOfDay = def(o.trackId);
  const timeSeg = h('div');
  const renderTime = (): void => {
    timeSeg.replaceChildren(segmented<TimeOfDay>(ctx, [{ value: 'day', label: 'Day' }, { value: 'dusk', label: 'Dusk' }, { value: 'night', label: 'Night' }], o.timeOfDay, (v) => (o.timeOfDay = v)));
  };
  renderTime();
  const el = h('div', { class: 'screen setup' },
    header(ctx, 'Quick Race', () => mainMenu(ctx)),
    h('div', { class: 'setup-body panel' },
      trackCards(ctx, o.trackId, (id) => {
        o.trackId = id;
        o.timeOfDay = def(id);
        renderTime();
      }, (id) => `${TRACKS.find((t) => t.id === id)!.defaultTime === 'night' ? 'Night' : 'Classic'} theme`),
      row('Laps', segmented(ctx, [1, 2, 3].map((n) => ({ value: n, label: String(n) })), o.laps, (v) => (o.laps = v))),
      row('Opponents', segmented<Difficulty>(ctx, [{ value: 'easy', label: 'Easy' }, { value: 'normal', label: 'Normal' }, { value: 'hard', label: 'Hard' }], o.difficulty, (v) => (o.difficulty = v))),
      row('Time of day', timeSeg),
      row('Direction', segmented(ctx, [{ value: 0, label: 'Forward' }, { value: 1, label: 'Reverse' }], 0, (v) => (o.reversed = v === 1))),
      h('div', { class: 'setup-foot' },
        h('div', { class: 'dim' }, `Car: ${getCarDef(ctx.save.selectedCar).name}. Earn coins from pickups and placing.`),
        btn(ctx, 'Race', () => ctx.startQuick(o), { icon: ICONS.play, cls: 'primary', auto: true }),
      ),
    ),
  );
  ctx.show(el, () => mainMenu(ctx));
}

export function timeTrial(ctx: MenuCtx): void {
  const s = ctx.save;
  let trackId = 'skyline';
  let ghost = true;
  const ghostInfo = h('div', { class: 'dim' });
  const update = (): void => {
    const g = s.ghosts[trackId];
    ghostInfo.textContent = g ? `Ghost: ${fmtTime(g.lapTime)} in the ${getCarDef(g.carId).name}` : 'No ghost yet. Set a lap to create one.';
  };
  update();
  const el = h('div', { class: 'screen setup' },
    header(ctx, 'Time Trial', () => mainMenu(ctx)),
    h('div', { class: 'setup-body panel' },
      trackCards(ctx, trackId, (id) => {
        trackId = id;
        update();
      }, (id) => (s.bestLaps[id] ? `Best lap ${fmtTime(s.bestLaps[id]!)}` : 'No time set')),
      row('Race your ghost', toggle(ctx, ghost, (v) => (ghost = v))),
      h('div', { class: 'tt-note' }, ghostInfo, h('div', { class: 'dim' }, '3 laps, no opponents. Your best lap is saved as a ghost. A new personal best pays a bonus.')),
      h('div', { class: 'setup-foot' }, h('div'), btn(ctx, 'Start', () => ctx.startTimeTrial(trackId, ghost), { icon: ICONS.play, cls: 'primary', auto: true })),
    ),
  );
  ctx.show(el, () => mainMenu(ctx));
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export function settingsPanel(ctx: MenuCtx, onClose: () => void, inRace = false): HTMLElement {
  const st = ctx.save.settings;
  const apply = (): void => {
    ctx.persist();
    ctx.applySettings();
  };
  const vol = h('input', { type: 'range', min: '0', max: '100', value: String(Math.round(st.volume * 100)), 'data-nav': true, class: 'range' }) as HTMLInputElement;
  vol.addEventListener('input', () => {
    st.volume = Number(vol.value) / 100;
    apply();
  });
  const slider = (get: () => number, set: (v: number) => void): HTMLInputElement => {
    const el = h('input', { type: 'range', min: '0', max: '100', value: String(Math.round(get() * 100)), 'data-nav': true, class: 'range' }) as HTMLInputElement;
    el.addEventListener('input', () => {
      set(Number(el.value) / 100);
      apply();
    });
    return el;
  };
  const resetBtn = btn(ctx, 'Reset full game', () => {
    const close = (): void => {
      ctx.overlay(null);
      resetBtn.focus();
    };
    ctx.overlay(h('div', { class: 'overlay' },
      h('div', { class: 'panel confirm' },
        h('h2', null, 'Reset full game?'),
        h('p', null, 'This erases your coins, cars, upgrades and paints, campaign levels and stars, best laps and ghosts. You start again with a stock Rookie.'),
        h('p', { class: 'dim' }, 'Your multiplayer rank, record and match history stay, and so do your settings and name.'),
        h('div', { class: 'confirm-foot' },
          btn(ctx, 'Cancel', close, { cls: 'ghost', auto: true }),
          btn(ctx, 'Reset everything', () => {
            ctx.overlay(null);
            ctx.resetProgress();
          }, { cls: 'danger' }),
        ),
      ),
    ), close);
  }, { cls: 'ghost small' });
  return h('div', { class: 'settings panel' },
    h('h2', null, 'Settings'),
    row('Master volume', vol),
    row('Music', slider(() => st.musicVolume, (v) => (st.musicVolume = v))),
    row('Effects', slider(() => st.sfxVolume, (v) => (st.sfxVolume = v))),
    row('Mute', toggle(ctx, st.muted, (v) => { st.muted = v; apply(); })),
    row('Graphics quality', segmented<'auto' | SaveData['settings']['quality']>(ctx, [{ value: 'auto', label: 'Auto' }, { value: 'low', label: 'Low' }, { value: 'medium', label: 'Medium' }, { value: 'high', label: 'High' }], st.autoQuality ? 'auto' : st.quality, (v) => {
      if (v === 'auto') ctx.enableAutoQuality();
      else {
        st.autoQuality = false;
        st.quality = v;
      }
      apply();
    })),
    gpuRow(ctx),
    row('Auto-accelerate', toggle(ctx, st.autoAccelerate, (v) => { st.autoAccelerate = v; apply(); })),
    row('Default camera', segmented(ctx, [{ value: 'chase', label: 'Chase' }, { value: 'far', label: 'Far' }, { value: 'hood', label: 'Hood' }], st.camera, (v) => { st.camera = v; apply(); })),
    row('Show FPS', toggle(ctx, st.showFps, (v) => { st.showFps = v; apply(); })),
    h('div', { class: 'controls' },
      h('h3', null, 'Controls'),
      h('div', { class: 'ctl-grid' },
        ...([
          [['W', '↑'], 'Accelerate'], [['S', '↓'], 'Brake / reverse'], [['A', 'D'], 'Steer'], [['Space'], 'Drift'],
          [['Shift'], 'Nitro'], [['T'], 'Trick in the air'], [['R'], 'Back to checkpoint'], [['H'], 'Horn'], [['C'], 'Camera'], [['Esc'], 'Pause'],
        ] as [string[], string][]).map(([k, l]) => h('div', { class: 'ctl' }, h('span', null, k.map((x) => h('kbd', null, x))), h('span', null, l))),
      ),
    ),
    h('div', { class: 'settings-foot' }, inRace ? h('div') : resetBtn, btn(ctx, 'Done', onClose, { cls: 'primary', auto: true })),
  );
}

export function settings(ctx: MenuCtx, back: () => void): void {
  ctx.show(h('div', { class: 'screen settings-screen' }, settingsPanel(ctx, back)), back);
}

// ---------------------------------------------------------------------------
// In-race overlays
// ---------------------------------------------------------------------------

export function pauseMenu(ctx: MenuCtx, actions: { resume(): void; restart?: () => void; quit(): void }, online = false): void {
  const show = (): void => {
    ctx.overlay(
      h('div', { class: 'overlay pause' },
        h('div', { class: 'pause-box panel' },
          // An online race can't pause: the others keep racing.
          h('h2', null, online ? 'Race menu' : 'Paused'),
          online ? h('p', { class: 'dim pause-note' }, 'The race keeps running while this menu is open.') : null,
          btn(ctx, 'Resume', actions.resume, { icon: ICONS.play, cls: 'primary wide', auto: true }),
          actions.restart ? btn(ctx, 'Restart', actions.restart, { icon: ICONS.retry, cls: 'wide' }) : null,
          btn(ctx, 'Settings', () => ctx.overlay(h('div', { class: 'overlay' }, settingsPanel(ctx, show, true)), show), { icon: ICONS.gear, cls: 'wide' }),
          btn(ctx, online ? 'Leave race' : 'Quit to menu', actions.quit, { icon: ICONS.menu, cls: 'wide ghost' }),
        ),
      ),
      actions.resume,
    );
  };
  show();
}

export interface ResultsView {
  result: RaceResult;
  payout: Payout | null;
  earnedStars: number;
  newStars: number;
  passed: boolean | null;
  newBest: boolean;
  pbBonus: number;
  previousBest: number;
  /** Multiplayer: the record before and after this race (null when the race didn't count). */
  rank?: StatsChange | null;
  /** Why this race paid nothing (ranked 3rd place). */
  noCoins?: string;
}

export function resultsScreen(ctx: MenuCtx, v: ResultsView, actions: { next?: () => void; retry(): void; menu(): void; retryLabel?: string; menuLabel?: string }): void {
  const r = v.result;
  const mode = r.setup.config.mode;
  const isTT = mode === 'timetrial';
  const title = isTT ? 'Time Trial' : `${ordinal(r.position)} PLACE`;
  const sub = mode === 'campaign'
    ? v.passed
      ? r.setup.level?.rival ? `${r.setup.level.rival.name} defeated` : 'Level complete'
      : r.setup.level?.rival && !r.beatRival ? `${r.setup.level.rival.name} beat you. Try again!` : 'Finish in the top 2 to advance'
    : isTT ? (v.newBest ? 'New personal best!' : 'Keep pushing') : '';

  const table = isTT
    ? h('div', { class: 'laps' },
        r.lapTimes.map((t, i) => h('div', { class: `lap-row${t === r.bestLap ? ' best' : ''}` }, h('span', null, `Lap ${i + 1}`), h('b', null, fmtTime(t)))),
        h('div', { class: 'lap-row pb' }, h('span', null, 'Personal best'), h('b', null, fmtTime(Math.min(v.previousBest, r.bestLap)))),
      )
    : h('div', { class: 'standings' },
        r.standings.map((row, i) =>
          h('div', { class: `st-row${row.isPlayer ? ' me' : ''}` },
            h('span', { class: 'st-pos' }, String(i + 1)),
            h('i', { class: 'swatch', style: `background:${hexColor(row.color)}` }),
            h('span', { class: 'st-name' }, row.name, row.boss ? h('span', { class: 'tag boss' }, 'RIVAL') : null),
            h('span', { class: 'st-car dim' }, getCarDef(row.carId).name),
            h('span', { class: 'st-time' }, row.left ? 'DNF' : row.estimated ? `~${fmtTime(row.time)}` : fmtTime(row.time)),
          ),
        ),
      );

  const p = v.payout;
  const pay = h('div', { class: 'payout' },
    p ? h('div', { class: 'pay-row' }, h('span', null, `Coins collected (${r.coinsCollected}/${r.coinsTotal})`), h('b', null, `+${p.coins}`)) : null,
    p ? h('div', { class: 'pay-row' }, h('span', null, `Placement (${ordinal(r.position)})`), h('b', null, `+${p.placement}`)) : null,
    p && mode === 'campaign' ? h('div', { class: 'pay-row' }, h('span', null, 'New stars'), h('b', null, `+${p.stars}`)) : null,
    v.pbBonus ? h('div', { class: 'pay-row' }, h('span', null, 'Personal best bonus'), h('b', null, `+${v.pbBonus}`)) : null,
    v.noCoins ? h('div', { class: 'pay-row no-coins' }, h('span', null, v.noCoins), h('b', null, '0')) : null,
    h('div', { class: 'pay-row total' }, h('span', null, 'Total'), h('b', null, svgEl(ICONS.coin, 'coin'), ` +${(p?.total ?? 0) + v.pbBonus}`)),
  );

  const starBox = mode === 'campaign'
    ? h('div', { class: 'star-break' },
        STAR_LABELS.map((label, i) => {
          const got = (v.earnedStars & (1 << i)) !== 0;
          const fresh = (v.newStars & (1 << i)) !== 0;
          const el = h('div', { class: `sb${got ? ' got' : ''}${fresh ? ' fresh' : ''}`, style: `animation-delay:${0.3 + i * 0.35}s` }, svgEl(got ? ICONS.star : ICONS.starOutline), h('span', null, label));
          if (got) setTimeout(() => ctx.audio.star(i), 300 + i * 350);
          return el;
        }),
      )
    : null;

  if (v.rank) {
    const { before, after } = v.rank;
    if (tierOf(after.points).min > tierOf(before.points).min) setTimeout(() => ctx.audio.star(2), 1800);
    else if (after.points > before.points) setTimeout(() => ctx.audio.star(0), 900);
  }

  const buttons = h('div', { class: 'res-buttons' },
    actions.next ? btn(ctx, 'Next level', actions.next, { icon: ICONS.next, cls: 'primary', auto: true }) : null,
    btn(ctx, actions.retryLabel ?? (isTT ? 'Go again' : 'Retry'), actions.retry, { icon: ICONS.retry, cls: actions.next ? '' : 'primary', auto: !actions.next }),
    btn(ctx, actions.menuLabel ?? 'Menu', actions.menu, { icon: ICONS.menu, cls: 'ghost' }),
  );

  ctx.overlay(
    h('div', { class: 'overlay results' },
      h('div', { class: 'res-box panel' },
        h('div', { class: 'res-title' }, h('div', { class: 'big' }, title), sub ? h('div', { class: 'small' }, sub) : null),
        h('div', { class: 'res-grid' }, table, h('div', { class: 'res-side' }, starBox, v.rank ? rankUpdate(v.rank) : null, pay)),
        buttons,
      ),
    ),
    actions.menu,
  );
}
