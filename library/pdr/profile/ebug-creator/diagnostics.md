# PowerDirector PC: diagnostics

These product-specific requirements apply to newly prepared QA issues, not RD verbatim transfers or guide-only work. Commands remain relative to the ebug-creator skill root. Collection still needs the existing authorization.

# PDR user log and crash dump

For newly prepared PowerDirector QA issues, inspect the actual reproduction's user log; crash incidents additionally inspect crash dumps. Do not infer crash from severity or keywords: record incident=crash/other from native incident evidence. Offline preparation never launches PDR, forces a crash, enables global logging or recollects a run. Preserve originals; copy relevant files without editing into diagnostic attachments (or verified Reference ZIP members). Do not attach unrelated older session logs/dumps merely because a filename matches.

Use pdrDiagnostics on the issue/manifest. replay includes startedAt/endedAt with explicit timezone, full executable build and sourceRefs. Each userLog/crashDump is attached or missing. Attached items carry path, SHA256, build, startedAt/endedAt and sourceRefs. Times describe observed log coverage or the dump's incident time (a point may use equal start/end); file modification time alone does not prove coverage. Confirm actual build/session/process association using collected receipt/header/incident evidence; the checker validates declarations, bytes and overlapping time ranges, not their truth. A log must cover the relevant failure, not just some unrelated part of a long run. Keep the executable-vs-About/TR discrepancy explicit; compare diagnostics to executable fullBuild, not the short remote build token.

Missing items require a concrete reason and sourceRefs recording checked locations/inventory/collection failure (e.g. logging not enabled, dump not generated, path inaccessible). Never invent a log/dump or silently mark missing as attached. Fully documented missing items remain reviewable and are not an automatic severity downgrade or universal filing blocker; unchecked status, absent reasons, wrong time/build or missing/changed declared attachments block new QA batch filing. Display missing reasons prominently in the local draft and batch review; retain them in local writeback. Human review can request further collection within separately authorized scope.

There is no universal collection directory in this skill: use the actual run's diagnostic manifest and verified PDR configuration. Do not hard-code an assumed log/dump path. No diagnostics are collected for a guide-only maintenance update. Preserve historical evidence without migration. RD-to-PM original transfer remains exempt from mandatory QA collection; never insert diagnostics text into RD original Description.

prepare-ebug-materials.ts accepts diagnostic:[{path,filename?}], fullBuild and pdrDiagnostics. It stages byte-preserving copies, adds diagnostic uploads with sizes/hashes, retains metadata and writes a separate local diagnostics section (does not alter remote Description). Batch issues carry pdrDiagnostics and corresponding diagnostic attachment rows; archived rows use existing archivedIn integrity checks. The batch digest binds metadata and files, so changes require regenerated review/approval. New PDR QA drafts lacking pdrDiagnostics show an unchecked gap; older known/partial records remain readable and are not automatically rewritten. Sample pdr-diagnostics.sample.json is synthetic missing-evidence data, not permission or actual crash evidence.

Acceptance refinements: attached files must be nonempty and log/dump identities must be distinct. Timestamp declarations use ISO8601 with timezone and valid calendar dates. Log coverage must encompass the declared reproduction interval; dump time/range must be entirely inside it, not merely overlap it. Use the actual relevant reproduction interval and evidence, not arbitrary widened dates. Local record-published-ebug writeback recomputes diagnostic gaps against current declared metadata, complete upload rows and staged bytes; it records newly discovered gaps without manufacturing remote success or blocking bookkeeping for an already-created ticket. Missing historical metadata remains unmigrated. This recheck is local consistency, not fresh remote readback.

For local publication records, keep archived diagnostic rows in archivedAttachments with path/group/archivedIn; uploadFiles lists delivered containers only. Rechecks include both inventories and verify diagnostic member bytes against SHA256 plus presence of the delivered ZIP, so valid ZIP delivery is not mislabeled missing.

## Existing-ticket diagnostic maintenance

Use only explicitly authorized BugCode/log/comment scope; no new Create, Profile save or implicit product replay. Read current ticket, complete Attachment table and actual handler/status/priority first; preserve other people's updates. Save before inventory/Description and durable intent. If a matching log already exists, reconcile bytes/comment before upload; do not blindly append duplicates. Keep the original readable filename when promoting a LOCAL_PENDING copy. Preserve original media, old guides, ZIPs and every existing attachment/link.

