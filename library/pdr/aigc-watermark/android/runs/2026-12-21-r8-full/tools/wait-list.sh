#!/bin/bash
# wait-list.sh: on a tool's task list, wait (at most ~160 s per call, so a caller can repeat it) until no task reads
# 「Processing…」 / 「N minutes left…」 / 「Uploading」; pulls the list down once at the start (KP-295: lists opened or
# left open can keep 「Processing…」 until refreshed). Prints DONE <time> or WAITING plus the first lines on screen.
# AIGC Watermark R8-d generation waits (TC-026, TC-107, TC-032, TC-038, TC-041). Presses only through device-android.ts.
# Usage: tools/wait-list.sh
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@"); }
d fingerdrag 540 700 540 1500 >/dev/null 2>&1; sleep 3
for i in $(seq 1 15); do
  t=$(d texts 2>/dev/null)
  if ! echo "$t" | grep -q "Processing\|minutes left\|minute left\|Uploading\|keep the app open"; then echo "DONE $(date +%H:%M:%S)"; echo "$t" | head -12; exit 0; fi
  sleep 9
done
echo "WAITING $(date +%H:%M:%S)"; echo "$t" | head -10
