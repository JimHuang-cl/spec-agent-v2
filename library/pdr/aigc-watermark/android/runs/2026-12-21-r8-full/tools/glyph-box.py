#!/usr/bin/env python3
# glyph-box.py: count the bright (white 「AI」 glyph) pixels in the top-left 150 x 150 of a frame and print their
# bounding box (AIGC Watermark R8-c TC-021/022/122: the Veo file's label sits on the provider's black bar, where
# tools/label-box.py cannot see the dark square). Usage: python3 -I tools/glyph-box.py <frame.png> [...]
import sys
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert('L'); px = im.load(); pts = []
    for y in range(150):
        for x in range(150):
            if px[x, y] > 200: pts.append((x, y))
    if pts:
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        print(f"{f}: {len(pts)} bright px, glyph x {min(xs)}-{max(xs)}, y {min(ys)}-{max(ys)}")
    else:
        print(f"{f}: 0 bright px")
