# AI Music Generator (Lyria 3) — request ledger

Every request that changes what this feature's tables must cover or how its runs are done, from the user, a
colleague, a reviewer or RD. The spec analysis re-applies every **table** entry on each new or updated draft
(skill: "Standing inputs"), and `check.ts` fails a draft whose `requirements.md` does not cite each open table entry
for its platform. **run** entries are followed by the run rules; **analysis** entries change how the spec is read.
Add new entries at the bottom with the next ID; never renumber. Mark an entry `superseded by REQ-…` in Status instead
of deleting it.

| ID | Date | From | Request | Kind | Platform | Status |
|---|---|---|---|---|---|---|
| REQ-001 | 2026-12-22 | user | Run spec agent v2 from Jira PDRA-647 (Portrait) and PDRA-607 (Landscape); the PM and Design Figma links of the tickets are the spec. One feature, Android only. | analysis | android | open: spec set specs/2026-12-22, draft 20261222-104217 |
| REQ-002 | 2026-12-22 | user (product rule, library/pdr/profile/preferences.md › MUI languages, 2026-11-24) | MUI test in the languages of library/pdr/product.json › mui; no translation sheet, the run judges each translation (mui.json "languages": "product"). | table | android | open: MUI section in draft 20261222-104217 |
| REQ-003 | 2026-12-22 | user | Run the AI Music Generator Android cases on the Samsung A53 (first full run of v1; build 17.1.0 (2612211), TR261221-0046, since 17.0.0 has the old form). | run | android | open: phase R1, runs/2026-12-22-r1-full |
