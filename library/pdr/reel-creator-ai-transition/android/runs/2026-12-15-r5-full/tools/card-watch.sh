#!/bin/bash
# card-watch.sh: read the Reel Creator Recent Task page every N seconds until 「View」 shows on the newest card
# (or a max number of rounds), logging the visible texts and a screenshot per round. Serves TC-062 / TC-080 (R5-c).
# Usage: tools/card-watch.sh <prefix> [interval s=60] [max rounds=20]. Drives the phone only through device-android.ts
# (texts, shot): it presses nothing.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN/../../../../../.." && pwd)"
P=$1; I=${2:-60}; M=${3:-20}
D() { (cd "$ROOT" && node scripts/device-android.ts "$RUN" "$@"); }
for n in $(seq 1 "$M"); do
  T=$(date +%T); X=$(D texts 2>&1 | head -14 | tr '\n' '|')
  echo "$T #$n $X"
  D shot "$P-m$n" >/dev/null 2>&1
  case "$X" in *"|View|"*|*"Good news"*) echo "$T done"; exit 0;; esac
  sleep "$I"
done
