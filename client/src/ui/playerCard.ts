import { AVATAR_ACCOUNT, AVATAR_COUNT, levelOf, MAX_LEVEL, TITLES, titleEarned, type TitleDef } from '@apex/shared';
import { playerStats } from '../net/playerStats';
import { titleCtx, type XpGain } from '../save/profile';
import { h, svgEl } from './dom';
import { avatarHtml, hasAccountPhoto } from './helmet';
import { accountBox } from './accountBox';
import { RARITY_NAME, titleBadge, titleStyle } from './titleBadge';
import { account } from '../net/account';
import { ICONS } from './icons';
import { header, type MenuCtx } from './menus';

/**
 * The name, typed in place. One name for everything: singleplayer races, the profile, multiplayer rooms and the
 * online record (the Multiplayer screen edits the same field).
 */
export function nameField(ctx: MenuCtx, cls: string): HTMLInputElement {
  const input = h('input', { class: cls, maxlength: '16', value: ctx.save.playerName, spellcheck: 'false', autocomplete: 'off', 'data-nav': true, title: 'Type to change your name' }) as HTMLInputElement;
  input.addEventListener('input', () => {
    const n = input.value.trim().slice(0, 16);
    if (!n || n === ctx.save.playerName) return;
    ctx.save.playerName = n;
    ctx.persist();
  });
  const done = (): void => {
    input.value = ctx.save.playerName;
    playerStats(ctx).rename();
  };
  input.addEventListener('change', done);
  input.addEventListener('blur', done);
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === 'Escape') input.blur();
  });
  input.addEventListener('click', (e) => e.stopPropagation());
  return input;
}

function xpBar(into: number, need: number): HTMLElement {
  return h('div', { class: 'pc-bar' }, h('i', { style: `--p:${need ? into / need : 1}` }));
}

/** Avatar, level, XP bar, name (editable) and worn title. Clicking it (not the name) opens the profile. */
export function playerCard(ctx: MenuCtx, back: () => void, small = false): HTMLElement {
  const p = ctx.save.profile;
  const lv = levelOf(p.xp);
  const face = h('button', { class: 'pc-face', 'data-nav': true, title: 'Profile', html: avatarHtml(p.avatar) });
  const card = h('div', { class: `pcard${small ? ' small' : ''} interactive` },
    face,
    h('div', { class: 'pc-body' },
      h('div', { class: 'pc-row' },
        h('span', { class: 'pc-lv' }, 'LV. ', h('b', null, String(lv.level))),
        h('span', { class: 'pc-xp' }, lv.need ? h('span', null, h('em', null, String(lv.into)), `/${lv.need}`) : 'MAX'),
      ),
      xpBar(lv.into, lv.need),
      nameField(ctx, 'pc-name'),
      h('div', { class: 'pc-title' }, titleBadge(p.title, 'sm')),
    ),
  );
  const open = (): void => {
    ctx.audio.click();
    profileScreen(ctx, back);
  };
  card.addEventListener('click', open);
  return card;
}

const fmtMin = (s: number): string => (s >= 60 ? `${Math.floor(s / 60)}m ${String(Math.floor(s % 60)).padStart(2, '0')}s` : `${Math.floor(s)}s`);

function progressText(d: TitleDef, v: number): string {
  if (d.minutes) return `${Math.floor(Math.min(v, d.goal) / 60)} / ${d.goal / 60} min`;
  return `${Math.floor(Math.min(v, d.goal)).toLocaleString()} / ${d.goal.toLocaleString()}`;
}

