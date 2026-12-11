# 當前 Create 欄位與 API 邊界（2026-12-02）

本頁適用當次新建欄位準備與遠端操作前核對；不回改歷史 schema、核准、票或收據，不替 RD 原文轉單／既有票維護增加 QA admission。實際選定 product/project/template 的當前 Create UI 是 UI 可見性與必填的依據；template metadata、歷史票與其他 template 不能代替當次 UI。記錄 template ID、觀測時間、UI／metadata 來源與差異。不可把「未觀測」寫成「不存在」。

## 欄位規則

- Severity 沿用 [人類裁定與 mapping](severity.md)，不可由必填狀態推定等級。
- 新 QA Priority(RD) 選 N/A；Due Date 留白，API 準備不送 DueDate。這是目前政策，不是已證實 API 能保持空白的宣告。
- Problem Type 只在當次 template 的有效可見欄位適用。確認隱藏／不存在時，不要求 problemType、不補假的 N/A／Other、不暗中寫入舊 Profile 分類；記錄 absent/hidden 與證據。UI 或 API 未核對時標 unknown，不能由歷史票缺 key 推廣全部 template。
- 表單沒有獨立 IssueReproducer 欄位時，不虛構選項；Description／replay 中既有重現資訊仍依原規則。
- 空白、null、空陣列、缺 key 與預設日期須分開保留 raw readback，不能彼此正規化以通過檢查。

## 未提交 UI 模擬觀測

2026-12-02：PDR 25.0.11 / template 23147，Product PowerDirector、Creator BILL_KUO。版本／build 欄位存在，BugSource QA、BugBelongs RD；DueDate 空白且無必填星號；N/M 有必填標記，初值 0/0（不是實際重現結果）；previousBuild 必填、Yes/No/Unknown；ShortDescription 必填；Description 無星號，但原語意／證據 gate 仍要求完整內容；Severity 必填且初始空白；Priority 必填、預設 5 N/A。ProblemType 不存在；IssueReproducer 無獨立欄位。這次沒有提交、建立票、Save、Profile 寫入或上傳附件，不能聲稱發布／建立驗證通過。

PDR 25.0.10 與 Qt template 的 metadata 顯示 ProblemType hidden，尚無對應 Create UI 模擬；QtUpgrade metadata 顯示 visible。不得把 23147 UI 結果推廣至這些 template，或把 metadata 等同 UI 實測。

## DueDate 已接受的 API 限制（2026-12-02）

依使用者指示，QA API **省略 DueDate** 後讀回 `0001-01-01` 或 `0001-01-01T00:00:00`，視為可接受的已知限制，不再阻擋發單。保留原始日期與限制註記，`dueDateBlank` 仍是 false，`dueDateAccepted` 為 true；不得改稱真正空白。其他日期、缺少日期、null／空字串送出均不由此例外放寬。明確 null 曾被伺服器 HTTP 400 拒絕。UI 發單仍依原留白規則，RD／維護與既有發布歷史保留。

Publication receipt 可帶 `apiDueDate:{journalPath,requestDigest}`。驗證實際 API create journal 的 canonical digest、confirmed BugCode、QA 來源、DueDate 真正 omitted 及精確內容／目標；workflow 另綁定核准 method=if3-api、batch/issue/contentDigest。仍須原有 publicationReceipt、精確欄位、N/A Priority、語意／原生證據及正式 Linked Bugs 等檢查，API 成功不自動代表產品驗收通過。本機 JSON/hash 只核對一致性，不認證人類授權或遠端真實性。

## API 與授權

官方 Create 路由為 `POST /api/TSR/Ebug/Create`。使用當前已核對契約，不能從 UI 字段推導未記載的 API 屬性。Create API 不接受 ProblemType；適用的 UI 分類不能盲塞入 Create payload。已核准非空 ProblemType 時 adapter 停止，不暗中省略；應先解決方法／契約差異並重審受影響內容。獨立寫入 adapter 與唯讀 client 分開，準備 payload／離線測試本身不授權 create、upload、modify、cancel 或 Profile 寫入。執行仍綁定精確 workflow scope、review／approval、intent journal、未知建立結果對帳，以及真實票／附件 readback。無遠端 mutation 驗收則明列未驗證。

