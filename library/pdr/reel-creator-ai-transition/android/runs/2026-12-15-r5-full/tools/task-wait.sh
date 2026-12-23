#!/bin/bash
# task-wait.sh: wait for the newest Reel Creator task to end, reading the task cache (KP-254, status only, never the
# whole file) and the screen's texts every 15 s; prints one line when the status changes and exits on Success,
# ApplyFail, UploadFail, NetworkError or an in-app 「Good news!」 notice. Serves TC-054 / TC-069 / TC-080 (R5-c).
# Usage: tools/task-wait.sh [max seconds=1500]. Presses nothing.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN/../../../../../.." && pwd)"
SER=$(cat "$RUN/.serial" 2>/dev/null); MAX=${1:-1500}; T0=$(date +%s); LAST=""
D() { (cd "$ROOT" && node scripts/device-android.ts "$RUN" "$@"); }
while [ $(( $(date +%s) - T0 )) -lt "$MAX" ]; do
  S=$(adb -s "$SER" shell cat /sdcard/Android/data/com.cyberlink.powerdirector.DRA140225_01/files/CinematicReelCreator/reel_creator_agent_ark_task_cache.list 2>/dev/null | python3 -c "import json,sys; t=json.load(sys.stdin)[0]; print(t['resultStatus']['a'])" 2>/dev/null)
  [ "$S" != "$LAST" ] && echo "$(date +%T) status $S" && LAST=$S
  X=$(D texts 2>/dev/null | head -3 | tr '\n' '|')
  case "$X" in *"Good news"*) echo "$(date +%T) notice: $X"; D shot "notice-$(date +%H%M%S)" >/dev/null; exit 0;; esac
  case "$S" in Success|ApplyFail|UploadFail|NetworkError) echo "$(date +%T) end $S"; D shot "taskend-$(date +%H%M%S)" >/dev/null; exit 0;; esac
  sleep 15
done
echo "$(date +%T) timeout"
