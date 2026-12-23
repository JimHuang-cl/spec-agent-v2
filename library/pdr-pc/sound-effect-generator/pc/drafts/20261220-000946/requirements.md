# Sound Effect Generator — requirements (PC)
Spec: 2026-12-14_sound-effect-generator-pm-handoff.html, PDR-Sound Effect Generator_1103.pptx, sound-effect-generator-rd-assistance (1).json, Sound_Effect_Generator_spec.docx

DOCX governs behavior. Slides govern appearance except the corrections in REQ-04. Imported RD responses fill open items. AC-12 conflicts with OQ-SEG-020 and requires PM confirmation. For partial success, AC-36 and RD count failures. Use isolated test accounts, disposable files and controlled service responses. Reset confirmation preferences before independent intro and replacement tests. Primary entry is Launcher Home.


## Access
- R-001 [PM: DOCX REQ-04 AC-04 p5][Req: REQ-008] Editor open → Expand Audio Room categories → Order is My Favorites, My Audio, AI Generated, Background Music, Sound Effects, AI Tools. AI Generated retains AI icons and lists AI Generated Music, AI Generated Song, AI Generated Sound Effect and Subtitle to Speech. AI Tools lists Music Generator, Lyrics to Song and Sound Effect Generator in order.
- R-002 [PM: DOCX REQ-03][Req: REQ-008] Release 25.0 installed → Inspect both Launcher tiles after a patch update → Both keep NEW while the first two version numbers stay unchanged.
- R-003 [PM: DOCX REQ-03][Req: REQ-008] 25.0 was the introduction release → Inspect both tiles on 25.1 → Neither shows NEW.
- R-004 [PM: DOCX REQ-03][Req: REQ-008] 25.0 was the introduction release → Inspect both tiles on 26.0 → Neither shows NEW.
- R-005 [PM: DOCX REQ-26 §5a][Req: REQ-008] 1. Signed in on Free with exactly 3 credits 2. One 5 s result → 1. Enter rain 2. Click Generate → One playable 5 s result downloads. The remaining balance is zero.
- R-006 [PM: DOCX REQ-26 §5a][Req: REQ-008] 1. Signed in on Essential with exactly 3 credits 2. One 5 s result → 1. Enter rain 2. Click Generate → One playable 5 s result downloads. The remaining balance is zero.
- R-007 [PM: DOCX REQ-26 §5a][Req: REQ-008] 1. Signed in on Trial with exactly 3 credits 2. One 5 s result → 1. Enter rain 2. Click Generate → One playable 5 s result downloads. The remaining balance is zero.
- R-008 [PM: DOCX REQ-26 §5a][Req: REQ-008] 1. Signed in on paid with exactly 3 credits 2. One 5 s result → 1. Enter rain 2. Click Generate → One playable 5 s result downloads. The remaining balance is zero.
- R-009 [PM: DOCX REQ-26 §5a][Req: REQ-008] 1. Signed in on 365 with exactly 3 credits 2. One 5 s result → 1. Enter rain 2. Click Generate → One playable 5 s result downloads. The remaining balance is zero.

## Launcher Home
- R-010 [PM: DOCX REQ-01 AC-01 p3 REQ-03 AC-03][Req: REQ-008] Launcher Home open → Locate Sound Effect Generator → First quick-access tile with NEW.
- R-011 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Launcher Home → 1. Click Sound Effect Generator 2. Cancel CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-012 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Launcher Home → 1. Click Sound Effect Generator 2. Fail CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-013 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Launcher Home → 1. Click Sound Effect Generator 2. Complete CyberLink sign-in → Sign-in precedes tool access. The tool opens automatically.
- R-014 [PM: DOCX REQ-01 AC-01 p3 REQ-05 AC-05][Req: REQ-008] Signed in at Launcher Home with intro enabled → 1. Click Sound Effect Generator 2. Click OK → A modal opens over a new blank project. Editor account switching and sign-out are inaccessible. Prompt starts empty.
- R-015 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher Home with a reference GenAI dialog available → Click the credit icon → The credit icon is visible and matches the reference in availability and response.
- R-016 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher Home with a reference GenAI dialog available → Click the Refresh → The Refresh is visible and matches the reference in availability and response. The balance matches the account after refresh.
- R-017 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher Home with a reference GenAI dialog available → Click the gift icon → The gift icon is visible and matches the reference in availability and response.
- R-018 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher Home with a reference GenAI dialog available → Click the Get Credits → The Get Credits is visible and matches the reference in availability and response.
- R-019 [PM: DOCX REQ-07][Req: REQ-008] Idle tool from Launcher Home → 1. Maximize the dialog 2. Restore it → The dialog returns to its former size with the controls accessible.
- R-020 [PM: DOCX REQ-22 REQ-24 AC-27][Req: REQ-008] Inspiration loaded from Launcher Home → 1. Select Nature 2. Play a sample 3. Hover its card 4. Click Try Prompt → The sample is audible. Its prompt fills the empty box without confirmation.
- R-021 [PM: DOCX REQ-24 AC-28][Req: REQ-008] A prompt exists in Launcher Home tool → 1. Click Try Prompt on another card 2. Click Cancel 3. Click Try Prompt again 4. Click OK → Cancel keeps the original. OK replaces it with the second sample.
- R-022 [PM: DOCX REQ-09 REQ-11 AC-13][Req: REQ-008] Tool from Launcher Home with a sample prompt and at least 12 credits → 1. Click the trash icon 2. Type thunder 3. Choose 2 results 4. Drag the slider to 15 5. Press Enter in the duration box 6. Click Generate → Clearing resets the counter. Generate shows 12 credits before submission. Recent Gen opens with two 15 s results.
- R-023 [PM: DOCX REQ-05 REQ-17 18 AC-06 AC-23][Req: REQ-008] Recent Gen has two results from Launcher Home → 1. Play the first result 2. Click Open File Location 3. Return to the tool 4. Click Add to Library → Audio plays. Explorer opens the output folder. The selected result enters this project’s Audio Room > AI Generated Sound Effect.
- R-024 [PM: DOCX REQ-19 AC-25][Req: REQ-008] Two saved results from Launcher Home → 1. Click My AI Sound Effect 2. Play the latest item 3. Open its file location 4. Return to history 5. Check the other item 6. Click batch Add to Library → Explorer shows the latest file’s folder. Only the checked file is submitted for addition.
- R-025 [PM: DOCX REQ-19 20][Req: REQ-008] History open from Launcher Home with disposable items → 1. Click a card’s Add to Library 2. Click its Delete icon 3. Cancel deletion 4. Click Select All 5. Click batch Delete 6. Cancel deletion 7. Click Back → The card enters the library. Both confirmations leave files intact after cancellation. Back restores the previous main panel.
- R-026 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel from Launcher Home with text → 1. Click X 2. Click Cancel 3. Press Esc 4. Click Leave → Cancel keeps the prompt. Leave closes the tool.

## Launcher AI Toolbox
- R-027 [PM: DOCX REQ-02 AC-02 p4 REQ-03 AC-03][Req: REQ-008] Launcher AI Toolbox open → Locate Sound Effect Generator → First tile with NEW.
- R-028 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Launcher AI Toolbox → 1. Click Sound Effect Generator 2. Cancel CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-029 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Launcher AI Toolbox → 1. Click Sound Effect Generator 2. Fail CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-030 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Launcher AI Toolbox → 1. Click Sound Effect Generator 2. Complete CyberLink sign-in → Sign-in precedes tool access. The tool opens automatically.
- R-031 [PM: DOCX REQ-02 AC-02 p4 REQ-05 AC-05][Req: REQ-008] Signed in at Launcher AI Toolbox with intro enabled → 1. Click Sound Effect Generator 2. Click OK → A modal opens over a new blank project. Editor account switching and sign-out are inaccessible. Prompt starts empty.
- R-032 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher AI Toolbox with a reference GenAI dialog available → Click the credit icon → The credit icon is visible and matches the reference in availability and response.
- R-033 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher AI Toolbox with a reference GenAI dialog available → Click the Refresh → The Refresh is visible and matches the reference in availability and response. The balance matches the account after refresh.
- R-034 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher AI Toolbox with a reference GenAI dialog available → Click the gift icon → The gift icon is visible and matches the reference in availability and response.
- R-035 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Launcher AI Toolbox with a reference GenAI dialog available → Click the Get Credits → The Get Credits is visible and matches the reference in availability and response.
- R-036 [PM: DOCX REQ-07][Req: REQ-008] Idle tool from Launcher AI Toolbox → 1. Maximize the dialog 2. Restore it → The dialog returns to its former size with the controls accessible.
- R-037 [PM: DOCX REQ-22 REQ-24 AC-27][Req: REQ-008] Inspiration loaded from Launcher AI Toolbox → 1. Select Nature 2. Play a sample 3. Hover its card 4. Click Try Prompt → The sample is audible. Its prompt fills the empty box without confirmation.
- R-038 [PM: DOCX REQ-24 AC-28][Req: REQ-008] A prompt exists in Launcher AI Toolbox tool → 1. Click Try Prompt on another card 2. Click Cancel 3. Click Try Prompt again 4. Click OK → Cancel keeps the original. OK replaces it with the second sample.
- R-039 [PM: DOCX REQ-09 REQ-11 AC-13][Req: REQ-008] Tool from Launcher AI Toolbox with a sample prompt and at least 12 credits → 1. Click the trash icon 2. Type thunder 3. Choose 2 results 4. Drag the slider to 15 5. Press Enter in the duration box 6. Click Generate → Clearing resets the counter. Generate shows 12 credits before submission. Recent Gen opens with two 15 s results.
- R-040 [PM: DOCX REQ-05 REQ-17 18 AC-06 AC-23][Req: REQ-008] Recent Gen has two results from Launcher AI Toolbox → 1. Play the first result 2. Click Open File Location 3. Return to the tool 4. Click Add to Library → Audio plays. Explorer opens the output folder. The selected result enters this project’s Audio Room > AI Generated Sound Effect.
- R-041 [PM: DOCX REQ-19 AC-25][Req: REQ-008] Two saved results from Launcher AI Toolbox → 1. Click My AI Sound Effect 2. Play the latest item 3. Open its file location 4. Return to history 5. Check the other item 6. Click batch Add to Library → Explorer shows the latest file’s folder. Only the checked file is submitted for addition.
- R-042 [PM: DOCX REQ-19 20][Req: REQ-008] History open from Launcher AI Toolbox with disposable items → 1. Click a card’s Add to Library 2. Click its Delete icon 3. Cancel deletion 4. Click Select All 5. Click batch Delete 6. Cancel deletion 7. Click Back → The card enters the library. Both confirmations leave files intact after cancellation. Back restores the previous main panel.
- R-043 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel from Launcher AI Toolbox with text → 1. Click X 2. Click Cancel 3. Press Esc 4. Click Leave → Cancel keeps the prompt. Leave closes the tool.

