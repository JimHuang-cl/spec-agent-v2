# Update plan — pdr/aigc-watermark / ios: approved v9 → draft 20261221-190000

## Spec files
- Unchanged: the 2026-11-17 set (no new files). The change is a user ruling, REQ-060 (2026-12-21): 「there should be no watermark switch rows as it's not part of the iOS testing at all」.

## Requirement changes
| Requirement | Change | Before | After |
|---|---|---|---|
| R-001 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-002 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-003 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-004 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-005 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-006 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-007 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-008 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-009 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-010 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-011 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-020 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-031 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-047 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-048 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |
| R-049 | not testable | tested | NOT TESTABLE: switch not part of iOS testing |

## Case changes
- New (0)
- Modified (220): 193 only lose the precondition 「Menu › Settings › 「Remove AIGC Watermark」 is Off」; the 26 MUI rows also no longer open the Settings row and its ⓘ sheet (steps and expected lines on them removed); TC-154 compares the TC-064 and TC-070 exports only (TC-065 is removed); TC-082, TC-182 lose their 「saved with the switch Off / On」 wording; switch wording taken out of notes and checklists.
- Removed (35):
  - TC-001 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-002 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-003 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-004 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-005 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-006 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-007 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-008 (Settings entry): the 「Remove AIGC Watermark」 switch and its ⓘ sheet are not tested on iOS
  - TC-019 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-022 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-025 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-028 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-031 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-034 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-037 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-040 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-043 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-045 (My Artwork — video results): needs the switch On, which is not tested on iOS
  - TC-048 (My Artwork — image results): needs the switch On, which is not tested on iOS
  - TC-051 (My Artwork — image results): needs the switch On, which is not tested on iOS
  - TC-053 (My Artwork — image results): needs the switch On, which is not tested on iOS
  - TC-061 (Music Generator (pure audio)): needs the switch On, which is not tested on iOS
  - TC-062 (Music Generator (pure audio)): needs the switch On, which is not tested on iOS
  - TC-065 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-068 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-071 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-074 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-077 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-079 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-155 (Editor — AI content on the timeline): needs the switch On, which is not tested on iOS
  - TC-085 (Already-saved content): turns the switch or needs a save made with it On; the switch is not tested on iOS
  - TC-086 (Already-saved content): turns the switch or needs a save made with it On; the switch is not tested on iOS
  - TC-087 (Already-saved content): turns the switch or needs a save made with it On; the switch is not tested on iOS
  - TC-119 (C2PA metadata): needs the switch On, which is not tested on iOS
  - TC-120 (C2PA metadata): needs the switch On, which is not tested on iOS
- Unchanged: 77

## Found by the analysis
- Control trace: the Settings switch, its ⓘ and 「Got it」 are n/a (REQ-060).

## Not added (value check)
- none

## PM-only rows
- unchanged

## Questions for PM
- none new; Q-1, Q-2 end 「No row」 (switch not tested on iOS)

## Questions for you
- Visible-label rows (the AI label on saved, shared and exported results, the export and music dialogs) are kept: they do not depend on the switch. Say if they should go too.
