# AI Music Generator (Lyria 3) — new table (android), draft 20261222-104217

New table: 243 rows from Jira PDRA-647 and PDRA-607 (Design and PM Figma pages read 2026-12-22). 77 rows generate songs, 38 of them one per voice and language.

## Not added (value check)
- The 「AIGC Watermark」 dialog at Generate, its checkbox and the spoken clip: tested in pdr/aigc-watermark (section 「Music Generator (pure audio)」). Rows here only pass the dialog when it opens.
- The Music page, its search, keywords and history, the editor timeline and export, Launcher cards and tab bar: other features (control trace, other feature).
- Length and number of songs crossed with voice and language: they change only the price and the duration (requirements.md › Combinations).
- A first language row for each app language in the Vocal section: checked in the walk of each MUI language, with separate rows for Japanese, Russian and Arabic.
- A Pro account: no source gives it another price or limit for this feature.
- The one-year limit of the cloud storage: cannot be waited for (TC-137 checks that tasks come back).
- Icon sizes, colours and spacing: the design check (figma skill).
- The pm-draft board: earlier sketches (a lyrics button, video as input), replaced by pm-form and the Design.
- PM schedule notes: not rules of the app.

## Needs a fixture or an account
- TC-161, TC-164, TC-166: a description and an image the content check refuses, from RD.
- TC-167: a task that fails in part, only when one happens.
- TC-160: tasks made on 17.0.0 before updating.
- TC-120, TC-138, TC-178, TC-155: an account with no music, or run last after deleting everything.
- TC-048: an account with few credits.

## PM-only rows
TC-029, TC-030, TC-036, TC-037, TC-038, TC-066, TC-067, TC-106, TC-107, TC-108, TC-109, TC-110, TC-111, TC-112, TC-113, TC-114, TC-115, TC-116, TC-117, TC-118, TC-119, TC-129, TC-130, TC-131, TC-132, TC-133, TC-135, TC-136, TC-150, TC-153, TC-160, TC-163, TC-164, TC-165, TC-166, TC-203

## Questions for PM
All 26 are in requirements.md › Open questions. The ones that change most rows: Q-1 (languages), Q-2 (longest song), Q-3 (number of songs), Q-11 (Cancel), Q-25 (description against settings).
