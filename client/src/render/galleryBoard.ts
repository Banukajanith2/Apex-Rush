import * as THREE from 'three';
import type { SkyStyle } from './themes';
import { envTexture, envUrl } from './envPack';

/**
 * The billboard over the gallery's entrance (user, 2026-12-10): "Solo Billboard" by Sivert K (Sketchfab, CC-BY, see
 * CREDITS.md), only its board, rail and three lamps (the posts are dropped), baked by scratch `bbtools/bake.py` into
 * public/env/winter/billboard*. Its printed logo was a real drink brand: the face has its own picture (the model's
 * yellow grunge with the logo columns rebuilt from the clean sides) with our own lettering drawn on top.
 * Model frame: x across (11 m), y up from the board's bottom edge, z towards the viewer (board back at z 0).
 * The lamps are off by day, at half at dusk and full at night (user), and throw light up the face.
 */

interface Part {
  pos: number[];
  nrm: number[];
  uv: number[];
}
interface BoardFile {
  body: Part;
  face: Part;
  faceBottom: number;
  faceTop: number;
}

let file: Promise<BoardFile> | null = null;
function boardFile(): Promise<BoardFile> {
  file ??= fetch(envUrl('winter/billboard.json')).then((r) => r.json() as Promise<BoardFile>);
  return file;
}
/** Start the download early (the loading screen). */
export function preloadBoard(): void {
  void boardFile();
}

function geometry(p: Part): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
  return g;
}

/** The face: the cleaned grunge picture with our painted lettering, a little worn. */
function faceTexture(lines: [string, string]): THREE.CanvasTexture {
  const W = 1024, H = 436;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#c99a1c';
  g.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const text = document.createElement('canvas');
  text.width = W;
  text.height = H;
  const draw = (img: HTMLImageElement | null): void => {
    if (img) g.drawImage(img, 0, 0, W, H);
    const t = text.getContext('2d')!;
    t.clearRect(0, 0, W, H);
    t.textAlign = 'center';
    t.textBaseline = 'middle';
    t.fillStyle = '#a9231c';
    t.font = 'italic 800 64px "Barlow Condensed", "Arial Narrow", sans-serif';
    t.fillText(lines[0], W / 2, H * 0.27);
    let px = 150;
    t.font = `italic 800 ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    const w = t.measureText(lines[1]).width;
    if (w > W * 0.9) {
      px = Math.floor((px * W * 0.9) / w);
      t.font = `italic 800 ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    }
    t.fillText(lines[1], W / 2, H * 0.62);
    // A thin underline swoosh.
    t.strokeStyle = '#a9231c';
    t.lineWidth = 9;
    t.lineCap = 'round';
    t.beginPath();
    t.moveTo(W * 0.14, H * 0.84);
    t.quadraticCurveTo(W * 0.5, H * 0.92, W * 0.86, H * 0.8);
    t.stroke();
    // Worn paint: holes in the lettering where the grunge shows through.
    t.globalCompositeOperation = 'destination-out';
    let seed = 7;
    const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) {
      t.globalAlpha = 0.3 + rnd() * 0.7;
      const r = 0.8 + rnd() * rnd() * 7;
      t.beginPath();
      t.arc(rnd() * W, rnd() * H, r, 0, Math.PI * 2);
      t.fill();
    }
    t.globalAlpha = 1;
    t.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.9;
    g.drawImage(text, 0, 0);
    g.globalAlpha = 1;
    tex.needsUpdate = true;
  };
  draw(null);
  const img = new Image();
  img.onload = () => {
    void document.fonts.load('italic 800 60px "Barlow Condensed"').then(() => draw(img));
  };
  img.src = envUrl('winter/billboard-face.jpg');
  return tex;
}

/** Light from a lamp below: brightest at the bottom edge, fading up and to the sides. */
function upWashTexture(): THREE.DataTexture {
  const S = 64;
  const data = new Uint8Array(S * S * 4);
  for (let j = 0; j < S; j++) {
    const v = j / (S - 1); // 0 = bottom
    const up = Math.pow(1 - v, 1.4);
    for (let i = 0; i < S; i++) {
      const u = (i / (S - 1)) * 2 - 1;
      const k = Math.round(255 * up * Math.pow(Math.cos((u * Math.PI) / 2), 2));
      data.set([k, k, k, 255], (j * S + i) * 4);
    }
  }
  const t = new THREE.DataTexture(data, S, S);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export interface Board {
  dispose(): void;
}

/** Adds the board under `parent` (placed by the caller at the board's back-bottom centre); returns a disposer. */
export function buildBoard(parent: THREE.Object3D, sky: SkyStyle, lines: [string, string]): Board {
  const night = sky.lampsOn && !sky.sky;
  const dusk = sky.lampsOn && !!sky.sky;
  const level = night ? 1 : dusk ? 0.5 : 0;
  const disp: { dispose(): void }[] = [];
  let alive = true;
  const bodyMat = new THREE.MeshStandardMaterial({
    map: envTexture('winter/billboard-c.jpg'),
    normalMap: envTexture('winter/billboard-n.jpg'),
    roughnessMap: envTexture('winter/billboard-r.jpg'),
    metalnessMap: envTexture('winter/billboard-r.jpg'),
    emissiveMap: envTexture('winter/billboard-e.jpg'),
    emissive: new THREE.Color(1, 0.92, 0.75).multiplyScalar(level * 6),
    side: THREE.DoubleSide,
  });
  const faceTex = faceTexture(lines);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.85, metalness: 0 });
  disp.push(bodyMat, faceTex, faceMat);
  void boardFile().then((f) => {
    if (!alive) return;
    const body = new THREE.Mesh(geometry(f.body), bodyMat);
    const face = new THREE.Mesh(geometry(f.face), faceMat);
    body.castShadow = face.castShadow = true;
    body.receiveShadow = face.receiveShadow = true;
    parent.add(body, face);
    disp.push(body.geometry, face.geometry);
    if (level > 0) {
      // The three lamps' light on the face: one soft upward wash each, overlapping (lamps at x -4.3, 0, 4.3).
      const wt = upWashTexture();
      const h = f.faceTop - f.faceBottom;
      const wg = new THREE.PlaneGeometry(5.2, h).translate(0, f.faceBottom + h / 2, 0.012);
      const wm = new THREE.MeshBasicMaterial({ map: wt, color: new THREE.Color(1, 0.86, 0.6).multiplyScalar(1.15 * level), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      for (const x of [-4.1, 0, 4.1]) {
        const m = new THREE.Mesh(wg, wm);
        m.position.x = x;
        m.renderOrder = 1;
        parent.add(m);
      }
      disp.push(wt, wg, wm);
    }
  });
  return {
    dispose() {
      alive = false;
      for (const d of disp) d.dispose();
    },
  };
}
