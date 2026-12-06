import { CARS, TRACKS, getCarDef, getTrackDef, lossesOf, nextTier, tierOf, winRate, type MpStats, type Tier, TIERS } from '@apex/shared';
import { topBy, type MatchEntry, type MpLog } from '../net/matchLog';
import type { StatsSync } from '../net/playerStats';
import { fmtTime, h, hexColor } from './dom';
import { TRACK_COLORS, trackOutline } from './menus';
import { rankEmblem, tierProgress } from './rank';

/**
 * The Multiplayer screen's profile: a tabbed panel with an overview (rank, record, form, favourites), recent
 * matches, per-car and per-track stats, and head-to-head records against other players.
 */

type Tab = 'overview' | 'matches' | 'cars' | 'tracks' | 'rivals';
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'matches', label: 'Matches' },
  { id: 'cars', label: 'Cars' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'rivals', label: 'Rivals' },
];

/** Remembered while the page is open, so coming back from a room shows the same tab. */
let lastTab: Tab = 'overview';

const SYNC_TEXT: Record<StatsSync, string> = {
  local: 'Saved in this browser',
  connecting: 'Signing in…',
  online: 'Saved online',
  pending: 'Saving online…',
  offline: 'Offline: saved here, syncs later',
};

const pct = (x: number): string => `${Math.round(x * 100)}%`;

function ago(t: number): string {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString();
}

