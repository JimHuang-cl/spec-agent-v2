#!/usr/bin/env python3
# Builds the MUI eBug drafts of Reel Creator — AI Transition (Android), run runs/2026-12-10-mui, 17.0.0 (2612041).
# Usage: python3 generators/build.py   (from anywhere; paths are resolved from this file)
# Writes 20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0.md and its _images/ folder (frames copied from the
# run's screenshots as JPEG; boxed afterwards by make_filing_sheets.py with ../boxes.json).
# The step labels (bottom tab, My Artwork, row name, View, Launcher shortcut) are read from each walk's own texts, so
# the Repro steps quote what that language's screen shows.
import json, os, shutil
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BATCH = os.path.dirname(HERE)
ROOT = BATCH
while not os.path.exists(os.path.join(ROOT, 'scripts', 'ebug-review.ts')):
    ROOT = os.path.dirname(ROOT)
RUN = os.path.join(ROOT, 'library/pdr/reel-creator-ai-transition/android/runs/2026-12-10-mui')
R1 = os.path.join(ROOT, 'library/pdr/reel-creator-ai-transition/android/runs/2026-12-04-r1-full')
SS = os.path.join(RUN, 'screenshots')
NAME = '20261210_eBug_drafts_Reel-Creator-AI-Transition-MUI_17.0.0'
IMG = os.path.join(BATCH, NAME + '_images')
V = '17.0.0'

LANG = {  # case: (tag, name, code)
    96: ('CHT', 'Traditional Chinese', 'zh-Hant-TW'), 97: ('CHS', 'Simplified Chinese', 'zh-Hans-CN'),
    98: ('JPN', 'Japanese', 'ja-JP'), 99: ('ESP', 'Spanish', 'es-ES'), 100: ('KOR', 'Korean', 'ko-KR'),
    101: ('DEU', 'German', 'de-DE'), 102: ('FRA', 'French', 'fr-FR'), 103: ('ITA', 'Italian', 'it-IT'),
    104: ('RUS', 'Russian', 'ru-RU'), 105: ('PTB', 'Portuguese (Brazil)', 'pt-BR'), 106: ('NLD', 'Dutch', 'nl-NL'),
    107: ('IND', 'Indonesian', 'id-ID'), 108: ('THA', 'Thai', 'th-TH'), 109: ('MAY', 'Malay', 'ms-MY'),
    110: ('HIN', 'Hindi', 'hi-IN'), 111: ('ESM', 'Spanish (Mexico)', 'es-MX'), 112: ('ARA', 'Arabic', 'ar-SA'),
    113: ('VIT', 'Vietnamese', 'vi-VN'), 114: ('PLK', 'Polish', 'pl-PL'), 115: ('TRK', 'Turkish', 'tr-TR'),
    116: ('FAR', 'Persian', 'fa-IR'), 117: ('HEB', 'Hebrew', 'he-IL'), 118: ('SVE', 'Swedish', 'sv-SE'),
    119: ('DAN', 'Danish', 'da-DK'), 120: ('NOR', 'Norwegian Bokmål', 'nb-NO'), 121: ('UKR', 'Ukrainian', 'uk-UA'),
}
CASE = {v[0]: k for k, v in LANG.items()}

def txt(c, screen):
    p = os.path.join(SS, f'TC-{c:03d}-{screen}.txt')
    return [l.strip() for l in open(p, encoding='utf-8').read().splitlines() if l.strip()]

LBL = {}
for line in open(os.path.join(RUN, 'actions.jsonl'), encoding='utf-8'):
    a = json.loads(line)
    if a.get('cmd') == 'lbl' and a.get('el'):
        LBL[int(a['case'][3:])] = a['el']['text']

def labels(c):
    la = txt(c, 'launcher'); ma = txt(c, 'myartwork'); rt = txt(c, 'recenttask')
    view = rt[rt.index('00:04') + 1]
    return dict(tab=la[-4], myart=ma[1], row=ma[5], view=view, launcher=LBL.get(c, ma[5]), title=rt[0])

SPEC = {
    'feedback': ('Reel Creator Design spec, Alternative & Exception board (Send Feedback)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-45278'),
    'home': ('Reel Creator Design spec, Main Flow board (Home: one row per theme, title above each row)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244'),
    'recent': ('Reel Creator Design spec, Main Flow board (Recent Task: title, cloud notice, 失敗 / View Details)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-38244'),
    'entry': ('Reel Creator Design spec, Entry Points board (Launcher shortcut 「Reel Creator」, Demo 「What is Reel Creator?」)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1423-37789'),
    'tpl': ('Reel Creator Design spec, Template Preview board (name, description, info row 「1 Photo」, 「Use」)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1424-36606'),
    'addmedia': ('Reel Creator Design spec, Add Media board (title, panel 「Select … photos (n/max)」, limit and minimum toasts)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1425-37201'),
    'credit': ('Reel Creator Design spec, Alt / Exception board (credits 不足: Generate opens the Credit page)', 'https://www.figma.com/design/w2cTi3WTU9vGDE3laY1H1t/Reel-Creator?node-id=1427-46261'),
}
DEVICE = 'Device: Samsung SM-A5560 (Galaxy A55) / Android 17'

def lang_steps(tag):
    c = CASE[tag]; _, name, code = LANG[c]
    return ['Launch the APP', f"Set PowerDirector's app language to {name} ({code}) in Android's per-app language settings"]

def feedback_steps(tag):
    l = labels(CASE[tag])
    return [f"Tap 「{l['tab']}」 on the bottom bar", f"Tap 「{l['myart']}」", f"Tap the first thumbnail of the 「{l['row']}」 row",
            f"Tap 「{l['view']}」 on the first task", 'Tap the feedback icon at the top right of the result page']