## Audio Room > AI Tools
- R-044 [PM: DOCX REQ-06 AC-07 p5 REQ-03 AC-03][Req: REQ-008] Audio Room > AI Tools open → Locate Sound Effect Generator → The entry is visible without NEW.
- R-045 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Audio Room > AI Tools → 1. Click Sound Effect Generator 2. Cancel CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-046 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Audio Room > AI Tools → 1. Click Sound Effect Generator 2. Fail CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-047 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at Audio Room > AI Tools → 1. Click Sound Effect Generator 2. Complete CyberLink sign-in → Sign-in precedes tool access. The tool opens automatically.
- R-048 [PM: DOCX REQ-06 AC-07 p5 REQ-05 AC-05][Req: REQ-008] Signed in at Audio Room > AI Tools with intro enabled → 1. Click Sound Effect Generator 2. Click OK → A modal opens over the current project. Editor account switching and sign-out are inaccessible. Prompt starts empty.
- R-049 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Audio Room > AI Tools with a reference GenAI dialog available → Click the credit icon → The credit icon is visible and matches the reference in availability and response.
- R-050 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Audio Room > AI Tools with a reference GenAI dialog available → Click the Refresh → The Refresh is visible and matches the reference in availability and response. The balance matches the account after refresh.
- R-051 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Audio Room > AI Tools with a reference GenAI dialog available → Click the gift icon → The gift icon is visible and matches the reference in availability and response.
- R-052 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from Audio Room > AI Tools with a reference GenAI dialog available → Click the Get Credits → The Get Credits is visible and matches the reference in availability and response.
- R-053 [PM: DOCX REQ-07][Req: REQ-008] Idle tool from Audio Room > AI Tools → 1. Maximize the dialog 2. Restore it → The dialog returns to its former size with the controls accessible.
- R-054 [PM: DOCX REQ-22 REQ-24 AC-27][Req: REQ-008] Inspiration loaded from Audio Room > AI Tools → 1. Select Nature 2. Play a sample 3. Hover its card 4. Click Try Prompt → The sample is audible. Its prompt fills the empty box without confirmation.
- R-055 [PM: DOCX REQ-24 AC-28][Req: REQ-008] A prompt exists in Audio Room > AI Tools tool → 1. Click Try Prompt on another card 2. Click Cancel 3. Click Try Prompt again 4. Click OK → Cancel keeps the original. OK replaces it with the second sample.
- R-056 [PM: DOCX REQ-09 REQ-11 AC-13][Req: REQ-008] Tool from Audio Room > AI Tools with a sample prompt and at least 12 credits → 1. Click the trash icon 2. Type thunder 3. Choose 2 results 4. Drag the slider to 15 5. Press Enter in the duration box 6. Click Generate → Clearing resets the counter. Generate shows 12 credits before submission. Recent Gen opens with two 15 s results.
- R-057 [PM: DOCX REQ-05 REQ-17 18 AC-06 AC-23][Req: REQ-008] Recent Gen has two results from Audio Room > AI Tools → 1. Play the first result 2. Click Open File Location 3. Return to the tool 4. Click Add to Library → Audio plays. Explorer opens the output folder. The selected result enters this project’s Audio Room > AI Generated Sound Effect.
- R-058 [PM: DOCX REQ-19 AC-25][Req: REQ-008] Two saved results from Audio Room > AI Tools → 1. Click My AI Sound Effect 2. Play the latest item 3. Open its file location 4. Return to history 5. Check the other item 6. Click batch Add to Library → Explorer shows the latest file’s folder. Only the checked file is submitted for addition.
- R-059 [PM: DOCX REQ-19 20][Req: REQ-008] History open from Audio Room > AI Tools with disposable items → 1. Click a card’s Add to Library 2. Click its Delete icon 3. Cancel deletion 4. Click Select All 5. Click batch Delete 6. Cancel deletion 7. Click Back → The card enters the library. Both confirmations leave files intact after cancellation. Back restores the previous main panel.
- R-060 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel from Audio Room > AI Tools with text → 1. Click X 2. Click Cancel 3. Press Esc 4. Click Leave → Cancel keeps the prompt. Leave closes the tool.

## GenAI > Audio
- R-061 [PM: DOCX REQ-06 AC-07 p6 REQ-03 AC-03][Req: REQ-008] GenAI > Audio open → Locate Sound Effect Generator → The entry is visible without NEW.
- R-062 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at GenAI > Audio → 1. Click Sound Effect Generator 2. Cancel CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-063 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at GenAI > Audio → 1. Click Sound Effect Generator 2. Fail CyberLink sign-in → Sign-in precedes tool access. The editor remains without the tool or an extra message.
- R-064 [PM: DOCX REQ-10 AC-12 OQ-SEG-020][Req: REQ-008] Signed out at GenAI > Audio → 1. Click Sound Effect Generator 2. Complete CyberLink sign-in → Sign-in precedes tool access. The tool opens automatically.
- R-065 [PM: DOCX REQ-06 AC-07 p6 REQ-05 AC-05][Req: REQ-008] Signed in at GenAI > Audio with intro enabled → 1. Click Sound Effect Generator 2. Click OK → A modal opens over the current project. Editor account switching and sign-out are inaccessible. Prompt starts empty.
- R-066 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from GenAI > Audio with a reference GenAI dialog available → Click the credit icon → The credit icon is visible and matches the reference in availability and response.
- R-067 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from GenAI > Audio with a reference GenAI dialog available → Click the Refresh → The Refresh is visible and matches the reference in availability and response. The balance matches the account after refresh.
- R-068 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from GenAI > Audio with a reference GenAI dialog available → Click the gift icon → The gift icon is visible and matches the reference in availability and response.
- R-069 [PM: DOCX REQ-07 OQ-SEG-025][Req: REQ-008] Idle tool from GenAI > Audio with a reference GenAI dialog available → Click the Get Credits → The Get Credits is visible and matches the reference in availability and response.
- R-070 [PM: DOCX REQ-07][Req: REQ-008] Idle tool from GenAI > Audio → 1. Maximize the dialog 2. Restore it → The dialog returns to its former size with the controls accessible.
- R-071 [PM: DOCX REQ-22 REQ-24 AC-27][Req: REQ-008] Inspiration loaded from GenAI > Audio → 1. Select Nature 2. Play a sample 3. Hover its card 4. Click Try Prompt → The sample is audible. Its prompt fills the empty box without confirmation.
- R-072 [PM: DOCX REQ-24 AC-28][Req: REQ-008] A prompt exists in GenAI > Audio tool → 1. Click Try Prompt on another card 2. Click Cancel 3. Click Try Prompt again 4. Click OK → Cancel keeps the original. OK replaces it with the second sample.
- R-073 [PM: DOCX REQ-09 REQ-11 AC-13][Req: REQ-008] Tool from GenAI > Audio with a sample prompt and at least 12 credits → 1. Click the trash icon 2. Type thunder 3. Choose 2 results 4. Drag the slider to 15 5. Press Enter in the duration box 6. Click Generate → Clearing resets the counter. Generate shows 12 credits before submission. Recent Gen opens with two 15 s results.
- R-074 [PM: DOCX REQ-05 REQ-17 18 AC-06 AC-23][Req: REQ-008] Recent Gen has two results from GenAI > Audio → 1. Play the first result 2. Click Open File Location 3. Return to the tool 4. Click Add to Library → Audio plays. Explorer opens the output folder. The selected result enters this project’s Audio Room > AI Generated Sound Effect.
- R-075 [PM: DOCX REQ-19 AC-25][Req: REQ-008] Two saved results from GenAI > Audio → 1. Click My AI Sound Effect 2. Play the latest item 3. Open its file location 4. Return to history 5. Check the other item 6. Click batch Add to Library → Explorer shows the latest file’s folder. Only the checked file is submitted for addition.
- R-076 [PM: DOCX REQ-19 20][Req: REQ-008] History open from GenAI > Audio with disposable items → 1. Click a card’s Add to Library 2. Click its Delete icon 3. Cancel deletion 4. Click Select All 5. Click batch Delete 6. Cancel deletion 7. Click Back → The card enters the library. Both confirmations leave files intact after cancellation. Back restores the previous main panel.
- R-077 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel from GenAI > Audio with text → 1. Click X 2. Click Cancel 3. Press Esc 4. Click Leave → Cancel keeps the prompt. Leave closes the tool.

## Intro and input
- R-078 [PM: DOCX REQ-08 p7][Req: REQ-008] Intro enabled → Open Sound Effect Generator → The main dialog cannot be used behind the intro. Sound Effect Generator lets you create custom sound effects from a simple text description — preview the results, then add them straight to your timeline or library.
- R-079 [PM: DOCX REQ-09 p8][Req: REQ-008] Fresh Windows profile after intro → Inspect the prompt and settings → Label reads Describe what sound effect you want to generate. Placeholder reads Example: Many people clapping at the same time. Counter reads 0/800. Generate is disabled. Defaults are 1 result and Duration (sec) 5 with cost 3.
- R-080 [PM: DOCX REQ-09 OQ-SEG-009][Req: REQ-008] Prompt contains rain → Press Enter → A new line appears without submitting.
- R-081 [PM: DOCX REQ-09 E-25][Req: REQ-008] Empty prompt → Type 雷雨聲 → Counter shows 3/800. Generate is enabled.
- R-082 [PM: DOCX REQ-09][Req: REQ-008] Valid prompt → Click the trash icon → Placeholder returns at 0/800. Generate is disabled.
- R-083 [PM: DOCX REQ-10 AC-10][Req: REQ-008] Empty box → Enter spaces only → Generate stays disabled.
- R-084 [PM: DOCX REQ-10 E-01][Req: REQ-008] Empty box → Insert two line breaks → Generate stays disabled.
- R-085 [PM: DOCX REQ-08 AC-08 AC-09 AC-35][Req: REQ-008] Intro open with Don’t show again unchecked → 1. Click OK 2. Close the idle tool 3. Reopen it → Intro appears again.
- R-086 [PM: DOCX REQ-08 AC-08 AC-09 AC-35][Req: REQ-008] Intro open with Don’t show again checked → 1. Click OK 2. Close the idle tool 3. Reopen it → Intro is skipped.
- R-087 [PM: DOCX REQ-08 AC-08 AC-09 AC-35][Req: REQ-008] Intro open with Don’t show again unchecked → 1. Click X 2. Close the idle tool 3. Reopen it → Intro appears again.
- R-088 [PM: DOCX REQ-08 AC-08 AC-09 AC-35][Req: REQ-008] Intro open with Don’t show again checked → 1. Click X 2. Close the idle tool 3. Reopen it → Intro is skipped.
- R-089 [PM: DOCX REQ-09 AC-11][Req: REQ-008] Empty box with a 799-character Chinese test string → Type the full string → All text remains at 799/800. Generate is enabled.
- R-090 [PM: DOCX REQ-09 AC-11][Req: REQ-008] Empty box with a 800-character Chinese test string → Type the full string → All text remains at 800/800. Generate is enabled.
- R-091 [PM: DOCX REQ-09 AC-11][Req: REQ-008] Empty box with a 801-character Chinese test string → Type the full string → All text remains at 801/800. Counter is red and Generate is disabled.
- R-092 [PM: DOCX REQ-09 AC-11][Req: REQ-008] Empty box with a 799-character Chinese test string → Paste the full string → All text remains at 799/800. Generate is enabled.
- R-093 [PM: DOCX REQ-09 AC-11][Req: REQ-008] Empty box with a 800-character Chinese test string → Paste the full string → All text remains at 800/800. Generate is enabled.
- R-094 [PM: DOCX REQ-09 AC-11][Req: REQ-008] Empty box with a 801-character Chinese test string → Paste the full string → All text remains at 801/800. Counter is red and Generate is disabled.
- R-095 [PM: DOCX REQ-09][Req: REQ-008] 801 characters entered → Press Backspace → 800/800 returns to normal color. Generate is enabled.

