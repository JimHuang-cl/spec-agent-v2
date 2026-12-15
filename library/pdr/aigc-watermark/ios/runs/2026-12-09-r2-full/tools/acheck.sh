#!/bin/bash
# acheck.sh — copy one AI Music song out of PowerDirector's app container and check it (R2-m rows TC-310, TC-316,
# TC-322: songs generated from the editor's music entries).
# Usage: tools/acheck.sh "<file name under Library/Application Support/AIMusic/Audio>" <prefix>
#   writes files/music/<prefix>.mp3, <prefix>-c2pa.json and <prefix>-spec12s.png (spectrogram of the first 12 s),
#   prints duration, MD5, the level of the first 0.5 s and a C2PA summary (signer, ingredients, actions).
#   The phone's UDID is read from the run folder's .udid when there is one.
set -e
here="$(cd "$(dirname "$0")" && pwd)"; run="$(dirname "$here")"; out="$run/files/music"; mkdir -p "$out"
udid="${SPEC_AGENT_V2_UDID:-$(cat "$run/.udid" 2>/dev/null || echo 00008150-00081D403A38401C)}"
PATH=/opt/homebrew/bin:$PATH
name="$1"; p="$2"; f="$out/$p.mp3"
xcrun devicectl device copy from --device "$udid" --domain-type appDataContainer \
  --domain-identifier com.cyberlink.ios.powerdirector --source "Library/Application Support/AIMusic/Audio/$name" \
  --destination "$f" >/dev/null
echo "file $p.mp3 duration $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f") md5 $(md5 -q "$f")"
ffmpeg -v info -t 0.5 -i "$f" -af volumedetect -f null - 2>&1 | grep -o "mean_volume: .*" || true
ffmpeg -v error -y -t 12 -i "$f" -lavfi "showspectrumpic=s=800x300:legend=1" "$out/$p-spec12s.png"
c2patool "$f" > "$out/$p-c2pa.json" 2>&1 || true
python3 - "$out/$p-c2pa.json" <<'EOF'
import json,sys
t=open(sys.argv[1]).read()
try: j=json.loads(t)
except Exception: print("c2pa:", t.strip()[:200]); sys.exit()
ms=j.get("manifests",{}); print("c2pa manifests:",len(ms),"validation_state:",j.get("validation_state"))
for k,m in ms.items():
    si=m.get("signature_info",{}); print(" signer:",si.get("common_name"),"/",si.get("issuer"),"| generator:",[g.get("name") for g in m.get("claim_generator_info",[])],"| ingredients:",len(m.get("ingredients",[])))
    for a in m.get("assertions",[]):
        if "actions" in a.get("label",""):
            for x in a["data"].get("actions",[]): print("  ",x.get("action"),"|",x.get("description"),"|",str(x.get("digitalSourceType","")).split("/")[-1])
EOF
