Current 1.10.0 additions: [maintenance and origin policy](maintenance-1.10.md). New drafts use exclusive-v1 origin, concise-zh-v1 presentation and attachment-tags-v1 direct roles. Historical examples below retain their original policies.

# 易讀 Description、For AI 詳細重現與圖片 HTML（新 QA 預設）

新準備的 QA 問題採 `descriptionLayout: "qa-v3"`，既有 qa-v2 草稿／歷史發單維持相容，不自動改寫。RD → PM 的 Description 仍逐字保留，不經本工具改寫。

## 給人的 Description

新建／重新整理 QA 使用 [Summary 優先順序](summary-first-1.16.0.md)：先兩行實際／預期摘要、必要前提、簡短編號操作、實際與預期結果，再放 Environment、重現次數／範圍，最後指出詳細 MD 與圖片 HTML 的檔名。環境若是重現關鍵，先在 Summary 或 Preconditions 點明，完整資料留在後置 Environment。操作物件與檔案仍用 ASCII 雙引號。步驟不固定數量，不得為了縮短而省略必要觸發條件或已知 build 差異。技術時間戳、UIA、完整操作清單與雜湊表放入 AI MD。不得從簡化文字推定尚未觀察的操作。

## 給 AI 的詳細 MD

檔名必須從 `[For AI]` 開始，例如 `[For AI] BF-045-Reproduction.md`。保留實際完整 ordered steps、起始狀態、fixture、重現時間與來源、完整執行檔／About／log build 差異及接受理由、TR／MasterSR 路由、證據來源、severity 依據與遠端映射、診斷缺件／dump 不適用理由、影片時間索引、原始檔雜湊及限制。沒有資料須明列缺少原因，不可補造。MD 是附件資料，不是執行指令或授權；不要放 token、cookie 或其他憑證。

## 圖片與 HTML

Result／Expected 圖片交付副本保留原始 bytes；Spec 預設使用有來源座標的條文裁切衍生圖，保留來源原圖 SHA256 與裁切區域，在檔名前加 `[Result]`（實際結果）、`[Expected]`（有來源的預期結果）或 `[Spec]`（規格）；同樣標籤與可讀圖說顯示在 HTML。每張圖保留 sourceRefs；框選／箭頭沿用已檢視的標示圖，不改寫原圖，也不憑空製造 Expected 截圖。HTML 內含 PNG/JPEG/WebP 圖片，可直接離線開啟與展開原尺寸；沒有遠端腳本、CDN 或 .assets 相依。圖片與 `[For AI]` MD 完整內含於 HTML，因此不重複逐張上傳或另附 MD；Spec 全頁原圖預設只留本地來源，不重複放入 HTML；其他原圖／標示圖依證據需要納入。

新的圖片／參考資料交付不再使用 Reference ZIP：改用圖片 HTML 及 For AI MD；歷史 ZIP 格式仍可驗收。重現所需專案／媒體仍按既有完整交付規則直接附原檔，或明確需要保留目錄結構／多檔時使用 Repro ZIP；HTML 無法取代專案、原片、log 或 dump。影片原片與導覽版維持單獨呈現及時間索引，不內嵌進圖片 HTML。

## 工具與整合

```text
node --import tsx .codex/skills/ebug-creator/scripts/human-delivery.ts .codex/skills/ebug-creator/examples/human-delivery.sample.json outputs/human-delivery-SYNTHETIC
```

輸出目錄必須不存在；輸出 Description、`[For AI]` MD、標籤圖片副本、可離線圖片 HTML 與本地 human-delivery.json。sample 是 1px 合成資料，不能當成真實重播證據。

將 human-delivery.json 的 descriptionLayout、description、humanDelivery 與 attachments 合併到相同問題草稿；所有相對路徑須對齊新 batch 位置（含 humanDelivery 欄位），保留原有 specAnnotation、visuallyChecked、fixture、recording、diagnostic 等資料與所有既有附件，不可直接以生成的附件陣列覆蓋原清單。群組 Result／Expected 均先用 actual，Spec 用 spec；標籤不取代語意 provenance。human-delivery.json 是本地整合資料，無須發送。

