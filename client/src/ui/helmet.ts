/**
 * The player's profile picture: a racing driver portrait (supplied by the user, cropped to helmet and collar and
 * converted to a 512 px WebP in public/img).
 */
export function avatarHtml(): string {
  return `<img class="avatar" src="${import.meta.env.BASE_URL}img/driver.webp" alt="" draggable="false">`;
}
