// Optional enhancement injected by the trial renderer. No keys or Sheet credentials.
const endpoint = '/api/pm-replies';
document.head.insertAdjacentHTML('beforeend', `<style>.web-reply{border-top:1px solid #bed0e7;padding-top:14px}.web-reply form{display:grid;gap:12px;margin-top:12px}.web-reply label{display:grid;gap:5px;font-weight:600}.web-reply input,.web-reply textarea,.web-reply select{width:100%;min-width:0;border:1px solid #9badc6;border-radius:6px;padding:10px;font:inherit;background:white;color:#1e293b}.web-reply textarea{min-height:130px;resize:vertical}.web-reply button{min-height:44px;padding:8px 16px;font:inherit;cursor:pointer;border:1px solid #9badc6;border-radius:6px;background:white;color:#2454a3}.web-reply button[type=submit]{background:#2454a3;color:white}.web-reply button:disabled{opacity:.6;cursor:wait}.web-reply .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.web-reply .check{display:flex;align-items:flex-start;font-weight:400}.web-reply .check[hidden]{display:none}.web-reply .check input{width:20px;height:20px;margin-top:4px;flex:none}.web-reply .current{white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;background:white;border-radius:6px;font-size:14px;max-height:300px;overflow:auto}.web-reply .result{margin:8px 0;font-weight:600;overflow-wrap:anywhere}.web-reply .error{color:#a62b24}.web-reply .ok{color:#235c40}.web-reply small{color:#475569}.reply-actions a{background:white;color:#2454a3;border:1px solid #b7c6db}@media(max-width:620px){.web-reply .row{grid-template-columns:1fr}}</style>`);
document.querySelectorAll('.question-card, article.question').forEach(card => {
    const id = card.id, area = card.querySelector('.answer') || card;
    if (!area || !id)
        return;
    const details = document.createElement('details');
    details.className = 'web-reply';
    details.innerHTML = `<summary>在這裡回答（免登入）</summary><p><small>答案會存到 Google Sheet。姓名由你自行填寫；選「已確認」代表你確認這題的產品規則。尚在討論時，請選「待確認」。</small></p><div class="current" aria-label="Sheet 目前回覆">尚未讀取</div><button type="button" class="refresh">讀取最新回覆</button><form><label for="${id}-answer">你的回覆<textarea id="${id}-answer" name="answer" required maxlength="10000" placeholder="請依上方的編號回答"></textarea></label><div class="row"><label for="${id}-name">姓名<input id="${id}-name" name="name" required maxlength="100" autocomplete="name"></label><label for="${id}-status">確認狀態<select id="${id}-status" name="status"><option>待確認</option><option>已確認</option><option>待其他人確認</option></select></label></div><label for="${id}-basis">決策依據／更新後的 Spec 位置<textarea id="${id}-basis" name="basis" required maxlength="4000" placeholder="例如：PM 決定沿用哪個規則；或文件名稱、頁碼與段落"></textarea></label><label class="check" hidden><input type="checkbox" name="overwrite">我已看過上方的原回覆，確認要以這次內容更新。</label><button type="submit" disabled>送出並儲存到 Sheet</button><small>確認日期由系統填寫。請看到「已儲存」後再關閉頁面；尚未送出的文字只保留在此頁面。</small></form><p class="result" role="status" aria-live="polite"></p>`;
    if (area === card) card.insertBefore(details, card.querySelector('details')); else area.prepend(details);
    const form = details.querySelector('form'), button = form.querySelector('button'), refresh = details.querySelector('.refresh'), result = details.querySelector('.result'), currentView = details.querySelector('.current'), check = details.querySelector('.check'), overwrite = form.elements.namedItem('overwrite');
    let current = null, busy = false, requestId = '', lastPayload = '';
    const field = (name) => form.elements.namedItem(name);
    function message(text, kind = '') { result.textContent = text; result.className = 'result ' + kind; }
    function show(value) { current = value; currentView.textContent = value.answer ? `目前回覆：${value.answer}\n狀態：${value.status}\n確認人：${value.name}\n日期：${value.date}\n依據：${value.basis}` : '這題尚未有回覆。'; check.hidden = !(value.answer || value.name || value.basis || !['', '待回答'].includes(value.status)); overwrite.checked = false; button.disabled = false; }
    async function call(body) { const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ questionId: id, ...body }), signal: AbortSignal.timeout(45000) }); const data = await response.json(); return data; }
    async function read() { if (busy)
        return; busy = true; refresh.disabled = true; button.disabled = true; message('正在讀取 Sheet…'); try {
        const data = await call({ action: 'read' });
        if (!data.ok)
            throw Error(data.message || '暫時無法讀取。');
        show(data.current);
        message('已讀取目前回覆。你的輸入內容會保留。');
    }
    catch (error) {
        current = null;
        message(error.message + ' 請稍後重試，或使用下方的 Sheet 連結。', 'error');
    }
    finally {
        busy = false;
        refresh.disabled = false;
    } }
    refresh.onclick = () => void read();
    details.addEventListener('toggle', () => { if (details.open && !current && !busy)
        void read(); });
    form.onsubmit = async (event) => {
        event.preventDefault();
        if (busy || !current || !form.reportValidity())
            return;
        if (!check.hidden && !overwrite.checked) {
            message('請先看原回覆，並勾選確認修改。', 'error');
            overwrite.focus();
            return;
        }
        const payload = { action: 'submit', answer: field('answer').value.trim(), name: field('name').value.trim(), status: field('status').value, basis: field('basis').value.trim(), revision: current.revision, overwrite: overwrite.checked };
        if (!payload.answer || !payload.name || !payload.basis) {
            message('請填寫答案、姓名與決策依據。', 'error');
            return;
        }
        const serialized = JSON.stringify(payload);
        if (serialized !== lastPayload) {
            requestId = crypto.randomUUID();
            lastPayload = serialized;
        }
        busy = true;
        button.disabled = true;
        refresh.disabled = true;
        message('正在儲存，請稍候…');
        try {
            const data = await call({ ...payload, requestId });
            if (!data.ok) {
                if (data.current)
                    show(data.current);
                throw Error(data.message || '未確認儲存結果。');
            }
            show(data.current);
            message(`已儲存到 Sheet（${data.receipt.date}）。${data.duplicate ? '這次重試已確認，沒有重複寫入。' : ''}`, 'ok');
            lastPayload = '';
            requestId = '';
        }
        catch (error) {
            message(error.message + ' 你的文字已保留；若剛才連線中斷，可重試相同內容。', 'error');
        }
        finally {
            busy = false;
            button.disabled = !current;
            refresh.disabled = false;
        }
    };
});
