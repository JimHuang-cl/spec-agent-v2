# 1.12.0 — 成功的 Sites 私人發布與 internal browser 驗收流程

本文件整合 [1.11.1 實際驗收](browser-visual-acceptance-1.11.1.md)：owner-private Sites、標準來源 helper、使用者完成正常 ChatGPT 登入後，以 internal browser 驗收4頁×3尺寸，57條匿名路徑回401。該收據只證明當時版本；不是本版已驗收，也不是所有後續網站的授權或安全保證。

## 先分清楚規則與實際觀察

file: 在載入前被 protocol gate 拒絕，不能推定內容被封鎖或私人HTTPS永久不可用。對已授權網站任務，使用實際工具回傳的 Site origin 和正常 internal browser API 核對當次入口；正常登入頁／已授權內容／當次明確拒絕才是後續判斷依據，不要求工具根本沒有提供的抽象「額外放行 API」。不要只根據HTTPS字樣自我放行，也不要改寫原始拒絕或忽略仍適用於當次操作的反繞過限制。

當次 private HTTPS/操作若被明確拒絕，保持 pending，不換 Chrome、localhost、API、raw CDP 或重新託管被擋操作。一般 timeout、登入到期、短暫截圖失敗、尚未發布的404，需記原錯誤和實際狀態，不擅自標 policy。能力未知就確認；登入 gate 交使用者正常登入，不能索取密碼/OTP/cookie 或使用 bypass token。

## 正式執行順序

1. **查當次工具與既有 Site**：先確認工具有提供 Sites 與 internal browser；讀 `.openai/hosting.json`，原樣重用 project_id，沒有對應 ID 且確定沒建立過才 register一次。create intent／不確定結果先 reconcile，不能重建站來猜 auth_mode。僅記 auth_mode、ID、狀態、URL、access counts 等安全欄位，不輸出原始含憑證的回應。
2. **核對私人受眾與 HTTPS 入口**：get_site 確認 owner-private（owner、唯一允許owner、無groups）；使用工具實際回傳的 origin，不猜domain、不把 expected_url 當已上線。透過 internal browser 觀察入口；需要登入時請使用者自行完成正常流程。此階段不讀local file URL、不啟用localhost伺服器。
3. **並行處理登入等待與本機來源**：正常登入尚未完成，不必停止可獨立執行的已授權來源準備/發布；但視覺結果仍 pending-login，不能拿登入頁當內容通過。對規則頁可用 `render-rule-pages.ts` 生成有標題、清單、code與來源hash的HTML；Quick Guide連結與本機資產先檢查，不安裝不必要依賴。
4. **網站專用來源與短期憑證**：在獨立網站checkout使用 Sites正式source helper。只准提交該網站來源；helper前後確認 Git root、無覆寫Git env、Site manifest project_id。主專案不commit/push、不同網站不混用憑證。依實際 auth_mode：work_proxy由Work在executor外驗證；http_extra_header可在已授權的記憶體規則下使用短期Site credential，不必強制尋找work_proxy。不得讀eBug token或換用其他憑證。
5. **hidden stdin → Site-only commit/push → archive**：實際發布時讀取當次可用的 Sites skill，依正式helper走hidden stdin，只把完整來源credential留在執行記憶體。不能放argv、檔案、remote URL、Git config、log、review或report；不要印出整份tool result。開啟結果、source commit與archive用工具回傳值，不自己猜SHA。保留推送/封裝安全收據，使用後清除記憶體credential。這個skill的離線planner不需要也不接受credential值。
6. **原生私人部署與讀回**：確認owner-private後，以 `save_version_and_deploy_private` 等當次支援的原生私人操作部署exact pushed source/archive，不做public fallback或修改sharing。成功狀態與URL才證明已部署；pending/building/publishing只查既有deployment，uncertain先reconcile，保存已知version_id避免重複save。
7. **核對存取與版本**：匿名不帶cookie/auth/bypass token請求scoped頁面、canonical/alias與圖片/MD等資產，確認被拒；保留狀態與安全摘要，不保存敏感登入body/header。不要登出使用者session。正常登入後透過internal browser實際讀到預期內容、圖片、連結及來源版本；登入gate本身不證明全部資產受保護。用部署commit/archive及scoped manifest綁定，不拿舊同名下載或舊畫面當新版本。
8. **尺寸/互動/截圖驗收**：使用internal browser文件化viewport與screenshot API；記實際innerWidth/innerHeight、clientWidth/scrollWidth、頁面/圖片/導覽與截圖。viewport與JPEG bitmap尺寸分開；手機尺寸不代表實體觸控測試。必要時在同一瀏覽器經實際導航/尺寸變更後重新確認短暫capture錯誤，保留原失敗，不盲目重試或改走raw CDP。只有明確不支援必要功能才走已授權Chrome；policy denial絕不fallback。
9. **修正、重新部署與完成**：修實際觀察到的問題、跑受影響測試與TypeScript檢查；重新推送/私人部署後，對變動版本重做存取與畫面核對。每頁/尺寸/manifest digest要有當次實際觀察與screenshot ref，缺件pending；修正hash不是補出觀察。重設viewport，保留可用tab；追加receipt、舊錯誤與歷史pending，不改舊Evidence或release ZIP。用current-state/index指向最新結果。

