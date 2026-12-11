# ebug-creator 1.12.0 整合驗證

日期：2026-11-02，Asia/Taipei。

> 以下保留規則整合／開發階段的原始紀錄；其中 pending 及未發布描述只指該階段。後續真實私人網站驗收已完成，見 [本版視覺驗收](browser-visual-acceptance-1.12.0.md)。

## 實作

- 新增 Sites private visual 分階段離線planner／preflight sites-visual：註冊與ID重用、當次受控HTTPS入口、登入等待期間繼續獨立已授權來源工作、實際auth_mode、獨立Site Git root/project_id、exact push/archive/deployment綁定、未知結果reconcile、anonymous/authorized資產核對、當次digest/page/dimension/screenshot矩陣與完成清理。
- 新private-visual加法審核：歷史protocol拒絕可依當次工具實際接受的同private-origin HTTPS入口觀察審核；current denial、內容／操作限制、不明或缺來源仍pending。保留legacy unrelated-operation路徑。
- AGENTS.md同步成功流程，明確Site短期憑證僅記憶體及標準hidden stdin、commit/push僅獨立網站倉庫、不可輸出/落盤憑證、不可讀eBug token、不可commit主專案或利用bypass token登入。部署／登入／能力選擇／視覺結果分開記錄，歷史file:拒絕不自動轉成永久HTTPS ban。
- 更新SKILL、Quick Guide、維護/發布/路由/capabilities文件，新增完整流程MD及可讀HTML、合成metadata範例。規則renderer保留來源hash、語意標題/清單/code，支援新版流程頁。

## 測試與相容

- TypeScript：npx tsc --noEmit --pretty false 通過。
- 完整回歸380/380通過；較1.11.1新增17項測試（15階段planner、2個current HTTPS route審核）。
- 針對planner/private-visual32項亦通過；CLI範例sites-visual-workflow與preflight sites-visual實際執行，輸出完全一致：source-access-in-memory ready、visualLogin=needs-human、execute=false。這是合成資料，沒有取得憑證。
- negative cases包括：current policy、同操作禁止、不明scope、非private受眾、不安全origin、缺授權、actual http_extra_header vs work_proxy、main Git root、project mismatch、未知push/deploy、錯commit/archive、過期digest截圖、重複/缺頁/跨站矩陣、缺screen/sourceRefs、錯誤輸入不回顯原資料、禁止覆寫收據。
- 本次AGENTS修改只在Visual acceptance區段；之前與之後所有內容均與開工快照一致。
- 比較pre-existing-1.11.1.zip：204件既有assets與browser-visual-acceptance文件bytes完全相同；1.11.1實際成功收據、舊pending/denial與舊ZIP均保留。依賴版本未變，未安裝套件。
- 1.12.0新增介面/文件的真實私人站/桌面手機視覺驗收pending；1.11.1的12組成功只證明其當時版本，不當成本版已通過。

## 邊界

本次只做本機程式、文件、合成測試與封包，沒有呼叫Sites發布/credential工具、沒有開瀏覽器、沒有任何commit/push、沒有修改遠端eBug、沒有重跑PDR或讀eBug token。planner不接收credential值、不執行遠端動作；JSON一致性不替代實際人類授權或工具觀察。

分享包保留package-lock與安裝文件，獨立接收端需依sharing.md安裝鎖定依賴。本次用repo既有runtime完成測試，不宣稱任意環境開箱即用。
