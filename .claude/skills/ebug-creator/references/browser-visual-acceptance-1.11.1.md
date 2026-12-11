# ebug-creator 1.11.1 私人網站視覺驗收完成

2026-11-02，Asia/Taipei。此為新的實際部署與觀察，歷史 file: 拒絕、pending 收據與舊封包不覆寫。

## 私人部署與工具實際範圍

- Site：<https://ebug-creator-1111-private-visual-20261102.qa-lead905841.chatgpt.site>，project `appgprj_6ae7e992ac108191adf68eb814c2a77b`。
- 最終網站來源 commit：`2b48a1aba29e08f5490fa267bfd37cdfe37d9fae`；來源 helper 確認此 commit 已推送，再由 owner-private native deploy 保存／發布版本3，狀態 succeeded。收據保留 exact version/deployment IDs 與 archive/content hash。
- 當次 internal browser 直接開啟工具回傳的 HTTPS origin，正常呈現私站登入保護；標準登入入口短暫顯示 security verification，之後到登入表單，使用者自行完成登入。沒有重試 file:、沒有 Chrome／localhost／raw CDP 或 bypass token。
- 先前拒絕的直接原因是 file: protocol；本次獨立的、有授權與後端存取控制的 hosted HTTPS 路徑由當次工具實際接受，登入後實際讀到頁面。此新觀察取代先前「HTTPS路徑尚待確認」的當時狀態，不篡改原始拒絕或舊未執行紀錄。
- 原 no-token/no-commit 限制已由使用者明確放行為「Sites 專用短期憑證只在記憶體使用、僅網站倉庫 commit/push」。憑證走標準工具 hidden stdin，未輸出／落盤，未讀取 eBug token，主專案未 commit。

## 修正與畫面範圍

1. Quick Guide 的章節導航原本只列舊版入口；補上 1.11.1、私人驗收、internal browser 與附件維護入口。
2. 新規則頁原為整份 Markdown 文字區塊，改為可攜、無執行腳本的 HTML：分層標題、段落、清單、code 與導覽。Markdown bytes 保留、來源 SHA256 可核對。
3. 實測另發現六個編號步驟被合成長段落；補 ordered list 渲染及測試，重新發布後確認每頁 ol/li=6。
4. Quick Guide 的新規則連結改連可讀 HTML；歷史版本的未驗收文字加上當時／當次收據界線，不把歷史敘述當目前狀態。

| 最終頁面 | 1440×900 | 390×844 | 360×800 |
|---|---|---|---|
| Quick Guide | passed | passed | passed |
| 私人網站驗收規則 | passed | passed | passed |
| Internal browser 選擇規則 | passed | passed | passed |
| Policy 範圍更正 | passed | passed | passed |

共12組實際頁面／viewport，另三張最新章節導航畫面，共15張final-r2截圖；全部已逐張檢視。document scrollWidth等於clientWidth：桌面1425、手機375、窄手機345 px；無整頁橫向溢出。瀏覽器 innerWidth/innerHeight 為宣告尺寸，截圖工具產出的JPEG實際像素另列 screenshot-inventory.json，不將兩者混為一談。

圖片正常載入；新章節 anchor、規則頁連結與回 Quick Guide 導覽可用。這是desktop/mobile viewport驗收，不是實體手機、觸控或所有舊範例的完整功能回歸。結束已重設 viewport override，保留 Quick Guide 為 deliverable。

## 存取與離線驗證

- get_site：owner、custom、allowlist1、groups/workspace groups/tenant groups全0。
- 57個已發布檔案／首頁／實際canonical頁面路徑，匿名獨立GET全數401且顯示登入保護；包含圖片與MD。沒使用cookies、authorization header或bypass token，也未登出使用者現有session。
- 使用者正常登入後，internal browser 實際讀回4頁內容並截圖；Quick Guide 圖片 complete/naturalWidth 有效。
- TypeScript檢查與完整363/363測試通過，受影響Quick Guide/renderer10項測試通過。新增renderer測試涵蓋可讀結構、編號清單、escaping、安全連結、來源保留及決定性重建。

## 保留失敗與相容

第一次桌面截圖回覆Unable to capture screenshot，沒有policy拒絕；在同一internal browser切換實際尺寸與頁面後恢復，原失敗不改標成功。初版原圖、interim metrics、最終圖均保留。別名頁的缺MD連結由本機檢查攔住並修正；一次無stdin helper在JSON parsing即退出，未進行Git；JPEG metadata改用標準庫讀取，未安裝PIL。詳見retained-failures.json。

## 證據位置

- Skill內：`assets/visual-acceptance-1.11.1/final-r2/` 保存15張JPEG、browser-metrics.json、navigation-checks.json。
- 原始工作資料：`.scratch/sites/ebug-creator-1111-private-visual-20261102/`，含標準source/push/deploy/access安全收據及獨立網站.git。
- 完成收據：`.scratch/ebug-creator-upgrade-1.11.1/visual-acceptance-20261102/acceptance-receipt.json`，另存發布manifest、截圖hash/像素、匿名存取與完整回歸log。

未修改遠端 eBug、未重跑 PDR、未讀取 eBug token、未 commit 主專案。歷史待驗收、失敗與版本包原樣保留；本次passed只適用明列頁面、版本及尺寸。
