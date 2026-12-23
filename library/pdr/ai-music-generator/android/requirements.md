# AI Music Generator (Lyria 3) — requirements (android)

Spec: specs/2026-12-22 (Jira PDRA-647 Portrait and PDRA-607 Landscape; Design Figma 3007-20053, PM Figma page 0-1, both read 2026-12-22)

Scope: AI Music Generator with Google Lyria 3 on Android, portrait and landscape: entries, demo page, generator page, generation, My AI Music, failures. iOS (PDRIOS-687, PDRIOS-734) is its own feature.

Source order (pass 7): the Design wins over the PM, except where the PM item is newer and dated (0819 languages, 0826 bubble and Copy & Generate values). A PM rule the Design does not draw keeps its row, marked PM-only.

## Entries
- R-001 [DS:ds-main-flow; PM:pm-entry] AI Magic tab › AI Creation › card 「AI Music Generator」 opens the feature (primary entry).
- R-002 [PM:pm-entry; toolbar sheet] Editor › Audio › 「AI Music Generator」 opens the feature (KB: KP-107).
- R-003 [toolbar sheet] Editor › AI Magic › 「AI Music Generator」 opens the feature (KB: KP-107).
- R-004 [DS:ds-other; PM:pm-entry] The 「Music」 page has a tab 「AI Music Generator」 that opens the feature.
- R-005 [DS:ds-other] A bubble 「Start creating with Lyria 3」 points at that tab.
- R-006 [DS:ds-other; PM:pm-entry] Search Music shows the notice 「Can't find the right music? Generate one with Google Lyria 3.」 with 「Close」 and 「Try it」, which opens the feature.

## Demo page
- R-007 [DS:ds-main-flow] The demo page shows ‹, 「AI Music Generator」, 「Now with Google Lyria 3, create studio-quality music in seconds.」, a video, 「Don’t show again」 and 「Try It Now」.
- R-008 [DS:ds-main-flow] The video has a sound button.
- R-009 [DS:ds-main-flow] ‹ closes the demo page to where it was opened.
- R-010 [DS:ds-main-flow] 「Try It Now」 opens the generator page.
- R-011 [DS:ds-main-flow] The demo page comes back on each opening until 「Don’t show again」 is ticked.

## Generator page
- R-012 [DS:ds-main-flow, ds-generator] The page shows, from the top: ‹, credit pill, history icon, the description box, the tag chips, the reference image box, Settings and Generate, with the texts of the Design.
- R-013 [DS:ds-main-flow] The credit pill shows the balance and opens the credit page (KB: KP-086).
- R-014 [DS:ds-main-flow] The history icon opens My AI Music, whose ‹ returns to the generator page.
- R-015 [DS:ds-main-flow] ‹ leaves the generator page to the page it was opened from.

## Description
- R-016 [DS:ds-main-flow; PM:pm-form] The user types a description, and the keyboard can be closed without losing it.
- R-017 [DS:ds-generator] The counter shows the typed characters out of 5000, the maximum.
- R-018 [DS:ds-generator] The trash icon empties the box and is disabled when the box is empty.
- R-019 [DS:ds-generator@635,321] When the text is longer than the box, an expand icon shows the whole text.
- R-020 [DS:ds-main-flow] 「Generate Song」 is disabled while there is no description.

## Tags
- R-021 [DS:ds-generator@1109,287] 「Genre」, 「Mood」 and 「Theme」 each open a box of tags with a fixed height of 4.5 rows that scrolls up and down.
- R-022 [Jira PDRA-647 (CMS MusicGenerator_Genre)] The tags come from the CMS: 36 Genre, 26 Mood, 24 Theme on 2026-12-22.
- R-023 [PM:pm-form@989,230] Selecting a tag adds 「, Tag」 after the description.
- R-024 [PM:pm-form@989,230] Unselecting a tag removes all matching text.
- R-025 [PM:pm-form@989,230] Typing a text that matches a tag selects it, and typing it again does not select it twice.
- R-026 [PM:pm-form@989,230] Matching is case-sensitive and on the whole word.
- R-027 [PM:pm-form@989,230] Deleting the matching text unselects the tag, only once no match is left.

## Reference images
- R-028 [DS:ds-generator; PM:pm-form] Tapping the reference image box opens Add Media.
- R-029 [PM:pm-form] Add Media picks photos only: tabs 「Photo」 and 「AI Image」, filter, camera, numbered picks, the panel 「Upload up to 10 photos (n/10)」 and 「Next」 (KB: KP-195).
- R-030 [DS:ds-generator; PM:pm-form] Up to 10 reference images.
- R-031 [DS:ds-generator@1584,321] With images the page shows the count, 「Shapes your music’s style and mood.」, an add tile and thumbnails that scroll sideways.
- R-032 [DS:ds-generator] ✕ on a thumbnail removes that image.
- R-033 [PM:pm-form] ⓘ explains the reference image. PM only.
- R-034 [PM:pm-notes] The description and the reference images are combined on the server and sent to Lyria 3.

