#!/usr/bin/env python3
# Tap 「Generate」 on an open Reel Creator preview page and time the task from the app's own task cache (KP-254):
# prints one line each time the newest task's status, uploaded-file count or apply time changes, until it ends.
# Photos & Videos tasks write no upload or apply line to logcat (KP-125), so the cache file is the app's record of both.
# Usage: tools/gen-timing.py <run label> [max seconds] [--watch <sessionId>]  (--watch: no tap, follow a task already running)     Serves: TC-084 (R4-f). Prints no token or key.
import json, subprocess, sys, time, pathlib
run = pathlib.Path(__file__).resolve().parent.parent
repo = subprocess.check_output(['git', '-C', str(run), 'rev-parse', '--show-toplevel'], text=True).strip()
serial = (run / '.serial').read_text().strip()
pkg = 'com.cyberlink.powerdirector.DRA140225_01'
cache = f'/sdcard/Android/data/{pkg}/files/CinematicReelCreator/reel_creator_agent_ark_task_cache.list'
label, limit = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2].isdigit() else 1800
out = open(run / 'tools' / 'gen-timing.log', 'a')
def say(*a):
    s = time.strftime('%H:%M:%S ') + label + ' ' + ' '.join(map(str, a)); print(s, flush=True); out.write(s + '\n'); out.flush()
def device(*a): return subprocess.run(['node', 'scripts/device-android.ts', str(run), *a], cwd=repo, capture_output=True, text=True).stdout.strip()
def tasks():
    r = subprocess.run(['adb', '-s', serial, 'exec-out', 'cat', cache], capture_output=True, text=True).stdout
    try: return json.loads(r)
    except Exception: return None
def clock(ms): return time.strftime('%H:%M:%S', time.localtime(ms / 1000)) if ms else '-'
def key(t): return t.get('createdTimestamp')
watch = sys.argv[sys.argv.index('--watch') + 1] if '--watch' in sys.argv else None
before = {key(t) for t in (tasks() or []) if str(t.get('sessionId')) != watch}
off = float(subprocess.check_output(['adb', '-s', serial, 'shell', 'date', '+%s.%N'], text=True)) - time.time()
say(f'phone clock minus computer clock {off:.2f} s')
say(f'watching {watch}') if watch else say(device('tap', '472', '2158', '--on', 'reelCreatorPreviewGenerate|Generate'))
t0 = time.time(); last = None
while time.time() - t0 < limit:
    new = [t for t in (tasks() or []) if key(t) not in before]
    if new:
        t = new[0]; st = t.get('resultStatus'); st = st if isinstance(st, dict) else {'a': st}
        now = (st.get('a'), st.get('b'), len(t.get('uploadedMediaIds') or []), clock(t.get('createdTimestamp')), clock(t.get('applyTimestamp')), t.get('totalCredit'), bool(t.get('resultPath')))
        if now != last:
            say(f'+{time.time()-t0:.1f}s task {t.get("sessionId")} status={now[0]} progress={now[1]} uploaded={now[2]}/{len(t.get("mediaSources") or [])} created={now[3]} applied={now[4]} credit={now[5]} downloaded={now[6]}')
            if last is None or last[0] != now[0]: device('shot', f'{label}-{str(now[0]).lower()}')
            last = now
        if str(now[0]) in ('Success', 'ApplyFail', 'UploadFail', 'NetworkError'): break
    time.sleep(1.5)
else: say('stopped watching at the time given')
