/** Inline SVG icon set (no emoji, no icon fonts). All use currentColor. */
const svg = (body: string, vb = '0 0 24 24'): string =>
  `<svg viewBox="${vb}" width="1em" height="1em" fill="currentColor" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  star: svg('<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>'),
  starOutline: svg('<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'),
  lock: svg('<path d="M7 10V7a5 5 0 0110 0v3h1.5a1 1 0 011 1v9a1 1 0 01-1 1h-13a1 1 0 01-1-1v-9a1 1 0 011-1H7zm2 0h6V7a3 3 0 00-6 0v3z"/>'),
  coin: svg('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/><path d="M11 8h2v8h-2z" fill="rgba(0,0,0,.28)"/>'),
  flag: svg('<path d="M5 3h2v18H5zM8 4h11l-2.5 4L19 12H8z"/>'),
  play: svg('<path d="M7 4.5v15l13-7.5z"/>'),
  back: svg('<path d="M15.5 4L7.5 12l8 8 1.5-1.5L10.5 12 17 5.5z"/>'),
  gear: svg('<path d="M19.4 13a7.5 7.5 0 000-2l2-1.6-2-3.4-2.4.9a7.6 7.6 0 00-1.7-1L15 3h-4l-.4 2.6a7.6 7.6 0 00-1.7 1l-2.4-.9-2 3.4L6.6 11a7.5 7.5 0 000 2l-2 1.6 2 3.4 2.4-.9c.5.4 1.1.7 1.7 1L11 21h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4.9 2-3.4zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" transform="translate(-1 0)"/>'),
  clock: svg('<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 10.4l3.6 2.1-1 1.7L11 13V6h2z"/>'),
  car: svg('<path d="M5 11l1.6-4.2A2 2 0 018.5 5.5h7a2 2 0 011.9 1.3L19 11h.5a1.5 1.5 0 011.5 1.5V17h-2v1.5a1.5 1.5 0 01-3 0V17H8v1.5a1.5 1.5 0 01-3 0V17H3v-4.5A1.5 1.5 0 014.5 11zm2.2 0h9.6l-1.2-3.3a.5.5 0 00-.5-.3H8.9a.5.5 0 00-.5.3zM6.5 15a1.3 1.3 0 100-2.6 1.3 1.3 0 000 2.6zm11 0a1.3 1.3 0 100-2.6 1.3 1.3 0 000 2.6z"/>'),
  trophy: svg('<path d="M7 3h10v2h3v3a4 4 0 01-4 4h-.3A5 5 0 0113 14.9V18h3v3H8v-3h3v-3.1A5 5 0 018.3 12H8a4 4 0 01-4-4V5h3zm0 4H6v1a2 2 0 001 1.7zm10 0v2.7A2 2 0 0018 8V7z"/>'),
  ghost: svg('<path d="M12 2a8 8 0 018 8v11l-2.7-2-2.6 2-2.7-2-2.6 2-2.7-2L4 21V10a8 8 0 018-8zm-3 7.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/>'),
  bolt: svg('<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>'),
  skull: svg('<path d="M12 2a9 9 0 00-9 9c0 3 1.5 5.3 3.5 6.6V21h3v-2h1v2h3v-2h1v2h3v-3.4c2-1.3 3.5-3.6 3.5-6.6a9 9 0 00-9-9zm-3.5 8a2 2 0 110 4 2 2 0 010-4zm7 0a2 2 0 110 4 2 2 0 010-4z"/>'),
  up: svg('<path d="M12 4l7 8h-4.5v8h-5v-8H5z"/>'),
  check: svg('<path d="M9.5 16.2L5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z"/>'),
  retry: svg('<path d="M12 5V2L7 6.5 12 11V8a5 5 0 11-5 5H5a7 7 0 107-8z"/>'),
  menu: svg('<path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>'),
  next: svg('<path d="M8.5 4L7 5.5l6.5 6.5L7 18.5 8.5 20l8-8z"/>'),
  sound: svg('<path d="M4 9h4l5-4v14l-5-4H4zm12.5-1.5a6 6 0 010 9l-1.4-1.4a4 4 0 000-6.2z"/>'),
} as const;
