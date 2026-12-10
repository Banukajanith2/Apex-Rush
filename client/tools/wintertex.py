"""Bake the Frostpeak ground textures into client/public/env/winter/.

Usage: python -I tools/wintertex.py <Poly Haven tex folder> <out folder>
  <tex folder> holds snow_02/ and snow_03/ (2k jpgs: *_diff_2k.jpg, *_nor_gl_2k.jpg), from polyhaven.com (CC0).

Writes (1024 px):
  ground-snow.jpg / -n.jpg   fresh snow (snow_02), its dark scuffs softened so the repeat does not show
  ground-slush.jpg / -n.jpg  snow over dirt (snow_03): the road edge and the woods floor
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


if __name__ == '__main__':
    main()
