1.12.0 正式流程：[Sites＋internal browser](sites-visual-workflow.md)，使用分階段planner避免部署/登入/admission循環等待。歷史 protocol 拒絕可依當次工具接受的同private-origin HTTPS入口重新審核，不能自動擴張成永久ban；當次明確拒絕仍pending。

# 1.11.0 — 私人網站先行的視覺驗收

政策 `private-site-first-v1`：**先發布有存取控制的私人網站 → 確認部署內容與存取限制 → 優先 internal browser → 桌面／手機視覺驗收**。本文件規範未來已授權任務，不啟動部署、瀏覽器或遠端操作。歷史未通過的驗收仍是 pending。

## 發布前與存取核對

- 準備 exact reviewed version／檔案 manifest 與 contentDigest，明列頁面、支援資產、部署目的地及授權對象。使用當次可用且已授權的發布工具及既有權限；本 skill 不內建託管、不建立帳號、不讀 token、不擴張安全敏感權限。若有專用發布工具或 skill，實際發布時依其規則操作，不能自行假設服務可提供私人存取。
- 一般「視覺測試」不代表可向任何託管服務上傳資料；先確認 exact private publication 的直接授權／既有授權範圍。不明確則先完成本機準備並記錄缺口，不能以政策更新本身發布資料。
- 網站需由服務端驗證限定名單或組織受眾（allowlist／organization），不是搜尋引擎不索引、隨機路徑、unlisted、前端遮罩或僅登入任何帳號即可瀏覽。沒有可驗證受眾限制則 pending，不自動改為 public。
- 使用安全、不帶憑證或查詢參數的 HTTPS 頁面 URL。用實際觀察記錄部署成功、目前 contentDigest、匿名請求／登出訪問被拒，以及授權讀者可讀；同時檢查圖片、MD、ZIP 等支援資產沒有透過公開端點洩漏。只看到登入畫面不足以證明所有檔案受保護。
- 不要為核對匿名拒絕而登出／破壞使用者現有 session；採當次支援且允許的非登入觀察方式。無法安全取得時保留 pending。收據不含 cookies、headers、password、OTP、token 或帶憑證 URL。
- 存取核對需記 checkedAt、expiresAt、每個 exact page URL、當次 deployment/contentDigest 與 sourceRefs。過期、缺來源、不同版本、只核對首頁卻測其他頁，均不得標 ready。

## 瀏覽器與 policy 邊界

私人網站通過 admission 才使用 [internal-first-v1](browser-routing.md)。internal browser 優先；只有當次登入流程或必要功能明確不支援時，才用已授權且已登入、具所需功能的 Chrome。登入到期交使用者完成登入，unknown 能力先確認，不直接推定 unsupported。

**policy 拒絕優先於網站／瀏覽器選擇。** 部署、存取、載入、下載、截圖或其他階段被拒絕即 pending。不切換到 Chrome、API、localhost、raw CDP 或其他 surface；不把同一被拒絕內容重新託管為私人 URL 來完成被擋操作。`priorBlockedOperation=true` 現在要求逐次核對拒絕範圍，不代表內容永久封鎖。原始訊息若明確是 protocol gate，記為 protocol；未載入頁面就不能推定內容被拒。另須保留工具對 workaround／同一操作的明確限制；僅看到 HTTPS 列在允許協定中，不足以確認重新託管同一被擋作業已允許。新任務或無關操作不自動繼承拒絕；舊 unrelated-operation 路徑保留；亦可依當次工具實際接受且同private-origin的HTTPS入口、正常登入gate／內容回應，使用1.12的permitted-https-route審核。這是觀察當次可用路徑，不能以協定語法或自填旗標冒稱允許。未知範圍保持 scope-review-pending，不改寫成內容封鎖。先前 1.10.1 file: 拒絕及其歷史紀錄保留；是否可進行另一途徑須依實際允許證據判斷。

發布或表單操作結果不明時先 reconcile，不換瀏覽器重試；網站政策不增加重試、配額或受保護操作。權限／服務不支援時做本機檢查、列出解除條件；不因要完成驗收而弱化存取控制。

## 離線 admission checker

```text
node --import tsx scripts/private-visual.ts examples/private-visual.sample.json NEW-private-visual.json
node --import tsx scripts/preflight.ts private-visual examples/private-visual.sample.json NEW-preflight-private-visual.json
```

輸入 `PrivateVisual`：policy、policyDenied、priorBlockedOperation、publicationAuthorized、authorizationRef、contentDigest、now、pages；deployment 需 published／contentDigest／sourceRefs；access 需 mode、anonymousDenied、authorizedRead、assetsProtected、checkedAt、expiresAt、contentDigest、pages、sourceRefs；routing 為原 BrowserRouting。全部 observed flags 必須為真正 boolean，不能使用字串 truthiness。

歷史拒絕可加 priorDenialReview：scope（protocol/content/operation/unknown）、applicability（same-operation/unrelated-operation/unclear）、authority=explicit-tool-policy、operation（必須等於 routing.operation）、sourceRefs。1.12另支援 protocol/permitted-https-route/current-tool-response 及實際 hostedRoute，詳見新版流程。只有明確工具政策證據證實屬於無關操作時，unrelated-operation 才解除歷史範圍待核對；不是 agent 依協定名稱或使用者重申需求自行放行。當次 policyDenied=true 永遠優先。沒有 review 的舊格式仍接受並 pending；不遷移歷史收據。

輸出 selected 只表示 supplied observations 的一致性通過，execute=false，**不是已發布／已登入／已完成視覺驗收**。工具不做網路請求，不檢測網站真實權限，不認證 sourceRefs；操作者必須保存真實觀察且確保 authorizationRef 來自人類。不可用合成範例當實際授權或權限證明。

private-visual CLI：0=selected、2=pending、1=無效輸入／不能寫入新檔；不覆寫舊收據。preflight 入口保留歷史 exit 行為，以 status／gaps 判定。兩者皆不自動發布或操作瀏覽器。歷史通用 browser-route 保持相容；**新視覺任務必須用 private-visual 先行，不能只跑 browser-route 略過私人部署檢查**。

## 實際驗收與紀錄

驗收頁面包含 Quick Guide、當版新增規則及當次明列的其他頁面。記錄實際 URL、版本／manifest digest、access receipts、browser route、桌面／手機 viewport、截圖、互動與觀察到的問題；修正後部署新 digest 並重新核對存取及畫面，不能以更新 hash 取代重新觀察。只記已實際套用／擷取的尺寸；未執行列 pending，不捏造螢幕或溢出結果。

保留過去拒絕與失敗 append-only；新收據追加到目前 index／本地記錄，不覆寫歷史批准、Evidence、原圖或 release ZIP。舊版 compatibility 不宣稱符合 private-site-first-v1。網站發布與 eBug 發單是不同授權範圍，視覺驗收不修改遠端 eBug、不啟動 PDR。

1.11.0 本次只做合成離線檢查及文件更新，沒有發布私人站或進行真實視覺驗收；desktop/mobile 均 pending，歷史 1.10.1 denial 保留。
