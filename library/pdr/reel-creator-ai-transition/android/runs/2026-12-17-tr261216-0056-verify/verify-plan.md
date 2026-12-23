# Verify plan — TR261216-0056 (PDR-A 17.0.0.2612161, R6), ETHAN_HSU's bugs, Samsung Galaxy A53 (SM-A5360)

Scope: the 6 of 10 bugs on the TR's verify list whose Creator is ETHAN_HSU (`bugcodes.txt`). The other 4 are already OK
on QR261216-0066 (ALLENCW_CHEN). Phone: SM-A5360, serial R5CTB22S05Y, Android 15, 1080 × 2400: the phone RD asked P0076
to be retested on. The official APK from the TR's OneDrive zip (MD5 checked), `adb install -r` over 2612151, data kept.
The A55 (R5CXA1FBTFJ, where the MUI bugs were filed) is the fallback only if the A53 has no failed task to open.

| Bug | RD root cause → Solution | What to check |
|---|---|---|
| DRA262611P0076 | No fix: not reproducible on a Pixel 9a; suspects the A53 reports a longer video track. Solution N/A, asks for a retest on the A53 (and another device) | The exact clips attached to the ticket on the A53: source 1 s, 3 s, 30 s, 3:00 and control_1s_no-padding. Selected length and CTA price of each (expect 1 / 3 / 30 / 180 at 1 credit/s; note Mode, resolution and rate on screen). Then Enhance the 30 s clip and read the ledger charge. If it still bills one extra second: what MediaStore / MediaExtractor say about each clip's length |
| DRA262612P0145 | The fixed-photo Add Media title used a new English-only resource → composed from the translated photo prompt + counter; the other strings were already translated on the branch | (a) APK: every `reel_creator_*` string and the What is Reel Creator? text (`cine_story_tutorial_content`) in all 26 languages; (b) on screen German (filed repro), Japanese, Korean, Arabic: 「Use」, type label, Add Media title, minimum and maximum toasts, 「Your media」, the 「?」 sheet |
| DRA262612P0148 | Different words for 「you」 in CHS → strings changed to 「您」 | CHS Send Feedback: every tab / field / hint / consent line / leave dialog; no 「你」 left (also in the APK's feedback_* strings) |
| DRA262612P0155 | NLD strings updated (send_feedback, error_dialog_title_try_different_content, btn_view_details, anime retry text) | NLD: 「Details bekijken」 pill, 「Probeer andere inhoud」 dialog title, 「Feedback verzenden」 page title |
| DRA262612P0164 | DAN strings updated. RD: the two template names are CMS text, not in the app; asks for a separate ticket to PM | DAN: 「Prøv andet indhold」 dialog title; template names 「Selfie Rystelse」 / 「Gående Forskydning」 as shown now |
| DRA262612P0165 | NOR strings updated. Same note about the two template names | NOR: 「Prøv annet innhold」 dialog title; template names 「Selfie Rystelse」 / 「Gående Forskyvning」 as shown now |

P0164 / P0165: the bug names the template names too. If they still read in title case the original symptom is partly
there while RD asks to split it: RD's reading against the filed Expect Result, so it goes to the user before the verdict.

## Journey
- **Segment A (English):** launch, server, account, tier → Video Enhance, the five clips (P0076) → Enhance the 30 s clip → ledger.
- **Segment B (languages, last):** German → Japanese → Korean → Arabic (P0145) → Simplified Chinese (P0148) → Dutch (P0155) →
  Danish (P0164) → Norwegian (P0165); restore English. Needs one failed Reel Creator task in Recent Task and one finished one.

Cost: about 30 credits for the one Enhance. No reel generation unless Recent Task has no finished task.