## Vocal
- R-035 [DS:ds-generator] 「Vocal」 is off at first.
- R-036 [DS:ds-generator] With 「Vocal」 on, 「Vocal Gender」 (Female at first) and 「Language」 are shown.
- R-037 [DS:ds-generator] The gender menu offers Female and Male, and the song is sung in the chosen voice.
- R-038 [DS:ds-generator@3008,321] The language menu has a fixed height of 6.5 rows and scrolls up and down.
- R-039 [PM:pm-form@438,4347 (0819)] Offered: ENG, JPN, CHT, DEU, ESP, FAS, FRA, HEB, HIN, IDN, ITA, KOR, MAY, NLD, POL, THA, UKR, VIE, POR. Russian and Arabic are not offered.
- R-040 [PM:pm-form@438,4347 (0819)] The first language follows the app language, and is English when that language is not offered.
- R-041 [DS:ds-generator] The song is sung in the chosen language.
- R-042 [DS:ds-generator; PM:pm-form] ⓘ at both fields shows 「The AI aims to match your selection, but results may vary based on your prompt and music settings.」

## Settings and price
- R-043 [DS:ds-generator; PM:pm-form] 「Estimated song length」 is 01:30 at first and goes from 10 seconds to 3 minutes.
- R-044 [DS:ds-generator; PM:pm-form] 「Number of song」 is 2 at first and goes from 1 to 6.
- R-045 [DS:ds-generator] A song costs 5 credits, the button shows the total and the line below reads 「Charge 5 credits per song」.
- R-046 [app-wide behaviour] With too few credits no generation starts and the app offers more credits (KB: KP-071).

## Generate
- R-047 [DS:ds-main-flow] 「Generate Song」 starts one task with the chosen number of songs.
- R-048 [DS:ds-main-flow] A dialog shows the percentage, its text, 「Go to My AI Music」 and 「Cancel」, and the user may use other features or generate more meanwhile.
- R-049 [DS:ds-main-flow] 「Cancel」 closes the progress dialog.
- R-050 [DS:ds-main-flow] 「Go to My AI Music」 opens My AI Music.
- R-051 [DS:ds-main-flow, ds-recent-task] A running task is a dimmed group 「<date> - Generating...」 without 「Copy & Generate」.
- R-052 [DS:ds-main-flow] A finished task shows its date, 「Copy & Generate」 and its songs, numbered, with their actions.
- R-053 [DS:ds-main-flow; PM:pm-notes] The songs follow the description and the tags.
- R-054 [DS:ds-generator] The price is charged once for a task.
- R-055 [KB: KP-114] The app tells the user when a task finishes while they are elsewhere.
- R-056 [PM:pm-form@2223,160 (0826)] The first time the user returns to the generator page after a generation, the bubble 「Your generated music is here!」 points at the history icon.
- R-057 [PM:pm-notes@280,490] Where the description and the settings disagree (language, lyrics, gender, vocal, length), QA records what is made. The PM lists the cases without an expected result.
- R-058 [app-wide behaviour] Without a network the user is told and loses neither inputs nor credits.
- R-059 [KB: KP-140, KP-141] A generation is ready in under 5 minutes on average over five runs.

## My AI Music
- R-060 [DS:ds-recent-task] The page shows ‹, home, the storage notice with 「Manage」, the tabs 「Favorite」 and 「Generated」, and the tasks by date.
- R-061 [DS:ds-recent-task] With no music: 「No Generated Music」, 「Start creating to see your music here.」 and 「Generate Now」, with 「Manage」 dimmed.
- R-062 [DS:ds-recent-task] The home icon leaves for the app’s home.
- R-063 [PM:pm-recent-task@489,1278] New songs are always on top.
- R-064 [DS:ds-recent-task] Tasks are stored on the cloud for 1 year, and the user is told to download what they want to keep.
- R-065 [DS:ds-recent-task] A task goes on and stays listed when the app is closed.
- R-066 [DS:ds-recent-task] A song plays in its row with pause, a progress ring and a waveform with the time.
- R-067 [DS:ds-recent-task] ⋮ opens 「Share」, 「Rename」, 「Delete」 and 「Report」.
- R-068 [DS:ds-recent-task; PM:pm-recent-task] 「Share」 opens the system share sheet with the song.
- R-069 [PM:pm-recent-task] 「Rename」 opens a dialog with the name, 「Cancel」 and 「OK」.
- R-070 [PM:pm-recent-task] 「Delete」 asks 「Permanently Delete」 first and removes only the chosen songs.
- R-071 [DS:ds-recent-task] 「Report」 lets the user report a song.
- R-072 [DS:ds-recent-task; PM:pm-recent-task] Add puts the song on the timeline as audio.
- R-073 [PM:pm-recent-task] 「Replace」 of that audio clip opens the 「Music」 page.