憑證以每台機器自行設定的 `ECL_TOKEN_FILE` 為預設來源；不得寫死路徑到 skill／分享包、遞迴搜尋磁碟／其他工作區／瀏覽器憑證。明確選定來源讀取失敗只回報分類，不偷偷 fallback，不輸出 token 或存入 HTML／log／分享包。憑證不擴大案件與寫入授權。

附件取得／發布讀回只透過 API；API 不能取得時列明原因與缺項，不改用瀏覽器下載，也不標已取得／驗證或發布完成。可用瀏覽器開啟已由 API 取得的本機檔案作顯示驗收。[唯讀工具](readonly-api.md) 仍嚴格唯讀；不能因有新寫入 adapter 而擴大其路由或 scope。


### 附件上傳契約（寫入，須另有適用授權）

`POST /IF3/ebug/api/public/Attachment/code/{BugCode}`，multipart 欄位 `formFile` 與 `formDataPath=$.UploadFiles`。官方上限每檔 100 MB，仍受部署封鎖副檔名限制；不以此推定實測容量或刪減已核准附件。HTTP 200 成功 envelope 為 `status: success`，`data[]` 含 `attachment`（fileID/displayName/objectKey/fileURL/creator/serviceCode=ebug/createTime）及 `formDataUpdated: true`。HTTP 200 本身不代表成功；`status: fail` 或 `formDataUpdated: false` 可能已存附件但未更新表單，必須讀回／對帳，不盲重傳。以目前 UploadFiles membership 與獨立核准 bytes/hash 驗證交付，不能只看檔名。


## 本地契約與 adapter 呼叫

新契約 `live-fields-v1` 放在 issue 的 `liveFields`。必須綁定 product/productId/project/templateId/if3TemplateId，`checkedAt` 與 `createForm.observedAt` 為相同含時區時間；contract、template、form 與每個 field 各有真實 sourceRefs。以下僅示意 schema，佔位字串不是觀測收據，不可原樣作發單證據：

```ts
const observedAt = '2026-12-02T10:00:00+08:00'; // replace with actual observation
const contract = {
  policy: 'live-fields-v1', product: '<observed>', productId: '<observed>',
  project: '<observed>', templateId: '<observed>', if3TemplateId: '<observed>',
  checkedAt: observedAt, sourceRefs: ['<actual contract evidence>'],
  templateSourceRefs: ['<actual API metadata evidence>'],
  createForm: { observedAt, sourceRefs: ['<actual Create UI evidence>'], fields: {
    // Repeat independently for product, version, build, previousBuild, dueDate,
    // severity, priority, frequency, description, and problemType.
    problemType: {state: 'absent', sourceRefs: ['<actual field observation>']}
  }}
};
```

`liveFieldGaps` 驗證精確 target、時間與各欄位證據；`blankProblemTypeAllowed` 只在完整契約且 hidden/absent 時允許空值。可編輯 problemType 必須有當次 options 的精確 label/id，並選擇其中 label；hidden/absent 時 batch `problemType` 為空字串，不是 N/A。`discoverLiveTemplate` 是限定 product/project/template、分頁完整性與 IF3 identity 的唯讀 metadata 查詢，保留兩層 DataJSON；回傳 metadata 不會自動建立 UI 觀測契約。

`scripts/create-api.ts` 是匯入式模組，沒有 mutation CLI。`prepareCreateApi(context, metadata)` 不送網路請求；context 綁定 batch/base/approval/receipts/events/issueId/now，內部仍須 `resumeWorkflow` 允許該件 create。metadata 是當次已核對 API ID 與來源，不能從 UI label 猜值。準備結果含 `body`、`contentDigest`、`requestDigest`，用於精確 payload review。

`executeCreateApi(context, metadata, {authorization, journalPath, token, runtime?})` 另要求直接人類訊息與精確 requestDigest 綁定；authorization 包含 `source:'conversation'`、userMessageRef/userMessage、batchId/issueId/creator、`method:'if3-api'`、contentDigest/requestDigest。內部 JSON 不是人類授權，不能自行製造確認文字。新 QA 的執行只接受 DueDate omitted；null／empty／date 僅供本地準備比較，不能用來繞過留白政策。執行先以 exclusive journal 記錄並 fsync intent；已有 journal 或未知建立結果必須對帳，不重試。

