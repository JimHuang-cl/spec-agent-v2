# TC-017: python3 tools/scrub.py measures time from bar moves to changed preview pixels.
from pathlib import Path
import subprocess
video = Path(__file__).resolve().parents[1] / "recordings/scrub17.mp4"
ts = subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","frame=pts_time","-of","csv=p=0",video],text=True)
times = [float(t.split(',')[0]) for t in ts.splitlines() if t.strip()]
def frames(filter):
    return subprocess.check_output(["ffmpeg","-loglevel","error","-i",video,"-vf",filter,"-fps_mode","passthrough","-f","rawvideo","-pix_fmt","rgb24","-"])
bar = frames("crop=1080:2:0:2162")
pic = frames("crop=1080:1400:0:260,scale=16:20")
assert len(pic) == len(times)*960 and len(bar)==len(times)*6480
last = -1
for i,t in enumerate(times):
    if not 0.7<t<7.7: continue
    line = bar[i*6480:i*6480+3240]
    pos = sum(b>170 and r<100 for r,b in zip(line[0::3],line[2::3]))
    if abs(pos-last)<6: continue
    last = pos
    prev = pic[(i-1)*960:i*960]
    for j in range(i,len(times)):
        if sum(abs(a-b) for a,b in zip(prev,pic[j*960:(j+1)*960]))/960>2:
            print(f"{t:.3f}s {pos}px change after {1000*(times[j]-t):.0f}ms")
            break
# Match each held frame to a normal-play frame using its timeline position, allowing repeated scenes.
video = video.with_name("reference17.mp4")
reference = frames("crop=1080:1400:0:260,scale=16:20")
refbar = frames("crop=1080:2:0:2146")
def width(buf,i):
    row = buf[i*6480:i*6480+3240]
    return sum(b>170 and r<100 for r,b in zip(row[0::3],row[2::3]))
ref = [(width(refbar,i),reference[i*960:(i+1)*960:9]) for i in range(len(reference)//960)]
print("Reference width",min(x for x,_ in ref),max(x for x,_ in ref))
for i,t in enumerate(times):
    if not 2.31<t<6.63: continue
    x=width(bar,i)
    if x==0: continue
    sample=pic[i*960:(i+1)*960:9]
    costs=[(sum(abs(a-b) for a,b in zip(sample,img))/len(sample),pos) for pos,img in ref]
    best=min(costs)[0]
    err,pos=min((abs(pos-x),pos) for cost,pos in costs if cost<=best+2)
    print(f"{t:.3f}s bar {x} nearest {pos} delta {err} mean RGB error {best:.1f}")
