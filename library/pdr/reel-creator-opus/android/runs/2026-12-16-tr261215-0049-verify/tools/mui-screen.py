#!/usr/bin/env python3
# Copied 2026-12-16 from runs/2026-12-10-mui/tools/ for V-MUI-A (TR261215-0049 verify); unchanged. Sony: MUI_W=1080.
# mui-screen.py — one MUI truncation read of the current screen (MUI walks TC-096 … TC-121).
# Usage: python3 <run dir>/tools/mui-screen.py <NAME>
# Runs `device-android.ts <run dir> texts <NAME>` (screenshot + visible strings) and `source` (saved as
# screenshots/<NAME>.xml), then flags, from the page source, every shown text that may be truncated:
#   ELLIPSIS  text ends with … or ...
#   EDGE      text bounds touch the screen's left or right edge (x1 <= 0 or x2 >= screen width)
#   OVERFLOW  text bounds reach past the bounds of its parent
#   OVERLAP   two text elements' bounds overlap (both non-empty, not nested)
# The screenshot is still read for clipped glyphs (a TextView reports its full text even when ellipsized).
# Paths come from this file's folder (run dir = parent of tools/, repo root = the folder holding scripts/).
import os, re, subprocess, sys, xml.etree.ElementTree as ET
here = os.path.dirname(os.path.abspath(__file__)); rd = os.path.dirname(here)
root = rd
while not os.path.exists(os.path.join(root, 'scripts', 'device-android.ts')):
    p = os.path.dirname(root)
    if p == root: sys.exit('repo root not found')
    root = p
rel = os.path.relpath(rd, root)
name = sys.argv[1]
def dev(*a):
    return subprocess.run(['node', 'scripts/device-android.ts', rel, *a], cwd=root, capture_output=True, text=True).stdout
print(dev('texts', name).rstrip())
src = dev('source')
open(os.path.join(rd, 'screenshots', name + '.xml'), 'w').write(src)
try:
    tree = ET.fromstring(src[src.index('<'):])
except Exception as e:
    sys.exit(f'source not parsed: {e}')
B = re.compile(r'\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]')
def bounds(n):
    m = B.match(n.get('bounds') or '')
    return tuple(map(int, m.groups())) if m else None
W = int(os.environ.get('MUI_W', '1080'))  # screen width in px (SM-A5560: 1080)
texts, flags = [], []
def walk(n, parent):
    b = bounds(n); t = (n.get('text') or '').strip()
    if t and b and n.get('displayed', 'true') != 'false' and b[2] > b[0] and b[3] > b[1]:
        texts.append((t, b))
        if t.endswith('…') or t.endswith('...'): flags.append(f'ELLIPSIS  {t!r} {b}')
        if b[0] <= 0 or b[2] >= W: flags.append(f'EDGE      {t!r} {b}')
        if parent and (b[0] < parent[0] or b[2] > parent[2] or b[1] < parent[1] or b[3] > parent[3]):
            flags.append(f'OVERFLOW  {t!r} {b} parent {parent}')
    for c in n: walk(c, b or parent)
walk(tree, None)
for i in range(len(texts)):
    for j in range(i + 1, len(texts)):
        (t1, a), (t2, b) = texts[i], texts[j]
        if a == b: continue
        ix = min(a[2], b[2]) - max(a[0], b[0]); iy = min(a[3], b[3]) - max(a[1], b[1])
        inside = (a[0] >= b[0] and a[2] <= b[2] and a[1] >= b[1] and a[3] <= b[3]) or (b[0] >= a[0] and b[2] <= a[2] and b[1] >= a[1] and b[3] <= a[3])
        if ix > 2 and iy > 2 and not inside: flags.append(f'OVERLAP   {t1!r} {a} × {t2!r} {b}')
print('-- flags:' if flags else '-- flags: none'); print('\n'.join(flags))