`uploadAndVerifyCreateApi(context, {authorization, journalPath, token, outputDir, runtime?})` 僅接續已觀測 created 票；以永久 delivery reservation 防止重複上傳，檢查當前空 inventory 與精確欄位，逐檔重新 hash 核准 bytes，再上傳及唯讀下載比對。既有附件／歧義／失敗均停止並保留待對帳，不盲重傳。交付先重新計算 journal 的 canonical request／metadata digest 並比對核准內容；context／authorization 採進入時 snapshot，不能透過 await 間的物件異動改變範圍。這些結果一律 `complete:false`，後續仍需真正 publicationReceipt 與 workflow record。模組不提供 comment／modify／cancel／Profile mutation；離線 fixture 驗收不等於遠端驗證。

API 歸屬值明確對照核准 UI label：PC-Doc→PCDoc、PC-Art→PCArt、Setup Kit→RDSK，其餘支援值照官方枚舉；不改寫已核准 owner。實際 execute 依 runtime 當下時間重新檢查 execution receipts，不使用 caller 的舊 now 延長有效期。Delivery 以原 intent 時間重建 canonical request，當前狀態仍用現在時間檢查。journal／授權來源必須由操作者確認真實性；本機 JSON／hash 不認證來源，遺漏或更換歷史 journal 不能當作重送授權。


## 2026-12-02 服務與附件實測界線

已用一張 TEST ONLY 票驗證省略 DueDate 建單，以及兩個合成附件（含中文檔名）的官方 API 上傳／下載；兩檔 bytes 與 SHA-256 均符合上傳前獨立資料。兩次上傳均回 `formDataUpdated:true`。只讀回遇 429 後，以新輸出目錄重跑唯讀對帳成功，沒有重送建單或附件。測試票最後由 UI 取消。這是服務契約測試，不是帶完整產品證據、核准與 publicationReceipt 的 bundled adapter 端到端驗收，也沒有驗證所有產品／檔案格式／容量。

空附件的 **明確 `UploadFiles:null` 或 `[]`** 都視為目前空清單，raw 值照留；不必查歷史附件。預期附件非空時仍報遺失。新建票也曾讀到完全沒有 `UploadFiles`，一般缺欄位、undefined 或型別錯誤仍阻擋（本版 proof-bound 初始例外見下節），不據此推定無附件，亦不以歷史列表替代目前 membership。已有建立結果卻被此檢查或 429 擋下時，對原票唯讀對帳；不重建、不盲重傳。


## 初始 UploadFiles 缺欄位相容性

`runReadonlyApi` 的 `initialEmptyAttachments:{bugCode,proof:{journalPath,requestDigest}}` 僅供已確認新建票的上傳前檢查。要求 journal 精確 scope／canonical request digest 與 confirmed BugCode；尚未有 upload/delivery 嘗試；expected fields 與 create body 完全一致、預期目前附件為空；表單欄位一致，且官方附件 history 成功回傳真正空陣列。才能將缺欄位視為本次初始空 inventory，raw 仍保留缺欄位。歷史列表只用來證明沒有任何上傳歷史，不能以非空歷史推定目前 membership。無 proof、錯票、非空／失敗 history、欄位不符、undefined／型別錯誤或預期附件非空都阻擋。上傳後須以實際 UploadFiles inventory 和獨立 bytes/hash 核對，缺欄位不再放寬。`null` 與 `[]` 相容性照舊。

2026-12-02 v1.18.2：已以單張 TEST ONLY 票通過 API 建單→初始缺欄位＋空 history 檢查→兩個合成附件上傳→官方 API 下載與獨立 bytes/SHA-256 比對→網頁欄位／附件核對。最後 UI 確認 Cancelled。這是服務全流程測試，不是產品缺陷、產品重現或產品證據驗收；正式產品發單仍保留原有核准與證據閘門。
