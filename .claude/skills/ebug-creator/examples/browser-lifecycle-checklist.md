# Synthetic browser lifecycle rehearsal

Use a separate, clearly labeled fault-injection page. Keep the normal read-only review unchanged and use the exact packaged playback script. No real eBug mutation, account, product screenshot or original diagnostic/media upload is needed. The fixture page is not an approvable review artifact.

Record desktop and mobile viewport dimensions separately; responsive emulation does not establish physical-device or touch support.

| Case | Browser action | Required result |
| --- | --- | --- |
| Normal external playback | Click original and guide chapter indexes, then pause | Actual time matches requested chapter; playable frames and pause state observed; download links remain .assets |
| Decode failure | In the fixture only, force the fallback and substitute one deliberately invalid runtime Blob | Real media error; created=1, revoked=1, active=0; DOM video src restored to external .assets |
| Retry | Click the same chapter without injecting another fault | Same external bytes re-read/hash-checked; created=2, revoked=1, active=1; playback succeeds |
| Completed-cache disposal | Reload through the actual browser page | pagehide.persisted=false; created=revoked and active=0 |
| Pending-read disposal | Hold a synthetic response body, then reload | Pending falls from 1 to 0, abort=1, no new Blob, active=0 |
| BFCache distinction | Separately observe persisted=true or use the bounded unit fixture | Retain playable URLs for persisted pages; do not confuse BFCache retention with a leak |

Instrument only the synthetic fixture to count URL creation/revocation and request abortion; keep observations separate from production authorization. Observe src attribute changes so a counter snapshot does not retain the pre-restoration source classification. Save actual browser state and screenshots, not just simulated handler output. Use reload for a non-persisted disposal test; navigating away may enter BFCache and legitimately preserve URLs.

2026-10-27 browser rehearsal: both 1440×900 and 390×844 passed real invalid-media decode/retry, complete disposal and pending-body abortion. On both sizes, failure gave 1/1/0 URL counts, retry 2/1/1, disposal 2/2/0, and pending-body disposal recorded one abort with zero pending/active entries. This is historical synthetic evidence only and grants no filing authority or fresh approval.

Integrity is not authority: a fixture may be given a self-consistent sidecar manifest and therefore pass a byte-integrity check. It must still fail canonical review comparison in approveConversation/apply-conversation, even if it retains the correct batch digest and a caller supplies a matching HTML hash. Never use check-review or an offline passed result as proof of formal review role or human consent. Keep a valid normal-review positive control when testing fixture rejection.


## Post-metadata and policy-denial browser cases

Use real external bytes and let the browser load Blob metadata and seek before the fault. A synthetic `error` event tests the persistent late-error listener; label it **event injection**, and record `blobMetadataEvents`, URL counts and restored external src. This does not demonstrate a native decoder failure. A damaged MP4 can load metadata and silently skip invalid samples, so the absence of a media error is not a passing late-error test.

For autoplay rejection, explicitly simulate one `NotAllowedError` from `play()` without emitting a media error. Confirm paused state, unchanged verified cache, then user-click retry with no extra read or URL. Reload after denial as a separate cleanup case. Do not claim the browser naturally blocked playback when the fixture produced the rejection.

Repeat desktop/mobile viewport cases: late error → immediate revoke/restore → clean retry → non-persisted disposal; policy denial → cache retained → click retry → disposal; held response → abort on reload. Save counters and screenshots. A real-device or real browser-policy reproduction remains distinct from responsive viewport and fault-injection acceptance.

2026-10-27 post-metadata rehearsal: Chrome desktop 1440×900 and mobile viewport 390×844 both observed real Blob metadata before the explicitly injected error event. Error counts were created/revoked/active=1/1/0 with external src restored; retry=2/1/1; non-persisted reload=2/2/0. Simulated NotAllowedError retained cache=1/0/1, paused at 5s; click retry played without a second fetch; reload=1/1/0. Held-body reload aborted one request, pending=0 and active=0. Normal guide/original chapters played using external .assets. These are synthetic event/policy tests in responsive Chrome, not physical mobile or native decoder/policy reproduction. Damaged mdat experiments that silently skipped samples are retained as non-passing exploratory evidence, not late-error acceptance.

Status-message regression: after an injected post-metadata error, verify the visible message explains cache revocation/restored original and retry. After simulated NotAllowedError, verify the visible message explains a further user gesture and retained verified cache, without claiming corruption or excess size. Retain earlier browser evidence as historical when the playback script changes; the updated branch needs a fresh browser pass before claiming current visual acceptance.
