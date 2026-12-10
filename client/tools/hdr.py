"""Radiance .hdr reader shared by the bake tools (roomtex.py, skybake.py)."""
import numpy as np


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
