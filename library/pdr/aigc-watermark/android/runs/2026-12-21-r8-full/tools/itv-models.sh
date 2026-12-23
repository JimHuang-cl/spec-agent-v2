#!/bin/bash
# Copied from R7 (2026-12-18-r7-full/tools) for R8-i.
# itv-models.sh: on the Image to Video Custom page, open the Model sheet and pick each model once (scrollto in the
# sheet), printing the Model row, the option chips and the Generate price after each pick; ends on Kling 4.0.
# AIGC Watermark entry-point UI rows TC-186 / TC-192 (R7-i). Presses only through device-android.ts.
# Usage: tools/itv-models.sh <case ID>   (screenshot <ID>-m-<model> after each pick)
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@"); }
d texts | grep -q "Describe your idea" || { echo "not on the Image to Video Custom page"; exit 1; }
for m in "Kling O3" "Pixverse V6" "HappyWan" "HappyWan Prime" "Wan 3.0" "Gemini Omni Flash 1.2" "Happy Horse 1.1" "Seedance 2.5" "Seedance 2.0" "Veo 3.1" "Vidu Q2" "Wan 2.7" "Kling 4.0"; do
  d id modelRow >/dev/null; sleep 2
  d scrollto "$m" >/dev/null 2>&1 || { echo "model $m not in the sheet"; d back >/dev/null; continue; }
  d lbl "$m" >/dev/null 2>&1; sleep 2
  t=$(d texts 2>&1)
  name=$(echo "$t" | grep -A1 '^Model$' | tail -1)
  opts=$(echo "$t" | sed -n '/^Video Quality$\|^Resolution$\|^Duration$\|^Sound$/,/^Generate$/p' | grep -v '^Generate$' | tr '\n' ' ')
  price=$(echo "$t" | grep -A1 '^Generate$' | tail -1)
  echo "$m => row '$name' | price $price | $opts"
  d shot "$1-m-$(echo "$m" | tr ' .' '__')" >/dev/null
done