/** Profile: the big card (name, level, XP), the career in numbers, and every title (earned ones can be worn). */
export function profileScreen(ctx: MenuCtx, back: () => void): void {
  const s = ctx.save;
  const p = s.profile;
  const lv = levelOf(p.xp);
  const tc = titleCtx(s);
  const c = p.career;
  const titleChip = h('div', { class: 'pf-title' }, titleBadge(p.title, 'lg'));

  // Signing in (or the Google picture) needs Firebase ready by the time the button is clicked: the popup must open
  // straight from the click.
  if (account(ctx).available) playerStats(ctx).start();
  const big = h('div', { class: 'pf-helmet', html: avatarHtml(p.avatar) });
  const picks = h('div', { class: 'pf-avatars', role: 'radiogroup', 'aria-label': 'Profile picture' });
  const renderPicks = (): void => {
    // The Google account's picture is a 6th choice while signed in; signed out, a picked one shows driver 1.
    const n = AVATAR_COUNT + (hasAccountPhoto() ? 1 : 0);
    const shown = p.avatar === AVATAR_ACCOUNT && !hasAccountPhoto() ? 0 : p.avatar;
    picks.replaceChildren(...Array.from({ length: n }, (_, i) => {
      const on = shown === i;
      const b = h('button', { class: `pf-av${on ? ' on' : ''}${i === AVATAR_ACCOUNT ? ' google' : ''}`, 'data-nav': true, role: 'radio', 'aria-checked': String(on), 'aria-label': i === AVATAR_ACCOUNT ? 'Google picture' : `Driver ${i + 1}`, title: i === AVATAR_ACCOUNT ? 'Your Google picture' : '', html: avatarHtml(i) });
      b.addEventListener('click', () => {
        if (p.avatar === i) return;
        ctx.audio.click();
        p.avatar = i;
        ctx.persist();
        big.innerHTML = avatarHtml(i);
        renderPicks();
        (picks.children[i] as HTMLElement | undefined)?.focus();
      });
      return b;
    }));
  };
  renderPicks();
  const hero = h('section', { class: 'pf-hero panel' },
    big,
    picks,
    nameField(ctx, 'pf-name text-input'),
    titleChip,
    h('div', { class: 'pf-level' }, h('small', null, 'Level'), h('b', null, String(lv.level))),
    xpBar(lv.into, lv.need),
    h('div', { class: 'pf-xp dim' }, lv.need ? `${lv.into.toLocaleString()} / ${lv.need.toLocaleString()} XP to level ${lv.level + 1}` : `Level ${MAX_LEVEL}: the top`),
    h('div', { class: 'pf-total' }, h('small', null, 'Total XP'), h('b', null, Math.floor(p.xp).toLocaleString())),
    accountBox(ctx, () => profileScreen(ctx, back)) ?? h('p', { class: 'pf-note dim' }, 'Every race pays XP: finishing, placing, drifts, overtakes, tricks, slingshots and coins. Your name is the same in every mode.'),
  );

  const stat = (label: string, value: string): HTMLElement => h('div', { class: 'pf-stat' }, h('small', null, label), h('b', null, value));
  const career = h('section', { class: 'pf-career' },
    h('h2', null, 'Career'),
    h('div', { class: 'pf-stats' },
      stat('Races', String(c.races)),
      stat('Wins', String(c.wins)),
      stat('Podiums', String(c.podiums)),
      stat('Drift time', fmtMin(c.driftTime)),
      stat('Overtakes', String(c.overtakes)),
      stat('Close passes', String(c.closePasses)),
      stat('Tricks', String(c.tricks)),
      stat('Slingshots', String(c.slingshots)),
      stat('Nitro burnt', fmtMin(c.nitroTime)),
      stat('Coins on track', c.coins.toLocaleString()),
      stat('Rivals beaten', `${c.rivals.length}/6`),
      stat('Stars', `${tc.stars}/90`),
    ),
  );

  const list = h('div', { class: 'pf-titles' });
  const renderTitles = (): void => {
    list.replaceChildren(...TITLES.map((d, i) => {
      const got = titleEarned(d, tc);
      const v = d.value(tc);
      const worn = p.title === d.id;
      const ts = titleStyle(d.id);
      const tile = h(got ? 'button' : 'div', { class: `pf-t ${ts.rarity}${got ? ' got' : ''}${worn ? ' worn' : ''}`, style: `--i:${i};--t1:${ts.c1};--t2:${ts.c2}`, ...(got ? { 'data-nav': true } : {}) },
        h('div', { class: 'pf-t-name' }, titleBadge(d.id), got ? null : h('span', { class: 'pf-t-lock' }, svgEl(ICONS.lock)), worn ? h('span', { class: 'tag' }, 'Worn') : h('span', { class: `pf-t-rar ${ts.rarity}` }, RARITY_NAME[ts.rarity])),
        h('div', { class: 'pf-t-desc dim' }, d.desc),
        d.goal > 0 ? h('div', { class: 'pf-t-bar' }, h('i', { style: `--p:${Math.min(1, v / d.goal)}` })) : null,
        d.goal > 0 ? h('div', { class: 'pf-t-prog dim' }, got ? 'Earned' : progressText(d, v)) : h('div', { class: 'pf-t-prog dim' }, 'Earned'),
      );
      if (got) {
        tile.addEventListener('click', () => {
          ctx.audio.click();
          p.title = d.id;
          ctx.persist();
          titleChip.replaceChildren(titleBadge(d.id, 'lg'));
          const focus = i;
          renderTitles();
          (list.children[focus] as HTMLElement | undefined)?.focus();
        });
      }
      return tile;
    }));
  };
  renderTitles();
  const earned = TITLES.filter((d) => titleEarned(d, tc)).length;
  const titles = h('section', { class: 'pf-titles-box' }, h('h2', null, 'Titles ', h('span', { class: 'dim' }, `${earned}/${TITLES.length} · pick one to wear`)), list);

  ctx.show(h('div', { class: 'screen profile-screen setup' }, header(ctx, 'Profile', back), h('div', { class: 'pf-layout' }, hero, h('div', { class: 'pf-right' }, career, titles))), back);
}

