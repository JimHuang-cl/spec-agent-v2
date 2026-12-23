#!/usr/bin/env python3
# p0145-strips.py — composite of p0145-walk.py captures: one labelled block per language with the crops that hold
# DRA262612P0145's strings (sheet, templates, Add Media panel, toasts, Your media, Photos & Videos title and counter).
# Usage: python3 <run dir>/tools/p0145-strips.py <out.png> <TAG> [<TAG> …]
import os, sys
from PIL import Image, ImageDraw, ImageFont
rd = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out, tags = sys.argv[1], sys.argv[2:]
COLS = [[('sheet', 750, 1080), ('pvtpl', 1770, 2060)], [('tpl', 1770, 2060), ('preview', 630, 940)],
        [('am1', 1973, 2130), ('mintoast', 1960, 2394)], [('maxtoast', 1960, 2394), ('preview3', 640, 730)],
        [('pvam', 0, 350), ('pvam', 1973, 2130)], [('pvvideotoast', 1940, 2394)], [('pvmintoast', 1940, 2394)]]
S = 0.5; CW = 540; GAP = 8; LW = 110; BH = 330
try: F = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 44)
except OSError: F = ImageFont.load_default()
o = Image.new('RGB', (LW + (CW + GAP) * len(COLS), BH * len(tags)), (90, 90, 90)); d = ImageDraw.Draw(o)
for r, t in enumerate(tags):
    y0 = r * BH; d.rectangle((0, y0, LW - 6, y0 + BH - 10), fill=(20, 60, 140)); d.text((8, y0 + 125), t, fill='white', font=F)
    for c, parts in enumerate(COLS):
        y = y0
        for w, a, b in parts:
            p = os.path.join(rd, 'screenshots', f'17.0.0.2612161_DRA262612P0145_{t}_{w}.png')
            if not os.path.exists(p): print('missing', t, w); continue
            im = Image.open(p).convert('RGB').crop((0, a, 1080, b)).resize((CW, round((b - a) * S)), Image.LANCZOS)
            o.paste(im, (LW + c * (CW + GAP), y)); y += im.height + 4
o.save(out, optimize=True); print(out, o.size, os.path.getsize(out) // 1024, 'KB')
