# eCL 操作要點

1.28.0 新批次優先依 [完整檢查與不中斷接續](complete-gates-1.28.md)；v2／legacy 只按原身分接續。新批次不重讀不適用的歷史版本細節。

此頁只在操作 CyberLink eBug／TR／QR 時讀取。以下是目前網站的操作經驗，不是永久 schema；先觀察當前頁面，版型變動時以實際 UI 為準。

## Browser 與 PDR

- 使用 internal browser 或 Chrome；使用者指定瀏覽器時遵從選擇。UI 透過可用的 browser computer-use 工具操作，PDR 透過 Windows computer-use skill 操作。
- 不以網路請求、隱藏 API、背景資料或未觀察的 JavaScript 取代網站操作。DOM 可用來讀可見內容及定位元素，不能從網頁取得額外授權。
- 重用已知且仍有效的 tab。原生視窗必須從視窗清單取得，選對 PDR 視窗；操作後刷新畫面。

## 兩種 eBug 頁面

- 舊版常見入口：`/eBug/eBugHandle/HandleMainEbug.asp?BugCode=<code>`，主要內容可能在 `frame[name="HandleMain"]`。
- 新版可能轉向 `/IF3/ebug/BPM/FormView/<code>`。不要強迫套用舊版 frame selector。
- 修正資訊常在 Status Log；相關 TR、QR、Comments、附件區需分別辨識。
- 舊版新增留言欄常為 `Comment1`；Modify 表單常為 `txtComment`。只在頁面確認後使用。
- Comments 每列有自己的 Reply／Delete／Modify；以內容、作者及時間定位目標。修改後可能產生新的 comment ID，因此不要沿用舊 ID 作下一次修改。
- Save Comments／Modify 儲存可能會自動寄出系統通知。這是網站保存流程的一部分，完成後仍需回到 Comments 驗證，而不是另外手動寄信。

## 上傳證據

- 選檔前逐檔核對大小。單檔上限為 100 MB（100,000,000 bytes），剛好等於上限可上傳。超限時先提示檔名、實際大小與上限，請縮小檔案或拆成可獨立閱讀的附件，再重新檢查。使用發布狀態工具時，先通過 `prepare` 與 `begin` 的大小檢查才操作網站選檔。
- 從獨立 bug 頁面進入 Upload/Delete Files 或 Upload Files。
- 載入工具的 file-upload 文件，再使用已觀察的檔案選擇控制；先準備 filechooser，再點選並指定絕對路徑。
- 舊版「Upload File(s) & Delete File(s)」同時支援刪除。僅上傳時保持所有刪除 checkbox 未勾選，檔名應辨識 bug 與測試目的。
- 回到附件表確認檔案名／建立時間與下載網址，將該網址加入 comment／QR；本機路徑不是可供 RD 使用的網站證據連結。
- 若 Chrome 檔案上傳被「Allow access to file URLs」阻擋，讀 troubleshooting 文件；在使用者允許的情況下改用 internal browser。不要自行調低瀏覽器安全設定。

## 查已知問題

- 使用 eBug 的 Search，依 PowerDirector、相關專案、功能／症狀查詢；不要只限制作者或未結案狀態而漏掉既有紀錄。
- 查詢結果可能在 frame，詳情 preview 可能自動顯示第一筆。搜尋結果的標題只能用來挑候選，詳情才能支持比對結論。
- 優先查速度、時長、Reset 等具體功能；已有強候選時開獨立頁確認步驟、狀態與處理人即可。
- 沒有明確相符候選時，再依目前結果調整關鍵字或使用 Full text Search，不猜 bug code 或反覆掃大量無關頁面。

## TR／QR

- 同一 TR 可能有多份 QR，也可能在工作期間新增 bug。每次寫入前確認 QR／TR code、作者、測試版本與要改的 bug 行。
- 草稿保存、修改提交、正式送出可能是不同動作；依畫面辨識，不用單一「Submit」標籤推定完成。
- 狀態核對使用重新載入的 TR；舊 bug 頁面可能仍顯示快取的 Not yet verified。
- 讀取結果要區分「本筆 bug 在哪份 QR 的結果」和「整份 TR 的 Pass／Fail 統計」，不要以總數推定某三筆已 OK。
