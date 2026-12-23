# PowerDirector: QA Reports

Read with `qa-report` (`node scripts/profile.ts pdr qa-report`). PowerDirector QRs follow the skill as written
(lettered Details, evidence on each eBug).

- **Test Result prefix:** `PDR-A` on Android, `PDR-i` on iOS (`product.json`).
- **Template:** Standard Report is `QRTemplateID=14564` on the PDR-A TRs (first filing QR261103-0039, 2026-11-03) and `QRTemplateID=19038` on the PDR-I TRs (first filing QR261215-0015, 2026-12-15; its OS list offers iOS 15–18 only, so a newer iOS stays unticked and Details names it).
- **Account line:** read from the Launcher ☰ menu, the account at the top, with its tier.
- **Filled example draft:** `library/pdr/ai-mini-drama/android/runs/2026-11-03-tr261102-0018-verify/qr-draft.json`.
- **One journey on AI Mini Drama:** order the checks along the drama's stages, so one drama carries every bug it
  passes: a new chat checks the empty-chat and outline bugs, then the character stage, then storyboard, then video
  settings. Reuse a drama already in History at the right stage; count chat turns against the daily free chats.
- **Side effects, the case that made the rule:** DRA262610P0354's new 「You'll have N left」 line was in the page
  source but grey on the blue Create storyboard card (1.6:1). Check every card sharing the component (storyboard,
  update and video cards) and that Generate still charges what the line said.
- **iOS template (2026-12-16, TR261215-0042):** Standard Report is `QRTemplateID=19038` on PDR-i TRs. Fields as on
  Android except the build number is `#BuildNumber` (not `#BuildNo`); Operation System offers 「iOS 18」…「iOS 15」 and OS
  Language 「9 Languages」 / 「11 Languages」, plus a Browser 「Safari」 box. The bug rows list only bugs still 「Not yet
  verified」 on the TR: before drafting, re-read the TR (`ecl_query.py tr <TR>`): another tester may have verified the
  bug already (DRI261900P0005 was verified by SAM_CHANG's QR261216-0032 while ours was in review).
