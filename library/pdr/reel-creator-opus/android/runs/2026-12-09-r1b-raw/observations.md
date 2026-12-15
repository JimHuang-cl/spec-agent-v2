# Observations — R1-b with raw commands only (phase TR), 2026-12-09

- **O-1** (setup, before TC-040): the app was signed out at the start (Mine showed 「User Sign in」). Signed in again with the
  phone's Google account button through Chrome (Chrome's sync offer declined); the first return to the app said
  「Account Not Found」 with 「No Internet Connection」 behind it although the network was fine (ping 0 % loss), and
  「Switch Account」 → 「Tap to Retry」 → Google again signed in (「You're signed in」). Same as R1-a's DNS blip.
  Account PDRA on Free, credits 0 (shared account).
- **O-2** (TC-026, TC-033): after rc-photo-15…42 were remade at the same paths (grey base instead of colour), Add
  Media's grid showed the new images while the preview page's 「Your media」 thumbnails showed the older coloured
  ones (cached thumbnails). Off-case; parked as I-103.
- **O-3** (TC-040, TC-026): `CreditSystemManager checkFeatureCredit … getCreditSystemFeatureListByFeature …
  JsonSyntaxException: Expected BEGIN_OBJECT but was STRING` is logged at app start (15:49:54) and at the preview
  page open (15:57:04), as in R1 (DRA262612P0080, the Generate error). No R1-b row generates, so no row is affected.
- **O-4** (TC-030, TC-037): a 1100-px swipe on Add Media's grid flings past the picked rows by an uneven amount; an
  800-px swipe moved exactly three rows each time. Picks were read from the frames before each tap.
