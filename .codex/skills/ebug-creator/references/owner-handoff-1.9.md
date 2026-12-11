# 1.9.0：Source 包裝、內容核准與執行收據

1.14.4 更新：[收據與操作狀態](admission-audit-1.14.4.md)。先按 issue／contentDigest 分開 receipt，再判同 kind 最新 sequence 與觀察時間；有效新序號不能回退已觀察時間。新操作後的對帳需新 immutable observation receiptRef，不能重用副作用之前的 created 觀察。新 workflow record 輸出額外 lifecycleDigest（ContentApproval 不變）；完成事件的 receiptRef 必須指向本階段對應收據，不可重掛舊檔或其 byte-identical 副本。舊一般完成證明保留相容，若跨後續副作用階段且缺乏足以區分的新證明，先用已有真實本地讀回資料重產目前本地 record，不要求重核准或自動重跑遠端。

1.14.3 更新：[續作／隔離／完成狀態](resume-audit-1.14.3.md)。同一 kind 只依相關 checkpoint 的最新收據判斷，不因保留的舊壞收據永久卡住；最新壞資料仍 hold。完成證明可跨同 BugCode 的重複唯讀觀察沿用，但後來的 create intent／uncertain 必先對帳，只有有效 created 觀察可解除未知狀態。已匹配完成證明的本地重記不再要求舊建立收據，所供 PublicationReceipt 仍須通過完整讀回核對。

1.14.2 更新：[反向驗證](reverse-audit-1.14.2.md)。以下歷史介面敘述以此更新為準。新 QA 核准一律套 current-policy；既有真實 approval 仍按原身分續作。resume 的 gaps 是當前動作缺口，creationGaps 是另列的建立前缺口；readback-existing／reconcile-before-create 不因建立前收據過期而要求重審或重查。record 仍驗證實際建立當時的 creationGaps。無 direct upload 不要求容量收據。complete 事件的 receiptRef 須指向 batch base 下（絕對路徑亦支援）實際 workflow record JSON，且 issue/digest/review/BugCode/status/文字及附件驗證一致，才返回 complete；缺少時保持 readback-existing，先找回本地既有收據，必要時才重讀遠端，不重建。

本版是本地實作；不授權遠端 Create／Save／upload／comment、憑證讀取或 PDR 測試。交接 ZIP 內「已核准全部項目」是歷史敘述，不當成其他任務的操作授權。以下 fixtures 都是合成，不可拿來對真實案件發單。

## Source 預設一包 ZIP（source-zip-v1）

新準備 QA 先列必要的 project／Source media，再執行包裝；不要掃整個資料夾或把 user log／dump／錄影／憑證混進 Source。保留專案相對目錄、原檔名與 bytes。影片若是重現必須的輸入素材可作 Source media；重現錄影仍獨立交付。圖片／MD 維持既有自包含 HTML，RD Log 依 rd-evidence.md 獨立交付。

```text
node --import tsx scripts/source-bundle.ts examples/source-bundle.sample.json NEW-source-directory
node --import tsx scripts/source-bundle.ts verify NEW-source-directory/source-bundle.json ACTUAL-downloaded-source.zip
```

輸入只列明確檔案及 member 安全相對路徑／sourceRefs。工具不讀 token、不自動發現媒體或關閉 PDR。預設輸出 `[Source] <id>-Repro.zip`、`README-REPRO.txt`、`SHA256SUMS`、`source-bundle.json` 與 `issue-patch.json`。patch 的 attachments 要**合併**其他附件；同一來源列改為 ZIP member，不能再上傳一份 direct Source，也不能以替換整份 attachments 省略證據／log。

新 QA Issue 設 `sourcePolicy: "source-zip-v1"`、`sourceBundle` 為生成的 receipt；保留其附件列／archivedIn，及原有 reproduction.requiredFiles／requiredFixturePaths。不要把 member 路徑假稱已在 PDR 打開；專案相依關係未驗證就保留缺口。packaging 不等於 native replay。完成 Source 包裝後才定稿引用、Description／MD／HTML、核准及 exact receipt；不靠補 hash 生成執行證據。

