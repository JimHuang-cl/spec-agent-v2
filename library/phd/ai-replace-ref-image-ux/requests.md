# AI Replace: Reference image UX — request ledger

Every request that changes what this feature’s tables must cover or how its runs are done, from the user, a
colleague, a reviewer or RD. The spec analysis re-applies every **table** entry on each new or updated draft
(skill: "Standing inputs"), and `check.ts` fails a draft whose `requirements.md` does not cite each open table entry
for its platform. **run** entries are followed by the run rules; **analysis** entries change how the spec is read.
Add new entries at the bottom with the next ID; never renumber. Mark an entry `superseded by REQ-…` in Status instead
of deleting it.

| ID | Date | From | Request | Kind | Platform | Status |
|---|---|---|---|---|---|---|
| REQ-001 | 2026-11-11 | user | Analyse the PM Figma page 「26 11E UIUX Revamp」 (UX-Issues, https://www.figma.com/design/NacadNfWFAGglU880DupER/UX-Issues?node-id=14451-2196) and generate test cases, one feature per requirement block, except 「Dialog when detect no UUID」 (「請分析這個figma裡面的功能並把他們生成test case, 請幫我拆成不同feature, 除了Dialog when detect no UUID不用」). This feature is the block 「AI Replace: Reference image UX」 (section 14451:2197 heading 14565:1590). The My AI Artwork blocks stay with `phd/my-ai-artwork-category-list`; the 「11/E 改為 TBD 項目」 blocks are not tabled (user confirmed the split). | table | android | open |
| REQ-002 | 2026-11-11 | user | Android table only (「只要Android」). | table | android | open |
| REQ-003 | 2026-11-11 | reviewer (Cases page answer to Q-1, settled 2026-12-03) | Q-1: 「badge 都可以拿掉了」 means the 「NEW」 tag (「指的是「NEW」標籤」): only the NEW tag is removed from 「Upload a reference image」 / 「Describe with text」; a credit cost is not part of this rule. | table | android | open |
| REQ-004 | 2026-12-03 | user (R1 review) | Back (top left) and Android system Back on the reference image page returning to the mask step is expected (「TC-006、TC-009這兩個是預期的, PM沒有更新spec」): the PM note 「back鍵 -> 回 ref image 的 photo picker」 is not in force until PM updates the spec; ISS-ARR-01 not filed. | table | android | open |
| REQ-005 | 2026-12-03 | user (R1 review) | The reference image page's button 「Replace」 showing 「6」 and the section title 「Reference image」 are expected (「TC-003 也是預期的」), not the mockup's 「Generate」 / 「-6」 / 「Reference Image」; ISS-ARR-02 not filed. | table | android | open |
| REQ-006 | 2026-12-17 | user | Convert the table to AT (「convert the cases for the two pdra reel creator feature, and the phda features with complete runs」): P1 only. AT repo cloned for reading only on the user's word (qadm-phd-android, c84404a). | other | android | done 2026-12-17: checklist and code in at/android/ai-replace-ref-image-ux/, 4 of 4 P1 cases in steps (2 partly, 0 left out), 0 not ready; `check` no errors, not run on a phone, not exported |
