#!/bin/sh
# Relaunch PowerDirector (en-US) and open Reel Creator every INTERVAL s until its Home lists a Photos & Videos
# category (TEXT, default "Trending"), up to TRIES times. Prints each try's category list.
# Usage: sh tools/wait-cms.sh [TRIES=5] [INTERVAL=60] [TEXT=Trending]
# Fixed R3-b (2026-12-10): closes the launch intro (opening_looper cancel_button) before the Pro page.
# Serves R2-c (2026-12-09): the Stage CMS served only Cinematic and Transitions at the segment start.
# Drives the phone only through scripts/device-android.ts (serial from the run folder's .serial).
RUN=$(cd "$(dirname "$0")/.." && pwd); ROOT=$RUN
while [ ! -f "$ROOT/scripts/device-android.ts" ]; do ROOT=$(dirname "$ROOT"); done
T=${1:-5}; I=${2:-60}; X=${3:-Trending}; n=1
while [ $n -le $T ]; do
  out=$(node "$ROOT/scripts/device-android.ts" "$RUN" do "launch --lang en-US ;; ?waitfor \"cancel_button|IAP_Back|Cinematic Reel Creator\" --timeout 25 ;; ?id cancel_button ;; ?waitfor \"IAP_Back|Cinematic Reel Creator\" --timeout 15 ;; ?tapif [AID]IAP_Back ;; waitfor \"Cinematic Reel Creator\" --timeout 15 ;; lbl Cinematic Reel Creator ;; waitfor image_template_card --timeout 20 ;; ?waitfor \"$X\" --timeout 8 ;; texts" 2>&1)
  echo "try $n $(date +%H:%M:%S): $(echo "$out" | grep -E '&#|Trending|Daily|Recap|Cinematic|Transitions' | grep -v 'Reel Creator' | tr '\n' ' ')"
  echo "$out" | grep -q "found after.*$X" && { echo "found $X"; exit 0; }
  n=$((n+1)); [ $n -le $T ] && sleep "$I"
done
echo "not found after $T tries"; exit 1