Record observedBuild separately from replay executable build. A different internal header needs buildAssociation reason, evidence refs and direct user-acceptance refs before treating it as resolved. Session/operation-time correlation is support; file times alone, log level FATAL or assigning the executable build to metadata does not prove log identity. Non-crash maintenance includes dumpNotApplicable reason/sourceRefs; missing dump on an actual crash remains a missing item, never not-applicable.

Save a comment with filename/hash, replay and log time ranges/timezone, internal/executable/About/TR identities and accepted difference, correlation limits, dump applicability and preserved-attachment scope. Preserve Description. Compare saved comment textContent with the intended LF text; explicitly note CRLF input normalization, not arbitrary whitespace trimming. On timeout inspect current comments before retrying.

Download the new file from the saved Attachment table and compare bytes/SHA256 to accepted source. Verify existing complete names/links unchanged and retain dated old download/hash receipts. State exactly which files were freshly downloaded; unchanged links alone are not fresh hash checks. If a download call times out after saving, reconcile actual resulting file/path/time and source-link operation before claiming success; a pre-existing same-name file is insufficient. Policy blocks remain pending, never switch transport to bypass them.

Only verified delivery promotes pendingDiagnosticAttachments to uploadFiles. Archive the old pending/local-only review and inventories, retain original/fix/guide histories, append observed comment/author/time and downloaded-byte receipt, refresh actual remote state without changing it remotely. Regenerate the primary published list and known-issue review with correct file count and no stale pending labels. Diagnostic comments must not replace the latest guide-time comment. No second create or fresh QA claims.

Optional diagnosticMaintenanceReceiptPath on record-published-ebug.ts binds a synthetic-format receipt to actual ticket, exact Description, ordered complete inventory, added-log identity, diagnostics and downloaded bytes before writes, then stores append-only/idempotent diagnosticMaintenanceReceipts. It does not perform remote actions or infer authorization/freshness. Historical partial records remain compatible without this input. When transferring a legacy BF-045 receipt to this optional format, preserve its observed1020/accepted1021 association instead of changing historical data. See ../examples/bf045-userlog-maintenance.md and ../examples/diagnostic-maintenance.sample.json.

Receipt acceptance requires userLog.status=attached, a unique ordered before inventory retained as the after prefix, exactly one appended log, and a zoned final-download timestamp no earlier than the saved explanatory comment in this completion receipt. The local recorder independently rehashes the manifest-selected staged log before writes, so a same-name redirected or changed file cannot inherit another file’s receipt. Download-before-comment workflows can download again after the saved comment to complete this optional receipt; historical partial records remain supported without fabricating timestamps.

## Direct diagnostic-panel presentation

Render build differences in the always-visible diagnostic section, not only in sourceRefs, reproduction limitations, collapsed JSON or a local audit report. Show log/dump observed internal version and corresponding executable build as separately labeled values, association reason and whether user-acceptance refs were recorded. This status describes existing evidence, not new page approval. Missing observedBuild stays visibly unknown; never backfill it from the executable. For non-crash issues, show the actual dumpNotApplicable reason directly; old records lacking it remain readable with an explicit missing-rationale notice, not an invented no-crash explanation. Preserve exact remote Description and original attachment bytes.

For an offline review refresh, enrich metadata from already accepted evidence, retain previous review/diagnostic history, regenerate review plus matching assets, and update local pointers. Check emitted HTML outside scripts/JSON for the visible diagnostic content and each delivered download entry; compare actual bytes/hashes separately. Count delivered attachments separately from archive members, retain original and historical guide, and keep pending/published labels truthful. Byte/markup checks are offline acceptance only: browser layout, image zoom, downloads and playback stay pending until permitted real-browser checks occur. Never try alternate transports to bypass a visual-review policy restriction. See diagnostic-review.sample.json and historical bf045-userlog-maintenance.md.

Offline presentation acceptance treats empty/whitespace metadata as missing. Unknown incident must say applicability is unresolved, never default to non-crash. Missing replay build cannot imply matching versions. Show missing association evidence and dump not-applicable evidence independently from any recorded user acceptance; an acceptance reference does not supply a missing technical rationale. These notices keep incomplete historical records readable without manufacturing a pass.


## 1.5.0 RD 附件補強

新 QA 草稿套用 [RD evidence rules](../../../../.claude/skills/ebug-creator/references/rd-evidence.md)：來源專案 `[Source]`、user log／crash dump／Iris Log `[RD Log]`、HTML 主要 Result 紅框；Agentic Editor 額外核對相同重現時段的 Iris Log。原始檔保留，收集時不關閉 PDR。舊格式僅供歷史驗收，不表示已滿足新規則；RD 原文轉送保留原文與原附件。


### 1.5.1 Iris 內容與回寫核對

