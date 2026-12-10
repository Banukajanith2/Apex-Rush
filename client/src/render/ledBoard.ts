import * as THREE from 'three';
import { canvas, finish } from './textures';

/**
 * The start/finish gantry's LED panel (user: START before the race, LAP n/N between laps, FINISH at the end; then "a
 * pixel font so it looks real"). A dot matrix showing a 5x7 bitmap font like real LED signs, each font pixel lit as a
 * 2x2 block of round LEDs, the unlit ones dark. A new text wipes in column by column.
 */
const COLS = 128;
const ROWS = 32;
const PX = 8;
const SCALE = 2;
const WIPE = 0.35;

/** 5x7 glyphs, one string of 5 bits per row ('#' lit). */
const FONT: Record<string, string[]> = {
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};

/**
 * Lit LEDs for a text: glyphs 5 wide with 1 column between, scaled, centred on the panel. Two lines with '\n' (the
 * Christmas greeting: the first line red, the second green); the mask holds the colour (1 amber, 2 red, 3 green).
 */
function raster(t: string): Uint8Array {
  const m = new Uint8Array(COLS * ROWS);
  if (!t) return m;
  const lines = t.split('\n');
  const gap = 2;
  const top = Math.floor((ROWS - (lines.length * 7 * SCALE + (lines.length - 1) * gap)) / 2);
  lines.forEach((line, li) => rasterLine(m, line, top + li * (7 * SCALE + gap), lines.length > 1 ? 2 + (li % 2) : 1));
  return m;
}

function rasterLine(m: Uint8Array, t: string, y0: number, colour: number): void {
  const glyphs = [...t.toUpperCase()].map((ch) => FONT[ch] ?? FONT[' ']!);
  const w = (glyphs.length * 6 - 1) * SCALE;
  const x0 = Math.floor((COLS - w) / 2);
  glyphs.forEach((g, k) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        if (g[r]![c] !== '#') continue;
        for (let dy = 0; dy < SCALE; dy++) {
          for (let dx = 0; dx < SCALE; dx++) {
            const x = x0 + (k * 6 + c) * SCALE + dx;
            const y = y0 + r * SCALE + dy;
            if (x >= 0 && x < COLS && y >= 0 && y < ROWS) m[y * COLS + x] = colour;
          }
        }
      }
    }
  });
}

/** LED colours by mask value: core and hot centre. */
const LED_COLOURS: [string, string][] = [['', ''], ['#ff9c12', '#ffe3a8'], ['#ff2a1a', '#ffb3a0'], ['#22e04a', '#b8ffc4']];

export interface LedBoard {
  object: THREE.Object3D;
  set(text: string): void;
  update(): void;
  dispose(): void;
}

export function ledBoard(width: number, height: number, night: boolean): LedBoard {
  const [c, g] = canvas(COLS * PX, ROWS * PX);
  const tex = finish(c, true, false);
  tex.anisotropy = 8;
  let mask: Uint8Array = new Uint8Array(COLS * ROWS);
  let text = '';
  let since = -1;
  let shown = -1;

  const draw = (upTo: number): void => {
    g.fillStyle = '#060504';
    g.fillRect(0, 0, c.width, c.height);
    const r = PX * 0.36;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const col = x <= upTo ? mask[y * COLS + x]! : 0;
        const on = col > 0;
        const cx = x * PX + PX / 2;
        const cy = y * PX + PX / 2;
        if (on) {
          g.fillStyle = LED_COLOURS[col]![0];
          g.beginPath();
          g.arc(cx, cy, r, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = LED_COLOURS[col]![1];
          g.beginPath();
          g.arc(cx - 0.6, cy - 0.6, r * 0.45, 0, Math.PI * 2);
          g.fill();
        } else {
          g.fillStyle = '#1c1309';
          g.beginPath();
          g.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    tex.needsUpdate = true;
  };

  // The panel: the LED face glows (bloom picks it up), a black housing with a lip around it.
  const grp = new THREE.Group();
  const faceGeo = new THREE.PlaneGeometry(width, height);
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1, 1, 1).multiplyScalar(night ? 1.6 : 2.2), toneMapped: false });
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = 0.13;
  const boxGeo = new THREE.BoxGeometry(width + 0.36, height + 0.36, 0.24);
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.55, metalness: 0.4 });
  const box = new THREE.Mesh(boxGeo, boxMat);
  box.castShadow = true;
  grp.add(box, face);

  // Unlit dots from the start (a blank text never triggers a redraw).
  draw(-1);
  // Wall-clock time, so a text still wipes in while the race is paused or frozen.
  const now = (): number => performance.now() / 1000;
  return {
    object: grp,
    set(t: string) {
      if (t === text) return;
      text = t;
      mask = raster(t);
      since = now();
      shown = -1;
    },
    update() {
      if (since < 0) return;
      const k = Math.min(1, (now() - since) / WIPE);
      const upTo = Math.floor(k * COLS);
      if (upTo !== shown) {
        shown = upTo;
        draw(upTo);
      }
      if (k >= 1) since = -1;
    },
    dispose() {
      tex.dispose();
      faceGeo.dispose();
      faceMat.dispose();
      boxGeo.dispose();
      boxMat.dispose();
    },
  };
}
