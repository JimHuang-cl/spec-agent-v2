# Reel Creator — Opus5.5 templates (Android) — eBug drafts, MUI run, PDR-A 17.0.0 build 2612041

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-opus/android/runs/2026-12-10-mui/` — MUI phase of draft `drafts/20261204-153133` (approved v1, TC-099 – TC-125; REQ-021), 2026-12-10: TC-099 from the APK of 17.0.0 (2612041), TC-100 – TC-125 walked on Samsung SM-A5560 (Galaxy A55) / Android 17 (adb R5CXA1FBTFJ), build 17.0.0 (2612041), TR261204-0027, Stage server, account PDRA (qaapp.pdra@gmail.com), Free. Tally: `runs/2026-12-10-mui/report.md`.

**Status:** reviewed 2026-12-11 (`decisions.md`, 「file all of them」); all 19 entries filed over the API on TR261204-0027 (build 2612041), source tag [AIAgent]: DRA262612P0167 – P0185 (`filed_bugcodes.md`).

**Filed by:** ETHAN_HSU on 2026-12-11 (Creator read back on every ticket).

**Renamed 2026-12-11 (user):** the feature in all 19 Short Descriptions is 「IAP page」, not 「Reel Creator: Pro page」, and OS Language is ticked 「24 Languages」 on each (web Edit form, read back).

Rules: spec-agent-v2 `ebugs.md` step 1, `references/mui.md` §4 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line and an image on every entry, no video). None is failure-related (no generation was started; the sliced logs hold no failure line of this feature and no crash), so no log excerpt is attached. There is no translation sheet (`mui.json` sheet null): the translations were judged by the run (`mui.md` §3).

**Deduped against the sister feature first.** Reel Creator AI Transition and Reel Creator Opus share every Reel Creator screen and string, and the sister's MUI run (`library/pdr/reel-creator-ai-transition/android/ebugs/2026-12-10-mui/`, unfiled) already drafts them: the Home title clipping (ISS-RCAT-12), the PLK template name (ISS-RCAT-13), the 18 untranslated `reel_creator_*` strings and the stale What is Reel Creator? body (ISS-RCAT-14), the Send Feedback markup (ISS-RCAT-15) and white asterisks (ISS-RCAT-16), and the per-language translation bugs (ISS-RCAT-17 – ISS-RCAT-35). This run saw the same strings on the same screens, so none is drafted again (`dedupe.txt` names the sister draft for each); file those once, from the sister batch.

**What is drafted here: Opus's own.** Only this run reached the shared 「PowerDirector Pro」 page (on a Free account below the price, Generate opens it instead of the credit page, ISS-RCO-15 of R2): translation bugs on that page for PC-Doc, one per language (doubts with a plainly better wording that the walk showed, `mui.md` §4 *Better translations are filed*), and footer links that break inside a word, one per language, for RD (observation O-1).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD, PM or PC-Doc.
