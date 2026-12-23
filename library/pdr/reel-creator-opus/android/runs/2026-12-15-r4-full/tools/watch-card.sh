#!/bin/sh
# Watch the first Recent Task card once a minute until it shows 「View」: each round waits up to 60 s for
# 「Downloading」 (polling every 3 s, so a short Downloading state is caught), screenshots PREFIX-mN and
# prints the card's lines with the time. Stays on the page (no taps).
# Exit 0 = done (View or banner), 3 = the first card failed (View Details), 1 = not yet.
# A Reel Creator photo task takes 3-5.5 min: run the watch together with the View / exit steps as ONE Bash call with
# run_in_background and wait for its completion notice (R2-e: foreground calls hit the 3-min tool limit, and
# until-loops on the output file cost extra calls).
# Usage: sh tools/watch-card.sh PREFIX [MAX_MINUTES=2]   (keep a call under ~3 min: the agent tool moves longer
# commands to the background; call it again to go on)
# Fix 2026-12-10 (R2-e): a timed-out `?waitfor` prints "none of \"Downloading|Good news\"", which the old grep took for the
# banner (TC-088 ended after 60 s at 75 %): only text lines (no "waitfor" / "none of" / "found after") count now.
# Fix 2026-12-10: the completion banner 「Good news! …」 covers the page header, so it also ends the watch.
# 2026-12-15 (R4-d): copied from runs/2026-12-10-r3-full/tools/watch-card.sh; serves R4-d TC-067 and the generation rows.
# Serves R2-d TC-067 (2026-12-10: 「stay on the page until the task finishes, reading the card every minute」).
# Drives the phone only through scripts/device-android.ts (serial from the run folder's .serial).
RUN=$(cd "$(dirname "$0")/.." && pwd); ROOT=$RUN
while [ ! -f "$ROOT/scripts/device-android.ts" ]; do ROOT=$(dirname "$ROOT"); done
P=${1:?prefix}; MAX=${2:-2}; n=1
while [ $n -le "$MAX" ]; do
  out=$(node "$ROOT/scripts/device-android.ts" "$RUN" do "?waitfor \"Downloading|Good news\" --timeout 60 --every 3 ;; shot $P-m$n ;; texts" 2>&1)
  card=$(echo "$out" | sed -n '/Tasks are stored\|Good news/,$p' | grep -vE 'Tasks are stored|screenshots/|steps|waitfor' | tr '\n' '|')
  echo "m$n $(date +%H:%M:%S): $card"
  first=$(echo "$out" | sed -n '/Tasks are stored/,$p' | sed -n '2,5p' | tr '\n' ' ')
  txt=$(echo "$out" | grep -vE 'waitfor|none of|found after|steps|screenshots/')
  echo "$txt" | grep -q "Good news" && { echo "done: completion banner at $(date +%H:%M:%S)"; exit 0; }
  # first card only, whole line: 「View Details」 (a failed task) is not 「View」 (fix 2026-12-10 R2-e TC-095: the old grep
  # took a failed card's 「View Details」 for done)
  echo "$out" | sed -n '/Tasks are stored/,$p' | sed -n '2,6p' | grep -qx "View Details" && { echo "FAILED: first card shows View Details at $(date +%H:%M:%S)"; exit 3; }
  echo "$out" | sed -n '/Tasks are stored/,$p' | sed -n '2,6p' | grep -qx "View" && { echo "done: View at $(date +%H:%M:%S)"; exit 0; }
  n=$((n+1))
done
echo "no View after $MAX rounds"; exit 1
