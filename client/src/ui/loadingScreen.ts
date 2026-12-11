import { h } from './dom';

/** Race shots (no HUD) in public/img/loading/: one is picked at random for each loading screen. */
const SHOTS = 14;

/** Helpful tips, one picked at random. Keys are written as <kbd> chips. */
const TIPS: string[] = [
  'Hold <kbd>Space</kbd> through a bend to drift. When the drift ends, its time pays into your nitro bar.',
  'Tuck in behind a car to slipstream. Pull out beside it as the bar fills and you get a slingshot.',
  'Overtakes, close passes and bumps all add nitro. Fire it with <kbd>Shift</kbd> on the straights.',
  'Brake before the tight bends: a fast, steep hit on the barrier is a crash that costs most of your speed.',
  'Side kickers and nitro bottles sit off the racing line. The risky route often pays.',
];

let nextShot = Math.floor(Math.random() * SHOTS);

export function shotUrl(i: number): string {
  return `${import.meta.env.BASE_URL}img/loading/shot-${String(i + 1).padStart(2, '0')}.jpg`;
}

/** Starts downloading the next loading screen's picture, so it is there when a race starts. */
export function preloadLoadingShot(): void {
  const img = new Image();
  img.src = shotUrl(nextShot);
}

export interface LoadingScreen {
  readonly root: HTMLElement;
  /** 0..1 and a short line under the bar ("Downloading the track", "Building the track"...). */
  progress(p: number, stage: string): void;
  /** Fades out and removes itself. */
  close(): Promise<void>;
  /** Removes it at once. */
  remove(): void;
}

/**
 * The full-screen card shown between "Start race" and the countdown: a random race shot that slowly zooms, the logo,
 * the track and mode, a random tip, and a bar with the percentage and the current stage.
 */
export function loadingScreen(parent: HTMLElement, title: string, subtitle: string): LoadingScreen {
  const shot = nextShot;
  nextShot = (shot + 1 + Math.floor(Math.random() * (SHOTS - 1))) % SHOTS;
  const pct = h('span', { class: 'ld-pct' }, '0%');
  const stage = h('span', { class: 'ld-stage' }, 'Loading');
  const fill = h('div', { class: 'ld-fill' });
  const tip = h('p', { class: 'ld-tip-text' });
  tip.innerHTML = TIPS[Math.floor(Math.random() * TIPS.length)]!;
  const pic = h('div', { class: 'ld-shot' });
  pic.style.backgroundImage = `url("${shotUrl(shot)}")`;
  const root = h('div', { class: 'loading-screen' },
    pic,
    h('div', { class: 'ld-shade' }),
    h('div', { class: 'logo ld-logo' }, h('span', { class: 'logo-a' }, 'Apex'), h('span', { class: 'logo-b' }, 'Rush')),
    h('div', { class: 'ld-foot' },
      h('div', { class: 'ld-tip' }, h('span', { class: 'ld-tip-head' }, 'Tip'), tip),
      h('div', { class: 'ld-info' },
        h('div', { class: 'ld-race' }, h('span', { class: 'ld-title' }, title), h('span', { class: 'ld-sub' }, subtitle)),
        h('div', { class: 'ld-status' }, stage, pct),
        h('div', { class: 'ld-bar' }, fill),
      ),
    ),
  );
  parent.append(root);
  preloadLoadingShot();
  let shown = 0;
  return {
    root,
    progress(p, text) {
      // Never goes backwards (stages report their own ranges).
      shown = Math.max(shown, Math.min(1, p));
      fill.style.transform = `scaleX(${shown})`;
      pct.textContent = `${Math.round(shown * 100)}%`;
      stage.textContent = text;
      root.classList.toggle('ready', shown >= 1 && text === 'Ready');
    },
    close() {
      root.classList.add('out');
      return new Promise((res) => setTimeout(() => {
        root.remove();
        res();
      }, 450));
    },
    remove() {
      root.remove();
    },
  };
}
