#!/bin/bash
# vcheck.sh — AI-label and C2PA check of one saved video (R2-e Text to Video rows TC-012, TC-013, TC-036, TC-037,
# TC-097, TC-098, TC-100, TC-104; also the O-8 auto-saved files).
# Usage: tools/vcheck.sh <video file> <prefix>
#   writes <prefix>-f0.0.png, -f1.9.png, -f2.1.png, -fmid.png, -flast.png and <prefix>-c2pa.json beside the video,
#   prints size / duration, the badge measurement of each frame (tools/badge.py) and a C2PA summary.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
f="$1"; p="$2"; dir="$(dirname "$f")"
PATH=/opt/homebrew/bin:$PATH
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
wh=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$f")
echo "file $(basename "$f") size $wh duration $dur bytes $(stat -f%z "$f")"
mid=$(python3 -c "print(round($dur/2,2))"); last=$(python3 -c "print(round($dur-0.1,2))")
for t in 0.0 1.9 2.1 mid last; do
  ss=$t; [ $t = mid ] && ss=$mid; [ $t = last ] && ss=$last
  ffmpeg -v error -y -ss "$ss" -i "$f" -frames:v 1 "$dir/$p-f$t.png"
  echo "-- t=$ss: $(python3 "$here/badge.py" "$dir/$p-f$t.png" | tail -n +2 | tr '\n' ' ')"
done
c2patool "$f" > "$dir/$p-c2pa.json" 2>&1 || true
python3 - "$dir/$p-c2pa.json" <<'EOF'
import json,sys
t=open(sys.argv[1]).read()
try: j=json.loads(t)
except Exception: print("c2pa:", t.strip()[:200]); sys.exit()
ms=j.get("manifests",{}); print("c2pa manifests:",len(ms),"active:",j.get("active_manifest"),"validation_state:",j.get("validation_state"))
for k,m in ms.items():
    si=m.get("signature_info",{}); print(" signer:",si.get("common_name"),"/",si.get("issuer"),"| generator:",[g.get("name")+" "+str(g.get("version")) for g in m.get("claim_generator_info",[])],"| ingredients:",len(m.get("ingredients",[])))
    for a in m.get("assertions",[]):
        if "actions" in a.get("label",""):
            for ac in a["data"].get("actions",[]): print("  action:",ac.get("action"),ac.get("digitalSourceType","").split("/")[-1])
vs=j.get("validation_status") or (j.get("validation_results",{}).get("activeManifest",{}).get("failure"))
if vs: print(" failures:",[v.get("code") for v in vs])
EOF
