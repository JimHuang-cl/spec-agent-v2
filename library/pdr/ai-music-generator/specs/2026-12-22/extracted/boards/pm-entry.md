# PM — Entry points and demo page

Source: PM Figma https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=0-1 · board `pm-entry` · node 0:1/pm-entry · box x=650 y=4600 w=1010 h=4100 (absolute Figma canvas points)
Figma text layer (inventory read 2026-12-22, group pm-a, figma-pm / qa1); no PDF export exists, so no OCR. Columns: y, x (offset from the board's top-left, Figma points), text; [phone] = inside a phone mockup.

```
   180      0  CC, CT 各自有 POC
   180      0  CC: 目前 POC 已經有提供將 style, vocal presets 等參數 convert 成 prompt 的機制
   180      0  Pre-processing genre, style, duration, gender
   180      0  Combine user prompt + ref. image
   180      0  Send to Lyria 3
   180      0  Language
   180      0  TBD
   180      0  由 CC handle 這段邏輯
   180      0  是否可以在 Result page show style tag → MyEdit
   180      0  需要請 QA 測試
   180      0  Moderation error → Ref. Image 要補測
   180      0  是否 AP 支援的語言都可以支援，及 Quality → 需要補測
   180      0  PDRM: 支援 ENG, CHT, CHS, JPN, ESP, KOR, DEU, FRA, ITA, RUS, IDN, PTB, THA, HIN, MAY, UKR, NLD, VIE, ARA, POL, FAS, HEB
   180      0  官方說會根據 Prompt 的語言
   180      0  但僅舉例: 英文、德文、西班牙文、法文、北印度文、日文、韓文和葡萄牙文
   180      0  衝突的 case 需要補驗 → Scope ?
   337    106  Entry 共有三處：
   337    106  AI Creation Music Room → AI Music Generator
   337    106  Timeline Music Room → AI Music Generator
   337    106  Timeline Music Search → Promotion
   490      0  Prompt 與 Setting 衝突需要補驗的 case
   490      0  Prompt 用英文寫，Vocal On, 但 Language Setting 選中文
   490      0  Prompt 用中文寫，Vocal On，但 Language Setting 選英文
   490      0  Prompt 有明確指示是歌詞 (貼英文歌詞)，Vocal On，但 Langauge Setting 選擇中文
   490      0  Prompt 有明確指示是歌詞 (貼中文歌詞)，Vocal On，但 Langauge Setting 選擇英文
   490      0  Prompt 用中文寫，但 Prompt 寫請 Lyria 3 gen 英文的歌，Vocal On，Langauge Setting 選中文
   490      0  Prompt 用中文寫，但 Prompt 寫請 Lyria 3 gen 英文的歌，Vocal On，Langauge Setting 選英文
   490      0  Prompt 用英文寫，但 Prompt 寫請 Lyria 3 gen 中文的歌，Vocal On，Langauge Setting 選英文
   490      0  Prompt 用英文寫，但 Prompt 寫請請 Lyria 3 gen 中文的歌，Vocal On，Langauge Setting 選中文
   490      0  Prompt 打要 Female，但 Vocal Gender Setting 選 Male
   490      0  Prompt 打要 Male，但 Vocal Gender Setting 選 Female
   490      0  Prompt 寫要人聲 ，但 Vocal Setting 選 Off
   490      0  Prompt 寫不用人聲，但 Vocal Setting 選 On
   490      0  Prompt 內貼歌詞，但 Vocal Setting 選 Off
   490      0  Prompt 寫的生成長度與 Estimated song length 不同
   498    162  [phone] AI Creation
   500    436  [phone] 20
   541    122  [phone] AI Creation
   580    628  [phone] AI Music Generator
   612    628  [phone] Now with Google Lyria 3,  create studio-quality music in seconds.
   746    122  [phone] Image to Video
   746    299  [phone] Talking Avatar
   942    122  [phone] AI Music Generator
   942    299  [phone] Text-to-Image
   997    149  [phone] Bird chirping and cicada whining in a forest.
  1056    660  [phone] Don’t show again
  1105    636  [phone] Try It Now
  1138    122  [phone] Text-to-Speech
  1189    122  [phone] AI Enhance
  2674    175  Can't find the right music?
  2674    175  Generate one with Google Lyria 3.
  2688    148  AI
  2698    413  Try it
  3367    304  [phone] Start creating with Lyria 3
```
