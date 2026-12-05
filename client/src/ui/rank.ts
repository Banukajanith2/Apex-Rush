import { TIERS, lossesOf, nextTier, tierOf, type MpStats, type Tier, type TierId } from '@apex/shared';
import type { StatsChange } from '../net/playerStats';
import { h } from './dom';

/** Tier colours: light, base, dark (for the emblem's metal gradient). */
const TIER_COLORS: Record<TierId, [string, string, string]> = {
  bronze: ['#f4b98a', '#c47a45', '#6b3a1c'],
  silver: ['#f4f8fb', '#aebbc6', '#566470'],
  gold: ['#fff0a8', '#ffc83d', '#9a6a08'],
  platinum: ['#d8fffb', '#6fe0da', '#1d6f79'],
  apex: ['#ffd0dc', '#ff3d6e', '#7a0f33'],
};

let gradSeq = 0;

/**
 * A rank emblem: a cut shield in the tier's metal with one chevron per tier (Bronze 1 ... Platinum 4) and a
 * winged star for Apex.
 */
export function rankEmblem(tier: Tier, size = 40): SVGSVGElement {
  const [hi, mid, lo] = TIER_COLORS[tier.id];
  const id = `rk${++gradSeq}`;
  const idx = TIERS.indexOf(tier);
  const chevrons = tier.id === 'apex' ? '' : Array.from({ length: idx + 1 }, (_, i) => {
    const y = 37 - i * 7 - (3 - idx) * 3.5;
    return `<path d="M17 ${y}l15 -7 15 7v5l-15 -7 -15 7z" fill="url(#${id}c)" />`;
  }).join('');
  const apex = tier.id === 'apex'
    ? `<path d="M6 22l14 6-3 6zM58 22l-14 6 3 6z" fill="url(#${id}c)"/><path d="M32 13l4.4 9 9.8 1.4-7.1 6.9 1.7 9.8L32 35.5l-8.8 4.6 1.7-9.8-7.1-6.9 9.8-1.4z" fill="url(#${id}c)" stroke="${lo}" stroke-width="1"/>`
    : '';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('class', `rank-emblem tier-${tier.id}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <defs>
      <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
      <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${hi}"/></linearGradient>
    </defs>
    <path d="M32 3l25 9v19c0 15-11 25-25 30C18 56 7 46 7 31V12z" fill="url(#${id}m)" stroke="${lo}" stroke-width="2"/>
    <path d="M32 9l19 7v15c0 11.5-8.2 19.4-19 23.6C21.2 50.4 13 42.5 13 31V16z" fill="rgba(8,12,16,.55)" stroke="${hi}" stroke-opacity=".5" stroke-width="1"/>
    ${chevrons}${apex}`;
  return svg;
}

/** Progress inside the current tier, 0..1 (full at Apex). */
export function tierProgress(points: number): number {
  const t = tierOf(points);
  const n = nextTier(points);
  return n ? (points - t.min) / (n.tier.min - t.min) : 1;
}

const pct = (x: number): string => `${Math.round(x * 100)}%`;

function flame(): HTMLElement {
  return h('span', { class: 'rk-flame', html: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-7 1-9.5z"/></svg>' });
}

/** Lobby seat: emblem plus rank, points, W-L and a hot streak. */
export function seatRank(s: MpStats | null): HTMLElement {
  if (!s) return h('span', { class: 'seat-rank unknown' }, h('span', { class: 'sr-tier' }, 'Unranked'));
  const tier = tierOf(s.points);
  return h('span', { class: `seat-rank tier-${tier.id}`, title: `${tier.name} · ${s.points} points · ${s.first} wins, ${lossesOf(s)} losses · best streak ${s.best}` },
    rankEmblem(tier, 30),
    h('span', { class: 'sr-text' },
      h('span', { class: 'sr-tier' }, tier.name, h('b', null, ` ${s.points}`)),
      h('span', { class: 'sr-rec' }, `${s.first}W · ${lossesOf(s)}L`),
    ),
    s.streak >= 2 ? h('span', { class: 'sr-streak', title: `${s.streak} wins in a row` }, flame(), String(s.streak)) : null,
  );
}

/** Results screen: the rank before and after this race, animated. */
export function rankUpdate(c: StatsChange): HTMLElement {
  const { before, after } = c;
  const won = c.outcome === 1;
  const tb = tierOf(before.points);
  const ta = tierOf(after.points);
  const up = ta.min > tb.min;
  const down = ta.min < tb.min;
  const delta = after.points - before.points;
  const emblemBox = h('div', { class: 'ru-emblem' }, rankEmblem(tb, 74));
  const tierName = h('div', { class: 'ru-tier' }, tb.name);
  const pts = h('b', null, String(before.points));
  const bar = h('i', { style: `width:${pct(tierProgress(before.points))}` });
  const next = nextTier(after.points);
  const what = won ? 'Win' : c.outcome === 2 ? '2nd place' : c.outcome === 3 ? '3rd place' : 'Left the race';
  const counter = (label: string, from: number, to: number, cls: string): HTMLElement => {
    const b = h('b', null, String(from));
    const el = h('div', { class: `ru-count ${cls}` }, b, h('span', null, label));
    if (to !== from) {
      setTimeout(() => {
        b.textContent = String(to);
        el.classList.add('bump');
      }, 900);
    }
    return el;
  };
  const el = h('div', { class: `rank-update tier-${tb.id}${won ? ' won' : ' lost'}` },
    h('div', { class: 'ru-head' },
      h('span', { class: 'label' }, 'Multiplayer rank'),
      h('span', { class: `ru-delta ${delta > 0 ? 'plus' : delta < 0 ? 'minus' : 'zero'}` }, delta > 0 ? '+1 PT' : delta < 0 ? '−1 PT' : '±0 PT'),
    ),
    h('div', { class: 'ru-main' },
      emblemBox,
      h('div', { class: 'ru-info' },
        tierName,
        h('div', { class: 'ru-points' }, pts, ' PTS', h('span', { class: 'dim' }, ` · ${what}`)),
        h('div', { class: 'pc-bar' }, bar),
        h('div', { class: 'ru-next dim' }, next ? `${next.need} to ${next.tier.name}` : 'Top rank'),
      ),
    ),
    h('div', { class: 'ru-counts' },
      counter('Wins', before.first, after.first, 'win'),
      counter('Losses', lossesOf(before), lossesOf(after), 'loss'),
      counter('Streak', before.streak, after.streak, after.streak > before.streak ? 'win' : 'loss'),
    ),
    up || down ? h('div', { class: `ru-banner ${up ? 'up' : 'down'}` }, up ? `Rank up · ${ta.name}` : `Rank down · ${ta.name}`) : null,
  );
  // Count the points, slide the bar, then swap the emblem on a tier change.
  setTimeout(() => {
    pts.textContent = String(after.points);
    bar.style.width = pct(up ? 1 : down ? 0 : tierProgress(after.points));
    el.classList.add('counted');
  }, 900);
  if (up || down) {
    setTimeout(() => {
      emblemBox.replaceChildren(rankEmblem(ta, 74));
      emblemBox.classList.add('swap');
      tierName.textContent = ta.name;
      el.classList.remove(`tier-${tb.id}`);
      el.classList.add(`tier-${ta.id}`, up ? 'ranked-up' : 'ranked-down');
      bar.style.transition = 'none';
      bar.style.width = pct(up ? 0 : 1);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bar.style.transition = '';
        bar.style.width = pct(tierProgress(after.points));
      }));
    }, 1800);
  }
  return el;
}
