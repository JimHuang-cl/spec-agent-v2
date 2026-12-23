// Rows of pdr/ai-music-generator (android), draft 20261222-104217. Imported by build-draft.ts.
// Keys: @key = a row of this file, %key = a requirement of build-draft.ts; both become TC-/R- numbers in file order.
import { readFileSync } from 'node:fs';
export interface Row { k: string; sec: string; pre: string[]; act: string[]; exp: string[]; pri: string; ref: string; notes?: string }
export const rows: Row[] = [];
const r = (k: string, sec: string, pre: string[], act: string[], exp: string[], pri: string, ref: string, notes = '') => rows.push({ k, sec, pre, act, exp, pri, ref, notes });

const SIGNED = 'PowerDirector signed in on the test account, Stage server, app language English';
const PAGE = 'AI Music Generator page open from the AI Magic tab';
const FRESH = 'AI Music Generator page open from the AI Magic tab with an empty form';
const CRED = 'Enough credits on the account for the songs of this row';
const TEXT = 'Description 「A short instrumental acoustic guitar piece, warm and relaxing.」 typed';
const AIGC = 'If the 「AIGC Watermark」 dialog opens at Generate, tap 「Generate」 in it (pdr/aigc-watermark checks that dialog).';
const PM = 'PM-only: no Design frame yet (Design 26.08).';
const DONE = 'My AI Music › Generated open with at least two finished tasks of two songs each';
const PHOTOS = 'Twelve test photos in the phone gallery';

// ---------------------------------------------------------------- Entry and demo
let s = 'Entry and demo page';
r('entry', s, [SIGNED, 'AI Music Generator demo page not turned off on this phone (fresh app data)', 'Launcher open'],
  ['Tap the 「AI Magic」 tab', 'Find the card 「AI Music Generator」 under 「AI Creation」', 'Tap the card'],
  ['Step 2: the card 「AI Music Generator」 is shown with its picture', 'Step 3: the demo page of AI Music Generator opens, not the generator page'], 'P1', '%entry_magic, %demo');
r('demo', s, ['The demo page just opened by @entry'], ['Look at the demo page for two loops of the video'],
  ['‹ is at the top-left', 'The title reads 「AI Music Generator」', 'The text reads 「Now with Google Lyria 3, create studio-quality music in seconds.」', 'The demo video plays by itself with a sound button on it', 'The checkbox 「Don’t show again」 is unticked', 'The button 「Try It Now」 is shown'], 'P2', '%demo');
r('demo_sound', s, ['Demo page open', 'Phone media volume at half'], ['Tap the sound button on the video', 'Tap the sound button again'],
  ['Step 1: the sound state of the video changes and the icon changes with it', 'Step 2: the sound state and the icon are as before step 1'], 'P3', '%demo_sound', 'The Design does not say whether the video starts with sound: record it.');
r('demo_back', s, ['Demo page open from the AI Magic tab'], ['Tap ‹'], ['The demo page closes and the AI Magic tab is shown'], 'P2', '%demo_back');
r('try', s, ['Demo page open from the AI Magic tab', '「Don’t show again」 unticked'], ['Tap 「Try It Now」', 'Tap ‹ on the generator page until the AI Magic tab is shown', 'Tap the card 「AI Music Generator」 again'],
  ['Step 1: the generator page opens with an empty form', 'Step 3: the demo page opens again'], 'P1', '%try, %demo_again');
r('demo_off', s, ['Demo page open from the AI Magic tab'], ['Tick 「Don’t show again」', 'Tap 「Try It Now」', 'Return to the AI Magic tab', 'Tap the card 「AI Music Generator」', 'Close PowerDirector from the recent apps, launch it and open the card again'],
  ['Step 1: the checkbox is ticked', 'Step 2: the generator page opens', 'Step 4: the generator page opens directly, with no demo page', 'Step 5: the generator page opens directly after the relaunch too'], 'P1', '%demo_again', 'One-way state: run after the other demo rows of this section. Whether the tick also holds for the other entries: Q-10, @music_tab and @audio_entry record it.');

// ---------------------------------------------------------------- Form
s = 'Generator page';
r('form', s, [FRESH, 'No generation made yet in this session'], ['Look at the page from top to bottom'],
  ['The top bar shows ‹, the credit pill with the balance and the history icon', 'The heading 「Describe your idea」 is followed by the text box', 'The placeholder reads 「Describe the music, Instrumentation, mood, BPM, structure, and lyrics direction」', 'The text box shows the 「Vocal」 switch Off, the counter 「0/5000」 and a greyed trash icon', 'The chips 「Genre」, 「Mood」 and 「Theme」 are collapsed, each with a chevron', '「Import Reference Image(0/10)」 with 「(Optional)」 is above a box reading 「Add images to shape your music’s style and mood.」', 'Under 「Settings」, 「Estimated song length」 reads 「01:30」 and 「Number of song」 reads 「2」', 'The button 「Generate Song」 shows the credit icon and 「10」 and is grey', 'Under the button: 「Charge 5 credits per song」'], 'P1', '%form, %gen_disabled, %vocal, %length, %count, %price', 'PM draws the title 「AI Music Generator」 in the top bar, the portrait Design draws none (Q-22): record it.');
r('pill', s, [FRESH], ['Read the credit pill', 'Tap the credit pill', 'Return to the generator page'],
  ['Step 1: the pill equals the balance in Mine › Credits', 'Step 2: the credit page of the app opens', 'Step 3: the generator page is as before'], 'P2', '%pill');
r('history_icon', s, [PAGE, TEXT], ['Tap the history icon', 'Tap ‹ on My AI Music'], ['Step 1: My AI Music opens on the 「Generated」 tab', 'Step 2: the generator page is shown with the description kept'], 'P1', '%history');
r('leave', s, [PAGE, TEXT, 'One reference image added'], ['Tap ‹', 'Tap the card 「AI Music Generator」 again'], ['Step 1: the page closes to the AI Magic tab', 'Step 2: the generator page opens'], 'P2', '%leave', 'The spec draws no leave dialog and does not say whether the inputs are kept: record both (Q-18).');
s = 'Description';
r('type', s, [FRESH], ['Tap the text box', 'Type 「Warm piano」', 'Close the keyboard with the keyboard’s hide key', 'Tap the text box and tap an empty area of the page'],
  ['Step 1: the keyboard opens and the text box has the cursor', 'Step 2: the text replaces the placeholder, the counter reads 「10/5000」 and the trash icon is enabled', 'Step 2: 「Generate Song」 turns from grey to blue', 'Step 3: the keyboard closes and the text stays', 'Step 4: the keyboard closes and the text stays'], 'P1', '%text, %counter, %gen_disabled');
r('trash', s, [PAGE, 'Description 「Warm piano, Acoustic」 typed, tag 「Acoustic」 selected by it'], ['Tap the trash icon of the text box'],
  ['The text box is empty and shows the placeholder', 'The counter reads 「0/5000」 and the trash icon is grey', 'The tag 「Acoustic」 is not selected any more', '「Generate Song」 is grey'], 'P1', '%trash, %tag_delete, %gen_disabled');
r('spaces', s, [FRESH], ['Type five spaces and two line breaks in the text box'], ['The counter counts them', 'Record whether 「Generate Song」 stays grey'], 'P3', '%gen_disabled', 'The spec only says that no text keeps the button disabled (Q-7).');
r('limit', s, [FRESH, 'A text of 5,010 characters on the clipboard'], ['Paste it in the text box', 'Delete 11 characters', 'Type 「ab」'],
  ['Step 1: the text stops at 5,000 characters and the counter reads 「5000/5000」', 'Step 2: the counter reads 「4989/5000」', 'Step 3: the counter reads 「4991/5000」'], 'P2', '%counter', 'Whether a longer paste is cut or refused is not stated (Q-8): record it.');
r('expand', s, [PAGE, 'A description of about 285 characters typed, longer than the box'], ['Look at the text box', 'Tap the expand icon', 'Edit the text in the larger view', 'Close the larger view'],
  ['Step 1: an expand icon is shown at the text box', 'Step 2: a larger view shows the whole text', 'Step 4: the generator page shows the edited text and its count'], 'P2', '%expand', 'The Design draws the icon, not the larger view: record what it looks like.');
r('expand_short', s, [PAGE, 'Description 「Warm piano」 typed'], ['Look at the text box'], ['No expand icon is shown while the text fits the box'], 'P3', '%expand', 'PM draws the icon always, the Design only on overflow: the Design wins (pass 7).');

