#!/usr/bin/env python3
# c2pa-summary.py: run c2patool on saved files and print one summary line each (AIGC Watermark C2PA rows
# TC-117, TC-118, TC-121 and the On / Off saves of R6-b). Writes <file>.c2patool.json / .err beside each file.
# Usage: python3 -I tools/c2pa-summary.py <file> [<file> ...]   (c2patool from PATH, /opt/homebrew/bin)
import json
import subprocess
import sys

for f in sys.argv[1:]:
    base = f.rsplit('.', 1)[0]
    p = subprocess.run(['c2patool', f], capture_output=True, text=True)
    open(base + '.c2patool.json', 'w').write(p.stdout)
    open(base + '.c2patool.err', 'w').write(p.stderr)
    try:
        d = json.loads(p.stdout)
    except Exception:
        print(f'{f}: no manifest ({(p.stderr or p.stdout).strip()[:120]})')
        continue
    ms = d.get('manifests', {})
    parts = []
    for k, m in ms.items():
        gen = m.get('claim_generator') or ','.join(c.get('name', '') for c in m.get('claim_generator_info', []))
        si = m.get('signature_info', {})
        acts = []
        for a in m.get('assertions', []):
            if 'actions' in a.get('label', ''):
                for ac in a['data'].get('actions', []):
                    acts.append(f"{ac.get('action')} {str(ac.get('digitalSourceType', '')).rsplit('/', 1)[-1]}")
        parts.append(f"[{gen} | issuer {si.get('issuer')} cn {si.get('common_name')} | ingredients "
                     f"{len(m.get('ingredients', []))} | {'; '.join(acts)}]")
    codes = sorted({s.get('code') for s in d.get('validation_status', [])})
    print(f"{f}: {len(ms)} manifest(s), state {d.get('validation_state')}, status {codes} " + ' '.join(parts))
