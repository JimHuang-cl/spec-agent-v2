#!/bin/bash
# audio-steps.sh: run several device-android.ts `do` lists in turn and print, after each, whether PowerDirector's
# media AudioTrack is playing and muted (dumpsys audio: state and mutedState of the app's USAGE_MEDIA players), so a
# sound / mute row is judged in one call.
# Usage: tools/audio-steps.sh "<do list 1>" ["<do list 2>" …]   (run from the repo root or anywhere)
# Serves: R2-a TC-017 (template preview volume icon); copied for R3-a TC-017 (2026-12-10) and R4-a TC-013, TC-017 (2026-12-15). Phone serial from the run folder's .serial; the app's uid from
# `dumpsys package`. Reads only; every press goes through device-android.ts.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN" && git rev-parse --show-toplevel)"
S="$(cat "$RUN/.serial")"; PKG=com.cyberlink.powerdirector.DRA140225_01
UID_=$(adb -s "$S" shell dumpsys package $PKG | grep -o 'appId=[0-9]*\|userId=[0-9]*' | head -1 | cut -d= -f2)
for L in "$@"; do
  node "$ROOT/scripts/device-android.ts" "$RUN" do "$L" || exit 1
  echo "audio (uid $UID_): $(adb -s "$S" shell dumpsys audio | grep "u/pid:$UID_/" | grep USAGE_MEDIA | grep -o 'state:[a-z]*\|mutedState:[a-zA-Z, ]*' | paste -sd' ' -)"
done