def recent_steps(tag):
    l = labels(CASE[tag])
    return [f"Tap 「{l['tab']}」 on the bottom bar", f"Tap 「{l['myart']}」", f"Tap the first thumbnail of the 「{l['row']}」 row"]

def home_steps(tag):
    return [f"Tap 「{labels(CASE[tag])['launcher']}」 on the Launcher"]

ENTRIES = []

def entry(**k):
    ENTRIES.append(k)

def img(src, name):
    """src: run-relative screenshot name or absolute path; name: slug -> 17.0.0_<slug>.jpg"""
    return (src if os.path.isabs(src) else os.path.join(SS, src), f'{V}_{name}.jpg')

# ---------------------------------------------------------------------------------------------------------------- RD
entry(id='ISS-RCAT-12', cls='UI', sev='S3', owner='RD',
      heading='Reel Creator Home\'s section titles are cut off at the bottom in every language, English included',
      report='TC-096 – TC-098, TC-100 – TC-106, TC-108, TC-110, TC-112 – TC-121 (all 26 walks show it; IND, MAY, ESM only on the emojis); English: R1 rc-home2.png',
      repro='26/26 languages + English',
      qa=('The Home\'s section title (text_theme_name) sits in a 62 px box ([45,258][1035,320] / [45,1021][1035,1083] on the '
          'A55) that is shorter than its line, so everything below the baseline is cut at the same row (y 319) in every '
          'language: the English Home of R1 already loses the tails of 「Trending」 g and 「Recap」 p and the bottom of each '
          'emoji; translated titles lose letters that change the word (DEU 「Übergänge」 reads 「Überaänae」, VIT 「Điện ảnh」 '
          'loses the dot below ệ and reads 「Điên」, ARA 「سينمائي」 reads 「سنمائ」, HIN 「ट्रांज़िशन」 loses the subscript ra, TRK '
          '「Geçişler」 loses its cedillas, HEB 「קולנועי」 loses the tail of ק). Drafted as **one layout bug for every '
          'language, not per-language [MUI] truncation bugs**, because the cause is the box height, not any translation: '
          'it clips in English too and one fix (a taller box or no fixed height) clears all 27 languages; mui.md\'s '
          'one-truncation-bug-per-language rule is for a string too long for its control. Page source shows the text '
          'whole; only the screenshots show it (crops TC-1xx-home-header-crop.png).'),
      short='[AIAgent][UI] Reel Creator: Home section titles are cut off at the bottom in every language',
      steps=['Launch the APP', 'Tap 「Cinematic Reel Creator」 on the Launcher', 'Check the title above each row (「Trending」, 「Year-End Recap」)',
             "Set PowerDirector's app language to German (de-DE) in Android's per-app language settings",
             'Tap 「Reel Creator」 on the Launcher', 'Check the title 「Übergänge」'],
      result=('Every section title is cut off at the bottom of its box: in English the tails of 「g」 (「Trending」) and 「p」 '
              '(「Recap」) and the bottom of each emoji are missing; in other languages letters lose their lower parts '
              '(German 「Übergänge」 reads 「Überaänae」, Vietnamese 「Điện ảnh」 reads 「Điên ảnh」, Arabic 「سينمائي」 reads '
              '「سنمائ」, Hindi 「ट्रांज़िशन」 loses its subscript ra). The same in all 26 languages tested.'),
      result_zh='摘要：Reel Creator 首頁各分區標題的文字框太矮，所有語系（含英文）標題底部都被切掉，部分語系字母因此變成別的字。',
      expect='Each section title shows whole, descenders, marks below the line and emojis included, in English and in every language.',
      expect_zh='摘要：分區標題應完整顯示（含下伸部、下方符號與 emoji）。',
      spec='home',
      images=[img(os.path.join(R1, 'screenshots/rc-home2.png'), 'rcat12_en_home_titles_cut'),
              img('TC-101-home-header-crop.png', 'rcat12_deu_ubergange_cut'),
              img('TC-113-home-header-crop.png', 'rcat12_vit_dien_anh_cut'),
              img('TC-112-home-header-crop.png', 'rcat12_ara_title_cut'),
              img('TC-110-home-header-crop.png', 'rcat12_hin_title_cut')])

pl = labels(CASE['PLK'])
entry(id='ISS-RCAT-13', cls='UI', sev='S3', owner='RD',
      heading='PLK: the template name 「Przesunięcie podczas chodzenia」 is truncated on the template preview',
      report='TC-114', repro='1/1',
      qa=('Walking Shift\'s Polish name (CMS) is cut on its one line with 「…」 on the template preview; the preview page shows '
          'the same name whole on two lines (TC-114-preview.png). Only the name is new here: the description cut with '
          '「…」 and no 「More」 on the same screen is TC-019\'s defect, DRA262612P0082 (dedupe.txt). No other language cuts '
          'a template name (all 26 walked).'),
      short='[AIAgent][PLK] Reel Creator: 「Przesunięcie podczas chodzenia」 template name is truncated',
      steps=lang_steps('PLK') + [f"Tap 「{pl['launcher']}」 on the Launcher", 'Tap the first template of the 「Przejścia」 row',
                                 'Swipe up four times', 'Check the template name'],
      result='The name shows as 「Przesunięcie podczas chodze…」: 「chodzenia」 is cut off.',
      result_zh='摘要：波蘭文介面中，模板預覽頁的模板名稱被截斷為「Przesunięcie podczas chodze…」。',
      expect='The whole name 「Przesunięcie podczas chodzenia」 shows, as the preview page shows it.',
      expect_zh='摘要：模板名稱應完整顯示。',
      spec='tpl', mui='truncation — PLK',
      images=[img('TC-114-tplpreview-6.png', 'rcat13_plk_name_cut'), img('TC-114-preview.png', 'rcat13_plk_name_whole_on_preview')])

