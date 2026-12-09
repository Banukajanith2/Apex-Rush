import { titleDef } from '@apex/shared';
import { h } from './dom';
import { ICONS } from './icons';

/**
 * Titles as badges (user: "player-earned titles should look cool, not just text"): a slanted racing plate in the
 * title's own colour with its icon, styled by rarity. Common: brushed steel. Rare: a coloured plate. Epic: a deeper
 * gradient with a glow. Legendary: gold-on-black with an animated shine.
 */

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

const svg = (body: string): string => `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">${body}</svg>`;
const I = {
  drift: svg('<path d="M4 17c3-6 7 1 10-5s5-4 6-4v3c-1 0-2.3-.6-3.4 1.6C14 18 9.6 12 6.6 18.4z"/><path d="M3 20h7v2H3zm11-17h7v2h-7z"/>'),
  pass: svg('<path d="M4 5l7 7-7 7-1.5-1.5L8 12 2.5 6.5zm8 0l7 7-7 7-1.5-1.5L16 12l-5.5-5.5z"/>'),
  wind: svg('<path d="M3 8h11a2.5 2.5 0 10-2.5-2.5h-2A4.5 4.5 0 1114 10H3zm0 4h15a3 3 0 11-3 3h2a1 1 0 101-1H3zm0 4h8v2H3z"/>'),
  wing: svg('<path d="M2 14l9-4 2-6 2 6 7 2-7 2-2 6-2-4z"/>'),
  shield: svg('<path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5zm0 4l-1.5 3.2-3.5.4 2.6 2.4-.7 3.5L12 14l3.1 1.5-.7-3.5 2.6-2.4-3.5-.4z"/>'),
  podium: svg('<path d="M9 8h6v14H9zM2 13h6v9H2zm14 3h6v6h-6zM12 1l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 7l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/>'),
};

interface TitleStyle {
  rarity: Rarity;
  /** Plate colour and its light edge. */
  c1: string;
  c2: string;
  icon: string;
}

const STYLES: Record<string, TitleStyle> = {
  'street-rookie': { rarity: 'common', c1: '#4b5866', c2: '#9fb0bf', icon: ICONS.flag },
  sideways: { rarity: 'rare', c1: '#0f7c8c', c2: '#5ee6f0', icon: I.drift },
  overtaker: { rarity: 'rare', c1: '#1b6fd6', c2: '#7cc0ff', icon: I.pass },
  'paint-trader': { rarity: 'rare', c1: '#c2410c', c2: '#ffb37a', icon: I.pass },
  'high-flyer': { rarity: 'rare', c1: '#0e8a5a', c2: '#6cf0b4', icon: I.wing },
  'slipstream-ace': { rarity: 'rare', c1: '#3c5bd6', c2: '#a9b8ff', icon: I.wind },
  'coin-hunter': { rarity: 'rare', c1: '#a16207', c2: '#ffd36b', icon: ICONS.coin },
  'road-warrior': { rarity: 'rare', c1: '#7a3b18', c2: '#e0a070', icon: I.shield },
  'ghost-hunter': { rarity: 'rare', c1: '#4b5bb8', c2: '#c9d2ff', icon: ICONS.ghost },
  veteran: { rarity: 'rare', c1: '#52606e', c2: '#dfe8f0', icon: I.shield },
  'drift-king': { rarity: 'epic', c1: '#7c1dc9', c2: '#d99bff', icon: ICONS.crown },
  'sky-dancer': { rarity: 'epic', c1: '#0369a1', c2: '#8fe3ff', icon: I.wing },
  'sky-pilot': { rarity: 'rare', c1: '#2563eb', c2: '#93c5fd', icon: I.wing },
  touchdown: { rarity: 'epic', c1: '#b45309', c2: '#fcd34d', icon: I.wing },
  'nitro-junkie': { rarity: 'epic', c1: '#1d4ed8', c2: '#ffd23f', icon: ICONS.bolt },
  'podium-regular': { rarity: 'epic', c1: '#9a3412', c2: '#ffc07a', icon: I.podium },
  'rival-slayer': { rarity: 'epic', c1: '#9f1239', c2: '#ff8fa8', icon: ICONS.skull },
  'star-collector': { rarity: 'epic', c1: '#a16207', c2: '#fff08a', icon: ICONS.star },
  'online-ace': { rarity: 'epic', c1: '#047857', c2: '#7dffc8', icon: ICONS.trophy },
  'street-king': { rarity: 'legendary', c1: '#ffb21a', c2: '#fff1b8', icon: ICONS.crown },
  'apex-legend': { rarity: 'legendary', c1: '#ff3d3d', c2: '#ffd0a0', icon: ICONS.trophy },
  perfectionist: { rarity: 'legendary', c1: '#e8c15a', c2: '#fffbe0', icon: ICONS.star },
  'living-legend': { rarity: 'legendary', c1: '#ff7a1a', c2: '#ffe2a8', icon: I.shield },
};

const FALLBACK: TitleStyle = STYLES['street-rookie']!;

export function titleStyle(id: string): TitleStyle {
  return STYLES[id] ?? FALLBACK;
}

export const RARITY_NAME: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };

/** The badge for a title. `size`: 'sm' (lobby cards, menu card), 'md' (default), 'lg' (profile). */
export function titleBadge(id: string, size: 'sm' | 'md' | 'lg' = 'md'): HTMLElement {
  const d = titleDef(id);
  const s = titleStyle(d.id);
  return h('span', { class: `tbadge ${s.rarity} ${size}`, style: `--t1:${s.c1};--t2:${s.c2}`, title: `${d.name} · ${RARITY_NAME[s.rarity]} title · ${d.desc}` },
    h('span', { class: 'tb-icon', html: s.icon }),
    h('span', { class: 'tb-name' }, d.name),
  );
}
