#!/bin/bash
# reset-signin.sh: the pm clear reset of the R4-a rows on the Sony in one call: name the case, pull the logs, `pm clear`
# PowerDirector, check testserver.config is still in /sdcard/cyberlink/PDR/ (Stage), launch (the phone is in English:
# `launch --lang` fails on this Sony, O-2), pass 「Get Started」, close the holiday paywall (iv_close), sign in with the
# phone's Google account through Chrome (never a password), 「Continue」, and end on the Launcher Home.
# Usage: tools/reset-signin.sh <case ID>      Serves: R4-a TC-003, TC-010, TC-126, TC-011 (2026-12-15); adapted from
# R3's tools/reset-signin.sh. Serial from the run folder's .serial; every press goes through device-android.ts.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; ROOT="$(cd "$RUN" && git rev-parse --show-toplevel)"
S="$(cat "$RUN/.serial")"; PKG=com.cyberlink.powerdirector.DRA140225_01; dev() { node "$ROOT/scripts/device-android.ts" "$RUN" "$@"; }
dev case "$1" || exit 1
dev pull-logs "R4-a-pre-clear-$1" | head -1
adb -s "$S" shell pm clear $PKG || exit 1
adb -s "$S" shell ls /sdcard/cyberlink/PDR/testserver.config || { echo "testserver.config missing: put it back before the launch"; exit 1; }
dev do "launch ;; waitfor \"Get Started\" --timeout 30 ;; lbl Get Started ;; ?id com.android.permissioncontroller:id/permission_allow_button ;; waitfor \"iv_close|cancel_button|IAP_Back|Home\" --timeout 25 ;; ?tapif cancel_button ;; ?id iv_close ;; ?tapif [AID]IAP_Back ;; waitfor Mine --timeout 15 ;; lbl Mine ;; waitfor \"User Sign in\" --timeout 10 ;; lbl User Sign in ;; waitfor \"Forgot Password\" --timeout 25 ;; wait 2 ;; tap 412 1312 ;; waitfor \"all-set|All Set|Continue|Retry\" --timeout 30 ;; activate ;; ?waitfor \"Continue\" --timeout 15 ;; ?id got_it_button ;; waitfor \"@\" --timeout 20" 2>&1 | grep -v "^waited" | tail -4 || exit 1
grep -h "bindMemberSuccess" "$RUN"/logs/.live/*.txt | tail -1
dev do "lbl Home ;; waitfor \"Reel Creator\" --timeout 15" | tail -1
