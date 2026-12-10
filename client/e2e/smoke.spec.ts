import { expect, test, type Page } from '@playwright/test';

// Smoke test: the game loads, the title screen opens the menu, a quick race starts, reaches the
// results screen and pays coins, with no console errors. Headless runs on SwiftShader at a few fps,
// so the race is ended with the session's forceFinish() instead of being driven.

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[console] ${m.text()}`);
  });
  return errors;
}

test('title screen, menu, quick race, results', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');

  // Title screen: wait for the loading bar (it also builds the 3 menu maps: slow on SwiftShader), then any key opens the menu.
  await expect(page.locator('.mm-press')).toContainText('Press any key', { timeout: 150_000 });
  await page.keyboard.press('Space');
  const quick = page.locator('.mm-item', { hasText: 'Quick Race' });
  await expect(quick).toBeVisible();

  await quick.click();
  await page.getByRole('button', { name: 'Race' }).click();
  await page.waitForFunction(() => (window as unknown as { __apex: { race: unknown } }).__apex.race !== null);
  // The HUD panels stay hidden through the countdown (they unroll at GO), so only check that the HUD is built.
  await expect(page.locator('.hud-pos-n')).toBeAttached();

  const coinsBefore = await page.evaluate(() => (window as unknown as { __apex: { save: { coins: number } } }).__apex.save.coins);
  await page.evaluate(() => (window as unknown as { __apex: { race: { rc: { session: { forceFinish(): void } } } } }).__apex.race.rc.session.forceFinish());
  await expect(page.locator('.standings')).toBeVisible({ timeout: 30_000 });
  const coinsAfter = await page.evaluate(() => (window as unknown as { __apex: { save: { coins: number } } }).__apex.save.coins);
  expect(coinsAfter).toBeGreaterThan(coinsBefore);

  expect(errors).toEqual([]);
});
