#!/bin/bash
# on-done.sh — wait for the next Reel Creator task to finish (logcat line `applyEffect status: Done`, written by the
# running `device-android.ts logcat` capture in logs/.live/) and then run one device-android.ts command at once,
# so the result is opened while its background download is still running (DRA262612P0217 / P0218: RD's fix makes
# getTaskResult wait for that download). Prints the Done line time and the command's time.
# Usage: tools/on-done.sh [--timeout S] -- <device-android.ts command and args…>
#   e.g. tools/on-done.sh -- tap 910 592          (Recent Task: first card's 「View」)
#        tools/on-done.sh -- tap 400 200          (the system heads-up notification)
#        tools/on-done.sh -- wifi off             (failed-download branch)
# Served: DRA262612P0217, DRA262612P0218 — verify TR261215-0049 V-EN.
set -u
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN/../../../../../.." && pwd)"
TIMEOUT=900; if [ "${1:-}" = "--timeout" ]; then TIMEOUT=$2; shift 2; fi
[ "${1:-}" = "--" ] && shift
LOG="$(ls -t "$RUN"/logs/.live/*.txt | head -1)"
START=$(grep -c "applyEffect status: Done" "$LOG")
T0=$(date +%s)
while :; do
  N=$(grep -c "applyEffect status: Done" "$LOG")
  if [ "$N" -gt "$START" ]; then break; fi
  if [ $(( $(date +%s) - T0 )) -gt "$TIMEOUT" ]; then echo "on-done: no Done line after ${TIMEOUT}s"; exit 1; fi
  sleep 0.2
done
echo "Done line: $(grep "applyEffect status: Done" "$LOG" | tail -1 | cut -c1-23)  seen $(date +%T.%N | cut -c1-12)"
cd "$ROOT" && node scripts/device-android.ts "$RUN" "$@"
echo "command finished $(date +%T.%N | cut -c1-12)"