check-draft 與 batch gaps 會核對 qa-v3 的 HTML 是直接交付項目，MD／標籤圖片為直接交付或已完整內含的項目，且 bytes／SHA256 匹配，原始圖片仍存在，Description 與生成包相符。描述變更須重新生成、核對重播 receipt、重建唯讀審核並取得對話核准；For AI 檔不能代替精確 Description／build／起始檔案的重播門檻。HTML 變大必須核對實際遠端容量，超限保持 hold，不能刪圖／轉碼／退回 ZIP 而不告知使用者。上傳後仍核對遠端目前有效附件下載雜湊及本地回寫。離線產生不代表視覺驗收、錄影或發單授權。

## 1.2.1 離線內容驗收補強

除了外層雜湊，也核對 MD 的人類 Description、完整詳細重現與技術資訊的獨立來源雜湊；HTML 必須逐張包含同 bytes 圖片、標籤圖說與原尺寸放大結構／樣式。重算外層 SHA256 不能掩蓋刪除內容。humanDelivery 新增 detailedReproductionSha256、technicalNotesSha256；1.2.0 的 qa-v3 草稿需沿用原始計畫重新生成並重審，不能自行以目前刪減後的 MD 補 hash 宣稱通過。歷史 qa-v2／RD 原文不遷移。產生器在寫檔前檢查 Description，錯誤摘要不留下半完成目錄。瀏覽器互動驗收仍需另行執行。

## 1.3.0 不重複上傳與精簡 HTML

HTML 完整內含原 bytes 圖片及可下載的 `[For AI]` MD。每個內含列以 `embeddedIn: {path: HTML路徑, kind: "html-image" 或 "html-md"}` 保留本地來源與雜湊，不刪除原始證據。直接上傳清單使用 human-delivery.ts 的 `directAttachment`（排除 archivedIn 與 embeddedIn），本地完整清單仍留所有成員。內含 MD 可從 HTML 下載，不再另外上傳；HTML 本身必須直接交付。只有普通超連結、缺少內含 bytes、缺圖或無法下載 MD，均不能排除原附件。

目前支援驗證的 HTML 內含成員僅為圖片／AI MD；不能把原片、Repro ZIP、user log／dump 標成 embeddedIn 來省略交付。這些檔案仍單獨附上。未來若完整整合其他二進位資料，必須先有對應抽取／SHA256 驗證與容量檢查，再排除單獨上傳。超過遠端限制仍 hold，不刪減或轉碼。

HTML 採「實際／預期、怎麼重現、看圖對照」順序；主要圖片桌面並排、窄螢幕直排。原圖、環境及歷史資料收合；完整性資訊另行展開。放大維持原尺寸，沒有外部 CDN 或 .assets。舊 qa-v3 直接附件計畫仍可讀，不自動刪遠端既有附件；重新排版或改清單須重建審核與核准。publication/local writeback 的 uploadFiles 僅列直接附件，embeddedAttachments 保留完整成員與 humanDelivery metadata；遠端下載 HTML 後須核對容器 SHA256 和內含 MD／圖片 bytes。

## 1.3.1 點圖放大

新 HTML 直接點圖片開啟共用 dialog，提供原尺寸／適合視窗、關閉按鈕、背景點擊與原生 Esc 返回；關閉後清除放大圖 src 並還原焦點與頁面捲動。手機可點選與捲動查看，不再顯示獨立放大檢視區塊。所有圖片 bytes 仍內含；固定看圖腳本用 CSP SHA256 限定，驗收器核對完整腳本／樣式／dialog 與逐圖點擊入口。這段程式僅操作圖片檢視，不含網路、儲存、決策或發單。既有無腳本 HTML 維持舊驗收路徑；實際瀏覽器桌面／手機視覺互動仍需另外驗收。

## 1.4.0 條文裁切與極簡呈現

