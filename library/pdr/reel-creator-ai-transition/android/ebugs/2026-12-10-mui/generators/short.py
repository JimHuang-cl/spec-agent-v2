# Short Result / Expect lines (check_ebug_format: one sentence, Result <= 120 chars, 摘要 <= 60); the long wording moves
# into the QA note as "On screen: …". exec'd by build.py before writing.
OVR = {
 'ISS-RCAT-12': ('Every Home section title loses its bottom: 「Trending」 g, 「Übergänge」 reads 「Überaänae」, 「Điện」 reads 「Điên」.',
                 'Each section title shows whole, letters, marks and emojis included, in every language.'),
 'ISS-RCAT-13': ('The name shows as 「Przesunięcie podczas chodze…」: 「chodzenia」 is cut off.', None),
 'ISS-RCAT-14': ('「Use」, 「6 Photos」, 「Select 6 photos」, 「Your media」 and the toasts stay in English in all 26 languages.',
                 'Every Reel Creator string shows in the app language, e.g. German 「Verwenden」, 「6 Fotos auswählen」.'),
 'ISS-RCAT-15': ('The required-field labels end in raw markup: 「معلومات الاتصال<font color="#F44056">*"<」.',
                 'Each label ends in a red 「*」 with no markup.'),
 'ISS-RCAT-16': ('The 「*」 of the three required fields is white, like the label text.', None),
 'ISS-RCAT-17': ('The labels say 「你」 (「你使用了什么叙述文字？」) but the consent line says 「您」.',
                 'One form of address on the page, 「您」 (「3. 您使用了什么叙述文字？」)'),
 'ISS-RCAT-18': ('The notice, consent line and leave dialog use usted (「Descargue」, 「usted acepta」) while the rest uses tú.',
                 'tú throughout: 「Descarga las que quieras…」, 「Al enviar, aceptas…」, 「¿Seguro que quieres salir?」.'),
 'ISS-RCAT-19': ('The sheet title reads 「시네마 릴 크리에이터란 무엇인가요?」 but the page title 「시네마틱 릴 크리에이터」.', None),
 'ISS-RCAT-20': ('The sheet title reads 「Was ist Reel-Creator?」 while every other screen reads 「Reel Creator」.', None),
 'ISS-RCAT-21': ('「Qu\'est-ce que Créateur de Reels ?」, 「abonnement automobile」 and 「Quel prompt…」 without 「3.」.',
                 '「Qu\'est-ce que le Créateur de Reels ?」, 「…pass annuel à renouvellement automatique」, 「3. Quel prompt…」.'),
 'ISS-RCAT-22': ('The 「?」 sheet reads 「Cos\'è il Creatore di Reels?」, the page title 「Creatore di Reel Cinematografici」.', 'One name on both, 「Creatore di Reel」.'),
 'ISS-RCAT-23': ('「3. Какую Подсказку…」 and 「Сдвиг При Ходьбе」 keep English capitals; the button reads 「Выберите」.',
                 '「3. Какую подсказку вы использовали?」, 「Сдвиг при ходьбе」, 「Выбрать」.'),
 'ISS-RCAT-24': ('「Probeer Andere Inhoud」, 「Details Bekijken」 and 「Feedback Verzenden」 keep the English capitals.', None),
 'ISS-RCAT-25': ('The page is titled 「Layanan Pelanggan」 (Customer Service) and field 3 reads 「3. Prom apa…」.', None),
 'ISS-RCAT-26': ('The third tab reads 「ปัญหาเกี่ยวกับเรียงลำดับ」 (problems with sorting).', None),
 'ISS-RCAT-27': ('Home titles, template names and descriptions show in English; the consent line ends in 「kami..」.',
                 'Malay titles, names and descriptions, and 「… Dasar Privasi kami.」.'),
 'ISS-RCAT-28': ('Field 1 reads 「1. AI Feature Name*」 in English; the notice and consent line use usted.',
                 '「1. Nombre de la función de IA*」, and tú throughout (「Descarga las que quieras…」).'),
 'ISS-RCAT-29': ('The No button reads 「لا يوجد」 (there is none); the credit page reads 「خلال ٧ يومًا」.',
                 '「لا」 on the button and 「خلال ٧ أيام」 (plural by count).'),
 'ISS-RCAT-30': ('The consent line under 「Gửi」 is in English; the leave dialog reads 「Ko」; Add Media reads 「Mọi」.',
                 'A Vietnamese consent line, 「Không」 and 「Tất cả」.'),
 'ISS-RCAT-32': ('The left button of the leave dialog reads 「Medya yok」 (No media).', None),
 'ISS-RCAT-33': ('「Prøv Andet Indhold」 and 「Gående Forskydning」 keep the English capitals.', None),
 'ISS-RCAT-34': ('「Prøv Annet Innhold」 and 「Gående Forskyvning」 keep the English capitals.', None),
 'ISS-RCAT-35': ('The 「?」 sheet reads 「Що таке створювач кінематографічних роликів?」, the page 「Кінематографічні рилси」.',
                 'One name, capitalised, on both, e.g. 「Створювач рилсів」.'),
}
ZH = {
 'ISS-RCAT-12': '摘要：首頁分區標題底部被切掉（含英文）。', 'ISS-RCAT-14': '摘要：Reel Creator 字串在 26 種語系皆未翻譯。',
 'ISS-RCAT-15': '摘要：必填欄位標籤顯示 <font> 原始碼。', 'ISS-RCAT-16': '摘要：必填星號為白色而非紅色。',
}
for e in ENTRIES:
    o = OVR.get(e['id'])
    if not o: continue
    old_r, old_x = e['result'], e['expect']
    e['result'] = o[0]
    if o[1]: e['expect'] = o[1]
    if len(old_x) > 120 and not o[1]: e['expect'] = old_x
    e['qa'] = e['qa'] + ' On screen: ' + old_r + (' Expected in full: ' + old_x if o[1] and old_x != o[1] else '')
    if e['id'] in ZH: e['result_zh'] = ZH[e['id']]
    if e['sev'] == 'S4': e['sev'] = 'S3'
    e['steps'] = [s.replace(' on the failed task', ' on the fourth task') for s in e['steps']]
