import { account, type SaveSummary, type SignInResult } from '../net/account';
import { h } from './dom';
import { btn, type MenuCtx } from './menus';

/** Google's "G" (their sign-in button guidelines ask for it on a white button). */
const G_LOGO =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

const STATE_TEXT = { idle: '', saving: 'Saving…', saved: 'Progress saved to your account', waiting: 'Not saved yet · retrying' } as const;

/**
 * Profile: sign in with Google to keep the progress and the ranked record in the account (net/account.ts), or the
 * signed-in account with its save state and Sign out. `rerender` redraws the profile (the save may have changed).
 */
export function accountBox(ctx: MenuCtx, rerender: () => void, compact = false): HTMLElement | null {
  const acc = account(ctx);
  if (!acc.available) return null;
  const info = acc.info;
  const msg = h('div', { class: 'pf-acc-msg' });

  if (!info) {
    const label = h('span', null, 'Sign in with Google');
    const b = h('button', { class: 'g-btn', 'data-nav': true }, h('span', { class: 'g-logo', html: G_LOGO }), label) as HTMLButtonElement;
    b.addEventListener('click', () => {
      if (b.disabled) return;
      ctx.audio.click();
      b.disabled = true;
      label.textContent = 'Waiting for Google…';
      msg.textContent = '';
      void acc.signIn().then((r) => {
        b.disabled = false;
        label.textContent = 'Sign in with Google';
        handle(ctx, r, msg, rerender);
      });
    });
    return h('div', { class: `pf-account${compact ? ' compact' : ''}` },
      compact ? null : h('p', { class: 'dim' }, 'Keep your progress and ranked record in your Google account, and play on any device.'),
      b,
      msg,
    );
  }

  const state = h('small', { class: `pf-acc-state ${acc.state}` }, STATE_TEXT[acc.state]);
  const off = acc.subscribe(() => {
    if (!state.isConnected) {
      off();
      return;
    }
    state.className = `pf-acc-state ${acc.state}`;
    state.textContent = STATE_TEXT[acc.state];
  });
  const out = btn(ctx, 'Sign out', () => {
    const close = (): void => {
      ctx.overlay(null);
      out.focus();
    };
    ctx.overlay(h('div', { class: 'overlay' },
      h('div', { class: 'panel confirm' },
        h('h2', null, 'Sign out?'),
        h('p', null, 'Your progress and ranked record stay safe in your Google account. This device starts a new game until you sign in again.'),
        h('div', { class: 'confirm-foot' },
          btn(ctx, 'Cancel', close, { cls: 'ghost', auto: true }),
          btn(ctx, 'Sign out', () => {
            ctx.overlay(null);
            out.disabled = true;
            msg.textContent = 'Saving and signing out…';
            void acc.signOut().then((r) => {
              out.disabled = false;
              if (r.ok) rerender();
              else msg.textContent = r.message;
            });
          }, { cls: 'danger' }),
        ),
      ),
    ), close);
  }, { cls: 'ghost small' });
  return h('div', { class: `pf-account in${compact ? ' compact' : ''}` },
    h('div', { class: 'pf-acc-row' },
      h('span', { class: 'g-logo', html: G_LOGO }),
      h('div', { class: 'pf-acc-who' }, h('b', { title: info.email }, info.email || 'Google account'), state),
      out,
    ),
    msg,
  );
}

function handle(ctx: MenuCtx, r: SignInResult, msg: HTMLElement, rerender: () => void): void {
  switch (r.kind) {
    case 'linked':
      rerender();
      break;
    case 'cancelled':
      break;
    case 'error':
      msg.textContent = r.message;
      break;
    case 'choose':
      chooseDialog(ctx, r, rerender);
      break;
  }
}

function summaryCard(ctx: MenuCtx, title: string, s: SaveSummary, onPick: () => void, auto: boolean): HTMLElement {
  const b = h('button', { class: 'acc-pick', 'data-nav': true, 'data-autofocus': auto },
    h('h3', null, title),
    h('div', { class: 'acc-lv' }, h('small', null, 'Level'), h('b', null, String(s.level))),
    h('ul', null,
      h('li', null, h('b', null, s.coins.toLocaleString()), ' coins'),
      h('li', null, h('b', null, String(s.cars)), s.cars === 1 ? ' car' : ' cars'),
      h('li', null, h('b', null, String(s.stars)), ' stars'),
      h('li', null, h('b', null, String(s.races)), ' races'),
    ),
    h('span', { class: 'acc-use' }, 'Keep this'),
  );
  b.addEventListener('click', () => {
    ctx.audio.click();
    onPick();
  });
  return b;
}

/** The Google account was already used on another device: keep its progress or this device's (the other is replaced). */
function chooseDialog(ctx: MenuCtx, r: Extract<SignInResult, { kind: 'choose' }>, rerender: () => void): void {
  let done = false;
  const pick = (fn: () => void | Promise<void>): void => {
    if (done) return;
    done = true;
    void Promise.resolve(fn()).then(() => {
      ctx.overlay(null);
      rerender();
    });
  };
  ctx.overlay(h('div', { class: 'overlay' },
    h('div', { class: 'panel confirm acc-choose' },
      h('h2', null, 'Which progress?'),
      h('p', null, 'This Google account already has saved progress. Pick the one to keep; the other one is replaced.'),
      h('div', { class: 'acc-picks' },
        summaryCard(ctx, 'Google account', r.cloud, () => pick(r.useCloud), true),
        summaryCard(ctx, 'This device', r.device, () => pick(r.keepDevice), false),
      ),
      h('p', { class: 'dim' }, "Your ranked record is the Google account's either way."),
    ),
  ), () => {
    /* A choice is needed: Esc does nothing here. */
  });
}
