// 電腦上點 LINE 連結：LINE 規定電腦不能直接加好友，改成跳出 QR 條碼讓客戶用手機掃
// 手機上不攔，照常直接打開 LINE App
(function () {
  const ID = '@911quiun';
  const QR = 'https://qr-official.line.me/sid/L/911quiun.png';
  const isPhone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || !matchMedia('(pointer: fine)').matches;
  if (isPhone) return;

  const css = `
  .lq-mask{position:fixed;inset:0;z-index:200;background:rgba(19,40,63,.6);display:flex;align-items:center;justify-content:center;padding:16px}
  .lq-box{background:#fff;border-radius:8px;max-width:380px;width:100%;padding:24px;text-align:center;position:relative;color:#1A1A1A;font-size:16px;line-height:1.7}
  .lq-box h2{font-size:20px;color:#1E3A5F;margin-bottom:4px}
  .lq-box img{width:200px;height:200px;margin:12px auto;display:block;border:1px solid #E2E6EC;border-radius:8px}
  .lq-id{font-weight:700;color:#1E3A5F}
  .lq-x{position:absolute;top:6px;right:8px;background:none;border:0;font-size:28px;cursor:pointer;color:#55606E;width:40px;height:40px}
  .lq-msg{margin-top:14px;text-align:left;font-size:14px;color:#55606E}
  .lq-msg textarea{width:100%;margin-top:4px;font:inherit;font-size:15px;color:#1A1A1A;border:1px solid #E2E6EC;border-radius:8px;padding:8px;resize:none}
  .lq-copy{margin-top:6px;width:100%;min-height:44px;border:0;border-radius:8px;background:#1E3A5F;color:#fff;font:inherit;font-weight:700;cursor:pointer}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function show(url) {
    let msg = '';
    const m = String(url).match(/oaMessage\/[^/]+\/\?(.*)$/);
    if (m) { try { msg = decodeURIComponent(m[1]); } catch (e) { msg = ''; } }
    const mask = document.createElement('div');
    mask.className = 'lq-mask';
    mask.innerHTML = `<div class="lq-box" role="dialog" aria-label="加入 LINE">
      <button class="lq-x" type="button" aria-label="關閉">×</button>
      <h2>用手機掃描，加入廠房大小陳</h2>
      <div>打開手機 LINE →「加入好友」→「行動條碼」</div>
      <img src="${QR}" alt="廠房大小陳 LINE 官方帳號條碼">
      <div>或在 LINE 搜尋 ID：<span class="lq-id">${ID}</span></div>
      ${msg ? `<div class="lq-msg">加好友後，把這段貼給我們：<textarea rows="4" readonly></textarea><button class="lq-copy" type="button">複製這段文字</button></div>` : ''}
    </div>`;
    document.body.appendChild(mask);
    if (msg) mask.querySelector('textarea').value = msg;
    const close = () => { mask.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    mask.addEventListener('click', e => { if (e.target === mask) close(); });
    mask.querySelector('.lq-x').addEventListener('click', close);
    const cp = mask.querySelector('.lq-copy');
    if (cp) cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(msg); } catch (e) { const t = mask.querySelector('textarea'); t.select(); document.execCommand('copy'); }
      cp.textContent = '已複製 ✓';
    });
    mask.querySelector('.lq-x').focus();
  }

  const isLine = u => /^https:\/\/line\.me\//.test(String(u || ''));
  // 點連結（包含之後才產生的，例如問大小陳裡的按鈕）
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && isLine(a.href)) { e.preventDefault(); e.stopPropagation(); show(a.href); }
  }, true);
  // 程式打開的（例如屋主委託表單送出）
  const open = window.open.bind(window);
  window.open = function (u, ...rest) { if (isLine(u)) { show(u); return null; } return open(u, ...rest); };
})();
