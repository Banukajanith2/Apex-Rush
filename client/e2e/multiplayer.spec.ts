import { expect, test, type Browser, type Page } from '@playwright/test';

// Multiplayer end to end: three browser contexts (host + two guests) meet in a room over real signaling, pick cars,
// ready up, race one lap with the autopilot driving, and must all show the same results.
//
// Needs the internet (signaling goes through Firebase by default; MP_SIGNALING=nostr switches it) and a real GPU:
// three pages on SwiftShader starve each other and never get through the race. Run with `npm run e2e:mp`.

const SIGNALING = process.env.MP_SIGNALING ? `&signaling=${process.env.MP_SIGNALING}` : '';

test.use({
  launchOptions: {
    args: [
      '--ignore-gpu-blocklist',
      '--use-angle=d3d11',
      '--force_high_performance_gpu',
      '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
    ],
  },
});
test.setTimeout(6 * 60_000);

interface Player {
  page: Page;
  errors: string[];
}

async function player(browser: Browser): Promise<Player> {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
  page.on('console', (m) => {
    // A dead public relay is not our bug (only on the Nostr strategy).
    if (m.type() === 'error' && !/relay|websocket/i.test(m.text())) errors.push(`[console] ${m.text()}`);
  });
  return { page, errors };
}

async function setName(page: Page, name: string): Promise<void> {
  const input = page.locator('.text-input').first();
  await input.fill(name);
  await input.dispatchEvent('change');
}

const standings = async (page: Page): Promise<string> => (await page.locator('.standings').innerText({ timeout: 300_000 })).replace(/\s+/g, ' ');

test('three players race and every screen shows the same results', async ({ browser }) => {
  const [host, g1, g2] = [await player(browser), await player(browser), await player(browser)];

  // Host: title screen, Multiplayer, create a room, 1 lap.
  const H = host.page;
  await H.goto(`/?autopilot${SIGNALING}`);
  await expect(H.locator('.mm-press')).toContainText('Press any key', { timeout: 60_000 });
  await H.keyboard.press('Space');
  await H.locator('.mm-item', { hasText: 'Multiplayer' }).click();
  await setName(H, 'Hana');
  await H.getByRole('button', { name: 'Create room' }).click();
  await expect(H.locator('.lb-status.ok')).toBeVisible({ timeout: 30_000 });
  const code = (await H.locator('.lb-code-txt').innerText()).trim();
  expect(code).toMatch(/^[A-Z0-9]{4}$/);
  // Laps live on the Race settings screen (host only).
  await H.getByRole('button', { name: 'Race settings' }).click();
  await H.locator('.rs-opts .seg-item', { hasText: /^1$/ }).click();
  // MP_TRACK="Frostpeak Pass" races another track (the tile with that name).
  if (process.env.MP_TRACK) await H.locator('.ev-tile', { hasText: process.env.MP_TRACK }).click();
  await H.getByRole('button', { name: 'Done' }).click();

  // Guests: one by invite link, one by typing the code.
  await g1.page.goto(`/?room=${code}&autopilot${SIGNALING}`, { waitUntil: 'domcontentloaded' });
  await setName(g1.page, 'Gus');
  await g1.page.getByRole('button', { name: 'Join' }).click({ timeout: 60_000 });

  await g2.page.goto(`/?autopilot${SIGNALING}`, { waitUntil: 'domcontentloaded' });
  await expect(g2.page.locator('.mm-press')).toContainText('Press any key', { timeout: 60_000 });
  await g2.page.keyboard.press('Space');
  await g2.page.locator('.mm-item', { hasText: 'Multiplayer' }).click();
  await setName(g2.page, 'Ivy');
  await g2.page.locator('.text-input').nth(1).fill(code);
  await g2.page.getByRole('button', { name: 'Join' }).click();

  // Everyone sees the two other players' cards over their cars (no bots left); the guests ready up; the host starts.
  const others = (p: Page) => p.locator('.lb-tag:not(.bot):not([hidden])');
  for (const p of [H, g1.page, g2.page]) await expect(others(p)).toHaveCount(2, { timeout: 60_000 });
  await expect(H.locator('.lb-tag.bot')).toHaveCount(0);
  await g1.page.locator('.lb-action').click();
  await g2.page.locator('.lb-action').click();
  const start = H.getByRole('button', { name: 'Start race' });
  await expect(start).toBeEnabled({ timeout: 15_000 });
  await start.click();

  // The race runs on every client; the results must agree, name for name and time for time.
  for (const p of [H, g1.page, g2.page]) await p.waitForFunction(() => (window as unknown as { __apex: { race: unknown } }).__apex.race, null, { timeout: 15_000 });
  const [rh, r1, r2] = await Promise.all([standings(H), standings(g1.page), standings(g2.page)]);
  for (const name of ['Hana', 'Gus', 'Ivy']) expect(rh).toContain(name.toUpperCase()); // the results screen upper-cases names
  expect(r1).toBe(rh);
  expect(r2).toBe(rh);

  // A ranked race (three humans): everyone's record counts it, 1st and 2nd are paid, 3rd gets no coins.
  // Then the room survives the race.
  type Rec = { coins: number; mp: { stats: { races: number; first: number; second: number; third: number; points: number } } };
  for (const p of [H, g1.page, g2.page]) {
    const s = await p.evaluate(() => {
      const save = (window as unknown as { __apex: { save: Rec } }).__apex.save;
      return { coins: save.coins, ...save.mp.stats };
    });
    expect(s.races).toBe(1);
    expect(s.first + s.second + s.third).toBe(1);
    expect(s.points).toBe(s.first);
    if (s.third) expect(s.coins).toBe(0);
    else expect(s.coins).toBeGreaterThan(0);
    await p.getByRole('button', { name: 'Back to lobby' }).click();
  }
  // With online records configured, each player's result reaches the database (one write per race, >= 45 s apart).
  for (const p of [H, g1.page, g2.page]) {
    await p.waitForFunction(() => (window as unknown as { __apex: { save: { mp: { pending: unknown[]; uid: string | null } } } }).__apex.save.mp.pending.length === 0, null, { timeout: 90_000 });
  }
  // Back in the lobby, the host's cards show both guests' ranks.
  await expect(H.locator('.lb-tag .seat-rank:not(.unknown)')).toHaveCount(2, { timeout: 10_000 });
  await expect(others(H)).toHaveCount(2);

  expect([...host.errors, ...g1.errors, ...g2.errors]).toEqual([]);
});
