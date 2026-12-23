# Verify plan — TR261215-0049 (PDR-A 17.0.0.2612151), 2026-12-16

Asked by the user 2026-12-16 (「請優先處理 Bug verify & SideEffect check」). Scope: the tester's bugs on the TR
(Creator ETHAN_HSU): 45 bugs (list in `rd-notes.json`; filed bodies via `ecl_query.py bug <code>` and the drafts
named below). Build 17.0.0 (2612151) installed over 2612101 on the Sony XQ-BT52 (HQ61563393) 2026-12-16 with
`adb install -r` (APK MD5 4BB57CAA… = `Cyberlink.MD5`). Stage server (yellow Launcher bar, testserver.config), account
acda.test7 via Google (tier read from Mine at the start).

No-phone pre-check done: `apk-precheck.md` (every string RD names now holds the fixed text in 2612151; the screen still
decides CMS text, runtime-built titles and the Pro badge). Every verdict needs the screen on 2612151.

## Segments (one subagent each, in this order)

### V-EN — English, non-string bugs (Sony, system language en-US)
Order along the app: Launcher → Reel Creator → editor → My Artwork → Video Enhance.
- **DRA262612P0081** Launcher / AI Magic: Reel Creator shortcut and card still read 「Cinematic Reel Creator」. No resolve
  note; SAM_CHANG 「CMS issue」, JASMINE_HUANG 「update cms data」. Check the Launcher shortcut and AI Magic's card name
  (and the zh-Hant name if the language segment passes). Drafts: `ebugs/2026-12-04-r1/`.
- **DRA262612P0143** Reel Creator Home section titles cut at the bottom in every language. RD: shelf title height now
  follows its text (was fixed 22 dp). Check in English here and in every language segment (crop of the header).
  Side effects: spacing to the cards, single line, long titles. Drafts: `../../reel-creator-ai-transition/android/ebugs/2026-12-10-mui/`.
- **DRA262612P0217** Micro Cinema completion notification drops back to the Launcher; **DRA262612P0218** first View of a
  completed Travel Recap closes during loading. RD (both): the result page opened before the background download
  finished; getTaskResult now waits up to 5 min for the running download, then opens it (error on timeout). Check: let
  a task finish and open it at once from the notification and from Recent Task 「View」 while the download is still
  running; the result opens (not the Launcher, no close). Side effect: an already-downloaded result opens at once; a
  failed download shows an error, not a silent close. Needs a generation per path (credits as needed).
- **DRA262612P0191** Editor Time reads past the project end (00:07/00:05) after a Reel Creator reel. RD: preview scroll
  events scoped to their Activity; stale events ignored after the editor resumes. Check: a 5-s editor project, open
  Reel Creator from the editor, view a result, come back: Time stays within 00:05, playhead/timeline in place; play
  and scrub still work. Drafts: `../../reel-creator-ai-transition/android/ebugs/2026-12-11-r2/`.
- **DRA262611P0403** My Artwork: the 「Recent」 header still Bold. RD: 「Recent」 now uses the Medium (Semibold) font of the
  feature row titles; size, colour and position unchanged. Check with the view dump (`android-viewdump.ts` if the
  debuggable build is in place, else visual comparison with the row titles). Drafts: `../../recent-task-model-info/android/ebugs/2026-11-30-design/`.
- **DRA262611P0076** AI Video Enhance: clips of exactly 1 s, 3 s, 30 s, 3:00 billed one extra second (filed on the
  Galaxy A53). RD: cannot reproduce on Pixel 9a; price = ceil(selected seconds) × rate from the container duration;
  suspect the A53's longer video track. Use the source clips attached to the ticket
  (2026-12-01_P0076_source-clips.zip). Check the selected length and price on the Sony; if the Sony prices them right
  while the bug was on the A53, the verdict needs the A53 (Hold until then, tell the user). Drafts: `../../video-enhance/android/ebugs/2026-11-10-r1/`.

