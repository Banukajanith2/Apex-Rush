import { AVATAR_COUNT } from '@apex/shared';

/**
 * The player's profile picture: one of the driver portraits (supplied by the user, cut out, cropped to helmet and
 * collar with the bottom faded, 512 px WebP in public/img) over the shared studio backdrop.
 */
export function avatarHtml(i: number): string {
  const n = Number.isInteger(i) && i >= 0 && i < AVATAR_COUNT ? i : 0;
  const base = import.meta.env.BASE_URL;
  return `<span class="avatar" style="background-image:url(${base}img/driver-bg.webp)"><img src="${base}img/driver-${n + 1}.webp" alt="" draggable="false"></span>`;
}
