import * as THREE from 'three';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

const hex = (n: number): string => '#' + n.toString(16).padStart(6, '0');

function finish(c: HTMLCanvasElement, srgb = true, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Road surface: base colour, soft lane stripes, centre dashes, subtle grain. v runs along the track. */
export function roadTexture(base: number, line: number): THREE.CanvasTexture {
  const [c, g] = canvas(256, 512);
  g.fillStyle = hex(base);
  g.fillRect(0, 0, 256, 512);
  // Soft darker lanes for depth.
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.18)');
  grad.addColorStop(0.12, 'rgba(0,0,0,0)');
  grad.addColorStop(0.88, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 512);
  // Grain.
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * 0.06;
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    g.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }
  // Lane dividers (dashes) at 1/3 and 2/3.
  g.fillStyle = hex(line);
  g.globalAlpha = 0.55;
  for (const x of [256 / 3, (256 * 2) / 3]) g.fillRect(x - 2, 40, 4, 200);
  g.globalAlpha = 0.35;
  // Chevron-ish accent blocks near the edges, like painted markings.
  for (const x of [22, 256 - 30]) {
    g.fillRect(x, 300, 8, 60);
    g.fillRect(x, 400, 8, 60);
  }
  g.globalAlpha = 1;
  return finish(c);
}

/** Two-colour block curb, v along the track. */
export function curbTexture(a: number, b: number): THREE.CanvasTexture {
  const [c, g] = canvas(64, 256);
  g.fillStyle = hex(a);
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = hex(b);
  g.fillRect(0, 0, 64, 64);
  g.fillRect(0, 128, 64, 64);
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(0, 0, 6, 256);
  return finish(c);
}

/** Wall face pattern: blocky tech panels. */
export function wallTexture(base: number, accent: number): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.fillStyle = hex(base);
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = hex(accent);
  g.globalAlpha = 0.5;
  g.fillRect(8, 30, 40, 22);
  g.fillRect(72, 70, 44, 22);
  g.globalAlpha = 0.25;
  g.fillRect(0, 0, 128, 6);
  g.globalAlpha = 1;
  return finish(c);
}

/** Bright chevrons for boost pads and kicker faces (white on transparent, tinted by material). */
export function chevronTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 128);
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ffffff';
  g.lineJoin = 'miter';
  for (let i = 0; i < 2; i++) {
    const y = 20 + i * 64;
    g.beginPath();
    g.moveTo(10, y + 38);
    g.lineTo(64, y);
    g.lineTo(118, y + 38);
    g.lineTo(118, y + 56);
    g.lineTo(64, y + 18);
    g.lineTo(10, y + 56);
    g.closePath();
    g.fill();
  }
  return finish(c, false);
}

export function checkerTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(128, 32);
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 4; y++) {
      g.fillStyle = (x + y) % 2 ? '#111' : '#f5f5f5';
      g.fillRect(x * 8, y * 8, 8, 8);
    }
  }
  const t = finish(c);
  t.magFilter = THREE.NearestFilter;
  return t;
}

/** Lit windows for neon city towers (emissive map). */
export function windowTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 128);
  g.fillStyle = '#000';
  g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 128; y += 8) {
    for (let x = 4; x < 64; x += 10) {
      if (Math.random() < 0.45) {
        const r = Math.random();
        g.fillStyle = r < 0.33 ? '#ff4fd8' : r < 0.66 ? '#2af0ff' : '#ffd0ff';
        g.fillRect(x, y, 6, 4);
      }
    }
  }
  return finish(c);
}

export function softDotTexture(): THREE.CanvasTexture {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return finish(c, false, false);
}
