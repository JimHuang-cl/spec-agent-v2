// Builds draft.csv, requirements.md, control-trace.json, annotation-trace.json and the arrows' `expected`
// of pdr/ai-music-generator (android). Run from the repo root: node <this file>
import { readFileSync, writeFileSync } from 'node:fs';
import { rows, combos, muiLangs, DEF } from './build-rows.ts';
const DIR = 'library/pdr/ai-music-generator/android/drafts/20261222-104217', X = 'library/pdr/ai-music-generator/specs/2026-12-22/extracted';
const DS = 'https://www.figma.com/design/800JBuZzygF16uBSMQB9wQ/AI-Music-Generator?node-id=', PMF = 'https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=';

// ---- requirements: [group, key, source, text]
const reqs: [string, string, string, string][] = [
  ['Entries', 'entry_magic', 'DS:ds-main-flow; PM:pm-entry', 'AI Magic tab › AI Creation › card 「AI Music Generator」 opens the feature (primary entry).'],
  ['Entries', 'e_audio', 'PM:pm-entry; toolbar sheet', 'Editor › Audio › 「AI Music Generator」 opens the feature (KB: KP-107).'],
  ['Entries', 'e_magic', 'toolbar sheet', 'Editor › AI Magic › 「AI Music Generator」 opens the feature (KB: KP-107).'],
  ['Entries', 'e_music', 'DS:ds-other; PM:pm-entry', 'The 「Music」 page has a tab 「AI Music Generator」 that opens the feature.'],
  ['Entries', 'e_music_hint', 'DS:ds-other', 'A bubble 「Start creating with Lyria 3」 points at that tab.'],
  ['Entries', 'e_search', 'DS:ds-other; PM:pm-entry', 'Search Music shows the notice 「Can\'t find the right music? Generate one with Google Lyria 3.」 with 「Close」 and 「Try it」, which opens the feature.'],
  ['Demo page', 'demo', 'DS:ds-main-flow', 'The demo page shows ‹, 「AI Music Generator」, 「Now with Google Lyria 3, create studio-quality music in seconds.」, a video, 「Don’t show again」 and 「Try It Now」.'],
  ['Demo page', 'demo_sound', 'DS:ds-main-flow', 'The video has a sound button.'],
  ['Demo page', 'demo_back', 'DS:ds-main-flow', '‹ closes the demo page to where it was opened.'],
  ['Demo page', 'try', 'DS:ds-main-flow', '「Try It Now」 opens the generator page.'],
  ['Demo page', 'demo_again', 'DS:ds-main-flow', 'The demo page comes back on each opening until 「Don’t show again」 is ticked.'],
  ['Generator page', 'form', 'DS:ds-main-flow, ds-generator', 'The page shows, from the top: ‹, credit pill, history icon, the description box, the tag chips, the reference image box, Settings and Generate, with the texts of the Design.'],
  ['Generator page', 'pill', 'DS:ds-main-flow', 'The credit pill shows the balance and opens the credit page (KB: KP-086).'],
  ['Generator page', 'history', 'DS:ds-main-flow', 'The history icon opens My AI Music, whose ‹ returns to the generator page.'],
  ['Generator page', 'leave', 'DS:ds-main-flow', '‹ leaves the generator page to the page it was opened from.'],
  ['Description', 'text', 'DS:ds-main-flow; PM:pm-form', 'The user types a description, and the keyboard can be closed without losing it.'],
  ['Description', 'counter', 'DS:ds-generator', 'The counter shows the typed characters out of 5000, the maximum.'],
  ['Description', 'trash', 'DS:ds-generator', 'The trash icon empties the box and is disabled when the box is empty.'],
  ['Description', 'expand', 'DS:ds-generator@635,321', 'When the text is longer than the box, an expand icon shows the whole text.'],
  ['Description', 'gen_disabled', 'DS:ds-main-flow', '「Generate Song」 is disabled while there is no description.'],
  ['Tags', 'tag_box', 'DS:ds-generator@1109,287', '「Genre」, 「Mood」 and 「Theme」 each open a box of tags with a fixed height of 4.5 rows that scrolls up and down.'],
  ['Tags', 'tag_cms', 'Jira PDRA-647 (CMS MusicGenerator_Genre)', 'The tags come from the CMS: 36 Genre, 26 Mood, 24 Theme on 2026-12-22.'],
  ['Tags', 'tag_append', 'PM:pm-form@989,230', 'Selecting a tag adds 「, Tag」 after the description.'],
  ['Tags', 'tag_unselect', 'PM:pm-form@989,230', 'Unselecting a tag removes all matching text.'],
  ['Tags', 'tag_typed', 'PM:pm-form@989,230', 'Typing a text that matches a tag selects it, and typing it again does not select it twice.'],
  ['Tags', 'tag_match', 'PM:pm-form@989,230', 'Matching is case-sensitive and on the whole word.'],
  ['Tags', 'tag_delete', 'PM:pm-form@989,230', 'Deleting the matching text unselects the tag, only once no match is left.'],
  ['Reference images', 'ref_open', 'DS:ds-generator; PM:pm-form', 'Tapping the reference image box opens Add Media.'],
  ['Reference images', 'ref_media', 'PM:pm-form', 'Add Media picks photos only: tabs 「Photo」 and 「AI Image」, filter, camera, numbered picks, the panel 「Upload up to 10 photos (n/10)」 and 「Next」 (KB: KP-195).'],
  ['Reference images', 'ref_limit', 'DS:ds-generator; PM:pm-form', 'Up to 10 reference images.'],
  ['Reference images', 'ref_show', 'DS:ds-generator@1584,321', 'With images the page shows the count, 「Shapes your music’s style and mood.」, an add tile and thumbnails that scroll sideways.'],
  ['Reference images', 'ref_remove', 'DS:ds-generator', '✕ on a thumbnail removes that image.'],
  ['Reference images', 'ref_info', 'PM:pm-form', 'ⓘ explains the reference image. PM only.'],
  ['Reference images', 'ref_send', 'PM:pm-notes', 'The description and the reference images are combined on the server and sent to Lyria 3.'],
  ['Vocal', 'vocal', 'DS:ds-generator', '「Vocal」 is off at first.'],
  ['Vocal', 'vocal_fields', 'DS:ds-generator', 'With 「Vocal」 on, 「Vocal Gender」 (Female at first) and 「Language」 are shown.'],
  ['Vocal', 'gender', 'DS:ds-generator', 'The gender menu offers Female and Male, and the song is sung in the chosen voice.'],
  ['Vocal', 'lang_menu', 'DS:ds-generator@3008,321', 'The language menu has a fixed height of 6.5 rows and scrolls up and down.'],
  ['Vocal', 'lang_list', 'PM:pm-form@438,4347 (0819)', 'Offered: ENG, JPN, CHT, DEU, ESP, FAS, FRA, HEB, HIN, IDN, ITA, KOR, MAY, NLD, POL, THA, UKR, VIE, POR. Russian and Arabic are not offered.'],
  ['Vocal', 'lang_default', 'PM:pm-form@438,4347 (0819)', 'The first language follows the app language, and is English when that language is not offered.'],
  ['Vocal', 'lang_result', 'DS:ds-generator', 'The song is sung in the chosen language.'],
  ['Vocal', 'vocal_info', 'DS:ds-generator; PM:pm-form', 'ⓘ at both fields shows 「The AI aims to match your selection, but results may vary based on your prompt and music settings.」'],
  ['Settings and price', 'length', 'DS:ds-generator; PM:pm-form', '「Estimated song length」 is 01:30 at first and goes from 10 seconds to 3 minutes.'],
  ['Settings and price', 'count', 'DS:ds-generator; PM:pm-form', '「Number of song」 is 2 at first and goes from 1 to 6.'],
  ['Settings and price', 'price', 'DS:ds-generator', 'A song costs 5 credits, the button shows the total and the line below reads 「Charge 5 credits per song」.'],
  ['Settings and price', 'low', 'app-wide behaviour', 'With too few credits no generation starts and the app offers more credits (KB: KP-071).'],
  ['Generate', 'gen', 'DS:ds-main-flow', '「Generate Song」 starts one task with the chosen number of songs.'],
  ['Generate', 'progress', 'DS:ds-main-flow', 'A dialog shows the percentage, its text, 「Go to My AI Music」 and 「Cancel」, and the user may use other features or generate more meanwhile.'],
  ['Generate', 'progress_cancel', 'DS:ds-main-flow', '「Cancel」 closes the progress dialog.'],
  ['Generate', 'goto', 'DS:ds-main-flow', '「Go to My AI Music」 opens My AI Music.'],
  ['Generate', 'generating', 'DS:ds-main-flow, ds-recent-task', 'A running task is a dimmed group 「<date> - Generating...」 without 「Copy & Generate」.'],
  ['Generate', 'result', 'DS:ds-main-flow', 'A finished task shows its date, 「Copy & Generate」 and its songs, numbered, with their actions.'],
  ['Generate', 'follow', 'DS:ds-main-flow; PM:pm-notes', 'The songs follow the description and the tags.'],
  ['Generate', 'charge', 'DS:ds-generator', 'The price is charged once for a task.'],
  ['Generate', 'notice', 'KB: KP-114', 'The app tells the user when a task finishes while they are elsewhere.'],
  ['Generate', 'bubble', 'PM:pm-form@2223,160 (0826)', 'The first time the user returns to the generator page after a generation, the bubble 「Your generated music is here!」 points at the history icon.'],
  ['Generate', 'conflict', 'PM:pm-notes@280,490', 'Where the description and the settings disagree (language, lyrics, gender, vocal, length), QA records what is made. The PM lists the cases without an expected result.'],
  ['Generate', 'network', 'app-wide behaviour', 'Without a network the user is told and loses neither inputs nor credits.'],
  ['Generate', 'perf', 'KB: KP-140, KP-141', 'A generation is ready in under 5 minutes on average over five runs.'],
  ['My AI Music', 'my_list', 'DS:ds-recent-task', 'The page shows ‹, home, the storage notice with 「Manage」, the tabs 「Favorite」 and 「Generated」, and the tasks by date.'],
  ['My AI Music', 'my_empty', 'DS:ds-recent-task', 'With no music: 「No Generated Music」, 「Start creating to see your music here.」 and 「Generate Now」, with 「Manage」 dimmed.'],
  ['My AI Music', 'my_home', 'DS:ds-recent-task', 'The home icon leaves for the app’s home.'],
  ['My AI Music', 'newest', 'PM:pm-recent-task@489,1278', 'New songs are always on top.'],
  ['My AI Music', 'store', 'DS:ds-recent-task', 'Tasks are stored on the cloud for 1 year, and the user is told to download what they want to keep.'],
  ['My AI Music', 'cloud', 'DS:ds-recent-task', 'A task goes on and stays listed when the app is closed.'],
  ['My AI Music', 'play', 'DS:ds-recent-task', 'A song plays in its row with pause, a progress ring and a waveform with the time.'],
  ['My AI Music', 'more', 'DS:ds-recent-task', '⋮ opens 「Share」, 「Rename」, 「Delete」 and 「Report」.'],
  ['My AI Music', 'share', 'DS:ds-recent-task; PM:pm-recent-task', '「Share」 opens the system share sheet with the song.'],
  ['My AI Music', 'rename', 'PM:pm-recent-task', '「Rename」 opens a dialog with the name, 「Cancel」 and 「OK」.'],
  ['My AI Music', 'delete', 'PM:pm-recent-task', '「Delete」 asks 「Permanently Delete」 first and removes only the chosen songs.'],
  ['My AI Music', 'report', 'DS:ds-recent-task', '「Report」 lets the user report a song.'],
  ['My AI Music', 'add', 'DS:ds-recent-task; PM:pm-recent-task', 'Add puts the song on the timeline as audio.'],
  ['My AI Music', 'replace', 'PM:pm-recent-task', '「Replace」 of that audio clip opens the 「Music」 page.'],
  ['Favorite and sorting', 'fav', 'DS:ds-recent-task', 'The heart adds a song to 「Favorite」 and removes it again.'],
  ['Favorite and sorting', 'fav_empty', 'DS:ds-recent-task', 'With no favorite: 「No favorite music yet.」 and 「Tap the heart to add it to "Favorite"!」.'],
  ['Favorite and sorting', 'sort', 'DS:ds-recent-task', '「Favorite」 can be sorted by Newest (first choice), Oldest, Name (A → Z) and Name (Z → A).'],
  ['Favorite and sorting', 'sort_name', 'PM:pm-recent-task@1785,4030', 'Sorting by name goes by the number in front of the name, and by letter for the same number.'],
  ['Manage', 'manage', 'DS:ds-recent-task', '「Manage」 lets songs be ticked, with the number of ticked songs, trash and share in a bottom bar and the other controls dimmed or hidden.'],
  ['Manage', 'manage_all', 'DS:ds-recent-task', '「Select All」 and 「Deselect All」 tick and untick everything.'],
  ['Manage', 'manage_act', 'DS:ds-recent-task; PM:pm-recent-task', 'Trash deletes (after the same question) and share shares the ticked songs.'],
  ['Manage', 'long_press', 'PM:pm-recent-task@819,1104', 'A long press on a song also starts selecting.'],
  ['Copy & Generate', 'copy', 'PM:pm-recent-task@308,1154 (0826)', '「Copy & Generate」 opens the generator page with the task’s description, gender, language, length and number.'],
  ['Copy & Generate', 'compat', 'PM:pm-form@420,3274', 'Tasks of older versions stay usable: their tags come back as text and selected tags, with Vocal off, Female, 1:30 and 2 songs.'],
  ['Failed generation', 'failed', 'DS:ds-error', 'A failed task reads 「<date> - Failed」 with ⓘ, and each failed song has a warning icon and 「View Details」.'],
  ['Failed generation', 'failed_dialog', 'DS:ds-error', '「View Details」 opens 「Try Different Content」 with its text and 「OK」.'],
  ['Failed generation', 'failed_part', 'DS:ds-error', 'In a task that failed in part, the finished songs keep their actions.'],
  ['Failed generation', 'refund', 'DS:ds-error; KB: KP-007', 'The credits of failed songs are refunded.'],
  ['Failed generation', 'moderation', 'PM:pm-recent-task@948,4704', 'Copyrighted songs, unsafe text and copyrighted or unsafe images are refused.'],
  ['Failed generation', 'failed_delete', 'PM:pm-recent-task@948,4704', 'Failed songs can be selected and deleted.'],
  ['Landscape (PDRA-607)', 'land_form', 'DS:ds-land-generator', 'In landscape the generator page has the title in the top bar, scrolls as a whole and keeps 「Generate Song」 at the bottom.'],
  ['Landscape (PDRA-607)', 'land_text', 'DS:ds-land-generator@1925,303', 'A long description shows the expand icon in landscape.'],
  ['Landscape (PDRA-607)', 'land_tags', 'DS:ds-land-generator@1925,303', 'In landscape the tags are one row that scrolls sideways.'],
  ['Landscape (PDRA-607)', 'land_gen', 'DS:ds-land-generator', 'Generating works in landscape.'],
  ['Landscape (PDRA-607)', 'land_rotate', 'Jira PDRA-647, PDRA-607', 'Turning the phone keeps the inputs and the running task.'],
  ['Landscape (PDRA-607)', 'land_my', 'DS:ds-land-recent-task', 'My AI Music shows its empty, normal, generating, playing and failed states in landscape.'],
  ['Landscape (PDRA-607)', 'land_manage', 'DS:ds-land-recent-task', '「Manage」 works in landscape with its bottom bar.'],
  ['Landscape (PDRA-607)', 'land_sort', 'DS:ds-land-recent-task', '「Sort By」 opens as a panel at the right side in landscape.'],
  ['Landscape (PDRA-607)', 'land_demo', 'Jira PDRA-607', 'The demo page and the other entries can be used in landscape.'],
  ['MUI', 'mui', 'Req: REQ-002', `Every user-facing string of the feature is translated in ${muiLangs.map(l => l.tag).join(', ')}, in the language’s own words. No translation sheet: the run judges.`],
  ['MUI', 'mui_cut', 'Req: REQ-002', 'In each of those languages no string is cut off, clipped or overlapping, and right-to-left languages keep the English layout (KB: KP-151).'],
];
const R = new Map(reqs.map((q, i) => [q[1], `R-${String(i + 1).padStart(3, '0')}`]));
const T = new Map(rows.map((q, i) => [q.k, `TC-${String(i + 1).padStart(3, '0')}`]));
if (R.size !== reqs.length || T.size !== rows.length) throw new Error('duplicate key');
const res = (s: string) => s.replace(/(?<![\w])@([a-z][a-z0-9_]*)/g, (_, k) => T.get(k) ?? bad('row', k)).replace(/%([a-z][a-z0-9_]*)/g, (m, k) => R.get(k) ?? (/^[ds]$/.test(k) ? m : bad('req', k)));
const bad = (w: string, k: string): never => { throw new Error(`unknown ${w} key ${k}`); };

