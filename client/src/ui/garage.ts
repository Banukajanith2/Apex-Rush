import {
  CALIPER_COLORS,
  CARS,
  NITRO_COLORS,
  NITRO_COST,
  PAINTS,
  PAINT_COST,
  PARTS,
  PART_KEYS,
  PART_LEVELS,
  RIM_COLORS,
  RIM_STYLES,
  SHOP_VINYLS,
  SMOKE_COLORS,
  STAT_KEYS,
  TIERS,
  VINYLS,
  WHEEL_COSTS,
  WHEEL_KEYS,
  cleanUpgrades,
  cleanWheels,
  getCarDef,
  partFeeds,
  statDisplay,
  stockUpgrades,
  upgradeCost,
  upgradeStars,
  upgradedRating,
  vinylRank,
  vinylsFor,
  type CarId,
  type PartKey,
  type StatKey,
  type WheelKey,
  type WheelSetup,
} from '@apex/shared';
import { h, hexColor, svgEl } from './dom';
import { ICONS } from './icons';
import { ownsVinyl, renitro, repaint, rewheel, unlockVinyl, wearVinyl, wornVinyl } from './paint';
import { factoryWheelColors } from '../render/carFactory';
import { carIcon, partIcon, rimIcon } from '../render/partIcons';
import { playerCard } from './playerCard';
import { btn, coinPill, mainMenu, type MenuCtx } from './menus';

type Tab = 'perf' | 'wheels' | 'style';

const STAT_LABEL: Record<StatKey, string> = { speed: 'Top speed', accel: 'Acceleration', handling: 'Handling', nitro: 'Nitro' };
const STAT_UNIT: Record<StatKey, string> = { speed: 'km/h', accel: '', handling: '', nitro: '' };

/** Card colours per part (the reference's coloured tiles, our own palette). */
const PART_TINT: Record<PartKey, [string, string]> = {
  engine: ['#2a5fa8', '#0f2241'],
  transmission: ['#4a5568', '#1a1f29'],
  turbo: ['#6b36a8', '#24113f'],
  suspension: ['#2c8a5a', '#0e2e1f'],
  brakes: ['#a8323a', '#3a0f14'],
  nitro: ['#2f58c8', '#101b45'],
  tyres: ['#3f7a32', '#142910'],
};

/** Tab icons (stroke drawings, currentColor): a speedometer, a rim, a spray can. */
const TAB_ICONS = {
  perf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4.2 18.5a9 9 0 1 1 15.6 0"/><path d="M12 14l4.5-5"/><circle cx="12" cy="14.2" r="1.6" fill="currentColor"/><path d="M6.3 12.6h1.4M8 7.9l1 1M16.6 12.6h1.4M12 5.6v1.4"/></svg>',
  wheels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="5.6" stroke-width="1.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path stroke-width="1.6" d="M12 10.3V6.5M13.6 11.5l3.6-1.2M13 13.4l2.2 3.1M11 13.4l-2.2 3.1M10.4 11.5l-3.6-1.2"/></svg>',
  style: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="9" width="9" height="12.5" rx="2"/><path d="M7.5 9V6.5h4V9M9.5 6.5V4.5h-2"/><path stroke-linecap="round" d="M16.5 5.5h.01M19 4h.01M19 7h.01M21.5 5.5h.01M16.5 8.5h.01" stroke-width="2.4"/><path d="M5 13.5h9" stroke-width="1.4"/></svg>',
} as const;

const WRENCH = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M21.7 6.3l-3.4 3.4-3-1-1-3 3.4-3.4A6 6 0 0010.4 9.6L2.6 17.4a2 2 0 000 2.8l1.2 1.2a2 2 0 002.8 0l7.8-7.8a6 6 0 007.3-7.3z"/></svg>';

/** Five stars, the first `n` lit (fractions light part of a star). */
function stars(n: number, cls = ''): HTMLElement {
  return h('span', { class: `pstars ${cls}` }, Array.from({ length: PART_LEVELS }, (_, i) =>
    h('i', { class: i < Math.floor(n) ? 'on' : '', style: i === Math.floor(n) && n % 1 > 0 ? `--f:${Math.round((n % 1) * 100)}%` : undefined })));
}

/** An <img> whose picture arrives later (3D renders); fades in when it does. */
function lateImg(src: Promise<string>, cls = ''): HTMLImageElement {
  const img = h('img', { class: `late ${cls}`, alt: '' });
  void src.then((url) => {
    if (!url) return;
    img.src = url;
    img.classList.add('in');
  });
  return img;
}

