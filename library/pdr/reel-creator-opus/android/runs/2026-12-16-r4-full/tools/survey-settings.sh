#!/bin/bash
# Read the preview page's settings card of N photos & videos templates of one Reel Creator Home row (which of Language
# and Aspect Ratio it offers). Serves R4-c (2026-12-16): TC-043, TC-052, TC-135, TC-053, TC-054, TC-055.
# Usage: tools/survey-settings.sh <N> <screenshot prefix>
# Starts on the template preview (「Use」 showing) of the row's first template; ends on the last one's preview.
# Per template: Use, ten photos (album rc-opus, A53 positions), Next, print the name and every settings label, ‹ ×2, next
# template by a swipe up. Drives the phone only through scripts/device-android.ts; stops at the first failed step.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$RUN"
while [ ! -e "$ROOT/scripts/device-android.ts" ]; do ROOT="$(dirname "$ROOT")"; done
for i in $(seq 1 "$1"); do
  out=$(node "$ROOT/scripts/device-android.ts" "$RUN" do "waitfor tv_use --timeout 10 ;; tap 916 2064 --on tv_use ;; waitfor album_area --timeout 15 ;; id photo_switch ;; wait 2 ;; tap 200 800 ;; tap 540 800 ;; tap 880 800 ;; tap 200 1140 ;; tap 540 1140 ;; tap 880 1140 ;; tap 200 1480 ;; tap 540 1480 ;; tap 880 1480 ;; tap 200 1740 ;; expect 10/40 files ;; lbl Next ;; waitfor reelCreatorPreviewGenerateLabel --timeout 15 ;; wait 1 ;; els TemplateName ;; els InputTypeLabel ;; els DurationLabel ;; els SelectLabel ;; els SelectValue ;; els AspectRatio ;; els GeneratePrice ;; shot $2-$i ;; tap 79 156 --on iv_back ;; waitfor album_area --timeout 10 ;; back ;; waitfor tv_use --timeout 10 ;; fingerdrag 540 1750 540 300 5 ;; wait 2" 2>&1) || { echo "$out" | tail -15; exit 1; }
  echo "$i: $(echo "$out" | grep '^TextView' | cut -d'|' -f2,3 | sed 's/reelCreator//; s/Preview//' | tr '\n' ';')"
done
