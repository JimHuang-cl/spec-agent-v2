# trio.py — side-by-side top-left crops of the frames vcheck.sh wrote (R2-g editor exports TC-064 … TC-155).
# Usage: python3 tools/trio.py <files dir> <prefix>  → <prefix>-topleft-trio.png (0.0 / 1.9 / 2.1 s, top-left 20% box)
import sys
from PIL import Image
d,p=sys.argv[1],sys.argv[2]
ims=[]
for t in ['0.0','1.9','2.1']:
    im=Image.open(f'{d}/{p}-f{t}.png'); w,h=im.size; s=int(min(w,h)*0.3)
    ims.append(im.crop((0,0,s,s)).resize((300,300)))
c=Image.new('RGB',(920,300),'red')
for i,im in enumerate(ims): c.paste(im,(i*310,0))
c.save(f'{d}/{p}-topleft-trio.png'); print(f'{d}/{p}-topleft-trio.png')