## Duration
- R-096 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 1 in Duration (sec) 2. Press enter → Cost stays at 6 before commit. Box and slider settle at 5 s. Cost is 3.
- R-097 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 3 in Duration (sec) 2. Press enter → Cost stays at 6 before commit. Box and slider settle at 5 s. Cost is 3.
- R-098 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 45 in Duration (sec) 2. Press enter → Cost stays at 6 before commit. Box and slider settle at 30 s. Cost is 9.
- R-099 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type abc in Duration (sec) 2. Press enter → Cost stays at 6 before commit. Box and slider settle at 20 s. Cost is 6.
- R-100 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 9.5 in Duration (sec) 2. Press enter → Cost stays at 6 before commit. Box and slider settle at 20 s. Cost is 6.
- R-101 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 17 in Duration (sec) 2. Press enter → Cost stays at 6 before commit. Box and slider settle at 17 s. Cost is 6.
- R-102 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 1 in Duration (sec) 2. Move focus to the prompt → Cost stays at 6 before commit. Box and slider settle at 5 s. Cost is 3.
- R-103 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 3 in Duration (sec) 2. Move focus to the prompt → Cost stays at 6 before commit. Box and slider settle at 5 s. Cost is 3.
- R-104 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 45 in Duration (sec) 2. Move focus to the prompt → Cost stays at 6 before commit. Box and slider settle at 30 s. Cost is 9.
- R-105 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type abc in Duration (sec) 2. Move focus to the prompt → Cost stays at 6 before commit. Box and slider settle at 20 s. Cost is 6.
- R-106 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 9.5 in Duration (sec) 2. Move focus to the prompt → Cost stays at 6 before commit. Box and slider settle at 20 s. Cost is 6.
- R-107 [PM: DOCX REQ-11 AC-32 AC-39][Req: REQ-008] One result at 20 s → 1. Type 17 in Duration (sec) 2. Move focus to the prompt → Cost stays at 6 before commit. Box and slider settle at 17 s. Cost is 6.