## Favorite and sorting
- R-074 [DS:ds-recent-task] The heart adds a song to 「Favorite」 and removes it again.
- R-075 [DS:ds-recent-task] With no favorite: 「No favorite music yet.」 and 「Tap the heart to add it to "Favorite"!」.
- R-076 [DS:ds-recent-task] 「Favorite」 can be sorted by Newest (first choice), Oldest, Name (A → Z) and Name (Z → A).
- R-077 [PM:pm-recent-task@1785,4030] Sorting by name goes by the number in front of the name, and by letter for the same number.

## Manage
- R-078 [DS:ds-recent-task] 「Manage」 lets songs be ticked, with the number of ticked songs, trash and share in a bottom bar and the other controls dimmed or hidden.
- R-079 [DS:ds-recent-task] 「Select All」 and 「Deselect All」 tick and untick everything.
- R-080 [DS:ds-recent-task; PM:pm-recent-task] Trash deletes (after the same question) and share shares the ticked songs.
- R-081 [PM:pm-recent-task@819,1104] A long press on a song also starts selecting.

## Copy & Generate
- R-082 [PM:pm-recent-task@308,1154 (0826)] 「Copy & Generate」 opens the generator page with the task’s description, gender, language, length and number.
- R-083 [PM:pm-form@420,3274] Tasks of older versions stay usable: their tags come back as text and selected tags, with Vocal off, Female, 1:30 and 2 songs.

## Failed generation
- R-084 [DS:ds-error] A failed task reads 「<date> - Failed」 with ⓘ, and each failed song has a warning icon and 「View Details」.
- R-085 [DS:ds-error] 「View Details」 opens 「Try Different Content」 with its text and 「OK」.
- R-086 [DS:ds-error] In a task that failed in part, the finished songs keep their actions.
- R-087 [DS:ds-error; KB: KP-007] The credits of failed songs are refunded.
- R-088 [PM:pm-recent-task@948,4704] Copyrighted songs, unsafe text and copyrighted or unsafe images are refused.
- R-089 [PM:pm-recent-task@948,4704] Failed songs can be selected and deleted.

## Landscape (PDRA-607)
- R-090 [DS:ds-land-generator] In landscape the generator page has the title in the top bar, scrolls as a whole and keeps 「Generate Song」 at the bottom.
- R-091 [DS:ds-land-generator@1925,303] A long description shows the expand icon in landscape.
- R-092 [DS:ds-land-generator@1925,303] In landscape the tags are one row that scrolls sideways.
- R-093 [DS:ds-land-generator] Generating works in landscape.
- R-094 [Jira PDRA-647, PDRA-607] Turning the phone keeps the inputs and the running task.
- R-095 [DS:ds-land-recent-task] My AI Music shows its empty, normal, generating, playing and failed states in landscape.
- R-096 [DS:ds-land-recent-task] 「Manage」 works in landscape with its bottom bar.
- R-097 [DS:ds-land-recent-task] 「Sort By」 opens as a panel at the right side in landscape.
- R-098 [Jira PDRA-607] The demo page and the other entries can be used in landscape.

## MUI
- R-099 [Req: REQ-002] Every user-facing string of the feature is translated in CHT, CHS, JPN, ESP, KOR, DEU, FRA, ITA, RUS, PTB, NLD, IND, THA, MAY, HIN, ESM, ARA, VIT, PLK, TRK, FAR, HEB, SVE, DAN, NOR, UKR, in the language’s own words. No translation sheet: the run judges.
- R-100 [Req: REQ-002] In each of those languages no string is cut off, clipped or overlapping, and right-to-left languages keep the English layout (KB: KP-151).