# ----------------------------------------------------------------------------------------------------------- PC-Doc
entry(id='ISS-RCAT-14', cls='UI', sev='S2', owner='PC-Doc',
      heading='Reel Creator\'s own strings are not translated in any language (「Use」, 「Your media」, Add Media titles, counters, toasts)',
      report='TC-095 (APK), seen on every walk TC-096 – TC-121', repro='26/26 languages',
      qa=('mui-strings.ts on the 17.0.0 (2612041) APK: all 18 reel_creator_* string resources have no translation in any '
          'of the 26 languages (468 missing; mui/mui-strings.md); every walk shows them in English. ARA and FAR format the '
          'counts in these English strings with Arabic-Indic / Persian digits (「Select ٦ photos」, 「۶/۶」). Also the What is '
          'Reel Creator? body (cine_story_tutorial_content, TD-1): its English is new but all 26 translations are still the '
          'old one-photo Cinematic Reel text (e.g. DEU 「Fotos in szenisches Video verwandeln.」), i.e. the new English was '
          'translated in no language; grouped here because it is the same set of languages (mui.md §4: a wrong '
          'translation is grouped like a missing one). No translation sheet: the Spec Link is the Design board that draws '
          'the English strings. The same strings are shared with Reel Creator Opus (its MUI run of 2026-12-10): file once.'),
      short='[AIAgent][MUI] Reel Creator: 「Use」, 「Your media」, Add Media titles and toasts are not translated',
      steps=lang_steps('DEU') + ['Tap 「Reel Creator」 on the Launcher', 'Tap 「?」 at the top right', 'Tap ✕',
                                 'Tap the first template of the 「Übergänge」 row', 'Swipe up four times', 'Tap 「Use」',
                                 'Tap one photo', 'Tap 「Weiter」', 'Tap six more photos', 'Tap 「Weiter」',
                                 'Tap ✕ on one photo', 'Check the texts on each screen'],
      result=('These Reel Creator strings stay in English in every language: 「Use」, the type labels 「1 Photo」 / 「N Photos」 / '
              '「N–M Photos」 / 「Photos & Videos」, the Add Media titles 「Select N photos」 / 「Select N–M photos (n/M)」 / '
              '「Select photos & videos」, 「Your media」, 「Language」, the counters 「n/N」 and 「n/N files · Video …」, and the '
              'toasts 「At least N photos are required.」 and 「Up to N photos for this template.」 (18 strings, 26 languages). '
              'The What is Reel Creator? text still says the old feature in every language (German 「Fotos in szenisches '
              'Video verwandeln.」 for 「Pick a template, add your media, and AI turns it into a reel.」).'),
      result_zh='摘要：Reel Creator 自有的 18 個字串在 26 種語系都沒有翻譯（顯示英文），且「What is Reel Creator?」說明文字在所有語系仍是舊功能的翻譯。',
      expect=('Each string shows in the app language, e.g. German 「Verwenden」, 「Deine Medien」, 「6 Fotos auswählen」, '
              '「Mindestens 6 Fotos erforderlich.」, and the What is Reel Creator? text translates 「Pick a template, add '
              'your media, and AI turns it into a reel.」'),
      expect_zh='摘要：所有字串應依介面語系翻譯；說明文字應翻譯新的英文內容。',
      spec='addmedia', mui='translation — all',
      images=[img('TC-101-tplpreview-6.png', 'rcat14_deu_use_6_photos'), img('TC-101-addmedia-panel.png', 'rcat14_deu_select_6_photos'),
              img('TC-098-addmedia-mintoast.png', 'rcat14_jpn_min_toast'), img('TC-100-addmedia-maxtoast.png', 'rcat14_kor_max_toast'),
              img('TC-101-preview.png', 'rcat14_deu_your_media_counter'), img('TC-112-addmedia-panel.png', 'rcat14_ara_select_arabic_digits'),
              img('TC-101-demo.png', 'rcat14_deu_demo_old_text')])

fb_ara = feedback_steps('ARA')
entry(id='ISS-RCAT-15', cls='UI', sev='S3', owner='PC-Doc',
      heading='ARA, TRK: Send Feedback\'s required-field labels show raw 「<font color=…>」 markup',
      report='TC-112, TC-115', repro='2/2 languages',
      qa=('aapt2 on the 2612041 APK: feedback_contact_information_required, feedback_ai_feature_name_label and '
          'feedback_ai_issue_label are styled strings (font;color=#F44056 on the 「*」) in English and the other languages, '
          'but plain strings holding the literal markup in ar and tr (tr\'s third reads 「<font color=\\#F44056\\>*」), so the '
          'tags are printed. Fixed in the translated resources, so PC-Doc. Send Feedback opens from Reel Creator\'s result '
          'page (Design: Alternative & Exception board).'),
      short='[AIAgent][ARA][TRK] Reel Creator: Send Feedback field labels show raw 「<font color=…>」 markup',
      steps=lang_steps('ARA') + fb_ara + ['Check the labels above the fields'],
      result=('The three required-field labels end in raw markup instead of a red 「*」: 「معلومات الاتصال<font color="#F44056">*"<」, '
              '「1. اسم ميزة AI<font color="#F44056">*"<」, 「2. ما المشكلة؟<font color="#F44056">*"<」. Turkish the same: '
              '「İletişim bilgileri<font color="#F44056">*」, 「1. AI Özellik Adı<font color="#F44056">*」, 「2. Sorun nedir?<font color=\\#F44056\\>*」.'),
      result_zh='摘要：阿拉伯文與土耳其文的「傳送意見回饋」頁，三個必填欄位標籤直接顯示 <font color> 原始碼，而不是紅色星號。',
      expect='Each label ends in a red 「*」 with no markup, as in English and the other languages.',
      expect_zh='摘要：標籤應只顯示紅色星號，不應出現原始碼。',
      spec='feedback', mui='translation — ARA, TRK',
      images=[img('TC-112-feedback.png', 'rcat15_ara_feedback_markup'), img('TC-115-feedback.png', 'rcat15_trk_feedback_markup')])

