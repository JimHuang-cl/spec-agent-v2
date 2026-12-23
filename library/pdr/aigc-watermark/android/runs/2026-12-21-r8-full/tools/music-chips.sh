#!/bin/bash
# Copied from R7 (2026-12-18-r7-full/tools) for R8-n.
# music-chips.sh: on the AI Music Generator page, press every chip of one chip row (Genre, Mood or Theme) once: taps each
# fully visible chip not yet pressed (by its centre, --on its name), then drags the row left and repeats until a drag
# shows no new chip. Prints the chips pressed in order and whether each reads selected after its tap.
# AIGC Watermark R6-n and R7-n (copied) control rows TC-342 / TC-350 / TC-358 (one press per chip, editor entries of AI Music Generator).
# Usage: tools/music-chips.sh <row top y> <row bottom y>   (Genre 357 575, Mood 688 906, Theme 1019 1176 on the A55)
# Drives the phone only through scripts/device-android.ts.
here="$(cd "$(dirname "$0")/.." && pwd)"
root="$(cd "$here/../../../../../.." && pwd)"
d() { (cd "$root" && node scripts/device-android.ts "$here" "$@" </dev/null); }
top="$1"; bot="$2"; done_list=""; n=0; idle=0
while [ $idle -lt 2 ]; do
  new=0
  while IFS='|' read -r cls rid name cd box flags; do
    name="$(echo "$name" | sed 's/^ *//;s/ *$//')"
    IFS=',' read -r x y w h <<<"$(echo "$box" | tr -d ' ')"
    [ "$y" -ge "$top" ] && [ "$y" -lt "$bot" ] || continue
    [ "$x" -gt 10 ] && [ $((x + w)) -lt 1070 ] || continue
    grep -qxF "$name" <<<"$done_list" && continue
    d tap $((x + w / 2)) $((y + h / 2)) --on "$name" >/dev/null || { echo "tap failed: $name"; continue; }
    sel=$(d els "tv_name | $name |" | grep -c selected)
    n=$((n + 1)); new=1; done_list="$done_list"$'\n'"$name"
    echo "$n. $name $( [ "$sel" -gt 0 ] && echo selected || echo NOT-selected )"
  done < <(d els tv_name | grep ' tv_name ')
  [ $new -eq 0 ] && idle=$((idle + 1)) || idle=0
  mid=$(( (top + bot) / 2 ))
  d drag 1000 $mid 300 $mid 700 >/dev/null
  sleep 1
done
echo "pressed $n chips"
