# 1.30.0：[UX] 批次詢問與只驗新版報告

## 開始前只問一次

新批次讀完 bug 標題／標籤與修正資訊後、投入舊版尋找／安裝／重現之前，主動盤點明列 `[UX]` 案件。`[UI]`、一般文案或「感覺是 UX」不自行等同 `[UX]`。先核對適用使用者原訊息與既有授權；已有本次案件、TR、目標版本的 skip_old 授權不重問。

未有適用授權時，集中列出本批尚未執行舊版的 UX 案件，一次詢問：

> 本批有 N 筆 [UX] 案件：〈完整 Bug Code 清單〉。是否略過這些案件的舊版重現，僅依原單步驟與 Expected 驗證新版？報告將明示「舊版未驗證」，不宣稱完成修復前後對照。可選全部略過、保留舊版或指定部分案件。

`[UX]` 只是詢問觸發，不是自動略過授權。文案、間距、對齊、初始值通常較適合新版判讀；若修正涉及狀態保留、Undo/Redo、專案存讀或操作流程，說明哪些案件仍建議保留舊版對照與原因，讓使用者選擇；不是額外強制逐筆批准。不因詢問而中止其他已授權工作。

等待期間可讀原單／本次修正、整理素材與副本、查看 Expected 及準備本機草稿，並處理其他可獨立案件；尚未決定的 UX 版本執行步驟先暫停。沒有回覆不代表同意。已開始／完成舊版執行的案件不再問「是否省略已做的舊版」；舊版未重現仍依原例外規則處理。

同意後只把明列案件記入既有 authorizations：action=skip_old，明列 bugs/builds/trs，保留可信原訊息 source_ref/review_ref；各案 old.status=skipped、note 寫原因、exception_authorization_refs 引用該授權。略過的是舊版執行；原單、Expected、修正、素材、新版原案與風險加測仍要做。未來批次、新增 bug、不同目標版本不自動套用。使用者改選保留舊版時同步撤銷適用 skip_old，不能讓舊批准蓋過新決定。

## 唯讀預檢

```text
python -X utf8 -B scripts/verification_preflight.py ux-old batch-input.json
```

輸入最少有 tr、build、bugs（bug＋來自原單的 title／short_description 或 tags），可帶既有 authorizations。輸出 ask_once_for、already_authorized、pending_existing_question、keep_old、question 與 pause_only，不改檔、不操作網站、不改測試狀態。`plan` 也包含 ux_old_preflight；未完成結果或重複範圍會保留缺口，不能拖停其他證據檢查。合成輸入範例見 [ux-old-batch.sample.json](../examples/ux-old-batch.sample.json)。

接續時可帶 ux_old_prompt_history，每筆包含 bugs/tr/build、status=pending 或 keep_old 及實際問題／回覆的 source_ref，避免重問相同案件。它只記「已問／選保留」，不能授權 skip_old；真正略過仍由 authorizations 及可信原訊息核對。不得填假歷史來隱藏必須詢問的決定。

## 舊版未執行時的 HTML

新 v3 報告依統一結果自動選擇：old.status 為 skipped／not_run 時使用 verification_mode=new_only，帶入 old_verification 的狀態、原因及（skipped 時的）authorization_refs。不能手寫 comparison 假裝已測；實際舊版已執行時也不能用 new_only 隱藏結果。未執行或未經批准不能靠版型取得 OK；既有授權、步驟、證據與 PASS 閘門仍有效。

- 首屏顯示「新版原案：OK／NG／未完成／未執行」及醒目的「舊版未驗證」、原因、略過授權來源；不寫「已完成修正前後對照」。
- 新版原案依測項單欄呈現，不留空白舊版欄；比較表改為「觀察位置／預期基準／新版實際結果／依據與限制」。
- 加測與版本／環境仍獨立；About 只放實際執行版本，沒有舊版實測不補造舊版 About。
- 可用 reference 並排「基準來源（非本次舊版實測）」與「新版」。images 角色分別 side=baseline／new，基準必須有 source_ref，清楚指出 PM 規格、原單圖片或歷史來源及本次未執行。不能把基準角色標 old。歷史圖片不等於本次執行。
- bound 報告的 reference 基準圖須以 source_ref 綁定同一份已審 expected/source 原生資產與 hash；新版圖仍須為已審本次實測資產。文字、補充敘述及圖說仍需語意審閱，不能由標籤推斷一致。

可攜合成示例：[單欄新版](../examples/verification-new-only.sample.json)／[基準來源與新版](../examples/verification-reference.sample.json)。用 build_evidence_html.py 產生到新的本機檔；均不是產品證據或授權。此新增變體已於 2026-11-05 以合成示例完成 Chrome 桌面／手機尺寸視覺及互動驗收，見 [實際收據](../assets/verification-layout-130-acceptance-20261105/index.html)。兩份被測 HTML 原樣封存，共 7 張圖、14 次開啟／100%／適合視窗／關閉；每版首圖另測放大縮小。這不是未來產品報告的 display_review，實際新報告仍需逐次檢視。既有四筆瀏覽器驗收封存維持原樣，不挪作此新增變體的收據。


1.30.1 已修正 reference 左右圖片頂端高度差，包含長來源、長標題及單側長標註，並完成桌面／手機／縮放回歸；詳見 [對齊機制與驗收](reference-alignment-1.30.1.md)。先前 1.30.0 收據的高度差觀察保留為歷史，不回寫成當時已修正。
