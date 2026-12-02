/* 廠房大小陳：每坪單價＋看屋清單
   - FCUnit(it)：算出「每坪約多少」（開價換算，僅供參考）
   - 看屋清單：客戶按 ♡ 加入，最後一次用 LINE 傳「我想看這幾間」
   - 清單只存在客戶自己的瀏覽器（localStorage），網站不收任何資料 */
(function () {
  const KEY = 'fc-shortlist';
  const MAX = 10;
  const OA = 'https://line.me/R/oaMessage/@911quiun/?';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // ---------- 每坪單價 ----------
  // 出售：總價 ÷ 土地坪數（沒有土地才用建物坪數），單位「萬／坪」
  // 出租：月租 ÷ 建物坪數（沒有建物才用土地坪數），單位「元／坪／月」
  window.FCUnit = function (it) {
    if (!it || !it.priceWan) return null;
    const r1 = n => Number(n).toLocaleString('zh-TW', { maximumFractionDigits: 1 });
    const r0 = n => Math.round(n).toLocaleString('zh-TW');
    if (it.deal === '租') {
      const base = it.building || it.land; if (!base) return null;
      const v = it.priceWan * 10000 / base;
      return { text: `每坪每月約 ${r0(v)} 元`, basis: it.building ? '依建物坪數' : '依土地坪數' };
    }
    const base = it.land || it.building; if (!base) return null;
    const v = it.priceWan / base;
    return { text: v >= 1 ? `每坪約 ${r1(v)} 萬` : `每坪約 ${r0(v * 10000)} 元`, basis: it.land ? '依土地坪數' : '依建物坪數' };
  };

  // ---------- 看屋清單 ----------
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} render(); }
  const has = id => load().some(x => x.id === id);

  function toggle(it) {
    let list = load();
    if (list.some(x => x.id === it.id)) list = list.filter(x => x.id !== it.id);
    else {
      if (list.length >= MAX) { alert(`看屋清單最多 ${MAX} 間，可以先傳給我們，或刪掉幾間`); return; }
      list.push({ id: it.id, code: it.code || it.id, title: it.title, district: it.district || '', deal: it.deal, priceText: it.priceText || '' });
    }
    save(list);
  }

  function pageUrl(id) {
    return new URL('listing.html?id=' + encodeURIComponent(id), location.href).href;
  }
  function lineUrl(list) {
    const lines = list.map((x, i) => `${i + 1}. ${x.title}（${x.code}）\n${pageUrl(x.id)}`);
    return OA + encodeURIComponent(`您好，我想看這 ${list.length} 間：\n${lines.join('\n')}`);
  }

  // 樣式
  const css = document.createElement('style');
  css.textContent = `
  .sl-heart{position:absolute;top:8px;right:8px;z-index:2;width:44px;height:44px;border-radius:50%;border:0;
    background:rgba(255,255,255,.92);color:#1E3A5F;font-size:22px;line-height:44px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.2)}
  .sl-heart.on{background:#C9A227;color:#fff}
  .sl-add{min-height:52px;border-radius:8px;border:2px solid #1E3A5F;background:#fff;color:#1E3A5F;font:inherit;font-size:17px;font-weight:700;cursor:pointer;width:100%}
  .sl-add.on{background:#1E3A5F;color:#fff}
  .sl-pill{position:fixed;left:16px;bottom:84px;z-index:70;display:none;align-items:center;gap:6px;min-height:48px;padding:0 16px;
    border-radius:999px;border:0;background:#C9A227;color:#1E3A5F;font:inherit;font-size:16px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}
  .sl-pill.show{display:flex}
  @media(min-width:860px){.sl-pill{bottom:24px;left:24px}}
  .sl-panel{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.45);display:none;align-items:flex-end;justify-content:center}
  .sl-panel.show{display:flex}
  .sl-box{background:#fff;width:100%;max-width:520px;max-height:85vh;overflow:auto;border-radius:16px 16px 0 0;padding:20px}
  @media(min-width:860px){.sl-panel{align-items:center}.sl-box{border-radius:12px}}
  .sl-box h2{font-size:22px;color:#1E3A5F;margin:0 0 4px}
  .sl-box .muted{color:#5B6675;font-size:15px;margin:0 0 12px}
  .sl-item{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid #E3E7ED}
  .sl-item a{flex:1;color:#1E3A5F;text-decoration:none;font-weight:700}
  .sl-item small{display:block;color:#5B6675;font-weight:400}
  .sl-item button{border:0;background:#F1F3F6;border-radius:8px;min-height:40px;padding:0 12px;font:inherit;cursor:pointer}
  .sl-go{display:flex;justify-content:center;align-items:center;min-height:56px;margin-top:14px;border-radius:8px;background:#06C755;color:#fff;font-size:18px;font-weight:800;text-decoration:none}
  .sl-row{display:flex;gap:8px;margin-top:8px}
  .sl-row button{flex:1;min-height:48px;border-radius:8px;border:1px solid #C8D0DA;background:#fff;font:inherit;font-size:16px;cursor:pointer}`;
  document.head.appendChild(css);

  const pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'sl-pill';
  const panel = document.createElement('div');
  panel.className = 'sl-panel';
  panel.innerHTML = '<div class="sl-box" role="dialog" aria-label="看屋清單"></div>';
  const init = () => { document.body.append(pill, panel); render(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  pill.addEventListener('click', () => { panel.classList.add('show'); renderPanel(); });
  panel.addEventListener('click', e => { if (e.target === panel) panel.classList.remove('show'); });

  function renderPanel() {
    const list = load();
    const box = panel.querySelector('.sl-box');
    if (!list.length) { panel.classList.remove('show'); return; }
    box.innerHTML = `<h2>我的看屋清單（${list.length}）</h2>
      <p class="muted">按下面綠色按鈕，會用 LINE 把這幾間一次傳給大小陳，幫您排看屋。</p>
      ${list.map(x => `<div class="sl-item"><a href="listing.html?id=${encodeURIComponent(x.id)}">${esc(x.title)}<small>${esc(x.district)}｜${x.deal === '租' ? '月租 ' : ''}${esc(x.priceText)}｜${esc(x.code)}</small></a><button type="button" data-del="${esc(x.id)}">移除</button></div>`).join('')}
      <a class="sl-go" href="${esc(lineUrl(list))}" target="_blank" rel="noopener">LINE 一次問這 ${list.length} 間</a>
      <div class="sl-row"><button type="button" data-close>繼續找</button><button type="button" data-clear>清空清單</button></div>`;
    box.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { save(load().filter(x => x.id !== b.dataset.del)); renderPanel(); }));
    box.querySelector('[data-close]').addEventListener('click', () => panel.classList.remove('show'));
    box.querySelector('[data-clear]').addEventListener('click', () => { if (confirm('確定清空看屋清單？')) { save([]); panel.classList.remove('show'); } });
  }

  function render() {
    const n = load().length;
    pill.classList.toggle('show', n > 0);
    pill.textContent = `♥ 看屋清單 ${n} 間`;
    document.querySelectorAll('[data-sl]').forEach(b => {
      const on = has(b.dataset.sl);
      b.classList.toggle('on', on);
      if (b.classList.contains('sl-heart')) { b.textContent = on ? '♥' : '♡'; b.setAttribute('aria-label', on ? '從看屋清單移除' : '加入看屋清單'); }
      else b.textContent = on ? '♥ 已加入看屋清單（再按一下移除）' : '♡ 加入看屋清單';
    });
  }

  // 頁面上的按鈕：<button data-sl="物件id"> ；用事件委派，卡片重畫也不用重綁
  const byId = id => (window.LISTINGS || []).find(x => x.id === id);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-sl]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const it = byId(b.dataset.sl);
    if (it) toggle(it);
  }, true);

  window.FCShortlist = { refresh: render };
  window.addEventListener('storage', render);
})();