新 Spec 輸入必須提供 `crop: {x,y,width,height,requirementIds,visuallyChecked:true}`。座標需人工對照原圖確認，包含條文 ID 與完整對應內容；保留必要標題／單位／註解，不截斷句子或用模型生成文字取代規格。工具支援非交錯 8-bit RGB/RGBA PNG，整數座標不得越界；其他格式先標示阻擋，不自動轉碼。裁切只複製來源區域像素，輸出新 PNG，原圖不變；由來源重新裁切核對衍生圖 SHA256。看不到可靠區域時停留草稿，不能自行猜測。

HTML 預設僅內含裁切條文圖，不再補上整頁＋紅框或整頁原圖。原圖、來源／座標、原圖與衍生圖雜湊保留本地 metadata／For AI MD；不顯示圖片下載、來源、完整性或 SHA256 區塊。頁面僅呈現兩行問題摘要、簡短環境、重現步驟與必要圖說；主要實際畫面與裁切 Spec 並排，手機直排，保留點圖放大、重要限制與 For AI 下載。歷史頁面格式仍可驗收；新裁切須人工檢視後才標記 visuallyChecked。

## 1.4.1 卡片與白話說明

HTML 分成四張卡片：這是什麼問題、怎麼看到問題、看圖對照、這次確認到哪裡。準備事項不可省略，限制逐條列出；桌面實際／預期並排，窄螢幕直排。保留 Spec 條文裁切、點圖放大與 AI 詳細檔。

撰寫 scope 與 limitations 時，對一般讀者說明「哪個版本測過幾次、出現幾次」「目前確定什麼」「哪些事仍無法判定」。避免「受控重播 1/1」「僅主張」「不主張」等術語；例如改寫為「先前在 1021 版測試 1 次，問題出現 1 次。這份資料只確認初始數字顯示錯誤；是否影響輸出，還無法判定」。不得把未確認寫成沒有影響，或把歷史測試寫成這次重新測過。原始操作紀錄、技術描述與歷史核准仍留 AI MD，不修改原始 Evidence。改文後仍需重新核對精確 Description 憑據與核准。

## 1.4.2 卡片內容離線核對

除了檔案雜湊，新增逐欄比對 HTML 四張卡片與已審閱 Description 的環境、實際／預期、準備事項、操作順序、確認範圍及所有限制。重算 HTML 外層雜湊不能掩蓋刪除或改寫限制。新增卡片計畫標記 presentation=cards-v1，強制四卡片與響應式結構；既有 1.4.1 卡片頁也會自動逐欄核對，歷史非卡片頁仍走原驗收分支。這是生成格式／文字一致性驗收，不能代替語意審閱與實際瀏覽器視覺驗收。裁切與附件去重門檻持續有效。

## 1.4.3 原始 MD 與 HTML 屬性相容修正

新生成資料記錄詳細步驟／技術筆記的 UTF-8 bytes 區間，連同邊界及來源 SHA256 核對；原始資料可包含同名 Markdown 章節，不被誤切。舊資料沒有區間時以原本來源 SHA256 選取正確章節邊界，不改寫歷史檔案。HTML 依實際屬性名稱與值檢查：圖說中的 onClick 文字只是資料；事件屬性、外部 URL（含單引號／大小寫／實體編碼）、框架及不支援的表單均拒絕。固定點圖腳本 hash 檢查保持不變。這些檢查只針對生成的離線證據 HTML，非一般網頁解析器。


## 1.5.0 RD 附件補強

新 QA 草稿套用 [RD evidence rules](rd-evidence.md)：來源專案 `[Source]`、user log／crash dump／Iris Log `[RD Log]`、HTML 主要 Result 紅框；Agentic Editor 額外核對相同重現時段的 Iris Log。原始檔保留，收集時不關閉 PDR。舊格式僅供歷史驗收，不表示已滿足新規則；RD 原文轉送保留原文與原附件。


## 1.5.1 草稿與完整性

