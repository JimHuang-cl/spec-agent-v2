#!/bin/bash
# Copied from R7 (2026-12-18-r7-full/tools) for R8-n.
# wait-views.sh: wait until the Image to Video task list shows N 「View」 buttons, or an error (AIGC Watermark C2PA rows,
# R7-c, TC-091/094/096/097). Reads the page with device-android.ts els only; presses nothing.
# Usage: tools/wait-views.sh <N> [max seconds, default 480]
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN/../../../../../.." && pwd)"
date +%T; end=$((SECONDS + ${2:-480}))
while [ $SECONDS -lt $end ]; do
  o=$(cd "$ROOT" && node scripts/device-android.ts "$RUN" els 2>&1)
  if [ "$(echo "$o" | grep -c 'btn_action | View')" -ge "$1" ] || echo "$o" | grep -qE "Error|Retry|Try Different"; then break; fi
  sleep 8
done
date +%T; echo "$o" | grep -E "style_name|tv_model|btn_action |Error|Retry|Try Different" | head -6