AST = ['PLK', 'FAR', 'HEB', 'SVE', 'DAN', 'NOR', 'UKR']
entry(id='ISS-RCAT-16', cls='UI', sev='S4', owner='PC-Doc',
      heading='PLK, FAR, HEB, SVE, DAN, NOR, UKR: Send Feedback\'s required-field asterisks are white, not red',
      report='TC-114, TC-116 – TC-121', repro='7/7 languages',
      qa=('Same three resources as ISS-RCAT-15: in pl, fa, iw, sv, da, nb and uk the styled string keeps a font span on the '
          '「*」 but without the colour (aapt2: 「font:19,19」 where English has 「font;color=#F44056:18,18」), so the asterisk is '
          'drawn in the label\'s white. Every other language walked (CHT … ESM, VIT) shows it red. A different symptom and '
          'set of languages from ISS-RCAT-15, so its own bug.'),
      short='[AIAgent][PLK][FAR][HEB][SVE][DAN][NOR][UKR] Reel Creator: Send Feedback 「*」 is white, not red',
      steps=lang_steps('SVE') + feedback_steps('SVE') + ['Check the 「*」 after 「Kontaktuppgifter」, 「1. Namn på AI-funktionen」 and 「2. Vad är problemet?」'],
      result='The 「*」 of the three required fields is white like the label, in Polish, Persian, Hebrew, Swedish, Danish, Norwegian and Ukrainian.',
      result_zh='摘要：在這 7 種語系中，必填欄位的星號為白色，不是紅色。',
      expect='The 「*」 is red (#F44056), as in English and the other languages.',
      expect_zh='摘要：必填星號應為紅色。',
      spec='feedback', mui='translation — ' + ', '.join(AST),
      images=[img('TC-118-feedback.png', 'rcat16_sve_white_asterisk'), img('TC-117-feedback.png', 'rcat16_heb_white_asterisk'),
              img('TC-114-feedback.png', 'rcat16_plk_white_asterisk'), img('TC-096-feedback.png', 'rcat16_cht_red_asterisk_reference')])

# --------------------------------------------------- per language: strings left in English and better translations
def per_lang(num, tag, heading, short, steps, result, result_zh, expect, expect_zh, spec, images, qa, sev='S3', td=''):
    c = CASE[tag]
    entry(id=f'ISS-RCAT-{num}', cls='UI', sev=sev, owner='PC-Doc', heading=f'{tag}: {heading}',
          report=f'TC-{c:03d}' + (f' ({td})' if td else ''), repro='1/1',
          qa=qa, short=f'[AIAgent][{tag}] Reel Creator: {short}', steps=lang_steps(tag) + steps, result=result,
          result_zh=result_zh, expect=expect, expect_zh=expect_zh, spec=spec, mui=f'translation — {tag}', images=images)

PER = []  # (tag, builder) — filled below, numbered in mui.json order after ISS-RCAT-16

def chs(n):
    per_lang(n, 'CHS', 'Send Feedback mixes 「你」 and 「您」 on one page', 'Send Feedback mixes 「你」 and 「您」',
             feedback_steps('CHS') + ['Check the field labels, placeholders and the consent line'],
             '字段与提示文字用「你」（「请描述你的问题，然后逐步向我们说明你所做的操作。」「3. 你使用了什么叙述文字？」），同一页的同意说明与离开对话框却用「您」（「提交即表示您同意…」「您确定要离开吗？」）. The page addresses the user two ways.',
             '摘要：簡體中文「发送反馈」頁同時使用「你」與「您」。',
             'One form of address on the page, 「您」 as on the consent line: 「请描述您的问题，并逐步说明您当时的操作。」, 「3. 您使用了什么叙述文字？」, 「例如：在此粘贴您使用的完整提示文字或原文……」',
             '摘要：同一頁應統一使用「您」。', 'feedback', [img('TC-097-feedback.png', f'rcat{n}_chs_feedback_ni_nin')],
             'TD-17. CHT uses 「您」 throughout the same page.', td='TD-17')

def esp(n):
    per_lang(n, 'ESP', 'Send Feedback and the Recent Task notice switch between tú and usted', 'Send Feedback and Recent Task switch between tú and usted',
             recent_steps('ESP') + ['Check the notice under the title', f"Tap 「{labels(CASE['ESP'])['view']}」 on the first task",
                                    'Tap the feedback icon at the top right of the result page', 'Check the placeholders and the consent line',
                                    'Tap the system Back key', 'Check the dialog text'],
             ('Reel Creator speaks tú (「Describe tu problema…」, 「¿Qué indicación usaste?」, 「Elige」, 「Te avisaremos」) but these '
              'strings use usted: Recent Task 「… Descargue aquellas que desee guardar en el almacenamiento local.」, the consent line '
              '「Al enviar, usted acepta enviarnos sus comentarios … y usted acepta nuestra Política de privacidad.」 (「usted acepta」 '
              'twice) and the leave dialog 「¿Seguro que desea salir?」.'),
             '摘要：西班牙文介面在同一流程中混用 tú 與 usted（雲端通知、同意說明、離開對話框）。',
             ('tú throughout: 「… Descarga las que quieras guardar en el almacenamiento local.」, 「Al enviar, aceptas enviarnos tus '
              'comentarios, la información del sistema y tu dirección de correo electrónico a CyberLink Corp, y aceptas nuestra '
              'Política de privacidad.」, 「¿Seguro que quieres salir? Se perderán todos los cambios.」'),
             '摘要：應統一使用 tú。', 'feedback',
             [img('TC-099-recenttask.png', f'rcat{n}_esp_notice_usted'), img('TC-099-feedback.png', f'rcat{n}_esp_feedback_usted'),
              img('TC-099-feedback-leave.png', f'rcat{n}_esp_leave_usted')],
             'TD-15, TD-18.', td='TD-15, TD-18')

