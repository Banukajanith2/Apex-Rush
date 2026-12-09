# Bakes the Downtown photo textures (Poly Haven / ambientCG, CC0) into client/public/env/city/.
# usage: python -I tools/citytex.py <download folder> <out folder>
# The download folder holds ph/<id>/<id>_{diff,nor_gl,rough}_1k.jpg (Poly Haven) and acg/<id>/<id>_1K-JPG_*.jpg
# (ambientCG). Every set becomes <name>-c.jpg (colour), <name>-n.jpg (OpenGL normal) and <name>-r.jpg (roughness),
# decals with an alpha mask become <name>.png (RGBA). Credits: CREDITS.md.
import os
import sys
from PIL import Image, ImageFilter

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

# ---------------------------------------------------------------------------------------------------------------
# Building materials: one layer per facade tile, kit module, wall photo and roof, packed into grids (COLS tiles a row):
# facade-c.jpg (colour, 512 px tiles), facade-m.jpg (R = wall mask, G = roughness, B = window light: the kit modules'
# glass, the office facades' lit windows; 256 px) and facade-n.jpg (normal, 256 px). src/render/cityFacades.json
# lists the layers in order.
# Kit modules come from e2e/citybake.mjs (rendered PNGs in <download folder>/../kit, override with a 3rd argument).
import json

KIT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(SRC, '..', 'kit')
COLS = 8
C, N = 512, 256
FLOOR = 3.6  # office facades: metres per floor (the tiles are square)

# [layer, ambientCG id, floors in the tile]
OFFICE = [('f018', 'Facade018', 6), ('f019', 'Facade019', 6), ('f020', 'Facade020', 5), ('f021', 'Facade021', 12),
          ('f022', 'Facade022', 12), ('f023', 'Facade023', 8), ('f024', 'Facade024', 12), ('f025', 'Facade025', 12)]
# Kit families: three layers each (first floor, middle floors, top floor); missing ones repeat.
FAMILIES = [('apt-small', ['apt-small-1', 'apt-small-2', 'apt-small-3']),
            ('apt-offset', ['apt-offset-1', 'apt-offset-3', 'apt-offset-3']),
            ('apt-large', ['apt-large-1', 'apt-large-2', 'apt-large-3']),
            ('apt-double', ['apt-double-1', 'apt-double-2', 'apt-double-3']),
            ('apt-balcony', ['apt-balcony-1', 'apt-balcony-5', 'apt-balcony-5']),
            ('fac-large', ['fac-large-1', 'fac-large-2', 'fac-large-2']),
            ('fac-medium', ['fac-medium-1', 'fac-medium-2', 'fac-medium-2']),
            ('fac-double', ['fac-double-1', 'fac-double-2', 'fac-double-2']),
            ('fac-small', ['fac-small-1', 'fac-small-1', 'fac-small-1'])]
SINGLE = ['apt-plain', 'fac-plain', 'apt-door-large', 'apt-door-small', 'fac-door', 'fac-garage']
DIMS = json.load(open(os.path.join(SRC, '..', 'ph-dims.json'))) if os.path.exists(os.path.join(SRC, '..', 'ph-dims.json')) else {}
WALLS = ['red_brick', 'yellow_bricks', 'white_bricks', 'white_sandstone_bricks', 'white_stucco', 'beige_wall_001',
         'yellow_plaster_02', 'concrete_tile_facade', 'rectangular_facade_tiles', 'exterior_wall_cladding_03',
         'large_sandstone_blocks_01', 'corrugated_iron']
ROOFS = [('roof-bitumen', 'ph', 'bitumen', 6.0), ('roof-concrete', 'acg', 'Concrete034', 3.0)]

layers = []  # (name, colour image, mask image (L wall, L rough), normal image, metres or None)
black = Image.new('L', (N, N), 0)


def kit(name):
    m = Image.open(os.path.join(KIT, f'{name}-mask.png')).convert('RGB')
    r, g, b = m.split()
    return (Image.open(os.path.join(KIT, f'{name}-colour.png')).convert('RGB'), r, g, Image.open(os.path.join(KIT, f'{name}-normal.png')).convert('RGB'), b)


