"""Shop interiors for Downtown: Poly Haven interior HDRIs (CC0) tone-mapped to LDR equirect strips.

python -I tools/roomtex.py <hdr folder> <out folder>
Writes <out>/rooms.jpg: one 512 x 256 equirect per interior, stacked top to bottom in ROOMS order (forward = the
image centre). The game's shop-window shader reprojects it as a box room behind the glass (cityFacades.ts).
"""
import os
import sys

import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
# [file, yaw turn (fraction of a full turn: which way is "into the shop"), exposure multiplier]
ROOMS = [
    ('comfy_cafe', 0.0, 1.0),
    ('warm_restaurant', 0.0, 1.0),
    ('bush_restaurant', 0.0, 1.0),
    ('warm_bar', 0.0, 1.0),
    ('decor_shop', 0.0, 1.0),
    ('gear_store', 0.0, 1.0),
    ('witsand_woolshop', 0.0, 1.0),
    ('gym_entrance', 0.0, 1.0),
    ('st_fagans_interior', 0.0, 1.0),
    ('unfinished_office', 0.0, 1.0),
]
W, H = 512, 256


def read_hdr(path):
    """Radiance RGBE (new-style run-length scanlines) -> float32 HxWx3."""
    with open(path, 'rb') as f:
        data = f.read()
    pos = 0
    while True:
        end = data.index(b'\n', pos)
        line = data[pos:end]
        pos = end + 1
        if line.startswith(b'-Y') or line.startswith(b'+Y'):
            parts = line.split()
            h, w = int(parts[1]), int(parts[3])
            break
    img = np.zeros((h, w, 4), np.uint8)
    buf = np.frombuffer(data, np.uint8)
    for y in range(h):
        if buf[pos] != 2 or buf[pos + 1] != 2:
            raise ValueError('old-style RLE not supported')
        pos += 4
        for c in range(4):
            x = 0
            while x < w:
                n = int(buf[pos])
                pos += 1
                if n > 128:
                    n -= 128
                    img[y, x:x + n, c] = buf[pos]
                    pos += 1
                else:
                    img[y, x:x + n, c] = buf[pos:pos + n]
                    pos += n
                x += n
    e = img[..., 3].astype(np.int32)
    scale = np.where(e > 0, np.ldexp(1.0, e - 136), 0.0).astype(np.float32)
    return img[..., :3].astype(np.float32) * scale[..., None]


def tonemap(rgb, gain):
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    # Key on the room (middle band of the image: walls, not the lamps or the floor).
    band = lum[lum.shape[0] // 3: 2 * lum.shape[0] // 3]
    key = np.exp(np.mean(np.log(band + 1e-4)))
    x = rgb * (0.2 / key) * gain
    # ACES filmic (Narkowicz), then sRGB.
    x = np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


strip = Image.new('RGB', (W, H * len(ROOMS)))
for i, (name, yaw, gain) in enumerate(ROOMS):
    rgb = read_hdr(os.path.join(SRC, f'{name}_1k.hdr'))
    rgb = np.roll(rgb, int(round(yaw * rgb.shape[1])), axis=1)
    im = Image.fromarray((tonemap(rgb, gain) * 255 + 0.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    strip.paste(im, (0, i * H))
    print(name)
strip.save(os.path.join(OUT, 'rooms.jpg'), quality=85, optimize=True)
