#!/bin/bash
# ttv-settings-price.sh: on the Text to Video page (model already picked), open the settings sheet (settings_summary),
# tap one option at X Y (pixels, SM-A5560: aspect row y 1336, length y 1563, resolution y 1790, sound y 2017; columns
# x 206 / 505 / 804), confirm with ✓ (iv_settings_confirm), then print the settings bar and the Generate price.
# Nothing is generated. AIGC Watermark R7-j TC-228 (each settings option once, editor › AI Magic entry and the
# Launcher AI Magic tab entry). Usage: tools/ttv-settings-price.sh <X> <Y> <label>
# Copied from R7 for R8-j; R8-j added a 1 s settle after the sheet opens. Call it from bash, one option per call.
# Drives the phone only through scripts/device-android.ts.
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@"); }
x="$1"; y="$2"; label="$3"
d id settings_summary >/dev/null || exit 1
d waitfor Settings --timeout 6 >/dev/null || { echo "no settings sheet"; exit 1; }
sleep 1  # R8-j: settle before the option tap
d tap "$x" "$y" >/dev/null
d id iv_settings_confirm >/dev/null || { echo "no confirm"; exit 1; }
sleep 1
bar=$(d els | awk -F'|' '$2~/tv_settings_summary/ {gsub(/  +/," ",$3); gsub(/^ +| +$/,"",$3); print $3}')
gen=$(d texts | grep -A1 '^Generate' | tr '\n' ' ')
echo "$label → $bar | $gen"
