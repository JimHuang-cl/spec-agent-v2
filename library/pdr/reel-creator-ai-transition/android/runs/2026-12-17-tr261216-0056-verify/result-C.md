# Result C — TR261216-0056 verify, failed-task strings (2026-12-17 12:29–12:52 and 13:29–13:35)

- Build 17.0.0 (2612161), SM-A5360 (R5CTB22S05Y), Android 15, Stage, cltqauiap2@gmail.com, Pro (test subscription bought again at 12:48 after it lapsed).
- Interrupted at 12:52 by a restart of the Mac; finished from the same failed task by `tools/failed-card.sh`.
- Failed task: three reels (Selfie Shake 01, Travel Recap 01, Selfie Shake 02) all generated; Image to Video, Seedance 2.0, with a portrait was refused
  (「Custom 1」, View Details, 「Try Different Content / Credits have been refunded」). So the pill and the dialog were seen on an **Image to Video** task,
  not a Reel Creator one. The APK has one English 「View Details」 and one 「Try Different Content」 string; DAN and NOR have one title each.
- Credits: 24452 → 24136 (the three reels; the refused task was refunded).

| Bug | Verdict | Seen |
|---|---|---|
| DRA262612P0155 | FIXED | 「Details bekijken」, 「Probeer andere inhoud」 (and 「Feedback verzenden」 in segment B) |
| DRA262612P0164 | NEEDS DECISION | Dialog 「Prøv andet indhold」 right; template names still 「Selfie Rystelse」 / 「Gående Forskydning」 |
| DRA262612P0165 | NEEDS DECISION | Dialog 「Prøv annet innhold」 right; template names still 「Selfie Rystelse」 / 「Gående Forskyvning」 |

Side effects: none seen on the pills and dialogs (one line, centred, not cut).
Other observation: the Dutch dialog body lacks its verb: 「Je inhoud kan onze servicevoorwaarden.」 (EN 「Your content may violate our terms of service.」); DAN and NOR are complete.
Evidence: screenshots/…_P0155 / P0164 / P0165 _03_details_pill.png, _04_dialog_title.png.
Restored: English, the pushed photos (Pictures/segc) removed, log capture stopped. Left: media volume 0, the Pro test subscription, three new reels and one failed Image to Video task.