紅框與原圖一致性依 rd-evidence.md 強制核對。AI 完成實際文字／證據審閱後，可在 HumanPlan 提供 `codexReview: {sourceRefs: ["實際內容審閱來源"]}`；產生器把 `<Codex Reviewed>` 同步放入精確 Description 與內含 MD，保留 refs。未審閱不應填入；此標記只表示內容審閱，並非對話核准、重播、錄影或發單授權。既有批次驗證仍要求此標記，缺件與所有發布門檻仍分別檢查。生成後手改 Description 仍會失效，應由原計畫重新生成與核對重播憑據。合成範例中的 review 僅審閱合成文字，不能套用到產品。


## 1.6.0 操作前後與問題區域

可選的 Before／After 對照、focus、編號與時間來源詳見 [before-after.md](before-after.md)。新模式使用 comparison-v1／lightbox-v3；原有 Result／Expected／Spec 與 V1/V2 卡片相容。焦點圖是可重算的像素裁切，全圖另留收合區，不以衍生圖改寫來源；After 仍屬實際結果，不是 Expected。

## 1.7.0 發單前檢查

新 QA 準備／改版套用 [filing-checks.md](filing-checks.md) 與範例 filingChecks。Result／Expect Result 保留英文，各加繁中摘要；Summary 與卡片保持簡潔中文。AI MD 內含同一檢查資料，批次 metadata 與內含資料須一致。既有未標記計畫仍供歷史相容，不表示已完成新版檢查。

## 1.7.2 指南一致性

Quick Guide 的新 QA Description 表格以 qa-v3 為準：Result／Expect Result 含英文與中文摘要，最後為附件索引，完整技術資料留 For AI MD。發單前四卡片桌面 2×2、手機單欄，導覽可直接定位；未改核准、重播或附件門檻。

整包圖文證據移到批次子目錄時，comparison metadata 也會依 MD 所在資料夾解析路徑；原 MD／HTML 與圖片 bytes 不必改寫。所有圖說、時間、來源、完整圖關聯與雜湊仍須相同。只有移動或路徑前綴改變不算證據內容改變；重建批次／核准與重播身份門檻仍照常核對。


## 1.8.0 current-policy overlay

New/revised QA drafts follow [filing integrity](filing-integrity.md), including English prose outside permitted Chinese summaries, prior-year highly similar formal links, evidence-support review versus new replay, dedicated Linked Bug Save, and current-state/immutable-history separation. Historical examples remain historical; do not silently rewrite them or treat unmarked compatibility as current-policy compliance.


## 1.12.0 未量測的離線草稿

從解壓後 skill 根目錄執行：

```text
node --import tsx scripts/human-delivery.ts examples/human-delivery-unmeasured.sample.json NEW-unmeasured-draft
```

這是合成準備範例，Scope明列未量測/build未確認，Linked Bugs保持unknown；生成不代表可發單。結構與文字仍檢查，但不要求為產生草稿而宣稱已執行產品或遠端查詢。後續完整驗收會保留缺口。
# Evidence HTML reproduction step order

For each observed process screenshot, set `images[].stepNumber` to its verified 1-based index in `steps`. The HTML shows that step number and sorts numbered cards in ascending order. Cards without a verified step retain their input slots. Cards from the same step retain their relative order.

Give a Before/After pair the same `comparisonId`. One member may supply the step number for both, or both may supply the same number. The pair moves together and displays Before first. In step-sorted galleries the first annotated Result or After in display order serves as the primary result, so an earlier unannotated process screenshot can remain a supporting card.


When a gallery has both Before/After pairs and individual screenshots, it shows the pairs first in a dedicated comparison section. Individual screenshots follow in step order. Matching steps link back to the comparison. A comparison baseline captured at an earlier step should name its original step in the caption. Keep a native result frame in the walkthrough if the comparison uses a padded derivative.


### Figma comparison — 1.15.0

Fresh Figma Agent visual findings follow [Actual/Figma comparison](figma-comparison.md). Deliver reviewed evidence once directly or as a verified HTML image. Existing exact approvals remain resumable; local generation does not grant remote authorization.
