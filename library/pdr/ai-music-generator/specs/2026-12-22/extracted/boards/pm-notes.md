# PM — QA notes, conflict cases, schedule

Source: PM Figma https://www.figma.com/design/wOkaeCz5YYpjBQtUlUZy75/Music-Generator--Lyria-3-?node-id=0-1 · board `pm-notes` · node 0:1/pm-notes · box x=-200 y=4600 w=850 h=800 (absolute Figma canvas points)
Figma text layer (inventory read 2026-12-22, group pm-a, figma-pm / qa1); no PDF export exists, so no OCR. Columns: y, x (offset from the board's top-left, Figma points), text; [phone] = inside a phone mockup.

```
   180     19  預計的 Schedule，以 MyEdit 推算
   180     19  Engine:
   180     19  8/5
   180     19  Server:
   180     19  Ext: 8/6
   180     19  On stage: 8/12
   180     19  QA Testing:
   180     19  AI: 8/14
   180     19  Ref. Image
   180     19  Language
   180     19  Conflict cases
   180     19  AP: 8/26
   180     19  Alpha:
   180     19  MyEdit: 9/14
   180     19  PDRM: 8/26
   180     19  GM:
   180     19  MyEdit: 9/28
   180     19  PDRM: 9/23
   180    303  CC, CT 各自有 POC
   180    303  CC: 目前 POC 已經有提供將 style, vocal presets 等參數 convert 成 prompt 的機制
   180    303  Pre-processing genre, style, duration, gender
   180    303  Combine user prompt + ref. image
   180    303  Send to Lyria 3
   180    303  Language
   180    303  TBD
   180    303  由 CC handle 這段邏輯
   180    303  是否可以在 Result page show style tag → MyEdit
   180    303  需要請 QA 測試
   180    303  Moderation error → Ref. Image 要補測
   180    303  是否 AP 支援的語言都可以支援，及 Quality → 需要補測
   180    303  PDRM: 支援 ENG, CHT, CHS, JPN, ESP, KOR, DEU, FRA, ITA, RUS, IDN, PTB, THA, HIN, MAY, UKR, NLD, VIE, ARA, POL, FAS, HEB
   180    303  官方說會根據 Prompt 的語言
   180    303  但僅舉例: 英文、德文、西班牙文、法文、北印度文、日文、韓文和葡萄牙文
   180    303  衝突的 case 需要補驗 → Scope ?
   490    280  Prompt 與 Setting 衝突需要補驗的 case
   490    280  Prompt 用英文寫，Vocal On, 但 Language Setting 選中文
   490    280  Prompt 用中文寫，Vocal On，但 Language Setting 選英文
   490    280  Prompt 有明確指示是歌詞 (貼英文歌詞)，Vocal On，但 Langauge Setting 選擇中文
   490    280  Prompt 有明確指示是歌詞 (貼中文歌詞)，Vocal On，但 Langauge Setting 選擇英文
   490    280  Prompt 用中文寫，但 Prompt 寫請 Lyria 3 gen 英文的歌，Vocal On，Langauge Setting 選中文
   490    280  Prompt 用中文寫，但 Prompt 寫請 Lyria 3 gen 英文的歌，Vocal On，Langauge Setting 選英文
   490    280  Prompt 用英文寫，但 Prompt 寫請 Lyria 3 gen 中文的歌，Vocal On，Langauge Setting 選英文
   490    280  Prompt 用英文寫，但 Prompt 寫請請 Lyria 3 gen 中文的歌，Vocal On，Langauge Setting 選中文
   490    280  Prompt 打要 Female，但 Vocal Gender Setting 選 Male
   490    280  Prompt 打要 Male，但 Vocal Gender Setting 選 Female
   490    280  Prompt 寫要人聲 ，但 Vocal Setting 選 Off
   490    280  Prompt 寫不用人聲，但 Vocal Setting 選 On
   490    280  Prompt 內貼歌詞，但 Vocal Setting 選 Off
   490    280  Prompt 寫的生成長度與 Estimated song length 不同
```