## Flow arrows
- R-101 [DS: flow arrow 2907-19948 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=2907-19948] AI Magic card 「AI Music Generator」 → demo page. Walked by: TC-001.
- R-102 [DS: flow arrow 2907-19949 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=2907-19949] Demo page 「Try It Now」 → generator page. Walked by: TC-005.
- R-103 [DS: flow arrow 2907-19950 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=2907-19950] Empty page → page with a description. Walked by: TC-011.
- R-104 [DS: flow arrow 2907-19951 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=2907-19951] 「Generate Song」 → progress dialog. Walked by: TC-049.
- R-105 [DS: flow arrow 2907-19952 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=2907-19952] 「Go to My AI Music」 → My AI Music. Walked by: TC-049.
- R-106 [DS: flow arrow 2907-19954 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=2907-19954] Generating group → finished group. Walked by: TC-051.
- R-107 [DS: flow arrow 3051-9874 https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=3051-9874] 「View Details」 → dialog 「Try Different Content」. Walked by: TC-161.
- R-108 [PM: flow arrow 32-13885 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=32-13885] AI Creation card → demo page. Walked by: TC-001.
- R-109 [PM: flow arrow 48-1851 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=48-1851] Editor Audio panel item → demo page. Walked by: TC-201.
- R-110 [PM: flow arrow 54-1837 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=54-1837] Search Music notice 「Try it」 → demo page. Walked by: TC-213.
- R-111 [PM: flow arrow 83-7955 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=83-7955] Music page tab → demo page. Walked by: TC-209.
- R-112 [PM: flow arrow 60-6130 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-6130] Add Media 「Next」 → page with the photos. Walked by: TC-030.
- R-113 [PM: flow arrow 60-45175 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-45175] Reference image ⓘ → hint. Walked by: TC-037.
- R-114 [PM: flow arrow 60-45722 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-45722] Vocal Gender ⓘ → hint. Walked by: TC-042.
- R-115 [PM: flow arrow 60-46087 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-46087] Language ⓘ → hint. Walked by: TC-042.
- R-116 [PM: flow arrow 101-8346 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=101-8346] Tag → tag added to the description. Walked by: TC-021.
- R-117 [PM: flow arrow 139-26840 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=139-26840] Text box → typed description. Walked by: TC-011.
- R-118 [PM: flow arrow 139-39829 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=139-39829] Reference image box → Add Media. Walked by: TC-029.
- R-119 [PM: flow arrow 148-13557 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=148-13557] ⓘ → bubble. Walked by: TC-042.
- R-120 [PM: flow arrow 512-8289 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=512-8289] AI Creation card again → generator page with the bubble. Walked by: TC-066.
- R-121 [PM: flow arrow 512-8288 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=512-8288] ‹ of My AI Music → generator page with the bubble. Walked by: TC-066.
- R-122 [PM: flow arrow 60-14778 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-14778] Generating → done. Walked by: TC-051.
- R-123 [PM: flow arrow 60-28448 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-28448] ⋮ → menu. Walked by: TC-126.
- R-124 [PM: flow arrow 60-29907 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-29907] Menu 「Delete」 → question. Walked by: TC-132.
- R-125 [PM: flow arrow 60-29178 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-29178] Menu 「Rename」 → dialog. Walked by: TC-129.
- R-126 [PM: flow arrow 60-28813 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-28813] Menu 「Share」 → share sheet. Walked by: TC-127.
- R-127 [PM: flow arrow 60-32821 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-32821] Checkbox → song ticked. Walked by: TC-148.
- R-128 [PM: flow arrow 60-40093 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-40093] Heart → 「Favorite」 tab. Walked by: TC-139.
- R-129 [PM: flow arrow 60-32092 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-32092] 「Select」 (Design: 「Manage」) → selecting. Walked by: TC-148.
- R-130 [PM: flow arrow 60-56643 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-56643] Bottom bar share → share sheet. Walked by: TC-151.
- R-131 [PM: flow arrow 60-57281 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-57281] Bottom bar trash → question. Walked by: TC-152.
- R-132 [PM: flow arrow 60-60404 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=60-60404] 「Delete」 of everything → empty state. Walked by: TC-155.
- R-133 [PM: flow arrow 105-17352 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=105-17352] Audio toolbar 「Replace」 → 「Music」 page. Walked by: TC-136.
- R-134 [PM: flow arrow 139-52818 https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=139-52818] Add → song on the timeline. Walked by: TC-135.

## Source conflicts (pass 7)

| Item | PM | Design | Rows follow | Question |
|---|---|---|---|---|
| Vocal languages | 19, without Russian and Arabic (0819) | 10 drawn | PM, newer and dated | Q-1 |
| Number of songs | up to 6 (mock 2/5) | 2 drawn, no maximum | PM note | Q-3 |
| Generate button and price | 「Generate Music」, 「X credits per song」 | 「Generate Song」 10, 「Charge 5 credits per song」 | Design | n/a (settled by source order) |
| Progress dialog | ✕ | 「Cancel」 | Design | Q-11 |
| Selecting | 「Select」 | 「Manage」 | Design | n/a (settled by source order) |
| Empty 「Favorite」 | 「Tap “♡” to add a song to your favorites」 | 「No favorite music yet.」 and its line | Design | n/a (settled by source order) |
| Search Music notice | ✕ | 「Close」 | Design | n/a (settled by source order) |
| Thumbnails and ⓘ of reference images | index numbers, ⓘ | neither | Design | Q-19 |
| Expand icon | always | only when the text is longer than the box | Design | n/a (settled by source order) |
| Title in the top bar | 「AI Music Generator」 | none in portrait, there in landscape | Design | Q-22 |
| Selected songs in landscape | n/a (not drawn) | 「1 Image Selected」, portrait 「1 song selected」 | portrait Design | Q-13 |

