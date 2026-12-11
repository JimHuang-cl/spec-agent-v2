# 發單前檢查（review-v1）

新準備／改版的 QA 草稿使用 `filingPolicy: "review-v1"` 與 `filingChecks`；HumanPlan 填入 filingChecks 後，產生器同步輸出政策、Description、AI MD 與內含 HTML。歷史未標記草稿仍可讀，但不代表完成新版檢查；本次要套用新版時須補齊並重審。RD → PM 原文 Description 不套格式、不重寫、不要求 QA 最簡重播；保留既有轉送與 PM 路由。

## 最簡流程：確認過才說確認過

`minimal.status` 為 confirmed（已有簡化成功證據）、project-dependent（已確認仍需指定專案／素材）或 not-checked（尚未驗證簡化）。必填 reason；前兩者必須有 sourceRefs。未確認時直接說「目前沿用原專案重現，尚未測試空白專案是否也會發生」，不要寫成已證明必要或已排除其他原因。not-checked 本身不要求額外測試，也不取代既有精確重播門檻；需要原專案時完整交付。不得為了縮短而刪除必要操作。沒有固定步驟數。

## Result／Expected：英文加中文摘要

`bilingual` 記錄 actualEnglish、actualChinese、expectedEnglish、expectedChinese、reviewed（嚴格 true）與 sourceRefs。每段英文下一行為 `中文摘要：...`；中文要與英文同範圍、相同觀察和不確定性。兩行 Summary 仍是簡短實際／預期，不增加英文重複摘要。工具檢查文字一致，語意等價、是否為英文／繁中及證據是否支持，仍須人工／AI 實際審閱；不能以 reviewed 取代證據。HumanPlan.actual／expected 與對應中文摘要一致，詳細操作留 For AI MD。 在同一次草稿審閱中，將 Summary 的「實際／預期」及兩段中文摘要逐行讀成自然的繁體中文，再逐對核對英文與繁中是否保留同一操作條件、觀察、範圍及不確定性。產品名稱、UI 原文及識別碼保留原樣。發現差異時先修訂草稿再走原核准流程；此項不另設確認。

## 分派：有理由的預填

routing.category：function → RD；ux → PM；translation → PC-Doc；advertising → Marketing。這是建議，須保存 reason、proposedOwner 及 liveOptionRefs（目前表單實際選項）。若責任分工有例外，另填 overrideReason；草稿 owner 必須與核准的 proposedOwner 一致。UI 外觀問題不一律等於 UX，按實際影響分類。勿改 Main Handler 或把嚴重度／Problem Type 與 Bug Belong 混為一談。遠端實際 bugBelong 仍逐欄讀回。分派變更使既有對話核准失效。

## 關聯：與查重分開

linked.status：none（查過沒有相關單）、related（有相關但非相同問題）、unknown（查詢未完成／失敗，hold）。保存 searchRefs 與 reason；related.items 每筆含 bugCode、difference、readbackRefs。差異需說明觸發、結果或範圍；真正重複仍依 dedupe／known 流程，不因建立關聯就再發一張。none 不得帶關聯項目，related 不得空清單，同一 BugCode 不重複。

核准前顯示預計建立的正式 Linked Ebug 及差異；此清單受 batch digest／審核頁 SHA256 與對話核准綁定。新單建立前 readbackRefs 可空白，頁面明示「待建立後讀回」，不能宣稱已完成。正式建立／變更關聯必須在當次核准範圍，不能藉查重或離線檢查修改遠端。

送出後在 PublicationReceipt 填相同 filingPolicy／filingChecks，以及 observed.linkedEbugs 實際列表；各相關單 readbackRefs 記錄正式 Linked Ebug 欄位或活動的讀回來源。將送出後補齊的讀回 refs 同步保存於本地 manifest，保留核准時 batch 快照與既有歷史，不回改核准檔。新政策的本地發單回寫要求 publicationReceipt，並核對其 metadata 與 manifest 一致；無讀回不可標為核對完成。缺關聯時報 pending，不盲目重建問題單。

可單獨離線檢查供應的讀回資料：

```text
node --import tsx scripts/filing-checks.ts examples/linked-readback.sample.json
```

只讀 JSON，驗證預計關聯與實際代碼／憑據，不會存取遠端或授權操作。全例均為合成，不能當實際查重、原生重播或發布憑據。

舊有 title、severity、診斷、原圖／裁切、附件去重及 SHA256、重播、Save 目標識別與對話核准全部保留；本規則不要求固定 5 MB、固定 Misc.、強制重新錄影或自動取消舊單。

## 1.7.1 一致性補強

只接受明列的四種分派類別，例外理由只能更改負責群組，不能新增類別。中英結果必須在唯一、完整的 Result／Expect Result 章節，不能以其他段落中的引用充數。Linked Ebug 獨立讀回檢查也核對搜尋依據、差異、代碼格式與重複資料。

草稿、批次與本地回寫檢查相同的內外層 metadata；內含 HTML／MD 已宣告新版檢查時，不能只移除外層 filingPolicy／filingChecks 退回歷史相容。送出後允許向 local manifest 的 linked.items.readbackRefs 補觀察來源，其他核准計畫不得改變；內含 MD 與原核准快照維持原樣。新增讀回資料不會回頭授權新關聯。缺漏或錯誤的關聯清單應在審核頁明示缺口，不使整頁無法產生。

相關單合成範例：`examples/linked-readback-related.sample.json`。不能當真實遠端憑據。


## 1.8.0 current-policy overlay

New/revised QA drafts follow [filing integrity](filing-integrity.md), including English prose outside permitted Chinese summaries, prior-year highly similar formal links, evidence-support review versus new replay, dedicated Linked Bug Save, and current-state/immutable-history separation. Historical examples remain historical; do not silently rewrite them or treat unmarked compatibility as current-policy compliance.
