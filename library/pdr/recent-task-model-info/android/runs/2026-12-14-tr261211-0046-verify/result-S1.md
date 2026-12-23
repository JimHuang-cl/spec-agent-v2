# Result S1 — TR261211-0046 verify (17.0.0.2612111, SM-A5360 / Android 15, Stage, cltqauiap2 Free)

2026-12-14 10:40–11:10. Build read 2612111 at start; media volume 0; Wi-Fi never turned off.

## DRA262610P0362 — AI Mini Drama: first video skips the 「Get notified」 pre-prompt

**Verdict: OK (proposed)** — the first video order shows 「Get notified when your video is ready?」; 「Notify me」 brings
up the Android notification permission ask and the video request goes out; the second video order shows no dialog.

RD note: the pre-prompt in the design was never built → first video order after install now shows it (Notify me / Not
now), either answer sends the request, never shown again; Notify me asks the notification permission on Android 13+.

What I did
1. POST_NOTIFICATIONS was `granted=true, flags=[USER_SET…]`; revoked it with `pm revoke`. On relaunch the app itself
   asked 「Allow PowerDirector to send you notifications?」 at launch (system Back does not dismiss it); answered
   「Don't allow」, then reset the permission to never-asked with `pm clear-permission-flags … user-set user-fixed`
   (no relaunch), so the system ask could show again from the pre-prompt.
2. AI Mini Drama › History was empty («No dramas yet»), so a new drama: template 「Forbidden Office Romance」 › Make
   my version › English › Yes, include captions › Generate › Create storyboard › Generate (41) › Storyboard Preview ›
   Fast › Preview - 30 sec › Generate video (90).
3. Pre-prompt shown (10:48:46). Tapped 「Notify me」 → system dialog 「Allow PowerDirector to send you notifications?」 →
   Allow (permission now granted). Chat went on to 「Generating the video preview.」; log 10:48:54
   `[USER] AnswerVideoVendorSeedance2_0_Mini · AnswerVideoLengthPreview30`, then RefToVideo dispatched, 90 credits
   charged; the preview video finished ~10:56 and the notification 「Your drama is ready」 / 「"Forbidden Romance" is
   done. Tap to watch it.」 was posted (dumpsys notification).
4. Second video order: 「Create the rest of the video (60 sec)」 › Generate (180) → no pre-prompt; went straight to
   「Generating the remaining videos.」 (log `[USER] AnswerCreateRestVideo60`, RefToVideo dispatched; 180 charged).

What I saw: title 「Get notified when your video is ready?」, body 「Videos take a few minutes. We'll let you know as soon
as yours is done.」 (both match the spec strings in the eBug), buttons 「Notify me」 / 「Not now」.

Evidence: `17.0.0.2612111_DRA262610P0362_video_settings.png`, `17.0.0.2612111_DRA262610P0362_preprompt.png`,
`17.0.0.2612111_DRA262610P0362_system_ask.png`, `17.0.0.2612111_DRA262610P0362_second_order.png`
(also `…_video_started.png`), `logs/17.0.0.2612111_DRA262610P0362_log.txt`.

Not checked: the 「Not now」 branch (needs a fresh never-shown state = `pm clear`, not done per brief); a second
*new drama's* 「Generate video」 after a relaunch (the second order checked is the same drama's rest-of-video order).

Side effects: none seen (places checked: pre-prompt dialog layout — text centred, no clipping, the two buttons full
width with dividers; the system ask over the chat; chat cards after the answer; credit pill). The request was sent
while the system ask was still on screen (video card already generating behind it) — not a problem, just the order.

## DRA262611P0354 — Text to Video: ‹ on Recent tasks after Generate skips the Text to Video page

**Verdict: OK (proposed)** — after Generate, ‹ on Recent tasks returns to the Text to Video page (prompt and Wan 2.7
kept), from the Launcher shortcut and from AI Magic.

RD note: Text to Video closed its own page before opening Recent tasks when entered from a shortcut / non-feature
page → it now keeps the page open, so back returns to it, as Image to Video.