function flame(): HTMLElement {
  return h('span', { class: 'rk-flame', html: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-7 1-9.5z"/></svg>' });
}

function placeLabel(p: number): string {
  return p === 1 ? '1st' : p === 2 ? '2nd' : p === 3 ? '3rd' : p === 0 ? 'DNF' : `${p}th`;
}

/** Form pill for one match: W, 2, 3 or L (left). */
function pill(m: MatchEntry): HTMLElement {
  const cls = m.place === 1 ? 'w' : m.place === 2 ? 'p2' : m.place === 3 ? 'p3' : 'l';
  const txt = m.place === 1 ? 'W' : m.place === 0 ? 'L' : String(m.place);
  return h('span', { class: `form-pill ${cls}`, title: `${placeLabel(m.place)} · ${getTrackDef(m.track).name} · ${ago(m.t)}` }, txt);
}

function empty(text: string): HTMLElement {
  return h('div', { class: 'pf-empty' }, h('b', null, 'Nothing here yet'), h('span', null, text));
}

/** Points after each of the recent matches (oldest first), rebuilt backwards from the current points. */
function pointsSeries(s: MpStats, log: MpLog): number[] {
  const out = [s.points];
  let p = s.points;
  for (const m of log.history) {
    p = Math.max(0, p - m.pts);
    out.push(p);
  }
  return out.reverse();
}

/** Line chart of the points over recent matches, with the rank thresholds it crosses. */
function pointsChart(s: MpStats, log: MpLog): HTMLElement {
  const pts = pointsSeries(s, log);
  const box = h('div', { class: 'pf-chart' }, h('span', { class: 'pf-tile-l' }, pts.length > 1 ? `Points · last ${pts.length - 1} matches` : 'Points'));
  if (pts.length < 3) {
    box.append(h('div', { class: 'pf-chart-empty dim' }, 'Your points over time show up after a few online races.'));
    return box;
  }
  const W = 600, H = 120;
  const lo = Math.max(0, Math.min(...pts) - 2), hi = Math.max(...pts) + 2;
  const x = (i: number): number => (i / (pts.length - 1)) * W;
  const y = (v: number): number => H - ((v - lo) / (hi - lo)) * H;
  const line = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const marks = TIERS.filter((t) => t.min > lo && t.min < hi).map((t) =>
    `<line x1="0" x2="${W}" y1="${y(t.min)}" y2="${y(t.min)}" class="pc-th tier-${t.id}"/><text x="4" y="${y(t.min) - 4}" class="pc-th-t tier-${t.id}">${t.name.toUpperCase()} ${t.min}</text>`).join('');
  box.append(h('div', {
    class: 'pf-chart-svg',
    html: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="pfArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--tier)" stop-opacity=".35"/><stop offset="1" stop-color="var(--tier)" stop-opacity="0"/></linearGradient></defs>${marks}<path d="${line} L${W} ${H} L0 ${H}Z" fill="url(#pfArea)"/><path d="${line}" class="pc-line" pathLength="1"/><circle cx="${x(pts.length - 1)}" cy="${y(pts[pts.length - 1]!)}" r="4" class="pc-dot"/></svg>`,
  }));
  return box;
}

function overview(name: string, s: MpStats, sync: StatsSync, log: MpLog): HTMLElement {
  const tier = tierOf(s.points);
  const next = nextTier(s.points);
  const stat = (label: string, value: string | number, cls = ''): HTMLElement =>
    h('div', { class: `pc-stat ${cls}` }, h('b', null, String(value)), h('span', null, label));
  const placeBar = (label: string, n: number, cls: string): HTMLElement =>
    h('div', { class: `pc-place ${cls}` },
      h('span', { class: 'pc-place-l' }, label),
      h('span', { class: 'pc-place-bar' }, h('i', { style: `width:${s.races ? pct(n / s.races) : '0%'}` })),
      h('b', null, String(n)));
  const finished = s.first + s.second + s.third;
  const avg = finished ? (s.first + 2 * s.second + 3 * s.third) / finished : 0;
  const form = log.history.slice(0, 10);

  const favCar = topBy(log.cars);
  const favTrack = topBy(log.tracks);
  const rival = topBy(log.rivals);
  const tile = (label: string, main: string | null, sub: string, style = ''): HTMLElement =>
    h('div', { class: `pf-tile${main ? '' : ' none'}`, style },
      h('span', { class: 'pf-tile-l' }, label),
      h('b', null, main ?? '—'),
      h('span', { class: 'pf-tile-s' }, main ? sub : 'Race online to find out'));

  return h('div', { class: `player-card tier-${tier.id}` },
    h('div', { class: 'pc-top' },
      h('div', { class: 'pc-emblem' }, rankEmblem(tier, 84)),
      h('div', { class: 'pc-id' },
        h('div', { class: 'pc-name' }, name),
        h('div', { class: 'pc-tier' }, tier.name),
        h('div', { class: 'pc-points' }, h('b', null, String(s.points)), ' PTS'),
      ),
      h('div', { class: `pc-hot${s.streak >= 2 ? ' on' : ''}` }, flame(), h('b', null, String(s.streak)), h('span', null, 'Win streak')),
    ),
    h('div', { class: 'pc-progress' },
      h('div', { class: 'pc-bar' }, h('i', { style: `width:${pct(tierProgress(s.points))}` })),
      h('div', { class: 'pc-next' }, next ? h('span', null, `${next.need} more ${next.need === 1 ? 'win' : 'wins'} to `, h('b', null, next.tier.name)) : h('span', null, 'Top rank reached'),
        h('span', { class: 'pc-ladder' }, ...TIERS.map((t) => h('i', { class: `tier-${t.id}${t === tier ? ' on' : ''}`, title: `${t.name}: ${t.min} points` })))),
    ),
    h('div', { class: 'pc-stats' },
      stat('Races', s.races),
      stat('Wins', s.first, 'win'),
      stat('Losses', lossesOf(s), 'loss'),
      stat('Win rate', s.races ? pct(winRate(s)) : '–'),
      stat('Avg finish', finished ? avg.toFixed(1) : '–'),
    ),
    h('div', { class: 'pc-mid' },
      h('div', { class: 'pc-places' },
        placeBar('1st', s.first, 'p1'),
        placeBar('2nd', s.second, 'p2'),
        placeBar('3rd', s.third, 'p3'),
      ),
      h('div', { class: 'pc-form' },
        h('span', { class: 'pf-tile-l' }, 'Recent form'),
        h('div', { class: 'form-pills' }, form.length ? form.map(pill) : h('span', { class: 'dim' }, 'No matches yet')),
        h('span', { class: 'pc-best' }, 'Best streak ', h('b', null, String(s.best))),
      ),
    ),
    h('div', { class: 'pf-tiles' },
      tile('Favourite car', favCar ? getCarDef(favCar[0] as never).name : null, favCar ? `${favCar[1].races} races · ${pct(favCar[1].wins / favCar[1].races)} wins` : ''),
      tile('Favourite track', favTrack ? getTrackDef(favTrack[0]).name : null, favTrack ? `${favTrack[1].races} races · ${favTrack[1].wins} wins` : '', favTrack ? `--tc:${TRACK_COLORS[favTrack[0]]}` : ''),
      tile('Top rival', rival ? rival[1].name : null, rival ? `You ${rival[1].ahead} – ${rival[1].behind} them` : ''),
    ),
    pointsChart(s, log),
    h('div', { class: 'pc-foot' },
      h('span', null, 'Win +1 · 2nd ±0 · 3rd −1 · points never drop below 0'),
      h('span', { class: `pc-sync ${sync}` }, SYNC_TEXT[sync]),
    ),
  );
}

function matches(log: MpLog): HTMLElement {
  if (!log.history.length) return empty('Your last 30 online races show up here: place, track, car, who you raced and the points.');
  return h('div', { class: 'pf-list' },
    log.history.map((m) =>
      h('div', { class: `pf-match place-${m.place}`, style: `--tc:${TRACK_COLORS[m.track] ?? '#888'}` },
        h('span', { class: 'pm-place' }, placeLabel(m.place)),
        h('span', { class: 'pm-track' },
          h('b', null, getTrackDef(m.track).name, m.rev ? h('small', null, ' REV') : null),
          h('small', null, `${getCarDef(m.car).name} · ${m.laps} lap${m.laps > 1 ? 's' : ''}`)),
        h('span', { class: 'pm-opp' }, m.opp.map((o) =>
          h('span', { class: `pm-o${o.bot ? ' bot' : ''}`, title: o.bot ? 'Bot' : o.tier ? `${o.tier}` : '' },
            h('i', { style: `background:${hexColor(o.color)}` }), o.name, h('small', null, o.place ? ` ${placeLabel(o.place)}` : '')))),
        h('span', { class: 'pm-time' }, m.time !== null ? fmtTime(m.time) : '—', h('small', null, ago(m.t))),
        h('span', { class: `pm-pts ${m.pts > 0 ? 'plus' : m.pts < 0 ? 'minus' : ''}` }, m.pts > 0 ? '+1' : m.pts < 0 ? '−1' : '±0', h('small', null, m.coins ? `+${m.coins} coins` : 'no coins')),
      )),
  );
}

function cars(log: MpLog): HTMLElement {
  const used = CARS.filter((c) => log.cars[c.id]?.races).sort((a, b) => log.cars[b.id]!.races - log.cars[a.id]!.races);
  if (!used.length) return empty('Races and wins per car, so you can see which one you win with.');
  const most = log.cars[used[0]!.id]!.races;
  return h('div', { class: 'pf-list' },
    h('div', { class: 'pf-row head' }, h('span', null, 'Car'), h('span', null, 'Used'), h('span', null, 'Races'), h('span', null, 'Wins'), h('span', null, 'Win rate')),
    used.map((c, i) => {
      const e = log.cars[c.id]!;
      return h('div', { class: 'pf-row' },
        h('span', { class: 'pr-name' }, c.name, i === 0 ? h('span', { class: 'tag' }, 'Most used') : null),
        h('span', { class: 'pr-bar' }, h('i', { style: `width:${pct(e.races / most)}` })),
        h('b', null, String(e.races)),
        h('b', { class: 'win' }, String(e.wins)),
        h('b', null, pct(e.wins / e.races)),
      );
    }),
  );
}

function tracks(log: MpLog): HTMLElement {
  return h('div', { class: 'pf-tracks' },
    TRACKS.map((t) => {
      const e = log.tracks[t.id];
      return h('div', { class: `pf-track${e ? '' : ' none'}`, style: `--tc:${TRACK_COLORS[t.id]}` },
        h('div', { class: `pt-art tc-art ${t.id}`, html: trackOutline(t.id) }),
        h('div', { class: 'pt-info' },
          h('b', null, t.name),
          h('div', { class: 'pt-nums' },
            h('span', null, h('b', null, String(e?.races ?? 0)), ' races'),
            h('span', null, h('b', { class: 'win' }, String(e?.wins ?? 0)), ' wins'),
            h('span', null, h('b', null, e ? pct(e.wins / e.races) : '–'), ' win rate')),
          h('div', { class: 'pt-best' }, 'Best lap ', h('b', null, e?.best != null ? fmtTime(e.best) : '--:--.---')),
        ),
      );
    }),
  );
}

function rivals(log: MpLog): HTMLElement {
  const list = Object.values(log.rivals).sort((a, b) => b.races - a.races || b.last - a.last);
  if (!list.length) return empty('Everyone you race online, with your head-to-head record against them.');
  return h('div', { class: 'pf-list' },
    h('div', { class: 'pf-row rival head' }, h('span', null, 'Player'), h('span', null, 'Head to head'), h('span', null, 'Races'), h('span', null, 'Last raced')),
    list.map((r) => {
      const t: Tier | null = r.tier ? TIERS.find((x) => x.id === r.tier) ?? null : null;
      const share = r.races ? r.ahead / r.races : 0.5;
      return h('div', { class: 'pf-row rival' },
        h('span', { class: 'pr-name' }, t ? rankEmblem(t, 24) : null, r.name),
        h('span', { class: 'h2h' },
          h('b', { class: 'win' }, String(r.ahead)),
          h('span', { class: 'h2h-bar' }, h('i', { style: `width:${pct(share)}` })),
          h('b', { class: 'loss' }, String(r.behind))),
        h('b', null, String(r.races)),
        h('span', { class: 'dim' }, ago(r.last)),
      );
    }),
  );
}

/** The rank ladder (right column of the Multiplayer screen): every tier, its points, and where you are. */
export function rankLadder(s: MpStats): HTMLElement {
  const cur = tierOf(s.points);
  return h('div', { class: 'rank-ladder' },
    h('span', { class: 'pf-tile-l' }, 'Ranks'),
    h('div', { class: 'rl-row' }, TIERS.map((t) =>
      h('div', { class: `rl-tier tier-${t.id}${t === cur ? ' on' : ''}${s.points >= t.min ? ' got' : ''}` },
        rankEmblem(t, 40), h('b', null, t.name), h('small', null, t.min ? `${t.min} pts` : 'Start')))),
    h('p', { class: 'dim' }, 'Ranked with 2+ players. 1st: +1 point and coins · 2nd: coins, −1 point · 3rd: −1 point, no coins.'),
  );
}

const reduceMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The whole tabbed profile. Switching tabs: an amber underline slides to the new tab, the old page skews out
 * towards the side you're leaving, a light sweep crosses the panel, and the new page's rows slide in one by one.
 */
export function profilePanel(name: string, s: MpStats, sync: StatsSync, log: MpLog): HTMLElement {
  const body = h('div', { class: 'pf-body' });
  const ink = h('i', { class: 'pf-ink' });
  const build = (tab: Tab): HTMLElement => {
    const el = tab === 'overview' ? overview(name, s, sync, log)
      : tab === 'matches' ? matches(log)
        : tab === 'cars' ? cars(log)
          : tab === 'tracks' ? tracks(log)
            : rivals(log);
    // Stagger index for the entrance: the page's sections, or a list's rows.
    [...el.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(Math.min(i, 14))));
    return el;
  };
  const moveInk = (): void => {
    const on = tabs.find((t) => t.classList.contains('on'));
    if (!on) return;
    ink.style.width = `${on.offsetWidth}px`;
    ink.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  let switching = 0;
  const tabs = TABS.map((t, idx) => {
    const b = h('button', { class: `pf-tab${t.id === lastTab ? ' on' : ''}`, 'data-nav': true }, t.label,
      t.id === 'matches' && log.history.length ? h('small', null, String(log.history.length)) : null);
    b.addEventListener('click', () => {
      if (t.id === lastTab) return;
      const dir = idx > TABS.findIndex((x) => x.id === lastTab) ? 1 : -1;
      lastTab = t.id;
      for (const x of tabs) x.classList.toggle('on', x === b);
      moveInk();
      const next = build(t.id);
      body.style.setProperty('--dir', String(dir));
      clearTimeout(switching);
      if (reduceMotion()) {
        body.replaceChildren(next);
        return;
      }
      body.classList.remove('entering');
      body.classList.add('leaving');
      switching = window.setTimeout(() => {
        body.classList.remove('leaving');
        body.replaceChildren(next);
        body.scrollTop = 0;
        void body.offsetWidth; // restart the entrance animations
        body.classList.add('entering');
        switching = window.setTimeout(() => body.classList.remove('entering'), 1100);
      }, 170);
    });
    return b;
  });
  body.replaceChildren(build(lastTab));
  const bar = h('div', { class: 'pf-tabs' }, tabs, ink);
  const root = h('div', { class: 'mp-profile' }, bar, body);
  // Place the underline once laid out (and after fonts change the tab widths), without animating it there.
  ink.classList.add('still');
  requestAnimationFrame(() => {
    moveInk();
    requestAnimationFrame(() => ink.classList.remove('still'));
  });
  void document.fonts?.ready.then(moveInk);
  return root;
}