## Open questions
- Q-1 Vocal languages: the PM update of 0819 offers 19 languages, the Design menu draws 10, and the PM writes both 「CHT」 and 「Chinese」. Which list ships, and is it Traditional Chinese only? Assumption: the 19 of the PM update, with Traditional Chinese. R-039, TC-041.
- Q-2 Song length: the PM says 10 seconds to 3 minutes, an earlier Android build allowed up to 5 minutes. Which is the upper end? Assumption: 3 minutes. R-043, TC-046, TC-062.
- Q-3 Number of songs: the PM note says up to 6 while its mock draws 2/5. Assumption: 6. R-044, TC-047.
- Q-4 Two pictures attached to PDRA-647 (26728, the supported languages, and 27063, U-2026-08-10.png) could not be opened without a Jira sign-in. Do they say anything the Figma pages do not? Assumption: they repeat the Figma pages. R-039, TC-041.
- Q-5 What tells the user that the music is ready when they left the page? No frame draws a message. Assumption: a message appears as for other AI tasks. R-055, TC-056.
- Q-6 Copy & Generate of an old task should set 「Language: Auto」, which the new menu does not have. What is shown? Assumption: the first language of the app language. R-083, TC-160.
- Q-7 Can a song be generated from reference images alone, or from spaces only? Assumption: no, a description is needed. R-020, TC-035, TC-013.
- Q-8 What happens when a paste or a tag goes over 5,000 characters: cut, or refused with a message? Assumption: the text is cut at 5,000. R-017, TC-014, TC-027.
- Q-9 Commas of tags: does the first tag in an empty box start with a comma, and is the comma removed with the tag? Assumption: no comma at the start, and the comma goes with the tag. R-023, R-024, TC-022, TC-023.
- Q-10 Does every entry show the demo page, and does 「Don’t show again」 count for all of them? The PM arrows all lead to the demo page. Assumption: yes to both. R-011, TC-201, TC-205, TC-209, TC-213.
- Q-11 Does 「Cancel」 in the progress dialog stop the task and return the credits, or only hide the dialog? The PM draws ✕ instead. Assumption: credits always match what was made. R-049, TC-053, TC-192.
- Q-12 Is there a sort on 「Generated」? The landscape 「Sort By」 frame shows dated groups behind the panel. Assumption: only on 「Favorite」. R-076, TC-147.
- Q-13 Landscape My AI Music: the bar reads 「1 Image Selected」 and 「Manage」 is dimmed while a task is generating. Are both meant? Assumption: the portrait text and behaviour. R-096, TC-181, TC-180.
- Q-14 The notice tells the user to download, but only 「Share」 is drawn. How is a song downloaded? Assumption: through 「Share」 or a download control. R-064, TC-128.
- Q-15 What does 「Report」 open? Assumption: the app’s report page or dialog. R-071, TC-134.
- Q-16 What does ⓘ next to 「- Failed」 say? Assumption: none, the row records it. R-084, TC-162.
- Q-17 What is shown when the network is lost before or during a generation? Assumption: a message, with the inputs and credits safe. R-058, TC-064, TC-065.
- Q-18 Are the inputs kept when the generator page is left, and where does the home icon of My AI Music lead? Assumption: both recorded, neither failed. R-015, R-062, TC-010, TC-122.
- Q-19 Reference images: do the thumbnails keep an index number, and is there an ⓘ? The PM has both, the Design none. Assumption: the Design. R-031, R-033, TC-032, TC-037.
- Q-20 How often do the three hints show (「Your generated music is here!」, 「Start creating with Lyria 3」, the Search Music notice)? Assumption: the first once, the others recorded. R-056, R-005, R-006, TC-067, TC-208, TC-212.
- Q-21 Does 「Copy & Generate」 bring back the reference images and the Vocal switch? The PM lists neither. Assumption: the switch follows gender and language, the images are recorded. R-082, TC-156, TC-157.
- Q-22 The portrait Design has no title in the top bar, the landscape Design and the PM have 「AI Music Generator」. Assumption: no title in portrait. R-012, TC-007.
- Q-23 Add to timeline: where does the song land in an open project, and what project is made when there is none? Assumption: at the playhead, else a new project. R-072, TC-135, TC-203.
- Q-24 The landscape frame with a description draws 「Generate Song」 grey. Is that a drawing mistake? Assumption: yes, it is enabled. R-090, TC-170.
- Q-25 When the description and the settings disagree, which one should win? The PM asks QA to check 14 cases and states no result. Assumption: any finished song passes and the winner is recorded. R-057, TC-106.
- Q-26 What are the rules for a song name: empty, longest, same as another? Assumption: never empty. R-069, TC-131.

## Added 2026-12-22 — coverage passes and standing inputs

### Flow arrows walked by existing rows
Every arrow above names its row.

### Job states

| Job | Start / loading | Success | Failure (copy and refund) | Retry | Second failure | Partial success | Stop | Leave and return | Longest wait | Done notice |
|---|---|---|---|---|---|---|---|---|---|---|
| Song generation | TC-049, TC-050 | TC-051, TC-052 | TC-161, TC-064, TC-065 | TC-168 | n/a (no retry button, each try is a new task) | TC-167 | TC-053 | TC-055, TC-054 | TC-216, TC-062 | TC-056 |

### Error classes

| Job | Network error (Retry) | Moderation (View Details, refund) |
|---|---|---|
| Song generation | TC-064, TC-065 | TC-161, TC-163, TC-164, TC-165, TC-166 |

### Exit × stage

