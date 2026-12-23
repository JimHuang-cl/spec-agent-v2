#!/usr/bin/env python3
# Copy a finished reel the app has downloaded (task cache resultPath, KP-254) to the computer, print its size, length and
# streams, and make a contact sheet of one frame every 2.5 s. Read only on the phone; prints no token.
# Usage: tools/result-sheet.py <CASE-ID> [sessionId]   (default: the newest task)
# Serves: TC-055, TC-057 - TC-063, TC-077, TC-085 (R5-d). Writes recordings/<ID>-result.mp4, screenshots/<ID>-result-sheet.jpg
import json, subprocess, sys, pathlib
run = pathlib.Path(__file__).resolve().parent.parent
serial = (run / '.serial').read_text().strip()
base = '/sdcard/Android/data/com.cyberlink.powerdirector.DRA140225_01/files/CinematicReelCreator/'
ts = json.loads(subprocess.check_output(['adb', '-s', serial, 'exec-out', 'cat', base + 'reel_creator_agent_ark_task_cache.list'], text=True))
t = next(x for x in ts if len(sys.argv) < 3 or str(x['sessionId']) == sys.argv[2])
print('task', t['sessionId'], t.get('templateName'), 'language', t.get('language'), 'ratio', t.get('aspectRatio'), 'credit', t.get('totalCredit'), 'downloaded', bool(t.get('resultPath')))
if not t.get('resultPath'): sys.exit('not downloaded yet')
mp4 = run / 'recordings' / f'{sys.argv[1]}-result.mp4'
subprocess.run(['adb', '-s', serial, 'pull', t['resultPath'], str(mp4)], check=True, capture_output=True)
print(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'compact', str(mp4)], text=True))
jpg = run / 'screenshots' / f'{sys.argv[1]}-result-sheet.jpg'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(mp4), '-vf', 'fps=1/2.5,scale=216:-1,tile=8x3:padding=4', '-frames:v', '1', str(jpg)], check=True)
print(jpg)
