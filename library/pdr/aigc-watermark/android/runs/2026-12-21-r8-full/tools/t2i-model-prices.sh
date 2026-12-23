#!/bin/bash
# t2i-model-prices.sh: on the Text to Image page, open the Model sheet and pick each model in turn (by the start of its
# title), then print the model shown and the Generate button's price. Nothing is generated. Screenshot <TAG>-m<n>.png.
# Copied from R6 for R7-k (TC-264), scrollto limited to the dropdown; copied from R7 for R8-k. AIGC Watermark R6-k TC-264 (one press per model, Editor › AI Magic entry against Launcher › AI Magic tab).
# Usage: tools/t2i-model-prices.sh <TAG>   (drives the phone only through scripts/device-android.ts)
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@"); }
tag="$1"; n=0
for m in "GPT-Image-2.6 Sunburst" "GPT-Image-2.6 Flare" "Kling Image 4.0" "Seedream 5.5" "GPT-Image-2.5 Sunburst" "GPT-Image-2.5 Flare" "GPT-Image-2" "Nano Banana 2"; do
  n=$((n+1))
  d id tv_model_name >/dev/null || { echo "no model row"; exit 1; }
  sleep 2
  d scrollto "$m" 540 500 900 >/dev/null 2>&1   # R7-k: inside the dropdown only (a full-height sweep closed it when it opened scrolled to the end)
  xy=$(d els | awk -F'|' -v n="$m" '{t=$3; gsub(/^ +| +$/,"",t); gsub(/\xe2\x80\x8b/,"",t); if (t==n || (n=="Nano Banana 2" && index(t,n)==1)) {split($5,a,","); print a[1]+int(a[3]/2), a[2]+int(a[4]/2); exit}}')
  [ -z "$xy" ] && { echo "$m: not found in the sheet"; d back >/dev/null; continue; }
  d tap $xy >/dev/null; sleep 2
  d shot "$tag-m$n" >/dev/null
  e=$(d els)
  shown=$(echo "$e" | awk -F'|' '$2~/tv_model_name/ {gsub(/^ +| +$/,"",$3); print $3}')
  gen=$(echo "$e" | awk -F'|' '$2~/tv_generate/ {gsub(/^ +| +$/,"",$3); print $3}')
  cnt=$(echo "$e" | awk -F'|' '$2~/tv_word_count_total/ {gsub(/^ +| +$/,"",$3); print $3}')
  echo "$m → shown $shown | $cnt | $gen"
done