| Stage | ‹ / ✕ | Leave the app (background, close) | PowerDirector tab bar |
|---|---|---|---|
| Demo page | TC-004, TC-186 | n/a (nothing to lose) | n/a (covers the tab bar) |
| Generator page | TC-010, TC-187, TC-204, TC-207, TC-211, TC-215 | TC-055 | n/a (covers the tab bar) |
| Add Media | TC-036, TC-191 | n/a (shared page, nothing of this feature running) | n/a (covers the tab bar) |
| Progress dialog | TC-053, TC-192 | TC-055 | n/a (covers the tab bar) |
| My AI Music | TC-009, TC-193, TC-122 | TC-125, TC-055 | n/a (covers the tab bar) |
| Manage | TC-148, TC-198 | n/a (nothing running) | n/a (covers the tab bar) |

### Hidden clauses

| Requirement | Hidden clause | Observed through | Rows |
|---|---|---|---|
| R-034 | description and images are combined on the server | the finished song and its price | TC-058, TC-059 |
| R-029 | the panel title says 「Upload」, but nothing is uploaded before Generate | the credits and My AI Music stay unchanged after picking | TC-030 |
| R-064 | stored on the cloud for 1 year | the tasks after the app data is cleared | TC-137 |
| R-065 | the task goes on without the app | My AI Music after a relaunch | TC-055, TC-137 |
| R-054 | charged once | Mine › Credits › Details | TC-051, TC-057, TC-055 |
| R-087 | credits returned for failed songs | Mine › Credits › Details | TC-161, TC-167 |
| R-022 | the tag list is the CMS answer | the CMS address read on the run day | TC-017, TC-018, TC-019 |

### Variants

