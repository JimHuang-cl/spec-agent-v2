#!/bin/sh
# Rebuild the batch: drafts + frames (build.py), boxes, boxed frames copied over the draft images, review page.
set -e
cd "$(dirname "$0")/.."
S=../../../../../../.claude/skills
python3 generators/tail.py
python3 generators/build.py
python3 generators/boxes.py
rm -rf upload upload_filing
python3 $S/ebug-draft-generator/scripts/drafts_to_bodies.py 20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0.md --out upload/bodies.json --stage upload/
python3 $S/ebug-tr-filer/scripts/make_filing_sheets.py upload/ --boxes boxes.json --no-sheet --out upload_filing/
for f in 20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0_images/*/*.jpg; do b=upload_filing/$(basename "$f"); [ -f "$b" ] && cp "$b" "$f"; done
cd ../../../../../..
node scripts/ebug-review.ts library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-10-mui
