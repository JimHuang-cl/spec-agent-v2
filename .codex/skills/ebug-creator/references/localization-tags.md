# Localization 標籤

新建或實質修訂的 QA 草稿依已確認證據判定：

| 問題 | 預設標籤 |
| --- | --- |
| 翻譯錯誤、漏翻、語系混用 | `[L10N]` |
| 語系相關的日期、數字等格式錯誤 | `[L10N]` |
| 特定語系導致截字、重疊或版面異常 | `[L10N][UI]` |
| 一般 UI 異常，沒有語系關聯證據 | 依既有 UI 規則，不自動加入 L10N |

判定時記錄受影響語系、實際文字／畫面、預期翻譯或格式依據。版面問題需確認語系與異常有關，不能只因在非英文環境看到 UI 問題就推定 Localization。語系名稱與證據引用必須有可見文字；零寬、點字空格、控制或格式字元組成的內容不算已確認證據。檢查只使用文字視圖，不改動原始 metadata、CR／CRLF 或其核准雜湊。沒有足夠證據時維持原標籤並記錄限制，不新增確認或自動啟動產品測試。

已確認時可在 batch issue、writing、title 或 materials config 記錄：

```json
{
  "localization": {
    "confirmed": true,
    "category": "localized-layout",
    "locale": "de-DE",
    "evidenceRefs": ["same-control locale comparison and expected layout reference"]
  }
}
```

category 為 `translation`、`untranslated`、`mixed-language`、`locale-format` 或 `localized-layout`。這是選用的已確認語意證據，不是每筆 bug 的新必填欄位；工具不以 Description 關鍵字自行猜測。

`prepare-ebug-materials.ts` 僅在 QA 的 `newWork:true` 準備階段預設補標籤，保留對照 metadata；再次準備不重複加入。新草稿的標題、draft、批次審閱及 new-work 檢查共用同一規則。新 QA 即使未提供選用 metadata，也不能重複填入 `[L10N]`；手動填入單一標籤維持相容，不新增 metadata 必填要求。localization metadata 參與原有核准摘要雜湊，不新增核准階段。

例如 `PDR25.0.11 - [AIAgent][Qt][L10N][UI] Dialog: German label is clipped`。標籤相鄰，最後一個 tag 與 module 之間恰好一個半形空格；可與 SideEffect 等其他既有標籤並用。

`[8 Langs]` 維持歷史相容，不能當成 `[L10N]` 的替代證據，也不自動轉換或移除。RD 原文、既有核准續作、已發布內容及完成收據不補寫新標籤、不增加確認或重跑。只有明確的新建／實質修訂才採用新預設，沿用原本的草稿審閱流程。
