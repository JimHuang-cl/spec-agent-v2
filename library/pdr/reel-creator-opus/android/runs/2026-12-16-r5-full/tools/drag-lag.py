#!/usr/bin/env python3
"""Measures how far the template preview's picture is from the timeline while the timeline is dragged (TC-016).
Usage: python3 drag-lag.py <drag.mp4> <playback.mp4>   (same template; the playback recording covers one full loop)
Reads the blue bar's width in each frame as the time asked for, finds the playback frame that looks most like the
drag frame, and prints asked time, shown time and the gap. Needs ffmpeg only. Screen 1080 x 2400 (A53)."""
import subprocess, sys
DUR = 20.0
def raw(p, vf, size):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return [b[i:i + size] for i in range(0, len(b) - size + 1, size)]
def load(p):
    pics = raw(p, 'fps=10,crop=1080:1500:0:240,scale=27:38', 27 * 38 * 3)
    bars = raw(p, 'fps=10,crop=1080:60:0:2130,scale=270:30', 270 * 30 * 3)
    out = []
    for q, b in zip(pics, bars):
        rows = [sum(b[y * 810 + x * 3 + 2] > 150 and b[y * 810 + x * 3 + 2] - b[y * 810 + x * 3] > 80 for x in range(270)) for y in range(30)]
        out.append((max(rows) / 270 * DUR, sum(r > 3 for r in rows), q))
    return out
ref = load(sys.argv[2])
for i, (t, thick, p) in enumerate(load(sys.argv[1])):
    d = [sum(abs(a - b) for a, b in zip(p, q)) / len(p) for _, _, q in ref]; m = min(d)
    s = min((r[0] for r, e in zip(ref, d) if e < m + 1.5), key=lambda x: abs(x - t))
    print(f'{i/10:4.1f}s rows {thick:2d} bar {t:5.1f}  shown {s:5.1f}  gap {s-t:+5.1f}  diff {m:.1f}')
