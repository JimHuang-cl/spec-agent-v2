#!/bin/zsh
# wifi-off-on-upload.sh <serial> <segment dir> [timeout s]
# Segment B, DRA262611P0083: fails a Video Enhance upload for real. Watches the app's logcat for the line
# 「Upload to S3: start」 and turns Wi-Fi off through scripts/device-android.ts the moment it appears, so the upload
# (not the earlier session call) is the step that fails. Run from the repo root right after tapping Enhance; turn
# Wi-Fi back on afterwards with `device-android.ts <segment dir> wifi on`.
serial=$1; seg=$2; limit=${3:-90}
adb -s $serial logcat -c
start=$(date +%s)
while true; do
  if adb -s $serial logcat -d 2>/dev/null | grep -q "Upload to S3: start"; then
    node scripts/device-android.ts "$seg" wifi off; date +"wifi off at %T"; exit 0
  fi
  (( $(date +%s) - start > limit )) && { echo "no upload start within ${limit}s"; exit 1; }
  sleep 0.2
done
