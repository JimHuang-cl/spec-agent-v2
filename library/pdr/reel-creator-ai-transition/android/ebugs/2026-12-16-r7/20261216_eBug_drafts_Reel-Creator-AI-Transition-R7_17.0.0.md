# Reel Creator — AI Transition (Android) — eBug drafts, round R7, PDR-A 17.0.0 build 2612101

**Source:** Spec Agent v2 run `library/pdr/reel-creator-ai-transition/android/runs/2026-12-16-r7-full/`, 2026-12-16, Stage, Samsung SM-A5560 (A55), Android 17, 17.0.0.2612101, TR261210-0057.

**Status:** nothing to review or file: this round found no new defect.

**What is drafted:** 0 entries. Every failed row matches an existing Android ticket (`dedupe.txt`), is a known failure carried forward, or rests on a question already settled.

R6's two unfiled A55 drafts stay in `../2026-12-15-r6-a55/` and are not repeated here:

- **ISS-RCAT6A-01** (blank thumbnails in My Artwork after the source photos are moved): TC-085 passed in R7 with the sources in place, so R7 neither confirms nor contradicts it.
- **ISS-RCAT6A-02** (daily credit popup reads 「-- free credits」 on the first visit): not met in R7.

## Not raised

| Item | Reason |
|---|---|
| TC-017 | Q-7. The picture follows 0.44 s after a drag starts, then keeps up; no sustained freeze. DRA262612P0091 (a fast drag held one frame about 2.7 s) was fixed in 2612101 and verified on 2612111 (2026-12-14), and the spec states no allowed delay. R6 measured the same (0.40 s) and did not raise it. |
| TC-018 | carried, not run: DRA262612P0188 · last run in 2026-12-11-r2-full |
| TC-027 | Existing Android ticket, DRA262612P0083 (dedupe.txt) |
| TC-028 | Existing Android ticket, DRA262612P0090 (dedupe.txt) |
| TC-029 | Existing Android ticket, DRA262612P0090 (dedupe.txt) |
| TC-033 | Existing Android ticket, DRA262612P0083 (dedupe.txt) |
| TC-034 | Existing Android ticket, DRA262612P0089 (dedupe.txt) |
| TC-038 | Q-16 determined: photo templates have no settings card. |
| TC-043 | Q-14 determined: the last photo can be deleted, Generate is disabled. |
| TC-045 | Q-16 determined: a single-photo template has no settings card. |
| TC-047 | Existing Android ticket, DRA262612P0115 (dedupe.txt) |
| TC-058 | carried, not run: DRA262612P0212 · last run in 2026-12-15-recheck-tc058 |
| TC-062 | Existing Android ticket, DRA262612P0189 (dedupe.txt) |
| TC-072 | Existing Android ticket, DRA262612P0097 (dedupe.txt) |
| TC-075 | carried, not run: DRA262612P0098 · last run in 2026-12-11-r2-full |
| TC-076 | Existing Android ticket, DRA262612P0097 (dedupe.txt) |
| TC-079 | Existing Android ticket, DRA262612P0099 (dedupe.txt) |
| TC-080 | Existing Android ticket, DRA262612P0190 (dedupe.txt) |
| TC-081 | Q-3 determined, Q-19 ruled NAB (DRA262612P0087); the spec does not say the name must show on Add Media and the result page. |
| TC-082 | Existing Android ticket, DRA262612P0081 (dedupe.txt) |
| TC-088 | Existing Android ticket, DRA262612P0191 (dedupe.txt) |
| TC-089 | Existing Android ticket, DRA262612P0088 (dedupe.txt) |
| TC-091 | Existing Android ticket, DRA262612P0191 (dedupe.txt) |
| TC-092 | Existing Android ticket, DRA262612P0088 (dedupe.txt) |
| TC-094 | Existing Android ticket, DRA262612P0191 (dedupe.txt) |
| O-1 | recipe fixed |
| O-2 | inbox I-261 |
| O-3 | shared account, monthly bonus |
| O-4 | shared account, another device |
| O-5 | replay stops, rows run by hand |
| O-6 | inbox I-262 |
| O-7 | shared account, loyalty bonus |
| O-8 | recipe fixed |
| O-9 | inbox I-262 |

## Reconciliation against the report

25 failed cases (16 defect, 9 question; 3 of them carried, not run), 5 blocked cases (test-data) and 9 observations. 0 entries.

### Delta

| Decision | Remaining |
|---|---|
| Failed cases and observations | 34 |
| Carried forward, not run: 3 | 31 |
| Existing Android tickets (dedupe.txt): 17 | 14 |
| Settled questions: 5 | 9 |
| Observations, none a finding: 9 | 0 |

### Row-by-row map

| Item | Result | Disposition | Became |
|---|---|---|---|
| TC-017 | Fail | question | not raised |
| TC-018 | Fail | defect | carried, not run: DRA262612P0188 · last run in 2026-12-11-r2-full |
| TC-027 | Fail | defect | dedupe.txt, DRA262612P0083 |
| TC-028 | Fail | defect | dedupe.txt, DRA262612P0090 |
| TC-029 | Fail | defect | dedupe.txt, DRA262612P0090 |
| TC-033 | Fail | defect | dedupe.txt, DRA262612P0083 |
| TC-034 | Fail | question | dedupe.txt, DRA262612P0089 |
| TC-038 | Fail | question | not raised |
| TC-043 | Fail | question | not raised |
| TC-045 | Fail | question | not raised |
| TC-047 | Fail | question | dedupe.txt, DRA262612P0115 |
| TC-058 | Fail | defect | carried, not run: DRA262612P0212 · last run in 2026-12-15-recheck-tc058 |
| TC-062 | Fail | defect | dedupe.txt, DRA262612P0189 |
| TC-072 | Fail | defect | dedupe.txt, DRA262612P0097 |
| TC-075 | Fail | defect | carried, not run: DRA262612P0098 · last run in 2026-12-11-r2-full |
| TC-076 | Fail | defect | dedupe.txt, DRA262612P0097 |
| TC-079 | Fail | defect | dedupe.txt, DRA262612P0099 |
| TC-080 | Fail | defect | dedupe.txt, DRA262612P0190 |
| TC-081 | Fail | question | not raised |
| TC-082 | Fail | defect | dedupe.txt, DRA262612P0081 |
| TC-088 | Fail | defect | dedupe.txt, DRA262612P0191 |
| TC-089 | Fail | question | dedupe.txt, DRA262612P0088 |
| TC-091 | Fail | defect | dedupe.txt, DRA262612P0191 |
| TC-092 | Fail | question | dedupe.txt, DRA262612P0088 |
| TC-094 | Fail | defect | dedupe.txt, DRA262612P0191 |
| O-1 | Observation | tooling | recipe fixed |
| O-2 | Observation | knowledge | inbox I-261 |
| O-3 | Observation | environment | shared account, monthly bonus |
| O-4 | Observation | environment | shared account, another device |
| O-5 | Observation | tooling | replay stops, rows run by hand |
| O-6 | Observation | knowledge | inbox I-262 |
| O-7 | Observation | environment | shared account, loyalty bonus |
| O-8 | Observation | tooling | recipe fixed |
| O-9 | Observation | knowledge | inbox I-262 |

### Owner split

| Owner | Entries |
|---|---|
| — | none |

### Filing order

No entry to file.
