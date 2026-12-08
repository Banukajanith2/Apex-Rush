import { PAINTS, cleanWheels, type PlayerPick } from '@apex/shared';
import type { NetClient } from '../net/netClient';
import { playerStats } from '../net/playerStats';
import { randomName } from '../save/saveStore';
import type { MenuCtx } from './menus';
import { wornVinyl } from './paint';

/** The room this page is in, if any. Leaving the room screens closes it. */
let current: NetClient | null = null;
/** Stops the current screen's record listener. */
let unwatchStats: (() => void) | null = null;

export function currentRoom(): NetClient | null {
  return current;
}

/** This client is the page's room now (closing any other). */
export function setCurrentRoom(client: NetClient): void {
  if (current !== client) leaveCurrent();
  current = client;
  // Debug handle for tests and the console, like window.__apex.
  (window as unknown as { __apexNet: NetClient }).__apexNet = client;
}

export function leaveCurrent(): void {
  void current?.close();
  current = null;
}

/** Leave any open room (another screen took over, e.g. the main menu). */
export function closeRoom(): void {
  leaveCurrent();
}

/** Re-run `fn` whenever the player's record changes, until another multiplayer screen replaces this one. */
export function watchStats(ctx: MenuCtx, fn: () => void): void {
  unwatchStats?.();
  const st = playerStats(ctx);
  st.start();
  unwatchStats = st.subscribe(fn);
}

export function stopWatchingStats(): void {
  unwatchStats?.();
  unwatchStats = null;
}

export function playerName(ctx: MenuCtx): string {
  const s = ctx.save;
  // One name for singleplayer and multiplayer (the profile card edits the same field).
  if (!s.playerName) {
    s.playerName = randomName();
    ctx.persist();
  }
  return s.playerName;
}

/** The car and paint this player brings to a room (their garage choice). */
export function pickOf(ctx: MenuCtx): PlayerPick {
  const s = ctx.save;
  return { carId: s.selectedCar, color: PAINTS[s.carColors[s.selectedCar] ?? 0]!.hex, vinyl: wornVinyl(s, s.selectedCar), nitro: s.carNitro[s.selectedCar] ?? 0, wheels: cleanWheels(s.carWheels[s.selectedCar]), ready: false };
}

/** Keep the typed name in the save (localStorage). Empty input keeps the previous name. */
export function storeName(ctx: MenuCtx, value: string): void {
  const n = value.trim().slice(0, 16);
  if (!n || n === ctx.save.playerName) return;
  ctx.save.playerName = n;
  ctx.persist();
}
