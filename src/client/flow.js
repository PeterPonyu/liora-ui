/* The plane on the start page. A cell put down at (x, y) follows
     dx/dt = 1,  dy/dt = max(0, x - b) y - y^3
   which is solved here with the classical fourth-order Runge-Kutta method. The dots on a path are equal steps in time. */
(() => {
  const stage = document.querySelector('#flow'); if (!stage) return;
  const plane = stage.querySelector('.flow-plane'), canvas = plane.querySelector('canvas'), pen = canvas.getContext('2d');
  const dial = stage.querySelector('#branch'), said = stage.querySelector('#flow-say'), numbers = stage.querySelectorAll('[data-b]'), counts = stage.querySelectorAll('.flow-count');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const X = 5, Y = 2.4, STEP = 0.025, DOT = 5, MOST = 160;       // plane 0..5 by -2.4..2.4; every fifth step is drawn
  let W = 0, H = 0, unit = 1, b = +dial.value, want = b, cells = [], ramp = [], ink, back, soft, over = null, cross = null, busy = false, words = [];

  /* ---- the equation and its solution */
  const slope = (x, y) => Math.max(0, x - b) * y - y * y * y;
  function solve(x, y) {
    const path = [x, y];
    while (x < X) {
      const k1 = slope(x, y), k2 = slope(x + STEP / 2, y + STEP / 2 * k1), k3 = slope(x + STEP / 2, y + STEP / 2 * k2), k4 = slope(x + STEP, y + STEP * k3);
      y += STEP / 6 * (k1 + 2 * k2 + 2 * k3 + k4); x += STEP; path.push(x, y);
    }
    return path;
  }

  /* ---- drawing */
  const px = (x) => x / X * W, py = (y) => H / 2 - y / Y * H / 2;
  const shade = (x) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(x / X * ramp.length)))];
  function colours() {
    const s = getComputedStyle(stage), get = (n) => s.getPropertyValue(n).trim();
    const stops = ['--sim', '--data', '--method'].map((n) => [1, 3, 5].map((i) => parseInt(get(n).slice(i, i + 2), 16)));
    ramp = Array.from({ length: 60 }, (_, i) => { const t = i / 59 * 2, k = Math.min(1, Math.floor(t)), f = t - k; return `rgb(${stops[k].map((v, j) => Math.round(v + (stops[k + 1][j] - v) * f))})`; });
    ink = get('--ink'); back = get('--panel'); soft = get('--strong');
  }
  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1); W = plane.clientWidth; H = plane.clientHeight; unit = W < 620 ? .82 : 1;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    labels();
  }
  function field() {
    const gap = W < 620 ? 21 : 29, n = Math.round(W / gap), m = Math.round(H / gap), long = gap * .43;
    pen.lineCap = 'round';
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const u = (i + .5) * W / n, v = (j + .5) * H / m;
      if (words.some((r) => u > r[0] && u < r[2] && v > r[1] && v < r[3])) continue;
      const x = u / W * X, y = (H / 2 - v) / (H / 2) * Y, a = Math.atan2(-slope(x, y) * H / 2 / Y, W / X), c = Math.cos(a) * long, s = Math.sin(a) * long;
      pen.strokeStyle = pen.fillStyle = soft; pen.globalAlpha = .62; pen.lineWidth = 1.25 * unit;
      pen.beginPath(); pen.moveTo(u - c * .6, v - s * .6); pen.lineTo(u + c, v + s); pen.stroke();
      pen.beginPath(); pen.arc(u - c * .6, v - s * .6, 1.9 * unit, 0, 7); pen.fill();
    }
    pen.globalAlpha = 1;
  }
  function border() {                                             // the branch point, not through the words
    const u = px(b); let v = 0; pen.strokeStyle = ink; pen.lineWidth = 1.6; pen.setLineDash([2, 6]); pen.beginPath();
    for (const r of words.filter((r) => u > r[0] && u < r[2]).sort((p, q) => p[1] - q[1])) { if (r[1] > v) { pen.moveTo(u, v); pen.lineTo(u, r[1]); } v = r[3]; }
    pen.moveTo(u, v); pen.lineTo(u, H); pen.stroke(); pen.setLineDash([]);
  }
  function trace(path, share, strong) {
    const steps = path.length / 2 - 1, last = Math.floor(steps * share), size = (strong ? 3.6 : 2.7) * unit;
    pen.lineWidth = (strong ? 2.4 : 1.3) * unit; pen.globalAlpha = strong ? 1 : .55;
    for (let i = 0; i < last; i += DOT) {                        // the line, a piece per dot, in the colour of its time
      const j = Math.min(last, i + DOT); pen.strokeStyle = shade(path[2 * i]); pen.beginPath(); pen.moveTo(px(path[2 * i]), py(path[2 * i + 1]));
      for (let k = i + 1; k <= j; k++) pen.lineTo(px(path[2 * k]), py(path[2 * k + 1])); pen.stroke();
    }
    pen.globalAlpha = strong ? 1 : .88;
    for (let i = DOT; i <= last; i += DOT) { pen.fillStyle = shade(path[2 * i]); pen.beginPath(); pen.arc(px(path[2 * i]), py(path[2 * i + 1]), size, 0, 7); pen.fill(); }
    pen.globalAlpha = 1;
    if (share < 1) { pen.fillStyle = shade(path[2 * last]); pen.beginPath(); pen.arc(px(path[2 * last]), py(path[2 * last + 1]), size * 1.9, 0, 7); pen.fill(); }
  }
  function ring(x, y, own) {
    pen.beginPath(); pen.arc(px(x), py(y), (own ? 6.5 : 4.2) * unit, 0, 7); pen.fillStyle = own ? back : shade(x); pen.fill();
    if (own) { pen.lineWidth = 2.6; pen.strokeStyle = ink; pen.stroke(); }
  }
  function draw(now) {
    pen.clearRect(0, 0, W, H); field();
    border();
    let moving = false; const newest = cells.findLast((c) => c.own);
    for (const c of cells) if (c !== newest) moving = one(c, now) || moving;
    if (newest) moving = one(newest, now, true) || moving;
    if (over && !moving) { const p = solve(over[0], over[1]); pen.strokeStyle = ink; pen.lineWidth = 1.8; pen.globalAlpha = .85; pen.beginPath(); for (let i = 0; i < p.length; i += 2) pen.lineTo(px(p[i]), py(p[i + 1])); pen.stroke(); pen.globalAlpha = 1; ring(over[0], over[1], true); }
    if (cross) { const u = px(cross[0]), v = py(cross[1]); pen.strokeStyle = ink; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(u - 13, v); pen.lineTo(u + 13, v); pen.moveTo(u, v - 13); pen.lineTo(u, v + 13); pen.stroke(); }
    return moving;
  }
  function one(c, now, strong) {
    const t = c.born === null ? 1 : Math.max(0, Math.min(1, (now - c.born) / c.time)), share = 1 - (1 - t) ** 1.8;
    if (t >= 1) c.born = null;
    if (now >= (c.born ?? 0)) { trace(c.path, share, strong); ring(c.x, c.y, c.own); }
    return t < 1;
  }
  function frame(now) {
    if (want !== b) { b = Math.abs(want - b) < .01 || still.matches ? want : b + (want - b) * .3; cells.forEach((c) => { c.path = solve(c.x, c.y); }); labels(); }
    const moving = draw(now); busy = moving || want !== b;
    if (busy) requestAnimationFrame(frame); else tell();
  }
  const wake = () => { if (!busy) { busy = true; requestAnimationFrame(frame); } };

  /* ---- cells */
  const ends = () => cells.reduce((n, c) => { n[c.path.at(-1) > 0 ? 0 : 1]++; return n; }, [0, 0]);
  function tell() {
    const both = ends(), word = (n) => `${n} ${n === 1 ? 'cell' : 'cells'}`;
    said.textContent = cells.length ? `${word(cells.length)}: ${both[0]} on the upper branch, ${both[1]} on the lower.` : 'The plane is empty.';
    const before = counts[0].textContent + counts[1].textContent; counts.forEach((e, i) => { e.textContent = cells.length ? word(both[i]) : ''; });
    if (before !== counts[0].textContent + counts[1].textContent) { labels(); draw(performance.now()); }
  }
  function labels() {                                             // the numbers stand at the end of the two branches
    const far = Math.sqrt(X - b), o = plane.getBoundingClientRect();
    counts.forEach((e, i) => { e.style.top = `${py(i ? -far : far) + (i ? 9 : -35)}px`; });
    words = [...stage.querySelectorAll('[data-clear-ground],.flow-count:not(:empty)')].map((e) => e.getBoundingClientRect()).map((r) => [r.left - o.left - 10, r.top - o.top - 6, r.right - o.left + 10, r.bottom - o.top + 6]);
  }
  function put(x, y, own, wait = 0, time = 1100) {
    x = Math.max(0, Math.min(X - .1, x)); y = Math.max(-Y, Math.min(Y, y));
    cells.push({ x, y, own, path: solve(x, y), born: still.matches ? null : performance.now() + wait, time });
    if (cells.length > MOST) cells.splice(0, cells.length - MOST);
    wake();
  }
  const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const some = (n, wait, time) => {                               // near the left edge, not behind the words
    for (let i = 0; i < n;) { const x = Math.random() ** 1.3 * 1.2, y = bell() * 2.4; if (Math.abs(y) < 1.9 && !words.some((r) => px(x) > r[0] - 8 && px(x) < r[2] + 8 && py(y) > r[1] - 8 && py(y) < r[3] + 8)) { put(x, y, false, Math.random() * wait, time); i++; } }
  };

  /* ---- hand, mouse and keys */
  const at = (e) => { const r = plane.getBoundingClientRect(); return [(e.clientX - r.left) / W * X, (H / 2 - (e.clientY - r.top)) / (H / 2) * Y]; };
  let down = null;
  plane.addEventListener('pointerdown', (e) => { if (e.button) return; down = [e.clientX, e.clientY, false]; if (e.pointerType === 'mouse') plane.setPointerCapture(e.pointerId); });
  plane.addEventListener('pointermove', (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 22) { over = null; if (!down[2]) put(...atPoint(down), true); down = [e.clientX, e.clientY, true]; put(...at(e), true); }
    else if (!down && e.pointerType === 'mouse') { over = at(e); wake(); }
  });
  const atPoint = ([u, v]) => at({ clientX: u, clientY: v });
  plane.addEventListener('pointerup', (e) => { if (down && !down[2]) { over = null; put(...at(e), true); } down = null; });
  plane.addEventListener('pointercancel', () => { down = null; });
  plane.addEventListener('pointerleave', () => { over = null; wake(); });
  plane.addEventListener('focus', () => { if (plane.matches(':focus-visible')) { cross = cross || [.5, .8]; wake(); } });
  plane.addEventListener('blur', () => { cross = null; wake(); });
  plane.addEventListener('keydown', (e) => {
    const go = { ArrowLeft: [-.125, 0], ArrowRight: [.125, 0], ArrowUp: [0, .2], ArrowDown: [0, -.2] }[e.key];
    if (go) { cross = cross || [.5, .8]; cross = [Math.max(0, Math.min(X - .125, cross[0] + go[0])), Math.max(-Y + .2, Math.min(Y - .2, cross[1] + go[1]))]; e.preventDefault(); wake(); }
    else if (e.key === 'Enter' || e.key === ' ') { cross = cross || [.5, .8]; put(...cross, true); e.preventDefault(); }
  });
  const turn = () => { want = +dial.value; numbers.forEach((n) => { n.textContent = want.toFixed(1); }); stage.style.setProperty('--b', want / X); wake(); };
  dial.addEventListener('input', turn);
  stage.querySelector('[data-add]').addEventListener('click', () => some(20, 350, 1300));
  stage.querySelector('[data-empty]').addEventListener('click', () => { cells = []; wake(); });

  /* ---- start */
  const fresh = () => { colours(); size(); wake(); };
  addEventListener('zf-theme', fresh); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', fresh);
  new ResizeObserver(fresh).observe(plane);
  colours(); size(); turn(); b = want; labels(); some(W < 620 ? 18 : 34, 500, 1900);
  stage.classList.add('is-on');
})();
