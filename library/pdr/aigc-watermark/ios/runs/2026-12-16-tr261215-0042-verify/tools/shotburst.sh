#!/bin/zsh
# Burst of Appium screenshots (~3/s) for SECONDS into <run dir>/screenshots/burst/, to catch a short-lived in-app
# banner (the Image to Video task-done notification) that `device.ts shot` is too slow for. Used by verify
# DRI261900P0005 step 2. Usage: tools/shotburst.sh <run dir> <seconds>
R=$1; N=$2; S=$(cat $R/.session); mkdir -p $R/screenshots/burst; end=$((SECONDS+N)); i=0
while [ $SECONDS -lt $end ]; do i=$((i+1)); curl -s http://127.0.0.1:4723/session/$S/screenshot | python3 -c 'import sys,json,base64;sys.stdout.buffer.write(base64.b64decode(json.load(sys.stdin)["value"]))' > $R/screenshots/burst/$(date +%H%M%S)-$i.png; done
