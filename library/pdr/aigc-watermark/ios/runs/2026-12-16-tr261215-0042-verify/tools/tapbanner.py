# Watch the Launcher for the in-app task-done banner (「Good news! Your Image to Video task has been completed」), which
# is not in the accessibility tree, by comparing fast Appium screenshots with a baseline over the banner's area; on
# a hit, save the frame and tap the banner's View (365, 208 pt). Used by verify DRI261900P0005 step 2.
# Usage: python3 -I tools/tapbanner.py <run dir> <timeout s>
import sys, json, base64, io, time, urllib.request, subprocess, os
from PIL import Image, ImageChops, ImageStat
R, T = sys.argv[1], float(sys.argv[2]); S = open(os.path.join(R, '.session')).read().strip()
def shot():
    v = json.load(urllib.request.urlopen(f'http://127.0.0.1:4723/session/{S}/screenshot'))['value']
    return Image.open(io.BytesIO(base64.b64decode(v))).convert('RGB')
box = (90, 270, 1200, 510)  # pixels (3x): the banner's area, below the Launcher header
base = shot().crop(box).convert('L'); end = time.time() + T
while time.time() < end:
    im = shot(); d = ImageStat.Stat(ImageChops.difference(im.crop(box).convert('L'), base)).mean[0]
    if d > 25:
        t = time.strftime('%H:%M:%S'); time.sleep(0.6); im = shot()
        im.save(os.path.join(R, 'screenshots', '16.9.0.190146_DRI261900P0005_02-notification.png'))
        x, y = (int(a) for a in os.environ.get('TAPXY', '365,208').split(','))
        act = {'actions': [{'type': 'pointer', 'id': 'f1', 'parameters': {'pointerType': 'touch'}, 'actions': [
            {'type': 'pointerMove', 'duration': 0, 'x': x, 'y': y}, {'type': 'pointerDown', 'button': 0},
            {'type': 'pause', 'duration': 120}, {'type': 'pointerUp', 'button': 0}]}]}
        rq = urllib.request.Request(f'http://127.0.0.1:4723/session/{S}/actions', json.dumps(act).encode(), {'Content-Type': 'application/json'})
        urllib.request.urlopen(rq).read()  # direct W3C tap, no node start-up delay
        print('banner at', t, 'diff', round(d, 1)); sys.exit(0)
print('no banner'); sys.exit(1)
