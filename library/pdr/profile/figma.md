# PowerDirector: Figma and the design check

Read with `figma` (`node scripts/profile.ts pdr figma`). Where it differs from the skill, this file wins.

- **Android view data from inside the app (user, 2026-11-04, REQ-085/086).** The debuggable build of the design
  check is the installed PowerDirector re-signed by `scripts/android-viewdump.ts prepare` (rdqe-spec-contract-agent's
  viewdump, copied with the user's approval); the first install replaces the app with an uninstall (data cleared)
  only with `--yes-uninstall` (covered by standing QA app reset approval). Tried on the SM-A5360 with 16.8.0 (2611021): the GDPR screen read
  「Welcome to⏎PowerDirector」 #FFFFFFFF 40.08 sp weight 800, 2 lines (`conformance-android.md`).
- **Phone font scale.** The SM-A5360 is at font scale 1.1, so its texts wrap differently from Figma's (the check's
  `lines` note says so); design captures are taken at font scale 1.0 (`conformance-plan.md` §1).
- **Android text against the Android font (user, 2026-11-06).** Figma is drawn for iOS (SF Pro); on Android the
  design check holds weights to the PDRM guideline's Roboto equivalents (Regular 400 → 400, Medium 500 → 500,
  Semibold 600 → Medium 500), KP-066 (`library/pdr/knowledge/design-guideline.md`). Padding is measured from the
  letters' pixels, so a chip narrower only because Roboto is narrower is fine, and a chip whose padding differs is a
  `padding` item, never the next chip's position (`conformance-check.md` §3).
- **Shared screens.** The Launcher is shared with other features: their shortcut tiles with labels, the 「What's
  Trending」 section with its heading and the header of other features' buttons are traced `n/a: other feature: …`
  and left out of this feature's design check (`conformance-check.md` › *Only this feature's part of a shared screen*).
- **Design pass run rules.** Follow `preferences.md` › *QA app resets*.