## Cost and output
- R-108 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 3 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 5 3. Click Generate → Generate shows 3 credits immediately before submission. 1 playable file of 5 s each download successfully. Balance drops by 3 credits.
- R-109 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 3 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 6 3. Click Generate → Generate shows 3 credits immediately before submission. 1 playable file of 6 s each download successfully. Balance drops by 3 credits.
- R-110 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 3 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 7 3. Click Generate → Generate shows 3 credits immediately before submission. 1 playable file of 7 s each download successfully. Balance drops by 3 credits.
- R-111 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 3 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 8 3. Click Generate → Generate shows 3 credits immediately before submission. 1 playable file of 8 s each download successfully. Balance drops by 3 credits.
- R-112 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 3 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 9 3. Click Generate → Generate shows 3 credits immediately before submission. 1 playable file of 9 s each download successfully. Balance drops by 3 credits.
- R-113 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 3 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 10 3. Click Generate → Generate shows 3 credits immediately before submission. 1 playable file of 10 s each download successfully. Balance drops by 3 credits.
- R-114 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 11 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 11 s each download successfully. Balance drops by 6 credits.
- R-115 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 12 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 12 s each download successfully. Balance drops by 6 credits.
- R-116 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 13 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 13 s each download successfully. Balance drops by 6 credits.
- R-117 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 14 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 14 s each download successfully. Balance drops by 6 credits.
- R-118 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 15 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 15 s each download successfully. Balance drops by 6 credits.
- R-119 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 16 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 16 s each download successfully. Balance drops by 6 credits.
- R-120 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 17 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 17 s each download successfully. Balance drops by 6 credits.
- R-121 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 18 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 18 s each download successfully. Balance drops by 6 credits.
- R-122 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 19 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 19 s each download successfully. Balance drops by 6 credits.
- R-123 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 20 3. Click Generate → Generate shows 6 credits immediately before submission. 1 playable file of 20 s each download successfully. Balance drops by 6 credits.
- R-124 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 21 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 21 s each download successfully. Balance drops by 9 credits.
- R-125 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 22 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 22 s each download successfully. Balance drops by 9 credits.
- R-126 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 23 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 23 s each download successfully. Balance drops by 9 credits.
- R-127 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 24 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 24 s each download successfully. Balance drops by 9 credits.
- R-128 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 25 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 25 s each download successfully. Balance drops by 9 credits.
- R-129 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 26 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 26 s each download successfully. Balance drops by 9 credits.
- R-130 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 27 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 27 s each download successfully. Balance drops by 9 credits.
- R-131 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 28 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 28 s each download successfully. Balance drops by 9 credits.
- R-132 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 29 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 29 s each download successfully. Balance drops by 9 credits.
- R-133 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 1 result 2. Set Duration (sec) to 30 3. Click Generate → Generate shows 9 credits immediately before submission. 1 playable file of 30 s each download successfully. Balance drops by 9 credits.
- R-134 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 5 3. Click Generate → Generate shows 6 credits immediately before submission. 2 playable files of 5 s each download successfully. Balance drops by 6 credits.
- R-135 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 6 3. Click Generate → Generate shows 6 credits immediately before submission. 2 playable files of 6 s each download successfully. Balance drops by 6 credits.
- R-136 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 7 3. Click Generate → Generate shows 6 credits immediately before submission. 2 playable files of 7 s each download successfully. Balance drops by 6 credits.
- R-137 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 8 3. Click Generate → Generate shows 6 credits immediately before submission. 2 playable files of 8 s each download successfully. Balance drops by 6 credits.
- R-138 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 9 3. Click Generate → Generate shows 6 credits immediately before submission. 2 playable files of 9 s each download successfully. Balance drops by 6 credits.
- R-139 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 6 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 10 3. Click Generate → Generate shows 6 credits immediately before submission. 2 playable files of 10 s each download successfully. Balance drops by 6 credits.
- R-140 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 11 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 11 s each download successfully. Balance drops by 12 credits.
- R-141 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 12 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 12 s each download successfully. Balance drops by 12 credits.
- R-142 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 13 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 13 s each download successfully. Balance drops by 12 credits.
- R-143 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 14 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 14 s each download successfully. Balance drops by 12 credits.
- R-144 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 15 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 15 s each download successfully. Balance drops by 12 credits.
- R-145 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 16 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 16 s each download successfully. Balance drops by 12 credits.
- R-146 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 17 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 17 s each download successfully. Balance drops by 12 credits.
- R-147 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 18 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 18 s each download successfully. Balance drops by 12 credits.
- R-148 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 19 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 19 s each download successfully. Balance drops by 12 credits.
- R-149 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 20 3. Click Generate → Generate shows 12 credits immediately before submission. 2 playable files of 20 s each download successfully. Balance drops by 12 credits.
- R-150 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 21 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 21 s each download successfully. Balance drops by 18 credits.
- R-151 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 22 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 22 s each download successfully. Balance drops by 18 credits.
- R-152 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 23 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 23 s each download successfully. Balance drops by 18 credits.
- R-153 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 24 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 24 s each download successfully. Balance drops by 18 credits.
- R-154 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 25 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 25 s each download successfully. Balance drops by 18 credits.
- R-155 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 26 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 26 s each download successfully. Balance drops by 18 credits.
- R-156 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 27 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 27 s each download successfully. Balance drops by 18 credits.
- R-157 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 28 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 28 s each download successfully. Balance drops by 18 credits.
- R-158 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 29 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 29 s each download successfully. Balance drops by 18 credits.
- R-159 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 2 results 2. Set Duration (sec) to 30 3. Click Generate → Generate shows 18 credits immediately before submission. 2 playable files of 30 s each download successfully. Balance drops by 18 credits.
- R-160 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 5 3. Click Generate → Generate shows 9 credits immediately before submission. 3 playable files of 5 s each download successfully. Balance drops by 9 credits.
- R-161 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 6 3. Click Generate → Generate shows 9 credits immediately before submission. 3 playable files of 6 s each download successfully. Balance drops by 9 credits.
- R-162 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 7 3. Click Generate → Generate shows 9 credits immediately before submission. 3 playable files of 7 s each download successfully. Balance drops by 9 credits.
- R-163 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 8 3. Click Generate → Generate shows 9 credits immediately before submission. 3 playable files of 8 s each download successfully. Balance drops by 9 credits.
- R-164 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 9 3. Click Generate → Generate shows 9 credits immediately before submission. 3 playable files of 9 s each download successfully. Balance drops by 9 credits.
- R-165 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 9 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 10 3. Click Generate → Generate shows 9 credits immediately before submission. 3 playable files of 10 s each download successfully. Balance drops by 9 credits.
- R-166 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 11 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 11 s each download successfully. Balance drops by 18 credits.
- R-167 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 12 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 12 s each download successfully. Balance drops by 18 credits.
- R-168 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 13 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 13 s each download successfully. Balance drops by 18 credits.
- R-169 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 14 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 14 s each download successfully. Balance drops by 18 credits.
- R-170 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 15 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 15 s each download successfully. Balance drops by 18 credits.
- R-171 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 16 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 16 s each download successfully. Balance drops by 18 credits.
- R-172 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 17 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 17 s each download successfully. Balance drops by 18 credits.
- R-173 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 18 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 18 s each download successfully. Balance drops by 18 credits.
- R-174 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 19 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 19 s each download successfully. Balance drops by 18 credits.
- R-175 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 20 3. Click Generate → Generate shows 18 credits immediately before submission. 3 playable files of 20 s each download successfully. Balance drops by 18 credits.
- R-176 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 21 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 21 s each download successfully. Balance drops by 27 credits.
- R-177 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 22 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 22 s each download successfully. Balance drops by 27 credits.
- R-178 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 23 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 23 s each download successfully. Balance drops by 27 credits.
- R-179 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 24 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 24 s each download successfully. Balance drops by 27 credits.
- R-180 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 25 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 25 s each download successfully. Balance drops by 27 credits.
- R-181 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 26 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 26 s each download successfully. Balance drops by 27 credits.
- R-182 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 27 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 27 s each download successfully. Balance drops by 27 credits.
- R-183 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 28 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 28 s each download successfully. Balance drops by 27 credits.
- R-184 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 29 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 29 s each download successfully. Balance drops by 27 credits.
- R-185 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 27 credits 2. Prompt is rain → 1. Choose 3 results 2. Set Duration (sec) to 30 3. Click Generate → Generate shows 27 credits immediately before submission. 3 playable files of 30 s each download successfully. Balance drops by 27 credits.
- R-186 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 5 3. Click Generate → Generate shows 12 credits immediately before submission. 4 playable files of 5 s each download successfully. Balance drops by 12 credits.
- R-187 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 6 3. Click Generate → Generate shows 12 credits immediately before submission. 4 playable files of 6 s each download successfully. Balance drops by 12 credits.
- R-188 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 7 3. Click Generate → Generate shows 12 credits immediately before submission. 4 playable files of 7 s each download successfully. Balance drops by 12 credits.
- R-189 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 8 3. Click Generate → Generate shows 12 credits immediately before submission. 4 playable files of 8 s each download successfully. Balance drops by 12 credits.
- R-190 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 9 3. Click Generate → Generate shows 12 credits immediately before submission. 4 playable files of 9 s each download successfully. Balance drops by 12 credits.
- R-191 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 12 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 10 3. Click Generate → Generate shows 12 credits immediately before submission. 4 playable files of 10 s each download successfully. Balance drops by 12 credits.
- R-192 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 11 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 11 s each download successfully. Balance drops by 24 credits.
- R-193 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 12 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 12 s each download successfully. Balance drops by 24 credits.
- R-194 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 13 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 13 s each download successfully. Balance drops by 24 credits.
- R-195 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 14 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 14 s each download successfully. Balance drops by 24 credits.
- R-196 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 15 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 15 s each download successfully. Balance drops by 24 credits.
- R-197 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 16 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 16 s each download successfully. Balance drops by 24 credits.
- R-198 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 17 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 17 s each download successfully. Balance drops by 24 credits.
- R-199 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 18 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 18 s each download successfully. Balance drops by 24 credits.
- R-200 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 19 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 19 s each download successfully. Balance drops by 24 credits.
- R-201 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 24 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 20 3. Click Generate → Generate shows 24 credits immediately before submission. 4 playable files of 20 s each download successfully. Balance drops by 24 credits.
- R-202 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 21 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 21 s each download successfully. Balance drops by 36 credits.
- R-203 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 22 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 22 s each download successfully. Balance drops by 36 credits.
- R-204 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 23 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 23 s each download successfully. Balance drops by 36 credits.
- R-205 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 24 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 24 s each download successfully. Balance drops by 36 credits.
- R-206 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 25 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 25 s each download successfully. Balance drops by 36 credits.
- R-207 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 26 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 26 s each download successfully. Balance drops by 36 credits.
- R-208 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 27 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 27 s each download successfully. Balance drops by 36 credits.
- R-209 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 28 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 28 s each download successfully. Balance drops by 36 credits.
- R-210 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 29 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 29 s each download successfully. Balance drops by 36 credits.
- R-211 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 4 results 2. Set Duration (sec) to 30 3. Click Generate → Generate shows 36 credits immediately before submission. 4 playable files of 30 s each download successfully. Balance drops by 36 credits.
- R-212 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 15 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 5 3. Click Generate → Generate shows 15 credits immediately before submission. 5 playable files of 5 s each download successfully. Balance drops by 15 credits.
- R-213 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 15 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 6 3. Click Generate → Generate shows 15 credits immediately before submission. 5 playable files of 6 s each download successfully. Balance drops by 15 credits.
- R-214 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 15 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 7 3. Click Generate → Generate shows 15 credits immediately before submission. 5 playable files of 7 s each download successfully. Balance drops by 15 credits.
- R-215 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 15 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 8 3. Click Generate → Generate shows 15 credits immediately before submission. 5 playable files of 8 s each download successfully. Balance drops by 15 credits.
- R-216 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 15 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 9 3. Click Generate → Generate shows 15 credits immediately before submission. 5 playable files of 9 s each download successfully. Balance drops by 15 credits.
- R-217 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 15 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 10 3. Click Generate → Generate shows 15 credits immediately before submission. 5 playable files of 10 s each download successfully. Balance drops by 15 credits.
- R-218 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 11 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 11 s each download successfully. Balance drops by 30 credits.
- R-219 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 12 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 12 s each download successfully. Balance drops by 30 credits.
- R-220 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 13 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 13 s each download successfully. Balance drops by 30 credits.
- R-221 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 14 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 14 s each download successfully. Balance drops by 30 credits.
- R-222 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 15 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 15 s each download successfully. Balance drops by 30 credits.
- R-223 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 16 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 16 s each download successfully. Balance drops by 30 credits.
- R-224 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 17 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 17 s each download successfully. Balance drops by 30 credits.
- R-225 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 18 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 18 s each download successfully. Balance drops by 30 credits.
- R-226 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 19 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 19 s each download successfully. Balance drops by 30 credits.
- R-227 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 30 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 20 3. Click Generate → Generate shows 30 credits immediately before submission. 5 playable files of 20 s each download successfully. Balance drops by 30 credits.
- R-228 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 21 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 21 s each download successfully. Balance drops by 45 credits.
- R-229 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 22 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 22 s each download successfully. Balance drops by 45 credits.
- R-230 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 23 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 23 s each download successfully. Balance drops by 45 credits.
- R-231 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 24 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 24 s each download successfully. Balance drops by 45 credits.
- R-232 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 25 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 25 s each download successfully. Balance drops by 45 credits.
- R-233 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 26 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 26 s each download successfully. Balance drops by 45 credits.
- R-234 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 27 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 27 s each download successfully. Balance drops by 45 credits.
- R-235 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 28 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 28 s each download successfully. Balance drops by 45 credits.
- R-236 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 29 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 29 s each download successfully. Balance drops by 45 credits.
- R-237 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 45 credits 2. Prompt is rain → 1. Choose 5 results 2. Set Duration (sec) to 30 3. Click Generate → Generate shows 45 credits immediately before submission. 5 playable files of 30 s each download successfully. Balance drops by 45 credits.
- R-238 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 5 3. Click Generate → Generate shows 18 credits immediately before submission. 6 playable files of 5 s each download successfully. Balance drops by 18 credits.
- R-239 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 6 3. Click Generate → Generate shows 18 credits immediately before submission. 6 playable files of 6 s each download successfully. Balance drops by 18 credits.
- R-240 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 7 3. Click Generate → Generate shows 18 credits immediately before submission. 6 playable files of 7 s each download successfully. Balance drops by 18 credits.
- R-241 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 8 3. Click Generate → Generate shows 18 credits immediately before submission. 6 playable files of 8 s each download successfully. Balance drops by 18 credits.
- R-242 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 9 3. Click Generate → Generate shows 18 credits immediately before submission. 6 playable files of 9 s each download successfully. Balance drops by 18 credits.
- R-243 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 18 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 10 3. Click Generate → Generate shows 18 credits immediately before submission. 6 playable files of 10 s each download successfully. Balance drops by 18 credits.
- R-244 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 11 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 11 s each download successfully. Balance drops by 36 credits.
- R-245 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 12 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 12 s each download successfully. Balance drops by 36 credits.
- R-246 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 13 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 13 s each download successfully. Balance drops by 36 credits.
- R-247 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 14 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 14 s each download successfully. Balance drops by 36 credits.
- R-248 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 15 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 15 s each download successfully. Balance drops by 36 credits.
- R-249 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 16 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 16 s each download successfully. Balance drops by 36 credits.
- R-250 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 17 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 17 s each download successfully. Balance drops by 36 credits.
- R-251 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 18 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 18 s each download successfully. Balance drops by 36 credits.
- R-252 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 19 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 19 s each download successfully. Balance drops by 36 credits.
- R-253 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 36 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 20 3. Click Generate → Generate shows 36 credits immediately before submission. 6 playable files of 20 s each download successfully. Balance drops by 36 credits.
- R-254 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 21 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 21 s each download successfully. Balance drops by 54 credits.
- R-255 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 22 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 22 s each download successfully. Balance drops by 54 credits.
- R-256 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 23 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 23 s each download successfully. Balance drops by 54 credits.
- R-257 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 24 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 24 s each download successfully. Balance drops by 54 credits.
- R-258 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 25 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 25 s each download successfully. Balance drops by 54 credits.
- R-259 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 26 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 26 s each download successfully. Balance drops by 54 credits.
- R-260 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 27 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 27 s each download successfully. Balance drops by 54 credits.
- R-261 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 28 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 28 s each download successfully. Balance drops by 54 credits.
- R-262 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 29 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 29 s each download successfully. Balance drops by 54 credits.
- R-263 [PM: DOCX REQ-11 AC-13 AC-31][Req: REQ-008] 1. Signed in with at least 54 credits 2. Prompt is rain → 1. Choose 6 results 2. Set Duration (sec) to 30 3. Click Generate → Generate shows 54 credits immediately before submission. 6 playable files of 30 s each download successfully. Balance drops by 54 credits.

## Inspiration
- R-264 [PM: DOCX REQ-22 REQ-23 p8][Req: REQ-008] Remote data matches MyEdit → Select each published category chip → Each chip shows its configured prompts and preview audio, including Daily Life, Movement, Technology, Nature, People and Battle & Weapon when published.
- R-265 [PM: DOCX REQ-23 OQ-SEG-011][Req: REQ-008] Matching language with a 2 h cache → Open Inspiration with request logging → Cached samples render without a catalog request.
- R-266 [PM: DOCX REQ-23 OQ-SEG-011][Req: REQ-008] Language changed with fresh cache → Open Inspiration online → A new request loads the current language.
- R-267 [PM: DOCX REQ-23 OQ-SEG-011][Req: REQ-008] No cache and catalog offline → 1. Open Inspiration 2. Enter rain 3. Restore service 4. Click Generate 5. Reopen the tool → The initial tab is blank without an error. Generation works independently. Reopening fetches samples.
- R-268 [PM: DOCX REQ-24 AC-34][Req: REQ-008] 3 results at 20 s with text → Click Try Prompt on a different card → "Modal reads Using this inspiration will replace your current prompt. Do you want to continue?"
- R-269 [PM: DOCX REQ-24 AC-34][Req: REQ-008] Replacement confirmation open at 3 results and 20 s → 1. Check Don't show again 2. Click OK 3. Try another prompt → Both replacements retain 3 results at 20 s. The second replacement skips confirmation.
- R-270 [PM: DOCX REQ-24 OQ-SEG-016][Req: REQ-008] Only whitespace entered → Click Try Prompt → The sample can replace the whitespace without changing settings.
- R-271 [PM: DOCX REQ-24 OQ-SEG-016][Req: REQ-008] Replacement confirmation open → 1. Check Don't show again 2. Click X 3. Try another prompt → The original stays on dismissal. Settings remain intact.
- R-272 [PM: DOCX REQ-24 OQ-SEG-016][Req: REQ-008] Replacement confirmation open → 1. Check Don't show again 2. Click Cancel 3. Try another prompt → The original stays on dismissal. Settings remain intact.
- R-273 [PM: DOCX REQ-23 OQ-SEG-011][Req: REQ-008] 48 h cache with request failure → 1. Open Inspiration 2. Restore valid updated content 3. Reopen the tool → Old samples survive the failed refresh. The next launch fetches the updated samples.
- R-274 [PM: DOCX REQ-23 OQ-SEG-011][Req: REQ-008] 48 h cache with empty payload → 1. Open Inspiration 2. Restore valid updated content 3. Reopen the tool → Old samples survive the failed refresh. The next launch fetches the updated samples.
- R-275 [PM: DOCX REQ-23 OQ-SEG-011][Req: REQ-008] 48 h cache with malformed payload → 1. Open Inspiration 2. Restore valid updated content 3. Reopen the tool → Old samples survive the failed refresh. The next launch fetches the updated samples.

