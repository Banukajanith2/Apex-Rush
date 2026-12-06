/**
 * The player's avatar: a full-face racing helmet in three-quarter view, painted in their car's colour (shell
 * shaded from a light top to a dark chin), a smoked visor with a reflection, a white crown stripe and chin vents.
 */
let uid = 0;

function rgb(c: number): [number, number, number] {
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
}

function mix(c: number, to: number, t: number): string {
  const a = rgb(c);
  const b = rgb(to);
  const ch = (i: number): number => Math.round(a[i]! + (b[i]! - a[i]!) * t);
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`;
}

export function helmetSvg(color: number): string {
  const id = `hm${uid++}`;
  const light = mix(color, 0xffffff, 0.42);
  const base = mix(color, 0, 0);
  const dark = mix(color, 0x05080a, 0.6);
  const chin = mix(color, 0x05080a, 0.35);
  return `<svg class="helmet" viewBox="0 0 100 100" aria-hidden="true">
<defs>
<linearGradient id="${id}s" x1="0.1" y1="0" x2="0.75" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="0.42" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
<linearGradient id="${id}v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b6a7c"/><stop offset="0.45" stop-color="#101b23"/><stop offset="1" stop-color="#04070a"/></linearGradient>
<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a343b"/><stop offset="1" stop-color="#0e1418"/></linearGradient>
</defs>
<path d="M27 96 L31 80 L72 80 L77 96 Z" fill="url(#${id}c)"/>
<path d="M44 80 L58 80 L56 96 L46 96 Z" fill="#c9cfd4" opacity="0.85"/>
<path d="M20 66 C12 44 22 18 50 13 C72 10 88 24 90 44 L90 60 C90 70 84 77 74 79 L38 82 C28 82 22 76 20 66 Z" fill="url(#${id}s)"/>
<path d="M27 32 C36 20 52 14 69 15" fill="none" stroke="#f4f6f7" stroke-width="6.5" stroke-linecap="round"/>
<path d="M25 39 C33 27 48 20 66 20" fill="none" stroke="#151b20" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
<path d="M48 57 C62 58 80 57 90 54 L90 60 C90 70 84 77 74 79 L53 80 C50 72 48 64 48 57 Z" fill="${chin}"/>
<path d="M44 38 C56 31 76 30 89 36 L90 52 C80 55 62 56 48 55 C42 50 41 43 44 38 Z" fill="url(#${id}v)" stroke="#0a0e11" stroke-width="1.5"/>
<path d="M50 38 C60 34 72 33 83 35 L82 38.5 C71 36.5 61 37.5 52 41 Z" fill="#ffffff" opacity="0.4"/>
<circle cx="42" cy="51" r="4" fill="#1a2228" stroke="#56626b" stroke-width="1.2"/>
<g stroke="#0b1014" stroke-width="2.2" stroke-linecap="round" opacity="0.8"><path d="M74 64 L84 62.5"/><path d="M74 68.5 L83 67"/><path d="M75 73 L81 72"/></g>
<path d="M22 70 C28 79 36 82 74 79" fill="none" stroke="#0b0f12" stroke-width="3"/>
<ellipse cx="37" cy="25" rx="13" ry="5" transform="rotate(-28 37 25)" fill="#ffffff" opacity="0.32"/>
</svg>`;
}
