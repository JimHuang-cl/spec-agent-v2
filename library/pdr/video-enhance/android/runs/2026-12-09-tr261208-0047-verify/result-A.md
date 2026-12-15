## Segment A — Samsung SM-A5360

- Build: 17.0.0.2612081 (`build`: versionName 17.0.0, versionCode 2612081), the TR's APK re-signed debuggable
- Server: Stage (yellow Launcher bar, `[AID]Stage_Server`)
- Account: signed out (Free), 0 credits. Sign-in with the phone's Google account failed (below), so no account e-mail can be given.
- App language English, portrait, font scale as found. Measurements from page-source bounds, dp = px × 160 / 450.

### Before the bugs: two environment problems
1. **Dead phone proxy (fixed by the coordinator with the user's approval).** Until 17:12 every connection on the phone went
   to `127.0.0.1:8877`. The coordinator ran `settings put global http_proxy :0` and turned Wi-Fi off and on. After that, logcat showed no 8877 errors.
2. **The re-signed debuggable build cannot sign in or buy anything.**
   - Mine › User Sign in › Google: Chrome reaches 「You Are All Set!」 on mauth-stage.cyberlink.com (no password asked).
     The app then logs `CreditSystemManager: [updateAfterLogin] bindMember failed` and stays signed out. Tried 4 times (Mine, ☰, I2V's
     「Sign in to get your credits back」), including after a fresh `launch`.
   - My Credits › Buy More › 500 credits: 「Unofficial Version — We couldn't verify your app installation. Purchases are
     unavailable.」 No Google Play sheet appears, so the test purchase can't be made either.
   - Result: the balance stays at 0 (complimentary daily credits already 「Claimed」). No reel, I2V or T2V result can be
     generated on this build.
   - Evidence: screenshots/17.0.0.2612081_BLOCKER_03_unofficial_version_purchase.png, _04_google_signin_all_set.png,
     _02_menu_signed_out_free.png; 17.0.0.2612081_SIGNIN_log.txt.

### DRA262610P0385 — FIXED
- Steps: AI Mini Drama › template 「Forbidden Office Romance」 › Make my version › English / No captions › Generate (free) ›
  Characters Result › Replace (Choose Character) › Filter icon. Filters tried: 「My characters only」, 「Other」 + 「Arab」, then Clear filters, then 「Female」.
- What happened:
  - Both no-match filters show the chip row, then the 「Create my character」 tile, then below it the empty state: 「No characters match this filter」 /
    「Try a different filter, or create your own character.」 / 「Clear filters」 (ids `…_filter_empty_title/_message/_clear`).
  - Clear filters removes the chips and brings back the full character grid; reopening Filter shows everything reset
    (My characters only unchecked, no gender or ethnicity picked).
  - 「Female」 shows its characters and no empty state.
- Evidence: screenshots/17.0.0.2612081_DRA262610P0385_01_my_characters_only_empty_state.png, _02_other_arab_empty_state.png,
  _03_clear_filters_restored.png, _04_female_matches.png
- RD note: when filters matched nothing, the grid drew only the Create tile → it now shows the Figma §13.27 empty state below the Create tile, and Clear filters clears the filters.
- Side effects: none seen. Places checked: the title is white and bold and the message is grey on the dark panel, both readable; nothing clipped
  or overlapping; the empty state sits centred below the tile; the Create tile is unchanged; the filter chip with ✕ is unchanged. One step past the fix
  (Clear filters → grid) works. The empty state's position was not compared to Figma 5014-26418 pixel by pixel (Figma not opened).

### DRA262611P0406 — HOLD (needs a decision: the template card no longer has the button)
- Steps: Cinematic Reel Creator › Trending cards (Paper Play, Color Rush, Retro Poster, Pixel Play, Fashion Edit, Show
  Time) and Cinematic cards (One-Take Shot, Handheld Camera, Micro Cinema, Time Lapse, Fast Cut, Horror Movie). Then the impact places:
  AI Magic › AI Art (Image to Image) and Image to Video › Template.
- What happened:
  - On 2612081 no Cinematic Reel Creator template card has an Import button. Every card, the 「1 Photo」 templates included, shows the blue
    「Use」 CTA (`tv_use`) of the Reel Creator layout, and 「Use」 opens Add Media.
  - The bug's lower-case symptom is gone: the APK's English string `add_a_photo` is now 「Import a Photo」, with no 「Import a photo」 left
    (`aapt2 dump strings`).
  - AI Art's import box reads 「Import a Photo」 and fits (`tv_add` 281 × 74 px, centred in the 968 px box).
  - Image to Video › Template reads its own string 「Import a Photo of 1 Character」 on Sleigh Express, Ghost Step, Dune Skating and Egg Thief.
    It fits (504 px), and the case was already right. Image to Video › Custom's import tile has no label.
- Why not FIXED: the Expect Result is a card button that reads 「Import a Photo」 (Design CineStory, arrow 108:15190
  「Import a Photo」 → Add Media), and the card now shows 「Use」. That matches neither the Design nor the old button. The user should decide whether
  「Use」 is the intended new CTA (Reel Creator Design 26.11). If it is, the ticket is OK, since the string fix is in and shows where it is still used.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0406_01_crc_1photo_card_reads_Use.png, _02_crc_photos_videos_card_Use.png,
  _03_ai_art_import_a_photo.png, _04_i2v_template_own_string.png
- RD note: the shared Import button's English string was 「Import a photo」 → now 「Import a Photo」, translations unchanged.
- Side effects: none seen in AI Art (box text centred, not clipped).

### DRA262611P0426 — FIXED (reached through the editor's Add Music, same Music library home)
- Steps: the filed path (Cinematic Reel Creator › generate a reel › View › Edit Music) needs 70 credits, and this build cannot
  sign in or buy credits. So I took the other way into the same Music library home page: New Project › 3 s clip › Next ›
  Add Music. It has the same tabs (Creator Music, Meta, AI Music Generator) and the same ids (`first_recycler_view`,
  `second_recycler_view`, `first_see_all`, `personal_area`). Read bounds on Creator Music and on Meta.
- What happened:
  - **Creator Music:** By Theme and By Mood grids run x 46 → 1032 px. Left margin 46 px = 16.4 dp, right 48 px = 17.1 dp.
    「See All」 ends at 1034 (16.4 dp) and the Personal Library row's last tile at 1035 (16 dp).
  - **Meta:** By Genre and By Mood have the same bounds (46 → 1032).
  - Tiles are 306 × 173 px with even 34 px gaps. Not stretched, captions not clipped.
  - The filed build ended about 25 pt from the right; now the grids line up with See All and Personal Library within 1 dp.
- Evidence: screenshots/17.0.0.2612081_DRA262611P0426_01_creator_music_grid_17dp.png, _02_meta_grid_17dp.png; bounds in
  A/music_creator_els.txt, A/music_meta_els.txt
- RD note: the tiles had a fixed size, so the grids stopped short on wide screens → tiles now size to the width and end in line with See
  All and Personal Library.
- Side effects: none seen. Places checked: both tabs, tile images not distorted, caption text inside each tile, See All
  not overlapped, Personal Library row unchanged.
- Not checked: the Edit Music entry inside a Cinematic Reel Creator result (no reel could be generated).

### DRA262611P0378 / DRA262611P0379 — English side-effect check: HOLD
- No I2V or T2V result exists for this signed-out ID: My Artwork shows 「No creations yet」 and the Reel Creator history 「No videos yet」.
  None could be generated, because the balance is 0 and sign-in and purchases are blocked on this build (above). So the English 87 dp Regenerate button was not seen.
- RD note: the Regenerate button was a fixed 87 × 28 dp with no line limit → now wrap_content, minWidth 87 dp, 12 dp padding,
  maxLines 1, on the I2V and T2V result pages (portrait / land / sw480dp-land).

### For Segment C
No I2V or T2V result is on the phone, and none can be made on this build. Segment C needs one of these:
- the official (not re-signed) APK, so sign-in and purchases work; or
- an account already signed in with results; or
- the user signing in by hand.

When results exist, the result pages are reached from Image to Video (Launcher › Image to Video) › history icon (top right, `ivHistory`) › task › View, Text To Video should be the same (its history icon was not opened).

### Other observations (not part of any verdict)
- O-1 The Mini Drama template chat ran storyboard and characters signed out with 0 credits, then stopped at 「Not enough
  credits — 42 credits needed」. A drama 「Forbidden Office Romance」 was left at the characters stage.
- O-2 The I2V entry shows 「Sign in to get your credits back」 each time it opens while signed out.

### Restored
- Wi-Fi is on (17F_QA_Wifi_5G).
- Media permissions were granted to the app when Add Media asked (Allow); they are left granted.
- Language, orientation and appearance were not changed. No settings or debug switches were changed.
- An empty scratch project was left from the Add Music check.
- The app is on the Launcher (AI Magic › My Artwork). Logs are pulled to A/logs/.

CHECKPOINT A done 2026-12-09 17:46