for name, id, floors in OFFICE:
    a = id + 'A'
    # Lit windows at night: the B variant's emission map, as brightness, in the mask's blue channel.
    layers.append((name, Image.open(acg(a, 'Color')), black, grey(acg(a, 'Roughness')), Image.open(acg(a, 'NormalGL')), [floors * FLOOR, floors * FLOOR], floors,
                   Image.open(acg(id + 'B', 'Emission')).convert('L')))
for fam, mods in FAMILIES:
    for i, mname in enumerate(mods):
        c, w, r, n, g = kit(mname)
        layers.append((f'{fam}-{i}', c, w, r, n, [3, 3], None, g))
for mname in SINGLE:
    c, w, r, n, g = kit(mname)
    layers.append((mname, c, w, r, n, [6, 3] if mname == 'fac-garage' else [3, 3], None, g))
for id in WALLS:
    d = DIMS.get(id, [2000, 2000])
    layers.append((id, Image.open(ph(id, 'diff')), black, grey(ph(id, 'rough')), Image.open(ph(id, 'nor_gl')), [d[0] / 1000, d[1] / 1000], None))
for name, kind, id, metres in ROOFS:
    if kind == 'ph':
        c, r, n = ph(id, 'diff'), ph(id, 'rough'), ph(id, 'nor_gl')
    else:
        c, r, n = acg(id, 'Color'), acg(id, 'Roughness'), acg(id, 'NormalGL')
    # Roofs are seen from above in daylight: the light concrete scans darkened towards tar and grime.
    layers.append((name, Image.open(c).convert('RGB').point(lambda v: int(v * 0.62)), black, grey(r), Image.open(n), [metres, metres], None))

# Facade dressing (e2e/citydress.mjs bakes the meshes and the aircon pictures into <download folder>/../dress/):
# the Poly Haven models' own textures, colour x AO, roughness from the ARM map (G). [layer, asset id, texture base,
# blur]: blurred layers paint the pieces simplified by shape only (fire escapes, pipe ends), which all sample one uv.
DRESS = [('dress-gutter', 'modular_metal_gutter', 'modular_metal_gutter', 0),
         ('dress-gutter-flat', 'modular_metal_gutter', 'modular_metal_gutter', 40),
         ('dress-fe-flat', 'modular_fire_escape', 'modular_fire_escape_01', 40),
         ('dress-camera', 'security_camera_01', 'security_camera_01', 0),
         ('dress-light', 'security_light', 'security_light', 0),
         ('dress-ubox-a', 'utility_box_01', 'utility_box_01', 0),
         ('dress-ubox-b', 'utility_box_02', 'utility_box_02', 0)]
DRESS += [('dress-hydrant', 'fire_hydrant', 'fire_hydrant', 0),
          ('dress-hydrant-aged', 'fire_hydrant', 'fire_hydrant_aged', 0),
          ('dress-bench-wood', 'modular_street_seating', 'modular_street_seating_timber', 0),
          ('dress-can', 'metal_trash_can', 'metal_trash_can', 0),
          ('dress-can-rust', 'metal_trash_can', 'metal_trash_can_rust', 0),
          ('dress-chair-flat', 'outdoor_table_chair_set_01', 'outdoor_table_chair_set_01_chair', 40),
          ('dress-table-flat', 'outdoor_table_chair_set_01', 'outdoor_table_chair_set_01_table', 40),
          ('dress-pot', 'potted_plant_02', 'potted_plant_02_pot', 0),
          ('dress-cage', 'caged_hanging_light', 'caged_hanging_light', 0),
          ('dress-bulkhead', 'industrial_wall_lamp', 'industrial_wall_lamp', 0),
          ('dress-bulkhead-glass', 'industrial_wall_lamp', 'industrial_wall_lamp_glass', 0),
          ('dress-lantern', 'street_lamp_01', 'street_lamp_01', 0)]
