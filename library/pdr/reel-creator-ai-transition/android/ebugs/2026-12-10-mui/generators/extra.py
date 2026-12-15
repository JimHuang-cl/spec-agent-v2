# DAN / NOR / UKR entries (MUI-HEB-UKR, walked after the rest was drafted); exec'd by build.py.
def dan(n):
    per_lang(n, 'DAN', 'English title case on the failed-task dialog and the template names', 'English title case on the failed-task dialog and template names',
             recent_steps('DAN') + ['Tap 「Se detaljer」 on the failed task', 'Check the dialog title', 'Tap 「Godkend」', 'Tap the system Back key',
                                    'Tap the system Back key', 'Tap 「Hjem」 on the bottom bar', 'Tap 「Filmiske reels」 on the Launcher',
                                    'Tap the first template of the 「Overgange」 row', 'Check the template name'],
             'The dialog title reads 「Prøv Andet Indhold」 and the template names 「Selfie Rystelse」 / 「Gående Forskydning」, keeping the English capitals; Danish writes titles and names in sentence case (「Send tilbagemelding」, 「Filmiske reels」 on the same screens).',
             '摘要：丹麥文對話框標題與模板名稱沿用英文的標題大小寫。',
             '「Prøv andet indhold」, 「Selfie-rystelse」, 「Gående forskydning」', '摘要：應改為句首大寫。', 'recent',
             [img('TC-119-failed-details.png', f'rcat{n}_dan_dialog_title_case'), img('TC-119-tplpreview.png', f'rcat{n}_dan_template_name_case')],
             'TD-35 (new in this segment; the template names are CMS text).', sev='S4', td='TD-35')
EXTRA['DAN'] = dan

def nor(n):
    per_lang(n, 'NOR', 'English title case on the failed-task dialog and the template names', 'English title case on the failed-task dialog and template names',
             recent_steps('NOR') + ['Tap 「Vis detaljer」 on the failed task', 'Check the dialog title', 'Tap 「OK」', 'Tap the system Back key',
                                    'Tap the system Back key', 'Tap 「Hjem」 on the bottom bar', 'Tap 「Filmatiske reels」 on the Launcher',
                                    'Tap the first template of the 「Overganger」 row', 'Check the template name'],
             'The dialog title reads 「Prøv Annet Innhold」 and the template names 「Selfie Rystelse」 / 「Gående Forskyvning」, keeping the English capitals; Norwegian writes titles and names in sentence case (「Send tilbakemelding」, 「Filmatiske reels」 on the same screens).',
             '摘要：挪威文對話框標題與模板名稱沿用英文的標題大小寫。',
             '「Prøv annet innhold」, 「Selfie-rystelse」, 「Gående forskyvning」', '摘要：應改為句首大寫。', 'recent',
             [img('TC-120-failed-details.png', f'rcat{n}_nor_dialog_title_case'), img('TC-120-tplpreview.png', f'rcat{n}_nor_template_name_case')],
             'TD-36 (new in this segment; the template names are CMS text).', sev='S4', td='TD-36')
EXTRA['NOR'] = nor

def ukr(n):
    per_lang(n, 'UKR', 'the 「?」 sheet calls the feature 「створювач кінематографічних роликів」 (lower case), the pages 「Кінематографічні рилси」', 'feature name differs between screens',
             ['Tap 「Кінематичні рилси」 on the Launcher', 'Tap 「?」 at the top right', 'Check the sheet title',
              'Tap ✕', 'Tap the history icon at the top right', 'Check the page title'],
             ('The Launcher reads 「Кінематичні рилси」, Recent Task, My Artwork and Send Feedback 「Кінематографічні рилси」, and the '
              'What is Reel Creator? title 「Що таке створювач кінематографічних роликів?」, a third name that starts lower-case and says '
              '「роликів」 where the others say 「рилси」.'),
             '摘要：烏克蘭文同一功能有三種名稱，其中一個以小寫開頭。',
             'One name on every screen, e.g. 「Створювач рилсів」 (「Що таке Створювач рилсів?」).', '摘要：功能名稱應統一。', 'entry',
             [img('TC-121-recenttask.png', f'rcat{n}_ukr_page_title'),
              img('TC-121-demo.png', f'rcat{n}_ukr_sheet_title')],
             'TD-5 (the completion notice, not reached on Stage, adds 「Cinematic Reel Creator」 in English). The Launcher form 「Кінематичні рилси」 is not the APK\'s menu_cine_story (「Кінематографічні рилси」), so it likely comes from the CMS (KP-184); a shorter Launcher name alone is not raised (DRA262611P0402, NAB).', td='TD-5')
EXTRA['UKR'] = ukr