| Requirement | Variant | Rows |
|---|---|---|
| R-037 | Vocal Gender=Female | TC-068, TC-070, TC-072, TC-074, TC-076, TC-078, TC-080, TC-082, TC-084, TC-086, TC-088, TC-090, TC-092, TC-094, TC-096, TC-098, TC-100, TC-102, TC-104 |
| R-037 | Vocal Gender=Male | TC-069, TC-071, TC-073, TC-075, TC-077, TC-079, TC-081, TC-083, TC-085, TC-087, TC-089, TC-091, TC-093, TC-095, TC-097, TC-099, TC-101, TC-103, TC-105 |
| R-041 | Language=English | TC-068, TC-069 |
| R-041 | Language=Japanese | TC-070, TC-071 |
| R-041 | Language=Traditional Chinese | TC-072, TC-073 |
| R-041 | Language=German | TC-074, TC-075 |
| R-041 | Language=Spanish | TC-076, TC-077 |
| R-041 | Language=Persian | TC-078, TC-079 |
| R-041 | Language=French | TC-080, TC-081 |
| R-041 | Language=Hebrew | TC-082, TC-083 |
| R-041 | Language=Hindi | TC-084, TC-085 |
| R-041 | Language=Indonesian | TC-086, TC-087 |
| R-041 | Language=Italian | TC-088, TC-089 |
| R-041 | Language=Korean | TC-090, TC-091 |
| R-041 | Language=Malay | TC-092, TC-093 |
| R-041 | Language=Dutch | TC-094, TC-095 |
| R-041 | Language=Polish | TC-096, TC-097 |
| R-041 | Language=Thai | TC-098, TC-099 |
| R-041 | Language=Ukrainian | TC-100, TC-101 |
| R-041 | Language=Vietnamese | TC-102, TC-103 |
| R-041 | Language=Portuguese | TC-104, TC-105 |
| R-035 | Vocal off | TC-049, TC-052 |
| R-035 | Vocal on | TC-068, TC-069 |
| R-044 | 1 to 6 songs, each price | TC-047 |
| R-044 | 1 and 6 songs generated | TC-061, TC-062 |
| R-043 | shortest and longest | TC-061, TC-062 |
| R-021 | Genre, Mood and Theme | TC-017, TC-018, TC-019 |
| R-076 | each of the four orders | TC-143, TC-144, TC-145, TC-146 |
| R-088 | song, text, copyrighted image, unsafe image | TC-163, TC-164, TC-165, TC-166 |
| R-099 | CHT (Traditional Chinese) | TC-217 |
| R-100 | CHT (Traditional Chinese) | TC-218 |
| R-040 | CHT (Traditional Chinese): Traditional Chinese | TC-218 |
| R-099 | CHS (Simplified Chinese) | TC-217 |
| R-100 | CHS (Simplified Chinese) | TC-219 |
| R-040 | CHS (Simplified Chinese): English | TC-219 |
| R-099 | JPN (Japanese) | TC-217 |
| R-100 | JPN (Japanese) | TC-220 |
| R-040 | JPN (Japanese): Japanese | TC-043, TC-220 |
| R-099 | ESP (Spanish) | TC-217 |
| R-100 | ESP (Spanish) | TC-221 |
| R-040 | ESP (Spanish): Spanish | TC-221 |
| R-099 | KOR (Korean) | TC-217 |
| R-100 | KOR (Korean) | TC-222 |
| R-040 | KOR (Korean): Korean | TC-222 |
| R-099 | DEU (German) | TC-217 |
| R-100 | DEU (German) | TC-223 |
| R-040 | DEU (German): German | TC-223 |
| R-099 | FRA (French) | TC-217 |
| R-100 | FRA (French) | TC-224 |
| R-040 | FRA (French): French | TC-224 |
| R-099 | ITA (Italian) | TC-217 |
| R-100 | ITA (Italian) | TC-225 |
| R-040 | ITA (Italian): Italian | TC-225 |
| R-099 | RUS (Russian) | TC-217 |
| R-100 | RUS (Russian) | TC-226 |
| R-040 | RUS (Russian): English | TC-044, TC-226 |
| R-099 | PTB (Portuguese (Brazil)) | TC-217 |
| R-100 | PTB (Portuguese (Brazil)) | TC-227 |
| R-040 | PTB (Portuguese (Brazil)): Portuguese | TC-227 |
| R-099 | NLD (Dutch) | TC-217 |
| R-100 | NLD (Dutch) | TC-228 |
| R-040 | NLD (Dutch): Dutch | TC-228 |
| R-099 | IND (Indonesian) | TC-217 |
| R-100 | IND (Indonesian) | TC-229 |
| R-040 | IND (Indonesian): Indonesian | TC-229 |
| R-099 | THA (Thai) | TC-217 |
| R-100 | THA (Thai) | TC-230 |
| R-040 | THA (Thai): Thai | TC-230 |
| R-099 | MAY (Malay) | TC-217 |
| R-100 | MAY (Malay) | TC-231 |
| R-040 | MAY (Malay): Malay | TC-231 |
| R-099 | HIN (Hindi) | TC-217 |
| R-100 | HIN (Hindi) | TC-232 |
| R-040 | HIN (Hindi): Hindi | TC-232 |
| R-099 | ESM (Spanish (Mexico)) | TC-217 |
| R-100 | ESM (Spanish (Mexico)) | TC-233 |
| R-040 | ESM (Spanish (Mexico)): Spanish | TC-233 |
| R-099 | ARA (Arabic) | TC-217 |
| R-100 | ARA (Arabic) | TC-234 |
| R-040 | ARA (Arabic): English | TC-045, TC-234 |
| R-099 | VIT (Vietnamese) | TC-217 |
| R-100 | VIT (Vietnamese) | TC-235 |
| R-040 | VIT (Vietnamese): Vietnamese | TC-235 |
| R-099 | PLK (Polish) | TC-217 |
| R-100 | PLK (Polish) | TC-236 |
| R-040 | PLK (Polish): Polish | TC-236 |
| R-099 | TRK (Turkish) | TC-217 |
| R-100 | TRK (Turkish) | TC-237 |
| R-040 | TRK (Turkish): English | TC-237 |
| R-099 | FAR (Persian) | TC-217 |
| R-100 | FAR (Persian) | TC-238 |
| R-040 | FAR (Persian): Persian | TC-238 |
| R-099 | HEB (Hebrew) | TC-217 |
| R-100 | HEB (Hebrew) | TC-239 |
| R-040 | HEB (Hebrew): Hebrew | TC-239 |
| R-099 | SVE (Swedish) | TC-217 |
| R-100 | SVE (Swedish) | TC-240 |
| R-040 | SVE (Swedish): English | TC-240 |
| R-099 | DAN (Danish) | TC-217 |
| R-100 | DAN (Danish) | TC-241 |
| R-040 | DAN (Danish): English | TC-241 |
| R-099 | NOR (Norwegian Bokmål) | TC-217 |
| R-100 | NOR (Norwegian Bokmål) | TC-242 |
| R-040 | NOR (Norwegian Bokmål): English | TC-242 |
| R-099 | UKR (Ukrainian) | TC-217 |
| R-100 | UKR (Ukrainian) | TC-243 |
| R-040 | UKR (Ukrainian): Ukrainian | TC-243 |

### Combinations
- Setting Vocal Gender: Female, Male
- Setting Language: English, Japanese, Traditional Chinese, German, Spanish, Persian, French, Hebrew, Hindi, Indonesian, Italian, Korean, Malay, Dutch, Polish, Thai, Ukrainian, Vietnamese, Portuguese
- Not combined: Estimated song length, Number of song (they change neither the voice nor each other: price = 5 × songs at any length, checked for each number in TC-047 and at both ends in TC-061 and TC-062)

