#!/bin/zsh
# Follow the newest card of Reel Creator's Recent Task (page already open) until it offers View / Retry / View Details.
# Reads the page every ~4 s, prints a line and takes a screenshot when the first card's texts change, plus one per minute.
# Usage: tools/card-watch.sh <CASE-ID prefix> [max seconds]     Serves: TC-067, TC-069, TC-070 (R4-d)
run="$(cd "$(dirname "$0")/.." && pwd)"; repo="$(cd "$run" && git rev-parse --show-toplevel)"; cd "$repo"
id=$1; max=${2:-540}; s=$SECONDS; last=""; n=0; lastshot=-99
while (( SECONDS - s < max )); do
  e=$(node scripts/device-android.ts "$run" els 2>&1)
  # first card only: from the first processing/thumbnail card to the second card_background
  c=$(print -r -- "$e" | awk -F' \\| ' '/card_background/{k++} k==1 && ($2 ~ /processing|remaining|time_left|progress|action|retry|download|minute|status|output_length|tv_/) {printf "%s=%s; ",$2,$3}')
  if [[ "$c" != "$last" ]] || (( SECONDS - lastshot >= 60 )); then
    n=$((n+1)); f="$id-w$(date +%H%M%S)"
    node scripts/device-android.ts "$run" shot $f >/dev/null 2>&1
    print "$(date +%T) +$((SECONDS-s))s [$f] $c"; last="$c"; lastshot=$SECONDS
  fi
  print -r -- "$c" | grep -qE "action_pill=(View|Retry|View Details|Try)" && exit 0
  sleep 3
done
print "still going after ${max}s"; exit 2