for name, id, base, blur in DRESS:
    t = os.path.join(SRC, 'ph', id, 'textures', base)
    if os.path.exists(t + '_arm_1k.jpg'):
        ao, rough, _ = Image.open(t + '_arm_1k.jpg').convert('RGB').split()
    else:
        rough = grey(t + '_rough_1k.jpg')
        ao = Image.new('L', rough.size, 255)
    col = Image.open(t + '_diff_1k.jpg').convert('RGB')
    col = Image.composite(col, Image.new('RGB', col.size, 0), ao.resize(col.size).point(lambda v: int(80 + v * 175 / 255)))
    nor = Image.open(t + '_nor_gl_1k.jpg')
    if blur:
        col, rough = col.filter(ImageFilter.GaussianBlur(blur)), rough.filter(ImageFilter.GaussianBlur(blur))
        nor = Image.new('RGB', col.size, (128, 128, 255))
    layers.append((name, col, black, rough, nor, [1, 1], None))
# Aircon units are boxes with a picture of the real unit on the front (and its casing edge on the other faces).
DRESS_PICS = os.path.join(SRC, '..', 'dress')
for name, file in [('dress-ac', 'ac-front.png'), ('dress-ac-rust', 'ac-front-rust.png')]:
    # Only the casing (the picture also holds the wall brackets and the drain hose under it).
    im = Image.open(os.path.join(DRESS_PICS, file)).convert('RGB').crop((12, 0, 492, 272))
    layers.append((name, im, black, Image.new('L', im.size, 140), Image.new('RGB', im.size, (128, 128, 255)), [1, 1], None))

