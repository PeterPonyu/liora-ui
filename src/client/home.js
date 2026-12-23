/* The page of the benchmark: RNA or ATAC dims what does not take part, pointing at a data set shows its title. Copy buttons. */
(() => {
  const part = document.querySelector('#benchmark'), seg = part.querySelector('.f-seg'), say = part.querySelector('.l-say'), items = [...part.querySelectorAll('[data-takes]')], rest = say.textContent;
  const only = (assay) => items.forEach((e) => e.classList.toggle('is-off', !!assay && !e.dataset.takes.split(' ').some((a) => assay.split(' ').includes(a))));
  let kept = '';
  seg.hidden = false;
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    kept = b.dataset.only; seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); only(kept);
  });
  // pointing at a model leaves the data it takes; pointing at a data set leaves the models that take it
  const over = (e) => {
    const li = e.target.closest?.('[data-takes]'); if (!li) return;
    if (e.type === 'focusin' ? e.target.matches(':focus-visible') : matchMedia('(hover: hover)').matches) only(li.dataset.takes);
    const a = li.querySelector('[data-say]'); if (!a || say.classList.contains('is-on')) return;
    say.innerHTML = `<b>${a.dataset.id}</b> ${a.dataset.more}. ${a.dataset.say}`; say.classList.add('is-near');
    if (say.offsetParent) say.style.top = `${a.getBoundingClientRect().bottom - say.offsetParent.getBoundingClientRect().top + 7}px`; // hidden on touch screens until a tap
  };
  part.addEventListener('pointerover', over); part.addEventListener('focusin', over);
  // without a mouse, the first tap on a data set shows its title, with the link to the record
  if (matchMedia('(hover: none)').matches) part.addEventListener('click', (e) => {
    const a = e.target.closest('.l-wells a'); if (!a) return; e.preventDefault();
    say.innerHTML = `<a class="f-link" href="${a.href}"><b>${a.dataset.id}</b></a> ${a.dataset.more}. ${a.dataset.say}`; say.classList.add('is-on'); a.closest('ul').after(say);
    part.querySelectorAll('.l-wells .is-on').forEach((x) => x.classList.remove('is-on')); a.classList.add('is-on');
  });
  const out = (e) => { if (!e.relatedTarget?.closest?.('[data-takes]')) { only(kept); say.classList.remove('is-near'); if (!say.classList.contains('is-on')) say.textContent = rest; } };
  part.addEventListener('pointerout', out); part.addEventListener('focusout', out);

  document.querySelectorAll('[data-copy]').forEach((b) => {
    if (!navigator.clipboard) return;
    const text = b.textContent; b.hidden = false;
    b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked'; } setTimeout(() => { b.textContent = text; }, 1600); });
  });
})();