## Playback
- R-276 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Inspiration with two playable cards → 1. Select a card 2. Press Space 3. Press Space 4. Press Space → Only the selected card shows a progress bar. Playback pauses and resumes from the same position.
- R-277 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Inspiration with two playable cards → Drag the unplayed item’s progress bar to halfway → Playback starts halfway through.
- R-278 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Inspiration with two playable cards → 1. Click near the end of the playing item’s progress bar 2. Wait for completion 3. Click Play → Audio seeks to the selected point. Completion resets to zero and replay starts at zero.
- R-279 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Inspiration with two playable cards → 1. Play one item 2. Play another → Only the second item plays.
- R-280 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Inspiration with two playable cards → 1. Play an item 2. Switch tabs → Playback stops immediately.
- R-281 [PM: DOCX REQ-25 AC-29][Req: REQ-008] Inspiration with two playable cards and a valid funded prompt → 1. Play an item 2. Click My AI Sound Effect → Playback stops immediately.
- R-282 [PM: DOCX REQ-25 AC-29][Req: REQ-008] Inspiration with two playable cards and a valid funded prompt → 1. Play an item 2. Click Generate → Playback stops immediately.
- R-283 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Recent Gen with two playable cards → 1. Select a card 2. Press Space 3. Press Space 4. Press Space → Only the selected card shows a progress bar. Playback pauses and resumes from the same position.
- R-284 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Recent Gen with two playable cards → Drag the unplayed item’s progress bar to halfway → Playback starts halfway through.
- R-285 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Recent Gen with two playable cards → 1. Click near the end of the playing item’s progress bar 2. Wait for completion 3. Click Play → Audio seeks to the selected point. Completion resets to zero and replay starts at zero.
- R-286 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Recent Gen with two playable cards → 1. Play one item 2. Play another → Only the second item plays.
- R-287 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] Recent Gen with two playable cards → 1. Play an item 2. Switch tabs → Playback stops immediately.
- R-288 [PM: DOCX REQ-25 AC-29][Req: REQ-008] Recent Gen with two playable cards and a valid funded prompt → 1. Play an item 2. Click My AI Sound Effect → Playback stops immediately.
- R-289 [PM: DOCX REQ-25 AC-29][Req: REQ-008] Recent Gen with two playable cards and a valid funded prompt → 1. Play an item 2. Click Generate → Playback stops immediately.
- R-290 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] My AI Sound Effect with two playable cards → 1. Select a card 2. Press Space 3. Press Space 4. Press Space → Only the selected card shows a progress bar. Playback pauses and resumes from the same position.
- R-291 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] My AI Sound Effect with two playable cards → Drag the unplayed item’s progress bar to halfway → Playback starts halfway through.
- R-292 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] My AI Sound Effect with two playable cards → 1. Click near the end of the playing item’s progress bar 2. Wait for completion 3. Click Play → Audio seeks to the selected point. Completion resets to zero and replay starts at zero.
- R-293 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] My AI Sound Effect with two playable cards → 1. Play one item 2. Play another → Only the second item plays.
- R-294 [PM: DOCX REQ-25 AC-29 OQ-SEG-026][Req: REQ-008] My AI Sound Effect with two playable cards → 1. Play an item 2. Click Back → Playback stops immediately.

## Credit and generation
- R-295 [PM: DOCX REQ-10 AC-33 OQ-SEG-006][Req: REQ-008] 2 credits with rain at 1 × 5 s → 1. Click Generate 2. Dismiss Get Credits without purchasing → Generate was enabled. No refresh prompt, job or debit occurs. The tool returns ready.
- R-296 [PM: DOCX REQ-12 p10 OQ-SEG-003][Req: REQ-008] A valid request takes 45 s → 1. Click Generate 2. Watch progress through completion → Generating your AI sound effect...XX% covers the panel. Progress rises from 0% to 99% within 30 s and holds until completion at 100%. No cancel button appears.
- R-297 [PM: DOCX REQ-11 OQ-SEG-002][Req: REQ-008] One 5 s request with a test ledger → 1. Click Generate 2. Compare the balance at Creation Session and Apply Effect → The session alone costs nothing. Apply Effect debits 3 credits once.
- R-298 [PM: DOCX REQ-14 OQ-SEG-004][Req: REQ-008] Moderation rejection fixture → Click Generate → "Warning reads Your prompt may contain content that isn't allowed. Please revise it and try again." Prompt remains with no debit.
- R-299 [PM: DOCX REQ-14 OQ-SEG-013][Req: REQ-008] Offline before session creation → Click Generate → The request fails immediately without a debit. The prompt remains editable.
- R-300 [PM: DOCX REQ-14 OQ-SEG-003][Req: REQ-008] Connection lost during Creation Session → 1. Wait 65 s 2. Restore connectivity → Session retries without a debit until Apply Effect. The request completes after recovery.
- R-301 [PM: DOCX REQ-14 OQ-SEG-003][Req: REQ-008] Polling disconnected after Apply Effect → Reconnect after 55 s → Polling resumes and results download without another charge.
- R-302 [PM: DOCX REQ-14 OQ-SEG-003][Req: REQ-008] Server returns Timeout at its 10 minute limit → Wait for the server status → "Generation is taking too long. Please try again later." The original prompt and controls return. No automatic refund occurs.
- R-303 [PM: DOCX REQ-14 AC-36 OQ-SEG-002][Req: REQ-008] Four 5 s requests with one Error and three successes on a fresh date → Click Generate → 1 of 4 sound effects couldn't be generated. Recent Gen shows only three downloads numbered 3, 2, 1. Net debit is 9 credits.
- R-304 [PM: DOCX REQ-14 OQ-SEG-017][Req: REQ-008] Initial download fails with recovery on retry three → Wait for automatic retries → Retries occur at 1 s intervals. The file appears once after recovery.
- R-305 [PM: DOCX REQ-14 OQ-SEG-013][Req: REQ-008] Charged test process with one downloaded file awaiting rename → 1. Force end the isolated test process 2. Reopen history → No refund occurs. The file ~SoundEffectGen_<pid>_<n>.mp3 stays on disk outside history.
- R-306 [PM: DOCX REQ-10 OQ-SEG-006][Req: REQ-008] Insufficient balance with test purchase available → 1. Click Generate 2. Complete a test purchase 3. Click Refresh → "Purchase opens Already purchased? Click [Refresh] to refresh your credits." The tool returns without auto-generation.
- R-307 [PM: DOCX REQ-10 OQ-SEG-006][Req: REQ-008] Insufficient balance with test purchase available → 1. Click Generate 2. Complete a test purchase 3. Click Cancel → "Purchase opens Already purchased? Click [Refresh] to refresh your credits." The tool returns without auto-generation.
- R-308 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use X → The tool and editor stay open. The request continues without a second submission or input changes.
- R-309 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Esc → The tool and editor stay open. The request continues without a second submission or input changes.
- R-310 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Alt+F4 → The tool and editor stay open. The request continues without a second submission or input changes.
- R-311 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use editor Close → The tool and editor stay open. The request continues without a second submission or input changes.
- R-312 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use prompt editing → The tool and editor stay open. The request continues without a second submission or input changes.
- R-313 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use result count → The tool and editor stay open. The request continues without a second submission or input changes.
- R-314 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use duration slider → The tool and editor stay open. The request continues without a second submission or input changes.
- R-315 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use duration box → The tool and editor stay open. The request continues without a second submission or input changes.
- R-316 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Inspiration → The tool and editor stay open. The request continues without a second submission or input changes.
- R-317 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Recent Gen → The tool and editor stay open. The request continues without a second submission or input changes.
- R-318 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Try Prompt → The tool and editor stay open. The request continues without a second submission or input changes.
- R-319 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Play → The tool and editor stay open. The request continues without a second submission or input changes.
- R-320 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use My AI Sound Effect → The tool and editor stay open. The request continues without a second submission or input changes.
- R-321 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Get Credits → The tool and editor stay open. The request continues without a second submission or input changes.
- R-322 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Refresh → The tool and editor stay open. The request continues without a second submission or input changes.
- R-323 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use gift icon → The tool and editor stay open. The request continues without a second submission or input changes.
- R-324 [PM: DOCX REQ-12 AC-14 OQ-SEG-013][Req: REQ-008] Generation overlay active → Attempt to use Generate → The tool and editor stay open. The request continues without a second submission or input changes.
- R-325 [PM: DOCX REQ-14 OQ-SEG-013][Req: REQ-008] Translation 503 persists for one of two results → 1. Wait for retries to end 2. Click Try Again → "We couldn't connect to the service right now. Please try again later." The untranslated attempt costs nothing. Only the failed item retries.
- R-326 [PM: DOCX REQ-14 OQ-SEG-013][Req: REQ-008] Translation 503 persists for one of two results → 1. Wait for retries to end 2. Click Cancel → "We couldn't connect to the service right now. Please try again later." The untranslated attempt costs nothing. No additional job starts.
- R-327 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 1 outputs at 5 s with one affected by Error → 1. Click Generate 2. Check the final balance and results → "Couldn't generate sound effects. Please try again." The tool restores the prompt and ready state. Net debit is 0 credits. No manual redownload is offered.
- R-328 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 4 outputs at 5 s with one affected by Error → 1. Click Generate 2. Check the final balance and results → 1 of 4 sound effects couldn't be generated. Recent Gen shows three successful downloads without numbering gaps. Net debit is 9 credits. No manual redownload is offered.
- R-329 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 1 outputs at 5 s with one affected by Unsupported → 1. Click Generate 2. Check the final balance and results → "Couldn't generate sound effects. Please try again." The tool restores the prompt and ready state. Net debit is 0 credits. No manual redownload is offered.
- R-330 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 4 outputs at 5 s with one affected by Unsupported → 1. Click Generate 2. Check the final balance and results → 1 of 4 sound effects couldn't be generated. Recent Gen shows three successful downloads without numbering gaps. Net debit is 9 credits. No manual redownload is offered.
- R-331 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 1 outputs at 5 s with one affected by polling offline for 65 s after Apply with server success → 1. Click Generate 2. Check the final balance and results → "Couldn't generate sound effects. Please try again." The tool restores the prompt and ready state. Net debit is 3 credits. No manual redownload is offered.
- R-332 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 4 outputs at 5 s with one affected by polling offline for 65 s after Apply with server success → 1. Click Generate 2. Check the final balance and results → 1 of 4 sound effects couldn't be generated. Recent Gen shows three successful downloads without numbering gaps. Net debit is 12 credits. No manual redownload is offered.
- R-333 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 1 outputs at 5 s with one affected by download failure through three retries → 1. Click Generate 2. Check the final balance and results → "Couldn't generate sound effects. Please try again." The tool restores the prompt and ready state. Net debit is 3 credits. No manual redownload is offered.
- R-334 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 4 outputs at 5 s with one affected by download failure through three retries → 1. Click Generate 2. Check the final balance and results → 1 of 4 sound effects couldn't be generated. Recent Gen shows three successful downloads without numbering gaps. Net debit is 12 credits. No manual redownload is offered.
- R-335 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 1 outputs at 5 s with one affected by disk full after server success → 1. Click Generate 2. Check the final balance and results → "Couldn't generate sound effects. Please try again." The tool restores the prompt and ready state. Net debit is 3 credits. No manual redownload is offered.
- R-336 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 4 outputs at 5 s with one affected by disk full after server success → 1. Click Generate 2. Check the final balance and results → 1 of 4 sound effects couldn't be generated. Recent Gen shows three successful downloads without numbering gaps. Net debit is 12 credits. No manual redownload is offered.
- R-337 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 1 outputs at 5 s with one affected by write permission denied after server success → 1. Click Generate 2. Check the final balance and results → "Couldn't generate sound effects. Please try again." The tool restores the prompt and ready state. Net debit is 3 credits. No manual redownload is offered.
- R-338 [PM: DOCX REQ-14 AC-17 OQ-SEG-002 OQ-SEG-013 OQ-SEG-017][Req: REQ-008] 4 outputs at 5 s with one affected by write permission denied after server success → 1. Click Generate 2. Check the final balance and results → 1 of 4 sound effects couldn't be generated. Recent Gen shows three successful downloads without numbering gaps. Net debit is 12 credits. No manual redownload is offered.

