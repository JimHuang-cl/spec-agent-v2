#!/usr/bin/env python3
# stroke-width.py — compare text weight between labels on one screenshot (no view dump available).
# For each box x,y,w,h it thresholds the light text pixels and reports the median horizontal run length
# (stroke thickness, px) and ink ratio. Bold text has thicker strokes than Medium at the same size.
# Usage: python3 tools/stroke-width.py <screenshot.png> name=x,y,w,h [name=x,y,w,h ...]
# Served: DRA262611P0403 (My Artwork 「Recent」 header vs the feature row title), verify TR261215-0049 V-EN.
import sys, statistics
from PIL import Image
img = Image.open(sys.argv[1]).convert('L')
for arg in sys.argv[2:]:
    name, box = arg.split('=')
    x, y, w, h = map(int, box.split(','))
    runs, ink = [], 0
    for yy in range(y, y + h):
        run = 0
        for xx in range(x, x + w):
            v = img.getpixel((xx, yy)) > 140
            if v:
                run += 1; ink += 1
            elif run:
                runs.append(run); run = 0
        if run: runs.append(run)
    runs = [r for r in runs if r >= 2]
    print(f"{name}: median stroke {statistics.median(runs):.1f}px  mean {statistics.mean(runs):.2f}px  runs {len(runs)}  ink {ink/(w*h):.3f}")
