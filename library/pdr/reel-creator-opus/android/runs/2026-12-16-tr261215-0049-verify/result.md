# Result: verify TR261215-0049 (PDR-A 17.0.0.2612151), 2026-12-16

QR filed: QR261216-0056 (OK=34, Fail=3), read back equal to the approved text; receipt in qr-receipt.json.
Per-bug results: result-V-EN.md, result-V-MUI-A.md to -D.md; user rulings in verify-plan.md (Log).

- Fail: DRA262612P0173 (ARA), P0176 (TRK), P0179 (NOR): badge number format differs from the Expected Result.
- Hold, not on the QR: DRA262611P0076 (needs the Galaxy A53); DRA262612P0145 (seen in full only in German; V-MUI-E
  stopped by the user before any language was recorded); P0148 (wrong-account form not seen); P0155, P0164, P0165
  (dialog needs a moderation-rejected task).
- Verified by another tester first: DRA262612P0081 (Fail), P0143 (Close).

## After the QR: P0145 and P0148 (2026-12-16 evening)
- V-MUI-E on 2612151 (`result-V-MUI-E.md`): P0145 OK in 26/26 languages; P0148 OK on the filed steps (RD's wrong-account text not seen on screen).
- **Not filed.** At 19:21 SAM_CHANG moved the six unverified bugs (P0076, P0145, P0148, P0155, P0164, P0165) to TR261216-0056 (R6, 17.0.0.2612161, due 2026-12-17). These verdicts are for 2612151; a QR on the new TR needs them checked on 2612161. R6 fixes DRA262612P0102 (Add Media title), a text P0145 covers.
- Side effects seen, not filed: FRA 「Sélectionner des photos et des vidéos」 runs under the camera button; RUS / UKR / PLK video-limit toast loses 「05:00」 (Android 12).
