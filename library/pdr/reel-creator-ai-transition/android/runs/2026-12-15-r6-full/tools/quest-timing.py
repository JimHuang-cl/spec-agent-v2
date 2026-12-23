# TC-080. Pipe Reel Creator's cache to python3 tools/quest-timing.py.
# Retain only timestamps, status and counts for Creative Reel timing checks.
import datetime
import json
import pathlib
import sys

run = pathlib.Path(__file__).resolve().parents[1]
with (run / 'quest-timing.jsonl').open('a') as log:
    for item in json.load(sys.stdin):
        start = item['createdTimestamp']
        apply = item.get('applyTimestamp')
        if item.get('totalCredit') not in (70, 90):
            continue
        stamp = lambda ms: datetime.datetime.fromtimestamp(ms / 1000).astimezone().isoformat(timespec='milliseconds')
        row = dict(price=item.get('totalCredit'), created=stamp(start), applied=stamp(apply) if apply else None,
                   uploaded=len(item.get('uploadedMediaIds') or []),
                   status=item['resultStatus']['a'], sampled=datetime.datetime.now().astimezone().isoformat())
        print(json.dumps(row), file=log)
        print(row)
