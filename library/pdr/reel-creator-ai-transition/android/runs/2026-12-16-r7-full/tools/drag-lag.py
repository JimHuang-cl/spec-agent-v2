#!/usr/bin/env python3
"""TC-017: how far the preview's picture is behind the timeline bar during a drag.
Usage: python3 tools/drag-lag.py [ref17] [drag17]   (names in recordings/; needs ffmpeg)
ref  = one recording of the whole example loop playing untouched; drag = the recording of the drag.
Each reference frame gives (bar position, picture); each drag frame's picture is matched to the most alike reference
pictures, and their bar position (= the source time shown) is compared with the drag's own bar position.
The loop is 20 s (seek_bar_timeline max 20000), so 1 % of the bar = 200 ms of source."""
import sys
from pathlib import Path
from subprocess import check_output
rec = Path(__file__).resolve().parents[1] / "recordings"
args = sys.argv[1:] + ["ref17", "drag17"][len(sys.argv) - 1:]
PW, PH, BW, BH = 18, 25, 270, 16
def load(name):
    f = str(rec / f"{name}.mp4")
    pts = sorted(float(x.strip(",")) for x in check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts_time", "-of", "csv=p=0", f], text=True).split())
    def raw(vf, fmt): return check_output(["ffmpeg", "-v", "error", "-i", f, "-vf", vf, "-fps_mode", "passthrough", "-pix_fmt", fmt, "-f", "rawvideo", "-"])
    p = raw(f"crop=iw:ih*0.645:0:ih*0.106,scale={PW}:{PH}:flags=area", "gray")
    b = raw(f"scale=270:585,crop={BW}:{BH}:0:533", "rgb24")
    n = min(len(pts), len(p) // (PW * PH))
    out = []
    for i in range(n):
        z = b[i * BW * BH * 3:(i + 1) * BW * BH * 3]
        rows = []
        for r in range(BH):
            row = z[r * BW * 3:(r + 1) * BW * 3]
            rows.append(sum(1 for k in range(BW) if row[3*k+2] - row[3*k] > 90 and row[3*k+2] > 150))
        out.append((pts[i], max(rows) / BW * 100, sum(w > 3 for w in rows), p[i * PW * PH:(i + 1) * PW * PH]))
    return out
ref = load(args[0])[::2]; drag = load(args[1])
last = None
for t, bar, thick, pic in drag:
    if last and last[0] == pic: same = last[1]; lo = last[2]
    else:
        errs = [(sum(abs(a - b) for a, b in zip(pic, q[3])) / len(pic), q[1]) for q in ref]
        lo = min(errs)[0]; same = sorted(b for e, b in errs if e <= lo + 0.6)
    last = (pic, same, lo)
    gap = min(abs(s - bar) for s in same)
    print(f"{t:.3f} bar {bar:5.1f} thick {thick} shown {same[0]:5.1f} - {same[-1]:5.1f} nearest-gap {gap:4.1f} ms {gap*200:.0f} err {lo:.1f}")