// ---- draft.csv
const N = (a: string[]) => a.length > 1 ? a.map((x, i) => `${i + 1}. ${x}`).join('\n') : a[0];
const q = (s: string) => /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
const csv = ['ID,Section,Precondition,Action,Expected Result,Priority,Spec Ref,Notes,Change,Change Reason'];
for (const x of rows) csv.push([T.get(x.k)!, x.sec, N(x.pre), N(x.act), x.sec === 'MUI' ? N(x.exp) : x.exp.join('\n'), x.pri, x.ref, x.notes ?? '', 'new', ''].map(s => q(res(s))).join(','));
writeFileSync(`${DIR}/draft.csv`, csv.join('\n') + '\n');

// ---- flow arrows: [id, meaning, rows]
const arrows: [string, string, string][] = [
  ['2907-19948', 'AI Magic card 「AI Music Generator」 → demo page', '@entry'], ['2907-19949', 'Demo page 「Try It Now」 → generator page', '@try'],
  ['2907-19950', 'Empty page → page with a description', '@type'], ['2907-19951', '「Generate Song」 → progress dialog', '@gen'],
  ['2907-19952', '「Go to My AI Music」 → My AI Music', '@gen'], ['2907-19954', 'Generating group → finished group', '@result'],
  ['3051-9874', '「View Details」 → dialog 「Try Different Content」', '@fail'], ['32-13885', 'AI Creation card → demo page', '@entry'],
  ['48-1851', 'Editor Audio panel item → demo page', '@audio_entry'], ['54-1837', 'Search Music notice 「Try it」 → demo page', '@search_try'],
  ['83-7955', 'Music page tab → demo page', '@music_tab'], ['60-6130', 'Add Media 「Next」 → page with the photos', '@ref_pick'],
  ['60-45175', 'Reference image ⓘ → hint', '@ref_info'], ['60-45722', 'Vocal Gender ⓘ → hint', '@vocal_info'], ['60-46087', 'Language ⓘ → hint', '@vocal_info'],
  ['101-8346', 'Tag → tag added to the description', '@tag_append'], ['139-26840', 'Text box → typed description', '@type'],
  ['139-39829', 'Reference image box → Add Media', '@ref_open'], ['148-13557', 'ⓘ → bubble', '@vocal_info'],
  ['512-8289', 'AI Creation card again → generator page with the bubble', '@bubble'], ['512-8288', '‹ of My AI Music → generator page with the bubble', '@bubble'],
  ['60-14778', 'Generating → done', '@result'], ['60-28448', '⋮ → menu', '@more'], ['60-29907', 'Menu 「Delete」 → question', '@delete'],
  ['60-29178', 'Menu 「Rename」 → dialog', '@rename'], ['60-28813', 'Menu 「Share」 → share sheet', '@share'], ['60-32821', 'Checkbox → song ticked', '@manage'],
  ['60-40093', 'Heart → 「Favorite」 tab', '@fav'], ['60-32092', '「Select」 (Design: 「Manage」) → selecting', '@manage'], ['60-56643', 'Bottom bar share → share sheet', '@manage_share'],
  ['60-57281', 'Bottom bar trash → question', '@manage_delete'], ['60-60404', '「Delete」 of everything → empty state', '@manage_everything'],
  ['105-17352', 'Audio toolbar 「Replace」 → 「Music」 page', '@replace'], ['139-52818', 'Add → song on the timeline', '@add'],
];
const af = JSON.parse(readFileSync(`${X}/arrows.json`, 'utf8'));
for (const a of af.arrows) { const m = arrows.find(y => y[0] === a.arrow); if (!m) throw new Error(`arrow ${a.arrow}`); a.expected = m[1]; }
writeFileSync(`${X}/arrows.json`, JSON.stringify(af, null, 2) + '\n');
const edge = new Map<string, string>(af.arrows.map((a: { arrow: string; edge: string }) => [a.arrow, a.edge.split(':')[0]]));

