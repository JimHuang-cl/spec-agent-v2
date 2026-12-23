#!/bin/bash
# Read the empty Add Media counter (file limit and video total) of N templates of one Reel Creator Home row.
# Serves R5-b TC-039. Usage: tools/survey-limits.sh <N> <screenshot prefix>
# Starts on the template preview (「Use」 showing) of the row's first template; ends one swipe past the last one read.
# Drives the phone only through scripts/device-android.ts; stops at the first failed step.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$RUN"
while [ ! -e "$ROOT/scripts/device-android.ts" ]; do ROOT="$(dirname "$ROOT")"; done
for i in $(seq 1 "$1"); do
  out=$(node "$ROOT/scripts/device-android.ts" "$RUN" do "waitfor tv_use --timeout 10 ;; els tv_name ;; els tv_input_type ;; tap 916 2064 --on tv_use ;; waitfor mediaPickerStoryboardTip --timeout 15 ;; wait 1 ;; els mediaPickerStoryboardTip ;; shot $2-$i ;; back ;; waitfor tv_use --timeout 10 ;; fingerdrag 540 1750 540 300 5 ;; wait 2" 2>&1) || { echo "$out" | tail -15 | cut -c1-200; exit 1; }
  echo "$i: $(echo "$out" | grep '^TextView' | cut -d'|' -f3 | tr '\n' ';')"
done
