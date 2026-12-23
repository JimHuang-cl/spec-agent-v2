import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size
# Scan the top-left region: find badge box by detecting the grey fill (low saturation, mid-dark) region
R=int(min(W,H)*0.25)
px=im.load()
def isbadge(p):
    r,g,b=p; m=max(p); n=min(p)
    return m-n<18 and 70<m<140
rows=[y for y in range(R) if sum(isbadge(px[x,y]) for x in range(R))>R*0.08]
cols=[x for x in range(R) if sum(isbadge(px[x,y]) for y in range(R))>R*0.08]
print("size",W,H,"short",min(W,H),"12%",round(min(W,H)*0.12,1))
if rows and cols:
    print("grey box x",cols[0],"-",cols[-1],"w",cols[-1]-cols[0]+1,"; y",rows[0],"-",rows[-1],"h",rows[-1]-rows[0]+1)
    print("box+left margin",cols[-1]+1,"box+top margin",rows[-1]+1)
else: print("no grey box found")
