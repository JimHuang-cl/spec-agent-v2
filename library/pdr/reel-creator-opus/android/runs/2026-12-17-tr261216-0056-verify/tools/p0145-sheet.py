#!/usr/bin/env python3
# p0145-sheet.py — tiles one language's p0145-walk.py captures into one picture (out file), to look at them together.
# Usage: python3 <run dir>/tools/p0145-sheet.py <TAG> <out.png> [tile width, default 400]
import os, sys
from PIL import Image
rd = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); tag, out = sys.argv[1:3]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 400
H = round(W * 2520 / 1080)
ws = ['sheet', 'tpl', 'am1', 'mintoast', 'am4', 'maxtoast', 'preview', 'preview3', 'pvtpl', 'pvam', 'pvvideotoast', 'pvmintoast']
o = Image.new('RGB', (W * 6, H * 2))
for i, w in enumerate(ws):
    p = os.path.join(rd, 'screenshots', f'17.0.0.2612161_DRA262612P0145_{tag}_{w}.png')
    if os.path.exists(p): o.paste(Image.open(p).convert('RGB').resize((W, H)), (W * (i % 6), H * (i // 6)))
    else: print('missing', w)
o.save(out)