## Results and storage
- R-339 [PM: DOCX REQ-13 AC-15 AC-16 p11][Req: REQ-008] No earlier files today with 3 results requested → Generate three effects → Recent Gen opens automatically with Sound_YYYYMMDD_3 above _2 and _1. Each second line shows the prompt. All three files are on disk.
- R-340 [PM: DOCX REQ-15 OQ-SEG-001][Req: REQ-008] One successful run → Click Open File Location → Explorer opens C:\Users\Public\CyberLink\Downloaded Sound Effect Generator Creation\ with no in-tool path override.
- R-341 [PM: DOCX REQ-23 OQ-SEG-001][Req: REQ-008] PDR 25.0 with an uncached sample → Play the sample → Preview audio caches under %APPDATA%\CyberLink\PowerDirector\25.0\Cache\AIServer\SoundEffectGen\Inspiration\ separately from results.
- R-342 [PM: DOCX REQ-15 OQ-SEG-028][Req: REQ-008] Default server response → Inspect downloaded file properties → MP3 audio is stereo at 44.1 kHz and 128 kbps.
- R-343 [PM: DOCX REQ-15 OQ-SEG-028][Req: REQ-008] Server filename lacks an extension → Generate one effect → The saved file uses .mp3.
- R-344 [PM: DOCX REQ-15 OQ-SEG-028][Req: REQ-008] Server supplies a valid .wav fixture → Generate one effect → The saved extension follows the returned .wav filename.
- R-345 [PM: DOCX REQ-16 AC-18][Req: REQ-008] Today’s files end in _1 through _3 → Generate two more effects → _5 and _4 appear above the older run.
- R-346 [PM: DOCX REQ-16 AC-19 E-27][Req: REQ-008] Request begins before local midnight with no files tomorrow → Complete generation after midnight → The new local date and suffix _1 are used.
- R-347 [PM: DOCX REQ-16 AC-19][Req: REQ-008] Next day already contains Sound_YYYYMMDD_1.mp3 → Generate one result → The existing file remains unchanged and numbering advances to _2.
- R-348 [PM: DOCX REQ-16 AC-38][Req: REQ-008] Today’s _2 removed from _1 through _3 → Generate another effect → New suffix is _4.
- R-349 [PM: DOCX REQ-16 E-26][Req: REQ-008] Today’s highest suffix _2 was deleted → Generate another effect → New suffix is _3 without reuse.
- R-350 [PM: DOCX REQ-16 OQ-SEG-017][Req: REQ-008] Final rename fails → Complete generation → The playable result remains listed with its temporary name.
- R-351 [PM: DOCX REQ-19 OQ-SEG-017][Req: REQ-008] History cache write fails → 1. Complete generation 2. Open My AI Sound Effect → Recent Gen shows the file. History omits it.
- R-352 [PM: DOCX REQ-17 AC-20][Req: REQ-008] Newly downloaded result → Inspect Audio Room > AI Generated Sound Effect before manual addition → No automatic library entry or direct timeline button appears.
- R-353 [PM: DOCX REQ-17 OQ-SEG-007][Req: REQ-008] A result already added from Recent Gen → Add the same item from My AI Sound Effect → The original library item remains playable. Duplicate handling matches Music Generator.
- R-354 [PM: DOCX REQ-18 AC-21 p14][Req: REQ-008] No generation this session → Click Recent Gen → Enter a prompt or pick one from Inspiration to generate your own AI sound effect.
- R-355 [PM: DOCX REQ-18 OQ-SEG-023][Req: REQ-008] Recent Gen active after success → 1. Close the tool 2. Reopen in the same process 3. Inspect Recent Gen → The previous results remain accessible.
- R-356 [PM: DOCX REQ-18 AC-22][Req: REQ-008] Saved result visible in Recent Gen → 1. Restart PDR 2. Inspect Recent Gen and history → Recent Gen is empty. History keeps the result.

## History
- R-357 [PM: DOCX REQ-19 AC-41 p19 OQ-SEG-010][Req: REQ-008] No local records → Click My AI Sound Effect → Centered title reads No AI Sound Effects Yet. Sound effects you generate will be saved here. Enter a prompt or pick one from Inspiration to create your first sound effect. Select All, Delete and Add to Library remain visible but disabled.
- R-358 [PM: DOCX REQ-19 p12 OQ-SEG-010][Req: REQ-008] Multiple saved items with none checked → 1. Click Select All 2. Clear every checkbox → Newest appears first. Select All checks every item and enables batch actions. Clearing all disables both batch actions while Select All stays enabled.
- R-359 [PM: DOCX REQ-19 AC-25][Req: REQ-008] Three unadded records → 1. Check two items 2. Click batch Add to Library → Only the checked pair enters AI Generated Sound Effect.
- R-360 [PM: DOCX REQ-21 OQ-SEG-018][Req: REQ-008] Two checked files with one removed externally before submission and no focus change → 1. Click batch Add to Library 2. Restore the missing file 3. Repeat the batch → The sound effect has been added to library / You can find it in Audio > AI Generated appears without a failure breakdown. Selection and list remain unchanged. Retry adds the missing item without duplicating the first.
- R-361 [PM: DOCX REQ-20 AC-40][Req: REQ-008] History item playing → 1. Click Delete 2. Click Cancel → Playback stops when confirmation appears. "Delete the selected sound effect(s)? The file(s) will also be removed from your computer." Cancel preserves file and record without resuming playback.
- R-362 [PM: DOCX REQ-20 AC-26 AC-37][Req: REQ-008] A current-session file is used in a saved test project → 1. Click its Delete icon 2. Confirm deletion 3. Reopen the project → No extra usage warning appears before deletion. File and both cards disappear. Standard missing-media handling applies.
- R-363 [PM: DOCX REQ-20 AC-26][Req: REQ-008] Three disposable files with two checked → 1. Click batch Delete 2. Confirm deletion → "Delete the selected sound effect(s)? The file(s) will also be removed from your computer." Only the unchecked file and record survive.
- R-364 [PM: DOCX REQ-21 OQ-SEG-018][Req: REQ-008] Two checked files with one locked → Confirm batch Delete → Both records disappear silently. Only the locked file remains on disk without an in-tool retry.
- R-365 [PM: DOCX REQ-19 AC-24 AC-37 OQ-SEG-019][Req: REQ-008] Current result exists on both pages → 1. Delete its file in Explorer 2. Return focus to the tool → Both lists immediately omit the deleted file.
- R-366 [PM: DOCX REQ-19 OQ-SEG-027][Req: REQ-008] Account A generated a file with a unique prompt → 1. Switch PDR accounts without ending PDR 2. Inspect both lists → Account B sees the result and original prompt in both lists.
- R-367 [PM: DOCX REQ-19 OQ-SEG-027][Req: REQ-008] Another Windows user generated a file → Open My AI Sound Effect under a second Windows user → Public cache.json history includes the prior file and prompt.
- R-368 [PM: DOCX REQ-17 OQ-SEG-008][Req: REQ-008] Unadded file in Recent Gen → 1. Hover the card icons 2. Click Add to Library → Tooltips include Add to Library and Open File Location. The file appears in Audio > AI Generated Sound Effect.
- R-369 [PM: DOCX REQ-17 OQ-SEG-008][Req: REQ-008] Unadded file in My AI Sound Effect → 1. Hover the card icons 2. Click Add to Library → Tooltips include Add to Library and Open File Location and Delete. The file appears in Audio > AI Generated Sound Effect.
- R-370 [PM: DOCX REQ-20 OQ-SEG-024][Req: REQ-008] Current-session library file is locked → 1. Confirm single deletion 2. Inspect both lists and cache.json 3. Restart PDR → No warning follows confirmation. History, cache and library lose the record. The file remains on disk with a Recent Gen card lacking Delete until restart.
- R-371 [PM: DOCX REQ-20 OQ-SEG-024][Req: REQ-008] Current-session library file is protected from deletion → 1. Confirm single deletion 2. Inspect both lists and cache.json 3. Restart PDR → No warning follows confirmation. History, cache and library lose the record. The file remains on disk with a Recent Gen card lacking Delete until restart.

