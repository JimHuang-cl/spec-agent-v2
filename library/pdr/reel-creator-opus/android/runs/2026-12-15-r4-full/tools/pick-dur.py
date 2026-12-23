#!/usr/bin/env python3
# Pick unselected Add Media grid cells by what they are, on the current type tab: a video by its length tag
# (「00:05」) or a photo (no length tag), COUNT of them, scrolling the grid down when none is visible.
# Usage: python3 tools/pick-dur.py <DUR|photo> [COUNT] [--no-4k | --4k] [--skip N] [--max-scrolls N] [--try]
#        python3 tools/pick-dur.py --seq "photo*2 00:05*2 photo 00:05 …" [--no-4k]   (several picks in order, each on
#        its own type tab: photos on 「Photo」, videos on 「Video」, switching only when the tab differs)
#   --skip N   pass over the first N matching unselected cells (pick "another" clip)
#   --deselect tap selected cells instead (unpick them; the counter must change)
#   --shot NAME  screenshot right after the tap (a refusal toast lasts ~3 s, before the source re-read)
#   --before "do list" / --after "do list"   device-android.ts `do` lists run before the first and after the last
#              pick (e.g. "case TC-0xx ;; id video_switch ;; waitfor album_area" / "shot X ;; look X"), so one helper
#              start serves a whole case: one AI call, no device-*.ts starts in the command line (run-calls many-node)
#   --try      tap one matching cell even if the tap is refused (counter unchanged) and report it, exit 0
# Reads the page source through scripts/device-android.ts (every tap is logged, named to the running case and
# guarded with --on; with the picks panel up the grid reads as album_area under the spot, KF-012), taps each cell low in its frame (clear of the preview button at its top right), re-reads the
# source after every tap and prints the counter (mediaPickerStoryboardTip). Stops with exit 2 when a tap leaves the
# counter unchanged (the cell was refused: limit toast or disabled), unless --try.
# 2026-12-10 (R2-c): photo templates (Cinematic / Transitions) show 「N clip(s) selected」 instead of 「n/N files …」: read as the counter too.
# 2026-12-09 (R2-b audit fix): each pick is one `do "tap … ;; [shot …] ;; source"` (one node start instead of
# three), and --before / --after fold the case's other steps into the same helper call.
# 2026-12-15 (R4-b, Sony XQ-BT52 1080 × 2520): grid top and bottom read from album_area / the panel instead of
# the Samsung's fixed 587 / 2116; copied from runs/2026-12-09-r2-full/tools/pick-dur.py.
# Serves R2-b (2026-12-09) TC-025 – TC-038: "tap a 5-s clip", "the 6-s clip", "the clip of {M} − 10 s", photos.
import os, re, subprocess, sys
RUN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = RUN
while not os.path.exists(os.path.join(ROOT, 'scripts', 'device-android.ts')):
    ROOT = os.path.dirname(ROOT)
DEV = ['node', os.path.join(ROOT, 'scripts', 'device-android.ts'), RUN]
def dev(*a):
    return subprocess.run(DEV + list(a), capture_output=True, text=True, timeout=180).stdout
args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
def flag(name):
    if name in args: args.remove(name); return True
    return False
skip = int(opt('--skip', 0)); max_scrolls = int(opt('--max-scrolls', 8))
no4k, only4k, try_, desel = flag('--no-4k'), flag('--4k'), flag('--try'), flag('--deselect')
seq = opt('--seq'); shot = opt('--shot'); before = opt('--before'); after = opt('--after')
B = lambda s: tuple(map(int, re.findall(r'\d+', s)))
def parse(src):
    els = [(m.group(1), B(m.group(2)), m.group(0)) for m in
           re.finditer(r'<[^>]*resource-id="[^"]*:id/([^"]+)"[^>]*bounds="([^"]+)"', src)]
    tip = re.search(r'id/mediaPickerStoryboardTip"[^>]*|text="([^"]*files[^"]*)"', src)
    tipm = re.search(r'text="(\d+/\d+ files[^"]*|\d+ clips? selected)"', src)  # photo templates: 「1 clip selected」 (2026-12-10)
    panel = [b for i, b, _ in els if i == 'mediaPickerStoryboardArea']
    area = [b for i, b, _ in els if i == 'album_area']
    gtop = area[0][1] if area else 587   # grid top: album_area (Sony 489, Samsung 587)
    top = panel[0][1] if panel else (area[0][3] if area else 2116)
    cells = []
    for i, b, raw in els:
        if i != 'select_view': continue
        x1, y1, x2, y2 = b
        if y1 < gtop or y2 > top or y2 - y1 < 300: continue
        inside = [(j, re.search(r'text="([^"]*)"', r).group(1)) for j, c, r in els
                  if c[0] >= x1 and c[2] <= x2 and c[1] >= y1 and c[3] <= y2]
        dur = next((t for j, t in inside if j == 'duration_text'), None)
        k4 = any(j == 'resolution_image' for j, _ in inside)
        cells.append(dict(c=((x1 + x2) // 2, y1 + (y2 - y1) * 3 // 5), sel='selected="true"' in raw, dur=dur, k4=k4))
    return cells, (tipm.group(1) if tipm else '0 picked (no panel)')
def pick(want, count, skip):
  done = scrolls = 0; passed = set()
  while done < count:
      cells, tip = parse(dev('source'))
      match = [c for c in cells if c['sel'] == desel and (c['dur'] is None if want == 'photo' else c['dur'] == want)
               and not (no4k and c['k4']) and not (only4k and not c['k4']) and c['c'] not in passed]
      while skip and match:
          passed.add(match.pop(0)['c']); skip -= 1
      if not match:
          if scrolls >= max_scrolls: print(f'stopped: no unselected {want} after {scrolls} scrolls ({tip})'); sys.exit(1)
          dev('fingerdrag', '540', '1700', '540', '700', '12'); scrolls += 1; continue
      x, y = match[0]['c']
      on = '"select_view|source_image_view|btn_play_container|duration_text|album_area"'
      out = dev('do', f'tap {x} {y} --on {on} ;; ' + (f'shot {shot} ;; ' if shot else '') + 'source')
      if 'not pressed' in out or '✗' in out: print(out.strip()[:600]); sys.exit(3)
      _, tip2 = parse(out)
      print(f'tap {want}{" 4K" if match[0]["k4"] else ""} at {x},{y}: {tip} -> {tip2}', flush=True)
      if tip2 == tip:
          if try_: return
          print('refused: counter unchanged'); sys.exit(2)
      if try_: return
      done += 1

def run_do(lst):
    if not lst: return
    r = subprocess.run(DEV + ['do', lst], capture_output=True, text=True, timeout=300)
    print(r.stdout.strip()); 
    if r.returncode: print(r.stderr.strip()); sys.exit(r.returncode)
run_do(before)
if seq:
    for item in seq.split():
        w, _, n = item.partition('*')
        tab = 'photo_switch' if w == 'photo' else 'video_switch'
        if not re.search(r'id/' + tab + r'"[^>]*selected="true"', dev('source')):
            dev('id', tab); dev('waitfor', 'album_area', '--timeout', '10')
        pick(w, int(n or 1), 0)
else:
    pick(args[0], int(args[1]) if len(args) > 1 else 1, skip)
run_do(after)