/**
 * Results: the XP the race paid, counted up into the level bar (a flash and a sound on each level up), what it was
 * paid for, and any title it earned.
 */
export function xpStrip(ctx: MenuCtx, xp: XpGain): HTMLElement {
  const a = levelOf(xp.before);
  const lvEl = h('b', null, String(a.level));
  const fill = h('i', { style: `--p:${a.need ? a.into / a.need : 1}` });
  const num = h('span', { class: 'xs-num' }, `${a.into}/${a.need}`);
  const gain = h('span', { class: 'xs-gain' }, '+0 XP');
  const box = h('div', { class: 'xp-strip' },
    h('div', { class: 'xs-face', html: avatarHtml(ctx.save.profile.avatar) }),
    h('div', { class: 'xs-main' },
      h('div', { class: 'xs-row' }, h('span', { class: 'xs-lv' }, 'LV. ', lvEl), num, gain),
      h('div', { class: 'pc-bar xs-bar' }, fill),
      h('div', { class: 'xs-parts' }, xp.parts.map((x) => h('span', null, x.label, h('em', null, ` +${x.xp}`)))),
    ),
    xp.newTitles.length
      ? h('div', { class: 'xs-titles' }, xp.newTitles.map((id) => h('div', { class: 'xs-title' }, h('small', null, 'New title'), titleBadge(id))))
      : null,
  );
  let level = a.level;
  const t0 = performance.now() + 450;
  const dur = 1500;
  const step = (): void => {
    if (!box.isConnected && performance.now() > t0 + 200) return;
    const k = Math.max(0, Math.min(1, (performance.now() - t0) / dur));
    const e = 1 - Math.pow(1 - k, 3);
    const v = xp.before + (xp.after - xp.before) * e;
    const l = levelOf(v);
    lvEl.textContent = String(l.level);
    fill.style.setProperty('--p', String(l.need ? l.into / l.need : 1));
    num.textContent = l.need ? `${l.into}/${l.need}` : 'MAX';
    gain.textContent = `+${Math.round(xp.total * e)} XP`;
    if (l.level > level) {
      level = l.level;
      box.classList.remove('lvup');
      void box.offsetWidth;
      box.classList.add('lvup');
      ctx.audio.star(2);
    }
    if (k < 1) requestAnimationFrame(step);
    else if (xp.newTitles.length) box.classList.add('titled');
  };
  requestAnimationFrame(step);
  return box;
}
