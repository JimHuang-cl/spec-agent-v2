# Reel Creator AI Transition · Android R2–R4

On A55 build 2612101 the same-model comparison saved **5.79 million weighted tokens (25.0%)** through the final result, with 1.3 more active minutes. Including recorded worker wrap-up gives 27.0% savings. These are observations from one round per condition. The change bundles shorter briefs, carry-forward and replay. R4 also changed model and runner, so its much larger reduction cannot be attributed to the format.

| Round | Format / runner | Through last result | Including worker wrap-up | Active through last result | Activity wall span | Pass / Fail / Blocked | Carried within Fail |
|---|---|---:|---:|---:|---:|---:|---:|
| R2 | Original / Claude | 23.22M | 26.51M | 201.5 min | 211 min | 78 / 24 / 6 | 0 |
| R3 | New / Claude | 17.43M | 19.35M | 202.8 min | 218 min | 78 / 24 / 6 | 4 |
| R4 | New / Codex | 4.11M | 4.56M | 207.4 min | 224 min | 77 / 25 / 6 | 4 |

## How to reproduce the accounting

Use scripts/run-compare.ts segmentAgents for R2 and R3 and the four R4 Codex segment sessions' cumulative token_count deltas. Exclude parent orchestration, approval agents and separate unrelated sessions. The R4 tokens.jsonl contains Claude activity, not the Codex test. Deduct cached inputs from Codex total input before weighting. Use 1× uncached input, 1.25× reported cache writes, 0.1× cache reads and 5× output. Codex reports no separate write count. This is a common workload index, not equivalent billing, plan consumption or identical tokenization.

| Through final Recorded At | Uncached input | Cache write | Cache read | Output | Weighted |
|---|---:|---:|---:|---:|---:|
| R2 | 1,744 | 1,237,506 | 203,869,810 | 257,524 | 23,223,228 |
| R3 | 1,412 | 1,094,993 | 149,669,956 | 218,288 | 17,428,589 |
| R4 | 398,356 | 0 | 34,798,336 | 46,728 | 4,111,830 |

The earlier 28.2% estimate (25.56M to 18.34M) included all work by agents that started before the last result, even after that result. R4 combined reporting with its final worker. Cutting every transcript at the last result avoids charging that extra reporting to R4 alone. The inclusive column adds all captured worker work including separate wrap-up agents. Neither column includes parent setup. The earlier 42.14M R4 figure was raw and included orchestration.

Active minutes use run-compare.ts, excluding gaps over 15 minutes. Wall spans use run-log.ts time from first to last activity, including gaps. Wait commands were recorded differently, so wait totals do not isolate generation speed.

## Coverage and verdicts

All 108 IDs, actions and expectations match. Six identical blockers were TC-048, TC-053, TC-055, TC-057, TC-066 and TC-131. R3 and R4 carried TC-001, TC-018, TC-075 and TC-082. This leaves 102 fresh nonblocked outcomes in R2 versus 98 each in R3 and R4. TC-001 later showed the expected Launcher label and NEW badge in R4, so the carried status is stale for that observation.

| Case | R2 | R3 | R4 | Evidence |
|---|---|---|---|---|
| TC-052 | Pass | Fail | Fail | Retry briefly appeared before Processing |
| TC-084 | Fail | Pass | Pass | Initial content refusal in R2 did not recur |
| TC-058 | Pass | Pass | Fail | R4 found nine of ten distinct photos in one Memory Quest result |

105 of 108 recorded outcomes matched across all rounds, or 95 of 98 after excluding carried and blocked rows. Identical verdicts do not establish identical coverage. The best follow-up is a paired old/new run on one model with the same media and forced fresh execution of carry candidates.