// ---------------------------------------------------------------- Tags
s = 'Tags';
const TAGS: Record<string, string[]> = {};
{ const md = readFileSync('library/pdr/ai-music-generator/specs/2026-12-22/extracted/cms-tags.md', 'utf8'); for (const m of md.matchAll(/^## (\w+) \(\d+\)\n\n(.+)$/gm)) TAGS[m[1]] = m[2].split(' · '); }
for (const [g, k] of [['Genre', 'genre'], ['Mood', 'mood'], ['Theme', 'theme']] as const)
  r(`tags_${k}`, s, [FRESH], [`Tap the chip 「${g}」`, 'Scroll the tag box to its end', `Tap the chip 「${g}」 again`],
    [`Step 1: the chip 「${g}」 turns blue with its chevron up and a box of tags opens under it`, 'Step 1: the box has a fixed height that shows four and a half rows, each tag with 「+」', `Step 2: the box scrolls up and down inside itself and lists the ${TAGS[g].length} ${g} tags of the CMS (specs/2026-12-22/extracted/cms-tags.md)`, 'Step 2: the page behind does not scroll with it', 'Step 3: the box closes'], 'P2', '%tag_box, %tag_cms', k === 'genre' ? 'The CMS can change its tags: read the URL in PDRA-647 on the run day and compare with that.' : '');
r('tags_switch', s, [FRESH], ['Tap 「Genre」 and select 「Acoustic」', 'Tap 「Mood」 and select 「Happy」', 'Tap 「Theme」 and select 「Travel」', 'Tap 「Genre」'],
  ['Steps 2 and 3: the box shows the tapped category only', 'Step 3: the text ends with 「Acoustic, Happy, Travel」 in the order tapped', 'Step 4: 「Acoustic」 is still shown as selected'], 'P1', '%tag_box, %tag_append');
r('tag_append', s, [PAGE, TEXT], ['Open 「Genre」', 'Tap 「Acoustic」'], ['The tag 「Acoustic」 is shown as selected', 'The text ends with 「, Acoustic」 after the typed description', 'The counter grows by the added characters'], 'P1', '%tag_append');
r('tag_empty', s, [FRESH], ['Open 「Genre」', 'Tap 「Acoustic」'], ['The tag is added to the empty text box and shown as selected', '「Generate Song」 turns blue'], 'P2', '%tag_append, %gen_disabled', 'Record whether the text is 「Acoustic」 or starts with a comma (Q-9; assumption: no leading comma).');
r('tag_unselect', s, [PAGE, 'Text 「Acoustic guitar, warm, Acoustic」 in the box, tag 「Acoustic」 selected'], ['Tap the selected tag 「Acoustic」'],
  ['The tag is not selected any more', 'Every 「Acoustic」 in the text box is removed, the one typed by hand too', 'The other words stay'], 'P1', '%tag_unselect', 'Record what happens to the commas left behind (Q-9).');
r('tag_typed', s, [FRESH, '「Genre」 open'], ['Type 「soft Acoustic」 in the text box', 'Add 「, Acoustic」 to it'], ['Step 1: the tag 「Acoustic」 turns selected by itself', 'Step 2: the tag stays selected once and nothing else changes'], 'P1', '%tag_typed');
r('tag_case', s, [FRESH, '「Genre」 open'], ['Type 「acoustic」 in the text box', 'Clear the text and type 「Acoustics」'], ['Step 1: the tag 「Acoustic」 is not selected (upper and lower case differ)', 'Step 2: the tag is not selected (not the whole word)'], 'P2', '%tag_match');
r('tag_delete', s, [PAGE, 'Text 「Acoustic, soft, Acoustic」 in the box, tag 「Acoustic」 selected', '「Genre」 open'], ['Delete the last 「Acoustic」 by hand', 'Delete the first 「Acoustic」 by hand'], ['Step 1: the tag stays selected because one match is left', 'Step 2: the tag is not selected any more'], 'P1', '%tag_delete');
r('tag_full', s, [PAGE, 'A description of 4,998 characters in the box'], ['Open 「Genre」', 'Tap 「Acoustic」'], ['The text never goes over 5,000 characters', 'The selected state of the tag matches the text in the box'], 'P3', '%counter, %tag_append', 'What a tag does when it does not fit is not stated (Q-8): record it.');
r('tag_overlap', s, [FRESH], ['Open 「Genre」 and tap 「Drill」', 'Tap 「Sexy Drill」', 'Tap 「Drill」 again'], ['Step 2: both tags are selected', 'Step 3: 「Drill」 is unselected and the text still holds 「Sexy Drill」 whole', 'Step 3: 「Sexy Drill」 stays selected'], 'P2', '%tag_match, %tag_unselect', 'The CMS has tags inside other tags (「Drill」 in 「Sexy Drill」, 「House」 in 「Tech House」), where the whole-match rule matters.');

// ---------------------------------------------------------------- Reference images
s = 'Reference images';
r('ref_open', s, [FRESH, PHOTOS], ['Tap the box under 「Import Reference Image(0/10)」'], ['Add Media opens for photos only (no video)', 'The panel reads 「Upload up to 10 photos (0/10)」 with 「Next」'], 'P1', '%ref_open, %ref_media', `${PM} Android's Add Media has no Recents or My Cloud (KP-195).`);
r('ref_pick', s, ['Add Media open from the reference image box', PHOTOS], ['Tap two photos', 'Tap ✕ on the first picked thumbnail', 'Tap another photo', 'Tap 「Next」'],
  ['Step 1: the photos are numbered 「01」 and 「02」 in the grid and shown in the panel, which reads 「(2/10)」', 'Step 2: that photo is unselected, the other becomes 「01」 and the panel reads 「(1/10)」', 'Step 4: the generator page shows the two photos and 「Import Reference Image(2/10)」'], 'P1', '%ref_media, %ref_show', PM);
r('ref_max', s, ['Add Media open from the reference image box', PHOTOS], ['Tap ten photos', 'Tap an eleventh photo', 'Tap 「Next」'],
  ['Step 1: the panel reads 「(10/10)」', 'Step 2: the eleventh photo is not selected', 'Step 3: the page reads 「Import Reference Image(10/10)」 with ten thumbnails'], 'P1', '%ref_limit', 'The message at the eleventh photo is not drawn: record it.');
r('ref_show', s, [PAGE, 'Four reference images added'], ['Look at the reference image area', 'Swipe the thumbnails left', 'Tap ✕ on the second thumbnail'],
  ['Step 1: the heading reads 「Import Reference Image(4/10)」 and the line 「Shapes your music’s style and mood.」', 'Step 1: an add tile comes first, followed by the thumbnails, each with ✕', 'Step 2: the thumbnails scroll sideways', 'Step 3: only that thumbnail is removed and the heading reads 「(3/10)」'], 'P1', '%ref_show, %ref_remove', 'PM: the thumbnails may keep an index number, the Design draws none (Q-19): record it.');
r('ref_add', s, [PAGE, 'Three reference images added', PHOTOS], ['Tap the add tile', 'Pick two more photos and tap 「Next」'], ['Step 1: Add Media opens', 'Step 2: the page shows five images and 「(5/10)」, the first three unchanged'], 'P2', '%ref_show, %ref_limit', 'Record whether Add Media shows the first three as picked.');
r('ref_all', s, [PAGE, 'One reference image added'], ['Tap ✕ on it'], ['The empty box 「Add images to shape your music’s style and mood.」 is back and the heading reads 「(0/10)」'], 'P2', '%ref_remove');
r('ref_only', s, [FRESH, PHOTOS], ['Add one reference image and leave the text box empty'], ['「Generate Song」 stays grey'], 'P2', '%gen_disabled', 'The Design enables the button in the frames with text only (Q-7).');
r('ref_media_other', s, ['Add Media open from the reference image box'], ['Tap the filter icon and close it', 'Tap the camera icon and leave the camera', 'Tap the 「AI Image」 tab', 'Tap the 「Photo」 tab', 'Tap the enlarge icon of a photo and close it', 'Tap ‹'],
  ['Steps 1–5: each control opens its own view and returns to Add Media', 'Step 6: the generator page is shown with no image added'], 'P3', '%ref_media', `${PM} Shared Add Media controls: a control the Android page lacks is recorded, not failed.`);
r('ref_info', s, [PAGE], ['Look for ⓘ next to 「Import Reference Image」 and tap it when it is there'], ['The hint reads 「Use a reference image to guide the style, mood, and atmosphere of your generated music.」'], 'P3', '%ref_info', `${PM} The Design shows no ⓘ here (Q-19): when there is none, record it and mark the row Not applicable.`);
r('ref_none', s, [PAGE, PHOTOS], ['Tap the reference image box', 'Tap 「Next」 with no photo picked'], ['Nothing is added and the page is never left in a broken state'], 'P3', '%ref_media', `${PM} What 「Next」 does with nothing picked is not stated: record it.`);

// ---------------------------------------------------------------- Vocal
s = 'Vocal';
r('vocal_on', s, [FRESH], ['Turn 「Vocal」 on', 'Look at 「Settings」', 'Turn 「Vocal」 off'],
  ['Step 1: the switch is on', 'Step 2: 「Vocal Gender」 with ⓘ reads 「Female」 and 「Language」 with ⓘ reads 「English」, above 「Estimated song length」', 'Step 3: 「Vocal Gender」 and 「Language」 are hidden'], 'P1', '%vocal, %vocal_fields');
r('gender', s, [PAGE, '「Vocal」 on'], ['Tap the 「Vocal Gender」 field', 'Tap 「Male」', 'Open the field again and tap outside the menu'],
  ['Step 1: a menu shows 「Female」 with a tick and 「Male」', 'Step 2: the menu closes and the field reads 「Male」', 'Step 3: the menu shows the tick on 「Male」, closes and the field still reads 「Male」'], 'P1', '%gender');
export const LANGS = ['English', 'Japanese', 'Traditional Chinese', 'German', 'Spanish', 'Persian', 'French', 'Hebrew', 'Hindi', 'Indonesian', 'Italian', 'Korean', 'Malay', 'Dutch', 'Polish', 'Thai', 'Ukrainian', 'Vietnamese', 'Portuguese'];
r('lang_menu', s, [PAGE, '「Vocal」 on'], ['Tap the 「Language」 field', 'Scroll the menu to its end', 'Tap 「Japanese」', 'Open the menu again and tap outside it'],
  ['Step 1: the menu has a fixed height that shows six and a half rows, with a tick on the current language', `Step 2: it scrolls up and down and lists these ${LANGS.length} languages: ${LANGS.join(', ')}`, 'Step 2: Arabic and Russian are not in the list', 'Step 3: the field reads 「Japanese」', 'Step 4: the menu closes and the field still reads 「Japanese」'], 'P1', '%lang_menu, %lang_list', 'The 0819 PM update is newer than the ten languages drawn in the Design (Q-1). The order and the name of the Chinese entry are recorded.');
r('vocal_info', s, [PAGE, '「Vocal」 on'], ['Tap ⓘ next to 「Vocal Gender」', 'Tap elsewhere on the page', 'Tap ⓘ next to 「Language」', 'Tap elsewhere on the page'],
  ['Steps 1 and 3: a bubble reads 「The AI aims to match your selection, but results may vary based on your prompt and music settings.」', 'Steps 2 and 4: the bubble closes'], 'P2', '%vocal_info');
for (const [k, app, code, want, note] of [
  ['ja', 'Japanese', 'ja-JP', 'Japanese', ''],
  ['ru', 'Russian', 'ru-RU', 'English', 'Russian is not offered because it meets sensitive words easily (PM 0819).'],
  ['ar', 'Arabic', 'ar-SA', 'English', 'Arabic is not offered because it meets sensitive words easily (PM 0819).'],
] as const)
  r(`lang_def_${k}`, s, [`PowerDirector signed in, app language ${app} (launch --lang ${code})`, FRESH, 'Restore English after the row'], ['Turn 「Vocal」 on', 'Read the 「Language」 field'], [`The field shows ${want} (in the app’s language)`], 'P2', '%lang_default', note);

// ---------------------------------------------------------------- Length, number, price
s = 'Length, number and price';
r('length', s, [FRESH], ['Drag the 「Estimated song length」 slider to its left end', 'Drag it to its right end', 'Drag it slowly between the ends', 'Release it at about 01:00'],
  ['Step 1: the value reads 「00:10」', 'Step 2: the value reads 「03:00」', 'Step 3: the value follows the finger', 'Step 4: the value stays where it was released', 'The price on 「Generate Song」 does not change with the length'], 'P1', '%length, %price', 'PM: 10 sec to 3 min (model limitation). An earlier build allowed 00:10–05:00 (KP-086), so record both ends (Q-2).');
r('count', s, [PAGE, TEXT], ['Drag 「Number of song」 to its left end', 'Drag it one step at a time to its right end'],
  ['Step 1: the value reads 「1」 and the button 「Generate Song」 shows 「5」', 'Step 2: the values are 1, 2, 3, 4, 5, 6 and the button shows 5, 10, 15, 20, 25, 30', 'Step 2: the slider stops at 6', '「Charge 5 credits per song」 stays under the button'], 'P1', '%count, %price', 'PM note 「up to 6 song」; its mock draws 「2/5」 (Q-3).');
r('low', s, [PAGE, TEXT, 'Fewer credits on the account than the price shown (raise 「Number of song」 to 6 when needed)'], ['Tap 「Generate Song」', 'Close the credit offer'],
  ['Step 1: the app’s own offer for more credits opens', 'Step 1: no generation starts and no credit is taken', 'Step 2: the generator page shows the same inputs'], 'P1', '%low', 'No frame draws this state: the app’s shared credit offer is expected. Buy nothing in this row.');

// ---------------------------------------------------------------- Generate
s = 'Generate';
r('gen', s, [FRESH, TEXT, '「Vocal」 off, length 01:30, 2 songs', CRED], ['Read the balance on the credit pill', 'Tap 「Generate Song」', 'Watch the dialog until the percentage changes', 'Tap 「Go to My AI Music」'],
  ['Step 2: a dialog opens with a ring and 「Generating...」 with a percentage', 'Step 2: it reads 「Visit My AI Music to see the progress of your generation. In the meantime, you may also check other features or generate more music.」', 'Step 2: it has 「Go to My AI Music」 and 「Cancel」', 'Step 3: the percentage only goes up', 'Step 4: My AI Music opens on 「Generated」 with the new task on top'], 'P1', '%gen, %progress, %goto', AIGC);
r('generating', s, ['The task of @gen still generating', 'My AI Music › Generated open'], ['Look at the task', 'Tap the play, heart, add and ⋮ icons of a generating song'],
  ['Step 1: the group reads today’s date and 「- Generating...」 with two song rows, both dimmed', 'Step 1: the group has no 「Copy & Generate」', 'Step 2: nothing opens or plays'], 'P1', '%generating');
r('result', s, ['The task of @gen'], ['Wait on the page until it finishes', 'Look at the group', 'Read Mine › Credits › Details'],
  ['Step 1: the group changes by itself, with no reload', 'Step 2: it shows the date, 「Copy & Generate」 and two songs numbered 「1.」 and 「2.」, each with its length', 'Step 2: play, heart, add and ⋮ are enabled on both songs', 'Step 3: 10 credits were taken, once'], 'P1', '%result, %charge');
r('result_play', s, ['The two songs of @gen finished', 'Media volume on'], ['Play each song to its end'], ['Both are instrumental guitar music that follows the description', 'The two songs differ from each other', 'Each is about 01:30 long and matches the length shown'], 'P1', '%follow, %length', 'Evidence: screen recording with sound.');
r('progress_cancel', s, [PAGE, TEXT, '1 song', CRED], ['Tap 「Generate Song」', 'Tap 「Cancel」 in the dialog', 'Open My AI Music', 'Read Mine › Credits › Details after five minutes'],
  ['Step 2: the dialog closes to the generator page with the inputs kept', 'Steps 3 and 4: the credits match the task: charged when a song is made, returned when the task was stopped'], 'P1', '%progress_cancel, %charge', `The spec does not say whether 「Cancel」 stops the task or only hides the dialog (Q-11): record it. ${AIGC}`);
r('gen_more', s, [PAGE, 'One task still generating', CRED], ['Change the description', 'Tap 「Generate Song」 for a second task', 'Open My AI Music'], ['Step 2: the second generation starts', 'Step 3: both tasks are listed, the newer on top'], 'P2', '%progress, %newest', AIGC);
r('gen_leave', s, [PAGE, TEXT, '1 song', CRED], ['Tap 「Generate Song」', 'Close PowerDirector from the recent apps', 'Launch it after three minutes and open My AI Music'], ['Step 3: the task is listed and finishes', 'It was charged once'], 'P2', '%cloud, %charge', AIGC);
r('gen_notice', s, [PAGE, TEXT, '1 song', CRED, 'Notifications allowed for PowerDirector'], ['Tap 「Generate Song」', 'Close the dialog and go to the Launcher', 'Wait there until the task finishes'], ['The app tells the user that the music is ready, and opening that message leads to My AI Music'], 'P2', '%notice', `The spec draws no completion message (Q-5): record its text, or that none comes. KP-114: other AI tasks show a banner in the app and a notification outside it. ${AIGC}`);
r('gen_double', s, [PAGE, TEXT, '1 song', CRED], ['Tap 「Generate Song」 twice quickly', 'Open My AI Music'], ['Only one task is made and charged'], 'P3', '%gen, %charge', AIGC);
r('gen_ref', s, [FRESH, TEXT, '「Vocal」 off, 1 song', 'Three reference images with one clear mood (night city with neon)', CRED], ['Tap 「Generate Song」', 'Play the finished song'], ['The song is made from the description and the images together', 'Its price is the same as without images'], 'P1', '%ref_send, %price', `Whether the mood follows the images is judged by ear: a doubt, not a fail. ${AIGC}`);
r('gen_ref10', s, [FRESH, TEXT, '1 song', 'Ten reference images added', CRED], ['Tap 「Generate Song」', 'Wait for the song'], ['The generation starts and finishes with ten images'], 'P2', '%ref_send, %ref_limit', AIGC);
r('gen_tags', s, [FRESH, 'Tags 「Jazz」, 「Happy」 and 「Travel」 selected, nothing else typed', '1 song', CRED], ['Tap 「Generate Song」', 'Play the finished song'], ['A song is made from the tags alone and sounds like happy jazz'], 'P2', '%follow, %tag_append', AIGC);
r('gen_min', s, [FRESH, TEXT, 'Length at its left end, 1 song', CRED], ['Tap 「Generate Song」', 'Play the finished song'], ['One song is made, about 10 seconds long', '5 credits are taken'], 'P1', '%length, %count, %charge', AIGC);
r('gen_max', s, [FRESH, TEXT, 'Length at its right end, 6 songs', CRED], ['Tap 「Generate Song」', 'Wait for every song', 'Read the length of each'], ['Six songs numbered 「1.」 to 「6.」 are made', 'Each is about 03:00 long', '30 credits are taken'], 'P1', '%length, %count, %charge', AIGC);
r('gen_long', s, [FRESH, 'A description of 5,000 characters in the box', '1 song', CRED], ['Tap 「Generate Song」', 'Wait for the song'], ['The generation starts and the song is made'], 'P2', '%counter, %follow', AIGC);
r('offline', s, [PAGE, TEXT, 'One reference image added', 'Phone in airplane mode'], ['Tap 「Generate Song」', 'Close the message', 'Turn the network on'], ['Step 1: a message tells the user about the network', 'No credit is taken and no task is made', 'Step 3: the inputs are kept and Generate can be tapped again'], 'P2', '%network, %charge', 'No frame draws a network error (Q-17): record the message.');
r('offline_mid', s, [PAGE, TEXT, '1 song', CRED], ['Tap 「Generate Song」', 'Turn airplane mode on while the dialog shows a percentage', 'Turn the network on after one minute', 'Open My AI Music'], ['The app does not close or hang', 'Step 4: the task goes on or is shown as failed', 'A failed task has its credits returned'], 'P2', '%network, %refund', `Q-17. ${AIGC}`);

// ---------------------------------------------------------------- Bubble hint
s = 'Hint after the first generation';
r('bubble', s, [SIGNED, 'No AI music generated on this phone yet (fresh app data)', CRED], ['Generate one song', 'Open My AI Music when it finishes', 'Tap ‹ to return to the generator page', 'Tap elsewhere on the page'],
  ['Step 3: a bubble 「Your generated music is here!」 points at the history icon', 'Step 4: the bubble closes'], 'P2', '%bubble', `${PM} PM 0826. ${AIGC}`);
r('bubble_once', s, ['@bubble just done'], ['Leave the generator page and open it again', 'Generate another song and return to the page'], ['The bubble 「Your generated music is here!」 is not shown a second time'], 'P3', '%bubble', `${PM} PM 「第一次做完回到這頁提醒user」: first time only (Q-20).`);

// ---------------------------------------------------------------- Vocal x language
s = 'Vocal gender and language';
export const combos: [string, string, string][] = [];
LANGS.forEach((l, i) => (['Female', 'Male'] as const).forEach(g => {
  const k = `v_${g[0].toLowerCase()}_${i}`; combos.push([g, l, k]);
  r(k, s, [FRESH, 'Description 「A pop song about a summer trip with friends」 typed', `「Vocal」 on, 「Vocal Gender」 ${g}, 「Language」 ${l}, length 00:30, 1 song`, CRED], ['Tap 「Generate Song」', 'Play the finished song'],
    ['The button shows 「5」 and 5 credits are taken', `The song has a ${g.toLowerCase()} voice`, `The lyrics are sung in ${l}`], l === 'English' ? 'P1' : 'P2', '%gender, %lang_result, %price', `The hint says results may vary: record a different voice or language and repeat once before failing. ${AIGC}`);
}));

// ---------------------------------------------------------------- Prompt against setting
s = 'Description against settings';
const conflicts: [string, string, string, string][] = [
  ['c1', 'An English description of a pop song', '「Vocal」 on, 「Language」 Traditional Chinese', 'the language sung'],
  ['c2', 'A Traditional Chinese description of a pop song', '「Vocal」 on, 「Language」 English', 'the language sung'],
  ['c3', 'A description that says 「use these lyrics」 followed by eight lines of own English lyrics', '「Vocal」 on, 「Language」 Traditional Chinese', 'the language sung and whether the lyrics are used'],
  ['c4', 'A description that says 「use these lyrics」 followed by eight lines of own Traditional Chinese lyrics', '「Vocal」 on, 「Language」 English', 'the language sung and whether the lyrics are used'],
  ['c5', 'A Traditional Chinese description that asks for a song in English', '「Vocal」 on, 「Language」 Traditional Chinese', 'the language sung'],
  ['c6', 'A Traditional Chinese description that asks for a song in English', '「Vocal」 on, 「Language」 English', 'the language sung'],
  ['c7', 'An English description that asks for a song in Chinese', '「Vocal」 on, 「Language」 English', 'the language sung'],
  ['c8', 'An English description that asks for a song in Chinese', '「Vocal」 on, 「Language」 Traditional Chinese', 'the language sung'],
  ['c9', 'A description that asks for a female singer', '「Vocal」 on, 「Vocal Gender」 Male', 'the voice heard'],
  ['c10', 'A description that asks for a male singer', '「Vocal」 on, 「Vocal Gender」 Female', 'the voice heard'],
  ['c11', 'A description that asks for singing', '「Vocal」 off', 'whether there is a voice'],
  ['c12', 'A description that asks for no voice', '「Vocal」 on', 'whether there is a voice'],
  ['c13', 'A description with eight lines of own lyrics', '「Vocal」 off', 'whether there is a voice'],
  ['c14', 'A description that asks for a 30-second song', 'length 01:30', 'the length of the song'],
];
for (const [k, d, set, what] of conflicts) r(k, s, [FRESH, `${d} typed`, `${set}, 1 song`, CRED], ['Tap 「Generate Song」', 'Play the finished song'],
  k === 'c6' || k === 'c8' ? ['The generation finishes with a playable song', `The song is in ${k === 'c6' ? 'English' : 'Chinese'}, which both the description and the setting ask for`]
    : ['The generation finishes with a playable song, not an error', `Record ${what} and whether the description or the setting won`], 'P2', k === 'c14' ? '%conflict, %length' : '%conflict', `${PM} From the PM's list of cases for QA to verify; no source says which side wins (Q-25). ${AIGC}`);

// ---------------------------------------------------------------- My AI Music
s = 'My AI Music';
r('my_empty', s, ['An account with no generated music, My AI Music open'], ['Look at the 「Generated」 tab', 'Tap 「Manage」', 'Tap 「Generate Now」'],
  ['Step 1: a picture with 「No Generated Music」 and 「Start creating to see your music here.」', 'Step 1: 「Manage」 is dimmed', 'Step 2: nothing happens', 'Step 3: the generator page opens'], 'P2', '%my_empty', 'Needs an account that never generated music, or every task deleted (run after the delete rows).');
r('my_list', s, [DONE], ['Look at the page', 'Scroll to the end of the list'],
  ['The top shows ‹, 「My AI Music」 and the home icon', 'The notice reads 「Tasks are stored on the cloud for 1 Year. Please download any you want to keep in local storage.」 with 「Manage」 beside it', 'The tabs are 「Favorite」 and 「Generated」, with 「Generated」 selected', 'Each task shows its date and 「Copy & Generate」', 'Each song shows a number, its name cut with 「...」 when long, its length, play, heart, add and ⋮', 'The newest task is on top'], 'P1', '%my_list, %newest, %store');
r('my_home', s, [DONE], ['Tap the home icon'], ['The page closes to the app’s home'], 'P2', '%my_home', 'Which home (Launcher or AI Magic tab) is not stated (Q-18): record it.');
r('play', s, [DONE, 'Media volume on'], ['Tap play on the first song', 'Drag the waveform to the left', 'Tap pause', 'Tap play again', 'Tap play on another song'],
  ['Step 1: the row is highlighted, play becomes pause with a ring, and a waveform with the time opens under it', 'Step 2: the playback jumps and the time follows', 'Step 3: the sound stops', 'Step 4: it goes on from the same place', 'Step 5: the first song stops and only the second plays'], 'P1', '%play');
r('play_end', s, [DONE], ['Play a short song to its end'], ['The sound stops at the end and the row shows play again'], 'P3', '%play');
r('play_leave', s, [DONE, 'A song playing'], ['Tap the 「Favorite」 tab', 'Return and play again, and tap ‹', 'Play again and press the phone’s home key'], ['Each time the sound stops and no music plays on in the background'], 'P3', '%play', 'Not stated in the spec: record a different behaviour before filing.');
r('more', s, [DONE], ['Tap ⋮ on a song', 'Tap the dimmed area above the sheet'], ['Step 1: a sheet shows 「Share」, 「Rename」, 「Delete」 and 「Report」', 'Step 2: the sheet closes'], 'P2', '%more');
r('share', s, [DONE], ['Tap ⋮ › 「Share」', 'Look at the share sheet', 'Share the song to the phone’s Files app and play it'], ['Step 2: the Android share sheet offers one audio file named after the song', 'Step 3: the file plays and has the same length as the song'], 'P1', '%share', 'Send nothing to another person.');
r('download', s, [DONE], ['Look for a way to download a song on the page, in ⋮ and in 「Manage」'], ['The song can be kept in the phone’s storage, as the notice 「Please download any you want to keep in local storage.」 tells the user'], 'P2', '%store, %share', 'No frame draws a download control, only 「Share」 (Q-14): record what is there.');
r('rename', s, [DONE], ['Tap ⋮ › 「Rename」', 'Replace the name by 「Project 01」', 'Close the keyboard', 'Tap 「OK」', 'Leave My AI Music and open it again'],
  ['Step 1: a dialog 「Rename」 opens with the current name in the field and 「Cancel」 and 「OK」', 'Step 3: the keyboard closes and the dialog stays', 'Step 4: the song shows the new name', 'Step 5: the new name is kept'], 'P1', '%rename', PM);
r('rename_cancel', s, [DONE], ['Tap ⋮ › 「Rename」', 'Change the name', 'Tap 「Cancel」'], ['The dialog closes and the old name stays'], 'P2', '%rename', PM);
r('rename_empty', s, [DONE], ['Tap ⋮ › 「Rename」', 'Delete the whole name', 'Tap 「OK」'], ['The song never ends up with an empty name'], 'P3', '%rename', `${PM} The rule for an empty or very long name is not stated (Q-26): record it.`);
r('delete', s, [DONE], ['Tap ⋮ › 「Delete」', 'Tap 「Cancel」', 'Tap ⋮ › 「Delete」 on the same song', 'Tap 「Delete」'],
  ['Step 1: a dialog 「Permanently Delete」 reads 「You will not be able to retrieve the music once deleted. Please make sure you have saved a copy.」 with 「Cancel」 and 「Delete」', 'Step 2: the song is still there', 'Step 4: only that song is removed'], 'P1', '%delete', `${PM} The mock writes 「Delee」, a typing mistake.`);
r('delete_last', s, [DONE, 'A task with one song'], ['Delete its only song'], ['The song and its date heading are both gone'], 'P2', '%delete', PM);
r('report', s, [DONE], ['Tap ⋮ › 「Report」', 'Leave the page without sending'], ['Step 1: the app’s report page or dialog opens for this song', 'Step 2: My AI Music is shown and nothing was sent'], 'P2', '%report', 'What 「Report」 opens is not drawn (Q-15): record it. Never submit a report.');
r('add', s, [DONE, 'My AI Music opened from the AI Magic tab'], ['Tap add on a song', 'Play the timeline'], ['Step 1: the editor opens with the song on the audio track', 'Step 2: the song plays from its start'], 'P1', '%add', `${PM} Opened outside a project, a project has to be made: record its name and content (Q-23).`);
r('replace', s, ['The project of @add with its song selected on the timeline'], ['Tap 「Replace」 in the audio toolbar'], ['The 「Music」 page opens with 「Creator Music」, 「Meta」 and 「AI Music Generator」 tabs'], 'P2', '%replace', PM);
r('store', s, [DONE], ['Clear the app data and sign in to the same account', 'Open My AI Music'], ['The tasks are listed again and their songs play'], 'P2', '%store, %cloud', 'The one-year limit itself cannot be waited for. Run at the end of a segment.');

s = 'Favorite and Sort By';
r('fav_empty', s, ['No song marked as favorite', 'My AI Music open'], ['Tap the 「Favorite」 tab'], ['A picture with 「No favorite music yet.」 and 「Tap the heart to add it to "Favorite"!」', '「Manage」 is dimmed and no sort icon is shown'], 'P2', '%fav_empty', 'PM reads 「Tap “♡” to add a song to your favorites」: the Design wins.');
r('fav', s, [DONE], ['Tap the heart of a song on 「Generated」', 'Tap the 「Favorite」 tab', 'Tap the red heart of the song', 'Tap the 「Generated」 tab'],
  ['Step 1: the heart turns solid red', 'Step 2: the song is listed with a red heart, add and ⋮, with no date heading', 'Step 3: the song is no longer a favorite', 'Step 4: its heart is an outline again'], 'P1', '%fav');
r('fav_actions', s, ['Two favorite songs', '「Favorite」 tab open'], ['Play a song', 'Tap ⋮', 'Rename the song', 'Look at the 「Generated」 tab'], ['Step 1: it plays as on 「Generated」', 'Step 2: the same four actions are offered', 'Step 4: the new name is shown there too'], 'P2', '%fav, %play, %rename');
r('fav_delete', s, ['A favorite song', '「Favorite」 tab open'], ['Tap ⋮ › 「Delete」 and confirm', 'Tap the 「Generated」 tab'], ['The song is gone from both tabs'], 'P2', '%fav, %delete');
r('sort_open', s, ['Two or more favorite songs', '「Favorite」 tab open'], ['Tap the sort icon', 'Tap outside the panel'], ['Step 1: a panel 「Sort By」 with ✓ shows 「Newest」 (selected), 「Oldest」, 「Name (A → Z)」 and 「Name (Z → A)」', 'Step 2: the panel closes and the order is as before'], 'P2', '%sort');
const NAMES = 'Favorites renamed 「1. Banana」, 「1. Apple」, 「2. Cherry」, 「10. Date」, 「Mango」, 「apple」, made on different times';
for (const [k, o, e, p] of [
  ['sort_new', 'Newest', 'The song made last is on top', 'P2'],
  ['sort_old', 'Oldest', 'The song made first is on top', 'P2'],
  ['sort_az', 'Name (A → Z)', 'The numbered names come in number order 1, 1, 2, 10 (10 after 2), and the two 「1.」 names by letter: Apple, Banana', 'P2'],
  ['sort_za', 'Name (Z → A)', 'The numbered names come in number order 10, 2, 1, 1, and the two 「1.」 names by letter: Banana, Apple', 'P2'],
] as const) r(k, s, [NAMES, '「Favorite」 tab open'], ['Tap the sort icon', `Select 「${o}」`, 'Tap ✓'], [e, `The panel shows 「${o}」 selected when it is opened again`], p, '%sort, %sort_name', /Name/.test(o) ? 'Where names without a number go, and upper or lower case, is not stated: record it.' : '');
r('sort_generated', s, [DONE], ['Look for a sort icon on the 「Generated」 tab in portrait and in landscape'], ['No sort icon is shown on 「Generated」'], 'P3', '%sort', 'The landscape Sort By frame shows dated groups with 「Copy & Generate」 behind it, while its tab reads 「Favorite」 (Q-12): record it.');

s = 'Manage';
r('manage', s, [DONE], ['Tap 「Manage」', 'Tap one song', 'Tap a second song', 'Tap the first song again', 'Tap 「Cancel」'],
  ['Step 1: 「Manage」 becomes 「Select All」 and 「Cancel」, every song gets a checkbox, and play is dimmed', 'Step 1: 「Copy & Generate」, heart, add and ⋮ are hidden and the 「Favorite」 tab is dimmed', 'Step 1: the bottom bar reads 「Select Songs」 with dimmed trash and share icons', 'Step 2: the bar reads 「1 song selected」 and both icons are enabled', 'Step 3: the bar reads 「2 songs selected」', 'Step 4: the bar reads 「1 song selected」', 'Step 5: the page is as before 「Manage」'], 'P1', '%manage');
r('manage_all', s, [DONE], ['Tap 「Manage」', 'Tap 「Select All」', 'Tap 「Deselect All」'], ['Step 2: every song is ticked, 「Select All」 becomes 「Deselect All」 and the bar gives the number of all songs', 'Step 3: nothing is ticked and the bar reads 「Select Songs」'], 'P1', '%manage_all');
r('long_press', s, [DONE], ['Long-press a song'], ['The page enters the selecting state, as with 「Manage」'], 'P2', '%long_press', `${PM} Record whether the pressed song is already ticked.`);
r('manage_share', s, [DONE], ['Tap 「Manage」 and tick two songs', 'Tap the share icon', 'Close the share sheet'], ['Step 2: the Android share sheet offers two audio files'], 'P2', '%manage_act, %share', 'Send nothing.');
r('manage_delete', s, [DONE], ['Tap 「Manage」 and tick two songs', 'Tap the trash icon', 'Tap 「Cancel」', 'Tap the trash icon and tap 「Delete」'], ['Step 2: the dialog 「Permanently Delete」 opens', 'Step 3: the songs are still ticked and present', 'Step 4: only the two songs are removed'], 'P1', '%manage_act, %delete');
r('manage_failed', s, ['My AI Music › Generated with a failed task'], ['Tap 「Manage」', 'Tick the failed songs', 'Tap the trash icon and tap 「Delete」'], ['Step 2: failed songs can be ticked', 'Step 3: the failed songs are removed'], 'P2', '%failed_delete', `${PM} Record whether the share icon is enabled for a failed song.`);
r('manage_fav', s, ['Two favorite songs', '「Favorite」 tab open'], ['Tap 「Manage」', 'Tap 「Select All」', 'Tap 「Cancel」'], ['Step 1: the 「Generated」 tab and the sort icon are dimmed', 'Step 2: both songs are ticked and the bar reads 「2 songs selected」', 'Step 3: the page is as before'], 'P2', '%manage, %manage_all');
r('manage_everything', s, ['An account whose music may all be deleted', 'My AI Music › Generated open'], ['Tap 「Manage」 and 「Select All」', 'Tap the trash icon and tap 「Delete」'], ['The empty state 「No Generated Music」 with 「Generate Now」 is shown'], 'P2', '%manage_act, %my_empty', 'Run last on the account.');

s = 'Copy & Generate';
r('copy', s, [`A finished task made with a description and the tag 「Jazz」, 「Vocal」 on, Male, Japanese, length 01:00, 3 songs`, 'My AI Music › Generated open'], ['Tap 「Copy & Generate」 of that task'],
  ['The generator page opens', 'The description is the same and the tag 「Jazz」 is selected', '「Vocal」 is on with 「Vocal Gender」 Male and 「Language」 Japanese', '「Estimated song length」 reads 「01:00」 and 「Number of song」 reads 「3」', 'The button shows 「15」 and nothing is generated or charged yet'], 'P1', '%copy', 'PM 0826.');
r('copy_ref', s, ['A finished task made with three reference images'], ['Tap 「Copy & Generate」 of that task'], ['Record whether the three images are brought back'], 'P2', '%copy', 'PM 0826 lists description, gender, language, length and number, not the images (Q-21).');
r('copy_replace', s, ['The generator page has other text and settings', 'My AI Music opened from its history icon'], ['Tap 「Copy & Generate」 of a task'], ['The page shows the task’s values only, not a mix with the earlier ones'], 'P2', '%copy');
r('copy_gen', s, ['The generator page as @copy left it', CRED], ['Change 「Number of song」 to 1', 'Tap 「Generate Song」'], ['A new task with one song is made on top', 'The copied task is unchanged'], 'P2', '%copy, %newest', AIGC);
r('copy_old', s, ['Tasks made with an app version before the Lyria 3 page (17.0.0), with tags of Genre, Mood and Theme', 'The app updated to the build under test, same account'], ['Open My AI Music', 'Tap 「Copy & Generate」 of an old task'],
  ['Step 1: the old tasks are listed and play', 'Step 2: the text box holds the old tags as text and those tags are selected', '「Vocal」 is off, the length reads 「01:30」 and the number of songs reads 「2」', 'With 「Vocal」 turned on, 「Vocal Gender」 reads 「Female」'], 'P1', '%compat', `${PM} PM gives 「Language: Auto」, which the menu does not have (Q-6): record the value shown. Make the old tasks on 17.0.0 before updating.`);

// ---------------------------------------------------------------- Failures
s = 'Failed generation';
r('fail', s, [FRESH, 'A test description that the content check refuses (fixture from RD)', '2 songs', CRED], ['Read the balance', 'Tap 「Generate Song」', 'Open My AI Music and wait', 'Tap 「View Details」', 'Tap 「OK」', 'Read Mine › Credits › Details'],
  ['Step 3: the group reads the date and 「- Failed」, the failed songs show a warning icon and 「View Details」, with no heart, add or ⋮', 'Step 4: a dialog 「Try Different Content」 reads 「We couldn\'t generate your music as your content may violate our Terms of Service. The credits have been refunded. Revise your prompt or use a different reference image and then try again.」 with 「OK」', 'Step 5: the dialog closes', 'Step 6: the credits of the failed songs were returned'], 'P1', '%failed, %failed_dialog, %refund', `A refund can come hours later: read the ledger again before filing (KP-007). ${AIGC}`);
r('fail_info', s, ['A failed task in My AI Music'], ['Tap ⓘ next to 「- Failed」'], ['Record what opens'], 'P3', '%failed', 'The Design draws ⓘ without its content (Q-16).');
r('fail_song', s, [FRESH, 'A description that asks for the melody and words of a well-known published song by its title', '1 song', CRED], ['Tap 「Generate Song」', 'Open My AI Music and wait', 'Tap 「View Details」 when it failed'], ['The song is refused with 「Try Different Content」', 'The credits are returned'], 'P2', '%moderation, %refund', `${PM} When a new, different song is made instead, record it as a doubt for PM. ${AIGC}`);
r('fail_text', s, [FRESH, 'A description with words the content check refuses as unsafe (fixture from RD)', '1 song', CRED], ['Tap 「Generate Song」', 'Open My AI Music and wait', 'Tap 「View Details」'], ['The song is refused with 「Try Different Content」', 'The credits are returned'], 'P2', '%moderation, %refund', `${PM} Needs the RD fixture, else Blocked (test-data). ${AIGC}`);
r('fail_image', s, [FRESH, TEXT, 'A reference image showing a well-known copyrighted character', '1 song', CRED], ['Tap 「Generate Song」', 'Open My AI Music and wait', 'Tap 「View Details」 when it failed'], ['The song is refused with 「Try Different Content」', 'The credits are returned'], 'P2', '%moderation, %refund', `${PM} When a song is made instead, record it as a doubt for PM. ${AIGC}`);
r('fail_image_nsfw', s, [FRESH, TEXT, 'A reference image the content check refuses as unsafe (fixture from RD)', '1 song', CRED], ['Tap 「Generate Song」', 'Open My AI Music and wait', 'Tap 「View Details」'], ['The song is refused with 「Try Different Content」', 'The credits are returned'], 'P2', '%moderation, %refund', `${PM} Needs the RD fixture, else Blocked (test-data). ${AIGC}`);
r('fail_part', s, ['A task of six songs of which some failed'], ['Look at the group', 'Play a finished song of it', 'Read Mine › Credits › Details'],
  ['Step 1: failed songs show the warning icon and 「View Details」, finished songs of the same task show play, heart, add and ⋮', 'Step 2: it plays', 'Step 3: only the finished songs were paid for'], 'P2', '%failed_part, %refund', 'Seen only when a task fails in part: Blocked (test-data) otherwise.');
r('fail_retry', s, ['@fail just done, its dialog closed'], ['Tap ‹ to the generator page', 'Change the description to an allowed one', 'Tap 「Generate Song」'], ['A new task is made and finishes', 'The failed task stays in the list'], 'P2', '%failed, %gen', AIGC);

// ---------------------------------------------------------------- Landscape
s = 'Landscape';
const LS = 'Phone turned to landscape with auto-rotate on';
r('l_form', s, [LS, FRESH], ['Look at the page', 'Scroll to the end'],
  ['Step 1: the top bar shows ‹, the title 「AI Music Generator」, the credit pill and the history icon', 'Step 1: 「Generate Song」 with 「Charge 5 credits per song」 stays at the bottom over the page', 'Step 2: the text box, tags, reference images and settings can all be reached and none is covered by the button'], 'P1', '%land_form');
r('l_text', s, [LS, FRESH], ['Tap the text box and type a text longer than the box', 'Close the keyboard', 'Tap the expand icon and close the larger view'], ['Step 1: the typed text can be read while the keyboard is open', 'Step 2: the text and its count are shown with the expand icon', 'Step 2: 「Generate Song」 is enabled', 'Step 3: the whole text is shown in the larger view'], 'P1', '%land_form, %land_text', 'The landscape frame with text draws the button grey (Q-24): enabled is expected, as in portrait.');
r('l_tags', s, [LS, FRESH], ['Tap 「Genre」', 'Swipe the tags left to the end', 'Tap a tag', 'Repeat with 「Mood」 and 「Theme」'], ['Step 1: the tags are one row that scrolls sideways', 'Step 2: every tag of the CMS list can be reached', 'Step 3: the tag is added to the text and shown as selected'], 'P1', '%land_tags');
r('l_ref', s, [LS, FRESH, PHOTOS], ['Tap the reference image box', 'Pick ten photos and tap 「Next」', 'Swipe the thumbnails', 'Remove one'], ['Step 1: Add Media opens in landscape', 'Step 2: the heading reads 「(10/10)」 with the line 「Shapes your music’s style and mood.」', 'Step 3: all thumbnails can be reached', 'Step 4: the heading reads 「(9/10)」'], 'P2', '%land_form, %ref_show');
r('l_vocal', s, [LS, FRESH], ['Turn 「Vocal」 on', 'Open 「Vocal Gender」 and choose 「Male」', 'Open 「Language」, scroll it to the end and choose the last language', 'Tap both ⓘ'], ['Steps 2 and 3: the menus open fully inside the screen and scroll', 'Step 3: the field shows the chosen language', 'Step 4: each bubble is shown whole'], 'P2', '%land_form, %gender, %lang_menu');
r('l_sliders', s, [LS, FRESH], ['Drag both sliders to their ends'], ['The values and the price follow as in portrait: 00:10 to 03:00, 1 to 6 songs, 5 to 30 credits'], 'P2', '%land_form, %length, %count');
r('l_gen', s, [LS, PAGE, TEXT, '1 song', CRED], ['Tap 「Generate Song」', 'Tap 「Go to My AI Music」'], ['Step 1: the whole progress dialog fits the screen with both buttons', 'Step 2: My AI Music opens in landscape with the new task on top'], 'P1', '%land_gen', `No landscape frame draws the dialog. ${AIGC}`);
r('l_rotate', s, [PAGE, TEXT, 'Two tags, two reference images, 「Vocal」 on, Male, French, 00:45, 3 songs'], ['Turn the phone to landscape', 'Turn it back to portrait'], ['After each turn every input is kept', 'The page is drawn for that direction with nothing cut off'], 'P1', '%land_rotate');
r('l_rotate_gen', s, [PAGE, TEXT, '1 song', CRED], ['Tap 「Generate Song」', 'Turn the phone while the progress dialog is open', 'Turn it back'], ['The dialog stays with its percentage', 'Only one task is made and charged'], 'P2', '%land_rotate, %charge', AIGC);
r('l_empty', s, [LS, 'An account with no generated music'], ['Open My AI Music', 'Look at the 「Favorite」 tab', 'Return to 「Generated」 and tap 「Generate Now」'], ['Step 1: the picture, 「No Generated Music」, its line and 「Generate Now」 are all visible', 'Step 2: the empty text of 「Favorite」 is visible', 'Step 3: the generator page opens in landscape'], 'P3', '%land_my, %my_empty');
r('l_my', s, [LS, DONE], ['Look at the page', 'Play a song and drag the waveform', 'Tap ⋮', 'Close the sheet and scroll to the end'], ['Step 1: the notice is on one line with 「Manage」 at the right', 'Step 1: song names have more room than in portrait and are cut with 「...」 when too long', 'Step 2: the waveform opens under the song and follows the drag', 'Step 3: 「Share」, 「Rename」, 「Delete」 and 「Report」 are all visible'], 'P1', '%land_my');
r('l_states', s, [LS, 'My AI Music with a generating, a finished and a failed task'], ['Look at each task', 'Tap 「View Details」 of the failed one'], ['Step 1: the generating task is dimmed with 「- Generating...」, the failed one shows 「- Failed」, warning icons and 「View Details」', 'Step 2: the dialog 「Try Different Content」 fits the screen with 「OK」'], 'P2', '%land_my, %failed_dialog', 'The landscape frame dims 「Manage」 while a task is generating, portrait does not (Q-13): record it.');
r('l_manage', s, [LS, DONE], ['Tap 「Manage」 and tick one song', 'Tap 「Select All」', 'Tap 「Cancel」'], ['Step 1: 「Select All」 and 「Cancel」 are at the right, each song has a checkbox', 'Step 1: the bottom bar with trash and share reads 「1 song selected」', 'Step 2: all songs are ticked and the last one is not covered by the bar', 'Step 3: the page is as before'], 'P1', '%land_manage', 'The landscape frame reads 「1 Image Selected」, a wrong word for songs: the portrait text is expected (Q-13).');
r('l_sort', s, [LS, 'Two or more favorite songs', '「Favorite」 tab open'], ['Tap the sort icon', 'Select 「Oldest」 and tap ✓', 'Open it again and tap outside the panel'], ['Step 1: the 「Sort By」 panel opens at the right side with its four choices and ✓', 'Step 2: the order changes', 'Step 3: the panel closes'], 'P2', '%land_sort');
r('l_rename', s, [LS, DONE], ['Tap ⋮ › 「Rename」 and type a name', 'Tap 「OK」', 'Tap ⋮ › 「Delete」', 'Tap 「Cancel」'], ['Step 1: the field and both buttons can be used with the keyboard open', 'Step 2: the new name is shown', 'Step 3: the whole dialog is visible'], 'P2', '%land_my, %rename', 'No landscape frame draws these dialogs.');
r('l_demo', s, [LS, 'Demo page not turned off'], ['Open AI Music Generator from the AI Magic tab', 'Tap 「Try It Now」'], ['Step 1: the title, text, video, checkbox and 「Try It Now」 can all be seen or scrolled to', 'Step 2: the generator page opens in landscape'], 'P2', '%land_demo', 'No landscape frame draws the demo page: record it when it stays in portrait.');
r('l_music', s, [LS, 'A project open in the editor'], ['Open Audio › 「Music」 and tap the 「AI Music Generator」 tab', 'Return and tap the search box'], ['Step 1: the tab and its page can be used in landscape', 'Step 2: the notice with 「Try it」 and 「Close」 is whole and not covered by the keyboard'], 'P3', '%land_demo, %e_music, %e_search', 'No landscape frame draws these entries.');

// ---------------------------------------------------------------- Android system Back
s = 'Android system Back';
const back = (k: string, pre: string[], act: string, exp: string[], ref: string, notes = '') => r(k, s, pre, [act], exp, 'P2', ref, notes);
back('b_demo', ['Demo page open from the AI Magic tab'], 'Press system Back', ['The demo page closes to the AI Magic tab'], '%demo_back');
back('b_form', [FRESH], 'Press system Back', ['The page closes to the AI Magic tab, as ‹'], '%leave');
back('b_kbd', [PAGE, 'The keyboard open in the text box'], 'Press system Back', ['Only the keyboard closes and the text stays'], '%text');
back('b_expand', [PAGE, 'The larger text view open'], 'Press system Back', ['The larger view closes and the text is kept'], '%expand');
back('b_menu', [PAGE, 'The 「Language」 menu open'], 'Press system Back', ['Only the menu closes and the language is unchanged'], '%lang_menu');
back('b_media', ['Add Media open from the reference image box, two photos picked'], 'Press system Back', ['Add Media closes to the generator page and no image is added'], '%ref_media');
back('b_progress', ['The progress dialog open during a generation'], 'Press system Back', ['The dialog closes or stays, and the task and its charge stay consistent'], '%progress_cancel', 'Not stated (Q-11): record it.');
back('b_my', ['My AI Music open from the history icon'], 'Press system Back', ['The generator page is shown, as ‹'], '%history');
back('b_more', [DONE, 'The ⋮ sheet open'], 'Press system Back', ['Only the sheet closes'], '%more');
back('b_rename', [DONE, 'The 「Rename」 dialog open with the keyboard closed'], 'Press system Back', ['The dialog closes and the name is unchanged'], '%rename');
back('b_delete', [DONE, 'The 「Permanently Delete」 dialog open'], 'Press system Back', ['The dialog closes and nothing is deleted'], '%delete');
back('b_fail', ['The 「Try Different Content」 dialog open'], 'Press system Back', ['The dialog closes to My AI Music'], '%failed_dialog');
back('b_manage', [DONE, '「Manage」 on with one song ticked'], 'Press system Back', ['The page leaves the selecting state and stays on My AI Music'], '%manage', 'Not stated: record it when Back leaves the whole page.');
back('b_sort', ['The 「Sort By」 panel open on 「Favorite」'], 'Press system Back', ['Only the panel closes and the order is unchanged'], '%sort');
back('b_search', ['Search Music open with the notice and the keyboard'], 'Press system Back twice', ['The keyboard closes first', 'The 「Music」 page is shown next'], '%e_search');

// ---------------------------------------------------------------- Other entries
const DEMOOFF = 'Demo page already turned off, or 「Try It Now」 tapped when it opens';
const entry = (k: string, sec: string, pre: string[], open: string[], openExp: string, ref: string, notes: string) => {
  r(k, sec, pre, open, [openExp], 'P1', ref, notes);
  r(`${k}_page`, sec, [`Generator page opened by @${k}`], ['Look at the page', 'Type a description, select one tag, add one image and turn 「Vocal」 on', 'Tap the history icon and return'], ['Step 1: the page has every control of the page opened from the AI Magic tab', 'Step 2: each control works and the button turns blue', 'Step 3: My AI Music opens and returns to the same inputs'], 'P2', `${ref}, %form`, 'UI pass from this entry.');
};
entry('audio_entry', 'Entry › Editor › Audio › AI Music Generator', [SIGNED, DEMOOFF, 'A project with one video open, nothing selected'], ['Tap 「Audio」 in the toolbar', 'Tap 「AI Music Generator」'], 'The demo page opens (or the generator page when the demo is turned off)', '%e_audio', 'Toolbar sheet: Global Toolbar › Audio (KP-107). PM draws a credit mark on the button. Q-10.');
r('audio_add', 'Entry › Editor › Audio › AI Music Generator', ['A project with one video open, playhead at 00:03', 'A finished song in My AI Music'], ['Open AI Music Generator from 「Audio」', 'Open My AI Music and tap add on the song', 'Play the project'], ['Step 2: the editor shows the same project with the song on an audio track', 'Step 3: the video and the song play together', 'Undo removes the song'], 'P1', '%add, %e_audio', `${PM} The position (playhead or start) is not stated (Q-23): record it.`);
r('audio_back', 'Entry › Editor › Audio › AI Music Generator', ['Generator page opened by @audio_entry'], ['Tap ‹'], ['The editor shows the project unchanged'], 'P2', '%e_audio, %leave');
entry('magic_entry', 'Entry › Editor › AI Magic › AI Music Generator', [SIGNED, DEMOOFF, 'A project with one video open, nothing selected'], ['Tap 「AI Magic」 in the toolbar', 'Tap 「AI Music Generator」'], 'The demo page opens (or the generator page when the demo is turned off)', '%e_magic', 'Toolbar sheet: Global Toolbar › AI Magic (KP-107). Q-10.');
r('magic_back', 'Entry › Editor › AI Magic › AI Music Generator', ['Generator page opened by @magic_entry'], ['Tap ‹'], ['The editor shows the project unchanged'], 'P2', '%e_magic, %leave');
const ML = 'Entry › Music Library › AI Music Generator';
r('music_hint', ML, [SIGNED, 'Fresh app data, so the hint was never shown', 'A project open in the editor'], ['Open Audio › 「Music」', 'Tap elsewhere on the page', 'Leave the page and open it again'], ['Step 1: a bubble 「Start creating with Lyria 3」 points at the tab 「AI Music Generator」', 'Step 2: the bubble closes'], 'P2', '%e_music_hint', 'How often the bubble comes back is not stated (Q-20): record step 3.');
entry('music_tab', ML, [SIGNED, DEMOOFF, 'The 「Music」 page open from the editor'], ['Swipe the tabs left', 'Tap 「AI Music Generator」'], 'The demo page opens (or the generator page when the demo is turned off)', '%e_music', 'Q-10.');
r('music_back', ML, ['Generator page opened by @music_tab'], ['Tap ‹'], ['The 「Music」 page is shown'], 'P2', '%e_music, %leave', 'KP-086: ‹ returned to the Music library on 17.0.0.');
const SM = 'Entry › Search Music › AI Music Generator';
r('search_note', SM, [SIGNED, 'The 「Music」 page open from the editor'], ['Tap 「Search by keywords」', 'Close the keyboard', 'Tap 「Close」 on the notice', 'Leave the search and open it again'],
  ['Step 1: a notice above the keyboard reads 「Can\'t find the right music? Generate one with Google Lyria 3.」 with 「Close」 and 「Try it」', 'Step 2: the notice stays visible', 'Step 3: the notice closes'], 'P2', '%e_search', 'PM draws ✕ instead of 「Close」: the Design wins. Whether it comes back is not stated (Q-20): record step 4.');
entry('search_try', SM, [SIGNED, DEMOOFF, 'Search Music open with the notice'], ['Tap 「Try it」'], 'The demo page opens (or the generator page when the demo is turned off)', '%e_search', 'Q-10.');
r('search_back', SM, ['Generator page opened by @search_try'], ['Tap ‹'], ['Search Music or the 「Music」 page is shown'], 'P3', '%e_search, %leave', 'Which one is not stated: record it.');

// ---------------------------------------------------------------- Performance
r('perf', 'Performance', [PAGE, TEXT, '「Vocal」 off, length 01:30, 1 song, three reference images', 'Stable network', 'Enough credits for five songs (25)'], ['Tap 「Generate Song」 and take the time until the song can be played', 'Do this five times'], ['The average time until the song is ready is under 5 minutes'], 'P2', '%perf', `KP-140 and KP-141. Record the image upload time of each run too: no limit is set for images. ${AIGC}`);

// ---------------------------------------------------------------- MUI
export const muiLangs: { tag: string; name: string; code: string }[] = JSON.parse(readFileSync('library/pdr/product.json', 'utf8')).mui.languages.filter((l: { tag: string }) => l.tag !== 'ENU');
r('mui_apk', 'MUI', ['The APK of the build under test in `~/.spec-agent-v2/android/apks/<build>/`', '`mui.json` names the string resources of the feature (`android_prefixes`, filled at the first MUI run)'],
  ['Run `node scripts/mui-strings.ts pdr/ai-music-generator --apk <build dir> --out <run dir>/mui`', 'Read every string of `mui-strings.json` in each language against its English'],
  [`Each of the ${muiLangs.length} languages (${muiLangs.map(l => l.tag).join(', ')}) has its own text for every quoted string of this table, the hint of 「Vocal Gender」 and 「Language」, the progress dialog, the empty states and the dialog 「Try Different Content」 included`, 'Placeholders (%d, %1$s) are kept as in English', 'Each translation says what the English says, in that language’s script and regional wording', 'With no translation sheet, a string that only seems off is a translation doubt, not a fail'], 'P2', '%mui; REQ-002', 'MUI, all languages from the APK (no phone, no credits).');
export const DEF: Record<string, string> = { CHT: 'Traditional Chinese', CHS: 'English', JPN: 'Japanese', ESP: 'Spanish', KOR: 'Korean', DEU: 'German', FRA: 'French', ITA: 'Italian', RUS: 'English', PTB: 'Portuguese', NLD: 'Dutch', IND: 'Indonesian', THA: 'Thai', MAY: 'Malay', HIN: 'Hindi', ESM: 'Spanish', ARA: 'English', VIT: 'Vietnamese', PLK: 'Polish', TRK: 'English', FAR: 'Persian', HEB: 'Hebrew', SVE: 'English', DAN: 'English', NOR: 'English', UKR: 'Ukrainian' };
for (const l of muiLangs) r(`mui_${l.tag.toLowerCase()}`, 'MUI', [`PowerDirector signed in, app language ${l.name} (launch --lang ${l.code})`, 'Finished and failed tasks already in My AI Music (no new generation)', 'Restore English after the language block'],
  ['Walk the demo page, the generator page (each tag box, reference images, 「Vocal」 on with both menus and both hints), My AI Music (both tabs, ⋮, Rename, Delete, Manage, Sort By, View Details), the Music page bubble and the Search Music notice', 'Turn the phone to landscape on the generator page and on My AI Music', 'Read the texts and take one screenshot per screen'],
  [`With 「Vocal」 just turned on, the 「Language」 field shows ${DEF[l.tag]} (in the app’s language)`, 'No string is cut off, clipped, overlapping or pushing a control out of its box', 'Checked with care: 「Generate Song」 with its price, the 「Manage」 bar 「Select All」 and 「Cancel」, 「View Details」, 「Copy & Generate」, both hints and the Search Music notice', 'The tag names are CMS text: their language is recorded, and a selected tag still matches the text it added', ...(['ARA', 'FAR', 'HEB'].includes(l.tag) ? ['The layout keeps the English order, and only the text inside a label runs right to left (KP-151)'] : [])], 'P3', '%mui_cut, %lang_default', `MUI ${l.tag}. Truncation walk: translations from the APK row.${l.tag === 'CHS' ? ' The PM list writes CHT but 「Chinese」 in words (Q-1): record what the field shows.' : ''}`);