# Street furniture (step 5). Leaf cards with a cutout: the 1k jpg lost its alpha, so the mask's R channel (unused on
# dressing layers) carries one made from the black ground around the leaves; the shader discards below 0.5.
t = os.path.join(SRC, 'ph', 'potted_plant_02', 'textures', 'potted_plant_02_leaves')
leaf = Image.open(t + '_diff_1k.jpg').convert('RGB')
r, g, b = leaf.split()
cut = g.point(lambda v: 255 if v > 70 else 0).filter(ImageFilter.MinFilter(5))
layers.append(('dress-leaves-cut', leaf, cut, grey(t + '_rough_1k.jpg'), Image.open(t + '_nor_gl_1k.jpg'), [1, 1], None))
# Street trees (e2e/citydress.mjs renders each crown's leaf clusters, 2 x 2 tiles with alpha): the cutout in mask R,
# trimmed to a circle per tile so the cards have no straight edges; the transparent ground takes the mean leaf colour
# (no dark fringes once mipmapped). Bark: the jacaranda's branch bark (tiles), on cylindrical uvs.
for name in ['tree-a', 'tree-b']:
    im = Image.open(os.path.join(DRESS_PICS, f'{name}-clumps.png')).convert('RGBA')
    S2 = im.size[0]
    a = im.getchannel('A').point(lambda v: 255 if v > 128 else 0)
    circ = Image.new('L', im.size, 0)
    from PIL import ImageDraw
    d = ImageDraw.Draw(circ)
    q = S2 // 2
    for qx in (0, q):
        for qy in (0, q):
            d.ellipse((qx + q * 0.04, qy + q * 0.04, qx + q * 0.96, qy + q * 0.96), fill=255)
    a = Image.composite(a, Image.new('L', im.size, 0), circ.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 128 else 0))
    # Leaf colours bled outwards over the ground (blurred colour / blurred coverage, wider each pass): the cutout is
    # stored at half the colour's size, so its edge may show a little of the ground.
    col = im.convert('RGB')
    have = a
    for r in (1, 2, 4, 8, 16, 32):
        cov = have.filter(ImageFilter.GaussianBlur(r))
        pm = Image.composite(col, Image.new('RGB', im.size, 0), have).filter(ImageFilter.GaussianBlur(r))
        bands = [ch.load() for ch in pm.split()]
        cv = cov.load()
        out = Image.new('RGB', im.size)
        o = out.load()
        for y in range(im.size[1]):
            for x in range(im.size[0]):
                c = cv[x, y]
                if c > 0:
                    o[x, y] = tuple(min(255, bands[i][x, y] * 255 // c) for i in range(3))
        col = Image.composite(col, out, have)
        have = cov.point(lambda v: 255 if v > 0 else 0)
    layers.append((f'{name}-cut', col, a, Image.new('L', im.size, 215), Image.new('RGB', im.size, (128, 128, 255)), [1, 1], None))
t = os.path.join(SRC, 'ph', 'jacaranda_tree', 'textures', 'jacaranda_tree_branches')
layers.append(('tree-bark', Image.open(t + '_diff_1k.jpg'), black, Image.open(t + '_arm_1k.jpg').convert('RGB').split()[1], Image.open(t + '_nor_gl_1k.jpg'), [0.9, 0.9], None))
layers.append(('dress-soil', Image.new('RGB', (64, 64), (52, 40, 30)), black, Image.new('L', (64, 64), 235), Image.new('RGB', (64, 64), (128, 128, 255)), [1, 1], None))


def repaint(id, paint):
    # A chipped painted-metal scan repainted: the paint (bright, low saturation) takes the new colour with the scan's
    # shading, the chips (bare metal, rust) stay as they are.
    c = Image.open(acg(id, 'Color')).convert('RGB')
    lum = c.convert('L')
    mask = lum.point(lambda v: max(0, min(255, int((v - 150) * 4))))
    shade = lum.point(lambda v: int(150 + v * 105 / 255))
    tint = Image.merge('RGB', [shade.point(lambda v, k=k: int(v * k / 255)) for k in paint])
    return Image.composite(tint, c, mask)


# Tiling materials for the furniture built in code (uv in metres / m): dark and green paint, galvanised steel,
# corten and concrete planters.
for name, colour, id, m in [('mat-paint', repaint('PaintedMetal012', (46, 49, 52)), 'PaintedMetal012', 1.0),
                            ('mat-paint-green', repaint('PaintedMetal012', (36, 62, 46)), 'PaintedMetal012', 1.0),
                            ('mat-paint-white', repaint('PaintedMetal012', (196, 196, 190)), 'PaintedMetal012', 1.0),
                            ('mat-galv', Image.open(acg('Metal032', 'Color')), 'Metal032', 1.0),
                            ('mat-corten', Image.open(acg('Rust009', 'Color')), 'Rust009', 1.5),
                            ('mat-concrete', Image.open(acg('Concrete034', 'Color')).convert('RGB').point(lambda v: int(v * 0.8)), 'Concrete034', 2.0)]:
    layers.append((name, colour, black, grey(acg(id, 'Roughness')), Image.open(acg(id, 'NormalGL')), [m, m], None))

# Tunnel (step 7). The vault's quads get one layer each by height: a tile band in two layers (lo: the walkway to ~2 m,
# road-spray grime at the foot; hi: ~2-3.4 m, a muted blue stripe and a dark trim at the top), sprayed concrete
# above, a dark sooty crown, and ribbed concrete on the portal frames. Tiles: ambientCG Tiles036 (10 cm tiles, 2 per
# layer width), grime streaks from Leaking012A.
def tiles(size, h_m, w_m=2.0):
    # Tiles036 repeated at 1 m, warmed a little (pure white glared under the lamps).
    t = Image.open(acg('Tiles036', 'Color')).convert('RGB').resize((size // int(w_m), size // int(w_m)), Image.LANCZOS)
    t = Image.merge('RGB', [ch.point(lambda v, k=k: int(v * k)) for ch, k in zip(t.split(), (0.88, 0.87, 0.82))])
    out = Image.new('RGB', (size, size))
    step_y = round(size / h_m)  # 1 m in pixels vertically
    for x in range(0, size, t.size[0]):
        for y in range(-step_y, size + step_y, step_y):
            out.paste(t.resize((t.size[0], step_y)), (x, y))
    return out


def tiles_aux(kind, size, h_m, w_m=2.0):
    t = (Image.open(acg('Tiles036', 'NormalGL')).convert('RGB') if kind == 'n' else grey(acg('Tiles036', 'Roughness')))
    t = t.resize((size // int(w_m), size // int(w_m)), Image.LANCZOS)
    out = Image.new(t.mode, (size, size))
    step_y = round(size / h_m)
    for x in range(0, size, t.size[0]):
        for y in range(-step_y, size + step_y, step_y):
            out.paste(t.resize((t.size[0], step_y)), (x, y))
    return out


def streaks(size, rows_m, w_m):
    # Leaking012A: white with dark drips; as 0..1 darkness, tiled across the layer width.
    lk = grey(acg('Leaking012A', 'Color')).resize((size // int(w_m), size), Image.LANCZOS)
    out = Image.new('L', (size, size))
    for x in range(0, size, lk.size[0]):
        out.paste(lk, (x, 0))
    return out.point(lambda v: 255 - v)


def grime_band(col, rough, size, top, strength):
    # Darker towards the bottom (v = 0 is the bottom row of the image's last line: the image is drawn top-down).
    st = streaks(size, 1, 2)
    px, rp, sp = col.load(), rough.load(), st.load()
    for y in range(size):
        v = 1 - y / (size - 1)  # 0 at the bottom
        g = max(0.0, 1 - v / top) ** 1.6 * strength
        for x in range(size):
            k = g * (0.75 + 0.25 * sp[x, y] / 255) + 0.25 * sp[x, y] / 255 * max(0.0, 1 - v / (top * 2.2)) * strength
            k = min(0.85, k)
            r, gg, b = px[x, y]
            # Road spray: brown-grey film.
            px[x, y] = (int(r * (1 - k) + 46 * k), int(gg * (1 - k) + 42 * k), int(b * (1 - k) + 38 * k))
            rp[x, y] = int(rp[x, y] * (1 - k) + 230 * k)


TS = 512
lo = tiles(TS, 2.0)
lo_r = tiles_aux('r', TS, 2.0)
grime_band(lo, lo_r, TS, 0.45, 0.8)
# A dark skirting strip at the very foot (8 cm).
for y in range(TS - round(TS * 0.04), TS):
    for x in range(TS):
        lo.putpixel((x, y), (34, 33, 31))
layers.append(('tun-tile-lo', lo, black, lo_r, tiles_aux('n', TS, 2.0), [2, 2], None))
hi = tiles(TS, 1.4)
hi_r = tiles_aux('r', TS, 1.4)
hn = tiles_aux('n', TS, 1.4)
from PIL import ImageDraw
dr = ImageDraw.Draw(hi)
# v 0.78-0.86: a muted blue tile stripe; v 0.93-1: a dark painted trim (image rows count from the top).
dr.rectangle((0, round(TS * 0.14), TS, round(TS * 0.22)), fill=(58, 84, 112))
dr.rectangle((0, 0, TS, round(TS * 0.07)), fill=(40, 41, 42))
ImageDraw.Draw(hn).rectangle((0, 0, TS, round(TS * 0.07)), fill=(128, 128, 255))
layers.append(('tun-tile-hi', hi, black, hi_r, hn, [2, 2], None))
shot = Image.open(acg('Concrete034', 'Color')).convert('RGB').resize((TS, TS)).point(lambda v: int(v * 0.62))
sk = streaks(TS, 1, 1)
shot = Image.composite(Image.new('RGB', (TS, TS), (40, 38, 36)), shot, sk.point(lambda v: int(v * 0.45)))
layers.append(('tun-shot', shot, black, grey(acg('Concrete034', 'Roughness')), Image.open(acg('Concrete034', 'NormalGL')), [2.5, 2.5], None))
# Crown: pale precast lining segments (so the roof never reads as a second road): warm light grey concrete, a
# ring joint across the tunnel every 2.5 m (image x = along the road), a lengthwise joint, bolt pockets, light soot.
crown = Image.open(acg('Concrete034', 'Color')).convert('RGB').resize((TS, TS))
crown = Image.merge('RGB', [c.point(lambda v, k=k: int(min(255, v * k))) for c, k in zip(crown.split(), (0.95, 0.93, 0.88))])
cs = streaks(TS, 2, 3)
crown = Image.composite(Image.new('RGB', (TS, TS), (52, 50, 48)), crown, cs.point(lambda v: int(v * 0.28)))
cr = grey(acg('Concrete034', 'Roughness')).point(lambda v: min(255, v + 25))
cn = Image.open(acg('Concrete034', 'NormalGL')).convert('RGB').resize((TS, TS))
cd, cnd = ImageDraw.Draw(crown), ImageDraw.Draw(cn)
J = 5  # joint width in px (~2.5 cm)
cd.rectangle((0, 0, J, TS), fill=(46, 45, 43)); cd.rectangle((J + 1, 0, J + 3, TS), fill=(150, 147, 140))
cnd.rectangle((0, 0, J // 2, TS), fill=(60, 128, 230)); cnd.rectangle((J // 2 + 1, J, J + 1, TS), fill=(196, 128, 230))
cd.rectangle((0, 0, TS, J - 2), fill=(52, 51, 49))
for bx in (TS // 4, 3 * TS // 4):
    for by in (TS // 2 - 9, TS // 2 + 9):
        cd.rectangle((J + 6, by - 4, J + 18, by + 4), fill=(38, 37, 35))
    cd.ellipse((bx - 6, TS // 2 - 6, bx + 6, TS // 2 + 6), fill=(70, 68, 64))
layers.append(('tun-crown', crown, black, cr, cn, [2.5, 2.5], None))
layers.append(('tun-portal', Image.open(ph('ribbed_concrete_wall', 'diff')).convert('RGB').point(lambda v: int(min(255, v * 1.25))), black, grey(ph('ribbed_concrete_wall', 'rough')), Image.open(ph('ribbed_concrete_wall', 'nor_gl')), [2, 2], None))


def grid(images, size, mode):
    rows = (len(images) + COLS - 1) // COLS
    out = Image.new(mode, (COLS * size, rows * size))
    for i, im in enumerate(images):
        out.paste(im.convert(mode).resize((size, size), Image.LANCZOS), ((i % COLS) * size, (i // COLS) * size))
    return out


def save(im, name, q):
    # 4:4:4 chroma: the channels of the mask grid are separate data.
    im.convert('RGB').save(os.path.join(OUT, name), quality=q, optimize=True, subsampling=0)


save(grid([l[1] for l in layers], C, 'RGB'), 'facade-c.jpg', 84)
def sq(im):
    return im.convert('L').resize((N, N), Image.LANCZOS)


save(grid([Image.merge('RGB', (sq(l[2]), sq(l[3]), sq(l[7]) if len(l) > 7 else Image.new('L', (N, N), 0))) for l in layers], N, 'RGB'), 'facade-m.jpg', 88)
save(grid([l[4] for l in layers], N, 'RGB'), 'facade-n.jpg', 88)
manifest = {
    'cols': COLS, 'c': C, 'n': N,
    'layers': [{'name': l[0], 'm': round(l[5][0], 3), **({'floors': l[6]} if l[6] else {})} for l in layers],
}
# Bundled with the game code (render/cityFacades.ts imports it): the layer order of the grids.
json.dump(manifest, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'render', 'cityFacades.json'), 'w'), separators=(',', ':'))
print('facade layers', len(layers))

# ---------------------------------------------------------------------------------------------------------------
# Shopfront materials (the game paints the shopfronts from these at load time, cityFacades.ts): one 256 px swatch each,
# side by side in SHOP_SWATCHES order, colour (shop-mat.jpg) and normal (shop-mat-n.jpg). The graffiti swatch's
# alpha comes from its opacity map, kept as the last swatch (grey).
S = 256
SHOP_SWATCHES = [('acg', 'Metal032'), ('ph', 'granite_tile_04'), ('acg', 'Tiles036'), ('ph', 'painted_metal_shutter'),
                 ('acg', 'GraffitiSet001')]
cols, nors = [], []
for kind, id in SHOP_SWATCHES:
    if kind == 'ph':
        cols.append(Image.open(ph(id, 'diff')))
        nors.append(Image.open(ph(id, 'nor_gl')))
    else:
        cols.append(Image.open(acg(id, 'Color')))
        nors.append(Image.open(acg(id, 'NormalGL')))
cols.append(Image.open(acg('GraffitiSet001', 'Opacity')))
nors.append(Image.new('RGB', (S, S), (128, 128, 255)))
for ims, name in ((cols, 'shop-mat.jpg'), (nors, 'shop-mat-n.jpg')):
    out = Image.new('RGB', (S * len(ims), S))
    for i, im in enumerate(ims):
        out.paste(im.convert('RGB').resize((S, S), Image.LANCZOS), (i * S, 0))
    save(out, name, 88)
print('shop swatches', len(cols))
