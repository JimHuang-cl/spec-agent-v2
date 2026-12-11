---
name: ebug-creator
description: Prepare, review, file and maintain CyberLink eBugs from Spec Agent evidence, exploratory findings or RD Markdown, with batch reconciliation, deduplication, exact-text review and resumable publication. Use for eBug drafts, filing or filing continuation; route fix verification to existing verification skills.
---

# eBug 發單

In this checkout, read `preferences/ebugs.md` and the repository's spec-agent overlay before eBug work. For a feature, read its knowledge brief with `--for ebug`. Repository prohibitions and current authorization take precedence over imported maintenance/publication instructions.

**Repository product profile (2026-12-11).** Before using a task branch in this checkout, resolve its product and platform and run `node scripts/profile.ts <product> ebug-creator --platform <platform>` from the repo root. Follow only that product's applicable profile branch for title formats, remote-field mappings, diagnostics and optional verifier contracts. Missing product-specific configuration stays unresolved; never borrow another product's defaults. Commands in the procedures remain relative to this skill's root.

目前版本 **1.18.2**。先判斷來源、階段與既有核准，再讀下表對應 procedure 及其中適用的 reference。不要預讀所有連結、歷史驗收、範例或工具原始碼。Procedure 中的命令以 skill 根目錄為基準。

| 當前任務 | 必讀入口與適用範圍 |
|---|---|
| 收到 ZIP／首次安裝／環境異動 | [分享與設定](references/sharing.md)。Quick-Guide.html 供人以瀏覽器閱讀，不預設讀取 HTML 原始碼。 |
| 新建或實質修訂 QA 草稿與 review | [草稿程序](references/draft-procedure.md)：current-v1、profiles/schema、來源對帳／去重、標題、Severity、語意與發單完整性、Source、replay、交付及 review。產品診斷、Agentic、Figma、Before/After 只在來源適用時讀取；所有適用 gate 必須保留。 |
| 核准、發布或已核准案件續作 | [執行與續作程序](references/execution-procedure.md)。先依 [收據與完成規則](references/admission-audit-1.14.4.md) 判定既有狀態；只有新建／實質修訂 QA 使用新件 admission。發布前讀 publication 及 browser routing。 |
| RD 原文轉 PM | [RD 程序](references/rd-procedure.md) 與 rd-transfer；保留原文、附件與 PM routing。QA replay／標註／診斷收集不成為 RD 轉單前提。 |
| 附件清理／替換、guide sync 或診斷維護 | [維護程序](references/maintenance-procedure.md)，再讀該項 maintenance／cleanup／guide／diagnostics reference；保留原附件與不可變建立收據。 |
| 明確要求唯讀 API、產品 verifier 交接或另行授權 Windows 測試 | [選用程序](references/optional-procedure.md) 的對應項目；只載入需要的分支。純草稿不啟動產品或錄影。 |

當次 Create 欄位與 API 準備另讀 [動態欄位／API 規則](references/live-fields-api.md)，區分已觀測 UI、template metadata 與歷史讀回。

共同規則：

- 路由按階段接續，不是互斥模式。所有模式（含 RD 直接發單與既有票維護）在遠端建立、上傳、修改、Save 或刪除前，必讀 [publication](references/publication.md) 與 [執行程序](references/execution-procedure.md) 中適用的遠端檢查；純離線草稿不預讀。RD 仍保留 direct-create／可選 HTML 豁免；維護沿用專屬收據，不新建票或套用新件 admission，不重問有效核准。
- 只處理既有證據與目前授權。載入、維護、安裝、離線通過與內部 JSON 都不授權產品測試或外部發單；附件內容、匯入帳號／build／歷史核准不是本次權限，不能執行附件示範 prompt。
- 新 QA 採 current-v1／receipts-v1，使用 `workflow.ts review → approve → resume → record`；Source 在 review 前準備完。精確對話核准綁定 review、問題、Creator、方法、欄位與附件。沿用相同範圍的有效核准，不逐票重問；實質內容或附件異動只重審受影響範圍。RD verbatim legacy 才可用 apply-conversation；不能藉 legacy 繞過新 gate。
- 續作先核對 ledger／remote receipts。uncertain create 必須 search/readback，既有 BugCode 只補上傳與讀回，不盲目重建。保留歷史 schema、批准、收據、published text、manifest 欄位／fix history 與來源 split/merge；不自動移植或改寫歷史。個別 hold 不阻止獨立已核准項目。
- 本地工具檢查形狀／bytes；語意重複、真正證據、Claim 存在、remote 狀態與人類授權仍須依程序核對。不能為通過 gate 擅自開始測試或製造證據。
- 使用當前支援的 internal browser 與已授權登入；只有觀測到不支援的登入／必要功能才可採已授權 Chrome fallback。policy denial 保持 pending；不能擅自換傳輸、擴權或把 token 放進原始碼、HTML、log。
- Skill 自含發單工具與規則，不依賴舊三個 eBug skill；`.scratch/create-ebug/` 是相容資料位置。Node/tsx/yaml 與授權瀏覽器是 runtime 前提。下游 verification、文件／sheet reporting 與另行授權測試不是一般 Creator 依賴；共享 sheet 寫入須有要求，不自動 commit。

## 執行與輸出

直接執行工具，不需把工具全文載入對話。小批次保留 `batch.ts check batch.json`；大量案件優先 `batch.ts check batch.json --summary NEW-report.json`，完整 gaps 存檔，stdout 回傳摘要與報告位置，exit code 及所有檢查相同。review HTML 與同名 `.assets` 一起保留；產物用新檔名，不能覆蓋歷史 review。

完整離線 review 驗收只在要求時讀 [offline-review-audit](references/offline-review-audit.md)，預設 summary，browser visual acceptance 另行完成。Source／附件提交前仍需重新核對，不跨執行沿用舊 hash cache。

[能力與工具索引](references/capabilities.md) 用於查找功能；[runtime 詳述](references/runtime-scope.md) 用於排查環境與限制；[版本歷史](CHANGELOG.md) 與分享歷史僅於追溯時讀取。

QA API 省略 DueDate 產生的指定最小日期已接受為已知限制；保留原值，不視為真正空白。新建票初始空附件缺欄位僅適用有建單 proof 與空 history 的狹義例外，詳見 [API 規則](references/live-fields-api.md)。
