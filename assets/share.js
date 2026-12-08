// 文章分享按鈕：LINE、臉書、複製連結。文章頁加 <script src="assets/share.js"></script> 就會出現在聯絡按鈕下方
(function () {
  const canon = document.querySelector('link[rel="canonical"]');
  const url = canon ? canon.href : location.href.split('#')[0];
  const h1 = document.querySelector('h1');
  const title = h1 ? h1.textContent.trim() : document.title;
  const u = encodeURIComponent(url);
  const line = 'https://social-plugins.line.me/lineit/share?url=' + u;
  const fb = 'https://www.facebook.com/sharer/sharer.php?u=' + u;

  const css = `
  .share-box{margin:28px 0 8px;padding:18px 16px;border:1px solid #d9dee6;border-radius:14px;background:#f7f9fc;text-align:center}
  .share-box p{margin:0 0 12px;font-weight:700;color:var(--navy,#1E3A5F)}
  .share-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
  .share-btns a,.share-btns button{display:inline-flex;align-items:center;justify-content:center;min-height:48px;min-width:120px;padding:6px 18px;border-radius:999px;font-size:16px;font-weight:700;text-decoration:none;cursor:pointer;border:2px solid transparent;font-family:inherit}
  .share-line{background:#06C755;color:#fff}
  .share-fb{background:#1877F2;color:#fff}
  .share-copy{background:#fff;color:var(--navy,#1E3A5F);border-color:var(--navy,#1E3A5F)!important}
  .share-btns a:hover,.share-btns button:hover{filter:brightness(.92)}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement('div');
  box.className = 'share-box';
  box.innerHTML = '<p>覺得有幫助？分享給需要的朋友</p><div class="share-btns">' +
    '<a class="share-line" href="' + line + '" target="_blank" rel="noopener">LINE 分享</a>' +
    '<a class="share-fb" href="' + fb + '" target="_blank" rel="noopener">臉書分享</a>' +
    '<button type="button" class="share-copy">複製連結</button></div>';

  const copyBtn = box.querySelector('.share-copy');
  copyBtn.addEventListener('click', function () {
    const done = function () { copyBtn.textContent = '已複製 ✓'; setTimeout(function () { copyBtn.textContent = '複製連結'; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(title + '\n' + url).then(done, function () { window.prompt('請複製這個連結：', url); });
    } else {
      window.prompt('請複製這個連結：', url);
    }
  });

  const wrap = document.querySelector('article .wrap') || document.querySelector('article');
  if (!wrap) return;
  const cta = wrap.querySelector('.cta');
  const slogan = wrap.querySelector('.slogan');
  const anchor = (slogan && cta && cta.compareDocumentPosition(slogan) & Node.DOCUMENT_POSITION_FOLLOWING) ? slogan : cta;
  if (anchor) anchor.insertAdjacentElement('afterend', box);
  else wrap.appendChild(box);
})();