// ---- open questions: [id, text]
const Q: [string, string][] = [
  ['Q-1', 'Vocal languages: the PM update of 0819 offers 19 languages, the Design menu draws 10, and the PM writes both 「CHT」 and 「Chinese」. Which list ships, and is it Traditional Chinese only? Assumption: the 19 of the PM update, with Traditional Chinese. %lang_list, @lang_menu.'],
  ['Q-2', 'Song length: the PM says 10 seconds to 3 minutes, an earlier Android build allowed up to 5 minutes. Which is the upper end? Assumption: 3 minutes. %length, @length, @gen_max.'],
  ['Q-3', 'Number of songs: the PM note says up to 6 while its mock draws 2/5. Assumption: 6. %count, @count.'],
  ['Q-4', 'Two pictures attached to PDRA-647 (26728, the supported languages, and 27063, U-2026-08-10.png) could not be opened without a Jira sign-in. Do they say anything the Figma pages do not? Assumption: they repeat the Figma pages. %lang_list, @lang_menu.'],
  ['Q-5', 'What tells the user that the music is ready when they left the page? No frame draws a message. Assumption: a message appears as for other AI tasks. %notice, @gen_notice.'],
  ['Q-6', 'Copy & Generate of an old task should set 「Language: Auto」, which the new menu does not have. What is shown? Assumption: the first language of the app language. %compat, @copy_old.'],
  ['Q-7', 'Can a song be generated from reference images alone, or from spaces only? Assumption: no, a description is needed. %gen_disabled, @ref_only, @spaces.'],
  ['Q-8', 'What happens when a paste or a tag goes over 5,000 characters: cut, or refused with a message? Assumption: the text is cut at 5,000. %counter, @limit, @tag_full.'],
  ['Q-9', 'Commas of tags: does the first tag in an empty box start with a comma, and is the comma removed with the tag? Assumption: no comma at the start, and the comma goes with the tag. %tag_append, %tag_unselect, @tag_empty, @tag_unselect.'],
  ['Q-10', 'Does every entry show the demo page, and does 「Don’t show again」 count for all of them? The PM arrows all lead to the demo page. Assumption: yes to both. %demo_again, @audio_entry, @magic_entry, @music_tab, @search_try.'],
  ['Q-11', 'Does 「Cancel」 in the progress dialog stop the task and return the credits, or only hide the dialog? The PM draws ✕ instead. Assumption: credits always match what was made. %progress_cancel, @progress_cancel, @b_progress.'],
  ['Q-12', 'Is there a sort on 「Generated」? The landscape 「Sort By」 frame shows dated groups behind the panel. Assumption: only on 「Favorite」. %sort, @sort_generated.'],
  ['Q-13', 'Landscape My AI Music: the bar reads 「1 Image Selected」 and 「Manage」 is dimmed while a task is generating. Are both meant? Assumption: the portrait text and behaviour. %land_manage, @l_manage, @l_states.'],
  ['Q-14', 'The notice tells the user to download, but only 「Share」 is drawn. How is a song downloaded? Assumption: through 「Share」 or a download control. %store, @download.'],
  ['Q-15', 'What does 「Report」 open? Assumption: the app’s report page or dialog. %report, @report.'],
  ['Q-16', 'What does ⓘ next to 「- Failed」 say? Assumption: none, the row records it. %failed, @fail_info.'],
  ['Q-17', 'What is shown when the network is lost before or during a generation? Assumption: a message, with the inputs and credits safe. %network, @offline, @offline_mid.'],
  ['Q-18', 'Are the inputs kept when the generator page is left, and where does the home icon of My AI Music lead? Assumption: both recorded, neither failed. %leave, %my_home, @leave, @my_home.'],
  ['Q-19', 'Reference images: do the thumbnails keep an index number, and is there an ⓘ? The PM has both, the Design none. Assumption: the Design. %ref_show, %ref_info, @ref_show, @ref_info.'],
  ['Q-20', 'How often do the three hints show (「Your generated music is here!」, 「Start creating with Lyria 3」, the Search Music notice)? Assumption: the first once, the others recorded. %bubble, %e_music_hint, %e_search, @bubble_once, @music_hint, @search_note.'],
  ['Q-21', 'Does 「Copy & Generate」 bring back the reference images and the Vocal switch? The PM lists neither. Assumption: the switch follows gender and language, the images are recorded. %copy, @copy, @copy_ref.'],
  ['Q-22', 'The portrait Design has no title in the top bar, the landscape Design and the PM have 「AI Music Generator」. Assumption: no title in portrait. %form, @form.'],
  ['Q-23', 'Add to timeline: where does the song land in an open project, and what project is made when there is none? Assumption: at the playhead, else a new project. %add, @add, @audio_add.'],
  ['Q-24', 'The landscape frame with a description draws 「Generate Song」 grey. Is that a drawing mistake? Assumption: yes, it is enabled. %land_form, @l_text.'],
  ['Q-25', 'When the description and the settings disagree, which one should win? The PM asks QA to check 14 cases and states no result. Assumption: any finished song passes and the winner is recorded. %conflict, @c1.'],
  ['Q-26', 'What are the rules for a song name: empty, longest, same as another? Assumption: never empty. %rename, @rename_empty.'],
];

