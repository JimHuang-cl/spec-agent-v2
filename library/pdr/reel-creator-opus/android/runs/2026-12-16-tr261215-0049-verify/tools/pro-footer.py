#!/usr/bin/env python3
# pro-footer.py — DRA262612P0181–P0185 footer check on the open 「PowerDirector Pro」 (IAP) page, any language
# (V-MUI segments of TR261215-0049-verify, written 2026-12-16 in V-MUI-A). Start on the IAP page.
# Usage: python3 <run dir>/tools/pro-footer.py <LANG> [<BugCode>]
# Saves the page as screenshots/17.0.0.2612151_<BugCode|FOOTER>_<LANG>_pro_page.png (+ .txt via `texts`), the
# page source, and a 2× crop of the footer band (..._footer_crop.png); prints each footer link's text, width and
# line count from the page source (termOfServiceBtn, privatePolicyBtn, restorePurchaseBtn) and the yearly badge
# (iap_tag, iap_yearly_save_percentage). Judge whole words / break points from the crop image.
import os, re, subprocess, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); rd = os.path.dirname(here)
root = rd
while not os.path.exists(os.path.join(root, 'scripts', 'device-android.ts')):
    p = os.path.dirname(root)
    if p == root: sys.exit('repo root not found')
    root = p
rel = os.path.relpath(rd, root)
lang = sys.argv[1]; code = sys.argv[2] if len(sys.argv) > 2 else 'FOOTER'
name = f'17.0.0.2612151_{code}_{lang}_pro_page'
def dev(*a):
    return subprocess.run(['node', 'scripts/device-android.ts', rel, *a], cwd=root, capture_output=True, text=True).stdout
print(dev('texts', name).rstrip())
src = dev('source')
open(os.path.join(rd, 'screenshots', name + '.xml'), 'w').write(src)
ys = []
for rid in ('iap_tag', 'iap_yearly_save_percentage', 'termOfServiceBtn', 'privatePolicyBtn', 'restorePurchaseBtn'):
    m = re.search(r'<[^>]*text="([^"]*)"[^>]*resource-id="[^"]*:id/' + rid + r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', src)
    if not m: print(f'{rid}: not on the page'); continue
    t, x1, y1, x2, y2 = m.group(1), *map(int, m.groups()[1:])
    print(f'{rid}: {t!r} width {x2 - x1} px, box {x1},{y1}–{x2},{y2}')
    if rid.endswith('Btn'): ys += [y1, y2]
if ys:
    im = Image.open(os.path.join(rd, 'screenshots', name + '.png'))
    c = im.crop((0, min(ys) - 10, 1080, max(ys) + 10))
    c.resize((c.width * 2, c.height * 2)).save(os.path.join(rd, 'screenshots', f'17.0.0.2612151_{code}_{lang}_footer_crop.png'))
    print('footer crop saved')
