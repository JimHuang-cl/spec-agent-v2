---
name: powerdirector-bug-verify
description: 驗證 CyberLink eBug／TR 中的 PowerDirector PC 修復，先用原 bug 舊版重現，再用待驗證版本驗證，依修正資訊安排每筆最多 30 分鐘的高影響延伸測試、附證據與繁中 comment，並準備 QR 草稿。適用於 bug verify、修復回歸、side effect check；不適用於 PM 規格測試案例產生。
---

# 桌面產品 bug 驗證

In this checkout, read `preferences/qa-reports.md`, `preferences/ebugs.md` and, before actual testing, the applicable run preferences. Read the feature's knowledge brief with `--for verify`. Repository prohibitions and current authorization take precedence over imported comment/publication instructions.

**Repository product profile (2026-12-11).** Resolve the task's product/platform and run `node scripts/profile.ts <product> powerdirector-bug-verify --platform <platform>` from the repo root. Apply that profile's installation discovery, product identity and environment examples. A missing product configuration is a gap; do not borrow another product's paths or assume a build.

現行版本 **1.33.9**。版本一致性只核對完整版號／build；365、Essential 等版本類型及 SR 照實記錄，差異不作為阻擋條件。唯讀實例驗收見 [唯讀實例](references/qr261112-0010-readonly-acceptance-1.33.9.md)。

版本 **1.33.8**。QR 保存回查及最終稽核重新核對標準摘要，接續舊發布紀錄亦適用。

版本 **1.33.7**。新建與修改 QR 的對外摘要一律省略零計數，歷史唯讀回查接受原格式。

版本 **1.33.6**。實測前必須主動提醒並核對目標 TR 與新版 產品 About 的完整 build。

版本 **1.33.5**。eBug 上傳前逐檔檢查 100 MB 上限，見 [上傳證據](references/ecl-workflow.md#上傳證據)。

版本 **1.33.4**。依 [批次紀錄](references/batch-record.md) 集中預檢、安排版本及重用可核對的紀錄。

版本 **1.33.3**。按任務載入規則，瀏覽器只回傳當前驗證所需欄位。詳見 [版本紀錄](references/release-history.md)。

實測前先向使用者列出目標 TR、bug code、TR 要求的完整 build 與新版 產品 About 實際 build。兩者一致才執行新版驗證，未確認或不符時暫停受影響案件的新版驗證。每次切版或接續重新核對。舊版重現依原案版本獨立記錄。先核對現有紀錄及使用者授權。依指定範圍執行，沿用有效授權。QR 正式提交需明確授權，結果不明先回查。缺關鍵步驟、判定或證據時記未完成。用繁中台灣用語，保留 bug code、build、SR 與素材原名。

## 按任務載入

進入對應階段才讀該列，已讀且未變更的內容沿用。歷史紀錄只在追溯版本時讀。

| 任務 | 入口 |
|---|---|
| 唯讀回查附件或圖片 | [唯讀瀏覽器回查](references/browser-readback.md)。完整歷史批次對帳再讀 [existing 流程](references/complete-gates-1.28.md) 的對應小節。 |
| 新批次／實測／接續 | [實測與發布工作流程](references/verification-workflow.md) 的分階段表及 [完整閘門](references/complete-gates-1.28.md)。測前執行 [UX 舊版預檢](references/ux-old-and-new-only.md)，依 [驗收範圍](references/acceptance-scope-and-qr-edit-1.33.md) 判定。有 Creator 來源時測前依 [結果閘門與交接](references/result-gate-handoff.md) 匯入。 |
| 建立 HTML／審核證據 | [HTML 證據](references/html-evidence.md)、[語意審核](references/semantic-evidence-review.md) 與完整閘門的報告階段。 |
| 準備留言／QR 或發布 | 工作流程的發布約束、[結果閘門](references/result-gate-handoff.md)、[留言及 QR 格式](references/comments-zh-tw.md)、[發布流程](references/publication.md) 與完整閘門的發布階段。 |
| 修改已提交 QR | 工作流程發布約束及 [既有 QR 更正](references/acceptance-scope-and-qr-edit-1.33.md)。 |
| 跨 TR 沿用、離線補驗或舊 v2 接續 | 分別載入 [跨 TR 發布接續](references/historical-publication-resume-1.32.md)、[離線補驗](references/offline-reconstruction-1.31.md) 或 [v2 閘門](references/publication-gates-1.27.md)。 |
| 安裝或分享 | [分享與獨立使用](references/sharing.md)。 |

新批次用 publication-v3、pdr-result-v1、semantic-v1、source-scope-v1。舊版重現後才驗新版，例外依既有流程。各版用獨立專案副本，每筆新版延伸累計最多 30 分鐘。完成時回報實測結果、未測範圍、紀錄與本機 HTML，已核對遠端附件時附正式連結。
