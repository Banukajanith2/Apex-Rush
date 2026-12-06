import { CARS, MAX_PLAYERS, PAINT_COST, PAINTS, ROOM_ERROR_TEXT, TRACKS, getCarDef, getTrackDef, parseRoomCode, cleanWheels, type LobbySettings, type PlayerPick, type RoomError, type TimeOfDay } from '@apex/shared';
import { repaint, wornVinyl } from './paint';
import { NetClient } from '../net/netClient';
import { randomName } from '../save/saveStore';
import { playerStats } from '../net/playerStats';
import { profilePanel, rankLadder } from './profile';
import { seatRank } from './rank';
import { h, hexColor, svgEl } from './dom';
import { ICONS } from './icons';
import { btn, garage, updateCoinPills, header, mainMenu, row, segmented, type MenuCtx } from './menus';

/** The room this page is in, if any. Leaving the room screens closes it. */
let current: NetClient | null = null;
/** Stops the current screen's record listener. */
let unwatchStats: (() => void) | null = null;

function leaveCurrent(): void {
  void current?.close();
  current = null;
}

/** Re-run `fn` whenever the player's record changes, until another multiplayer screen replaces this one. */
function watchStats(ctx: MenuCtx, fn: () => void): void {
  unwatchStats?.();
  const st = playerStats(ctx);
  st.start();
  unwatchStats = st.subscribe(fn);
}

function playerName(ctx: MenuCtx): string {
  const s = ctx.save;
  // One name for singleplayer and multiplayer (the profile card edits the same field).
  if (!s.playerName) {
    s.playerName = randomName();
    ctx.persist();
  }
  return s.playerName;
}

/** The car and paint this player brings to a room (their garage choice). */
function pickOf(ctx: MenuCtx): PlayerPick {
  const s = ctx.save;
  return { carId: s.selectedCar, color: PAINTS[s.carColors[s.selectedCar] ?? 0]!.hex, vinyl: wornVinyl(s, s.selectedCar), nitro: s.carNitro[s.selectedCar] ?? 0, wheels: cleanWheels(s.carWheels[s.selectedCar]), ready: false };
}

