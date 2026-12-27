/* Search, filters and sorting for the tables of the models and the data sets. The address keeps the choice: ?q=...&type=RNA&sort=... */
(() => {
  const root = document.querySelector('#table'), body = root.querySelector('tbody'), rows = [...body.rows], first = rows.filter((r) => r.classList.contains('l-own')), rest = rows.filter((r) => !first.includes(r));
  const find = root.querySelector('[data-find]'), filters = [...root.querySelectorAll('[data-filter]')], heads = [...root.querySelectorAll('[data-sort]')], count = root.querySelector('[data-count]'), nothing = root.querySelector('[data-nothing]'), plate = root.querySelector('well-plate');
  const text = new Map(rest.map((r) => [r, `${r.textContent} ${r.dataset.more || ''}`.toLowerCase()]));
  const choice = {}, name = (f) => f.dataset.query || f.dataset.filter; let words = '', by = -1, back = false;

  const value = (r, i) => { const c = r.cells[i]; return c.dataset.v ?? c.textContent.trim().toLowerCase(); };
  const compare = (a, b) => { const x = value(a, by), y = value(b, by), n = x - y; return Number.isNaN(n) ? x.localeCompare(y, 'en') : n; };
  function show(write) {
    const want = words.toLowerCase().split(/\s+/).filter(Boolean);
    const kept = rest.filter((r) => filters.every((f) => !choice[name(f)] || r.dataset[f.dataset.filter].split(f.dataset.filter === 'type' ? ' ' : '|').includes(choice[name(f)])) && want.every((w) => text.get(r).includes(w)));
    const order = by < 0 ? rest : [...rest].sort((a, b) => (back ? -1 : 1) * compare(a, b) || rest.indexOf(a) - rest.indexOf(b));
    body.append(...first, ...order); const all = kept.length === rest.length;
    rest.forEach((r) => { r.hidden = !kept.includes(r); });
    count.textContent = `${all ? '' : `${kept.length} of `}${rest.length} ${count.dataset.count}`; nothing.hidden = kept.length > 0;
    heads.forEach((h, i) => { const th = h.closest('th'); if (i === by) th.setAttribute('aria-sort', back ? 'descending' : 'ascending'); else th.removeAttribute('aria-sort'); });
    if (plate?.show) all ? plate.show() : plate.show(kept.map((r) => r.dataset.id));
    if (!write) return;
    const q = new URLSearchParams(); if (words) q.set('q', words); for (const f of filters) if (choice[name(f)]) q.set(name(f), name(f) === 'type' ? choice.type.toUpperCase() : choice[name(f)]); if (by >= 0) q.set('sort', heads[by].textContent.toLowerCase().replace(/ /g, '-') + (back ? '-down' : ''));
    history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : ''));
  }
  const press = (f) => f.matches('select') ? f.value = choice[name(f)] || '' : f.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.value === (choice[name(f)] || ''))));

  const q = new URLSearchParams(location.search); find.value = words = q.get('q') || '';
  filters.forEach((f) => { const v = (q.get(name(f)) || ''), known = [...f.querySelectorAll('option,button')].map((o) => o.value); choice[name(f)] = known.find((k) => k.toLowerCase() === v.toLowerCase()) || ''; press(f); });
  const s = q.get('sort') || '', at = heads.findIndex((h) => h.textContent.toLowerCase().replace(/ /g, '-') === s.replace(/-down$/, '')); if (at >= 0) { by = at; back = s.endsWith('-down'); }

  root.querySelector('.f-filter').hidden = false; show();
  if (plate) customElements.whenDefined('well-plate').then(() => setTimeout(show, 900));
  find.addEventListener('input', () => { words = find.value.trim(); show(true); });
  filters.forEach((f) => f.addEventListener(f.matches('select') ? 'change' : 'click', (e) => { if (!f.matches('select') && !e.target.closest('button')) return; choice[name(f)] = f.matches('select') ? f.value : e.target.closest('button').value; press(f); show(true); }));
  heads.forEach((h, i) => h.addEventListener('click', () => { if (by !== i) { by = i; back = false; } else if (!back) back = true; else { by = -1; back = false; } show(true); }));
})();
