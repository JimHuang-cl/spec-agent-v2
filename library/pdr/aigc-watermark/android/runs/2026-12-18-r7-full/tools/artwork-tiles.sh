#!/bin/bash
# artwork-tiles.sh: on My Artwork (AI Magic tab sub-tab or the Pro/Mine page), open the first tile of each named
# category once and come back with system Back, printing what opened (first texts) and a screenshot <TAG>-tile-<n>.png.
# AIGC Watermark entry rows TC-365 / TC-369 (R7-n): every My Artwork tile pressed once. Drives the phone only
# through scripts/device-android.ts.
# Usage: tools/artwork-tiles.sh <TAG> "<category>" ["<category>" …]
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@" </dev/null); }
tag="$1"; shift; n=0
for cat in "$@"; do
  n=$((n + 1))
  line="$(d scrollto "$cat" 540 300 1300 | grep "| $cat |" | head -1)"
  [ -z "$line" ] && { echo "$n. $cat: not found"; continue; }
  y="$(echo "$line" | awk -F'|' '{print $5}' | cut -d, -f2 | tr -d ' ')"
  ty=$((y + 228))
  d tap 168 "$ty" >/dev/null || { echo "$n. $cat: tap failed"; continue; }
  sleep 3
  d shot "$tag-tile-$n" >/dev/null
  echo "$n. $cat → $(d texts | head -6 | tr '\n' '|')"
  d back >/dev/null; sleep 2
  d expect "My Artwork" >/dev/null || echo "   not back on My Artwork after $cat"
done
