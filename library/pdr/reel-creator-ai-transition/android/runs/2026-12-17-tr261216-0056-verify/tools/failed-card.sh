#!/bin/zsh
# failed-card.sh — P0155 / P0164 / P0165: opens the refused Image to Video task (Custom 1) in one language and captures
# its card pill and dialog. Usage: zsh <run dir>/tools/failed-card.sh <locale> <prefix> <Image to Video's label> (from the repo root).
# The shortcut is tapped by its label: the Launcher's tiles change order between launches.
R=${0:A:h:h}/C
d(){ timeout 90 node scripts/device-android.ts $R "$@" </dev/null 2>&1 | cat; }
d launch --lang $1; d waitfor Stage_Server --timeout 30; sleep 3
d lbl "$3"; sleep 5
d id tv_try_it_now; sleep 3
d texts $2-i2v
d els | grep -iE 'history|recent|btn'
d id ${HIST:-ivHistory}; d waitfor btn_action --timeout 20; sleep 1
d texts $2-card; d els btn_action
d id btn_action; d waitfor action1Button --timeout 10; sleep 1
d texts $2-dialog; d els action1Button
d id action1Button
