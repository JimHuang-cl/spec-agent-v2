# crop.py — crop a screenshot to a pixel box for a close look (segment C: Regenerate / Description area of the I2V and T2V result pages).
# Usage: python3 tools/crop.py SRC.png DST.png X0 Y0 X1 Y1   (device pixels, as in device-android.ts els bounds)
import sys
from PIL import Image
src,dst,x0,y0,x1,y1=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7])
Image.open(src).crop((x0,y0,x1,y1)).save(dst)