def kor(n):
    l = labels(CASE['KOR'])
    per_lang(n, 'KOR', 'the 「?」 sheet calls the feature 「시네마 릴 크리에이터」, its pages 「시네마틱 릴 크리에이터」', 'feature name differs between the 「?」 sheet and its pages',
             [f"Tap 「{l['launcher']}」 on the Launcher", 'Tap 「?」 at the top right', 'Check the sheet title',
              'Tap ✕', 'Tap the history icon at the top right', 'Check the page title'],
             'The What is Reel Creator? title reads 「시네마 릴 크리에이터란 무엇인가요?」 while the page title and My Artwork read 「시네마틱 릴 크리에이터」: one feature, two names.',
             '摘要：韓文介面同一功能有兩種名稱（시네마 / 시네마틱）。',
             'One name on every screen (「릴 크리에이터」, or 「시네마틱 릴 크리에이터」 if the long name stays).',
             '摘要：功能名稱應統一。', 'entry',
             [img('TC-100-demo.png', f'rcat{n}_kor_sheet_title'), img('TC-100-recenttask.png', f'rcat{n}_kor_page_title')],
             'TD-3. Whether the name keeps 「Cinematic」 at all is TD-2 (your call on the review page); the two forms differ either way.', td='TD-3')

def deu(n):
    per_lang(n, 'DEU', 'the feature is 「Reel Creator」 on the Launcher but 「Reel-Creator」 on its sheet', 'feature name 「Reel-Creator」 vs 「Reel Creator」',
             ['Tap 「Reel Creator」 on the Launcher', 'Tap 「?」 at the top right', 'Check the sheet title'],
             'The sheet title reads 「Was ist Reel-Creator?」 (hyphenated) while the Launcher, My Artwork and the page title read 「Reel Creator」.',
             '摘要：德文介面功能名稱一處有連字號、其他處沒有。',
             '「Was ist Reel Creator?」: one spelling of the name everywhere.', '摘要：名稱拼寫應一致。', 'entry',
             [img('TC-101-demo.png', f'rcat{n}_deu_reel_hyphen')], 'TD-7 (the completion notice uses the hyphen too; not reached on Stage).', sev='S4', td='TD-7')

def fra(n):
    per_lang(n, 'FRA', 'three wrong strings: sheet title without article, 「abonnement automobile」, field 3 without 「3.」', 'sheet title, Auto Pass banner and Feedback field 3 are mistranslated',
             ['Tap 「Créateur de Reels」 on the Launcher', 'Tap 「?」 at the top right', 'Check the sheet title', 'Tap ✕',
              'Tap the credit pill at the top right', 'Check the banner above the Auto Pass card', 'Tap the system Back key',
              'Tap the system Back key'] + feedback_steps('FRA') + ['Check the third field label'],
             ('Sheet title 「Qu\'est-ce que Créateur de Reels ?」 has no article; the credit page\'s Auto Pass banner reads 「Réduction '
              'annuelle pour l\'abonnement automobile」 (a car subscription); on Send Feedback the third field reads 「Quel prompt '
              'avez-vous utilisé ?」 without its number while fields 1 and 2 keep 「1.」 and 「2.」.'),
             '摘要：法文介面三處翻譯有誤（缺冠詞、Auto 譯成「汽車」、第 3 欄缺編號）。',
             '「Qu\'est-ce que le Créateur de Reels ?」; 「Réduction sur le pass annuel à renouvellement automatique」; 「3. Quel prompt avez-vous utilisé ?」',
             '摘要：應修正為建議譯文。', 'credit',
             [img('TC-102-demo.png', f'rcat{n}_fra_sheet_title'), img('TC-102-creditpage.png', f'rcat{n}_fra_auto_pass_automobile'),
              img('TC-102-feedback.png', f'rcat{n}_fra_field3_number')],
             'TD-19, TD-20, TD-21. TD-20 is a shared credit-page string (Generate below the price opens it). Send Feedback is reached from the result page as in ISS-RCAT-15.', td='TD-19, TD-20, TD-21')

def ita(n):
    per_lang(n, 'ITA', 'the feature is 「Creatore di Reels」 on its 「?」 sheet but 「Creatore di Reel Cinematografici」 on its pages', 'feature name differs between screens',
             ['Tap 「Creatore di Reels」 on the Launcher', 'Tap 「?」 at the top right', 'Check the sheet title',
              'Tap ✕', 'Tap the history icon at the top right', 'Check the page title'],
             'The Launcher and sheet read 「Creatore di Reels」 (with an English plural 「Reels」), the page title and My Artwork 「Creatore di Reel Cinematografici」.',
             '摘要：義大利文介面同一功能有兩種名稱，且使用英文複數 Reels。',
             '「Creatore di Reel」 on every screen.', '摘要：功能名稱應統一。', 'entry',
             [img('TC-103-recenttask.png', f'rcat{n}_ita_page_title'),
              img('TC-103-demo.png', f'rcat{n}_ita_sheet_title')], 'TD-4. The Launcher\'s shorter name alone would not be raised (DRA262611P0402, NAB: shorter Launcher names avoid truncation); here the 「?」 sheet and the page title, two screens in a row, disagree.', td='TD-4')

