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
}
