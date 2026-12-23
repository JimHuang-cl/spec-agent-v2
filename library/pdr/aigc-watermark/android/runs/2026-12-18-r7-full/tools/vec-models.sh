#!/bin/bash
# vec-models.sh: on the Video Edit by Chat page, open the model sheet and pick each model once, printing the Model row,
# the price on the button and the per-second hint after each pick; ends on Seedance 2.5 with the sheet closed (Back).
# AIGC Watermark entry-point UI rows TC-162 / TC-168 / TC-174 / TC-180 (R7-i). Presses only through device-android.ts.
# Usage: tools/vec-models.sh <case ID>   (screenshot <ID>-models of the open sheet)
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@"); }
d texts | grep -q "Import a Source Video" || { echo "not on the Video Edit by Chat page"; exit 1; }
d id btn_model_picker >/dev/null; sleep 2; d shot "$1-models" >/dev/null
for m in "Seedance 2.0" "Gemini Omni Flash 1.1" "Happy Horse" "Kling O3" "PixVerse V6" "Seedance 2.5"; do
  d lbl "$m" >/dev/null 2>&1 || { echo "model $m not found"; exit 1; }
  sleep 2
  echo "$m => $(d texts 2>&1 | grep -E '^(Seedance|Gemini|Happy|Kling|PixVerse|720p|1080p|Generate|Charges)' | tr '\n' '|')"
  [ "$m" = "Seedance 2.5" ] || { d id btn_model_picker >/dev/null; sleep 2; }
done
