import { AVATAR_ACCOUNT, AVATAR_COUNT } from '@apex/shared';

/** The signed-in Google account's picture (set by net/account.ts), or null when signed out. */
let accountPhoto: string | null = null;

export function setAccountPhoto(url: string | null): void {
  accountPhoto = url;
}

export function hasAccountPhoto(): boolean {
  return accountPhoto !== null;
}

/**
 * The player's profile picture: one of the driver portraits (supplied by the user, cut out, cropped to helmet and
 * collar with the bottom faded, 512 px WebP in public/img) over the shared studio backdrop, or the Google account's
 * picture (AVATAR_ACCOUNT, only while signed in; driver 1 otherwise).
 */
export function avatarHtml(i: number, photo: string | null = accountPhoto): string {
  const base = import.meta.env.BASE_URL;
  if (i === AVATAR_ACCOUNT && photo) {
    // Google's image host refuses some requests that carry a referrer: send none.
    return `<span class="avatar photo"><img src="${encodeURI(photo)}" alt="" draggable="false" referrerpolicy="no-referrer"></span>`;
  }
  const n = Number.isInteger(i) && i >= 0 && i < AVATAR_COUNT ? i : 0;
  return `<span class="avatar" style="background-image:url(${base}img/driver-bg.webp)"><img src="${base}img/driver-${n + 1}.webp" alt="" draggable="false"></span>`;
}