export function garage(ctx: MenuCtx, back: () => void = () => mainMenu(ctx)): void {
  const s = ctx.save;
  const scene = ctx.enterGarage();
  scene.setLift(1);
  let viewing: CarId = s.selectedCar;
  let tab: Tab = 'perf';
  let part: PartKey = 'engine';
  /** The part star just bought: its star pops and its button keeps the focus after the redraw. */
  let justUpgraded: PartKey | null = null;
  let pendingPaint: number | null = null;
  let pendingVinyl: number | null = null;
  let pendingNitro: number | null = null;
  let pendingWheels: Partial<WheelSetup> = {};
  let showroomOn = false;

  const list = h('div', { class: 'car-list' });
  const info = h('aside', { class: 'car-info panel' });
  const cards = h('div', { class: 'garage-cards' });
  const coins = h('div', { class: 'head-coins' });
  const showroomUi = h('div', { class: 'showroom-ui' });

  const owned = (): boolean => s.ownedCars.includes(viewing);
  const paintOf = (id: CarId): number => s.carColors[id] ?? 0;
  const nitroOf = (id: CarId): number => s.carNitro[id] ?? 0;
  const vinylOf = (id: CarId): number => wornVinyl(s, id);
  const wheelsOf = (id: CarId): WheelSetup => cleanWheels(s.carWheels[id]);
  const shownWheels = (): WheelSetup => ({ ...wheelsOf(viewing), ...pendingWheels });
  const shownPaint = (): number => pendingPaint ?? paintOf(viewing);
  const upgOf = (id: CarId): ReturnType<typeof stockUpgrades> => (s.ownedCars.includes(id) ? cleanUpgrades(id, s.upgrades[id]) : stockUpgrades());
  const refreshCoins = (): void => coins.replaceChildren(coinPill(s));
  const focusSel = (sel: string): void => (info.querySelector<HTMLElement>(sel) ?? cards.querySelector<HTMLElement>(sel))?.focus();

  function frameCar(): void {
    if (!list.isConnected) return;
    // Layout positions (offsetLeft ignores transforms): the panels slide in, and a rect taken mid-slide is off.
    const left = (el: HTMLElement): number => {
      let x = 0;
      for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) x += e.offsetLeft;
      return x;
    };
    const l = left(list) + list.offsetWidth;
    const r = left(info);
    if (r > l && window.innerWidth > 0) scene.setFrameCenter((l + r) / 2 / window.innerWidth, (r - l) / window.innerWidth);
  }

  const leave = (): void => {
    scene.setLift(0);
    scene.setFrameCenter(0.5, 1);
    window.removeEventListener('resize', frameCar);
    ctx.leaveGarage();
    back();
  };

  const clearPending = (): void => {
    pendingPaint = null;
    pendingVinyl = null;
    pendingNitro = null;
    pendingWheels = {};
  };

  // ------------------------------------------------------------------------------------------
  // Performance: part upgrades
  // ------------------------------------------------------------------------------------------

  const upgrade = (p: PartKey): void => {
    if (!owned()) return;
    const u = cleanUpgrades(viewing, s.upgrades[viewing]);
    if (u[p] >= PART_LEVELS) return;
    const cost = upgradeCost(viewing, p, u[p]);
    if (s.coins < cost) {
      ctx.audio.error();
      return;
    }
    s.coins -= cost;
    u[p]++;
    s.upgrades[viewing] = u;
    ctx.persist();
    ctx.audio.purchase();
    justUpgraded = p;
    render();
    refreshCoins();
    focusSel('.upgrade-big');
    justUpgraded = null;
  };

  /** Stat rows: "181 / 194 km/h" (now / fully upgraded) with a bar, and the next star's gain on the Performance tab. */
  const statRows = (): HTMLElement => {
    const def = getCarDef(viewing);
    const upg = upgOf(viewing);
    const stock = upgradedRating(viewing, stockUpgrades());
    const cur = upgradedRating(viewing, upg);
    let next: typeof cur | null = null;
    if (tab === 'perf' && owned() && upg[part] < PART_LEVELS) next = upgradedRating(viewing, { ...upg, [part]: upg[part] + 1 });
    return h('div', { class: 'gstats' }, STAT_KEYS.map((k) => {
      const now = statDisplay(k, cur[k], def.mass);
      const max = statDisplay(k, def.rating[k], def.mass);
      const gain = next ? statDisplay(k, next[k], def.mass) - now : 0;
      const pct = (r: number): string => `${Math.max(0, Math.min(100, r * 10)).toFixed(1)}%`;
      return h('div', { class: `gstat${gain > 0 ? ' gain' : ''}` },
        h('label', null, STAT_LABEL[k]),
        h('span', { class: 'gs-val' }, h('b', null, `${now}`), h('small', null, ` / ${max}${STAT_UNIT[k] ? ` ${STAT_UNIT[k]}` : ''}`)),
        h('span', { class: 'gs-gain' }, gain > 0 ? `+${gain}` : ''),
        h('div', { class: 'gs-bar' },
          h('i', { class: 'max', style: `width:${pct(def.rating[k])}` }),
          next ? h('i', { class: 'next', style: `width:${pct(next[k])}` }) : null,
          h('i', { class: 'cur', style: `width:${pct(cur[k])}` }),
          h('i', { class: 'stock', style: `width:${pct(stock[k])}` })),
      );
    }));
  };

  const perfPane = (): HTMLElement => {
    const upg = upgOf(viewing);
    const lvl = upg[part];
    const p = PARTS[part];
    let action: HTMLElement;
    if (!owned()) action = h('div', { class: 'dim small-note' }, 'Buy to upgrade');
    else if (lvl >= PART_LEVELS) action = h('div', { class: 'owned-note' }, svgEl(ICONS.check), `${p.name} maxed`);
    else {
      const cost = upgradeCost(viewing, part, lvl);
      const afford = s.coins >= cost;
      const b = h('button', { class: `upgrade-big${afford ? '' : ' cant'}`, 'data-nav': true, title: `Upgrade ${p.name.toLowerCase()} to ${lvl + 1} stars` },
        h('span', { class: 'ub-l', html: WRENCH }), h('span', { class: 'ub-t' }, 'Upgrade'),
        h('span', { class: 'ub-c' }, svgEl(ICONS.coin, 'coin'), h('b', null, cost.toLocaleString())));
      b.addEventListener('click', () => upgrade(part));
      action = h('div', { class: 'pd-action' }, b, afford ? null : h('span', { class: 'dim' }, `Need ${(cost - s.coins).toLocaleString()} more`));
    }
    return h('div', { class: 'gpane part-detail' },
      h('div', { class: 'pd-head' }, h('b', null, p.name), stars(lvl, justUpgraded === part ? 'pop' : '')),
      h('div', { class: 'pd-feeds' }, h('span', { class: 'dim' }, 'Improves'), partFeeds(part).map((k) => h('span', { class: 'chip' }, STAT_LABEL[k]))),
      action,
    );
  };

  const partCards = (): HTMLElement[] => {
    const upg = upgOf(viewing);
    const w = wheelsOf(viewing);
    return PART_KEYS.map((k) => {
      const lvl = upg[k];
      const [c1, c2] = PART_TINT[k];
      const maxed = lvl >= PART_LEVELS;
      const label = !owned() ? 'Stock' : maxed ? 'MAX' : h('span', null, svgEl(ICONS.coin, 'coin'), ` ${upgradeCost(viewing, k, lvl).toLocaleString()}`);
      const c = h('button', { class: `gcard part-card${k === part ? ' sel' : ''}${maxed ? ' maxed' : ''}`, 'data-nav': true, 'data-part': k, style: `--c1:${c1};--c2:${c2}` },
        lateImg(partIcon(k, viewing, w)),
        h('span', { class: 'gc-name' }, PARTS[k].name),
        h('span', { class: 'gc-foot' }, stars(lvl, justUpgraded === k ? 'pop' : ''), h('span', { class: 'gc-price' }, label)),
      );
      const pick = (): void => {
        if (part === k) return;
        part = k;
        ctx.audio.click();
        cards.querySelectorAll('.part-card').forEach((x) => x.classList.toggle('sel', x === c));
        renderInfo();
      };
      c.addEventListener('focus', pick);
      c.addEventListener('click', pick);
      return c;
    });
  };

  // ------------------------------------------------------------------------------------------
  // Wheels: rim style (cards), rim colour, calipers, tyre smoke
  // ------------------------------------------------------------------------------------------

  const pickWheel = (k: WheelKey, v: number): void => {
    const cur = wheelsOf(viewing);
    if (owned()) {
      ctx.audio.click();
      if (cur[k] === v) delete pendingWheels[k];
      else pendingWheels[k] = v;
    } else {
      rewheel(s, ctx.audio, viewing, k, v);
      ctx.persist();
    }
    scene.setWheels(shownWheels());
    if (k === 'smoke') scene.smokeBurst(SMOKE_COLORS[shownWheels().smoke]!.hex);
    render();
    focusSel(`[data-wk="${k}"][data-wv="${v}"]`);
  };

  const wheelCards = (): HTMLElement[] => {
    const w = shownWheels();
    const fitted = wheelsOf(viewing).rim;
    return RIM_STYLES.map((r, i) => {
      const price = i === fitted ? 'Fitted' : !owned() ? 'Free pick' : h('span', null, svgEl(ICONS.coin, 'coin'), ` ${WHEEL_COSTS.rim.toLocaleString()}`);
      const c = h('button', { class: `gcard rim-card${i === fitted ? ' on' : ''}${i === w.rim ? ' sel' : ''}`, 'data-nav': true, 'data-wk': 'rim', 'data-wv': i, style: '--c1:#39414d;--c2:#12161c' },
        lateImg(rimIcon(viewing, { ...w, rim: i })),
        h('span', { class: 'gc-name' }, r.name),
        h('span', { class: 'gc-foot' }, h('span', { class: 'gc-price' }, price)),
      );
      c.addEventListener('click', () => pickWheel('rim', i));
      return c;
    });
  };

  const wheelPane = (): HTMLElement => {
    const w = shownWheels();
    const fitted = wheelsOf(viewing);
    const d = getCarDef(viewing);
    const swatchRow = (k: WheelKey, title: string, items: readonly { name: string; hex: number | null }[], factoryHex: number): HTMLElement =>
      h('div', { class: 'ci-paint wheel-opt' },
        h('label', null, title, h('span', { class: 'dim' }, items[w[k]]!.name),
          h('span', { class: 'paint-cost' }, owned() ? h('span', null, 'Change ', svgEl(ICONS.coin, 'coin'), ` ${WHEEL_COSTS[k]}`) : 'Comes with this')),
        h('div', { class: 'swatches' }, items.map((it, i) => {
          const b = h('button', {
            class: `swatch-btn${k === 'smoke' ? ' smoke' : ''}${it.hex === null ? ' factory' : ''}${fitted[k] === i ? ' on' : ''}${pendingWheels[k] === i ? ' pending' : ''}`,
            'data-nav': true, 'data-wk': k, 'data-wv': i, title: it.name, style: `--sw:${hexColor(it.hex ?? factoryHex)}`,
          });
          b.addEventListener('click', () => pickWheel(k, i));
          return b;
        })));
    const pend = WHEEL_KEYS.filter((k) => pendingWheels[k] !== undefined);
    let confirm: HTMLElement | null = null;
    if (owned() && pend.length) {
      const cost = pend.reduce((t, k) => t + WHEEL_COSTS[k], 0);
      const afford = s.coins >= cost;
      confirm = h('div', { class: 'paint-confirm' },
        btn(ctx, h('span', null, 'Fit wheels ', svgEl(ICONS.coin, 'coin'), ` ${cost.toLocaleString()}`), () => {
          if (s.coins < cost) {
            ctx.audio.error();
            return;
          }
          for (const k of pend) rewheel(s, ctx.audio, viewing, k, pendingWheels[k]!);
          pendingWheels = {};
          ctx.persist();
          render();
          refreshCoins();
        }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
        btn(ctx, 'Cancel', () => {
          pendingWheels = {};
          scene.setWheels(wheelsOf(viewing));
          render();
        }, { cls: 'small ghost' }),
        afford ? null : h('span', { class: 'dim' }, `Need ${(cost - s.coins).toLocaleString()} more`));
    }
    return h('div', { class: 'gpane wheel-pane' },
      h('div', { class: 'pd-head' }, h('b', null, `${RIM_STYLES[w.rim]!.name} rims`), h('span', { class: 'dim' }, pend.length ? 'Preview' : 'Fitted')),
      swatchRow('rimColor', 'Rim colour', RIM_COLORS, factoryWheelColors(d.id).rim),
      swatchRow('caliper', 'Calipers', CALIPER_COLORS, factoryWheelColors(d.id).caliper),
      swatchRow('smoke', 'Tyre smoke', SMOKE_COLORS, 0xe8e6f0),
      confirm,
    );
  };

  // ------------------------------------------------------------------------------------------
  // Style: body designs (cards), paint, nitro
  // ------------------------------------------------------------------------------------------

  const tierName = (i: number): string => TIERS.find((t) => t.id === vinylRank(i))?.name ?? '';

  const designCards = (): HTMLElement[] => {
    const applied = vinylOf(viewing);
    const shown = pendingVinyl ?? applied;
    const paintHex = PAINTS[shownPaint()]!.hex;
    return vinylsFor(viewing).map((i) => {
      const v = VINYLS[i]!;
      const have = ownsVinyl(s, viewing, i);
      const rank = vinylRank(i);
      const price = i === 0 ? 'Free' : rank ? (have ? 'Unlocked' : 'Locked') : have ? 'Unlocked' : h('span', null, svgEl(ICONS.coin, 'coin'), ` ${v.price.toLocaleString()}`);
      const c = h('button', { class: `gcard design-card${i === applied ? ' on' : ''}${i === shown ? ' sel' : ''}${have ? '' : ' locked'}${rank ? ` rank rank-${rank}` : ''}`, 'data-nav': true, 'data-vinyl': i, style: rank ? undefined : '--c1:#3b3248;--c2:#141019', title: rank ? `${v.name}: ${tierName(i)} rank skin` : v.name },
        lateImg(carIcon(viewing, paintHex, i, wheelsOf(viewing)), 'gc-car'),
        rank ? h('span', { class: 'gc-rank' }, `${tierName(i)} rank`) : '',
        h('span', { class: 'gc-name' }, v.name),
        h('span', { class: 'gc-foot' }, h('span', { class: 'gc-price' }, price)),
      );
      c.addEventListener('click', () => {
        ctx.audio.click();
        if (have && owned()) {
          wearVinyl(s, viewing, i);
          pendingVinyl = null;
          ctx.persist();
        } else pendingVinyl = i === applied ? null : i;
        scene.setVinyl(i);
        render();
        focusSel(`[data-vinyl="${i}"]`);
      });
      return c;
    });
  };

  const stylePane = (): HTMLElement => {
    const isOwned = owned();
    // Design confirm (when a locked or unowned design is previewed).
    let vinylConfirm: HTMLElement | null = null;
    if (pendingVinyl !== null) {
      const pick = pendingVinyl;
      const price = VINYLS[pick]!.price;
      const afford = s.coins >= price;
      const cancel = btn(ctx, isOwned ? 'Cancel' : 'Back to factory', () => {
        pendingVinyl = null;
        scene.setVinyl(vinylOf(viewing));
        render();
      }, { cls: 'small ghost' });
      vinylConfirm = vinylRank(pick)
        ? h('div', { class: 'paint-confirm' }, h('span', { class: 'dim' }, isOwned
          ? `Reach ${tierName(pick)} rank online`
          : `Buy the car, reach ${tierName(pick)} rank`), cancel)
        : isOwned
          ? h('div', { class: 'paint-confirm' },
            btn(ctx, h('span', null, 'Unlock design ', svgEl(ICONS.coin, 'coin'), ` ${price.toLocaleString()}`), () => {
              if (!unlockVinyl(s, ctx.audio, viewing, pick)) return;
              pendingVinyl = null;
              ctx.persist();
              render();
              refreshCoins();
            }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
            cancel,
            afford ? null : h('span', { class: 'dim' }, `Need ${(price - s.coins).toLocaleString()} more`))
          : h('div', { class: 'paint-confirm' }, h('span', { class: 'dim' }, 'Preview only'), cancel);
    }
    const shownVinyl = pendingVinyl ?? vinylOf(viewing);
    const designHead = h('div', { class: 'ci-vinyl' },
      h('label', null, 'Design ', h('span', { class: 'dim' }, VINYLS[shownVinyl]!.name),
        h('span', { class: 'paint-cost' }, `${SHOP_VINYLS.filter((i) => ownsVinyl(s, viewing, i)).length}/${SHOP_VINYLS.length} unlocked`)),
      vinylConfirm);

    // Paint: owned cars preview, then "Confirm paint" charges PAINT_COST; an unowned car picks its paint free.
    const swatches = h('div', { class: 'swatches' }, PAINTS.map((p, i) => {
      const sw = h('button', { class: `swatch-btn${paintOf(viewing) === i ? ' on' : ''}${pendingPaint === i ? ' pending' : ''}`, 'data-nav': true, 'data-paint': i, title: p.name, style: `--sw:${hexColor(p.hex)}` });
      sw.addEventListener('click', () => {
        if (isOwned) {
          ctx.audio.click();
          pendingPaint = i === paintOf(viewing) ? null : i;
        } else {
          repaint(s, ctx.audio, viewing, i);
          ctx.persist();
          renderList();
        }
        scene.setColor(PAINTS[shownPaint()]!.hex);
        render();
        focusSel(`[data-paint="${i}"]`);
      });
      return sw;
    }));
    let paintConfirm: HTMLElement | null = null;
    if (isOwned && pendingPaint !== null) {
      const pick = pendingPaint;
      const afford = s.coins >= PAINT_COST;
      paintConfirm = h('div', { class: 'paint-confirm' },
        btn(ctx, h('span', null, 'Confirm paint ', svgEl(ICONS.coin, 'coin'), ` ${PAINT_COST}`), () => {
          if (!repaint(s, ctx.audio, viewing, pick)) return;
          pendingPaint = null;
          ctx.persist();
          render();
          renderList();
          refreshCoins();
        }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
        btn(ctx, 'Cancel', () => {
          pendingPaint = null;
          scene.setColor(PAINTS[paintOf(viewing)]!.hex);
          render();
        }, { cls: 'small ghost' }),
        afford ? null : h('span', { class: 'dim' }, `Need ${PAINT_COST - s.coins} more`));
    }

    // Nitro colour: same flow as paint.
    const shownNitro = pendingNitro ?? nitroOf(viewing);
    const nitroBtns = h('div', { class: 'nitro-colors' }, NITRO_COLORS.map((n, i) => {
      const b = h('button', { class: `nitro-btn${nitroOf(viewing) === i ? ' on' : ''}${pendingNitro === i ? ' pending' : ''}`, 'data-nav': true, 'data-nitro': i, title: `${n.name} nitro`, style: `--nf:${hexColor(n.flame)};--nc:${hexColor(n.core)}` },
        h('i', { class: 'nf' }), h('span', null, n.name));
      b.addEventListener('click', () => {
        if (isOwned) {
          ctx.audio.click();
          pendingNitro = i === nitroOf(viewing) ? null : i;
        } else {
          renitro(s, ctx.audio, viewing, i);
          ctx.persist();
        }
        scene.showNitro(i);
        render();
        focusSel(`[data-nitro="${i}"]`);
      });
      return b;
    }));
    let nitroConfirm: HTMLElement | null = null;
    if (isOwned && pendingNitro !== null) {
      const pick = pendingNitro;
      const afford = s.coins >= NITRO_COST;
      nitroConfirm = h('div', { class: 'paint-confirm' },
        btn(ctx, h('span', null, 'Confirm nitro ', svgEl(ICONS.coin, 'coin'), ` ${NITRO_COST}`), () => {
          if (!renitro(s, ctx.audio, viewing, pick)) return;
          pendingNitro = null;
          ctx.persist();
          render();
          refreshCoins();
        }, { icon: ICONS.check, cls: `small primary${afford ? '' : ' cant'}` }),
        btn(ctx, 'Cancel', () => {
          pendingNitro = null;
          scene.showNitro(nitroOf(viewing));
          render();
        }, { cls: 'small ghost' }),
        afford ? null : h('span', { class: 'dim' }, `Need ${NITRO_COST - s.coins} more`));
    }
    return h('div', { class: 'gpane style-pane' },
      designHead,
      h('div', { class: 'ci-paint' }, h('label', null, 'Paint ', h('span', { class: 'dim' }, PAINTS[shownPaint()]!.name),
        h('span', { class: 'paint-cost' }, isOwned ? h('span', null, 'Repaint ', svgEl(ICONS.coin, 'coin'), ` ${PAINT_COST}`) : 'Comes in this paint')), swatches, paintConfirm),
      h('div', { class: 'ci-paint ci-nitro' }, h('label', null, 'Nitro ', h('span', { class: 'dim' }, NITRO_COLORS[shownNitro]!.name),
        h('span', { class: 'paint-cost' }, isOwned ? h('span', null, 'Change ', svgEl(ICONS.coin, 'coin'), ` ${NITRO_COST}`) : 'Comes with this colour')), nitroBtns, nitroConfirm),
    );
  };

  // ------------------------------------------------------------------------------------------
  // Panel, cards, car list
  // ------------------------------------------------------------------------------------------

  const setTab = (t: Tab): void => {
    if (tab === t) return;
    // Leaving a tab drops its previews (back to what the car really has).
    if (pendingPaint !== null) scene.setColor(PAINTS[paintOf(viewing)]!.hex);
    if (pendingVinyl !== null) scene.setVinyl(vinylOf(viewing));
    if (Object.keys(pendingWheels).length) scene.setWheels(wheelsOf(viewing));
    clearPending();
    tab = t;
    ctx.audio.click();
    if (t === 'wheels') scene.faceWheel();
    render();
    focusSel(`[data-tab="${t}"]`);
  };

  const renderInfo = (): void => {
    const def = getCarDef(viewing);
    const upg = upgOf(viewing);
    const tabs = h('div', { class: 'gtabs', role: 'tablist' }, ([['perf', 'Performance'], ['wheels', 'Wheels'], ['style', 'Skins']] as const).map(([k, label]) => {
      const b = h('button', { class: `gtab${tab === k ? ' on' : ''}`, 'data-nav': true, 'data-tab': k, role: 'tab', 'aria-selected': tab === k ? 'true' : 'false', 'aria-label': label, title: label, html: TAB_ICONS[k] });
      b.addEventListener('click', () => setTab(k));
      return b;
    }));
    const carStars = (upgradeStars(upg) / (PART_KEYS.length * PART_LEVELS)) * PART_LEVELS;
    info.replaceChildren(
      h('div', { class: 'ci-top' },
        h('div', { class: 'ci-name' }, def.name),
        h('div', { class: 'ci-sub' }, stars(carStars, 'car'), h('span', { class: 'ci-tag' }, def.tagline))),
      // Stats belong to Performance; the cosmetic tabs use the room for their options.
      tab === 'perf' ? statRows() : '',
      tabs,
      tab === 'perf' ? perfPane() : tab === 'wheels' ? wheelPane() : stylePane(),
    );
  };

  const renderCards = (): void => {
    const list2 = tab === 'perf' ? partCards() : tab === 'wheels' ? wheelCards() : designCards();
    cards.dataset.tab = tab;
    cards.replaceChildren(h('div', { class: 'gc-scroll' }, h('div', { class: 'gc-track' }, list2)), goCard());
  };

  /** The car's main action, set apart at the end of the card row: Select (owned), Selected, or Buy. */
  const goCard = (): HTMLElement => {
    const def = getCarDef(viewing);
    if (s.selectedCar === viewing) {
      return h('div', { class: 'gcard go-card done' },
        h('span', { class: 'go-ico' }, svgEl(ICONS.check)),
        h('span', { class: 'go-t' }, 'Selected'), h('span', { class: 'go-s' }, def.name));
    }
    if (owned()) {
      const b = h('button', { class: 'gcard go-card', 'data-nav': true, title: `Race with the ${def.name}` },
        h('span', { class: 'go-ico' }, svgEl(ICONS.check)),
        h('span', { class: 'go-t' }, 'Select'), h('span', { class: 'go-s' }, def.name));
      b.addEventListener('click', () => {
        ctx.audio.click();
        s.selectedCar = viewing;
        ctx.persist();
        render();
        renderList();
        cards.querySelector<HTMLElement>('.go-card')?.classList.add('pop');
      });
      return b;
    }
    const afford = s.coins >= def.price;
    const b = h('button', { class: `gcard go-card buy${afford ? '' : ' cant'}`, 'data-nav': true, title: afford ? `Buy the ${def.name}` : `${(def.price - s.coins).toLocaleString()} more coins needed` },
      h('span', { class: 'go-t' }, 'Buy'),
      h('span', { class: 'go-s' }, svgEl(ICONS.coin, 'coin'), ` ${def.price.toLocaleString()}`),
      afford ? '' : h('span', { class: 'go-need' }, `Need ${(def.price - s.coins).toLocaleString()}`));
    b.addEventListener('click', () => buy());
    return b;
  };

  const render = (): void => {
    renderInfo();
    renderCards();
  };

  const renderList = (): void => {
    list.replaceChildren(...CARS.map((c) => {
      const isOwned = s.ownedCars.includes(c.id);
      const item = h('button', { class: `car-item${c.id === viewing ? ' sel' : ''}${isOwned ? ' owned' : ''}`, 'data-nav': true, 'data-autofocus': c.id === viewing },
        h('i', { class: 'swatch', style: `background:${hexColor(PAINTS[paintOf(c.id)]!.hex)}` }),
        h('span', { class: 'ci-n' }, c.name),
        h('span', { class: 'ci-p' }, s.selectedCar === c.id ? 'SELECTED' : isOwned ? 'OWNED' : h('span', null, svgEl(ICONS.coin, 'coin'), ` ${c.price.toLocaleString()}`)),
      );
      const view = (): void => {
        if (viewing === c.id) return;
        viewing = c.id;
        clearPending();
        ctx.audio.carSelect();
        scene.show(c.id, PAINTS[paintOf(c.id)]!.hex, vinylOf(c.id), nitroOf(c.id), wheelsOf(c.id));
        list.querySelectorAll('.car-item').forEach((x) => x.classList.remove('sel'));
        item.classList.add('sel');
        render();
      };
      item.addEventListener('focus', view);
      item.addEventListener('click', view);
      return item;
    }));
  };

  // ------------------------------------------------------------------------------------------
  // Buying: the showroom shot
  // ------------------------------------------------------------------------------------------

  const buy = (): void => {
    const def = getCarDef(viewing);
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
    refreshCoins();
    openShowroom();
  };

  const openShowroom = (): void => {
    const def = getCarDef(viewing);
    showroomOn = true;
    clearPending();
    // Show the car exactly as bought (paint, design, nitro, wheels) and drop it in under the spots.
    scene.show(viewing, PAINTS[paintOf(viewing)]!.hex, vinylOf(viewing), nitroOf(viewing), wheelsOf(viewing));
    scene.showroom(true);
    scene.onSpot = (i) => {
      ctx.audio.thud(7 + i * 2);
      if (i === 2) ctx.audio.star(2);
    };
    const stock = upgradedRating(viewing, stockUpgrades());
    showroomUi.replaceChildren(
      h('div', { class: 'sr-kicker' }, 'New car unlocked'),
      h('div', { class: 'sr-name' }, def.name),
      h('div', { class: 'sr-tag' }, def.tagline),
      h('div', { class: 'sr-stats' }, STAT_KEYS.map((k) => h('div', { class: 'sr-stat' },
        h('b', null, `${statDisplay(k, stock[k], def.mass)}`, h('small', null, k === 'speed' ? ' km/h' : '')),
        h('span', null, STAT_LABEL[k]),
        h('i', null, `up to ${statDisplay(k, def.rating[k], def.mass)}`)))),
      h('div', { class: 'sr-actions' },
        btn(ctx, 'Upgrade it', () => closeShowroom('perf'), { icon: ICONS.up, cls: 'primary', auto: true }),
        btn(ctx, 'Customise', () => closeShowroom('style'), { cls: 'ghost' })),
    );
    root.classList.add('showroom');
    requestAnimationFrame(() => showroomUi.querySelector<HTMLElement>('[data-nav]')?.focus());
  };

  const closeShowroom = (next: Tab = 'perf'): void => {
    if (!showroomOn) return;
    showroomOn = false;
    scene.showroom(false);
    scene.onSpot = null;
    root.classList.remove('showroom');
    tab = next;
    renderList();
    render();
    focusSel(`[data-tab="${next}"]`);
  };

  // ------------------------------------------------------------------------------------------

  scene.show(viewing, PAINTS[paintOf(viewing)]!.hex, vinylOf(viewing), nitroOf(viewing), wheelsOf(viewing));
  renderList();
  render();
  refreshCoins();
  const head = h('header', { class: 'screen-head' }, btn(ctx, 'Back', () => {
    document.body.dataset.navDir = 'back';
    leave();
  }, { icon: ICONS.back, cls: 'ghost back-btn' }), h('h1', null, 'Garage'), h('div', { class: 'head-right' }, playerCard(ctx, () => garage(ctx, back), true), coins));
  const root = h('div', { class: 'screen garage' }, head,
    h('div', { class: 'garage-body' }, list, h('div', { class: 'garage-hint dim' }, 'Drag to rotate'), info, cards),
    showroomUi);
  ctx.show(root, () => (showroomOn ? closeShowroom() : leave()));
  // Centre the car in the gap between the car list and the info panel (measured once the panels have
  // animated in, and on resize).
  requestAnimationFrame(frameCar);
  setTimeout(frameCar, 700);
  window.addEventListener('resize', frameCar);
}