// ---- grids
const V = combos.map(([g, l, k]) => ({ g, l, k }));
const langs = [...new Set(V.map(v => v.l))];
const table = (head: string[], body: string[][]) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...body.map(b => { if (b.length !== head.length || b.some(c => !c)) throw new Error(`grid ${b[0]}`); return `| ${b.join(' | ')} |`; })].join('\n');
const na = 'n/a (';
const groups = [...new Set(reqs.map(x => x[0]))];
const out = `# AI Music Generator (Lyria 3) — requirements (android)

Spec: specs/2026-12-22 (Jira PDRA-647 Portrait and PDRA-607 Landscape; Design Figma 3007-20053, PM Figma page 0-1, both read 2026-12-22)

Scope: AI Music Generator with Google Lyria 3 on Android, portrait and landscape: entries, demo page, generator page, generation, My AI Music, failures. iOS (PDRIOS-687, PDRIOS-734) is its own feature.

Source order (pass 7): the Design wins over the PM, except where the PM item is newer and dated (0819 languages, 0826 bubble and Copy & Generate values). A PM rule the Design does not draw keeps its row, marked PM-only.

${groups.map(g => `## ${g}\n${reqs.filter(x => x[0] === g).map(x => `- ${R.get(x[1])} [${x[2]}] ${x[3]}`).join('\n')}`).join('\n\n')}