What I did
1. Launcher Home shortcut 「Text To Video」 › Try It Now › prompt 「A red kite flying over a green hill」 › model row ›
   Wan 2.7 (still listed) › Generate (40) → Recent tasks (Custom 2 Processing) › ‹ → Text to Video page with the
   prompt and Wan 2.7. ‹ again → Launcher Home.
2. AI Magic › Text To Video card › Try It Now › prompt 「A paper boat drifting on a calm pond」 › Wan 2.7 › Generate →
   Recent tasks (Custom 3) › ‹ → Text to Video page. ‹ again → AI Magic (where it came from).
3. One step past: shortcut again, Generate (Custom 4) › **system Back** → Text to Video page; Generate again
   (Custom 5) › top-right **Home** on Recent tasks → Launcher (RD's Function names the back and home buttons).

Evidence: `17.0.0.2612111_DRA262611P0354_recent_tasks_shortcut.png`, `17.0.0.2612111_DRA262611P0354_after_back_shortcut.png`,
`17.0.0.2612111_DRA262611P0354_recent_tasks_aimagic.png`, `17.0.0.2612111_DRA262611P0354_after_back_aimagic.png`.
Image to Video not compared (not required).

Side effects: none seen (places checked: Text to Video form after returning — model row, prompt, counter, reference
media, settings bar, Generate; Recent tasks list). Minor: the form's credit pill lagged one charge after returning
(28117 shown, 28077 current, KP-008 stale pill).

## My Artwork for S4/S5 (11:09)

- Image to Video: finished task present (earlier run).
- Reel Creator: finished task present.
- Text to Image: none before → made one (New Project › Add Media › 「AI Images」, GPT-Image-2.6 Sunburst, 3 credits,
  「A bright orange flower」), finished 11:04.
- Text to Video: Custom 1 (12/09) and today's Custom 2–5 (Wan 2.7) — all four new ones Done by 11:07:53 (log); the
  My Artwork tiles still read 「Processing...」 for a while (KP-103).
- AI Video Enhance group also present. AI Mini Drama「Forbidden Romance」 full video was generating when I left.

Credits: 28,468 → 27,994 (41 storyboard + images, 90 preview, 180 rest of video, 4 × 40 T2V, 3 T2I).

## Other observations

- The app asks the system notification permission at launch when it is not granted and never asked (2612111). On a
  real fresh install that launch ask comes before AI Mini Drama, so the pre-prompt's 「Notify me」 → system ask path is
  reached only if the user dismissed / denied the launch ask. Not a finding on P0362 (RD's Solution holds); worth a
  question to PM whether the launch ask should remain. Screenshot `s1_launch.png`.
- Text to Video task list: a finished task (Custom 5) showed a placeholder thumbnail with View while two earlier tasks
  still read 「5 minutes left…」 with an empty bar (all done shortly after per log). Screenshot `look/s1_t2v_list.jpg`
  (`s1_t2v_list.png` overwritten by a later shot). Not judged; no finding.

## State at the end

Launcher Home tab, English (system en-US, no per-app language), Wi-Fi on (17F_QA_Wifi_5G), POST_NOTIFICATIONS
`granted=true` with `USER_SET` (same as at the start; granted again through the Allow on the system ask). No `pm clear`
done. Logs pulled (`pull-logs S1`); the live logcat capture keeps running.

## Knowledge (parked)

- I-199 (ai-mini-drama): launch-time notification ask and how to reset the permission to never-asked with
  `pm clear-permission-flags`.
- I-200 (ai-mini-drama): pre-prompt ids, log lines, second video order = 「Create the rest of the video (60 sec)」, the
  「Leave while we're preparing?」 dialog, Fast preview price.
- I-201 (recent-task-model-info): Text to Image via New Project › Add Media › 「AI Images」; AI Art is not Text to
  Image; AI Magic captions sit below card images.
- I-202 (recent-task-model-info): Recent tasks Back / system Back / Home behaviour after Generate; stale pill; task
  list 「5 minutes left」 after Done.
