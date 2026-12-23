# Update plan — pdr/aigc-watermark / ios: approved v10 → draft 20261221-200000

## Spec files
- Unchanged (2026-11-17 set). User ruling REQ-060, second part (2026-12-21): the visible watermark (AI label, 「AIGC Watermark」 dialogs, 「Don’t show again」) is not part of iOS testing either (「Remove them too」).

## Requirement changes
| Requirement | Change | Before | After |
|---|---|---|---|
| R-012 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-013 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-014 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-015 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-016 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-018 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-019 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-021 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-024 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-025 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-027 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-028 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-030 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-035 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-037 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-038 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-040 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-041 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-042 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-043 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-045 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-046 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-057 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |
| R-058 | not testable | tested | NOT TESTABLE: visible watermark not part of iOS testing |

## Case changes
- New (0)
- Modified (56): label lines and the frame grab taken out; a dialog step reads 「Tap … in the AIGC dialog if one shows」; TC-064, TC-067, TC-070, TC-073, TC-076 take over the project set-up of the removed first row of their group; TC-014 and TC-056 kept (spoken clip, generation popup) with the dialog step made conditional; removed rows and requirements taken out of checklists and Spec Ref.
- Removed (69):
  - Watermark artwork and placement: TC-009, TC-010, TC-011, TC-012, TC-013
  - My Artwork — video results: TC-017, TC-018, TC-021, TC-023, TC-024, TC-026, TC-027, TC-029, TC-030, TC-032, TC-033, TC-035, TC-036, TC-038, TC-039, TC-041, TC-042
  - My Artwork — image results: TC-046, TC-047, TC-049, TC-050
  - Music Generator (pure audio): TC-054, TC-055, TC-126
  - Editor — AI content on the timeline: TC-063, TC-066, TC-069, TC-072, TC-075, TC-080, TC-081, TC-082
  - Export dialog: TC-083, TC-084, TC-127
  - Entry › Editor › Global toolbar › Audio › AI Music Generator: TC-311
  - Entry › Editor › Global toolbar › AI Magic › AI Music Generator: TC-317
  - Entry › Editor › Global toolbar › Audio › Music › AI Music Generator: TC-323
  - MUI: TC-128, TC-129, TC-130, TC-131, TC-132, TC-133, TC-134, TC-135, TC-136, TC-137, TC-138, TC-139, TC-140, TC-141, TC-142, TC-143, TC-144, TC-145, TC-146, TC-147, TC-148, TC-149, TC-150, TC-151, TC-152, TC-153
- Unchanged: 172

## Questions for PM
- none new; Q-3, Q-4, Q-7 – Q-10, Q-19, Q-20 end 「No row」 (visible watermark not tested on iOS)

## Questions for you
- none
