#!/usr/bin/env python3
"""Puts a caption strip with the recording time above a frame, for the eBug evidence of TC-009 (R5 wrap-up).
Usage: python3 tools/stall-frames.py <frame.png> <out.jpg> "<caption>"   Needs Pillow."""
import sys
from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert('RGB')
out = Image.new('RGB', (im.width, im.height + 100), (255, 255, 255))
out.paste(im, (0, 100))
ImageDraw.Draw(out).text((24, 24), sys.argv[3], fill=(0, 0, 0), font=ImageFont.load_default(44))
out.resize((out.width * 2 // 3, out.height * 2 // 3)).save(sys.argv[2], quality=88)
