# Observations — T-R1b scripts run (2026-12-09)

- **O-1 (TC-027, TC-033; also TC-029).** On the Reel Creator preview page and the template preview (both play a video),
  an Appium element click (`id iv_back`, `id tv_use`) hung about 2 minutes before returning, although the tap had
  landed (the next screen was already shown). A coordinate `tap` on the same control (‹ 79,156; 「Use」 916,2064)
  returned in about 10 s. The R1 recipe `open-add-media.steps` uses `id tv_use` and did not hang at its first use (the
  preview had just opened). Run tooling, not an app defect. Evidence: activity.log 05:02:04 `id iv_back`, 05:14:55
  `id tv_use`; screenshots/TC-027-state.png.
- **O-2 (TC-041, after TC-038).** The album picked in Add Media (rc-opus) stays selected when Add Media is opened again,
  also from another template (Paper Play → Cover Story), so the Video tab then lists that album's clips. Same as the
  no-scripts run's O-1. Evidence: TC-041 result text, screenshots/TC-041-s2.png.
- **O-3 (setup, all rows).** With the bottom panel shown, `els`, `expect` and `waitfor` drop the grid cells as covered
  (the panel's subtree overlaps the grid area), so grid tags and cell states are read only from `source`
  (`select_view` `selected="true|false"`): tools/pick-until.py does that. Tooling note.
- **O-4 (TC-031, TC-036).** Two setup slips from tab scroll state: the Photo tab reopens at the top (KF-006), so a
  coordinate from a scrolled grid hit a picked photo and deselected it; and re-tapping the already-selected Video tab
  keeps its scroll (it resets only when switching from another tab). Both undone at once; recorded in the rows.