新版 Iris 收據會從 ZIP 內的 logger／session／LLM 資料重算 build、選定啟動與完整性，並對照診斷 observedBuild；一般 user log／dump 的來源關聯仍需原生憑據，不以宣告當成事實。record-published-ebug 對新附件政策另存 attachmentPolicyGaps 並顯示在本地報告，保留原 BugCode／歷史，不因重新核對或既有建立結果自動宣稱附件已驗證。缺內部 build 不代填。詳見 rd-evidence.md。


## 1.9.0 新準備流程

新準備／修訂以 [owner handoff 整合規則](../../../../.claude/skills/ebug-creator/references/owner-handoff-1.9.md) 為準：Source 預設 ZIP／100 MB 雙預檢，receipts-v1 內容核准與執行分離，具名診斷限制、人類 Severity 裁定／依發單 project 決定的 Qt 標籤及 current index。舊格式維持相容；不得以歷史相容冒稱新政策合規，也不得回改歷史核准／Evidence。


## Agentic Editor：依 Bug Logger v1.6 選取相同時段

參考使用者提供的 `Bug Logger v1.6.zip` 中 20260611_bug_logger.ps1 的 **Iris collect Flow4**，僅移植本地唯讀複製方法，不執行附檔、不移植 Registry、HTTP 上傳或關閉程式流程：

1. 先核對本次執行檔與版本資料夾，明確指定 `%ProgramFiles%/CyberLink/PowerDirector/<版本>`、`%APPDATA%/CyberLink/PowerDirector/<主版本>`，不掃描其他版本、不自動選最新 logger。
2. 指定一個 `dmp/logger-yyMMdd-HHmmss.txt`。檔名為啟動時間，內文時間為最後活動；結束範圍為最後內文活動後 2 分鐘。開啟中的檔案 mtime 可能不更新，不能拿來代替 logger 內文時間。plan 指定時區及含時區的實際重現區間，必須完全落在該啟動範圍內。
3. 複製這組 logger、同時間 logger_MO／logger_CES、時段內 CLFileDLer；Iris/data/sessions 以每個 session 子檔的最新修改時間判斷，匹配時保留整個對話，即使它是重新開啟的舊對話。Iris/data/llm_dump 選範圍內檔案。
4. 加入必要 UserConfigure 的 ini/json/cfg/xml（排除 AIAnchorCustomImageProfile／CacheDBFiles）及 InplaceEditMenu_MDinput；設定檔是目前快照，不聲稱是歷史快照。每檔最多 32 MiB、總計最多 256 MiB，超限明列缺口，不刪減原檔或靜默丟棄。
5. logger 首行 ver 與執行檔 build 比對；不同時保留原值、對應理由與使用者接受憑據。來源複製前後檢查，寫入中的不一致快照標 uncertain。檢查對話 turns、LLM dump、Iris／Agentic log 記錄；缺件或狀態不明不算 matched。PDR 正在執行是正常狀態，不要求關閉或產生 End 行。
6. ZIP 包含 collect_info.json/txt 與每個來源快照的雜湊／時間。receipt 綁 issue ID、精確區間、build、ZIP SHA256 與每個成員 bytes；工具不刪來源、不關閉 PDR、不改 Registry、不上傳。

```text
node --import tsx scripts/iris-log.ts examples/iris-log-plan.sample.json NEW-iris-output
```

以上**只檢查計畫**，不收集。只有使用者在目前對話授權實際收集後，才可在同一指令加 `--collect`；JSON、CLI flag、skill 安裝或離線驗收都不是授權。本次開發未實際收集任何 PDR log。

新 PDR 診斷 metadata 加 `agentic: {applicable, reason, sourceRefs, irisLog?}`。Agentic Editor／聊天／Iris 行為要 applicable=true，不因標題沒寫 Agentic 就跳過。非相關問題填 false 並說明依據。irisLog 沿用 DiagnosticItem（status/path/sha256/build/observedBuild/startedAt/endedAt/sourceRefs/buildAssociation），另加 receiptPath；時間與 build 須與 replay 匹配。Iris receipt 的 buildAssociation 不能取代 DiagnosticItem 的來源與接受欄位。

缺檔填 status=missing、reason、sourceRefs；診斷區直接顯示缺件原因。適用 Agentic 卻沒有 matched receipt，或區間／build／雜湊不一致，保持 hold，不自動收集、不拿別次資料替代。離線報告的 diagnosticGaps 保留這些缺口；HTML 結構通過不等於可發單。RD 原文轉送不受這項 QA 強制收集規則影響。