## Flow arrows
${arrows.map(([id, t, tc], i) => { const b = edge.get(id)!; return `- R-${String(reqs.length + i + 1).padStart(3, '0')} [${b.startsWith('ds') ? 'DS' : 'PM'}: flow arrow ${id} ${b.startsWith('ds') ? DS : PMF}${id}] ${t}. Walked by: ${tc}.`; }).join('\n')}

## Source conflicts (pass 7)
${table(['Item', 'PM', 'Design', 'Rows follow', 'Question'], [
  ['Vocal languages', '19, without Russian and Arabic (0819)', '10 drawn', 'PM, newer and dated', 'Q-1'],
  ['Number of songs', 'up to 6 (mock 2/5)', '2 drawn, no maximum', 'PM note', 'Q-3'],
  ['Generate button and price', '「Generate Music」, 「X credits per song」', '「Generate Song」 10, 「Charge 5 credits per song」', 'Design', `${na}settled by source order)`],
  ['Progress dialog', '✕', '「Cancel」', 'Design', 'Q-11'],
  ['Selecting', '「Select」', '「Manage」', 'Design', `${na}settled by source order)`],
  ['Empty 「Favorite」', '「Tap “♡” to add a song to your favorites」', '「No favorite music yet.」 and its line', 'Design', `${na}settled by source order)`],
  ['Search Music notice', '✕', '「Close」', 'Design', `${na}settled by source order)`],
  ['Thumbnails and ⓘ of reference images', 'index numbers, ⓘ', 'neither', 'Design', 'Q-19'],
  ['Expand icon', 'always', 'only when the text is longer than the box', 'Design', `${na}settled by source order)`],
  ['Title in the top bar', '「AI Music Generator」', 'none in portrait, there in landscape', 'Design', 'Q-22'],
  ['Selected songs in landscape', `${na}not drawn)`, '「1 Image Selected」, portrait 「1 song selected」', 'portrait Design', 'Q-13'],
])}

## Open questions
${Q.map(([id, t]) => `- ${id} ${t}`).join('\n')}

## Added 2026-12-22 — coverage passes and standing inputs

### Flow arrows walked by existing rows
Every arrow above names its row.

### Job states
${table(['Job', 'Start / loading', 'Success', 'Failure (copy and refund)', 'Retry', 'Second failure', 'Partial success', 'Stop', 'Leave and return', 'Longest wait', 'Done notice'], [
  ['Song generation', '@gen, @generating', '@result, @result_play', '@fail, @offline, @offline_mid', '@fail_retry', `${na}no retry button, each try is a new task)`, '@fail_part', '@progress_cancel', '@gen_leave, @gen_more', '@perf, @gen_max', '@gen_notice'],
])}

### Error classes
${table(['Job', 'Network error (Retry)', 'Moderation (View Details, refund)'], [['Song generation', '@offline, @offline_mid', '@fail, @fail_song, @fail_text, @fail_image, @fail_image_nsfw']])}

### Exit × stage
${table(['Stage', '‹ / ✕', 'Leave the app (background, close)', 'PowerDirector tab bar'], [
  ['Demo page', '@demo_back, @b_demo', `${na}nothing to lose)`, `${na}covers the tab bar)`],
  ['Generator page', '@leave, @b_form, @audio_back, @magic_back, @music_back, @search_back', '@gen_leave', `${na}covers the tab bar)`],
  ['Add Media', '@ref_media_other, @b_media', `${na}shared page, nothing of this feature running)`, `${na}covers the tab bar)`],
  ['Progress dialog', '@progress_cancel, @b_progress', '@gen_leave', `${na}covers the tab bar)`],
  ['My AI Music', '@history_icon, @b_my, @my_home', '@play_leave, @gen_leave', `${na}covers the tab bar)`],
  ['Manage', '@manage, @b_manage', `${na}nothing running)`, `${na}covers the tab bar)`],
])}

### Hidden clauses
${table(['Requirement', 'Hidden clause', 'Observed through', 'Rows'], [
  ['%ref_send', 'description and images are combined on the server', 'the finished song and its price', '@gen_ref, @gen_ref10'],
  ['%ref_media', 'the panel title says 「Upload」, but nothing is uploaded before Generate', 'the credits and My AI Music stay unchanged after picking', '@ref_pick'],
  ['%store', 'stored on the cloud for 1 year', 'the tasks after the app data is cleared', '@store'],
  ['%cloud', 'the task goes on without the app', 'My AI Music after a relaunch', '@gen_leave, @store'],
  ['%charge', 'charged once', 'Mine › Credits › Details', '@result, @gen_double, @gen_leave'],
  ['%refund', 'credits returned for failed songs', 'Mine › Credits › Details', '@fail, @fail_part'],
  ['%tag_cms', 'the tag list is the CMS answer', 'the CMS address read on the run day', '@tags_genre, @tags_mood, @tags_theme'],
])}