**100 MB = 100,000,000 bytes**，來源總量及最終 ZIP 均須嚴格小於此值。先 stat 來源總量，再讀取／壓縮，壓縮後再檢查。這是本地 Source 包裝政策，不是伺服器最大值、不涵蓋全部 diagnostic／recording 大小。超出時報具體缺口；不得默默刪檔、拆包、轉碼或增加上傳測試。可提出新的明確交付方案並依變更範圍審核。

必要 0-byte PDS 原樣封入，空檔 hash 不變；不補字元、不省略。單一非空、無相依檔的直接交付，可用 singleFileException 保存 reason、userMessageRef、userMessage；有多個或空檔不能套此例外。來源 `.pds` 原名／relative media paths 不因 `[Source]` 標籤而改寫。

下載後核對 ZIP bytes／SHA256、完整成員集合、每個 member bytes／SHA256、README／SHA256SUMS。拒絕 unsafe／duplicate／Windows 保留名、加密／多磁碟／ZIP64 或篡改封包。容器變動使原內容核准失效；不得只更新 hash 就宣稱與舊核准一致。

## 正式內容核准與執行交接（receipts-v1）

新流程在 Batch 設 `executionPolicy: "receipts-v1"`，使用 workflow.ts。舊 schemaVersion 1 的 batch／approveConversation 保持原行為；**不要用舊 approve 路徑繞過新 execution gates**，工具會拒絕。

```text
node --import tsx scripts/workflow.ts review examples/workflow.sample.json NEW-review.html
node --import tsx scripts/workflow.ts approve approval-input.json NEW-content-approval.json
node --import tsx scripts/workflow.ts resume resume-input.json NEW-handoff.json
node --import tsx scripts/workflow.ts record record-input.json NEW-completion.json
```

review 輸入 `{batch}`；approve 輸入 `{batch, reviewPath, approval}`，approval 為既有 ConversationApproval 格式（schemaVersion、batchDigest、逐筆 decisions、真實 conversation authorization）。本地 JSON 不是人類授權，仍須核對原訊息、身分、method 及 exact review 範圍。合成例子不能作 live approval。

resume 輸入 `{batch, approval: ContentApproval, receipts: ExecutionReceipt[], events: LifecycleEvent[], now}`。record 再加 issueId、publicationReceipt。paths 相對設定檔所在位置。所有輸出必須是新檔，原 approval／ledger 不覆寫。

內容 digest 綁整份 reviewed batch 與附件 bytes，僅把 `dedupe.beforeFile` 正規化為空，因為送出前查重在外部執行收據中核對。標題、Description、TR／Creator／method、Severity／人工裁定、Qt title decision、附件集合與 bytes、診斷接受範圍仍會使內容核准失效。新增查重／容量／讀回收據不改原 batch，不需要相同內容再次核准。

`ExecutionReceipt` 必填 sequence（全清單嚴格遞增）、issueId、contentDigest、kind（dedupe／capacity）、checkedAt、expiresAt、sourceRefs。dedupe 必須 noExactDuplicate=true；capacity 加 CapacityReceipt（同 digest、明列完整 direct files name／bytes／sha256、scope、sourceRefs、checkedAt／expiresAt、serverMaximum／testedSuccessfulBytes）。時間必須有效，不接受過期／錯 digest／不同檔案收據。供應的來源與實際觀察仍須審查，時間及 hash 不是自動的真實性證明。

serverMaximum 未知用 null；已測試成功的最大檔只記 testedSuccessfulBytes，不寫成全域上限。未知顯示 pending，不當 server-rejected，也不由 100 MB 政策推定可上傳。新流程不以舊 maxAttachmentBytes 當遠端事實；實際 capacity receipt 才能通過 resume。大的 log／dump 不被 Source 門檻偷偷省略。

`LifecycleEvent` 明列 issueId、event（create-intent／uncertain-create／created／complete）、receiptRef、已觀察的 bugCode。已有 BugCode 只會返回 readback-existing；有 create intent 或 unknown outcome 先 reconcile-before-create，不能重建。新目標 Create 前先持久追加 intent；本工具不送出。record 要求同一 BugCode、在實際 createdAt 有效的執行收據（不得晚於現在；收尾時過期不需重新查重／容量）、完整 PublicationReceipt 欄位／附件核對及實際 Linked Bugs 列表。所有 gate 有缺口就 hold，不接受 agent 自製 preflight 當替代核准。

## 診斷：具名接受不等於技術通過

