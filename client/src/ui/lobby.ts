import {
  CARS, CHAT_MAX, MAX_PLAYERS, PAINT_COST, PAINTS, ROOM_ERROR_TEXT, buildTrack, botsFor, getCarDef, getTrackDef,
  type GridEntry, type LobbySeat, type LobbySettings, type PlayerPick, type RoomError, type TimeOfDay,
} from '@apex/shared';
import type { NetClient } from '../net/netClient';
import { LINEUPS } from '../render/lobbyScene';
import { playerStats } from '../net/playerStats';
import { h, hexColor, svgEl } from './dom';
import { avatarHtml } from './helmet';
import { ICONS } from './icons';
import { TRACK_COLORS, btn, garage, header, mainMenu, TIME_LABEL, evOpt, segmented, trackOutline, trackStage, updateCoinPills, type MenuCtx } from './menus';
import { multiplayerMenu } from './multiplayer';
import { leaveCurrent, pickOf, playerName, setCurrentRoom, storeName, watchStats } from './mpState';
import { repaint } from './paint';
import { seatRank } from './rank';
import { titleBadge } from './titleBadge';

/**
 * The multiplayer lobby (user: "a complete new multiplayer lobby overhaul"): the three grid places as car cards
 * (players with their profile picture, level, title and rank; bots marked as bots), a chat, the race card (the
 * settings live on their own screen: the host edits them, guests view them), and your car, paint and Ready / Start.
 */

const QUICK_CHAT = ['Hi!', 'Good luck!', 'Ready?', 'One more?', 'GG', 'Nice race!'];

const kmCache = new Map<string, string>();
function trackKm(id: string): string {
  let km = kmCache.get(id);
  if (!km) {
    km = (buildTrack(getTrackDef(id), { reversed: false, hazardDensity: 0, seed: 1 }).length / 1000).toFixed(1);
    kmCache.set(id, km);
  }
  return km;
}

function settingsChips(st: LobbySettings): HTMLElement[] {
  return [
    h('span', { class: 'lb-chip' }, TIME_LABEL[st.timeOfDay]),
    h('span', { class: 'lb-chip' }, st.reversed ? 'Reverse' : 'Forward'),
    h('span', { class: 'lb-chip' }, st.balanced ? 'Balanced cars' : 'Full stats'),
    h('span', { class: `lb-chip${st.catchUp ? '' : ' off'}` }, st.catchUp ? 'Catch-up items' : 'No catch-up items'),
    ...(getTrackDef(st.trackId).theme === 'winter' ? [h('span', { class: `lb-chip${st.decor ? '' : ' off'}` }, st.decor ? 'Decorations' : 'No decorations')] : []),
  ];
}

// ---------------------------------------------------------------------------
// Player cards over the other cars on the stage
// ---------------------------------------------------------------------------

/** Who stands on a place: another player (seat) or a bot. Your own car (the centre) has no card. */
interface TagData {
  key: string;
  seat: LobbySeat | null;
  bot: GridEntry | null;
}

interface TagView {
  root: HTMLElement;
  update(d: TagData): void;
}

