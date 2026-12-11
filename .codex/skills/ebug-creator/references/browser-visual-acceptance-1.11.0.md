# 1.11.0 視覺驗收 — pending（既有 policy 拒絕範圍）

日期：2026-11-02，Asia/Taipei。

本次收到明確要求：先發布有存取控制的私人網站，再優先 internal browser 驗收 Quick Guide 與新增規則。這是發布／驗收的使用者意圖，但不解除先前工具的 security policy。

## Admission 結果

1.10.1 嘗試以 internal browser 開啟本機 Quick Guide，工具明確拒絕 file: URL，並禁止藉由 workaround、indirect execution、alternate browser surface 等完成相同被擋操作。原始紀錄見 [1.10.1 acceptance](browser-visual-acceptance-1.10.1.md)。

本次仍含 Quick Guide 及相同視覺驗收目的；不把改版本／重新託管當成解除拒絕。依 [private-site-first-v1](private-visual.md)，將 priorBlockedOperation=true 交離線 admission；結果 status=pending、browser=null、execute=false，reason 為 policy-denied，禁止用發布／鏡像繞過。

**本次沒有再次呼叫瀏覽器，也沒有新 policy 拒絕事件**；這是既有拒絕範圍在前置檢查被攔截。沒有發布私人網站、產生可用網站 URL、測試存取權限、操作 Chrome／localhost／其他 renderer。

## 未執行矩陣

| 頁面 | 桌面1440×900 | 手機390×844 | 窄手機360×800 |
|---|---|---|---|
| 1.11.0 Quick Guide | pending | pending | pending |
| 新私人網站規則說明 | pending | pending | pending |

尺寸為計畫，不代表已套用；未載入頁面、未取得截圖／溢出量測，未宣稱有或沒有視覺問題。因此沒有推測修改 CSS 或拿歷史圖片充當本次驗收。

## 獨立本機驗證與收據

Quick Guide 結構／連結、browser-routing 與 private-visual 回歸 **30/30 通過**，不等於視覺驗收。收據位於 `.scratch/ebug-creator-upgrade-1.11.0/visual-acceptance-20261102/`：source-manifest.json 綁定當時頁面 bytes／hash，admission-input.json、admission-result.json 保留實際前置判定，offline-checks.log 保留本次結果。

既有版本封包、release manifest、原拒絕紀錄保持不變。本文件追加 acceptance 狀態，不把規則升級或離線通過冒稱私人部署／桌面手機通過。沒有修改遠端 eBug、重跑 PDR、讀取 token 或 commit。

解除條件：須有不屬於繞過既有拒絕的、明確允許的驗收途徑或實際 policy 狀態變更；不能僅因再次請求／更新版本／切換URL就復活原被擋操作。本次不擴張權限或要求使用者提供憑證。
