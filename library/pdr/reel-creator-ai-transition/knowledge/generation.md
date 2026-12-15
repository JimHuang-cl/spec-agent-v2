# Generate and credits

## KF-005 Short of credits on Free, Generate opens the Pro paywall
- kind: fact · platform: android · use: analysis, run, ebug · tags: credits, paywall, tier, free
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-7 (R1-c, TC-059; which page is intended is not in the spec, for PM); Reel Creator Opus Android run 2026-12-07-recheck-questions O-1 (Travel Recap, 77 < 90; inbox I-067); Reel Creator Opus Android run 2026-12-10-mui (Free, every Generate opened the paywall); Reel Creator AI Transition Android run 2026-12-10-mui (every Generate opened My Credits, tier not recorded) · verified: 17.0.0 build 2612041 (2026-12-10)

With too few credits (41 < 54) 「Generate」 on a Free account opens the 「PowerDirector Pro」 subscription paywall; on Pro
it opens the credit page (My Credits). The paywall's ‹ (`[AID]IAP_Back`) returns to the preview page with the picked
media kept, no task and no charge. Note the tier with every short-of-credits result.

## KF-006 A generation can be refused as a content violation and pass on retry
- kind: quirk · platform: android · use: run, ebug · tags: generation, failure, moderation, refund, logs
- source: Reel Creator AI Transition Android run 2026-12-04-r1-full O-10a (R1-d, TC-091, ISS-RCAT-11; inbox I-064); Reel Creator AI Transition Android run 2026-12-11-r2-full TC-084 (Travel Recap refused once, +90 at once, retry generated; inbox I-193) · verified: 17.0.0 build 2612101 (2026-12-11)

A Travel Recap task ended after ~3.5 min with 「View Details」 and 「Try Different Content / Credits have been refunded. Your
content may violate our terms of service…」 on photos that generated before and again on retry; logcat has only
`applyEffect status: Error null`. The ledger shows 「Generation failed, credits returned +90」. Retry once before
treating it as moderation (compare KP-120).

## KF-007 An AI Transition result shares to YouTube, TikTok, Facebook and More
- kind: fact · platform: android · use: analysis, run · tags: result, share, quick-actions · authority: observed
- source: Reel Creator Opus Android run 2026-12-07-recheck-questions O-4 (Travel Recap result, beside TC-072; not judged against a spec there) · verified: 17.0.0 build 2612041 (2026-12-07)

The result page of an AI Transition (photo template) reel has a 「Share to」 row of YouTube, TikTok, Facebook, More, and
「Quick actions」 with a fifth button 「Add Sticker」. A 「Photos & Videos」 reel's result is specified differently (Shorts,
Youtube, TikTok, IG Reels, Instagram and four quick actions), so read each family's result on its own reel.
