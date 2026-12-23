#!/bin/bash
# p0145-langs.sh — runs p0145-walk.py for several languages, switching the system language with sys-lang.py (V-MUI-E, DRA262612P0145).
# Usage: bash <run dir>/tools/p0145-langs.sh "<TAG>|<English name>|<region or empty>|<locale prefix>" …
# A name starting with = is the native label of a language already in the list (dragged to the top); the argument RESTORE
# puts en-US, th-TH back and removes the others (the list must stay short enough to show whole).
# Checks the locale read back before each walk; a language that fails is reported and the next one goes on (exit 75 stops all).
T="$(cd "$(dirname "$0")" && pwd)"
for l in "$@"; do
  if [ "$l" = RESTORE ]; then python3 -u "$T/sys-lang.py" restore; continue; fi
  IFS='|' read -r tag name region loc <<< "$l"
  echo "=== $tag $(date +%H:%M:%S)"
  if [ "${name#=}" != "$name" ]; then python3 -u "$T/sys-lang.py" top "${name#=}"; elif [ -n "$region" ]; then python3 -u "$T/sys-lang.py" add "$name" "$region"; else python3 -u "$T/sys-lang.py" add "$name"; fi
  st="$(python3 "$T/sys-lang.py" status)"
  if ! grep -q "persist.sys.locale $loc" <<< "$st"; then echo "LANG NOT SET $tag: $st"; continue; fi
  python3 -u "$T/p0145-walk.py" "$tag"; c=$?
  [ $c = 75 ] && exit 75
  [ $c != 0 ] && echo "WALK FAILED $tag"
done
echo "=== end $(date +%H:%M:%S)"
