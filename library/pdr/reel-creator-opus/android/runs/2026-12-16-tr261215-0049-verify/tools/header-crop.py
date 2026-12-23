#!/usr/bin/env python3
# header-crop.py — DRA262612P0143 check on the Reel Creator Home in the current language (V-MUI segments of
# TR261215-0049-verify, written 2026-12-16 in V-MUI-A). Starts on the Reel Creator Home scrolled to the top.
# Usage: python3 <run dir>/tools/header-crop.py <LANG> [<segment>]   (segment names the raw captures, default V-MUI-A;
#        V-MUI-B added the argument)
# Takes `texts` captures while scrolling the Home down (V-MUI-A_<LANG>_home*.png), crops every shelf title
# (text_theme_name) box with 12 px around it, and stacks the crops at 2× into
# screenshots/17.0.0.2612151_DRA262612P0143_<LANG>_header_crop.png. Prints each title, its box height and the gap
# to the card below. Ends scrolled back to the top. Judge the glyphs from the crop image itself.
import os, re, subprocess, sys, time
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); rd = os.path.dirname(here)
root = rd
while not os.path.exists(os.path.join(root, 'scripts', 'device-android.ts')):
    p = os.path.dirname(root)
    if p == root: sys.exit('repo root not found')
    root = p
rel = os.path.relpath(rd, root)
lang = sys.argv[1]
seg = sys.argv[2] if len(sys.argv) > 2 else 'V-MUI-A'
def dev(*a):
    return subprocess.run(['node', 'scripts/device-android.ts', rel, *a], cwd=root, capture_output=True, text=True).stdout
def boxes():
    t, c = [], []
    for line in dev('els').splitlines():
        p = [s.strip() for s in line.split('|')]
        if len(p) >= 5 and re.match(r'-?\d+,-?\d+,\d+,\d+$', p[4]):
            b = tuple(map(int, p[4].split(',')))
            if p[1] == 'text_theme_name': t.append((p[2], b))
            if p[1] == 'image_template_card': c.append(b)
    return t, c
crops, seen = [], set()
for i in range(4):
    name = f'{seg}_{lang}_home' + ('' if i == 0 else f'_{i}')
    dev('texts', name)
    t, c = boxes()
    im = Image.open(os.path.join(rd, 'screenshots', name + '.png'))
    for txt, (x, y, w, h) in t:
        if txt in seen or y < 150 or y + h > 2250: continue
        seen.add(txt)
        below = [cy for (_, cy, _, _) in c if cy > y]
        gap = (min(below) - (y + h)) if below else None
        print(f'{txt!r}: box {w}x{h} at y {y}, gap to cards {gap}')
        crops.append(im.crop((0, max(0, y - 12), 1080, y + h + 12)))
    if i < 3:
        dev('drag', '540', '2000', '540', '900', '400'); time.sleep(2)
for _ in range(4): dev('drag', '540', '700', '540', '2100', '300')
H = sum(c.height + 8 for c in crops)
out = Image.new('RGB', (1080, H), 'white'); y = 0
for c in crops: out.paste(c, (0, y)); y += c.height + 8
out = out.resize((1080 * 2 // 2, H))  # keep 1:1 width; crops are full width
out.save(os.path.join(rd, 'screenshots', f'17.0.0.2612151_DRA262612P0143_{lang}_header_crop.png'))
print('saved', f'17.0.0.2612151_DRA262612P0143_{lang}_header_crop.png', len(crops), 'titles')