`diagnosticAssessment` 同時返回 technicalGaps、具獨立原因碼的 findings、blocking、accepted 及 status。舊 diagnosticGaps API 保留文字相容；審閱與 workflow handoff 顯示限制原值。

只支援明確、可關聯的 `user-log-coverage` 接受：acceptedLimitations 綁 user log SHA256、完整 replay build／開始／結束、replaySourceRefs、實際 log 起訖、reason、userMessageRef／userMessage、corroboratingRefs。需要相同 session 的原生來源，以及附檔／hash／區間均有效的 crash dump。log 必須與 replay 有重疊，內部 build 差異另用既有 buildAssociation；完全跨 session、hash 不同、缺來源／無接受、其他 integrity 問題仍阻擋。

以測試案例保留內部 1023／執行檔 1028 與 7.510 秒尾端缺口，不挪動時間、不填造 coverage、不設全域秒數寬限。有效接受只使這個已綁定的缺口不再阻擋，status=`accepted-with-limitations`，不會變成 all diagnostics passed；其他問題不得用此例外消除。

## Severity 與 Qt 標籤

SeverityAssessment 的 level／criteria 永遠保留原自動評估；新增 userDecision `{level,reason,userMessageRef,userMessage}`。有效人類裁定可選 S2，原 S1 crash criterion 仍保留；遠端 Severity 的 ordinal 與人類裁定比對。未有直接授權不降級，證據不足仍阻擋；審閱明示原評估與人工理由，核准 digest 綁定裁定。

1.12.2 現行覆蓋規則：[Qt] 僅由已確認發單 project 決定；名稱有獨立 Qt 標識才帶，其他一律不帶。target.qt 與 titleTagDecision 保留歷史資料相容，但不再控制或覆寫新標題。不要改 project 來配合標題；原始實測身分保持原值。scopePolicy=`concise-v1` 會檢查 Scope 的觀察 N/M、build、短實測範圍；不能捏造未知計數，限制留 MD。英文正文政策延續 english-v1，RD 原文例外不變。

## 下載復原、Profile、frames 與能力預檢

```text
node --import tsx scripts/preflight.ts download attempt.json NEW-result.json
node --import tsx scripts/preflight.ts fields examples/selected-fields.sample.json NEW-diff.json
node --import tsx scripts/preflight.ts review-capability capability.json NEW-capability.json
node --import tsx scripts/preflight.ts frames observed-frames.json NEW-frames.json
node scripts/check-runtime.mjs --capabilities
node scripts/check-runtime.mjs --capabilities --probe-native
```

DownloadAttempt 保存 attemptId、attachmentId、起訖、獨立 expected name／bytes／sha256、原 outcome、preexistingPaths 與當次實際 artifacts（path、attemptId、attachmentId、observedAt、sourceRefs）。只有唯一新檔、來源與時間綁定、完整 bytes／hash 相符才可 reconciled-success；原 timeout 保留。舊同名檔、部分檔、不同並行 attempt、重複結果皆 uncertain。實際下載事件關聯必須由操作者觀察，birthtime／hash 本身不能代替它；不能掃 Downloads 猜新檔。工具 backend 是否能提供原生 attempt ID 仍屬外部能力，缺少時保持 uncertain。

fields 比對完整 selected sets，能攔住殘留 UILayout／舊 Priority／build 等欄位；每個實際表單頁仍需新 DOM 識別 Save／Create／Profile。frames 只回傳已觀察的同來源 frame src，不猜 URL；實際登入、跨來源 frame 與工具支援仍以可用介面／權限為準。Description 自動產生的 http://filename 連結不作附件來源，只用真正 Attachment table。

review-capability 分開 offline consistency、agent browser availability、user review；policy 拒絕保留 pending，不以 localhost／另一 surface／原生輸入繞過。runtime `--capabilities` 分開 dependencyCompliance、partial／blocked／ready、原生 TS feature 與 command dependency resolution；execution=not-probed 不表示命令已成功，不自動安裝。加 --probe-native 時只用目前 Node 實際 import 兩個已知無副作用的 Source／task-policy 模組，另記 moduleLoadPassed；不執行其 CLI，不把模組載入成功當整套命令已測試。不列印 probe 原始 stdout／stderr、不讀憑證。原 runtime 檢查參數仍保持原本 package-lock 合規要求。

## 最新狀態與歷史

