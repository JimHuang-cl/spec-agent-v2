#!/bin/bash
# ttv-model-price.sh: on the Text to Video page (prompt already typed), open the Model sheet, pick the model whose
# title is exactly NAME, then print the model shown, the prompt counter, the settings bar and the Generate button's
# text (price). Nothing is generated. Screenshot <TAG>-m-<NAME>.png for the record.
# AIGC Watermark R6-j TC-228 (one press per model, editor › AI Magic entry and the Launcher AI Magic tab entry).
# Copied from R7 for R8-j.
# Usage: tools/ttv-model-price.sh "<model title>" <TAG>   (drives the phone only through scripts/device-android.ts)
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@"); }
name="$1"; tag="$2"
d id tv_model_name >/dev/null || exit 1
d waitfor "Seedance|Kling|Veo|HappyWan" --timeout 8 >/dev/null || { echo "no model sheet"; exit 1; }
d scrollto "$name" >/dev/null || { echo "$name: not in the sheet"; d back >/dev/null; exit 1; }
xy=$(d els | awk -F'|' -v n=" $name " '$3==n {split($5,a,","); print a[1]+int(a[3]/2), a[2]+int(a[4]/2); exit}')
[ -z "$xy" ] && { echo "$name: no element"; exit 1; }
d tap $xy >/dev/null; sleep 2
safe=$(echo "$name" | tr ' .' '__')
d shot "$tag-m-$safe" >/dev/null
e=$(d els)
model=$(echo "$e" | awk -F'|' '$2~/tv_model_name/ {gsub(/^ +| +$/,"",$3); print $3}')
count=$(echo "$e" | awk -F'|' '$2~/tv_word_count/ {gsub(/^ +| +$/,"",$3); print $3}')
bar=$(echo "$e" | awk -F'|' '$2~/tv_settings_summary/ {gsub(/  +/," ",$3); gsub(/^ +| +$/,"",$3); print $3}')
gen=$(d texts | grep -A2 '^Generate' | tr '\n' ' ')
echo "$name → shown $model | $count | $bar | $gen"
