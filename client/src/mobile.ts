/**
 * Phones and tablets don't get the game: it needs a keyboard and a desktop GPU. Checked before the game bundle loads.
 * - The UA names a phone/tablet (iPhone, iPad, Android, ...), or Chromium's client hints say mobile.
 * - iPadOS Safari claims to be a Mac: a "Macintosh" with a touch screen is an iPad.
 * - Anything else with touch and no precise pointer at all (no mouse or trackpad) is treated the same way.
 * Touch-screen laptops have a trackpad (`any-pointer: fine`), so they still play.
 */
export function isMobileDevice(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (nav.userAgentData?.mobile) return true;
  const ua = nav.userAgent;
  if (/iPhone|iPad|iPod|Android|Mobile|Silk|Kindle|BlackBerry|Opera Mini|IEMobile/i.test(ua)) return true;
  if (/Macintosh/.test(ua) && nav.maxTouchPoints > 1) return true;
  return nav.maxTouchPoints > 0 && !matchMedia('(any-pointer: fine)').matches;
}

/** What phones see instead of the game: the logo and where to play. */
export function showMobileNotice(ui: HTMLElement): void {
  document.body.classList.add('mobile-block');
  ui.innerHTML = `
    <div class="mb-screen">
      <div class="logo mb-logo"><span class="logo-a">Apex</span><span class="logo-b">Rush</span></div>
      <p class="mb-play">Play on PC or Browser</p>
    </div>`;
}
