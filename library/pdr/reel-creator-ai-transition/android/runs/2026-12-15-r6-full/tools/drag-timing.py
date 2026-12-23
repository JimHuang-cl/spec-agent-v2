# TC-017. python3 tools/drag-timing.py compares blue seek line steps with the next visible picture change.
from pathlib import Path
from subprocess import check_output
video = str(Path(__file__).resolve().parents[1] / "recordings/drag17.mp4")
pts = check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","packet=pts_time","-of","csv=p=0",video]).decode()
frames = check_output(["ffmpeg","-v","error","-i",video,"-vf","scale=270:585","-fps_mode","passthrough","-pix_fmt","rgb24","-f","rawvideo","-"])
size = 270*585*3
prev = None
for i,t in enumerate(sorted(float(v) for v in pts.splitlines())):
    frame = frames[size*i:size*(i+1)]
    line = frame[540*810:541*810]
    width = sum(b-r>90 for r,b in zip(line[::3],line[2::3]))
    sample = frame[100*810:440*810:99]
    diff = sum(abs(a-b) for a,b in zip(sample,prev or sample))/len(sample)
    if t < 6: print(round(t,3),width,round(diff,2))
    prev = sample
