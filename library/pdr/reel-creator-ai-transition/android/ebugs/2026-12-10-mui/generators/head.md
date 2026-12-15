# Reel Creator — AI Transition (Android) — eBug drafts, MUI run, PDR-A 17.0.0 build 2612041

**Source:** pdr-spec-agent-v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-10-mui/` — MUI phase of draft `drafts/20261204-153133` (approved v1, TC-095 – TC-121; REQ-006), 2026-12-10 16:45 → 19:40 (UTC+8): TC-095 from the APK of 17.0.0 (2612041), TC-096 – TC-121 walked on Samsung SM-A5560 (Galaxy A55) / Android 17 (adb R5CXA1FBTFJ), build 17.0.0 (2612041), TR261204-0027, Stage server, account PDRA (qaapp.pdra@gmail.com). Tally: `runs/2026-12-10-mui/report.md`.

**Status:** reviewed 2026-12-11 (`decisions.md`, 「file all of them」); all 24 entries filed over the API on TR261204-0027 (build 2612041), source tag [AIAgent]: DRA262612P0143 – P0166 (`filed_bugcodes.md`).

**Filed by:** ETHAN_HSU on 2026-12-11 (Creator read back on every ticket).

Rules: spec-agent-v2 `ebugs.md` step 1, `references/mui.md` §4 and the spec agent v2 overlay (one action per Repro step, a Spec Link with its URL on its own line and an image on every entry, no video). None is failure-related (no generation was started; the sliced logs hold no failure line of this feature and no crash), so no log excerpt is attached. There is no translation sheet (`mui.json` sheet null): each Spec Link is the Design board that draws the English string, and the translations were judged by the run (`mui.md` §3).

**What is drafted:** two layout / truncation bugs for RD (the Home section titles cut in every language, English included; the Polish template name), and translation bugs for PC-Doc: the 18 untranslated Reel Creator strings (`[MUI]`, every language), the Send Feedback label markup (ARA, TRK) and colourless asterisks (seven languages), then one bug per language for the strings left in English there and the translation doubts with a plainly better wording that a walk showed on screen (`mui.md` §4 *Better translations are filed*). Doubts that may be an intended name, or that no walk showed, wait for your call in the Translation doubts panel.

**Grouping (mui.md §4).** Strings that are missing or wrong in the same set of languages are one bug: so a language's English leftovers (MAY CMS content, ESM field 1, VIT consent line) and its filed doubts are one bug, while ARA + TRK (markup) and the seven-language asterisk set are bugs of their own. The Home title clipping is not split per language: its cause is the title box, which clips English too (ISS-RCAT-12, QA note).

Legend — Class: Functional / UI / UX · Severity: S1 critical and blocking only, S2 important, S3 moderate, S4 minor · Owner: RD, PM or PC-Doc.
