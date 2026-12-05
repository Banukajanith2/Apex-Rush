import { MAX_PLAYERS, ROOM_ERROR_TEXT, parseRoomCode, type RoomError } from '@apex/shared';
import { NetClient } from '../net/netClient';
import { h } from './dom';
import { ICONS } from './icons';
import { btn, header, mainMenu, row, type MenuCtx } from './menus';

/** The room this page is in, if any. Leaving the room screens closes it. */
let current: NetClient | null = null;

function leaveCurrent(): void {
  void current?.close();
  current = null;
}

function playerName(ctx: MenuCtx): string {
  const s = ctx.save;
  // 'You' is the singleplayer default; online the others need something to call you.
  if (!s.playerName || s.playerName === 'You') {
    s.playerName = `Racer${10 + Math.floor(Math.random() * 90)}`;
    ctx.persist();
  }
  return s.playerName;
}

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
    roomScreen(ctx, NetClient.join(code, saveName()));
  };
  codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      join();
    }
  });

  const el = h('div', { class: 'screen setup mp' },
    header(ctx, 'Multiplayer', () => mainMenu(ctx)),
    h('div', { class: 'setup-body panel' },
      row('Your name', nameInput),
      h('div', { class: 'mp-cards' },
        h('div', { class: 'mp-card' },
          h('h3', null, 'Create a room'),
          h('p', { class: 'dim' }, 'You host: pick the track and start the race. Share the room code or link with up to two friends. Empty places are filled with bots.'),
          btn(ctx, 'Create room', () => roomScreen(ctx, NetClient.create(saveName())), { icon: ICONS.flag, cls: 'primary', auto: !prefillCode }),
        ),
        h('div', { class: 'mp-card' },
          h('h3', null, 'Join a room'),
          h('p', { class: 'dim' }, 'Enter the 4-letter code from the host.'),
          h('div', { class: 'mp-join' }, codeInput, btn(ctx, 'Join', join, { icon: ICONS.next, auto: !!prefillCode })),
          codeMsg,
        ),
      ),
      h('div', { class: 'setup-foot' }, h('div', { class: 'dim' }, 'Players connect directly to each other. No account needed.')),
    ),
  );
  ctx.show(el, () => mainMenu(ctx));
}

/** Inside a room: code and invite link, players, connection state, test message. */
export function roomScreen(ctx: MenuCtx, client: NetClient): void {
  if (current !== client) leaveCurrent();
  current = client;
  const back = (): void => multiplayerMenu(ctx);

  const codeEl = h('div', { class: 'mp-code' }, client.code);
  const link = h('input', { class: 'text-input mp-link', readonly: true, value: client.inviteLink(), 'data-nav': true }) as HTMLInputElement;
  link.addEventListener('focus', () => link.select());
  const copyBtn = btn(ctx, 'Copy link', () => {
    void navigator.clipboard?.writeText(link.value).then(
      () => (copyBtn.querySelector('span:last-child')!.textContent = 'Copied'),
      () => link.select(),
    );
  }, { cls: 'small' });
  const status = h('div', { class: 'mp-status' });
  const list = h('div', { class: 'mp-players' });
  const log = h('div', { class: 'mp-log' });
  const waveBtn = btn(ctx, 'Wave', () => client.session?.wave('👋'), { cls: 'small' });
  const errBox = h('div', { class: 'mp-error' });
  const body = h('div', { class: 'mp-room' },
    h('div', { class: 'mp-room-top' },
      h('div', null, h('div', { class: 'mp-label' }, 'Room code'), codeEl),
      h('div', { class: 'mp-share' }, h('div', { class: 'mp-label' }, 'Invite link'), h('div', { class: 'mp-join' }, link, copyBtn)),
    ),
    status,
    list,
    h('div', { class: 'mp-test' }, h('div', { class: 'mp-label' }, 'Connection test'), h('div', { class: 'mp-test-row' }, waveBtn, log)),
  );

  const render = (): void => {
    const s = client.session;
    const err = client.errorKind() as RoomError | null;
    // When the room fails, a fresh client takes over through Retry: keep showing this one's state only while it is current.
    if (current !== client) return;
    body.hidden = !!err;
    errBox.hidden = !err;
    if (err) {
      errBox.replaceChildren(
        h('h3', null, err === 'host-left' ? 'Room closed' : 'Could not connect'),
        h('p', null, ROOM_ERROR_TEXT[err]),
        h('div', { class: 'mp-error-btns' },
          err === 'host-left' || err === 'full' ? null : btn(ctx, 'Retry', () => roomScreen(ctx, client.retry()), { icon: ICONS.retry, cls: 'primary', auto: true }),
          btn(ctx, 'Back', back, { icon: ICONS.back, cls: 'ghost', auto: err === 'host-left' || err === 'full' }),
        ),
      );
      requestAnimationFrame(() => (errBox.querySelector('[data-autofocus]') as HTMLElement | null)?.focus());
      return;
    }
    const strategy = client.cfg.strategy === 'firebase' ? 'Firebase' : 'Nostr';
    if (client.status === 'connecting' || !s) status.textContent = `Connecting to matchmaking (${strategy})…`;
    else if (!client.isHost && !s.connected) status.textContent = `Looking for room ${client.code}…`;
    else if (s.players.size < MAX_PLAYERS) status.textContent = client.isHost ? 'Waiting for friends to join. Share the code or the link.' : 'Connected. Waiting for the host.';
    else status.textContent = 'Room full.';
    status.classList.toggle('ok', !!s && (client.isHost || s.connected));

    const players = s ? s.list() : [];
    list.replaceChildren(
      ...players.map((p) => {
        const ping = client.pings.get(p.id);
        return h('div', { class: `mp-player${p.self ? ' me' : ''}` },
          h('span', { class: 'mp-dot' }),
          h('b', null, p.name),
          p.host ? h('span', { class: 'tag' }, 'Host') : null,
          p.self ? h('span', { class: 'tag dim-tag' }, 'You') : null,
          h('span', { class: 'mp-ping' }, p.self ? '' : ping == null ? '…' : `${Math.round(ping)} ms`),
        );
      }),
      ...Array.from({ length: Math.max(0, MAX_PLAYERS - players.length) }, () =>
        h('div', { class: 'mp-player empty' }, h('span', { class: 'mp-dot' }), h('span', null, 'Open: a bot races here if nobody joins'))),
    );
    waveBtn.disabled = !s || (!client.isHost && !s.connected) || s.players.size < 2;
    log.replaceChildren(...(s?.log ?? []).slice(-4).map((e) => h('div', null, h('b', null, e.from), ' ', e.text)));
  };
  client.onChange = render;

  const el = h('div', { class: 'screen setup mp' },
    header(ctx, client.isHost ? 'Your room' : 'Room', back),
    h('div', { class: 'setup-body panel' }, body, errBox),
  );
  render();
  ctx.show(el, back);
}

/** Leave any open room (another screen took over, e.g. the main menu). */
export function closeRoom(): void {
  leaveCurrent();
}
