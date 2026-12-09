// Mobile menu button + gallery filter buttons. No other scripts needed.
{
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  const filters = document.querySelectorAll('.filters button');
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const cat = b.dataset.filter;
    document.querySelectorAll('.gallery .photo').forEach(p => {
      p.hidden = !(cat === 'all' || p.dataset.cat === cat);
    });
  }));
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  // Hide announcements once their date has passed (data-until="YYYY-MM-DD" = last day shown)
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  document.querySelectorAll('[data-until]').forEach(el => { if (today > el.dataset.until) el.hidden = true; });
  // Facebook feed: build the Facebook Page Plugin at the width of its box (Facebook allows 180 to 500px)
  const feed = document.querySelector('.fb-feed[data-href]');
  if (feed) {
    const w = Math.max(180, Math.min(500, Math.floor(feed.clientWidth || 340)));
    const h = 620;
    const src = 'https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(feed.dataset.href) +
      '&tabs=timeline&width=' + w + '&height=' + h +
      '&small_header=true&adapt_container_width=true&hide_cover=true&show_facepile=false';
    const f = document.createElement('iframe');
    f.src = src; f.width = w; f.height = h; f.loading = 'lazy';
    f.title = 'Latest posts from Virtus K1 & Kickboxing on Facebook';
    f.style.cssText = 'border:0;overflow:hidden;display:block;margin:0 auto;max-width:100%';
    f.setAttribute('scrolling', 'no');
    f.setAttribute('allow', 'encrypted-media');
    feed.appendChild(f);
  }
}