此流程遵從當次工具能力和權限；沒有Sites／browser／登入／private access就記具體gap，不建立替代工具繞過。工具可用與tool允許單一入口，也不自動證明後續所有動作可用。

## 可重用離線階段規劃器

```text
node --import tsx scripts/sites-visual-workflow.ts examples/sites-visual-workflow.sample.json NEW-sites-plan.json
node --import tsx scripts/preflight.ts sites-visual examples/sites-visual-workflow.sample.json NEW-preflight-sites-plan.json
```

`SitesVisualState`只放安全metadata：policy/currentDenied/sameOperationProhibited/scopeUnclear/historicalFileDenied；authority；Site identity/audience/tool origin；當次route狀態；source的auth_mode/獨立Git root/manifest identity/dirty與verified commit/archive；deployment狀態/commit/receipt；access摘要/digest；BrowserRouting；required page/width/height（同private origin、安全頁面路徑）與實際observations（相同digest、passed、screenshotRef、sourceRefs）。**不放credential、token、headers、cookies、password或OTP。** 所有sourceRefs都仍須操作者確認，不是JSON自行授權或認證。這些內部JSON由agent整理實際授權/觀察，不要求使用者匯出決策檔或重複核准既有相同範圍。

next列出下一個合法階段；execute=false，工具不執行任何網路、Git、憑證或browser行為。ready不是已執行，complete只表示supplied整套狀態一致（仍需核對真實收據）；pending列具體gap。正常登入等待會標visualLogin=needs-human，但仍允許獨立source/deployment next，避免不必要的人類handoff。unknown push/deploy/registration會reconcile，從不重設預算或blind retry。

CLI exit0為ready/complete，2為pending，1為不合法輸入/不能寫入新輸出；不覆寫既有收據。preflight維持既有exit語義，讀status/next/gaps。與舊private-visual/browser-route相容，但真實完整任務不能只靠一個routing結果當驗收完成。

## 歷史範圍審核的加法欄位

`private-visual.ts` 保留 priorDenialReview 的舊 unrelated-operation/explicit-tool-policy 路徑。新增 protocol + permitted-https-route + current-tool-response，需 operation匹配、同一private origin的實際hostedRoute URL、login-gate或authorized-content結果及sourceRefs。只對歷史protocol拒絕有效，content/operation拒絕不能套用；當次policyDenied永遠優先。沒有實際route證據或只有HTTPS字樣仍pending；不修改歷史boolean、不杜撰工具放行聲明。

完整private-visual仍需目前部署、digest、fresh access、全部page/asset/authorized observations，不會因新route欄位就跳過驗收。新planner用於分階段避免循環等待，final admission/receipt用於結束核對。

## 本版驗證邊界

1.12.0 規則整合階段只執行了本機程式/文件/合成fixture測試；該階段沒有發布網站或操作瀏覽器。後續已授權的私人部署與視覺驗收另有當次收據；依其實際版本、頁面、尺寸與觀察判定，不將本段歷史狀態當作目前進度。1.11.1成功的private-site/12-case/57-path收據保留，不沿用舊截圖當本版通過。
