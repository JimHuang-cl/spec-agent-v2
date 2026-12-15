# Verify plan — TR261208-0047 (PDR-A 17.0.0.2612081), ETHAN_HSU's bugs, Samsung Galaxy A53 (SM-A5360)

Scope: the 8 of 19 bugs on the TR whose Creator is ETHAN_HSU (`bugcodes.txt`). Phone: Samsung SM-A5360, serial
R5CTB22S05Y, Android 15, 1080 × 2400, 450 dpi (384 dp wide). Build 17.0.0.2612081 from the TR's OneDrive zip (MD5
C0C56AD6… checked), re-signed debuggable with the shared QA key and installed over 2612041 with `install -r`, data kept
(`android-viewdump.ts prepare --apk`), so `android-viewdump.ts dump … --serial R5CTB22S05Y` gives exact view data.

Server: read the Launcher bar at the start (yellow = Stage). Account: read from Launcher ☰ with its tier.

## Bugs, root cause, what to test

| Bug | Area | RD root cause → Solution | What to check (every branch) |
|---|---|---|---|
| DRA262610P0385 | AI Mini Drama › character library filter | Grid drew only the Create tile when filters matched nothing → show Figma §13.27 empty state 「No characters match this filter」 + 「Clear filters」 below the Create tile when filters are active and match nothing; Clear filters clears them | A filter combination with no match shows the Create tile + the message + Clear filters; Clear filters brings back all characters and resets the chips; a filter that matches still shows its characters (no empty state). Look at the empty state against Figma 5014-26418 (PM spec update). Impact: new strings (translation) — glance at one other language only if cheap |
| DRA262611P0406 | Cinematic Reel Creator template card | English string 「Import a photo」 → 「Import a Photo」; translations unchanged | Template card button reads 「Import a Photo」 on several templates. Impact: Image to Image and Image to Video template import buttons share the string → check both read 「Import a Photo」 and fit their button |
| DRA262611P0426 | Cinematic Reel Creator › music library home | Tiles had a fixed size → tiles size to width, grids end in line with 「See All」 and the Personal Library row | By Theme and By Mood grids end 16 dp from the right edge, in line with 「See All」 and Personal Library, on **Creator Music and Meta Music** tabs; measure from page-source bounds / view dump. Tiles not stretched oddly, text not clipped |
| DRA262611P0089 | AI Video Enhance › Add Media | No minimum-length check → a video under 1 s shows 「This video is too short. Try to import another one.」 and does not open Setup; per updated spec (E1) thumbnails are not greyed and MKV stays allowed | Tap a < 1 s video → that toast, Setup not opened; a ≥ 1 s video (e.g. exactly 1.0 s) opens Setup; an MKV opens Setup; thumbnails not greyed. Judge against the updated spec (Figma mppB4GYkuVMVvHrdBeSAAU 405-1108, SAM_CHANG 2026-12-01: 「SPEC changed」) |
| DRA262611P0435 | AI Video Enhance › Recent after Enhance | Recent opened with the entry's back type and closed the panel → Recent opens as a feature page with ‹ and ⌂ after Enhance and after the notification prompt; panel stays behind | Enter from the Launcher; Enhance → Recent shows ‹ and ⌂; ‹ and system Back return to the panel; ⌂ goes Home (Launcher). Same after the notification prompt path (notifications off so the prompt shows; restore). From the History icon unchanged |
| DRA262611P0083 | AI Video Enhance › failed / cancelled task card | Leave during upload marked failed only after the upload finished; a failed session/upload in the background left Retry → marked failed at once on Leave and when the run ends; failed call/upload marks it failed before Recent opens: failed card (Error, date, View Details), no Retry | (a) Start Enhance, Leave during 「Video uploading…」 → Recent shows the failed card at once (Error, date, View Details), no Retry, no 「3961:06:40」 length. (b) Home during upload and come back (and/or Wi-Fi off during upload to fail it) → failed card with View Details, no Retry. Impact: other failed cards in Recent look the same; a normal successful task is unaffected |
| DRA262611P0378 | Image to Video result page, Polish | Regenerate button fixed 87 × 28 dp, no line limit → wrap_content, minWidth 87 dp, 12 dp padding, maxLines 1 in portrait / land / sw480dp-land of **I2V and T2V** result pages | Polish: 「Wygeneruj ponownie」 on one line, not cut, on I2V and T2V result pages, portrait and landscape; description text narrows and is not overlapped |
| DRA262611P0379 | Image to Video result page, Ukrainian | same as P0378 | Ukrainian: 「Перегенерувати」 on one line, no mid-word break, I2V and T2V, portrait and landscape. English keeps the 87 dp button (side effect) |

## Journey (one phone, three segments in this order)

- **Segment A — English, generative areas** (`A/`): Launcher read (server, account, tier) → AI Mini Drama character
  library (P0385) → Cinematic Reel Creator: template card (P0406), music library both tabs (P0426) → Image to Image
  and Image to Video template import buttons (P0406 impact) → Image to Video and Text to Video result pages in
  English (P0378/P0379 side effect: English 87 dp button). Reuse existing results in their Recent / History; generate
  one I2V and one T2V only if none exists, so segment C can reuse them.
- **Segment B — AI Video Enhance** (`B/`): Add Media short / 1 s / MKV (P0089) → Enhance a short clip → Recent (P0435
  Enhance path, ‹ / Back / ⌂) → notification-prompt path (notifications off, restore on) → P0083 Leave during upload
  → Home during upload, and a failed upload (Wi-Fi off during upload; Wi-Fi back on).
- **Segment C — languages last** (`C/`): app language Polish, then Ukrainian (`launch --lang`), the I2V and T2V
  result pages in portrait and landscape (P0378, P0379); restore English and portrait.

Cost: a few Enhance tasks on 1–3 s clips (few credits each), maybe one I2V and one T2V generation; buy a credit pack
on the test sheet if the balance runs short (profile rule).
