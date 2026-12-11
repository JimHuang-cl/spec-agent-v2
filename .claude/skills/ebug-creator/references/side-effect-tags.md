# SideEffect 預設標籤

新建或實質修訂的 QA 草稿，若同一問題／操作／起始條件在目前版本確認 NG、前一個版本確認 OK，預設加入一次 **`[SideEffect]`**。例如 25.0.11 NG、25.0.10 OK。不得僅因版本較舊就推定 OK；未測、Unknown、不同操作或無法對應的證據不觸發，也不為此新增確認或產品重測。

保留既有 origin、Qt 及其他內容標籤；相鄰標籤不插入空格，最後一個標籤與 module 之間恰好一個半形空格。新規則使用 `[SideEffect]`，歷史 `[Side Effect]` 維持可讀，不自動改寫 RD 原文、既有核准續作或已發布標題。新增標籤只發生在草稿審閱前，沿用該次正常草稿核准流程。

已知對照時，在 batch issue／writing／materials／title config 記錄下列選用欄位（同時保留 Description 中的版本結果與限制）：

```json
{
  "fullBuild": "25.0.1110.0",
  "versionComparison": {
    "currentBuild": "25.0.1110.0",
    "previousBuild": "25.0.0904.0",
    "currentResult": "NG",
    "previousResult": "OK",
    "sameScenario": true,
    "evidenceRefs": ["comparison evidence identifying both runs and scenario"]
  }
}
```

`currentBuild` 必須與本案完整 `fullBuild` 相符，前版須不同且有明確結果與證據；不要從 Build 截斷或猜發行版號。沒有足夠對照時不需補做此欄位。此欄位會參與既有 batch 核准摘要雜湊。

`prepare-ebug-materials.ts` 在 `newWork:true` 的 QA 準備階段預設補入標籤並保留對照 metadata。`check-draft.ts`、`spec-agent-title.ts` 的 new-work 模式、批次新草稿審閱與 `check-new-work.ts` 使用同一判定檢查缺標籤。保留相容性的 inspect／既有核准續作不增設新閘門。不根據 Description 關鍵字自動猜測測試結果；準備草稿時須閱讀版本對照證據並記錄已確認的結果。

## VDE261110P0020 唯讀核對（2026-11-12）

來源：[指定 eBug](https://ecl.cyberlink.com/IF3/ebug/BPM/FormView/VDE261110P0020)。依目前 Description，25.0.1110.0 鎖定視訊軌 3 後存檔會使音量關鍵影格偏移；25.0.0904.0 的 lock-and-save 保留原位置。這筆已記錄的同情境版本對照符合新草稿預設 `[SideEffect]` 的條件。較新版的 direct-save OK 是不同操作，不單獨作為前版 OK 證據。

原標題為 `PDR25.0.11 - [AIFound] Timeline: Locking video track 3 shifts a volume keyframe on track 1 after saving`。若日後獲授權實質修訂，建議為 `PDR25.0.11 - [AIFound][SideEffect] Timeline: Locking video track 3 shifts a volume keyframe on track 1 after saving`。

本次僅讀取頁面，未修改 bug、送出 comment 或重新執行產品測試。表單的 Happens on previous build 雖顯示 Unknown，不抹除 Description 已記載的對照結果；若後續證據矛盾，先標示比較限制，不憑欄位或標籤替代實測證據。
