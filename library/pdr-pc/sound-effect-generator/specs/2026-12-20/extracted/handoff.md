## OQ-SEG-002
按下 Generate 後，何時扣點？全部失敗、逾時或只成功部分結果時，最後應扣多少？

交給 RD：請提供扣點時機（按下 Generate 時或成功後），以及全部失敗、逾時、部分成功時的最終扣點與退點規則，並說明使用者在哪裡看得到退點結果。

RD回覆: 是否扣點，以 Apply Effect（送出生成）為分界，之前失敗不扣點，之後才扣。之後失敗是否退點，由伺服器依 task 最後的狀態決定，須留意在按下Generate 以後會有Creation Session 跟Apply Effect 兩個階段。

**不扣點（送出生成前就失敗）**
- 點數不足
- 提示詞含不允許的內容
- 連不上伺服器
- 翻譯服務 503

**已扣點，伺服器會自動退點**
- 伺服器生成失敗，task 狀態是 Error 或 Unsupported。

**已扣點，不退點**
- 伺服器回 Timeout 狀態：API 規格沒有把這個狀態列入自動退點。
- 伺服器已生成完成，但下載或存檔失敗（重試 3 次仍失敗、空間不足、沒有權限）。
- 查詢結果時斷網超過 60 秒，伺服器照樣把 task 跑完，跑成功就不退點，使用者也拿不到檔案。

## OQ-SEG-003
生成中無法按 X 或取消，從何時開始計算、多久會退出等待？

交給 RD：請提供逾時門檻與起算點，並確認服務持續回報進度時是否會延長等待。

RD回覆: 逾時由伺服器判定。
- 伺服器回 Timeout 時，顯示「Generation is taking too long. Please try again later.」。伺服器端單次處理上限是 10 分鐘。
- 進度百分比是模擬的：30 秒內由 0% 跑到 99%，之後停在 99%，直到結果回來才補到 100%。
- 網路中斷：
  - Apply 之前（建立 session 階段）：持續重試，網路恢復後照常完成，這段尚未扣點。
  - Apply 之後（查詢結果階段）：連續查詢失敗會重試 60 秒，期間恢復就照常完成並下載；超過 60 秒判定該結果失敗。

## OQ-SEG-013
如果進度還沒跑完就關閉 PowerDirector、程式當機或網路中斷，回來後能否看到已完成的音效？

交給 RD：請說明生成中關閉 PowerDirector、當機或斷線時，是否有關閉前提示、工作是否繼續、已完成的結果能否找回（往哪裡找），以及各情況的扣點規則。

RD回覆: 生成中不能關閉。
- 生成遮罩蓋住 X，Esc 與 Alt+F4 都不作用。生成中也無法從主視窗關閉 PDR。
- 當機或被強制結束：
  - 已扣點的不退點。
  - 已下載但還沒改名的檔案，會以 `~SoundEffectGen_<pid>_<n>.mp3` 留在下載資料夾，不會出現在 My AI Sound Effect。
- 斷線：
  - 建立 session 前斷線：直接失敗，不扣點。
  - 建立 session 階段斷線：持續重試，網路恢復即完成，不扣點。
  - Apply 之後斷線：重試 60 秒，恢復就完成；否則該結果算失敗：
    - 全部結果都失敗：「Couldn't generate sound effects. Please try again.」
    - 只有部分失敗：「%d of %d sound effects couldn't be generated.」（失敗數 / 總數，例如「1 of 4 sound effects couldn't be generated.」）
  - 翻譯服務 503，重試仍失敗：「We couldn't connect to the service right now. Please try again later.」，按鈕 Try Again / Cancel，Try Again 只重跑失敗的結果。

## OQ-SEG-017
音效已生成，但預設資料夾因空間不足或權限無法存檔時，使用者看得到結果嗎？可以補下載嗎？

交給 RD：請說明生成成功但檔案存不下來（空間不足、權限）時的訊息、結果是否顯示、能否重試下載，以及是否另外扣點。

RD回覆: 下載失敗或寫檔失敗，都視為生成失敗。
- 下載失敗會重試 3 次，間隔 1 秒。仍失敗或寫檔失敗（空間不足、權限）時，視同生成失敗，介面上不區分生成失敗與存檔失敗：
  - 全部結果都失敗：顯示「Couldn't generate sound effects. Please try again.」
  - 只有部分失敗：顯示「%d of %d sound effects couldn't be generated.」（失敗數 / 總數，例如「1 of 4 sound effects couldn't be generated.」）