## Exit and persistence
- R-372 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel with empty prompt and changed settings → Use Esc → The entire tool closes without confirmation.
- R-373 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel with a nonempty prompt → 1. Use Esc 2. Click Cancel 3. Use Esc 4. Click Leave 5. Reopen → If you leave now, your current progress will be lost. Cancel preserves the prompt. Leave closes the tool and reopening clears the prompt.
- R-374 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel with empty prompt and changed settings → Use X → The entire tool closes without confirmation.
- R-375 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Main panel with a nonempty prompt → 1. Use X 2. Click Cancel 3. Use X 4. Click Leave 5. Reopen → If you leave now, your current progress will be lost. Cancel preserves the prompt. Leave closes the tool and reopening clears the prompt.
- R-376 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] My AI Sound Effect with empty prompt and changed settings → Use Esc → The entire tool closes without confirmation.
- R-377 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] My AI Sound Effect with a nonempty prompt → 1. Use Esc 2. Click Cancel 3. Use Esc 4. Click Leave 5. Reopen → If you leave now, your current progress will be lost. Cancel preserves the prompt. Leave closes the tool and reopening clears the prompt.
- R-378 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] My AI Sound Effect with empty prompt and changed settings → Use X → The entire tool closes without confirmation.
- R-379 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] My AI Sound Effect with a nonempty prompt → 1. Use X 2. Click Cancel 3. Use X 4. Click Leave 5. Reopen → If you leave now, your current progress will be lost. Cancel preserves the prompt. Leave closes the tool and reopening clears the prompt.
- R-380 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Confirmation open → Press Esc → Only the topmost confirmation closes.
- R-381 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Message box open → Press Esc → Only the topmost message box closes.
- R-382 [PM: DOCX REQ-07 OQ-SEG-009][Req: REQ-008] Context menu open → Press Esc → Only the topmost context menu closes.
- R-383 [PM: DOCX REQ-27 AC-30 OQ-SEG-012 OQ-SEG-029][Req: REQ-008] Previous run used 1 result at 5 s → 1. Choose 4 results 2. Set 20 s 3. Restart PDR without generating 4. Reopen the tool → 4 results and 20 s persist.
- R-384 [PM: DOCX REQ-27 OQ-SEG-012][Req: REQ-008] Both dialogs suppressed with 4 results at 20 s → 1. Sign out 2. Sign in as another PDR user on the same Windows profile 3. Open the tool 4. Enter rain 5. Click Try Prompt → Both dialogs stay suppressed. Settings remain 4 results and 20 s.
- R-385 [PM: DOCX REQ-27 OQ-SEG-012][Req: REQ-008] Both dialogs suppressed → 1. Reset confirmation dialogs in Preferences 2. Open the tool 3. Dismiss intro 4. Type rain 5. Click Try Prompt → Intro and replacement confirmation both return.

## Open questions
- Q-7 同一檔音效已從 Recent Gen 加入素材庫，再從 My AI Sound Effect 加入一次，素材庫會如何變化？ R-353
- Q-8 從結果卡片或歷史頁按 Add to Library 成功後，使用者如何知道已加入？ R-368, R-369
- Q-16 提示詞只有空格或換行時，按 Try Prompt 會直接覆蓋還是先詢問？確認視窗按 X 是否保留原文？勾選「不再顯示」後按 X 或 Cancel 是否生效？ R-270, R-271, R-272
- Q-20 AC-12 expects disabled Generate when signed out. Does the RD sign-in gate supersede it at all four entries? R-011, R-012, R-013, R-028, R-029, R-030, R-045, R-046, R-047, R-062, R-063, R-064
- Q-21 Launcher Home 圖示、AI Toolbox 縮圖和 Intro 縮圖，應以哪份設計檔驗收？ R-010, R-027, R-078
- Q-23 生成後位於 Recent Gen，關閉工具再從入口開啟時，會回到 Inspiration 還是 Recent Gen？ R-355
- Q-25 請指定可供比對的 GenAI 工具，並說明非生成期間點數圖示、重新整理、禮物與 Get Credits 各自能否點擊及點擊結果。 R-015, R-016, R-017, R-018, R-032, R-033, R-034, R-035, R-049, R-050, R-051, R-052, R-066, R-067, R-068, R-069

## Coverage
### Request ledger coverage

| Ledger entry | Requirements |
|---|---|
| REQ-008 | R-001 through R-385 |
### Domain rules
No entries in the PC brief.
### Job states
| Job | Ready | Running | Success | Failure |
|---|---|---|---|---|
| Generation | TC-081 | TC-296 | TC-339 | TC-327 |
| Catalog | TC-264 | TC-266 | TC-265 | TC-267 |
### Error classes
| Job | Session | Service | Local |
|---|---|---|---|
| Generation | TC-299 | TC-302 | TC-335 |
### Exit × stage
| Stage | X | Esc | Alt+F4 |
|---|---|---|---|
| Idle | TC-374 | TC-372 | n/a (unspecified) |
| Running | TC-308 | TC-309 | TC-310 |
| History | TC-378 | TC-376 | n/a (unspecified) |
### Hidden clauses

| Requirement | Hidden clause | Observed through | Rows |
|---|---|---|---|
| R-024 | Two saved results from Launcher Home | Explorer shows the latest file’s folder. Only the checked file is submitted for addition. | TC-024 |
| R-041 | Two saved results from Launcher AI Toolbox | Explorer shows the latest file’s folder. Only the checked file is submitted for addition. | TC-041 |
| R-058 | Two saved results from Audio Room > AI Tools | Explorer shows the latest file’s folder. Only the checked file is submitted for addition. | TC-058 |
| R-075 | Two saved results from GenAI > Audio | Explorer shows the latest file’s folder. Only the checked file is submitted for addition. | TC-075 |
| R-265 | Matching language with a 2 h cache | Cached samples render without a catalog request. | TC-265 |
| R-297 | One 5 s request with a test ledger | The session alone costs nothing. Apply Effect debits 3 credits once. | TC-297 |
| R-300 | Connection lost during Creation Session | Session retries without a debit until Apply Effect. The request completes after recovery. | TC-300 |
| R-305 | Charged test process with one downloaded file awaiting rename | No refund occurs. The file ~SoundEffectGen_<pid>_<n>.mp3 stays on disk outside history. | TC-305 |
| R-325 | Translation 503 persists for one of two results | "We couldn't connect to the service right now. Please try again later." The untranslated attempt costs nothing. Only the failed item retries. | TC-325 |
| R-367 | Another Windows user generated a file | Public cache.json history includes the prior file and prompt. | TC-367 |
### Variants

| Requirement | Variant | Rows |
|---|---|---|
| R-005 | 1. Signed in on Free with exactly 3 credits | TC-005 |
| R-006 | 1. Signed in on Essential with exactly 3 credits | TC-006 |
| R-007 | 1. Signed in on Trial with exactly 3 credits | TC-007 |
| R-008 | 1. Signed in on paid with exactly 3 credits | TC-008 |
| R-009 | 1. Signed in on 365 with exactly 3 credits | TC-009 |
### Combinations
- Setting Count: 1, 2, 3, 4, 5, 6
- Setting Seconds: 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30