### Variants
${table(['Requirement', 'Variant', 'Rows'], [
  ['%gender', 'Vocal Gender=Female', V.filter(v => v.g === 'Female').map(v => `@${v.k}`).join(', ')],
  ['%gender', 'Vocal Gender=Male', V.filter(v => v.g === 'Male').map(v => `@${v.k}`).join(', ')],
  ...langs.map(l => ['%lang_result', `Language=${l}`, V.filter(v => v.l === l).map(v => `@${v.k}`).join(', ')]),
  ['%vocal', 'Vocal off', '@gen, @result_play'], ['%vocal', 'Vocal on', '@v_f_0, @v_m_0'],
  ['%count', '1 to 6 songs, each price', '@count'], ['%count', '1 and 6 songs generated', '@gen_min, @gen_max'],
  ['%length', 'shortest and longest', '@gen_min, @gen_max'],
  ['%tag_box', 'Genre, Mood and Theme', '@tags_genre, @tags_mood, @tags_theme'],
  ['%sort', 'each of the four orders', '@sort_new, @sort_old, @sort_az, @sort_za'],
  ['%moderation', 'song, text, copyrighted image, unsafe image', '@fail_song, @fail_text, @fail_image, @fail_image_nsfw'],
  ...muiLangs.flatMap(l => { const k = `@mui_${l.tag.toLowerCase()}`, n = `${l.tag} (${l.name})`; return [['%mui', n, '@mui_apk'], ['%mui_cut', n, k], ['%lang_default', `${n}: ${DEF[l.tag]}`, l.tag === 'JPN' ? `@lang_def_ja, ${k}` : l.tag === 'RUS' ? `@lang_def_ru, ${k}` : l.tag === 'ARA' ? `@lang_def_ar, ${k}` : k]]; }),
])}

### Combinations
- Setting Vocal Gender: Female, Male
- Setting Language: ${langs.join(', ')}
- Not combined: Estimated song length, Number of song (they change neither the voice nor each other: price = 5 × songs at any length, checked for each number in @count and at both ends in @gen_min and @gen_max)

${table(['Combination', 'Rows'], V.map(v => [`Vocal Gender=${v.g} · Language=${v.l}`, `@${v.k}`]))}

### Repeated screens
${table(['Board', 'Screen', 'What differs', 'Rows'], [
  ['ds-generator', 'AI Music Generator', 'empty, long text, tags open, with images, vocal on, gender menu, language menu, hint', '@form, @expand, @tags_genre, @ref_show, @vocal_on, @gender, @lang_menu, @vocal_info'],
  ['ds-main-flow', 'AI Music Generator', 'empty, with a description, progress dialog', '@form, @type, @gen'],
  ['ds-main-flow', 'Recent Task', 'generating, finished', '@generating, @result'],
  ['ds-error', 'Recent Task', 'failed group, failed in part, dialog', '@fail, @fail_part'],
  ['ds-recent-task', 'Recent Task', 'empty tabs, generating, playing, ⋮ sheet, favorites, sort panel, selecting on both tabs', '@my_empty, @fav_empty, @generating, @play, @more, @fav, @sort_open, @manage, @manage_all, @manage_fav'],
  ['pm-form', 'AI Music', 'empty, typed, tag added, with photos, hints, bubble', '@form, @type, @tag_append, @ref_pick, @ref_info, @vocal_info, @bubble'],
  ['pm-recent-task', 'Recent Task', 'generating, done, ⋮, rename, delete, share, selecting, favorites, sort, failed', '@generating, @result, @more, @rename, @delete, @share, @manage, @fav, @sort_open, @fail'],
  ['pm-draft', 'AI Music', 'earlier sketches', 'older: superseded by pm-form and the Design'],
])}

### Control states
${table(['Control', 'State', 'Rows'], [
  ['「Generate Song」', 'disabled without a description, enabled with one', '@form, @type, @trash'], ['Trash of the text box', 'disabled when empty', '@form, @type'],
  ['「Manage」', 'dimmed when the tab is empty', '@my_empty, @fav_empty'], ['Bottom bar icons', 'dimmed with nothing ticked', '@manage'],
])}

### Domain rules
${table(['Entry', 'Requirements'], [
  ['KP-007', '%refund'], ['KP-139', `${na}the limit is for videos, the only upload here is still images: the time is recorded in @perf)`], ['KP-140', '%perf'], ['KP-141', '%perf'],
  ['KP-143', `${na}this is a generative feature)`], ['KP-144', `${na}this is a generative feature)`], ['KP-066', `${na}font sizes belong to the design check)`],
  ['KP-151', '%mui_cut'], ['KP-114', '%notice'], ['KP-107', '%e_audio, %e_magic'], ['KP-086', '%pill, %length (facts of the earlier build, checked again)'],
])}

### Entry points
${table(['Entry', 'Rows'], [
  ['AI Magic tab › AI Creation card (primary)', '@entry and the whole table'], ['Editor › Audio', '@audio_entry, @audio_entry_page, @audio_add, @audio_back'],
  ['Editor › AI Magic', '@magic_entry, @magic_entry_page, @magic_back'], ['「Music」 page tab', '@music_hint, @music_tab, @music_tab_page, @music_back'],
  ['Search Music notice', '@search_note, @search_try, @search_try_page, @search_back'],
])}

### System back
@b_demo to @b_search: one row for each page, menu, sheet and dialog.

