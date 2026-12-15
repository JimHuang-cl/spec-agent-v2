#!/bin/bash
# icheck.sh — AI-label and C2PA check of one saved image (R2-k image rows TC-240, TC-245, TC-250, TC-255, TC-260, TC-265).
# Usage: tools/icheck.sh <saved image> <prefix>
#   writes <prefix>-topleft.png (top-left 30% of the short side, 300 px) and <prefix>-c2pa.json beside the image,
#   prints the size, the badge measurement (tools/badge.py) and a C2PA summary (manifests, signer, generator,
#   ingredients, actions with digitalSourceType).
set -e
here="$(cd "$(dirname "$0")" && pwd)"
f="$1"; p="$2"; dir="$(dirname "$f")"
PATH=/opt/homebrew/bin:$PATH
python3 "$here/badge.py" "$f" || true
c2patool "$f" > "$dir/$p-c2pa.json" 2>&1 || true
python3 - "$f" "$dir/$p" <<'EOF'
import json,sys
from PIL import Image
f,p=sys.argv[1],sys.argv[2]
im=Image.open(f); print("size",im.size); s=int(min(im.size)*0.3); im.crop((0,0,s,s)).resize((300,300)).save(p+"-topleft.png")
t=open(p+"-c2pa.json").read()
try: j=json.loads(t)
except Exception: print("c2pa:",t.strip()[:200]); sys.exit()
ms=j.get("manifests",{}); fails=j.get("validation_results",{}).get("activeManifest",{}).get("failure",[])
print("c2pa manifests:",len(ms),"validation_state:",j.get("validation_state"),"failures:",[x.get("code") for x in fails])
for k,m in ms.items():
  si=m.get("signature_info",{})
  print(" signer:",si.get("issuer"),"/",si.get("common_name"),"| generator:",[g.get("name")+" "+str(g.get("version")) for g in m.get("claim_generator_info",[])],"| ingredients:",len(m.get("ingredients",[])))
  for a in m.get("assertions",[]):
    if "actions" in a["label"]:
      for ac in a["data"]["actions"]: print("  action:",ac.get("action"),ac.get("digitalSourceType","").split("/")[-1])
EOF