| Combination | Rows |
|---|---|
| Vocal Gender=Female · Language=English | TC-068 |
| Vocal Gender=Male · Language=English | TC-069 |
| Vocal Gender=Female · Language=Japanese | TC-070 |
| Vocal Gender=Male · Language=Japanese | TC-071 |
| Vocal Gender=Female · Language=Traditional Chinese | TC-072 |
| Vocal Gender=Male · Language=Traditional Chinese | TC-073 |
| Vocal Gender=Female · Language=German | TC-074 |
| Vocal Gender=Male · Language=German | TC-075 |
| Vocal Gender=Female · Language=Spanish | TC-076 |
| Vocal Gender=Male · Language=Spanish | TC-077 |
| Vocal Gender=Female · Language=Persian | TC-078 |
| Vocal Gender=Male · Language=Persian | TC-079 |
| Vocal Gender=Female · Language=French | TC-080 |
| Vocal Gender=Male · Language=French | TC-081 |
| Vocal Gender=Female · Language=Hebrew | TC-082 |
| Vocal Gender=Male · Language=Hebrew | TC-083 |
| Vocal Gender=Female · Language=Hindi | TC-084 |
| Vocal Gender=Male · Language=Hindi | TC-085 |
| Vocal Gender=Female · Language=Indonesian | TC-086 |
| Vocal Gender=Male · Language=Indonesian | TC-087 |
| Vocal Gender=Female · Language=Italian | TC-088 |
| Vocal Gender=Male · Language=Italian | TC-089 |
| Vocal Gender=Female · Language=Korean | TC-090 |
| Vocal Gender=Male · Language=Korean | TC-091 |
| Vocal Gender=Female · Language=Malay | TC-092 |
| Vocal Gender=Male · Language=Malay | TC-093 |
| Vocal Gender=Female · Language=Dutch | TC-094 |
| Vocal Gender=Male · Language=Dutch | TC-095 |
| Vocal Gender=Female · Language=Polish | TC-096 |
| Vocal Gender=Male · Language=Polish | TC-097 |
| Vocal Gender=Female · Language=Thai | TC-098 |
| Vocal Gender=Male · Language=Thai | TC-099 |
| Vocal Gender=Female · Language=Ukrainian | TC-100 |
| Vocal Gender=Male · Language=Ukrainian | TC-101 |
| Vocal Gender=Female · Language=Vietnamese | TC-102 |
| Vocal Gender=Male · Language=Vietnamese | TC-103 |
| Vocal Gender=Female · Language=Portuguese | TC-104 |
| Vocal Gender=Male · Language=Portuguese | TC-105 |

### Repeated screens

| Board | Screen | What differs | Rows |
|---|---|---|---|
| ds-generator | AI Music Generator | empty, long text, tags open, with images, vocal on, gender menu, language menu, hint | TC-007, TC-015, TC-017, TC-032, TC-039, TC-040, TC-041, TC-042 |
| ds-main-flow | AI Music Generator | empty, with a description, progress dialog | TC-007, TC-011, TC-049 |
| ds-main-flow | Recent Task | generating, finished | TC-050, TC-051 |
| ds-error | Recent Task | failed group, failed in part, dialog | TC-161, TC-167 |
| ds-recent-task | Recent Task | empty tabs, generating, playing, ⋮ sheet, favorites, sort panel, selecting on both tabs | TC-120, TC-138, TC-050, TC-123, TC-126, TC-139, TC-142, TC-148, TC-149, TC-154 |
| pm-form | AI Music | empty, typed, tag added, with photos, hints, bubble | TC-007, TC-011, TC-021, TC-030, TC-037, TC-042, TC-066 |
| pm-recent-task | Recent Task | generating, done, ⋮, rename, delete, share, selecting, favorites, sort, failed | TC-050, TC-051, TC-126, TC-129, TC-132, TC-127, TC-148, TC-139, TC-142, TC-161 |
| pm-draft | AI Music | earlier sketches | older: superseded by pm-form and the Design |

### Control states

| Control | State | Rows |
|---|---|---|
| 「Generate Song」 | disabled without a description, enabled with one | TC-007, TC-011, TC-012 |
| Trash of the text box | disabled when empty | TC-007, TC-011 |
| 「Manage」 | dimmed when the tab is empty | TC-120, TC-138 |
| Bottom bar icons | dimmed with nothing ticked | TC-148 |

### Domain rules

| Entry | Requirements |
|---|---|
| KP-007 | R-087 |
| KP-139 | n/a (the limit is for videos, the only upload here is still images: the time is recorded in TC-216) |
| KP-140 | R-059 |
| KP-141 | R-059 |
| KP-143 | n/a (this is a generative feature) |
| KP-144 | n/a (this is a generative feature) |
| KP-066 | n/a (font sizes belong to the design check) |
| KP-151 | R-100 |
| KP-114 | R-055 |
| KP-107 | R-002, R-003 |
| KP-086 | R-013, R-043 (facts of the earlier build, checked again) |

### Entry points

| Entry | Rows |
|---|---|
| AI Magic tab › AI Creation card (primary) | TC-001 and the whole table |
| Editor › Audio | TC-201, TC-202, TC-203, TC-204 |
| Editor › AI Magic | TC-205, TC-206, TC-207 |
| 「Music」 page tab | TC-208, TC-209, TC-210, TC-211 |
| Search Music notice | TC-212, TC-213, TC-214, TC-215 |

### System back
TC-186 to TC-200: one row for each page, menu, sheet and dialog.

### Request ledger coverage

| Ledger entry | Requirements |
|---|---|
| REQ-001 | all (the spec set) |
| REQ-002 | R-099, R-100 |