def rus(n):
    per_lang(n, 'RUS', 'English title case in Feedback field 3 and the template names; 「Выберите」 on a button', 'title case and imperative 「Выберите」',
             recent_steps('RUS') + ['Check the button at the top right', f"Tap 「{labels(CASE['RUS'])['view']}」 on the first task",
                                    'Tap the feedback icon at the top right of the result page', 'Check the third field label'],
             ('Field 3 reads 「3. Какую Подсказку вы использовали?」 (capital П mid-sentence); the template names are 「Встряхивание '
              'Селфи」 and 「Сдвиг При Ходьбе」 (title case, CMS); the Recent Task button reads 「Выберите」 (imperative) where '
              'Russian buttons take the infinitive.'),
             '摘要：俄文介面沿用英文標題大小寫，且按鈕用祈使句。',
             '「3. Какую подсказку вы использовали?」, 「Встряхивание селфи」, 「Сдвиг при ходьбе」, 「Выбрать」',
             '摘要：應改為句首大寫與不定式。', 'feedback',
             [img('TC-104-feedback.png', f'rcat{n}_rus_field3_case'), img('TC-104-recenttask.png', f'rcat{n}_rus_select_imperative'),
              img('TC-104-tplpreview.png', f'rcat{n}_rus_template_name_case')], 'TD-22 (the template names are CMS text).', td='TD-22')

def nld(n):
    per_lang(n, 'NLD', 'English title case on the failed-task dialog, the 「View Details」 pill and Send Feedback\'s title', 'English title case in three strings',
             recent_steps('NLD') + ['Check the pill of the fourth task', 'Tap 「Details Bekijken」', 'Check the dialog title', 'Tap 「OK」',
                                    f"Tap 「{labels(CASE['NLD'])['view']}」 on the first task", 'Tap the feedback icon at the top right of the result page', 'Check the page title'],
             '「Probeer Andere Inhoud」, 「Details Bekijken」 and 「Feedback Verzenden」 keep the English capitals; Dutch writes titles and buttons in sentence case, as 「Mijn creaties」 and 「Meer weergeven」 on the same screens do.',
             '摘要：荷蘭文介面三處沿用英文的標題大小寫。',
             '「Probeer andere inhoud」, 「Details bekijken」, 「Feedback verzenden」', '摘要：應改為句首大寫。', 'recent',
             [img('TC-106-recenttask.png', f'rcat{n}_nld_details_pill'), img('TC-106-failed-details.png', f'rcat{n}_nld_dialog_title'),
              img('TC-106-feedback.png', f'rcat{n}_nld_feedback_title')], 'TD-23.', sev='S4', td='TD-23')

def ind(n):
    per_lang(n, 'IND', 'Send Feedback is titled 「Layanan Pelanggan」 and field 3 reads 「Prom」', 'Send Feedback title and field 3 are wrong',
             feedback_steps('IND') + ['Check the page title and the third field label'],
             'The page title reads 「Layanan Pelanggan」 (Customer Service), not Send Feedback; field 3 reads 「3. Prom apa yang Anda gunakan?」, a cut spelling of 「prompt」 (the placeholder below writes 「prompt」).',
             '摘要：印尼文「傳送意見回饋」頁標題譯成「客服」，第 3 欄「prompt」拼成「Prom」。',
             '「Kirim Masukan」; 「3. Prompt apa yang Anda gunakan?」', '摘要：應修正標題與拼字。', 'feedback',
             [img('TC-107-feedback.png', f'rcat{n}_ind_title_prom')], 'TD-24, TD-25.', td='TD-24, TD-25')

def tha(n):
    per_lang(n, 'THA', 'Send Feedback\'s 「Order Issues」 tab reads 「problems with sorting」', '「Order Issues」 tab means sorting problems',
             feedback_steps('THA') + ['Check the third tab'],
             'The third tab reads 「ปัญหาเกี่ยวกับเรียงลำดับ」: 「เรียงลำดับ」 is order as in sorting, not a purchase order.',
             '摘要：泰文第三個分頁把「訂單」譯成「排序」。', '「ปัญหาเกี่ยวกับคำสั่งซื้อ」', '摘要：應改為「訂單問題」。', 'feedback',
             [img('TC-108-feedback.png', f'rcat{n}_tha_order_tab')], 'TD-26.', td='TD-26')

def may(n):
    per_lang(n, 'MAY', 'Reel Creator\'s Home titles, template names and descriptions are in English; consent line ends in 「..」', 'Home titles, template names and descriptions are in English',
             ['Tap 「' + labels(CASE['MAY'])['launcher'] + '」 on the Launcher', 'Check the section titles', 'Tap the first template of the 「Transitions」 row',
              'Check the name and description', 'Tap the system Back key', 'Tap the system Back key'] + feedback_steps('MAY') + ['Check the line under 「Serahkan」'],
             ('The Home titles 「Cinematic」 / 「Transitions」, the template names 「Selfie Shake」 / 「Walking Shift」 and their descriptions '
              'show in English, while every other language gets them translated. Also on Send Feedback the consent line ends in a '
              'double full stop: 「… dan anda menerima Dasar Privasi kami..」.'),
             '摘要：馬來文介面 Reel Creator 首頁標題、模板名稱與說明都是英文；同意說明結尾多一個句點。',
             'Malay titles, names and descriptions (as the other 25 languages get), and 「… dan anda menerima Dasar Privasi kami.」',
             '摘要：應提供馬來文內容並修正標點。', 'tpl',
             [img('TC-109-home.png', f'rcat{n}_may_home_english'), img('TC-109-tplpreview.png', f'rcat{n}_may_template_english'),
              img('TC-109-feedback.png', f'rcat{n}_may_consent_double_stop')],
             'The titles, names and descriptions are CMS data (KP-012): the fix is a Malay entry in the CMS, the double stop a resource. TD-27.', td='TD-27')

