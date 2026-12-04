// 拡大表示（全デザイン共通）
(function () {
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.hidden = true;
  lb.innerHTML =
    '<button class="lb-x" aria-label="閉じる / Close">×</button>' +
    '<button class="lb-p" aria-label="前へ / Previous">‹</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button class="lb-n" aria-label="次へ / Next">›</button>';
  document.body.appendChild(lb);
  const img = lb.querySelector('img');
  const cap = lb.querySelector('figcaption');
  let list = [], i = 0, x0 = null;

  function show() {
    const p = list[i];
    img.src = p.src;
    img.alt = p.alt;
    cap.textContent = (i + 1) + ' / ' + list.length;
  }
  window.openLightbox = function (items, index) {
    list = items; i = index; show();
    lb.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    lb.querySelector('.lb-x').focus();
  };
  function close() {
    lb.hidden = true;
    img.removeAttribute('src');
    document.documentElement.style.overflow = '';
  }
  function step(d) { i = (i + d + list.length) % list.length; show(); }

  lb.querySelector('.lb-x').onclick = close;
  lb.querySelector('.lb-p').onclick = () => step(-1);
  lb.querySelector('.lb-n').onclick = () => step(1);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    x0 = null;
  });
})();

// 共通：アルバムの切り替え（#book-cafe-01 など）
// 表示中の回はページ内で保持し、アドレスの # にも反映する（埋め込み表示で # が効かない場合も動くように）
window.__id = location.hash.slice(1);
window.currentAlbum = function () {
  const id = window.__id;
  return window.ALBUMS.find(a => a.id === id) || null;
};
window.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
window.photoItems = a => a.photos.map(p => ({
  src: a.dir + '/' + p[0] + '.jpg',
  thumb: a.dir + '/' + p[0] + '_s.jpg',
  w: p[1], h: p[2],
  alt: a.series_ja + ' 第' + a.no + '回 ' + p[0]
}));

window.bindNav = function (render) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    window.__id = a.getAttribute('href').slice(1);
    try { location.hash = window.__id; } catch (_) {}
    render();
  });
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    if (h !== window.__id) { window.__id = h; render(); }
  });
};
