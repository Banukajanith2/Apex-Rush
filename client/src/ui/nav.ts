/**
 * Spatial keyboard navigation for menus: arrow keys move focus to the nearest
 * `[data-nav]` element in that direction inside the top-most active layer.
 */
export class MenuNav {
  enabled = true;
  /** Returns the element to search within (top-most overlay or screen). */
  constructor(private readonly scope: () => HTMLElement | null, private readonly onMove: () => void) {
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  private items(): HTMLElement[] {
    const root = this.scope();
    if (!root) return [];
    return [...root.querySelectorAll<HTMLElement>('[data-nav]')].filter((el) => !(el as HTMLButtonElement).disabled && el.offsetParent !== null);
  }

  focusFirst(): void {
    const root = this.scope();
    const pref = root?.querySelector<HTMLElement>('[data-autofocus]');
    (pref ?? this.items()[0])?.focus({ preventScroll: false });
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.enabled) return;
    const dirs: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const d = dirs[e.code];
    if (!d) return;
    const tag = (document.activeElement as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return;
    const items = this.items();
    if (!items.length) return;
    e.preventDefault();
    const cur = document.activeElement as HTMLElement | null;
    if (!cur || !items.includes(cur)) {
      items[0]!.focus();
      this.onMove();
      return;
    }
    const a = cur.getBoundingClientRect();
    const ax = a.left + a.width / 2;
    const ay = a.top + a.height / 2;
    let best: HTMLElement | null = null;
    let bestScore = Infinity;
    for (const el of items) {
      if (el === cur) continue;
      const b = el.getBoundingClientRect();
      const dx = b.left + b.width / 2 - ax;
      const dy = b.top + b.height / 2 - ay;
      const along = dx * d[0] + dy * d[1];
      if (along <= 4) continue;
      const across = Math.abs(dx * d[1]) + Math.abs(dy * d[0]);
      const score = along + across * 2.5;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (best) {
      best.focus();
      best.scrollIntoView({ block: 'nearest' });
      this.onMove();
    }
  }
}
