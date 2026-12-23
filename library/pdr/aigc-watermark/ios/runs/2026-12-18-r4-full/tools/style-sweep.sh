#!/bin/bash
# style-sweep.sh — presses every style cell of a horizontal style row once, left to right, and prints
# "<template id> | <price on the main button>" per style (R4-k TC-239 AI Art; reusable for any tool page whose
# style row cells carry `template=` ids). Drives the phone only through device.ts (every press is logged).
# Usage: APPIUM_URL=… tools/style-sweep.sh <row y (points)> [max drags]   Run with the row scrolled to its start.
dir="$(cd "$(dirname "$0")/.." && pwd)"; root="$(cd "$dir/../../../../../.." && pwd)"
D() { node "$root/scripts/device.ts" "$dir" "$@"; }
y="$1"; max="${2:-30}"; seen=""; idle=0
for n in $(seq 1 "$max"); do
  new=0
  while IFS='|' read -r name x; do
    case "$seen" in *"|$name|"*) continue;; esac
    seen="$seen|$name|"; new=1
    D tap $((x + 45)) "$y" > /dev/null
    sleep 0.6
    price=$(D els 2>/dev/null | grep 'creditIconButton.UILabel.subfix' | head -1 | cut -d'|' -f3 | tr -d ' ')
    echo "$name | $price"
  done < <(D els 2>/dev/null | grep 'template=' | sed -E 's/.*template=([^ |]*) *\|[^|]*\|[^|]*\| *([-0-9]+),.*/\1|\2/' | awk -F'|' '$2 >= 0 && $2 <= 330')
  [ $new = 0 ] && idle=$((idle + 1)) || idle=0
  [ $idle -ge 2 ] && break
  D drag 380 "$y" 60 "$y" > /dev/null; sleep 0.8
done
