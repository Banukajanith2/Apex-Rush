"""Bake the Frostpeak ground textures into client/public/env/winter/.

Usage: python -I tools/wintertex.py <Poly Haven tex folder> <out folder> [<ambientCG folder>]
  <tex folder> holds snow_02/ and snow_03/ (2k jpgs: *_diff_2k.jpg, *_nor_gl_2k.jpg), from polyhaven.com (CC0).
  <ambientCG folder> holds Ice002/ and Ice003/ (2K-JPG sets, ambientcg.com, CC0); without it the ice is skipped.

Writes (1024 px):
  ground-snow.jpg / -n.jpg   fresh snow (snow_02), its dark scuffs softened so the repeat does not show
  ground-slush.jpg / -n.jpg  snow over dirt (snow_03): the road edge and the woods floor
  ice.jpg / ice-n.jpg         the lake's top layer (Ice003 colour and normal)
  ice-m.jpg                   parallax masks: R = Ice003's cracks (from its height map), G = Ice002's bright web
                              (cracks and bubbles deeper in the ice), each stretched to fill 0..255
Normal maps stay OpenGL (green up), like the valley's ground maps.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

SIZE = 1024


def soften(im: Image.Image, keep: float) -> Image.Image:
    """Pull every pixel towards a heavily blurred copy: keeps the fine grain, flattens big blotches."""
    base = im.filter(ImageFilter.GaussianBlur(SIZE // 8))
    return Image.blend(base, im, keep)


def main() -> None:
    src = Path(sys.argv[1])
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    jobs = [('snow_02', 'ground-snow', 0.55), ('snow_03', 'ground-slush', 1.0)]
    for name, dst, keep in jobs:
        diff = Image.open(src / name / f'{name}_diff_2k.jpg').convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
        if keep < 1:
            diff = soften(diff, keep)
        diff.save(out / f'{dst}.jpg', quality=86)
        nor = Image.open(src / name / f'{name}_nor_gl_2k.jpg').convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
        nor.save(out / f'{dst}-n.jpg', quality=90)
        print(dst, (out / f'{dst}.jpg').stat().st_size // 1024, 'KB +', (out / f'{dst}-n.jpg').stat().st_size // 1024, 'KB')
    if len(sys.argv) > 3:
        ice(Path(sys.argv[3]), out)


def ice(acg: Path, out: Path) -> None:
    from PIL import ImageChops, ImageOps
    col = Image.open(acg / 'Ice003' / 'Ice003_2K-JPG_Color.jpg').convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
    col.save(out / 'ice.jpg', quality=86)
    nor = Image.open(acg / 'Ice003' / 'Ice003_2K-JPG_NormalGL.jpg').convert('RGB').resize((SIZE, SIZE), Image.LANCZOS)
    nor.save(out / 'ice-n.jpg', quality=90)
    # Cracks: dark lines in the height map; a high-pass keeps the lines, not the plates' slow shading.
    disp = Image.open(acg / 'Ice003' / 'Ice003_2K-JPG_Displacement.jpg').convert('L').resize((SIZE, SIZE), Image.LANCZOS)
    cracks = ImageChops.subtract(disp.filter(ImageFilter.GaussianBlur(6)), disp)
    cracks = ImageOps.autocontrast(cracks, cutoff=0.5)
    web = Image.open(acg / 'Ice002' / 'Ice002_2K-JPG_Color.jpg').convert('L').resize((SIZE, SIZE), Image.LANCZOS)
    web = ImageChops.subtract(web, web.filter(ImageFilter.GaussianBlur(24)))
    web = ImageOps.autocontrast(web, cutoff=0.5)
    Image.merge('RGB', (cracks, web, Image.new('L', (SIZE, SIZE), 0))).save(out / 'ice-m.jpg', quality=88)
    for f in ('ice.jpg', 'ice-n.jpg', 'ice-m.jpg'):
        print(f, (out / f).stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