function tagView(client: NetClient, kick: (seat: LobbySeat) => void): TagView {
  const badges = h('div', { class: 'lt-badges' });
  const kickBtn = h('button', { class: 'lt-kick', title: 'Remove from the room', 'aria-label': 'Remove from the room', html: ICONS.close }) as HTMLButtonElement;
  const face = h('div', { class: 'lt-face' });
  const lv = h('span', { class: 'lt-lv' });
  const name = h('b', { class: 'lt-name' });
  const title = h('div', { class: 'lt-title' });
  const rank = h('div', { class: 'lt-rank' });
  const ping = h('span', { class: 'lt-ping' });
  const state = h('span', { class: 'lt-state' });
  const car = h('div', { class: 'lt-car' });
  const root = h('div', { class: 'lb-tag' },
    // One wide row (user: "wider, not taller"): picture, name and title, rank, then ping / state / remove.
    h('div', { class: 'lt-card' },
      h('div', { class: 'lt-face-box' }, face, lv),
      h('div', { class: 'lt-names' }, h('div', { class: 'lt-name-row' }, name, badges), title),
      rank,
      h('div', { class: 'lt-side' }, h('div', { class: 'lt-side-top' }, ping, kickBtn), state),
    ),
    car,
    h('i', { class: 'lt-stem' }),
  );
  let seat: LobbySeat | null = null;
  kickBtn.addEventListener('click', () => {
    if (seat) kick(seat);
  });
  let faceKey = '';
  let rankKey = '';
  return {
    root,
    update(d) {
      seat = d.seat;
      const c = d.seat ?? d.bot!;
      const bot = !d.seat;
      root.className = `lb-tag${bot ? ' bot' : ''}${d.seat?.host ? ' host' : ''}${d.seat?.ready && !d.seat.host ? ' ready' : ''}`;
      root.style.setProperty('--paint', hexColor(c.color));
      badges.replaceChildren(...[
        bot ? h('span', { class: 'lt-badge bot' }, svgEl(ICONS.bot), 'Bot') : null,
        d.seat?.host ? h('span', { class: 'lt-badge host' }, svgEl(ICONS.crown), 'Host') : null,
      ].filter((x): x is HTMLSpanElement => x !== null));
      kickBtn.hidden = !(client.isHost && d.seat);
      const f = d.seat?.face ?? null;
      const fk = bot ? 'bot' : `${f?.avatar ?? 0}:${f?.photo ?? ''}`;
      if (fk !== faceKey) {
        faceKey = fk;
        face.innerHTML = bot ? `<span class="avatar lt-bot-face">${ICONS.bot}</span>` : avatarHtml(f?.avatar ?? 0, f?.photo ?? null);
      }
      lv.textContent = bot ? 'AI' : `LV ${f?.level ?? 1}`;
      name.textContent = c.name;
      const tk = bot ? 'bot' : (f?.title ?? '');
      if (title.dataset.k !== tk) {
        title.dataset.k = tk;
        title.replaceChildren(bot ? h('span', { class: 'lt-bot-title' }, 'Computer driver') : titleBadge(f?.title ?? '', 'sm'));
      }
      const rk = bot ? 'bot' : JSON.stringify(d.seat!.stats);
      if (rk !== rankKey) {
        rankKey = rk;
        rank.replaceChildren(bot ? h('span', { class: 'lt-bot-note' }, 'Fills the empty place') : seatRank(d.seat!.stats));
      }
      const ms = d.seat ? client.pings.get(d.seat.id) : undefined;
      ping.textContent = d.seat ? (ms == null ? '…' : `${Math.round(ms)} ms`) : '';
      ping.className = `lt-ping${ms == null ? '' : ms < 80 ? ' good' : ms < 160 ? ' ok' : ' bad'}`;
      state.textContent = bot ? 'Bot' : d.seat!.host ? 'Host' : d.seat!.ready ? 'Ready' : 'Not ready';
      state.className = `lt-state${bot ? ' bot' : d.seat!.host || d.seat!.ready ? ' on' : ''}`;
      car.replaceChildren(h('i', { class: 'lt-dot' }), getCarDef(c.carId).name);
    },
  };
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

function chatBox(ctx: MenuCtx, client: NetClient, colorOf: (peer: string) => number | undefined): { el: HTMLElement; update(): void } {
  const log = h('div', { class: 'lb-log', role: 'log', 'aria-live': 'polite' });
  const input = h('input', { class: 'lb-chat-in', maxlength: String(CHAT_MAX), placeholder: 'Say something…', spellcheck: 'false', autocomplete: 'off', 'data-nav': true }) as HTMLInputElement;
  const send = (text: string): void => {
    const t = text.trim();
    if (!t || !client.session) return;
    client.session.wave(t);
    ctx.audio.click();
  };
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      send(input.value);
      input.value = '';
    } else if (e.key === 'Escape') input.blur();
  });
  const sendBtn = h('button', { class: 'lb-send', 'data-nav': true, 'aria-label': 'Send', html: ICONS.send });
  sendBtn.addEventListener('click', () => {
    send(input.value);
    input.value = '';
    input.focus();
  });
  const quick = h('div', { class: 'lb-quick' }, ...QUICK_CHAT.map((q) => {
    const b = h('button', { class: 'lb-q', 'data-nav': true }, q);
    b.addEventListener('click', () => send(q));
    return b;
  }));
  let shown = -1;
  let last: unknown = null;
  const el = h('div', { class: 'lb-chat' },
    h('div', { class: 'lb-sec' }, svgEl(ICONS.chat), 'Chat'),
    log,
    quick,
    h('div', { class: 'lb-chat-row' }, input, sendBtn),
  );
  return {
    el,
    update() {
      const room = client.session;
      const entries = room?.log ?? [];
      const tail = entries[entries.length - 1] ?? null;
      if (entries.length === shown && tail === last) return;
      const fresh = tail !== last && tail && !tail.system && tail.peer !== room?.transport.selfId && shown >= 0;
      shown = entries.length;
      last = tail;
      const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 30;
      log.replaceChildren(...(entries.length ? entries.map((e) => e.system
        ? h('div', { class: 'lb-line sys' }, e.text)
        : h('div', { class: 'lb-line' }, h('b', { style: `color:${hexColor(colorOf(e.peer ?? '') ?? 0xffb21a)}` }, e.from), ' ', e.text))
        : [h('div', { class: 'lb-line sys' }, 'Say hi, or tap a quick message.')]));
      if (atBottom || shown <= 1) log.scrollTop = log.scrollHeight;
      if (fresh) ctx.audio.hover();
    },
  };
}