- 已扣點不退，不保留給使用者重新下載。
- 改名為 Sound_YYYYMMDD_n 失敗時，保留暫存檔名，照常列出。
- cache寫入失敗時，檔案會出現在 Recent Gen，但不會進 My AI Sound Effect。
- 目前沒有讓使用者手動重新下載的入口，AI Spec 也沒有定義這個情況。如果需要補下載，要請 PM 定義介面和流程或者提及比照某功能辦理

## OQ-SEG-001
生成完成後，在哪個資料夾找得到檔案？使用者能改存放位置嗎？

交給 RD：沿用 Music Generator，請提供實際預設路徑，並確認使用者能否修改下載位置（可改的話請說明在哪裡設定）。

RD回覆: `C:\Users\Public\CyberLink\Downloaded Sound Effect Generator Creation\`。
- 和 AI Music Generator 的 `Downloaded Music Generator Creation` 在同一層。
- 路徑固定，使用者不能修改。
- Inspiration 試聽檔另外快取在 `%APPDATA%\CyberLink\PowerDirector\25.0\Cache\AIServer\SoundEffectGen\Inspiration\`。

## OQ-SEG-028
自動下載的音效使用哪種音訊格式及副檔名？是否指定取樣率與聲道數？

交給 RD：請依 Music Generator 或模型輸出，列出檔案格式、副檔名、取樣率與聲道數。

RD回覆: MP3（44.1 kHz、128 kbps、立體聲）。
- 沒有指定輸出格式，使用伺服器的預設值。副檔名取自伺服器回傳的檔名，沒有時用 .mp3。

## OQ-SEG-004
按 Generate 後，若提示詞不符合內容規範，使用者會看到什麼拒絕訊息？

沿用 Music Generator 的內容審查拒絕訊息。請 RD 提供實際字串。

RD回覆: 跳出警告，不扣點，提示詞保留。
- 顯示 Warning 對話框「Your prompt may contain content that isn't allowed. Please revise it and try again.」。


## OQ-SEG-006
請提供 Generate 觸發的既有 GenAI 點數不足視窗截圖與按鈕，或可重現同一視窗的工具與步驟。

沿用 Music Generator 的點數不足視窗與按鈕。請 RD 提供截圖或重現步驟。

RD回覆: 依序出現「Get Credits」購買視窗 →（有購買才會出現）「Already purchased? Click [Refresh] to refresh your credits.」對話框，按鈕是 Refresh／Cancel → 回到工具，不會自動開始生成。

## OQ-SEG-007
同一檔音效已從 Recent Gen 加入素材庫，再從 My AI Sound Effect 加入一次，素材庫會如何變化？

No imported response.

## OQ-SEG-010
歷史頁沒有音效，或有音效但一筆都沒勾選時，Select All、Delete、Add to Library 各是什麼狀態？

交給 RD：沿用 Music Generator，請分別說明空清單、有資料但未勾選時 Select All、Delete、Add to Library 的狀態；若可按，請說明按下後的回饋。

RD回覆: 不能，Delete 和 Add to Library 會不可按。
- 清單是空的：Select All、Delete、Add to Library 都不可按。
- 有資料但沒有勾選：只有 Select All 可按。
- 勾選至少一筆後，Delete 和 Add to Library 才能按。
- 不可按的按鈕照常顯示，不會隱藏。

## OQ-SEG-011
建議範例因離線或伺服器錯誤無法載入時，Inspiration 面板會顯示什麼，使用者可怎麼重試？

交給 RD：沿用既有遠端內容的做法，請提供 Inspiration 載入失敗時的畫面、錯誤提示、快取與重試規則。

RD回覆: 有舊快取就顯示舊資料；沒有快取就顯示空白。
- 快取約 24 小時內有效，且語言相同時直接使用；過期、不存在或語言變更時才重新抓取。
- 從遠端抓取失敗、回傳空資料或錯誤內容時，保留舊快取並照常顯示，下次開啟工具會再抓一次。
- 抓取失敗且從來沒有快取：Inspiration 分頁空白，沒有錯誤訊息，重新開啟工具會再試。

## OQ-SEG-012
同一台電腦切換登入帳號後，生成數量、秒數及兩個不再顯示設定會沿用嗎？

交給 RD：沿用既有 GenAI 工具，請確認生成數量、秒數與兩個「不再顯示」設定是依電腦或依帳號保存，以及登出、切換帳號時是否沿用。

RD回覆: 會沿用。結果數、秒數和兩個「不再顯示」都跟著這台電腦的 Windows 使用者，和 PDR 帳號無關。
- 結果數、秒數：依 AI Spec REQ-27 記住上次使用的值，值一改就儲存。
- Intro 和 Try Prompt 的「不再顯示」：A 帳號勾選後，B 帳號也不會再看到這兩個視窗。按 Preferences 的「重設確認對話框」會恢復顯示。
- 登出或切換帳號，以上設定都沿用。

## OQ-SEG-029
上次生成使用 1 個結果、5 秒。改為 4 個結果、20 秒後未按 Generate 就關閉，重開時會顯示哪組設定？

No imported response.

## OQ-SEG-016
提示詞只有空格或換行時，按 Try Prompt 會直接覆蓋還是先詢問？確認視窗按 X 是否保留原文？勾選「不再顯示」後按 X 或 Cancel 是否生效？

No imported response.

## OQ-SEG-018
勾選多個音效後批次刪除或加入素材庫，如果只有部分處理成功，畫面怎麼標示成功與失敗項目？

交給 RD：沿用 Music Generator，請說明批次刪除、批次加入只部分成功時的訊息、清單與勾選狀態，以及如何重試失敗項目。

RD回覆: 目前只有部分成功時不會另外提示，和 AI Music Generator 相同。
- 批次刪除：只有部分刪除成功時，沒有任何訊息。勾選的項目都會從清單消失，刪不掉的檔案留在下載資料夾，工具內無法重試，要手動到資料夾刪除。會刪不掉的情況是檔案被其他程式占用或沒有權限。
- 批次加入素材庫：只有部分加入時，仍顯示「The sound effect has been added to library / You can find it in Audio > AI Generated」，不會說明哪些沒加入。清單和勾選狀態都不變，再按一次 Add to Library 即可補上，已經加入的不會重複。只有勾選後檔案在工具外被刪除時才會略過。
- 如果需要部分成功的提示（例如「%d of %d sound effects couldn't be deleted.」），需要 PM 提供字串和 UI。

## OQ-SEG-020
未登入時在編輯器內已開啟 Sound Effect Generator，要怎麼登入並回來繼續？

交給 RD：沿用既有 GenAI 工具，請提供未登入時從工具或編輯器登入、再回到工具的路徑，並確認提示詞與生成設定是否保留。

RD回覆: 未登入時不會打開工具，所以不會出現「工具已開啟但未登入」的情況。登入的路徑如下：
1. 未登入時，從 Launcher 或 AI Toolbox，或編輯器的 GenAI 選單點 Sound Effect Generator，會先跳出 CyberLink 登入視窗，工具還不會打開。
2. 登入成功後，工具自動打開，不需要再點一次入口。
3. 取消登入或登入失敗，工具不會打開，畫面停在原本的編輯器，沒有其他訊息。
- 工具內沒有登入入口。工具是 modal 視窗，打開期間無法從編輯器登出或切換帳號。
- 提示詞：每次打開工具都是空白，不會保留上次輸入的內容。
- 生成設定：結果數和秒數依 REQ-27 記住上次使用的值，登入前後、換帳號都一樣（見 OQ-SEG-012）。

## OQ-SEG-024
確認刪除一筆音效後，若檔案因占用或權限未刪成功，清單與紀錄應如何顯示？

交給 RD：請說明單筆刪除時檔案被占用或沒有權限而刪不掉時，紀錄與檔案是否保留、畫面如何提示，以及能否再次刪除。

RD回覆: 單筆刪除時，確認後會先移除紀錄，再刪檔案，不檢查檔案有沒有真的刪掉。所以檔案被占用或沒有權限而刪不掉時：
- 紀錄：不保留。 該筆會從cache.json、My AI Sound Effect 和素材庫中移除。
- 檔案：保留。 檔案仍留在下載資料夾 C:\Users\Public\CyberLink\Downloaded Sound Effect Generator Creation\。
- 畫面提示：沒有。 確認刪除後不會出現任何訊息。
- 能否再次刪除：工具內不能。
  - My AI Sound Effect 已經沒有這一筆，無法再按 Delete。
  - 如果是這次 PDR 執行期間生成的，因為檔案還在，卡片仍會留在 Recent Gen。但 Recent Gen 卡片只有 Add to Library 和 Open File Location，沒有 Delete，可以按 Open File Location 到資料夾手動刪除。
  - 重新啟動 PDR 後，Recent Gen 會清空，這個檔案就不會再出現在工具的任何清單裡，只能到資料夾手動刪除。

## OQ-SEG-027
在同一台電腦登出或切換帳號後，打開 My AI Sound Effect，還看得到前一帳號生成的音效和提示詞嗎？

交給 RD：沿用 Music Generator，請確認同一台電腦登出或切換帳號後，My AI Sound Effect 是否看得到前一帳號的音效與提示詞，以及 Recent Gen 是否適用同一規則。

RD回覆: 看得到。 
- 歷史紀錄存在下載資料夾的 cache.json（C:\Users\Public\CyberLink\Downloaded Sound Effect Generator Creation\），不分 PDR 帳號。
- 同一台電腦登出、切換帳號，甚至換成另一個 Windows 使用者登入，打開 My AI Sound Effect 都看得到前一個帳號生成的音效。
- 每筆都會顯示當時的提示詞，AI Music 的 My AI Music 也會顯示提示詞。
Recent Gen：一樣看得到，但保留的時間和 AI Music Generator 不同。
- SEG：依 AI Spec REQ-18，Recent Gen 保留到 PDR 關閉為止，和帳號無關。在同一次 PDR 執行期間關掉工具、切換帳號，再打開工具，Recent Gen 仍顯示前一個帳號的結果和提示詞。重新啟動 PDR 後才會清空。

## OQ-SEG-008
從結果卡片或歷史頁按 Add to Library 成功後，使用者如何知道已加入？

No imported response.

## OQ-SEG-009
開啟工具時焦點在哪裡？Tab 順序、提示詞欄的 Enter，以及各視窗和生成中的 Esc 分別如何運作？

交給 RD：沿用既有 GenAI 工具，請提供預設焦點、Tab 順序、提示詞欄的 Enter（換行或送出），以及各視窗與生成中的 Esc 行為。

RD回覆: 
- 預設焦點與 Tab 順序：沒有特別指定，使用 Qt 預設。點選卡片後，按 Space 可以播放或暫停。
- 提示詞欄按 Enter：換行，不會送出。
- 秒數欄按 Enter：套用數值。
- Esc（X 的行為相同）：
  - 有確認視窗、訊息框或右鍵選單時，先關閉它們。
  - 一般狀態且提示詞是空的：直接關閉工具。
  - 提示詞有內容：顯示「If you leave now, your current progress will be lost.」，按鈕 Leave / Cancel。只改秒數或結果數不會詢問，因為這兩項已自動儲存，和 AI Music Generator 相同。
  - 在 My AI Sound Effect 頁面：同樣是關閉整個工具視窗，規則同上。
  - 生成中：沒有作用。

## OQ-SEG-019
在檔案總管刪除音效後，已開啟的 Recent Gen 與 My AI Sound Effect 各在何時移除該項目？

跟 Music Generator 一樣。請 RD 說明 Music Generator 現行的更新時機（立即、切換分頁或重新開啟時），本功能的 Recent Gen 與 My AI Sound Effect 照同一規則。

RD回覆: 兩邊的更新時機如下:
AI Music Generator（現行）
- My AI Music：只在打開工具、生成完成、在工具內刪除時更新。在檔案總管刪掉的項目會一直留在清單上，直到下次發生上述任一動作。
- Recent Gen：工具開著時不會移除，關掉再打開工具時整個清空。

Sound Effect Generator（本功能）
- Recent Gen 和 My AI Sound Effect 規則相同：除了打開工具、生成完成、在工具內刪除之外，工具視窗重新取得焦點時也會更新。例如在檔案總管刪掉檔案後切回工具，兩個頁面都會立刻移除該項目。

## OQ-SEG-021
Launcher Home 圖示、AI Toolbox 縮圖和 Intro 縮圖，應以哪份設計檔驗收？

No imported response.

## OQ-SEG-023
生成後位於 Recent Gen，關閉工具再從入口開啟時，會回到 Inspiration 還是 Recent Gen？

No imported response.

## OQ-SEG-025
請指定可供比對的 GenAI 工具，並說明非生成期間點數圖示、重新整理、禮物與 Get Credits 各自能否點擊及點擊結果。

No imported response.

## OQ-SEG-026
播放時能否點擊或拖曳進度條？暫停或播完再播放從哪裡開始？在 My AI Sound Effect 播放時按 Back，音效是否立即停止？

交給 RD：沿用 Music Generator，請說明 Inspiration、Recent Gen、My AI Sound Effect 的進度條能否拖曳、暫停後與播完後再播的起點，以及在歷史頁按 Back 是否停止播放。

RD回覆: 可以跳轉和續播；按 Back 會停止。
- Inspiration、Recent Gen、My AI Sound Effect 三種卡片的規則相同，卡片被選取時才顯示進度條。
- 跳轉：可以點擊或拖曳進度條。拖曳尚未播放的卡片，會從拖到的位置開始播放。
- 暫停後再按播放：從暫停處繼續。
- 播放完畢：回到開頭，再按播放會從頭開始。
- 播放中按另一張卡片的播放：原本的停止，改播新的。
- 從 My AI Sound Effect 按 Back、切換分頁或進入歷史頁：立即停止播放。