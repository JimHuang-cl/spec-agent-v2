#!/usr/bin/env python3
# render-weights.py — render a label in the phone's own variable Roboto at given weights, as references for
# tools/stroke-width.py (no view dump on a release build). Pull the font first:
#   adb -s $(cat .serial) pull /system/fonts/Roboto-Regular.ttf <dir>/
# Usage: python3 tools/render-weights.py <Roboto-Regular.ttf> "<text>" <px> <out-prefix> [weights…]   (default 400 500 700)
# Writes <out-prefix>-<w>.png (white on #0B0B0D) and prints stroke-width.py's numbers for each.
# Served: DRA262611P0403, verify TR261215-0049 V-EN.
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
font, text, px, prefix = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
weights = [int(w) for w in sys.argv[5:]] or [400, 500, 700]
here = os.path.dirname(os.path.abspath(__file__))
for w in weights:
    f = ImageFont.truetype(font, px)
    f.set_variation_by_axes([w])
    l, t, r, b = f.getbbox(text)
    img = Image.new('RGB', (r + 20, px + 30), (11, 11, 13))
    ImageDraw.Draw(img).text((10, 5), text, font=f, fill=(255, 255, 255))
    out = f"{prefix}-{w}.png"; img.save(out)
    res = subprocess.run([sys.executable, os.path.join(here, 'stroke-width.py'), out, f"w{w}=0,0,{img.width},{img.height}"], capture_output=True, text=True)
    print(res.stdout.strip())
