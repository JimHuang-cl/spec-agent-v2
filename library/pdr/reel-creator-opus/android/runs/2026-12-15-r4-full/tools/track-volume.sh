#!/bin/bash
# track-volume.sh: print PowerDirector's active audio tracks from `dumpsys media.audio_flinger` (Active, L dB, R dB):
# on Android 12 (the Sony) dumpsys audio has no mutedState, so an in-app mute shows as the track's L/R dB going to -inf.
# Usage: tools/track-volume.sh      Serves: R4-a TC-017 (2026-12-15). Serial from the run folder's .serial. Reads only.
RUN="$(cd "$(dirname "$0")/.." && pwd)"; S="$(cat "$RUN/.serial")"; PKG=com.cyberlink.powerdirector.DRA140225_01
PID=$(adb -s "$S" shell pidof $PKG | awk '{print $1}')
adb -s "$S" shell dumpsys media.audio_flinger | awk -v p="$PID" 'NF>=20 && $3==p {print "track id "$1" active "$2" L dB "$15" R dB "$16}' | sort -u
