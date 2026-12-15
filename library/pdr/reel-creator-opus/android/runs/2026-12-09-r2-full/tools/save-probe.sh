#!/bin/sh
# On a Reel Creator result page: wait for the reel (iv_play), 「Save」 it, go back with ‹, then pull the newest video
# MediaStore lists into exports/NAME.mp4 and print its size, length and streams (ffprobe). One call per result.
# Usage: sh tools/save-probe.sh NAME     (NAME e.g. TC-057-saved; run from anywhere)
# Serves R2-d (2026-12-10) TC-057 – TC-062, TC-076, TC-078: length and aspect of each result. Phone only through
# scripts/device-android.ts and adb with the run folder's .serial.
RUN=$(cd "$(dirname "$0")/.." && pwd); ROOT=$RUN
while [ ! -f "$ROOT/scripts/device-android.ts" ]; do ROOT=$(dirname "$ROOT"); done
S=$(cat "$RUN/.serial"); N=${1:?name}
node "$ROOT/scripts/device-android.ts" "$RUN" do "waitfor iv_play --timeout 90 ;; shot $N-result ;; id layout_action_save ;; wait 3 ;; id iv_back ;; ?waitfor \"Tasks are stored\" --timeout 8" 2>&1 | grep -E '✗|✓'
L=$(adb -s "$S" shell 'content query --uri content://media/external/video/media --projection _data:duration:width:height --sort "date_added DESC"' | head -1)
echo "$L"; F=$(echo "$L" | sed 's/.*_data=\(.*\), duration.*/\1/')
mkdir -p "$RUN/exports"; adb -s "$S" pull "$F" "$RUN/exports/$N.mp4" >/dev/null && ffprobe -v error -show_entries stream=codec_type,width,height,duration -of compact "$RUN/exports/$N.mp4"