def esm(n):
    per_lang(n, 'ESM', 'Send Feedback field 1 is in English; usted in the notice and consent line', 'Send Feedback 「1. AI Feature Name」 is in English',
             recent_steps('ESM') + ['Check the notice under the title', f"Tap 「{labels(CASE['ESM'])['view']}」 on the first task",
                                    'Tap the feedback icon at the top right of the result page', 'Check the first field label and the consent line'],
             ('Field 1 reads 「1. AI Feature Name*」 in English (Spanish has 「1. Nombre de la función de IA*」). The consent line '
              '「Al enviar, acepta que sus comentarios…」 and the Recent Task notice 「… Descargue aquellas que desee guardar…」 use '
              'usted while the rest of the page uses tú (「Describe tu problema…」, 「¿Qué prompt usaste?」).'),
             '摘要：墨西哥西文「傳送意見回饋」第 1 欄為英文；同意說明與雲端通知用 usted，其他用 tú。',
             '「1. Nombre de la función de IA*」; tú throughout: 「Al enviar, aceptas que tus comentarios…」, 「… Descarga las que quieras guardar en el almacenamiento local.」',
             '摘要：應翻譯第 1 欄並統一使用 tú。', 'feedback',
             [img('TC-111-feedback.png', f'rcat{n}_esm_field1_english'), img('TC-111-recenttask.png', f'rcat{n}_esm_notice_usted')],
             'es-MX feedback_ai_feature_name_label is the English text (aapt2). TD-15.', td='TD-15')

def ara(n):
    per_lang(n, 'ARA', 'the leave dialog\'s No reads 「لا يوجد」 and the credit expiry line uses the wrong plural', 'leave dialog 「لا يوجد」 and 「٧ يومًا」',
             feedback_steps('ARA') + ['Tap the system Back key', 'Check the dialog buttons', 'Tap 「مغادرة」', 'Tap the system Back key',
                                      'Tap 「الرئيسية」 on the bottom bar', 'Tap 「منشئ الريلز」 on the Launcher', 'Tap the credit pill at the top right',
                                      'Check the line above the Auto Pass card'],
             'The leave dialog\'s left button reads 「لا يوجد」 (there is none) as the answer to 「هل أنت متأكد أنك تريد المغادرة؟」. On the credit page (Generate below the price) the expiry line reads 「ستنتهي خلال ٧ يومًا」: 3–10 take the plural 「أيام」.',
             '摘要：阿拉伯文離開對話框的「否」譯成「沒有」；點數到期說明的複數形式錯誤。',
             '「لا」 (or 「إلغاء」); 「ستنتهي خلال ٧ أيام: ٠ رصيد」 (plural forms by count)', '摘要：應修正為建議譯文。', 'feedback',
             [img('TC-112-feedback-leave.png', f'rcat{n}_ara_leave_no'), img('TC-112-creditpage.png', f'rcat{n}_ara_expiry_plural')],
             'TD-28, TD-29. The raw markup on the same page is ISS-RCAT-15 (ARA and TRK, another set of languages).', td='TD-28, TD-29')

def vit(n):
    per_lang(n, 'VIT', 'Send Feedback\'s consent line is in English; 「Ko」 and 「Mọi」 are not UI wording', 'Send Feedback consent line is in English',
             feedback_steps('VIT') + ['Check the line under 「Gửi」', 'Tap the system Back key', 'Check the dialog buttons', 'Tap 「Thoát」',
                                      'Tap the system Back key', 'Tap 「Trang chủ」 on the bottom bar', 'Tap 「Trình tạo reel điện ảnh」 on the Launcher',
                                      'Tap the first template of the 「Chuyển cảnh」 row', 'Tap 「Use」', 'Check the album tab under 「Ảnh」'],
             ('The consent line under 「Gửi」 is English: 「By submitting, you agree to send your feedback, system info, and e-mail address '
              'to CyberLink Corp. and you accept our Privacy Policy.」. The leave dialog\'s No reads 「Ko」 (chat shorthand) beside '
              '「Thoát」, and Add Media\'s album tab reads 「Mọi」 (a determiner) for All.'),
             '摘要：越南文同意說明為英文；離開對話框「Ko」為口語縮寫；新增媒體「全部」譯成「Mọi」。',
             'A Vietnamese consent line; 「Không」; 「Tất cả」', '摘要：應翻譯同意說明並修正用字。', 'feedback',
             [img('TC-113-feedback.png', f'rcat{n}_vit_consent_english'), img('TC-113-feedback-leave.png', f'rcat{n}_vit_leave_ko'),
              img('TC-113-addmedia-panel.png', f'rcat{n}_vit_all_moi')], 'TD-30, TD-31.', td='TD-30, TD-31')

