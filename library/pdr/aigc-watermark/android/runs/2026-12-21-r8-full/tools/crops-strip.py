#!/usr/bin/env python3
# crops-strip.py: put the top-left crops of one saved video's frames (files/crops/<name>-<t>-tl.png, written by
# tools/video-frames.sh) side by side in one small JPEG for looking at (AIGC Watermark R8-d video save rows
# TC-018/019, TC-024/025, TC-027/028, TC-033/034, TC-039/040, TC-042/043).
# Usage: python3 -I tools/crops-strip.py <name>   → files/crops/<name>-strip.jpg
import glob, os, sys
from PIL import Image
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name = sys.argv[1]
fs = sorted(glob.glob(os.path.join(here, 'files', 'crops', name + '-*-tl.png')))
ims = [Image.open(f).convert('RGB').resize((200, 200)) for f in fs]
out = Image.new('RGB', (210 * len(ims), 200), 'white')
for i, im in enumerate(ims):
    out.paste(im, (210 * i, 0))
p = os.path.join(here, 'files', 'crops', name + '-strip.jpg')
out.save(p, quality=80)
print(p, [os.path.basename(f) for f in fs])
