#!/bin/bash
# reset-signin.sh: the pm clear reset of the R2-a rows in one call: name the case, pull the logs, `pm clear` PowerDirector,
# check testserver.config is still in /sdcard/cyberlink/PDR/ (Stage), then sign in with the phone's Google account
# through recipes/reset-signin.steps (never a password) and end on the Launcher Home.
# Usage: tools/reset-signin.sh <case ID>      Serves: R2-a TC-003, TC-010, TC-126, TC-011; copied for R3-a (2026-12-10) TC-001, TC-003, TC-010, TC-126, TC-011.
# Serial from the run folder's .serial; every press goes through device-android.ts.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN" && git rev-parse --show-toplevel)"
S="$(cat "$RUN/.serial")"; PKG=com.cyberlink.powerdirector.DRA140225_01; dev() { node "$ROOT/scripts/device-android.ts" "$RUN" "$@"; }
dev case "$1" || exit 1
dev pull-logs "R3-a-pre-clear-$1" | head -1
adb -s "$S" shell pm clear $PKG || exit 1
adb -s "$S" shell ls /sdcard/cyberlink/PDR/testserver.config || { echo "testserver.config missing: put it back before the launch"; exit 1; }
dev do "$ROOT/library/pdr/reel-creator-opus/android/recipes/reset-signin.steps" 2>&1 | grep -v "^waited" | tail -6 || exit 1
grep -h "bindMemberSuccess" "$RUN"/logs/.live/*.txt | tail -1
dev do "lbl Home ;; waitfor \"Cinematic Reel Creator\" --timeout 15" | tail -1