// ---------------------------------------------------------------------------
// The lobby
// ---------------------------------------------------------------------------

export function roomScreen(ctx: MenuCtx, client: NetClient): void {
  setCurrentRoom(client);
  const back = (): void => multiplayerMenu(ctx);
  const save = ctx.save;
  const stage = ctx.enterLobby();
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

  // ---- Top: code, invite link, status
  const copied = (b: HTMLElement, text: string, label: string): void => {
    void navigator.clipboard?.writeText(text).then(() => {
      const span = b.querySelector('.lb-copy-label');
      if (!span) return;
      span.textContent = 'Copied';
      setTimeout(() => (span.textContent = label), 1500);
    });
  };
  const codeBtn = h('button', { class: 'lb-code', 'data-nav': true, title: 'Copy the code' }, h('span', { class: 'lb-code-txt' }, client.code), h('span', { class: 'lb-copy' }, svgEl(ICONS.copy), h('span', { class: 'lb-copy-label' }, 'Copy code')));
  codeBtn.addEventListener('click', () => {
    ctx.audio.click();
    copied(codeBtn, client.code, 'Copy code');
  });
  const link = h('input', { class: 'lb-link', readonly: true, value: client.inviteLink(), 'data-nav': true }) as HTMLInputElement;
  link.addEventListener('focus', () => link.select());
  const linkBtn = h('button', { class: 'lb-link-btn', 'data-nav': true }, svgEl(ICONS.copy), h('span', { class: 'lb-copy-label' }, 'Copy invite link'));
  linkBtn.addEventListener('click', () => {
    ctx.audio.click();
    copied(linkBtn, link.value, 'Copy invite link');
  });
  const status = h('div', { class: 'lb-status' });
  const top = h('div', { class: 'lb-top' },
    h('div', { class: 'lb-code-box' }, h('div', { class: 'lb-sec' }, 'Room code'), codeBtn),
    h('div', { class: 'lb-invite' }, h('div', { class: 'lb-sec' }, 'Invite friends'), h('div', { class: 'lb-invite-row' }, link, linkBtn)),
    status,
  );

  // ---- Your car (paint, garage) and the action
  const myPick = (): PlayerPick => pickOf(ctx);
  const cycleCar = (dir: number): void => {
    const owned = CARS.filter((c) => save.ownedCars.includes(c.id));
    if (owned.length < 2) return;
    const i = owned.findIndex((c) => c.id === save.selectedCar);
    save.selectedCar = owned[(i + dir + owned.length) % owned.length]!.id;
    pendingPaint = null;
    ctx.persist();
    const p = myPick();
    client.lobby?.setPick({ carId: p.carId, color: p.color, vinyl: p.vinyl, nitro: p.nitro, wheels: p.wheels });
    renderPaint();
  };
  // The full garage while staying in the room. Going there un-readies you, so the host can't start without you;
  // coming back sends your new car to everyone.
  const openGarage = (): void => {
    client.lobby?.setPick({ ready: false });
    garage(ctx, () => {
      const p = myPick();
      client.lobby?.setPick({ carId: p.carId, color: p.color, vinyl: p.vinyl, nitro: p.nitro, wheels: p.wheels });
      roomScreen(ctx, client);
    });
  };
  // A click marks a paint; the coins are only taken on Confirm (like the garage).
  let pendingPaint: number | null = null;
  const swatches = h('div', { class: 'lb-swatches' });
  const paintNote = h('div', { class: 'lb-paint-note dim' });
  const renderPaint = (): void => {
    const cur = save.carColors[save.selectedCar] ?? 0;
    const confirm = pendingPaint === null ? [] : [
      btn(ctx, h('span', null, 'Confirm ', svgEl(ICONS.coin, 'coin'), ` ${PAINT_COST}`), () => {
        const i = pendingPaint!;
        if (!repaint(save, ctx.audio, save.selectedCar, i)) return;
        pendingPaint = null;
        ctx.persist();
        updateCoinPills(save);
        client.lobby?.setPick({ color: PAINTS[i]!.hex });
        renderPaint();
        (swatches.children[i] as HTMLElement | undefined)?.focus();
      }, { icon: ICONS.check, cls: `small primary${save.coins >= PAINT_COST ? '' : ' cant'}` }),
      btn(ctx, 'Cancel', () => {
        pendingPaint = null;
        renderPaint();
        (swatches.children[cur] as HTMLElement | undefined)?.focus();
      }, { cls: 'small ghost' }),
    ];
    swatches.replaceChildren(...PAINTS.map((p, i) => {
      const b = h('button', { class: `swatch-btn${i === cur ? ' on' : ''}${i === pendingPaint ? ' pending' : ''}`, 'data-nav': true, title: i === cur ? p.name : `${p.name} (${PAINT_COST} coins)`, style: `--sw:${hexColor(p.hex)}` });
      b.addEventListener('click', () => {
        ctx.audio.click();
        pendingPaint = i === cur ? null : i;
        renderPaint();
        (swatches.children[i] as HTMLElement | undefined)?.focus();
      });
      return b;
    }), ...confirm);
    paintNote.textContent = pendingPaint === null ? `${getCarDef(save.selectedCar).name} · ${PAINTS[cur]!.name}` : `Repaint for ${PAINT_COST} coins?`;
    // Your own card shows the paint you'd buy.
    const preview = pendingPaint === null ? null : PAINTS[pendingPaint]!.hex;
    mySlotPreview = preview;
    render();
  };
  let mySlotPreview: number | null = null;

  // Your name (typed in place: everyone sees it once you press Enter or click away) and your car.
  const nameIn = h('input', { class: 'lb-name-in', maxlength: '16', value: playerName(ctx), spellcheck: 'false', autocomplete: 'off', 'data-nav': true, title: 'Type to change your name' }) as HTMLInputElement;
  nameIn.addEventListener('input', () => storeName(ctx, nameIn.value));
  nameIn.addEventListener('change', () => {
    const n = nameIn.value.trim().slice(0, 16);
    if (!n) {
      nameIn.value = save.playerName;
      return;
    }
    save.playerName = n;
    ctx.persist();
    client.session?.rename(n);
    playerStats(ctx).rename();
  });
  nameIn.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === 'Escape') nameIn.blur();
  });
  const arrow = (dir: number, label: string): HTMLButtonElement => {
    const b = h('button', { class: `lb-arrow ${dir < 0 ? 'l' : 'r'}`, 'data-nav': true, 'aria-label': label, title: label, html: dir < 0 ? ICONS.back : ICONS.next }) as HTMLButtonElement;
    b.addEventListener('click', () => {
      ctx.audio.carSelect();
      cycleCar(dir);
    });
    return b;
  };
  const myCarName = h('span', { class: 'lb-mycar-name' });
  const myCar = h('div', { class: 'lb-mycar' }, arrow(-1, 'Previous car'), myCarName, arrow(1, 'Next car'));

  const action = btn(ctx, 'Ready', () => {
    const lobby = client.lobby;
    if (!lobby) return;
    if (lobby.isHost) lobby.start();
    else lobby.setPick({ ready: !lobby.mySeat()?.ready });
  }, { icon: ICONS.play, cls: 'primary wide lb-action', auto: true });
  const actionNote = h('div', { class: 'lb-note dim' });
  const go = h('div', { class: 'lb-go' },
    h('div', { class: 'lb-me' }, h('div', { class: 'lb-sec' }, 'You'), nameIn),
    h('div', { class: 'lb-paint' }, swatches),
    h('div', { class: 'lb-car-row' }, paintNote, btn(ctx, 'Garage', openGarage, { icon: ICONS.car, cls: 'small' })),
    h('div', { class: 'lb-go-foot' }, action, actionNote),
  );

  // ---- The race card
  const raceArt = h('div', { class: 'lr-art' });
  const raceName = h('div', { class: 'lr-name' });
  const raceMeta = h('div', { class: 'lr-meta' });
  const raceChips = h('div', { class: 'lr-chips' });
  const settingsBtn = btn(ctx, client.isHost ? 'Race settings' : 'View settings', () => raceSettingsScreen(ctx, client), { icon: ICONS.sliders, cls: client.isHost ? 'small' : 'small ghost' });
  const raceCard = h('div', { class: 'lb-race' },
    h('div', { class: 'lb-sec' }, svgEl(ICONS.flag), 'Race'),
    h('div', { class: 'lr-body' }, raceArt, h('div', { class: 'lr-info' }, raceName, raceMeta, raceChips)),
    h('div', { class: 'lr-foot' }, h('span', { class: 'dim' }, client.isHost ? 'You set the race.' : 'The host sets the race.'), settingsBtn),
  );
  let raceKey = '';

  // ---- The grid places
  // The host picks how the cars are parked; everyone in the room sees the same lineup.
  const lineupBox = h('div', { class: 'lb-lineup' });
  if (client.isHost) {
    lineupBox.append(segmented(ctx, LINEUPS.map((l, i) => ({ value: i, label: l.name })), client.lobby?.state.settings.lineup ?? 0, (v) => client.lobby?.setSettings({ lineup: v })));
  }
  const stageBox = h('div', { class: 'lb-stage' }, lineupBox, myCar);
  const tagLayer = h('div', { class: 'lb-tags' });
  const tags = new Map<string, TagView>();
  /** Which stage place (0 left, 2 right) each card stands over. */
  const tagPlace = new Map<string, number>();
  const kick = (seat: LobbySeat): void => {
    const close = (): void => ctx.overlay(null);
    ctx.overlay(h('div', { class: 'overlay' },
      h('div', { class: 'panel confirm' },
        h('h2', null, `Remove ${seat.name}?`),
        h('p', null, 'They leave the room and can’t come back into it. A bot takes their place.'),
        h('div', { class: 'confirm-foot' },
          btn(ctx, 'Cancel', close, { cls: 'ghost', auto: true }),
          btn(ctx, 'Remove', () => {
            close();
            client.session?.kick(seat.id);
            client.session?.note(`${seat.name} was removed from the room`);
          }, { cls: 'danger' }),
        ),
      ),
    ), close);
  };
  // Chat name colours: each player's paint, unless an earlier seat already has it (or it is too dark to read on the
  // panel); then the next free colour from a bright set, so every name in the chat differs (user).
  const CHAT_COLORS = [0xffb21a, 0x4fc3ff, 0x7dffa0, 0xff7ad9, 0xc58cff, 0xff8a4c];
  const readable = (c: number): boolean => 0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255) > 70;
  const colorOf = (peer: string): number | undefined => {
    const used: number[] = [];
    for (const seat of client.lobby?.state.seats ?? []) {
      const c = readable(seat.color) && !used.includes(seat.color) ? seat.color : CHAT_COLORS.find((x) => !used.includes(x))!;
      if (seat.id === peer) return c;
      used.push(c);
    }
    return undefined;
  };
  const chat = chatBox(ctx, client, colorOf);

  const body = h('div', { class: 'lb' },
    top,
    stageBox,
    h('div', { class: 'lb-bottom' }, chat.el, raceCard, go),
  );
  const errBox = h('div', { class: 'mp-error panel lb-error' });

  // Lobby notes ("X joined", "X is ready"), from the seat list as it changes.
  let known: Map<string, { name: string; ready: boolean }> | null = null;
  // room.note() reports a change at once, which runs render() again: update `known` first and post the notes last,
  // or each note re-posts itself (an endless loop that ran the tab out of memory when someone joined).
  const noteChanges = (seats: readonly LobbySeat[], inRace: boolean): void => {
    const room = client.session;
    if (!room) return;
    const now = new Map(seats.map((s) => [s.id, { name: s.name, ready: s.ready && !s.host }]));
    const was = known;
    known = now;
    if (!was || inRace) return;
    const notes: string[] = [];
    let joined = false;
    for (const [id, s] of now) {
      if (id === room.transport.selfId) continue;
      const before = was.get(id);
      if (!before) {
        notes.push(`${s.name} joined`);
        joined = true;
      } else if (s.ready && !before.ready) notes.push(`${s.name} is ready`);
    }
    for (const [id, s] of was) if (!now.has(id)) notes.push(`${s.name} left`);
    if (joined) ctx.audio.carSelect();
    for (const n of notes) room.note(n);
  };

  let rendering = false;
  function render(): void {
    // A change reported while drawing (a lobby note) is drawn by the render already running.
    if (rendering) return;
    rendering = true;
    try {
      draw();
    } finally {
      rendering = false;
    }
  }

  function draw(): void {
    if (client !== currentClient()) return;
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
      const final = err === 'host-left' || err === 'full' || err === 'kicked';
      errBox.replaceChildren(
        h('h3', null, err === 'host-left' ? 'Room closed' : err === 'lost' ? 'Connection lost' : err === 'kicked' ? 'Removed' : 'Could not connect'),
        h('p', null, ROOM_ERROR_TEXT[err]),
        h('div', { class: 'mp-error-btns' },
          final ? null : btn(ctx, 'Retry', () => roomScreen(ctx, client.retry()), { icon: ICONS.retry, cls: 'primary', auto: true }),
          btn(ctx, 'Back', back, { icon: ICONS.back, cls: 'ghost', auto: final }),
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
    let text: string;
    let ok = false;
    if (!client.isHost && !room?.connected && performance.now() - client.openedAt > 8000) {
      // Also covers the automatic rejoins (NetClient), which reopen the transport.
      text = `Still looking for room ${client.code}… The host must have it open. Slow joins usually mean a network is blocking the connection.`;
    } else if (client.status === 'connecting' || !room) text = `Connecting to matchmaking (${strategy})…`;
    else if (!client.isHost && !room.connected) text = `Looking for room ${client.code}…`;
    else {
      ok = true;
      text = inRace ? 'A race is running. You will be in the next one.' : seats.length < MAX_PLAYERS ? `${seats.length} of ${MAX_PLAYERS} players · bots fill the rest` : 'Room full';
    }
    status.replaceChildren(h('i', { class: 'lb-led' }), h('span', null, text));
    status.classList.toggle('ok', ok);
    if (lobby) noteChanges(seats, inRace);

    // The stage: your car in the middle, the other players and then the bots that fill the rest on either side.
    const bots = lobby ? botsFor(seats) : [];
    const others: TagData[] = [
      ...seats.filter((x) => x.id !== lobby?.selfId).map((x) => ({ key: x.id, seat: x, bot: null })),
      ...bots.map((x, i) => ({ key: `bot${i}`, seat: null, bot: x })),
    ];
    stage.setLineup(lobby?.state.settings.lineup ?? 0);
    const mine = lobby?.mySeat() ?? null;
    const p = myPick();
    stage.set(1, { carId: mine?.carId ?? p.carId, color: mySlotPreview ?? mine?.color ?? p.color, vinyl: mine?.vinyl ?? p.vinyl ?? 0, nitro: mine?.nitro ?? p.nitro ?? 0, wheels: mine?.wheels ?? p.wheels });
    myCarName.textContent = getCarDef(mine?.carId ?? p.carId).name;
    tagPlace.clear();
    [0, 2].forEach((place, k) => {
      const d = others[k];
      const c = d ? (d.seat ?? d.bot!) : null;
      stage.set(place, c ? { carId: c.carId, color: c.color, vinyl: c.vinyl ?? 0, nitro: c.nitro ?? 0, wheels: c.wheels } : null);
      if (!d) return;
      tagPlace.set(d.key, place);
      let v = tags.get(d.key);
      if (!v) {
        v = tagView(client, kick);
        tags.set(d.key, v);
        tagLayer.append(v.root);
      }
      v.update(d);
    });
    for (const [k, v] of [...tags]) {
      if (tagPlace.has(k)) continue;
      v.root.remove();
      tags.delete(k);
    }

    if (lobby) {
      const st = lobby.state.settings;
      const key = JSON.stringify(st);
      if (key !== raceKey) {
        raceKey = key;
        raceCard.style.setProperty('--tc', TRACK_COLORS[st.trackId] ?? '#ffb21a');
        raceArt.innerHTML = trackOutline(st.trackId);
        raceName.textContent = getTrackDef(st.trackId).name;
        raceMeta.textContent = `${trackKm(st.trackId)} km · ${st.laps} lap${st.laps > 1 ? 's' : ''}`;
        raceChips.replaceChildren(...settingsChips(st));
      }
      const label = action.querySelector('span:last-child')!;
      if (client.isHost) {
        label.textContent = 'Start race';
        action.disabled = !lobby.canStart();
        const waiting = seats.filter((x) => !x.host && !x.ready).map((x) => x.name);
        actionNote.textContent = inRace ? 'Race running.' : waiting.length ? `Waiting for ${waiting.join(' and ')} to get ready.` : seats.length < MAX_PLAYERS ? 'Bots fill the empty places.' : 'Everyone is ready.';
      } else {
        const ready = !!lobby.mySeat()?.ready;
        label.textContent = ready ? 'Ready ✓' : 'Ready';
        action.classList.toggle('primary', !ready);
        action.classList.toggle('is-ready', ready);
        action.disabled = inRace || !room?.connected;
        actionNote.textContent = ready ? 'Waiting for the host to start.' : 'Press Ready when you are set.';
      }
    } else {
      action.disabled = true;
    }
    chat.update();
  }
  const currentClient = (): NetClient => client;
  client.onChange = render;
  renderPaint();

  const el = h('div', { class: 'screen lobby-screen lobby-stage' },
    tagLayer,
    header(ctx, client.isHost ? 'Your room' : 'Room', back),
    body,
    errBox,
  );
  render();
  ctx.show(el, back);

  // Each frame: fit the cars into the free part of the stage and keep the cards over their cars.
  const at = { x: 0, y: 0 };
  const frame = (): void => {
    if (!el.isConnected) return;
    requestAnimationFrame(frame);
    if (el.classList.contains('screen-exit')) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const r = stageBox.getBoundingClientRect();
    if (r.height > 0 && W > 0) {
      // Room above the side cars for their cards, and under the middle car for your car's name.
      // Room above the cars for the cards (about 110 px with the car name under them) and under them for yours.
      const topEdge = r.top;
      stage.setFrame(0.02, (topEdge + 118) / H, 0.98, (r.bottom - 30) / H);
    }
    const topEdge = stageBox.getBoundingClientRect().top - 4;
    for (const [k, v] of tags) {
      const place = tagPlace.get(k)!;
      const ok = !body.hidden && stage.anchor(place, 1.55, at);
      v.root.hidden = !ok;
      if (!ok) continue;
      // Keep the card under the header and inside the window (it is 430 px wide, ~110 px tall with its car name).
      const x = Math.min(W - 222, Math.max(222, at.x));
      const y = Math.max(topEdge + 112, at.y);
      v.root.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    if (stage.anchor(1, 0, at)) {
      myCar.style.transform = `translate(${(at.x - r.left).toFixed(1)}px, 0)`;
    }
  };
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------------
// Race settings: the host edits, guests watch them live
// ---------------------------------------------------------------------------

export function raceSettingsScreen(ctx: MenuCtx, client: NetClient): void {
  const backTo = (): void => roomScreen(ctx, client);
  const host = client.isHost;
  const body = h('div', { class: 'ev-body' });
  let key = '';
  const build = (): void => {
    const lobby = client.lobby;
    if (!lobby) return;
    const st = lobby.state.settings;
    key = JSON.stringify(st);
    const set = (v: Partial<LobbySettings>): void => {
      lobby.setSettings(v);
      key = JSON.stringify(lobby.state.settings);
    };
    const timeBox = h('div');
    let refreshStage = (): void => {};
    const renderTime = (): void => {
      timeBox.replaceChildren(segmented<TimeOfDay>(ctx, [{ value: 'day', label: 'Day' }, { value: 'dusk', label: 'Dusk' }, { value: 'night', label: 'Night' }], lobby.state.settings.timeOfDay, (v) => {
        set({ timeOfDay: v });
        refreshStage();
      }));
    };
    renderTime();
    // Christmas decorations: the host's choice (user), only for tracks that have them.
    const decorOpt = evOpt('Decorations', segmented(ctx, [{ value: 1, label: 'On' }, { value: 0, label: 'Off' }], st.decor ? 1 : 0, (v) => set({ decor: v === 1 })), 'Christmas lights, lit trees and festive dressing');
    decorOpt.style.display = getTrackDef(st.trackId).theme === 'winter' ? '' : 'none';
    const stage = trackStage(ctx, st.trackId, (id) => {
      set({ trackId: id, timeOfDay: getTrackDef(id).defaultTime });
      decorOpt.style.display = getTrackDef(id).theme === 'winter' ? '' : 'none';
      renderTime();
      stage.refresh();
    }, () => [['Time', TIME_LABEL[lobby.state.settings.timeOfDay]]], true);
    refreshStage = stage.refresh;
    const opts = h('div', { class: 'rs-opts' },
      evOpt('Laps', segmented(ctx, [1, 2, 3].map((n) => ({ value: n, label: String(n) })), st.laps, (v) => set({ laps: v }))),
      evOpt('Time of day', timeBox),
      evOpt('Direction', segmented(ctx, [{ value: 0, label: 'Forward' }, { value: 1, label: 'Reverse' }], st.reversed ? 1 : 0, (v) => set({ reversed: v === 1 }))),
      evOpt('Cars', segmented(ctx, [{ value: 1, label: 'Balanced' }, { value: 0, label: 'Full stats' }], st.balanced ? 1 : 0, (v) => set({ balanced: v === 1 })), 'Balanced: every car within ~5% top speed'),
      evOpt('Catch-up items', segmented(ctx, [{ value: 0, label: 'Off' }, { value: 1, label: 'On' }], st.catchUp ? 1 : 0, (v) => set({ catchUp: v === 1 })), 'Mystery boxes: more nitro further back'),
      decorOpt,
    );
    // Guests see the host's choices, live, but can't change them.
    if (!host) {
      stage.el.inert = true;
      opts.inert = true;
    }
    const hostName = lobby.state.seats.find((s) => s.host)?.name ?? 'the host';
    body.replaceChildren(
      stage.el,
      h('div', { class: 'ev-side panel' },
        h('div', { class: 'ev-side-head' }, 'Race settings'),
        host ? '' : h('div', { class: 'rs-banner' }, svgEl(ICONS.crown), `Set by ${hostName}. Changes show up here live.`),
        opts,
        h('div', { class: 'ev-go' },
          btn(ctx, host ? 'Done' : 'Back to lobby', backTo, { icon: host ? ICONS.check : ICONS.back, cls: 'primary wide', auto: !host }),
        ),
      ),
    );
  };
  client.onChange = () => {
    if (client.errorKind() || ctx.inOnlineRace()) {
      // Errors (host left, removed) and races are handled by the lobby screen.
      if (!ctx.inOnlineRace()) backTo();
      return;
    }
    const st = client.lobby?.state.settings;
    if (st && JSON.stringify(st) !== key && !host) build();
  };
  build();
  ctx.show(h('div', { class: 'screen setup event rs-screen lobby-stage' }, header(ctx, 'Race settings', backTo), body), backTo);
}


