#!/bin/bash
# Prints the phone's Wi-Fi download rate about every half second (bytes received on wlan0, read only).
# Usage: tools/rx-rate.sh [samples=40]   Serves TC-009, TC-011 (R5-a): is a stalled example short of data?
# The sums are done on the computer: the phone's shell counts in 32 bits.
cd "$(dirname "$0")/.."
adb -s "$(cat .serial)" shell "i=0; while [ \$i -lt ${1:-40} ]; do echo \$(date +%s.%N) \$(grep ' wlan0:' /proc/net/dev); sleep 0.5; i=\$((i+1)); done" |
  awk 'n++ { dt=$1-t; printf "%.2f  %.1f Mbps\n", $1, ($3-b)*8/1e6/dt } { t=$1; b=$3 }' 