/** Keep the typed name in the save (localStorage). Empty input keeps the previous name. */
function storeName(ctx: MenuCtx, value: string): void {
  const n = value.trim().slice(0, 16);
  if (!n || n === ctx.save.playerName) return;
  ctx.save.playerName = n;
  ctx.persist();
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
    if (!cardBox.isConnected && cardBox.childElementCount) return unwatchStats?.();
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

/** Inside a room: the lobby. Code and invite link, players, race settings (host), car and paint, Ready / Start. */
export function roomScreen(ctx: MenuCtx, client: NetClient): void {
  if (current !== client) leaveCurrent();
  current = client;
  // Debug handle for tests and the console, like window.__apex.
  (window as unknown as { __apexNet: NetClient }).__apexNet = client;
  const back = (): void => multiplayerMenu(ctx);
  const save = ctx.save;
  // A race counted or the online record loaded: everyone in the room sees the new rank.
  watchStats(ctx, () => client.updateCard());
  client.updateCard();

  client.onRaceStart = (start) => {
    const session = client.makeRace(start);
    const cards = new Map([...(client.session?.players.values() ?? [])].map((p) => [p.id, { uid: p.uid, stats: p.stats }]));
    ctx.startOnlineRace({
      cards,
      session,
      net: { isHost: client.isHost, hostId: client.session?.hostId ?? null, ping: (p) => client.pings.get(p) },
      backToLobby: () => roomScreen(ctx, client),
      leaveRoom: () => {
        leaveCurrent();
        mainMenu(ctx);
      },
      ended: () => client.endRace(),
    });
  };

  // ---- Left: room and players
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

  // ---- Right: race settings, car, action
  const settingsBox = h('div', { class: 'mp-settings' });
  const buildHostSettings = (): void => {
    const lobby = client.lobby;
    if (!lobby) return;
    const st = lobby.state.settings;
    const set = (v: Partial<LobbySettings>): void => lobby.setSettings(v);
    settingsBox.replaceChildren(
      row('Track', segmented(ctx, TRACKS.map((t) => ({ value: t.id, label: t.name.split(' ')[0]! })), st.trackId, (v) => set({ trackId: v, timeOfDay: getTrackDef(v).defaultTime }))),
      row('Laps', segmented(ctx, [1, 2, 3].map((n) => ({ value: n, label: String(n) })), st.laps, (v) => set({ laps: v }))),
      row('Time', segmented<TimeOfDay>(ctx, [{ value: 'day', label: 'Day' }, { value: 'dusk', label: 'Dusk' }, { value: 'night', label: 'Night' }], st.timeOfDay, (v) => set({ timeOfDay: v }))),
      row('Direction', segmented(ctx, [{ value: 0, label: 'Forward' }, { value: 1, label: 'Reverse' }], st.reversed ? 1 : 0, (v) => set({ reversed: v === 1 }))),
      row('Cars', segmented(ctx, [{ value: 1, label: 'Balanced' }, { value: 0, label: 'Full stats' }], st.balanced ? 1 : 0, (v) => set({ balanced: v === 1 }))),
      row('Catch-up items', segmented(ctx, [{ value: 0, label: 'Off' }, { value: 1, label: 'On' }], st.catchUp ? 1 : 0, (v) => set({ catchUp: v === 1 }))),
    );
  };
  let hostSettingsBuilt = false;
  const guestSummary = h('div', { class: 'mp-summary' });

  // Car and paint: your own cars, remembered in the save like the garage choice.
  const carName = h('b', { class: 'mp-car-name' });
  const swatches = h('div', { class: 'mp-swatches' });
  const myPick = (): PlayerPick => ({ carId: save.selectedCar, color: PAINTS[save.carColors[save.selectedCar] ?? 0]!.hex, vinyl: wornVinyl(save, save.selectedCar), nitro: save.carNitro[save.selectedCar] ?? 0, wheels: cleanWheels(save.carWheels[save.selectedCar]), ready: false });
  // A click marks a paint; the coins are only taken on Confirm (like the garage).
  let pendingPaint: number | null = null;
  const renderCar = (): void => {
    carName.textContent = getCarDef(save.selectedCar).name;
    const cur = save.carColors[save.selectedCar] ?? 0;
    const confirm = pendingPaint === null ? [] : [
      btn(ctx, h('span', null, 'Confirm ', svgEl(ICONS.coin, 'coin'), ` ${PAINT_COST}`), () => {
        const i = pendingPaint!;
        if (!repaint(save, ctx.audio, save.selectedCar, i)) return;
        pendingPaint = null;
        ctx.persist();
        updateCoinPills(save);
        client.lobby?.setPick({ color: PAINTS[i]!.hex });
        renderCar();
        (swatches.children[i] as HTMLElement | undefined)?.focus();
      }, { icon: ICONS.check, cls: `small primary${save.coins >= PAINT_COST ? '' : ' cant'}` }),
      btn(ctx, 'Cancel', () => {
        pendingPaint = null;
        renderCar();
        (swatches.children[cur] as HTMLElement | undefined)?.focus();
      }, { cls: 'small ghost' }),
    ];
    swatches.replaceChildren(...PAINTS.map((p, i) => {
      const b = h('button', { class: `swatch-btn${i === cur ? ' on' : ''}${i === pendingPaint ? ' pending' : ''}`, 'data-nav': true, title: i === cur ? p.name : `${p.name} (${PAINT_COST} coins)`, style: `--sw:${hexColor(p.hex)}` });
      b.addEventListener('click', () => {
        ctx.audio.click();
        pendingPaint = i === cur ? null : i;
        renderCar();
        (swatches.children[i] as HTMLElement | undefined)?.focus();
      });
      return b;
    }), ...confirm);
  };
  const cycleCar = (dir: number): void => {
    const owned = CARS.filter((c) => save.ownedCars.includes(c.id));
    const i = owned.findIndex((c) => c.id === save.selectedCar);
    save.selectedCar = owned[(i + dir + owned.length) % owned.length]!.id;
    pendingPaint = null;
    ctx.persist();
    const pick = myPick();
    client.lobby?.setPick({ carId: pick.carId, color: pick.color, vinyl: pick.vinyl, nitro: pick.nitro, wheels: pick.wheels });
    renderCar();
  };
  // The full garage (any car you own, any paint) while staying in the room. Going there un-readies you,
  // so the host can't start without you; coming back sends your new car to everyone.
  const openGarage = (): void => {
    client.lobby?.setPick({ ready: false });
    garage(ctx, () => {
      const p = myPick();
      client.lobby?.setPick({ carId: p.carId, color: p.color, vinyl: p.vinyl, nitro: p.nitro, wheels: p.wheels });
      roomScreen(ctx, client);
    });
  };
  const carRow = row('Your car', h('div', { class: 'mp-car' },
    btn(ctx, '‹', () => cycleCar(-1), { cls: 'small arrow' }), carName, btn(ctx, '›', () => cycleCar(1), { cls: 'small arrow' }),
    btn(ctx, 'Garage', openGarage, { icon: ICONS.car, cls: 'small' })));

  // Name: everyone in the room sees the change right away.
  const nameInput = h('input', { class: 'text-input', maxlength: '16', value: playerName(ctx), spellcheck: 'false', 'data-nav': true }) as HTMLInputElement;
  const applyName = (): void => {
    const n = nameInput.value.trim().slice(0, 16);
    if (!n) {
      nameInput.value = save.playerName;
      return;
    }
    save.playerName = n;
    ctx.persist();
    client.session?.rename(n);
    playerStats(ctx).rename();
  };
  nameInput.addEventListener('change', applyName);
  nameInput.addEventListener('input', () => storeName(ctx, nameInput.value));
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') nameInput.blur();
  });
  const nameRow = row('Your name', nameInput);
  renderCar();

  const action = btn(ctx, 'Ready', () => {
    const lobby = client.lobby;
    if (!lobby) return;
    if (lobby.isHost) lobby.start();
    else lobby.setPick({ ready: !lobby.mySeat()?.ready });
  }, { icon: ICONS.play, cls: 'primary wide', auto: true });
  const actionNote = h('div', { class: 'mp-note dim' });

  const body = h('div', { class: 'mp-room' },
    h('div', { class: 'mp-col' },
      h('div', { class: 'mp-room-top' },
        h('div', null, h('div', { class: 'mp-label' }, 'Room code'), h('div', { class: 'mp-code' }, client.code)),
        h('div', { class: 'mp-share' }, h('div', { class: 'mp-label' }, 'Invite link'), h('div', { class: 'mp-join' }, link, copyBtn)),
      ),
      status,
      list,
    ),
    h('div', { class: 'mp-col' },
      h('div', { class: 'mp-label' }, 'Race'),
      client.isHost ? settingsBox : guestSummary,
      nameRow,
      carRow,
      h('div', { class: 'mp-swatch-row' }, swatches),
      h('div', { class: 'mp-action' }, action, actionNote),
    ),
  );
  const errBox = h('div', { class: 'mp-error' });

  const render = (): void => {
    if (current !== client) return;
    const err = client.errorKind() as RoomError | null;
    if (err && ctx.inOnlineRace()) {
      // The host left (or the connection died) mid-race: the race ends for everyone with a clear message.
      ctx.abortOnlineRace();
      roomScreen(ctx, client);
      return;
    }
    if (ctx.inOnlineRace()) return;
    body.hidden = !!err;
    errBox.hidden = !err;
    if (err) {
      errBox.replaceChildren(
        h('h3', null, err === 'host-left' ? 'Room closed' : err === 'lost' ? 'Connection lost' : 'Could not connect'),
        h('p', null, ROOM_ERROR_TEXT[err]),
        h('div', { class: 'mp-error-btns' },
          err === 'host-left' || err === 'full' ? null : btn(ctx, 'Retry', () => roomScreen(ctx, client.retry()), { icon: ICONS.retry, cls: 'primary', auto: true }),
          btn(ctx, 'Back', back, { icon: ICONS.back, cls: 'ghost', auto: err === 'host-left' || err === 'full' }),
        ),
      );
      requestAnimationFrame(() => (errBox.querySelector('[data-autofocus]') as HTMLElement | null)?.focus());
      return;
    }
    const room = client.session;
    const lobby = client.lobby;
    const strategy = client.cfg.strategy === 'firebase' ? 'Firebase' : 'Nostr';
    const seats = lobby?.state.seats ?? [];
    const inRace = !!lobby?.state.inRace;
    if (!client.isHost && !room?.connected && performance.now() - client.openedAt > 8000) {
      // Also covers the automatic rejoins (NetClient), which reopen the transport.
      status.textContent = `Still looking for room ${client.code}… The host must have it open. Slow joins usually mean a network is blocking the connection.`;
    } else if (client.status === 'connecting' || !room) status.textContent = `Connecting to matchmaking (${strategy})…`;
    else if (!client.isHost && !room.connected) status.textContent = `Looking for room ${client.code}…`;
    else if (inRace) status.textContent = 'A race is running. You will be in the next one.';
    else if (seats.length < MAX_PLAYERS) status.textContent = client.isHost ? 'Share the code or the link. Bots take any empty places.' : 'Connected. Get ready!';
    else status.textContent = 'Room full.';
    status.classList.toggle('ok', !!room && (client.isHost || room.connected));

    list.replaceChildren(
      ...seats.map((p) => {
        const ping = client.pings.get(p.id);
        const me = p.id === lobby?.selfId;
        return h('div', { class: `mp-player${me ? ' me' : ''}` },
          h('i', { class: 'swatch', style: `background:${hexColor(p.color)}` }),
          h('span', { class: 'mp-pname' }, h('b', null, p.name), h('small', { class: 'dim' }, getCarDef(p.carId).name)),
          seatRank(p.stats),
          p.host ? h('span', { class: 'tag' }, 'Host') : null,
          me ? h('span', { class: 'tag dim-tag' }, 'You') : null,
          h('span', { class: 'mp-ping' }, me ? '' : ping == null ? '…' : `${Math.round(ping)} ms`),
          h('span', { class: `mp-ready${p.ready ? ' on' : ''}` }, p.host ? 'Host' : p.ready ? 'Ready' : 'Not ready'),
        );
      }),
      ...Array.from({ length: Math.max(0, MAX_PLAYERS - seats.length) }, () =>
        h('div', { class: 'mp-player empty' }, h('span', { class: 'mp-dot' }), h('span', null, 'Open: a bot races here if nobody joins'))),
    );

    if (lobby) {
      const st = lobby.state.settings;
      if (client.isHost && !hostSettingsBuilt) {
        hostSettingsBuilt = true;
        buildHostSettings();
      }
      guestSummary.textContent = `${getTrackDef(st.trackId).name} · ${st.laps} lap${st.laps > 1 ? 's' : ''} · ${st.timeOfDay[0]!.toUpperCase()}${st.timeOfDay.slice(1)}${st.reversed ? ' · Reverse' : ''}${st.balanced ? ' · Balanced cars' : ''}${st.catchUp ? ' · Catch-up items' : ''}`;
      const label = action.querySelector('span:last-child')!;
      if (client.isHost) {
        label.textContent = 'Start race';
        action.disabled = !lobby.canStart();
        const waiting = seats.filter((x) => !x.host && !x.ready).map((x) => x.name);
        actionNote.textContent = inRace ? '' : waiting.length ? `Waiting for ${waiting.join(' and ')} to get ready.` : seats.length < MAX_PLAYERS ? 'Bots fill the empty places.' : 'Everyone is ready.';
      } else {
        const ready = !!lobby.mySeat()?.ready;
        label.textContent = ready ? 'Ready ✓' : 'Ready';
        action.classList.toggle('primary', !ready);
        action.disabled = inRace || !room?.connected;
        actionNote.textContent = ready ? 'Waiting for the host to start.' : 'Press Ready when you are set.';
      }
    } else {
      action.disabled = true;
    }
  };
  client.onChange = render;

  const el = h('div', { class: 'screen setup mp' },
    header(ctx, client.isHost ? 'Your room' : 'Room', back),
    h('div', { class: 'setup-body panel mp-panel' }, body, errBox),
  );
  render();
  ctx.show(el, back);
}

/** Leave any open room (another screen took over, e.g. the main menu). */
export function closeRoom(): void {
  leaveCurrent();
}