| Combination | Rows |
|---|---|
| Count=1 · Seconds=5 | TC-108 |
| Count=1 · Seconds=6 | TC-109 |
| Count=1 · Seconds=7 | TC-110 |
| Count=1 · Seconds=8 | TC-111 |
| Count=1 · Seconds=9 | TC-112 |
| Count=1 · Seconds=10 | TC-113 |
| Count=1 · Seconds=11 | TC-114 |
| Count=1 · Seconds=12 | TC-115 |
| Count=1 · Seconds=13 | TC-116 |
| Count=1 · Seconds=14 | TC-117 |
| Count=1 · Seconds=15 | TC-118 |
| Count=1 · Seconds=16 | TC-119 |
| Count=1 · Seconds=17 | TC-120 |
| Count=1 · Seconds=18 | TC-121 |
| Count=1 · Seconds=19 | TC-122 |
| Count=1 · Seconds=20 | TC-123 |
| Count=1 · Seconds=21 | TC-124 |
| Count=1 · Seconds=22 | TC-125 |
| Count=1 · Seconds=23 | TC-126 |
| Count=1 · Seconds=24 | TC-127 |
| Count=1 · Seconds=25 | TC-128 |
| Count=1 · Seconds=26 | TC-129 |
| Count=1 · Seconds=27 | TC-130 |
| Count=1 · Seconds=28 | TC-131 |
| Count=1 · Seconds=29 | TC-132 |
| Count=1 · Seconds=30 | TC-133 |
| Count=2 · Seconds=5 | TC-134 |
| Count=2 · Seconds=6 | TC-135 |
| Count=2 · Seconds=7 | TC-136 |
| Count=2 · Seconds=8 | TC-137 |
| Count=2 · Seconds=9 | TC-138 |
| Count=2 · Seconds=10 | TC-139 |
| Count=2 · Seconds=11 | TC-140 |
| Count=2 · Seconds=12 | TC-141 |
| Count=2 · Seconds=13 | TC-142 |
| Count=2 · Seconds=14 | TC-143 |
| Count=2 · Seconds=15 | TC-144 |
| Count=2 · Seconds=16 | TC-145 |
| Count=2 · Seconds=17 | TC-146 |
| Count=2 · Seconds=18 | TC-147 |
| Count=2 · Seconds=19 | TC-148 |
| Count=2 · Seconds=20 | TC-149 |
| Count=2 · Seconds=21 | TC-150 |
| Count=2 · Seconds=22 | TC-151 |
| Count=2 · Seconds=23 | TC-152 |
| Count=2 · Seconds=24 | TC-153 |
| Count=2 · Seconds=25 | TC-154 |
| Count=2 · Seconds=26 | TC-155 |
| Count=2 · Seconds=27 | TC-156 |
| Count=2 · Seconds=28 | TC-157 |
| Count=2 · Seconds=29 | TC-158 |
| Count=2 · Seconds=30 | TC-159 |
| Count=3 · Seconds=5 | TC-160 |
| Count=3 · Seconds=6 | TC-161 |
| Count=3 · Seconds=7 | TC-162 |
| Count=3 · Seconds=8 | TC-163 |
| Count=3 · Seconds=9 | TC-164 |
| Count=3 · Seconds=10 | TC-165 |
| Count=3 · Seconds=11 | TC-166 |
| Count=3 · Seconds=12 | TC-167 |
| Count=3 · Seconds=13 | TC-168 |
| Count=3 · Seconds=14 | TC-169 |
| Count=3 · Seconds=15 | TC-170 |
| Count=3 · Seconds=16 | TC-171 |
| Count=3 · Seconds=17 | TC-172 |
| Count=3 · Seconds=18 | TC-173 |
| Count=3 · Seconds=19 | TC-174 |
| Count=3 · Seconds=20 | TC-175 |
| Count=3 · Seconds=21 | TC-176 |
| Count=3 · Seconds=22 | TC-177 |
| Count=3 · Seconds=23 | TC-178 |
| Count=3 · Seconds=24 | TC-179 |
| Count=3 · Seconds=25 | TC-180 |
| Count=3 · Seconds=26 | TC-181 |
| Count=3 · Seconds=27 | TC-182 |
| Count=3 · Seconds=28 | TC-183 |
| Count=3 · Seconds=29 | TC-184 |
| Count=3 · Seconds=30 | TC-185 |
| Count=4 · Seconds=5 | TC-186 |
| Count=4 · Seconds=6 | TC-187 |
| Count=4 · Seconds=7 | TC-188 |
| Count=4 · Seconds=8 | TC-189 |
| Count=4 · Seconds=9 | TC-190 |
| Count=4 · Seconds=10 | TC-191 |
| Count=4 · Seconds=11 | TC-192 |
| Count=4 · Seconds=12 | TC-193 |
| Count=4 · Seconds=13 | TC-194 |
| Count=4 · Seconds=14 | TC-195 |
| Count=4 · Seconds=15 | TC-196 |
| Count=4 · Seconds=16 | TC-197 |
| Count=4 · Seconds=17 | TC-198 |
| Count=4 · Seconds=18 | TC-199 |
| Count=4 · Seconds=19 | TC-200 |
| Count=4 · Seconds=20 | TC-201 |
| Count=4 · Seconds=21 | TC-202 |
| Count=4 · Seconds=22 | TC-203 |
| Count=4 · Seconds=23 | TC-204 |
| Count=4 · Seconds=24 | TC-205 |
| Count=4 · Seconds=25 | TC-206 |
| Count=4 · Seconds=26 | TC-207 |
| Count=4 · Seconds=27 | TC-208 |
| Count=4 · Seconds=28 | TC-209 |
| Count=4 · Seconds=29 | TC-210 |
| Count=4 · Seconds=30 | TC-211 |
| Count=5 · Seconds=5 | TC-212 |
| Count=5 · Seconds=6 | TC-213 |
| Count=5 · Seconds=7 | TC-214 |
| Count=5 · Seconds=8 | TC-215 |
| Count=5 · Seconds=9 | TC-216 |
| Count=5 · Seconds=10 | TC-217 |
| Count=5 · Seconds=11 | TC-218 |
| Count=5 · Seconds=12 | TC-219 |
| Count=5 · Seconds=13 | TC-220 |
| Count=5 · Seconds=14 | TC-221 |
| Count=5 · Seconds=15 | TC-222 |
| Count=5 · Seconds=16 | TC-223 |
| Count=5 · Seconds=17 | TC-224 |
| Count=5 · Seconds=18 | TC-225 |
| Count=5 · Seconds=19 | TC-226 |
| Count=5 · Seconds=20 | TC-227 |
| Count=5 · Seconds=21 | TC-228 |
| Count=5 · Seconds=22 | TC-229 |
| Count=5 · Seconds=23 | TC-230 |
| Count=5 · Seconds=24 | TC-231 |
| Count=5 · Seconds=25 | TC-232 |
| Count=5 · Seconds=26 | TC-233 |
| Count=5 · Seconds=27 | TC-234 |
| Count=5 · Seconds=28 | TC-235 |
| Count=5 · Seconds=29 | TC-236 |
| Count=5 · Seconds=30 | TC-237 |
| Count=6 · Seconds=5 | TC-238 |
| Count=6 · Seconds=6 | TC-239 |
| Count=6 · Seconds=7 | TC-240 |
| Count=6 · Seconds=8 | TC-241 |
| Count=6 · Seconds=9 | TC-242 |
| Count=6 · Seconds=10 | TC-243 |
| Count=6 · Seconds=11 | TC-244 |
| Count=6 · Seconds=12 | TC-245 |
| Count=6 · Seconds=13 | TC-246 |
| Count=6 · Seconds=14 | TC-247 |
| Count=6 · Seconds=15 | TC-248 |
| Count=6 · Seconds=16 | TC-249 |
| Count=6 · Seconds=17 | TC-250 |
| Count=6 · Seconds=18 | TC-251 |
| Count=6 · Seconds=19 | TC-252 |
| Count=6 · Seconds=20 | TC-253 |
| Count=6 · Seconds=21 | TC-254 |
| Count=6 · Seconds=22 | TC-255 |
| Count=6 · Seconds=23 | TC-256 |
| Count=6 · Seconds=24 | TC-257 |
| Count=6 · Seconds=25 | TC-258 |
| Count=6 · Seconds=26 | TC-259 |
| Count=6 · Seconds=27 | TC-260 |
| Count=6 · Seconds=28 | TC-261 |
| Count=6 · Seconds=29 | TC-262 |
| Count=6 · Seconds=30 | TC-263 |
### Acceptance criteria
| DOCX | Cases |
|---|---|
| AC-01 | TC-010, TC-014 |
| AC-02 | TC-027, TC-031 |
| AC-03 | TC-010, TC-027, TC-044, TC-061 |
| AC-04 | TC-001 |
| AC-05 | TC-014, TC-031, TC-048, TC-065 |
| AC-06 | TC-023, TC-040, TC-057, TC-074 |
| AC-07 | TC-044, TC-048, TC-061, TC-065 |
| AC-08 | TC-085, TC-086, TC-087, TC-088 |
| AC-09 | TC-085, TC-086, TC-087, TC-088 |
| AC-10 | TC-083 |
| AC-11 | TC-089, TC-090, TC-091, TC-092, TC-093, TC-094 |
| AC-12 | TC-011, TC-012, TC-013, TC-028, TC-029, TC-030, TC-045, TC-046, TC-047, TC-062, TC-063, TC-064 |
| AC-13 | TC-022, TC-039, TC-056, TC-073, TC-108, TC-109, TC-110, TC-111, TC-112, TC-113, TC-114, TC-115, TC-116, TC-117, TC-118, TC-119, TC-120, TC-121, TC-122, TC-123, TC-124, TC-125, TC-126, TC-127, TC-128, TC-129, TC-130, TC-131, TC-132, TC-133, TC-134, TC-135, TC-136, TC-137, TC-138, TC-139, TC-140, TC-141, TC-142, TC-143, TC-144, TC-145, TC-146, TC-147, TC-148, TC-149, TC-150, TC-151, TC-152, TC-153, TC-154, TC-155, TC-156, TC-157, TC-158, TC-159, TC-160, TC-161, TC-162, TC-163, TC-164, TC-165, TC-166, TC-167, TC-168, TC-169, TC-170, TC-171, TC-172, TC-173, TC-174, TC-175, TC-176, TC-177, TC-178, TC-179, TC-180, TC-181, TC-182, TC-183, TC-184, TC-185, TC-186, TC-187, TC-188, TC-189, TC-190, TC-191, TC-192, TC-193, TC-194, TC-195, TC-196, TC-197, TC-198, TC-199, TC-200, TC-201, TC-202, TC-203, TC-204, TC-205, TC-206, TC-207, TC-208, TC-209, TC-210, TC-211, TC-212, TC-213, TC-214, TC-215, TC-216, TC-217, TC-218, TC-219, TC-220, TC-221, TC-222, TC-223, TC-224, TC-225, TC-226, TC-227, TC-228, TC-229, TC-230, TC-231, TC-232, TC-233, TC-234, TC-235, TC-236, TC-237, TC-238, TC-239, TC-240, TC-241, TC-242, TC-243, TC-244, TC-245, TC-246, TC-247, TC-248, TC-249, TC-250, TC-251, TC-252, TC-253, TC-254, TC-255, TC-256, TC-257, TC-258, TC-259, TC-260, TC-261, TC-262, TC-263 |
| AC-14 | TC-308, TC-309, TC-310, TC-311, TC-312, TC-313, TC-314, TC-315, TC-316, TC-317, TC-318, TC-319, TC-320, TC-321, TC-322, TC-323, TC-324 |
| AC-15 | TC-339 |
| AC-16 | TC-339 |
| AC-17 | TC-327, TC-328, TC-329, TC-330, TC-331, TC-332, TC-333, TC-334, TC-335, TC-336, TC-337, TC-338 |
| AC-18 | TC-345 |
| AC-19 | TC-346, TC-347 |
| AC-20 | TC-352 |
| AC-21 | TC-354 |
| AC-22 | TC-356 |
| AC-23 | TC-023, TC-040, TC-057, TC-074 |
| AC-24 | TC-365 |
| AC-25 | TC-024, TC-041, TC-058, TC-075, TC-359 |
| AC-26 | TC-362, TC-363 |
| AC-27 | TC-020, TC-037, TC-054, TC-071 |
| AC-28 | TC-021, TC-038, TC-055, TC-072 |
| AC-29 | TC-276, TC-277, TC-278, TC-279, TC-280, TC-281, TC-282, TC-283, TC-284, TC-285, TC-286, TC-287, TC-288, TC-289, TC-290, TC-291, TC-292, TC-293, TC-294 |
| AC-30 | TC-383 |
| AC-31 | TC-108, TC-109, TC-110, TC-111, TC-112, TC-113, TC-114, TC-115, TC-116, TC-117, TC-118, TC-119, TC-120, TC-121, TC-122, TC-123, TC-124, TC-125, TC-126, TC-127, TC-128, TC-129, TC-130, TC-131, TC-132, TC-133, TC-134, TC-135, TC-136, TC-137, TC-138, TC-139, TC-140, TC-141, TC-142, TC-143, TC-144, TC-145, TC-146, TC-147, TC-148, TC-149, TC-150, TC-151, TC-152, TC-153, TC-154, TC-155, TC-156, TC-157, TC-158, TC-159, TC-160, TC-161, TC-162, TC-163, TC-164, TC-165, TC-166, TC-167, TC-168, TC-169, TC-170, TC-171, TC-172, TC-173, TC-174, TC-175, TC-176, TC-177, TC-178, TC-179, TC-180, TC-181, TC-182, TC-183, TC-184, TC-185, TC-186, TC-187, TC-188, TC-189, TC-190, TC-191, TC-192, TC-193, TC-194, TC-195, TC-196, TC-197, TC-198, TC-199, TC-200, TC-201, TC-202, TC-203, TC-204, TC-205, TC-206, TC-207, TC-208, TC-209, TC-210, TC-211, TC-212, TC-213, TC-214, TC-215, TC-216, TC-217, TC-218, TC-219, TC-220, TC-221, TC-222, TC-223, TC-224, TC-225, TC-226, TC-227, TC-228, TC-229, TC-230, TC-231, TC-232, TC-233, TC-234, TC-235, TC-236, TC-237, TC-238, TC-239, TC-240, TC-241, TC-242, TC-243, TC-244, TC-245, TC-246, TC-247, TC-248, TC-249, TC-250, TC-251, TC-252, TC-253, TC-254, TC-255, TC-256, TC-257, TC-258, TC-259, TC-260, TC-261, TC-262, TC-263 |
| AC-32 | TC-096, TC-097, TC-098, TC-099, TC-100, TC-101, TC-102, TC-103, TC-104, TC-105, TC-106, TC-107 |
| AC-33 | TC-295 |
| AC-34 | TC-268, TC-269 |
| AC-35 | TC-085, TC-086, TC-087, TC-088 |
| AC-36 | TC-303 |
| AC-37 | TC-362, TC-365 |
| AC-38 | TC-348 |
| AC-39 | TC-096, TC-097, TC-098, TC-099, TC-100, TC-101, TC-102, TC-103, TC-104, TC-105, TC-106, TC-107 |
| AC-40 | TC-361 |
| AC-41 | TC-357 |
