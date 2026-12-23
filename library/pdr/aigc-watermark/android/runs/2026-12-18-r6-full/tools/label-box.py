#!/usr/bin/env python3
# label-box.py: measure the AI label in the top-left corner of a saved image (AIGC Watermark TC-009/010/011,
# TC-047, TC-050, TC-089, and the On rows TC-048/051/121 that check there is none).
# Usage: python3 -I tools/label-box.py <image> [<image> ...]
# The label is a semi-transparent dark rounded square, so it is found by its edges, not by colour: brightness is
# averaged over a thin band just inside the square's top (above the white 「AI」 frame) and the strongest darkening /
# brightening steps give its left and right edges; the same on a band just inside its left side gives top and bottom.
# Prints the square, the clear margin, the outer box (square + margin on both sides) and 12% of the short side, plus
# the edge contrast: a contrast near 0 means no label is there (judge it from the crop as well).
import sys
from PIL import Image


def lum(p):
    return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]


def profile(px, along, band, n, horizontal):
    out = []
    for i in range(n):
        vals = [lum(px[i, j]) if horizontal else lum(px[j, i]) for j in band]
        out.append(sum(vals) / len(vals))
    return out


def edges(prof, lo_range, hi_range):
    d = [prof[i + 1] - prof[i] for i in range(len(prof) - 1)]
    a = min(lo_range, key=lambda i: d[i])   # darkening: outside -> inside
    b = max(hi_range, key=lambda i: d[i])   # brightening: inside -> outside
    return a + 1, b, -d[a], d[b]


def measure(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    s = min(w, h)
    px = im.load()
    n = int(s * 0.2)
    band = range(int(s * 0.024), int(s * 0.03) + 1)
    lo = range(2, int(s * 0.035))
    hi = range(int(s * 0.085), int(s * 0.135))
    colp = profile(px, 'x', band, n, True)
    rowp = profile(px, 'y', band, n, False)
    x0, x1, cx0, cx1 = edges(colp, lo, hi)
    y0, y1, cy0, cy1 = edges(rowp, lo, hi)
    side = x1 - x0 + 1
    outer = side + x0 + y0
    contrast = min(cx0, cx1, cy0, cy1)
    return (f'{path}: {w}x{h} square x {x0}-{x1}, y {y0}-{y1} ({side}x{y1 - y0 + 1}); margin {x0}/{y0}; '
            f'outer box {outer} px; 12% of short side {s} = {s * 0.12:.1f}; edge contrast {contrast:.1f}')


for p in sys.argv[1:]:
    print(measure(p))
