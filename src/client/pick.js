/* Shows one group of the page, and writes it into the address (?category=...). */
(() => {
  const bar = document.querySelector('.l-pick'), groups = [...document.querySelectorAll('[data-group]')]; if (!bar) return;
  const show = (id, write) => {
    if (id && !groups.some((g) => g.dataset.group === id)) id = '';
    groups.forEach((g) => { g.hidden = !!id && g.dataset.group !== id; });
    bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === id)));
    if (write) history.replaceState(null, '', id ? `?category=${id}` : location.pathname);
  };
  bar.hidden = false; show(new URLSearchParams(location.search).get('category') || '');
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.pick, true); });
})();