### Request ledger coverage
${table(['Ledger entry', 'Requirements'], [['REQ-001', 'all (the spec set)'], ['REQ-002', '%mui, %mui_cut']])}
`;
writeFileSync(`${DIR}/requirements.md`, res(out.replace(/^(#+ .*)\n(?=\|)/gm, '$1\n\n')));

// ---- control trace
const O = 'n/a: other feature: ', OLD = 'n/a: pm-draft is an earlier sketch, superseded by pm-form and the Design';
const press: Record<string, string> = {
  'K-d1790a': '@fail', 'K-ab7138': '@fail', 'K-e544c1': '@fail', 'K-7fdef1': '@gen', 'K-33e9b1': '@pill', 'C-b476ca': '@tag_append, @tags_switch', 'K-67c2e7': '@gender', 'K-bb8e5b': '@lang_menu',
  'K-c299c1': '@history_icon', 'K-d3241e': '@type', 'K-90f9d2': '@type, @expand', 'K-36db93': '@ref_open, @ref_add', 'K-b0af8c': '@sort_old, @gender', 'C-4375f7': '@tags_genre, @tags_mood, @tags_theme, @gender, @lang_menu',
  'K-ff57bc': '@leave, @demo_back, @history_icon', 'K-d0d9e7': '@tags_genre', 'K-5991b4': '@expand', 'K-3a7c21': '@vocal_info, @fail_info', 'K-d157f5': '@trash, @manage_delete', 'C-902345': '@ref_show', 'K-15b2ee': '@length, @count', 'K-a82ec3': '@vocal_on',
  'C-5c212a': '@sort_new, @sort_old, @sort_az, @sort_za, @l_sort', 'K-884285': '@try', 'K-94abbc': '@manage', 'K-cc0635': '@add', 'K-6eb03f': '@demo_sound', 'K-428bb1': '@gen', 'K-2306c6': '@demo_off',
  'K-7f77be': `${O}credit balance of the Launcher`, 'C-15283c': `${O}Launcher tab bar`, 'K-b9b8ed': `${O}My Artwork tab of the AI Magic page`, 'K-1d62d4': '@entry', 'K-6c9ea4': '@copy', 'K-9be21b': '@fav', 'K-856981': '@my_home', 'K-df4b78': '@more', 'K-1681de': '@play',
  'C-5ed813': `${O}search keywords of the Music page`, 'C-3880a4': `${O}search keywords of the Music page`, 'K-ef721d': '@search_note', 'K-a18033': '@music_tab', 'K-7425b9': `${O}earlier searches of the Music page`, 'K-b96034': `${O}other tabs of the Music page`, 'K-829cb5': '@search_note',
  'C-7ca267': `${O}Music page themes`, 'C-fb68bb': `${O}Music page moods`, 'K-778039': '@b_search', 'K-6ba57f': '@music_back', 'K-f7a996': '@my_empty', 'K-d325e4': '@manage', 'K-c95af7': '@rename', 'K-6fb9e9': '@fav', 'K-71dea2': '@play', 'K-c312b6': '@report', 'K-631bce': '@share, @manage_share', 'K-1a8e84': '@sort_open',
  'K-6fcf04': '@try', 'K-c025f7': '@demo_sound', 'K-04c51c': '@demo_back', 'K-aa6682': '@demo_off',
  'K-67865a': '@leave', 'K-779f64': '@gen', 'K-e62e96': '@gen', 'K-5fac69': '@ref_pick', 'K-a1380e': '@ref_media_other', 'C-69665b': '@vocal_on', 'C-d07a7e': '@gender', 'K-548dd7': '@history_icon', 'K-49b163': '@ref_open', 'K-45c024': '@tags_genre', 'K-a9fac4': '@leave, @ref_media_other',
  'K-5a199f': '@ref_media_other', 'K-4bbb99': '@ref_info, @vocal_info', 'C-713034': 'n/a: aspect ratio marks on photo thumbnails, not a control', 'K-c21285': '@ref_media_other', 'K-0ab8ca': '@ref_media_other', 'C-51d6bd': '@ref_pick, @ref_show', 'K-1065d5': '@ref_pick', 'K-81adf0': '@ref_pick',
  'K-13a273': '@manage', 'K-fe41b6': '@my_empty', 'K-fa9c1f': '@manage', 'K-b90318': '@add', 'K-7a0bf3': `${O}Export of the editor`, 'K-03f4ea': '@fail', 'K-7b49d5': '@fail, @rename', 'K-420bc7': '@rename_cancel, @delete', 'K-84bd2f': `${O}track numbers of the timeline`, 'K-3e907c': `${O}track numbers of the timeline`,
  'K-56d03c': '@rename', 'K-c6be92': '@manage', 'K-329be6': '@manage', 'K-ee14a3': `${O}add buttons of the timeline`, 'C-dae6c5': `${O}add buttons of the timeline`, 'K-f4e1ae': `${O}keyframes of the timeline`, 'K-c4d7a9': '@fail', 'K-545540': '@copy',
  'K-6bc193': `${O}preview of the editor`, 'K-6888a6': `${O}preview of the editor`, 'K-dedc6d': '@fav', 'K-925436': '@my_home', 'K-4e4c0d': `${O}ⓘ of the Meta tab of the Music page`, 'K-5f41a8': `${O}editor menu`, 'K-dc7182': '@more', 'K-8bfb57': `${O}tracks of the timeline`, 'K-c31306': `${O}tracks of the timeline`,
  'K-23bd72': '@play', 'K-8154a4': '@play', 'K-66b6d6': '@sort_open', 'C-27b972': '@sort_new, @sort_old, @sort_az, @sort_za', 'K-e9609a': `${O}redo of the editor`, 'K-7911b3': '@share, @manage_share', 'K-edb6f6': '@sort_open', 'K-3c0482': `${O}tracks of the timeline`, 'K-8a7f01': '@manage_delete, @delete', 'K-f9562c': `${O}undo of the editor`, 'C-c551e6': '@replace', 'K-148ffe': '@history_icon',
};
const dismiss: Record<string, string> = { 'K-d3241e': '@type, @b_kbd', 'K-90f9d2': '@type, @b_kbd', 'K-829cb5': '@search_note, @b_search', 'K-56d03c': '@rename' };
const ct = JSON.parse(readFileSync(`${DIR}/control-trace.json`, 'utf8'));
for (const e of ct.entries) {
  const p = press[e.group] ?? (e.boards.every((b: string) => b === 'pm-draft') ? OLD : bad('control', e.group));
  e.press = res(p); if (dismiss[e.group]) e.dismiss = res(dismiss[e.group]);
}
writeFileSync(`${DIR}/control-trace.json`, JSON.stringify(ct, null, 2) + '\n');

// ---- annotation trace
const ann: Record<string, string> = {
  'ds-error@171,312': 'label: heading 「生成狀態」', 'ds-generator@1109,287': '%tag_box', 'ds-generator@635,321': '%expand', 'ds-generator@1584,321': '%ref_show', 'ds-generator@3008,321': '%lang_menu',
  'ds-land-generator@1925,303': '%land_form, %land_text, %land_tags', 'ds-land-recent-task@1943,298': '%land_my', 'ds-recent-task@635,369': '%generating',
  'ds-main-flow@150,102': 'label: board title', 'ds-main-flow@161,301': '%entry_magic', 'ds-main-flow@638,301': '%demo', 'ds-main-flow@1109,301': '%form', 'ds-main-flow@1586,301': '%text', 'ds-main-flow@2533,301': '%generating, %store', 'ds-main-flow@3013,301': '%result, %store',
  'ds-main-flow@470,421': 'ui: credit balance of the Launcher', 'ds-main-flow@1384,421': '%pill', 'ds-main-flow@1859,421': '%pill', 'ds-main-flow@2334,421': '%pill', 'ds-main-flow@2830,454': '%my_list', 'ds-main-flow@3305,458': '%my_list',
  'ds-main-flow@1115,466': '%form', 'ds-main-flow@1590,466': '%form, %text', 'ds-main-flow@2065,466': '%form, %progress', 'ds-main-flow@681,499': '%demo', 'ds-main-flow@1372,641': '%counter, %form', 'ds-main-flow@1841,641': '%counter', 'ds-main-flow@2316,641': '%progress',
  'ds-main-flow@1411,888': '%length, %count, %price', 'ds-main-flow@1886,888': '%length, %count, %price', 'ds-main-flow@2361,888': '%length, %count, %price', 'ds-main-flow@713,975': '%demo_again, %try', 'ds-main-flow@342,984': '%entry_magic',
  'ds-main-flow@165,578': 'ui: other cards of AI Creation', 'ds-main-flow@342,578': 'ui: other cards of AI Creation', 'ds-main-flow@165,781': 'ui: other cards of AI Creation', 'ds-main-flow@342,781': 'ui: other cards of AI Creation', 'ds-main-flow@165,984': 'ui: other cards and the Launcher tab bar',
  'ds-other@150,85': 'label: board title', 'ds-other@161,307': '%e_music_hint', 'ds-other@639,307': '%e_search', 'ds-other@291,519': 'ui: contents of the Music page', 'ds-other@428,519': '%e_music, %e_music_hint', 'ds-other@760,584': 'ui: search keywords of the Music page', 'ds-other@961,584': '%e_search',
  'ds-other@624,842': 'ui: phone keyboard', 'ds-other@626,1051': 'ui: phone keyboard', 'ds-other@907,1051': 'ui: phone keyboard', 'ds-other@165,1076': 'ui: other rows of the Music page',
  'pm-draft@4854,2515': 'older: sketch, the Design draws the sideways scroll (%ref_show)',
  'pm-entry@0,180': '%ref_send', 'pm-entry@106,337': '%entry_magic, %e_audio, %e_music, %e_search', 'pm-entry@0,490': '%conflict',
  'pm-form@2223,160': '%bubble', 'pm-form@989,230': '%tag_append, %tag_unselect, %tag_typed, %tag_match, %tag_delete', 'pm-form@1927,1890': '%ref_show, Q-19', 'pm-form@420,3274': '%compat, Q-6', 'pm-form@438,4347': '%lang_list, %lang_default, Q-1',
  'pm-notes@19,180': 'label: schedule, not a rule of the app', 'pm-notes@303,180': '%ref_send', 'pm-notes@280,490': '%conflict, Q-25',
  'pm-recent-task@0,160': '%bubble', 'pm-recent-task@819,1104': '%long_press', 'pm-recent-task@308,1154': '%copy, Q-21', 'pm-recent-task@489,1278': '%newest', 'pm-recent-task@941,3149': '%e_audio, %e_magic', 'pm-recent-task@941,3237': '%e_audio', 'pm-recent-task@941,3297': '%e_magic',
  'pm-recent-task@1785,4030': '%sort_name', 'pm-recent-task@948,4704': '%moderation, %failed_delete',
};
const at = JSON.parse(readFileSync(`${DIR}/annotation-trace.json`, 'utf8'));
for (const b of at.blocks) b.trace = res(ann[b.id] ?? (b.trace || bad('annotation', b.id)));
writeFileSync(`${DIR}/annotation-trace.json`, JSON.stringify(at, null, 2) + '\n');
console.log(`${rows.length} rows, ${reqs.length + arrows.length} requirements, ${Q.length} questions`, Object.fromEntries(['P1', 'P2', 'P3'].map(p => [p, rows.filter(x => x.pri === p).length])));

// ---- update-plan.md
const gens = rows.filter(x => x.act.some(a => /Tap 「Generate Song」/.test(a))).length;
writeFileSync(`${DIR}/update-plan.md`, res(`# AI Music Generator (Lyria 3) — new table (android), draft 20261222-104217

