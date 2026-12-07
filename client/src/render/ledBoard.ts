import * as THREE from 'three';
import { canvas, finish } from './textures';

/**
 * The start/finish gantry's LED panel (user: START before the race, LAP n/N between laps, FINISH at the end). A dot
 * matrix: the text is rasterised at one pixel per LED, then every LED is drawn as a round dot, lit amber or dark. A new
 * text wipes in column by column.
 */
const COLS = 128;
const ROWS = 32;
const PX = 8;
const WIPE = 0.35;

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
  const [, mg] = canvas(COLS, ROWS);
  let mask: Uint8Array = new Uint8Array(COLS * ROWS);
  let text = '';
  let since = -1;
  let shown = -1;

  const raster = (t: string): Uint8Array => {
    mg.clearRect(0, 0, COLS, ROWS);
    mg.fillStyle = '#fff';
    mg.textAlign = 'center';
    mg.textBaseline = 'middle';
    let size = 27;
    mg.font = `700 ${size}px "Barlow Condensed", Arial Narrow, sans-serif`;
    while (size > 12 && mg.measureText(t).width > COLS - 8) {
      size--;
      mg.font = `700 ${size}px "Barlow Condensed", Arial Narrow, sans-serif`;
    }
    mg.fillText(t, COLS / 2, ROWS / 2 + 1);
    const d = mg.getImageData(0, 0, COLS, ROWS).data;
    const m = new Uint8Array(COLS * ROWS);
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3]! > 110 ? 1 : 0;
    return m;
  };

  const draw = (upTo: number): void => {
    g.fillStyle = '#060504';
    g.fillRect(0, 0, c.width, c.height);
    const r = PX * 0.36;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const on = x <= upTo && mask[y * COLS + x] === 1;
        const cx = x * PX + PX / 2;
        const cy = y * PX + PX / 2;
        if (on) {
          g.fillStyle = '#ff9c12';
          g.beginPath();
          g.arc(cx, cy, r, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#ffe3a8';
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