def plk(n):
    per_lang(n, 'PLK', 'Send Feedback\'s leave dialog asks 「opuścić?」 with no object', 'leave dialog 「Czy na pewno chcesz opuścić?」 is incomplete',
             feedback_steps('PLK') + ['Tap the system Back key', 'Check the dialog text'],
             'The dialog reads 「Czy na pewno chcesz opuścić?」: 「opuścić」 needs an object (leave what?).',
             '摘要：波蘭文離開對話框的句子缺受詞。',
             '「Czy na pewno chcesz wyjść? …」 (or 「opuścić tę stronę?」)', '摘要：應補足句子。', 'feedback',
             [img('TC-114-feedback-leave.png', f'rcat{n}_plk_leave_opuscic')],
             'TD-32. TD-6 (Launcher 「Filmowe rolki」 vs 「Kreator filmowych rolek」) is not filed: RD ruled the shorter Launcher name intentional, to avoid truncation (DRA262611P0402, NAB 2026-12-01, citing DRA262607-0122).', td='TD-32')

def trk(n):
    per_lang(n, 'TRK', 'the leave dialog\'s No reads 「Medya yok」 (no media)', 'leave dialog No reads 「Medya yok」',
             feedback_steps('TRK') + ['Tap the system Back key', 'Check the dialog buttons'],
             'The left button of 「Ayrılmak istediğinizden emin misiniz?」 reads 「Medya yok」 (No media), a text taken from an empty-media string.',
             '摘要：土耳其文離開對話框的「否」顯示為「沒有媒體」。', '「Hayır」', '摘要：應改為「Hayır」。', 'feedback',
             [img('TC-115-feedback-leave.png', f'rcat{n}_trk_leave_medya_yok')], 'TD-33. The raw markup on the same page is ISS-RCAT-15.', td='TD-33')

def sve(n):
    per_lang(n, 'SVE', 'the feature is 「Filmiska reels」 on the Launcher but 「Filmisk reel-skapare」 on its pages', 'feature name differs between screens',
             ['Check the Launcher shortcut 「Filmiska reels」', 'Tap 「Filmiska reels」', 'Tap 「?」 at the top right', 'Check the sheet title',
              'Tap ✕', 'Tap the history icon at the top right', 'Check the page title'],
             'The Launcher reads 「Filmiska reels」 (the output), the sheet, Recent Task and Feedback 「Filmisk reel-skapare」 (the tool); the AI Magic card adds a third, 「Cinematic Reel-skapare」.',
             '摘要：瑞典文同一功能有兩種（含 AI Magic 卡片三種）名稱。',
             'One name on every screen, e.g. 「Reel-skapare」 (or 「Filmisk reel-skapare」 if the long name stays).', '摘要：功能名稱應統一。', 'entry',
             [img('TC-118-launcher.png', f'rcat{n}_sve_launcher_name'), img('TC-118-demo.png', f'rcat{n}_sve_sheet_name')],
             'TD-34 (new in this segment). The AI Magic card name is CMS text (KP-184; the English card is DRA262612P0081).', td='TD-34')

EXTRA = {}  # DAN / NOR / UKR builders, added after their walks (see bottom)
ORDER = [('CHS', chs), ('ESP', esp), ('KOR', kor), ('DEU', deu), ('FRA', fra), ('ITA', ita), ('RUS', rus), ('NLD', nld),
         ('IND', ind), ('THA', tha), ('MAY', may), ('ESM', esm), ('ARA', ara), ('VIT', vit), ('PLK', plk), ('TRK', trk)]

exec(open(os.path.join(HERE, 'extra.py'), encoding='utf-8').read()) if os.path.exists(os.path.join(HERE, 'extra.py')) else None
ORDER += [(t, EXTRA[t]) for t in ('DAN', 'NOR', 'UKR') if t in EXTRA]
for i, (tag, fn) in enumerate(ORDER):
    fn(17 + i)

exec(open(os.path.join(HERE, 'short.py'), encoding='utf-8').read())
# --------------------------------------------------------------------------------------------------------- writing
def build():
    if os.path.exists(IMG): shutil.rmtree(IMG)
    os.makedirs(IMG)
    out = [open(os.path.join(HERE, 'head.md'), encoding='utf-8').read().rstrip() + '\n']
    for n, e in enumerate(ENTRIES, 1):
        folder = f'{n:02d}_{e["id"]}'
        os.makedirs(os.path.join(IMG, folder))
        for src, name in e['images']:
            Image.open(src).convert('RGB').save(os.path.join(IMG, folder, name), quality=90)
        label, url = SPEC[e['spec']]
        note = [DEVICE] + ([f'MUI: {e["mui"]}'] if e.get('mui') else []) + [f'Spec Link: {label} -', url, '<Claude Reviewed>']
        steps = '\n'.join(f'{i}. {s}' for i, s in enumerate(e['steps'], 1))
        refs = ' '.join('{' + name + '}' for _, name in e['images'])
        out.append(f'''---

## {n}. {e["id"]} — {e["heading"]}  ·  Class: {e["cls"]}  ·  Severity: {e["sev"]}  ·  Owner: {e["owner"]}

**Report step:** {e["report"]}  ·  **Reproduce:** {e["repro"]}  ·  **Verified on:** 17.0.0.2612041

> **QA note — not pasted into eBug.** {e["qa"]}

**Short Description:**

```
PDR-A {V} - {e["short"]}
```

**Description:**

```
Repro Steps:
{steps}

Result:
{e["result"]}
{e["result_zh"]}
{refs}

Expect Result:
{e["expect"]}
{e["expect_zh"]}

Note:
''' + '\n'.join(note) + f'''
```

**Images:** `{NAME}_images/{folder}/`
''')
    out.append(open(os.path.join(HERE, 'tail.md'), encoding='utf-8').read())
    open(os.path.join(BATCH, NAME + '.md'), 'w', encoding='utf-8').write('\n'.join(out))
    print(f'{len(ENTRIES)} entries →', NAME + '.md')

build()
