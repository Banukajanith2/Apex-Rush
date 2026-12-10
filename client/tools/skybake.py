"""Photo skies: a Poly Haven "pure sky" HDRI -> the sky jpg the game's photo dome draws (render/photoSky.ts).

python -I tools/skybake.py <in.hdr> <out.jpg> [width=4096] [min_elev=-8] [--flat-below DEG] [--cool AMOUNT]
Keeps the upper part of the equirect (from the zenith down to min_elev degrees under the horizon), scales it so the
bright sky (99.5th percentile of the luminance, the sun excluded) reads 0.9, clips, writes sRGB jpg (quality 88).
Prints the sun's u (0..1 across the image) and elevation: the brightest pixel (the moon at night). Put those in the
PhotoSky entry (sunU, sunElev, minElev); gain/envGain are tuned in the game.
--flat-below DEG: rows under DEG elevation become that row's median colour (blended over 3 deg): removes town glow
  on a night horizon (the mountains cover it anyway), and the sun search ignores them.
--cool AMOUNT (0..1): moves the colour towards a cold moonlit blue at the same luminance (light-pollution brown out).
--regrade: night skies. Keeps only the fine detail (stars, Milky Way: the photo divided by a ~6 deg blur of itself)
  over our own gradient (deep navy overhead to a lighter blue-grey horizon): removes town glow and colour casts.
  The sun search is skipped (the dome is turned by the game's moon/sun azimuth anyway).
"""
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hdr import read_hdr  # noqa: E402

args = sys.argv[1:]
opts = {}
for k in ('--flat-below', '--cool', '--regrade'):
    if k in args:
        i = args.index(k)
        if k == '--regrade':
            opts[k] = 1.0
            del args[i]
        else:
            opts[k] = float(args[i + 1])
            del args[i:i + 2]
src, out = args[0], args[1]
W = int(args[2]) if len(args) > 2 else 4096
MIN_ELEV = float(args[3]) if len(args) > 3 else -8.0

rgb = read_hdr(src)
h, w, _ = rgb.shape
rows = int(round(h * (90 - MIN_ELEV) / 180))
sky = rgb[:rows].copy()
if '--cool' in opts:
    a = opts['--cool']
    l0 = 0.2126 * sky[..., 0] + 0.7152 * sky[..., 1] + 0.0722 * sky[..., 2]
    tint = np.array([0.78, 0.92, 1.32], np.float32)
    tint /= 0.2126 * tint[0] + 0.7152 * tint[1] + 0.0722 * tint[2]
    sky = sky * (1 - a) + l0[..., None] * tint * a
if '--regrade' in opts:
    def blur(a, r):
        # Separable box blur x3 (close to a gaussian), wrapping across the seam.
        for _ in range(3):
            k = 2 * r + 1
            c = np.cumsum(np.concatenate([a[:, -r - 1:], a, a[:, :r]], 1), 1)
            a = (c[:, k:] - c[:, :-k]) / k
            pad = np.concatenate([a[:1].repeat(r, 0), a, a[-1:].repeat(r + 1, 0)], 0)
            c = np.cumsum(pad, 0)
            a = (c[k:] - c[:-k]) / k
        return a
    l0 = 0.2126 * sky[..., 0] + 0.7152 * sky[..., 1] + 0.0722 * sky[..., 2]
    small = l0[::4, ::4]
    bg = blur(small, max(2, int(w / 4 * 6 / 360)))
    bg = np.kron(bg, np.ones((4, 4), np.float32))[:rows, :w]
    detail = np.clip(l0 / np.maximum(bg, 1e-6), 0, 40)
    elev = 90 - (np.arange(rows) + 0.5) / h * 180
    t = np.clip(1 - elev / 60, 0, 1)[:, None, None] ** 1.6
    top = np.array([0.010, 0.016, 0.040], np.float32)
    hor = np.array([0.060, 0.075, 0.105], np.float32)
    sky = (top * (1 - t) + hor * t) * detail[..., None]
if '--flat-below' in opts:
    deg = opts['--flat-below']
    r0 = int(round((90 - deg) / 180 * h))
    ref = np.median(sky[r0 - 2:r0 + 1].reshape(-1, 3), axis=0)
    for r in range(r0 - int(3 / 180 * h), rows):
        t = np.clip((r - (r0 - 3 / 180 * h)) / (3 / 180 * h), 0, 1)
        sky[r] = sky[r] * (1 - t) + ref * t
lum = 0.2126 * sky[..., 0] + 0.7152 * sky[..., 1] + 0.0722 * sky[..., 2]

y, x = np.unravel_index(np.argmax(lum), lum.shape)
if '--regrade' in opts:
    y, x = 0, 0
sun_u = (x + 0.5) / w
sun_elev = 90 - (y + 0.5) / h * 180

# Bright sky level without the sun disc (everything within ~3 deg of the brightest pixel).
yy, xx = np.mgrid[0:rows, 0:w]
dx = np.minimum(np.abs(xx - x), w - np.abs(xx - x))
far = (dx > w * 3 / 360) | (np.abs(yy - y) > h * 3 / 180)
level = np.percentile(lum[far], 99.5) if '--regrade' not in opts else float(np.percentile(lum, 99.9))
lin = np.clip(sky * (0.9 / level), 0, 1)
srgb = np.where(lin <= 0.0031308, 12.92 * lin, 1.055 * np.power(lin, 1 / 2.4) - 0.055)

H = int(round(W * (90 - MIN_ELEV) / 360))
img = Image.fromarray((srgb * 255 + 0.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
img.save(out, quality=88, optimize=True)
print(f'{os.path.basename(out)}: {W}x{H}, {os.path.getsize(out) // 1024} kB, sunU {sun_u:.4f}, sunElev {sun_elev:.1f}, '
      f'minElev {MIN_ELEV:g}, scale {0.9 / level:.4g}')