New table: ${rows.length} rows from Jira PDRA-647 and PDRA-607 (Design and PM Figma pages read 2026-12-22). ${gens} rows generate songs, ${combos.length} of them one per voice and language.

## Not added (value check)
- The 「AIGC Watermark」 dialog at Generate, its checkbox and the spoken clip: tested in pdr/aigc-watermark (section 「Music Generator (pure audio)」). Rows here only pass the dialog when it opens.
- The Music page, its search, keywords and history, the editor timeline and export, Launcher cards and tab bar: other features (control trace, other feature).
- Length and number of songs crossed with voice and language: they change only the price and the duration (requirements.md › Combinations).
- A first language row for each app language in the Vocal section: checked in the walk of each MUI language, with separate rows for Japanese, Russian and Arabic.
- A Pro account: no source gives it another price or limit for this feature.
- The one-year limit of the cloud storage: cannot be waited for (@store checks that tasks come back).
- Icon sizes, colours and spacing: the design check (figma skill).
- The pm-draft board: earlier sketches (a lyrics button, video as input), replaced by pm-form and the Design.
- PM schedule notes: not rules of the app.

## Needs a fixture or an account
- @fail, @fail_text, @fail_image_nsfw: a description and an image the content check refuses, from RD.
- @fail_part: a task that fails in part, only when one happens.
- @copy_old: tasks made on 17.0.0 before updating.
- @my_empty, @fav_empty, @l_empty, @manage_everything: an account with no music, or run last after deleting everything.
- @low: an account with few credits.

## PM-only rows
${rows.filter(x => x.notes?.startsWith('PM-only')).map(x => T.get(x.k)).join(', ')}

## Questions for PM
All ${Q.length} are in requirements.md › Open questions. The ones that change most rows: Q-1 (languages), Q-2 (longest song), Q-3 (number of songs), Q-11 (Cancel), Q-25 (description against settings).
`));
