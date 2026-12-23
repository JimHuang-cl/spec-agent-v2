# make-rc-verify-media.py — TR261211-0046 verify S2 (2026-12-14): plain Reel Creator fixtures for the A53.
# Writes OUT/rcv-photo-01..40.jpg (1080x1920 solid colours, big number drawn on each) and
# OUT/rcv-clip-1..4.mp4 (5-s 1080x1920 clips: a moving bar on a solid colour, number drawn on a still made with PIL
# and animated by ffmpeg's overlay). ffmpeg here has no drawtext, hence PIL for the numbers.
# Usage: python3 -I make-rc-verify-media.py OUT
# Push: adb -s R5CTB22S05Y push OUT/. /sdcard/Pictures/rc-verify/ (photos) and /sdcard/Movies/rc-verify/ (clips), then
# adb -s R5CTB22S05Y shell content call --method scan_volume --uri content://media --arg external_primary
import colorsys, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
try: font = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 520)
except Exception: font = ImageFont.load_default()
def card(n, hue, label):
    r, g, b = (int(c * 255) for c in colorsys.hsv_to_rgb(hue, 0.55, 0.85))
    im = Image.new('RGB', (1080, 1920), (r, g, b)); d = ImageDraw.Draw(im)
    d.text((540, 960), label, fill=(255, 255, 255), font=font, anchor='mm', stroke_width=12, stroke_fill=(0, 0, 0))
    return im
for i in range(1, 41):
    card(i, (i * 0.137) % 1, f'{i:02d}').save(f'{out}/rcv-photo-{i:02d}.jpg', quality=90)
for i in range(1, 5):
    still = f'{out}/_clip{i}.png'; card(i, (i * 0.23 + 0.05) % 1, f'V{i}').save(still)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-i', still, '-f', 'lavfi', '-i',
                    'color=c=white:s=1080x80:r=30', '-filter_complex',
                    "[0][1]overlay=x=0:y='mod(t*400,1920)':shortest=1,format=yuv420p", '-t', '5', '-r', '30',
                    '-c:v', 'libx264', '-preset', 'veryfast', f'{out}/rcv-clip-{i}.mp4'], check=True)
    os.remove(still)
