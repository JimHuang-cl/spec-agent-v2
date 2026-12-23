#!/bin/bash
# timed-open.sh — tap a spot, then take raw screenshots on the phone (no screen recording) with the phone's own clock.
# Usage: bash timed-open.sh <name> <x> <y> <shots> <gap s>   → screenshots/timed/<name>/NN_<seconds after the tap>.png
# (DRA262611P0434 verify; serial from ../.serial)
here=$(cd "$(dirname "$0")" && pwd); S=$(cat "$here/../.serial"); out="$here/../screenshots/timed/$1"; mkdir -p "$out"; T=/data/local/tmp/strip
adb -s $S shell "rm -rf $T; mkdir -p $T; date +%s.%N > $T/tap; input tap $2 $3; i=10; while [ \$i -lt \$((10+$4)) ]; do date +%s.%N > $T/\$i.t; screencap $T/\$i.raw; i=\$((i+1)); sleep $5; done"
tmp=$(mktemp -d); adb -s $S pull $T/. "$tmp" >/dev/null 2>&1; adb -s $S shell rm -rf $T
python3 - "$tmp" "$out" <<'P'
import sys, glob, os, struct
from PIL import Image
tmp, out = sys.argv[1:]; t0 = float(open(tmp + '/tap').read())
for r in sorted(glob.glob(tmp + '/*.raw')):
    b = open(r, 'rb').read(); w, h = struct.unpack('<II', b[:8]); off = len(b) - w*h*4
    t = float(open(r[:-4] + '.t').read()) - t0
    Image.frombuffer('RGBA', (w, h), b[off:], 'raw', 'RGBA', 0, 1).convert('RGB').save(f"{out}/{os.path.basename(r)[:-4]}_{t:05.2f}s.png")
P
rm -r "$tmp"; python3 "$here/strip-fill.py" "$out"/*.png
