// 社群連結：改這裡，全部頁面一起變
(function () {
  const LINKS = [
    ['LINE 官方帳號', 'https://line.me/R/ti/p/@911quiun'],
    ['FB 粉專', 'https://www.facebook.com/0928477808abc/'],
    ['YouTube', 'https://www.youtube.com/channel/UCxhcGQYJt4PGvO-ALlwENFA'],
    ['Instagram', 'https://www.instagram.com/m928477808/'],
    ['抖音', 'https://www.tiktok.com/@rong.5168'],
    ['Threads', 'https://www.threads.com/@rong_83588'],
  ];
  const css = `
  .social{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
  .social a{display:inline-flex;align-items:center;min-height:40px;padding:4px 14px;border-radius:999px;font-size:15px;font-weight:700;text-decoration:none}
  footer .social a{border:1px solid rgba(255,255,255,.5);color:#fff}
  footer .social a:hover{background:rgba(255,255,255,.12)}
  .social.light a{border:1px solid #1E3A5F;color:#1E3A5F;background:#fff}
  .social.light a:hover{background:#1E3A5F;color:#fff}
  .social-title{font-weight:700;margin-top:18px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const html = cls => `<div class="social ${cls}">${LINKS.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>`;

  const footerWrap = document.querySelector('footer .wrap');
  if (footerWrap) footerWrap.insertAdjacentHTML('beforeend', '<div class="social-title">追蹤廠房大小陳</div>' + html(''));
  const contact = document.querySelector('#contact .contact-box');
  if (contact) contact.insertAdjacentHTML('beforeend', '<p class="contact-info" style="margin-top:20px"><strong>看我們的影片、追蹤最新物件</strong></p>' + html('light').replace('class="social light"', 'class="social light" style="justify-content:center"'));
})();
