#!/bin/bash
# vc2pa.sh — C2PA summary of one saved video (copied from R3; R4-c Image to Video rows TC-088, TC-089, TC-091, TC-092, TC-094, TC-095, TC-120).
# Usage: tools/vc2pa.sh <saved video> <prefix>
#   writes <prefix>-c2pa.json beside the video (c2patool output), prints the size / duration / streams (ffprobe)
#   and a C2PA summary: manifest count, validation state and failure codes, per manifest the signer, the claim
#   generator, the ingredient count, and the actions with their digitalSourceType.
# 16.9.0 ships no AI label, so no frame check is made here.
set -e
f="$1"; p="$2"; dir="$(dirname "$f")"
PATH=/opt/homebrew/bin:$PATH
ffprobe -v error -show_entries stream=codec_type,width,height:format=duration -of compact "$f" || true
c2patool "$f" > "$dir/$p-c2pa.json" 2>&1 || true
python3 - "$dir/$p-c2pa.json" <<'EOF'
import json,sys
t=open(sys.argv[1]).read()
try: j=json.loads(t)
except Exception: print("c2pa:",t.strip()[:200]); sys.exit()
ms=j.get("manifests",{}); vr=j.get("validation_results",{}).get("activeManifest",{})
print("c2pa manifests:",len(ms),"validation_state:",j.get("validation_state"),"failures:",[x.get("code") for x in vr.get("failure",[])])
for k,m in ms.items():
  si=m.get("signature_info",{})
  print(" signer:",si.get("issuer"),"/",si.get("common_name"),"| generator:",[g.get("name")+" "+str(g.get("version")) for g in m.get("claim_generator_info",[])],"| ingredients:",len(m.get("ingredients",[])),"| title:",m.get("title"))
  for a in m.get("assertions",[]):
    if "actions" in a["label"]:
      for ac in a["data"]["actions"]: print("  action:",ac.get("action"),ac.get("digitalSourceType","").split("/")[-1])
EOF
