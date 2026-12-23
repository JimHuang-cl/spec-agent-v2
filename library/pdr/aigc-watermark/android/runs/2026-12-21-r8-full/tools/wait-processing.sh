#!/bin/bash
# Copied from R6 (2026-12-18-r6-full/tools) for R8-g.
# wait-processing.sh: wait in place on a task list until no card reads 「Processing」 (or 「Uploading」), reading the
# screen every 20 s through device-android.ts texts (no presses). Prints the time and the list when done.
# AIGC Watermark R6-d generations (Video Edit by Chat, Reel Creator, Motion Swap, AI Anime Video, Talking Avatar…).
# Usage: tools/wait-processing.sh [max seconds, default 1200]
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
max="${1:-1200}"; start=$(date +%s)
while :; do
  t=$(cd "$root" && node scripts/device-android.ts "$here" texts 2>/dev/null)
  if ! echo "$t" | grep -qE 'Processing|Uploading|minutes left'; then break; fi
  if [ $(( $(date +%s) - start )) -ge "$max" ]; then echo "TIMEOUT after $max s"; break; fi
  sleep 20
done
echo "done at $(date +%T) after $(( $(date +%s) - start )) s"; echo "$t" | head -20
