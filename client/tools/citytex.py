# Bakes the Downtown photo textures (Poly Haven / ambientCG, CC0) into client/public/env/city/.
# usage: python -I tools/citytex.py <download folder> <out folder>
# The download folder holds ph/<id>/<id>_{diff,nor_gl,rough}_1k.jpg (Poly Haven) and acg/<id>/<id>_1K-JPG_*.jpg
# (ambientCG). Every set becomes <name>-c.jpg (colour), <name>-n.jpg (OpenGL normal) and <name>-r.jpg (roughness),
# decals with an alpha mask become <name>.png (RGBA). Credits: CREDITS.md.
import os
import sys
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)


def ph(id, m):
    return os.path.join(SRC, 'ph', id, f'{id}_{m}_1k.jpg')


def acg(id, m):
    return os.path.join(SRC, 'acg', id, f'{id}_1K-JPG_{m}.jpg')


def save_jpg(im, name, size, q=84):
    im = im.convert('RGB')
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, optimize=True, progressive=True)


def grey(path):
    return Image.open(path).convert('L')


# [out name, source, colour size, normal size, roughness size]
SETS = [
    ('pave', ('ph', 'concrete_pavement_02'), 1024, 1024, 512),
    ('pave2', ('ph', 'square_concrete_pavers'), 1024, 1024, 512),
    ('pave3', ('ph', 'patterned_concrete_pavers'), 1024, 1024, 512),
    ('kerb', ('acg', 'Concrete034'), 512, 512, 256),
    ('tactile', ('acg', 'TactilePaving003'), 512, 512, 256),
]

for name, (kind, id), cs, ns, rs in SETS:
    if kind == 'ph':
        c, n, r = ph(id, 'diff'), ph(id, 'nor_gl'), ph(id, 'rough')
    else:
        c, n, r = acg(id, 'Color'), acg(id, 'NormalGL'), acg(id, 'Roughness')
    save_jpg(Image.open(c), f'{name}-c.jpg', cs, 82)
    save_jpg(Image.open(n), f'{name}-n.jpg', ns, 86)
    save_jpg(grey(r).convert('RGB'), f'{name}-r.jpg', rs, 86)
    print(name, '<-', id)

# Decals: colour + the set's opacity map as alpha, cropped to the opaque part (the game sizes the quads to match).
DECALS = [
    ('grate', 'Grate002', 256),
    ('manhole', 'ManholeCover011', 256),
]
for name, id, size in DECALS:
    c = Image.open(acg(id, 'Color')).convert('RGB')
    a = grey(acg(id, 'Opacity'))
    box = a.point(lambda v: 255 if v > 128 else 0).getbbox()
    c, a = c.crop(box), a.crop(box)
    w, h = box[2] - box[0], box[3] - box[1]
    out = (size, round(size * h / w)) if w >= h else (round(size * w / h), size)
    c = c.resize(out, Image.LANCZOS)
    c.putalpha(a.resize(out, Image.LANCZOS))
    c.save(os.path.join(OUT, f'{name}.png'), optimize=True)
    print(name, '<-', id, 'crop', box, 'aspect w/h', round(w / h, 3))
