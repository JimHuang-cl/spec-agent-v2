# Observations — R1-b re-run by hand, 2026-12-09 (17.0.0 2612041, SM-A5560)

- **O-1 (TC-042, TC-038).** The album chosen in Add Media's dropdown (「rc-opus」, picked in TC-038) was still selected
  when Add Media was opened again from the template preview's 「Use」, while the picks themselves are cleared (KF-003).
  Evidence: dumps TC-042 (album_text 「rc-opus」 before it was set back to 「All」).
- **O-2 (TC-040).** After `pm revoke` killed the app, the relaunch restored the Reel Creator page empty with credits
  「--」; Back once showed the templates, credits still 「--」 (as R1 O-2). screenshots/TC-040-restored-empty.png.
- **O-3 (TC-030 – TC-037).** Add Media's faded (disabled) thumbnails keep `enabled="true"` and `clickable="true"` in
  the page source; the greying shows only in pixels and in the tap's toast. An automated check must read pixels or
  the toast, not the enabled flag.
- **O-4 (TC-038, Q-27).** The 1-s clip took the total from 00:10 to 00:11; the 0.5-s clip after it left 00:11, so a
  half second is not added (rounded down) in the shown total.
- **O-5 (run).** Credits on the Reel Creator pages read 51 (11:05), 151 (11:12) and 51 (12:14): changes by the shared
  PDRA account; this run charged and bought nothing.
