# DRA262611P0434 on 17.0.0.2612151: still reproduces (2026-12-16)

Sony XQ-BT52 (HQ61563393), Android 12, Stage, Free (panel: 「Unlock Pro to Enhance」), 103 credits before and after. Expect: full within ~1 s or a loading state (proposal, PM to confirm).
Times in s after the tap, from on-phone screenshots every ~0.6–1.5 s (E2 ~3.8 s), `tools/timed-open.sh` + `tools/strip-fill.py`. "Thermal" = Android status.

| Run | Entry, clip (first open) | Thermal | First thumbnail | Full |
|---|---|---|---|---|
| L1 | Launcher 8:00, with screen recording (not counted: the recorder slows it) | not read | ~5.8 after the panel | not in 11 s |
| L2 | Launcher 8:00 | 3 | 2.2 | 7.5 |
| L3 | Launcher 8:00, cooled | 0 | 2.5 | 8.2 |
| M1 | AI Magic 8:00 | 0–3 | ≤ 3.0 | ≤ 7.4 |
| M2 | AI Magic 8:00 | 3 | 1.9 (black) | 7.2 |
| M3 | AI Magic 12:30 | 3 | 2.1 | 6.7 |
| M4 | reopen of M2's clip | 3 | at once | at once |
| E1 | Editor, new project, 8:00 | 3 | ~95 (strip's decoder starts 17:51:28, panel 17:49:53) | by ~104 |
| E2 | same, another clip | 3 | ~124 (17:57:04, panel 17:54:59) | by ~143 |

- RD note: no resolve note; 2026-12-02 comment says the strip shares the Timeline's one-at-a-time thumbnail service. The editor wait fits the strip queuing behind the Timeline's own thumbnails (inference, not confirmed).
- Side effects: playhead drag to 03:00 shows the 03:00 frame. Finding: first thumbnail black on M2 and kept after reopening (1 of 5 first opens counted). Not filed.
- E1 / E2 left two editor projects on the phone. No Enhance tap, no credits used.
