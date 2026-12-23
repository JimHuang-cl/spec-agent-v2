#!/usr/bin/env python3
# Pick unselected grid cells on Add Media (current type tab) until the counter reads TARGET files.
# Usage: python3 tools/pick-until.py <TARGET> [--max-scrolls N]
# Reads the page source through scripts/device-android.ts (so every tap is logged to taps.jsonl / actions.jsonl),
# taps only cells whose select_view reports selected="false" and lie wholly above the bottom panel, re-reading the
# source after every tap, and scrolls the grid with fingerdrag when no unselected cell is visible.
# Copied 2026-12-14 from reel-creator-opus R2 for TR261211-0046 verify S2 (A53 SM-A5360: panel top 1856, so cells must end above 1850).
import os, re, subprocess, sys
RUN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = RUN
while not os.path.exists(os.path.join(ROOT, 'scripts', 'device-android.ts')):
    ROOT = os.path.dirname(ROOT)
DEV = ['node', os.path.join(ROOT, 'scripts', 'device-android.ts'), RUN]
def dev(*a):
    return subprocess.run(DEV + list(a), capture_output=True, text=True, timeout=120).stdout
target = int(sys.argv[1]); max_scrolls = int(sys.argv[sys.argv.index('--max-scrolls') + 1]) if '--max-scrolls' in sys.argv else 12
scrolls = 0
while True:
    src = dev('source')
    m = re.search(r'text="(\d+)/(\d+) files · Video ([0-9:]+) / ([0-9:]+)"', src)
    count = int(m.group(1)) if m else 0
    if count >= target:
        print(f'reached: {m.group(0)[6:-1] if m else count}'); break
    panel_top = 1850
    cells = []
    for b in re.finditer(r'resource-id="[^"]*:id/select_view"[^>]*selected="(true|false)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', src):
        sel, x1, y1, x2, y2 = b.group(1), *map(int, b.groups()[1:])
        if sel == 'false' and y1 >= 590 and y2 <= panel_top and y2 - y1 > 300:
            cells.append(((x1 + x2) // 2, (y1 + y2) // 2))
    if not cells:
        if scrolls >= max_scrolls: print(f'stopped at {count}: no unselected cell after {scrolls} scrolls'); sys.exit(1)
        dev('fingerdrag', '540', '1700', '540', '1000'); dev('wait', '1'); scrolls += 1; continue
    x, y = cells[0]
    dev('tap', str(x), str(y))
    print(f'tap {x},{y} (count was {count})', flush=True)