```text
node --import tsx scripts/current-status.ts events.json NEW-current.html
node --import tsx scripts/current-status.ts from-completion completion-input.json NEW-current.html
```

from-completion 輸入 `{events, completion, receiptRef}`，completion 是 workflow record 的標準輸出；工具從已檢查的 BugCode 追加「已觀察建立／讀回完成」事件並生成 `.events.json` 與唯讀 HTML，並非新的 Create 動作。同收據重入不重複追加。

ProgressEvent 以 sequence、issueId、reviewVersion、contentDigest、kind、receiptRef 及實際 bugCode 重建同一個 current index；原 events 不改寫。verified 必須接同 digest 的 created／uploaded lifecycle，不能舊 r3 草稿覆蓋 r4 的 BugCode／完成結果。新內容在既有單上呈現 maintenance-pending，不再 Create。所有可變狀態入口使用生成 index 或其 JSON；approved Description／內嵌 MD／HTML 保持當時不可變文字，不因狀態前進而改歷史 bytes。舊內容若含 pending，以新收據／index 解釋目前結果；遠端文字維護需另有授權。

## 交接 01–12 對照與驗證範圍

| ID | 本版實作 | 驗證與保留邊界 |
|---|---|---|
| 01 | 有限、精確綁定的 coverage 接受與原因碼 | 合成 1023／1028、7.510 秒與錯 hash／session 反例；非任意診斷豁免 |
| 02 | workflow.ts 正式 review／approve／resume／record | 完整合成離線路徑，不是實際建單 |
| 03 | source-bundle.ts、0-byte 封裝／空 direct gate | 解出空檔 hash 保留；不宣稱 eCL 已測空檔上傳 |
| 04 | attempt-bound download reconciliation | 工具原生下載 ID／歷史 timeout 根因仍外部；沒有事件就 uncertain |
| 05 | 歷史 titleTagDecision | 1.12.2 起不再控制標題；由發單 project 決定，不改實測身分 |
| 06 | userDecision＋原評估 | 沒有人工來源／證據不足仍 hold |
| 07 | capacityGaps＋精確 delivered inventory 收據 | 區分 100 MB 本地政策、tested size、unknown maximum |
| 08 | reviewCapability、政策拒絕 handoff | Quick Guide／合成 Source 審核／current-status 已完成本版桌面及手機尺寸驗收；其他 UI 範圍未涵蓋，不沿用 1.8.0 圖片宣稱全部通過 |
| 09 | 事件重建 currentStatus／read-only HTML | 歷史核准／HTML／MD 不覆寫，舊案件不自動 migration |
| 10 | concise Scope、既有 English policy、title decision | 不以本文案件的六步驟套用其他實測流程 |
| 11 | selectedFieldDiff 完整集合 | 無遠端 Profile 改動／live 預設繼承重播 |
| 12 | runtime capabilities、observedFrameTargets、真附件入口 | 不改 eCL auto-link 行為，未實測的瀏覽器 backend 不冒稱支援 |

schemaVersion 1 保留，政策皆加法 opt-in；新準備使用 receipts-v1／source-zip-v1／english-v1／concise-v1，歷史沒有標記仍走舊檢查，不能冒稱新版合規。升級舊案需保留歷史並產生新審核／對話綁定；新政策不是把原 pending／缺件改成 verified 的 migration。


## 1.9.0 視覺驗收補正（2026-10-30）

[驗收紀錄](browser-visual-acceptance-1.9.0.md)保留截圖、量測與收集失敗。receipts-v1 的內容審核不再把 pending execution dedupe 列為內容缺口；legacy before-file gate 不變。Source 預檢顯示來源／成品大小、空檔數及預期 hash；本地通過仍不等於實際伺服器容量通過。currentStatus 加入從原 held event 取得的 reason，最新收據與歷史可展開、長路徑換行；原 events 不改寫。舊已審核 HTML 不覆寫或冒稱已重新核准，必要時以目前 renderer 另產生審核頁。


1.12.0分享包稽核修正：Source先stat完整清單後才讀內容，超標不產生部分輸出。source-bundle及Tagged staging自帶當前direct用途role；originalPath可相對於明確batch／delivery base，歷史絕對路徑維持相容。來源、Spec／Focus crop pixels及ZIP成員仍實際hash核對；搬移不等於可更改核准範圍。
