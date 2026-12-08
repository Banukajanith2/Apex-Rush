import { parseRoomCode } from '@apex/shared';
import { NetClient } from '../net/netClient';
import { playerStats } from '../net/playerStats';
import { profilePanel, rankLadder } from './profile';
import { h } from './dom';
import { ICONS } from './icons';
import { roomScreen } from './lobby';
import { leaveCurrent, pickOf, playerName, storeName, stopWatchingStats, watchStats } from './mpState';
import { btn, header, mainMenu, row, type MenuCtx } from './menus';

/** Multiplayer home: your name, create a room, or join one by code. */
export function multiplayerMenu(ctx: MenuCtx, prefillCode = ''): void {
  leaveCurrent();
  const nameInput = h('input', { class: 'text-input', maxlength: '16', value: playerName(ctx), spellcheck: 'false', 'data-nav': true }) as HTMLInputElement;
  const saveName = (): string => {
    const n = nameInput.value.trim().slice(0, 16) || playerName(ctx);
    nameInput.value = n;
    ctx.save.playerName = n;
    ctx.persist();
    return n;
  };
  nameInput.addEventListener('change', saveName);
  // Saved to this browser's save (localStorage) as it is typed, so it is never lost.
  nameInput.addEventListener('input', () => storeName(ctx, nameInput.value));

  const codeInput = h('input', { class: 'text-input code-input', maxlength: '4', placeholder: 'ABCD', value: prefillCode, spellcheck: 'false', autocomplete: 'off', 'data-nav': true }) as HTMLInputElement;
  const codeMsg = h('div', { class: 'mp-msg' });
  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.toUpperCase().replace(/[^A-Z]/g, '');
    codeMsg.textContent = '';
  });
  const join = (): void => {
    const code = parseRoomCode(codeInput.value);
    if (!code) {
      codeMsg.textContent = 'Room codes are 4 letters.';
      codeInput.focus();
      return;
    }
    roomScreen(ctx, NetClient.join(code, saveName(), () => pickOf(ctx), () => playerStats(ctx).card()));
  };
  codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      join();
    }
  });

  const stats = playerStats(ctx);
  const cardBox = h('div', { class: 'mp-card-box' });
  const ladderBox = h('div');
  const renderCard = (): void => {
    if (!cardBox.isConnected && cardBox.childElementCount) return stopWatchingStats();
    cardBox.replaceChildren(profilePanel(nameInput.value.trim() || playerName(ctx), stats.stats, stats.sync, ctx.save.mp.log));
    ladderBox.replaceChildren(rankLadder(stats.stats));
  };
  // The name shows on the overview; redraw it once typing settles, not on every key (it would reset the tab's scroll).
  nameInput.addEventListener('change', renderCard);
  watchStats(ctx, renderCard);
  renderCard();

  const el = h('div', { class: 'screen setup mp' },
    header(ctx, 'Multiplayer', () => mainMenu(ctx)),
    h('div', { class: 'setup-body panel mp-home' },
      cardBox,
      h('div', { class: 'mp-home-right' },
        row('Your name', nameInput),
        h('div', { class: 'mp-card' },
          h('h3', null, 'Create a room'),
          h('p', { class: 'dim' }, 'Host a race: pick the track, share the code or link with up to two friends. Bots fill empty places.'),
          btn(ctx, 'Create room', () => roomScreen(ctx, NetClient.create(saveName(), () => pickOf(ctx), () => stats.card())), { icon: ICONS.flag, cls: 'primary', auto: !prefillCode }),
        ),
        h('div', { class: 'mp-card' },
          h('h3', null, 'Join a room'),
          h('p', { class: 'dim' }, 'Enter the 4-letter code from the host.'),
          h('div', { class: 'mp-join' }, codeInput, btn(ctx, 'Join', join, { icon: ICONS.next, auto: !!prefillCode })),
          codeMsg,
        ),
        ladderBox,
      ),
    ),
  );
  ctx.show(el, () => mainMenu(ctx));
}

export { roomScreen } from './lobby';
export { closeRoom } from './mpState';