### V-MUI-1 … V-MUI-n — one language per walk (23 languages)
Per language, the screens the language's bugs name (from `apk-precheck.md`), plus the Home header crop (P0143):
CHS (P0148, P0167) · ESP (P0149) · KOR (P0150) · FRA (P0152) · ITA (P0153, P0169) · RUS (P0154, P0183 footer) ·
NLD (P0155, P0170) · IND (P0156) · THA (P0157) · ESM (P0159, P0172) · ARA (P0146, P0160, P0173) · VIT (P0161, P0174) ·
PLK (P0147, P0162, P0175) · TRK (P0146, P0163, P0176) · DAN (P0147, P0164, P0178) · NOR (P0147, P0165, P0179, P0185) ·
UKR (P0147, P0166, P0180) · DEU (P0145, P0168, P0182) · HIN (P0171) · JPN (P0181) · SVE (P0147, P0177) · FAR (P0147) ·
HEB (P0147). Footer bugs P0181–P0185: RD's layout fix applies to every language; check the three Pro-page footer links
whole in each walk. RTL layout unmirrored is expected (KP-151). Recipes: `recipes/mui-walk-*.steps`,
`2026-12-10-mui/tools/mui-screen.py`. Nothing generated; Generate on Free opens the Pro page (where the footer is).
Off-scope from the pre-check: NLD and ARA Send Feedback consent line likely blank → Other observations only.

Language switching: the Sony is Android 12 and `launch --lang` fails on it (R4 O-2); per-app locales need Android 13+
(the Samsung A55 R5CXA1FBTFJ, where the bugs were found). Device for these segments: the user's call.

## Log
- 2026-12-16: plan written; V-EN next on the Sony.
- 2026-12-16: user chose the Sony for the MUI walks (「Use the Sony」): system language switched in Android Settings › Languages per language (launch --lang fails on Android 12), restored to en-US,th-TH at the end. MUI segments start once V-EN has released the phone.
- 2026-12-16: user ruling: ARA P0173 (badge 「59%」 over 「خصم」) and TRK P0176 (「59%」) are OK — follow RD's fix (「ARA and TRK are OK, follow RD's fix」).
- 2026-12-16: TR re-read: DRA262612P0081 (Fail) and DRA262612P0143 (Close) were already verified by another tester's QR, matching our verdicts; they leave our QR (43 rows left).
- 2026-12-16: user ruling (replaces the earlier ARA/TRK one): for every bug that needed a decision, follow a comment that says which way; with none, use the bug's Expected Result. Checked `ecl_query.py rd` (no PM/RD comments on any; resolve notes only): ITA P0169 OK (RD's note: Title Case by the linguist's ITA rule); RUS P0154 OK and the DAN P0164 / NOR P0165 template names out of scope (RD's note: CMS, separate ticket to PM; P0164/P0165 stay Hold for the dialog); ARA P0173, TRK P0176, NOR P0179 **Fail** (badge number format / word order differs from the Expected Result, not addressed by any note).
- 2026-12-16: user: 「file it without those two and stop for now」: P0145 and P0148 moved to Hold (not fully seen on screen), V-MUI-E stopped, QR filed with the other 37 rows.
- 2026-12-16: V-MUI-E finished on 2612151: P0145 OK (26/26 languages), P0148 OK on the filed steps (RD's wrong-account text not seen on screen). **No second QR filed:** at 19:21 SAM_CHANG moved the six unverified bugs (P0076, P0145, P0148, P0155, P0164, P0165) from TR261215-0049 to TR261216-0056 (R6, build 17.0.0.2612161, due 2026-12-17), so TR261215-0049 has no row for them (48 Pass, 7 Fail, 0 not verified) and the 2612151 verdicts cannot be filed on the new TR. R6 also fixes DRA262612P0102 (Add Media title wording), so P0145's title must be read again there.
