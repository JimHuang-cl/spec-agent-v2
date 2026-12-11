# 操作前／後對照（1.6.0）

適用於 Undo、拖曳、切換等需要看前後變化的 QA 證據。原本 `[Result]`、`[Expected]`、`[Spec]`、`[Source]`、`[RD Log]` 都保留；RD 原文轉送不改寫。

## 讓讀者先看差異

- 一組 `comparisonId` 恰好包含 `[Before]` 與 `[After]` 各一張。Before 是已觀察的基準，不是 Expected／規格來源。沒有可靠的前一張圖時，沿用 Result 並列缺口，不補造 Before。
- 桌面左右、手機上下排列；依顯示順序自動編號，圖說與紅框／放大視窗保留相同編號。不靠紅綠色單獨傳達差異。
- `focus` 是已檢視的問題區域；預設呈現該區域的 PNG 像素裁切，完整來源放入收合區，也可點圖放大。工具保留同 bytes 全圖副本、來源 SHA256、座標與 refs，不改原檔。沒有可靠區域就保留全圖，不猜座標。
- Spec 的既有 `crop` 仍只裁出完整條文，不改成這裡的 focus；focus 與 crop 不可同時使用。PNG 區域裁切沿用非交錯 8-bit RGB/RGBA 限制，其他格式先列缺口，不自動轉碼。
- 第一張 After（或先出現的 Result）是主要實際結果，沿用已檢視紅框門檻。紅框座標依交付的 focus 圖尺寸填寫，不是來源全圖座標。完整原圖不加新框、不重建 UI。

## 計畫欄位

HumanPlan.images 新增：

```json
{
  "path": "source.png",
  "tag": "After",
  "comparisonId": "undo-position",
  "caption": "Undo 後，區塊移到約 0 秒。",
  "sourceRefs": ["actual screenshot reference"],
  "focus": {"x": 120, "y": 400, "width": 360, "height": 240,
    "visuallyChecked": true, "sourceRefs": ["reviewed source region"]},
  "annotation": {"width": 360, "height": 240,
    "boxes": [{"x": 20, "y": 40, "width": 80, "height": 40}],
    "visuallyChecked": true, "sourceRefs": ["reviewed focus region"]},
  "moment": {
    "recording": {"file": "original.mp4", "seconds": 65, "timeline": "original"},
    "projectPosition": "約 0 秒（標題區塊）",
    "previewTimecode": "00:00:16:11",
    "note": "錄影位置來自原始紀錄；區塊位置與播放頭分開核對。",
    "sourceRefs": ["actual video/index or image label reference"]
  }
}
```

以上座標僅示意，不能作為實際框選。搭配同 ID 的 Before 才是一組；`number`／`supportingFor` 由產生器建立，不應手填到計畫。參考可執行的 `examples/ui-04-comparison.sample.json`。

## 分清三種時間

錄影位置使用秒數並指定 original（原片）或 guide（導覽版）；專案位置是圖中區塊所在的位置，明確寫「約幾秒／哪個區塊」；預覽時間碼保留畫面字串，不猜 FPS、不把 frames 當小數秒。缺少時間會直接顯示未提供。moment.note/sourceRefs 保留來源與限制；只有附圖標註時明說「尚未核對原片」。

圖片 HTML 只顯示影片檔名與時間，不製造不存在的影片連結或內嵌播放器。原片／導覽版仍依既有附件規則獨立交付，含影片的批次頁沿用原本的時間索引；更改導覽速度後不可沿用原片秒數。沒有原片不能把圖片時間當成已完成播放或重播的憑據。

## 產生與檢查

```text
node --import tsx scripts/human-delivery.ts examples/ui-04-comparison.sample.json NEW-ui04-output
```

新計畫自動使用 `presentation: comparison-v1`／`viewer: lightbox-v3`，舊卡片和 V1/V2 檢視器仍可驗收。檢查器重算 focus 像素、原圖雜湊、Before/After 配對、編號、圖說、時間文字、完整圖收合與固定放大腳本；改外層 hash 不能掩蓋缺件。HTML 包含完整圖片與 AI MD，不另上傳同一份圖；完整來源列仍記在本地 metadata／附件清單。

新版 After 紅框可作為 qa-v3 Spec highlight 用途，仍需完整來源與所有既有核對。變更配對、時間、圖說、裁切或附件會改變 batch digest／HTML SHA256，須重建審核並重新取得受影響範圍的對話核准。原有標題、severity、TR、查重、精確 Description/build/fixture 重播、診斷、遠端下載與本地回寫門檻不變。

## UI-04 示範的界線

來源只有使用者提供的 25.0.11_UI-04_comparison.png。錄影 00:20／01:05 來自圖片標註，原片未隨附；區塊約 15 秒／0 秒與預覽 00:00:15:11／00:00:16:11 分開標示，不能寫成完全相同的預覽時間。Before 不取代規格預期，完整 Undo 歷程、build、重播與 TR 尚缺。示範的讀圖步驟不是已驗證的產品操作；不能據此直接發單。

這次只做離線呈現與合成測試，不收集真實 log、不關閉 PDR、不啟動錄影、不修改遠端 eBug。瀏覽器桌面／手機實際視覺互動另行驗收。


## 1.6.1 離線驗收修正

- comparison-v1 也強制 Spec 的已檢視條文裁切、有效條文 ID 與來源，不可因切換呈現模式而退回整頁 Spec。
- 圖說來源必須是非空白字串陣列；圖片／MD／HTML 路徑缺失或不是文字，回報明確缺口，不當成檔案描述元讀取。
- 預覽時間碼的分與秒限定 00–59；frames 保留觀察值，不猜 FPS。錄影秒數須可安全表示為毫秒，無限值、負值與超出可表示範圍皆拒絕。
- 新頁面的 comparisonStyle=number-safe-v1 預留 22px 上緣，避免 top=0 的框號被檢視容器剪掉；實際桌面／手機顯示仍待瀏覽器驗收。
- 沒有此新樣式欄位的既有 1.6.0 頁面仍依原樣式核對，不強迫重錄或重收資料；新版版面須由原計畫重新產生。若 HTML 或附件變更，重建審核與對話核准；不能把舊頁相容通過當成新版視覺通過。


## 1.6.2 分享前完整性

生成的離線圖片頁拒絕 meta 自動跳轉、重複元素 ID、多份／非原樣 CSP、註解內的假證據，以及把主內容或 gallery 包進隱藏容器的結構。固定檢視器的圖片入口與各項控制數量須相符，不能僅因預期片段仍藏在 HTML 裡就通過。這是生成格式的離線檢查，不是任意網站的通用 HTML 驗證器；合法的既有 1.6.0／1.6.1 圖片頁仍維持相容。瀏覽器視覺驗收依舊待確認。

## 1.6.5 手機視窗尺寸

新產物使用 viewportStyle=border-box-v1，放大視窗的 94vw 包含內距，避免窄螢幕超出畫面。沒有該欄位的歷史 HTML 仍依原樣式核對；欄位與實際 CSS 不一致或未知值會被阻擋。這不是替歷史頁面宣告新版視覺通過。若重新產生 HTML，附件 bytes／雜湊改變，仍須重建審核與取得對話核准。


## 1.8.0 current-policy overlay

New/revised QA drafts follow [filing integrity](filing-integrity.md), including English prose outside permitted Chinese summaries, prior-year highly similar formal links, evidence-support review versus new replay, dedicated Linked Bug Save, and current-state/immutable-history separation. Historical examples remain historical; do not silently rewrite them or treat unmarked compatibility as current-policy compliance.
