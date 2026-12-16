// 「問大小陳」常見問題小幫手：右下角對話框
// 答案都是榕榕審過的固定內容，不用 AI、不收費、不存任何資料。
// 要改題目或答案：改下面的 QA 就好。
(function () {
  const LINE_ID = '@911quiun';
  const lineMsg = text => `https://line.me/R/oaMessage/${LINE_ID}/?` + encodeURIComponent(text);

  // keys：客戶打字時用來比對的關鍵字
  const QA = [
    { g: '找廠', q: '我想買廠房', keys: ['買廠', '買廠房', '購買', '出售廠房', '買'],
      a: '這裡有目前出售中的廠房，可以再依地區、坪數篩選。找不到剛好的，LINE 告訴我們區域、坪數、用途，有新物件先通知您。',
      links: [['看出售廠房', 'listings.html?deal=售&type=廠房']] },
    { g: '找廠', q: '我想租廠房', keys: ['租廠', '承租', '租', '出租廠房', '月租'],
      a: '這裡有目前出租中的廠房，可以再依地區、坪數篩選。找不到剛好的，LINE 告訴我們區域、坪數、用途，有新物件先通知您。',
      links: [['看出租廠房', 'listings.html?deal=租&type=廠房']] },
    { g: '找廠', q: '買廠房好還是租廠房好？', keys: ['買還是租', '租還是買', '買好', '租好', '比較好'],
      a: '要看您的資金、要用多久、會不會擴廠。我們會把買和租的花費列給您比較，您再決定。' },
    { g: '找廠', q: '我看中的地能不能蓋工廠、辦工廠登記？', keys: ['工廠登記', '能不能蓋', '可以蓋', '設廠', '分區', '合法'],
      a: '要看土地使用分區和您的行業。把地號或位置傳給我們，先幫您查清楚，再決定要不要看。', line: '我想查這塊地能不能設廠：' },
    { g: '找廠', q: '甲工、乙工、丁建差在哪？', keys: ['甲工', '乙工', '丁建', '甲種', '乙種', '丁種', '工業區', '工業用地'],
      a: '甲種、乙種工業區是「都市計畫」裡的工業區；丁種建築用地是「非都市土地」的工業用地。能做什麼行業、建蔽率和容積率都不一樣，要看個別土地，傳給我們幫您查。' },
    { g: '找廠', q: '看廠房要注意什麼？', keys: ['注意', '看廠', '電力', '挑高', '天車', '貨車', '使用執照', '消防'],
      a: '先確認用途能不能設廠，再看電力夠不夠、挑高和天車、大貨車進不進得去、有沒有使用執照和消防設備。看廠時我們會陪您一項一項確認。' },
    { g: '找廠', q: '農地可以蓋工廠嗎？', keys: ['農地', '農業用地', '特定工廠', '農地工廠'],
      a: '原則上不能直接蓋。農地上的工廠牽涉很多規定，買之前一定要先查清楚，把位置傳給我們幫您看。', line: '我想問農地的問題：' },
    { g: '屋主', q: '我的廠房、土地想賣或出租', keys: ['想賣', '要賣', '賣廠', '出售', '委託', '屋主', '我的廠房', '我的土地', '出租我的'],
      a: '可以填首頁的「屋主委託」表單（只要 4 個簡單資料），或直接 LINE 我們。',
      links: [['填屋主委託表單', 'index.html#owner']] },
    { g: '屋主', q: '我的物件大概值多少？', keys: ['值多少', '估價', '鑑價', '評估', '行情多少'],
      a: '我們會參考附近的實價登錄成交紀錄幫您評估，評估不收費。把大概位置和坪數 LINE 給我們就可以。', line: '我想評估物件價值，位置：' },
    { g: '屋主', q: '委託要怎麼簽？', keys: ['簽約', '委託書', '專任', '一般委託', '怎麼簽'],
      a: '可以先聊、先評估，不用馬上簽。委託方式和服務費，簽約前會先跟您說明清楚。' },
    { g: '其他', q: '找你們要收費嗎？', keys: ['收費', '費用', '服務費', '仲介費', '要錢', '多少錢'],
      a: '諮詢、看廠都不收費。成交後才收服務費，金額簽約前先跟您說明清楚。' },
    { g: '其他', q: '你們服務哪些地區？', keys: ['地區', '區域', '哪裡', '桃園', '新竹', '苗栗', '服務範圍'],
      a: '以桃園、新竹、苗栗為主，其他地區也可以先問問看。' },
    { g: '其他', q: '我想約看物件', keys: ['約看', '帶看', '看屋', '預約', '參觀', '現場'],
      a: 'LINE 傳物件編號（物件頁上有）和您方便的時間，我們幫您安排。', line: '我想約看物件，編號：' },
  ];
  // 這些一律請本人回
  const PERSONAL = ['價格', '價錢', '行情', '便宜', '殺價', '議價', '能不能談', '底價', '稅', '貸款', '法規'];
  const FALLBACK = '這個要看實際狀況，請 LINE 問我們，大陳小陳親自回您。';

  const css = `
  .ask-fab{position:fixed;right:16px;bottom:84px;z-index:70;display:flex;align-items:center;gap:8px;
    background:#1E3A5F;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:inherit;font-size:16px;font-weight:700;
    cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}
  .ask-fab svg{width:22px;height:22px}
  @media(max-width:859px){.ask-fab{right:12px;bottom:88px;width:52px;height:52px;padding:0;justify-content:center;opacity:.92}
    .ask-fab span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}
  @media(min-width:860px){.ask-fab{bottom:24px;right:24px}}
  .ask-panel{position:fixed;right:12px;left:12px;bottom:84px;z-index:80;max-height:min(640px,calc(100vh - 110px));
    background:#fff;border:1px solid #E2E6EC;border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.2);
    display:none;flex-direction:column;overflow:hidden;font-size:16px;line-height:1.65;color:#1A1A1A}
  .ask-panel.open{display:flex}
  @media(min-width:860px){.ask-panel{left:auto;width:400px;right:24px;bottom:24px}}
  .ask-head{background:#1E3A5F;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between}
  .ask-head strong{font-size:18px}.ask-head small{display:block;opacity:.8;font-size:13px}
  .ask-close{background:transparent;border:0;color:#fff;font-size:26px;cursor:pointer;width:40px;height:40px;line-height:1}
  .ask-body{flex:1;overflow-y:auto;padding:14px;background:#F7F8FA;display:flex;flex-direction:column;gap:10px}
  .ask-bot,.ask-me{max-width:88%;padding:10px 12px;border-radius:8px}
  .ask-bot{background:#fff;border:1px solid #E2E6EC;align-self:flex-start}
  .ask-me{background:#1E3A5F;color:#fff;align-self:flex-end}
  .ask-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  .ask-links a{display:inline-flex;align-items:center;min-height:40px;padding:4px 14px;border-radius:8px;text-decoration:none;font-weight:700;font-size:15px}
  .ask-go{background:#1E3A5F;color:#fff}.ask-line{background:#06C755;color:#fff}
  .ask-group{font-size:13px;color:#55606E;margin-top:4px}
  .ask-chips{display:flex;flex-wrap:wrap;gap:6px}
  .ask-chips button{border:1px solid #1E3A5F;background:#fff;color:#1E3A5F;border-radius:999px;padding:6px 12px;font:inherit;font-size:15px;cursor:pointer;min-height:40px;text-align:left}
  .ask-chips button:hover{background:#1E3A5F;color:#fff}
  .ask-form{display:flex;gap:8px;padding:10px;border-top:1px solid #E2E6EC;background:#fff}
  .ask-form input{flex:1;font:inherit;font-size:16px;padding:8px 12px;border:1px solid #E2E6EC;border-radius:8px;min-height:44px}
  .ask-form button{background:#1E3A5F;color:#fff;border:0;border-radius:8px;padding:0 16px;font:inherit;font-weight:700;cursor:pointer}
  .ask-note{font-size:12px;color:#55606E;padding:0 12px 8px;background:#fff}`;
  const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const fab = document.createElement('button');
  fab.className = 'ask-fab'; fab.type = 'button'; fab.setAttribute('aria-label', '打開問大小陳');
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>問大小陳</span>';

  const panel = document.createElement('div');
  panel.className = 'ask-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', '問大小陳');
  panel.innerHTML = `
    <div class="ask-head"><div><strong>問大小陳</strong><small>常見問題，點一下就有答案</small></div>
      <button class="ask-close" type="button" aria-label="關閉">×</button></div>
    <div class="ask-body" id="askBody"></div>
    <form class="ask-form" id="askForm"><input id="askInput" placeholder="打字問，或點上面的問題" autocomplete="off"><button type="submit">送出</button></form>
    <div class="ask-note">個案、價格、行情、法規判斷，會請大陳小陳本人回您。</div>`;

  document.body.appendChild(fab);
  document.body.appendChild(panel);
  const body = panel.querySelector('#askBody');

  function bot(html) { const d = document.createElement('div'); d.className = 'ask-bot'; d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; }
  function me(text) { const d = document.createElement('div'); d.className = 'ask-me'; d.textContent = text; body.appendChild(d); }
  function lineBtn(prefix) { return `<a class="ask-line" href="${esc(lineMsg(prefix))}" target="_blank" rel="noopener">LINE 問我們</a>`; }

  function answer(item, asked) {
    const links = (item.links || []).map(([t, h]) => `<a class="ask-go" href="${esc(h)}">${esc(t)} →</a>`).join('');
    bot(`${esc(item.a)}<div class="ask-links">${links}${lineBtn(item.line || '我想詢問：' + (asked || item.q))}</div>`);
  }
  function fallback(asked) {
    bot(`${esc(FALLBACK)}<div class="ask-links">${lineBtn('我想詢問：' + asked)}</div>`);
  }

  function showMenu() {
    const groups = [['找廠', '想找廠房、土地'], ['屋主', '想賣、想出租'], ['其他', '費用與其他']];
    bot('您好，我們是廠房大小陳 👋 想問什麼？點下面的問題，或直接打字。' +
      groups.map(([g, t]) => `<div class="ask-group">${t}</div><div class="ask-chips">${
        QA.map((x, i) => x.g === g ? `<button type="button" data-i="${i}">${esc(x.q)}</button>` : '').join('')}</div>`).join(''));
  }

  function match(text) {
    const t = text.replace(/\s/g, '');
    if (!t) return null;
    let best = null, bestScore = 0;
    QA.forEach(x => {
      let s = 0;
      x.keys.forEach(k => { if (t.includes(k)) s += k.length; });
      if (t.includes(x.q.replace(/[？?、，]/g, ''))) s += 100;
      if (s > bestScore) { bestScore = s; best = x; }
    });
    // 問到價格、行情、稅、貸款，又沒有很明確對到某一題 → 請本人回
    if (PERSONAL.some(k => t.includes(k)) && bestScore < 4) return 'personal';
    return best;
  }

  let started = false;
  function open() {
    panel.classList.add('open'); fab.style.display = 'none';
    if (!started) { showMenu(); started = true; }
    setTimeout(() => panel.querySelector('#askInput').focus(), 50);
  }
  function close() { panel.classList.remove('open'); fab.style.display = ''; fab.focus(); }

  fab.addEventListener('click', open);
  panel.querySelector('.ask-close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });
  body.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]'); if (!b) return;
    const item = QA[+b.dataset.i]; me(item.q); answer(item);
  });
  panel.querySelector('#askForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = panel.querySelector('#askInput'); const text = input.value.trim(); if (!text) return;
    me(text); input.value = '';
    const m = match(text);
    if (m && m !== 'personal') answer(m, text); else fallback(text);
  });

  // 其他按鈕想打開小幫手：加上 data-ask-open
  document.querySelectorAll('[data-ask-open]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); open(); }));
  window.openAskDaChen = open;
})();
