// 影片共用小工具：判斷平台、產生播放框或連結卡
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function info(v) {
    const u = v.url || '';
    let m = u.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return { kind: 'youtube', id: m[1], vertical: /shorts/.test(u) || v.vertical === true, name: 'YouTube' };
    if (/facebook\.com|fb\.watch/.test(u)) return { kind: 'link', name: 'Facebook（臉書）' };
    if (/instagram\.com/.test(u)) return { kind: 'link', name: 'Instagram' };
    if (/tiktok\.com|douyin\.com/.test(u)) return { kind: 'link', name: '抖音' };
    if (/threads\.(net|com)/.test(u)) return { kind: 'link', name: 'Threads' };
    return { kind: 'link', name: '影片網站' };
  }

  // 開箱影片要對到「還在架上」的物件才顯示；keep: true 是榕榕同意留當成交案例
  function listingOf(v, listings) {
    if (!v.code && !v.id) return null;
    return (listings || []).find(x => (v.code && x.code === v.code) || (v.id && x.id === String(v.id))) || null;
  }
  function visible(v, listings) {
    if (v.kind !== '開箱') return true;
    return !!listingOf(v, listings) || v.keep === true;
  }

  function player(v) {
    const i = info(v);
    if (i.kind === 'youtube') {
      return `<div class="vid-frame ${i.vertical ? 'vertical' : ''}"><iframe src="https://www.youtube-nocookie.com/embed/${i.id}" title="${esc(v.title)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    }
    return `<a class="vid-link" href="${esc(v.url)}" target="_blank" rel="noopener"><span class="vid-play" aria-hidden="true">▶</span><span>到 ${esc(i.name)} 看影片</span></a>`;
  }

  const css = `
  .vid-frame{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:8px;overflow:hidden}
  .vid-frame.vertical{aspect-ratio:9/16;max-height:640px;margin:0 auto}
  .vid-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
  .vid-link{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;aspect-ratio:9/16;max-height:420px;
    background:#1E3A5F;color:#fff;border-radius:8px;text-decoration:none;font-weight:700}
  .vid-play{width:64px;height:64px;border-radius:50%;background:#fff;color:#1E3A5F;display:flex;align-items:center;justify-content:center;font-size:26px}
  .vid-card{background:#fff;border:1px solid #E2E6EC;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:8px}
  .vid-card h3{font-size:17px;color:#1E3A5F;line-height:1.45}
  .vid-meta{font-size:14px;color:#55606E;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .vid-tag{font-size:13px;font-weight:700;padding:1px 8px;border-radius:4px;background:#F7F8FA;border:1px solid #E2E6EC;color:#55606E}
  .vid-tag.open{background:#1E3A5F;color:#fff;border-color:#1E3A5F}
  .vid-go{font-size:15px;font-weight:700;color:#8A6D0B;text-decoration:none}
  .vid-grid{display:grid;gap:16px;grid-template-columns:1fr 1fr}
  @media(min-width:960px){.vid-grid{grid-template-columns:repeat(4,1fr)}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function card(v, listings) {
    const l = v.kind === '開箱' ? listingOf(v, listings) : null;
    const go = l ? `<a class="vid-go" href="listing.html?id=${encodeURIComponent(l.id)}">看這件物件 →</a>`
             : (v.kind === '開箱' && v.keep ? '<span class="vid-meta">已成交案例</span>' : '');
    return `<div class="vid-card">${player(v)}
      <div class="vid-meta"><span class="vid-tag ${v.kind === '開箱' ? 'open' : ''}">${v.kind === '開箱' ? '物件開箱' : '知識'}</span>${esc(v.date || '')}</div>
      <h3>${esc(v.title)}</h3>${go}</div>`;
  }

  // 有開箱影片時才需要物件資料（800KB），沒有就不載入
  function withListings(cb) {
    const vids = window.VIDEOS || [];
    if (!vids.some(v => v.kind === '開箱')) return cb(window.LISTINGS || []);
    if (window.LISTINGS) return cb(window.LISTINGS);
    const s = document.createElement('script'); s.src = 'data/listings.js';
    s.onload = () => cb(window.LISTINGS || []); s.onerror = () => cb([]);
    document.body.appendChild(s);
  }

  window.FCVideo = { info, player, card, visible, listingOf, withListings, esc };
})();
