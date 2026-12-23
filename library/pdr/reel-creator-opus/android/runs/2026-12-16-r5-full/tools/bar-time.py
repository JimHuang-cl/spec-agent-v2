#!/usr/bin/env python3
"""Reads the template preview's blue timeline in a recording and prints the play time it stands for, with how much the
picture changed since the sample before. Usage: python3 tools/bar-time.py <recording.mp4> [fps=4]
Serves TC-009, TC-016 (R5-a, 2026-12-16): shows whether playback ran on, stalled or restarted.
Needs ffmpeg only. Screen 1080 x 2400 (A53), 20-s examples."""
import subprocess, sys
fps = sys.argv[2] if len(sys.argv) > 2 else '4'
def raw(vf, size):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return [b[i:i + size] for i in range(0, len(b) - size + 1, size)]
bars = raw(f'fps={fps},crop=1080:60:0:2130', 1080 * 60 * 3)
pics = raw(f'fps={fps},crop=1080:1500:0:240,scale=54:75', 54 * 75 * 3)
last = None
for i, (b, p) in enumerate(zip(bars, pics)):
    w = max(sum(b[y * 3240 + x * 3 + 2] > 150 and b[y * 3240 + x * 3 + 2] - b[y * 3240 + x * 3] > 80 for x in range(1080)) for y in range(60))
    d = 0 if last is None else sum(abs(a - c) for a, c in zip(p, last)) / len(p)
    last = p
    print(f'{i / float(fps):5.2f}s  bar {w / 1080 * 20:5.2f}s  picture change {d:5.1f}')
