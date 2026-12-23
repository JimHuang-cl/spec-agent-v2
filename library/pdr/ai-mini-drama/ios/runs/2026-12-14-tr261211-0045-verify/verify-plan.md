# Verify plan — TR261211-0045 (16.9.0.190090, iOS)

Phone: QADM_iPhone_17_Air. Installed today: 16.8.6 (190051) → needs 16.9.0 (190090) from TestFlight, installed
over the app (`app-setup.ts install 16.9.0 190090`, never uninstall).

## DRI261897P0024 — template name vs cover title
- RD note: none (no resolve note). PM (JASMINE_HUANG, 2026-10-28): "Update UI Name : Proposal Across Lifetimes"
  → the fix is a CMS rename of the template to match the cover art; no app change.
- Expected: every place the template name shows reads 「Proposal Across Lifetimes」, the same as the cover lettering.
- Cost: no generation; Make my version opens the chat (no turn sent, unless it counts a daily chat — check).
- Journey (one pass): Launcher (Account line from ☰) › AI Mini Drama › More › Family & Life card caption + cover ›
  detail page title + cover frame › Make my version › chat cover bubble label + cover. Also: Search / Home rows if
  the template shows there.
- Side effects: the renamed caption in each place (truncation on the card, detail title wrap, bubble label).
