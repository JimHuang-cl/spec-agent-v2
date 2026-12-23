#!/usr/bin/env python3
# strip-fill.py — how full the Video Enhance trim strip is in each image (DRA262611P0434 verify, Sony XQ-BT52 1080x2520).
# Usage: python3 strip-fill.py <png...>   prints: file | panel open? | filled share of the strip (x 140-944, y 1050-1136)
# A column counts as filled when it is not plain white. White columns = empty strip.
import sys
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGB')
    panel = sum(im.getpixel((x, 1145))[0] > 235 and min(im.getpixel((x, 1145))) > 235 for x in range(200, 900, 20)) > 30
    n = k = 0
    for x in range(146, 940, 6):
        n += 1
        px = [im.getpixel((x, y)) for y in range(1056, 1132, 8)]
        if sum(min(p) > 235 for p in px) < len(px) * .7: k += 1
    print(f.split('/')[-1], 'panel' if panel else '-', f'{100*k/n:.0f}%')
