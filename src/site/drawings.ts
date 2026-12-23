/** Two small drawings for every metric: an invented example with a low value and one with a high value.
    The values are not typed in: they are computed from the drawn points with the functions in measures.ts. */

import { ari, calinskiHarabasz, centre, correlations, daviesBouldin, distance, meanCorrelation, nmi, pairDistances, quality, silhouette, silhouettes, spectrum, spreads, type Point } from './measures.ts';

export interface Example { value: number | null; art: string; above?: string }

/* ---- random numbers that are the same in every build */

const chance = (seed: number) => (): number => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const bell = (r: () => number): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/* ---- strokes; the classes are in site.css: a is the colour of the metrics, i black, s grey, capital letters fill */

const W = 320, H = 220;
const f = (x: number): string => String(Math.round(x * 10) / 10);
const line = (c: string, w: number, d: string, more = ''): string => `<path class="${c}" stroke-width="${w}" d="${d}"${more}/>`;
const path = (p: Point[], closed = false): string => `M${p.map(([x, y]) => `${f(x!)} ${f(y!)}`).join('L')}${closed ? 'Z' : ''}`;
const dots = (c: string, size: number, p: Point[]): string => p.length ? line(c, size, p.map(([x, y]) => `M${f(x!)} ${f(y!)}h0`).join('')) : '';
const rays = (from: Point, to: Point[]): string => to.map((p) => path([from, p])).join('');
const box = (c: string, x: number, y: number, w: number, h: number, more = ''): string => `<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(Math.max(0, h))}"${more}/>`;
const word = (x: number, y: number, t: string, anchor = 'start'): string => `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}">${t}</text>`;
/** Three groups: filled in colour, filled black, a black ring. */
const cells = (p: Point[], group: number[], size = 11): string => { const of = (g: number): Point[] => p.filter((_, i) => group[i] === g); return dots('a', size, of(0)) + dots('i', size, of(1)) + dots('i', size, of(2)) + dots('g', size - 5, of(2)); };

/* ---- cells in three groups */

const cloud = (seed: number, middles: Point[], sd: number, n: number, gap: number): { p: Point[]; group: number[] } => {
  const r = chance(seed), p: Point[] = [], group: number[] = [];
  middles.forEach((m, g) => { for (let i = 0, tries = 0; i < n && tries < 4000; tries++) { const q = [m[0]! + bell(r) * sd, m[1]! + bell(r) * sd * .8]; if (q[0]! > 14 && q[0]! < W - 14 && q[1]! > 14 && q[1]! < H - 14 && p.every((o) => distance(o, q) > gap)) { p.push(q); group.push(g); i++; } } });
  return { p, group };
};
const apart: Point[] = [[70, 62], [250, 72], [158, 170]];
const mixed = cloud(11, [[128, 92], [196, 100], [160, 136]], 40, 12, 14), tight = cloud(5, apart, 19, 12, 13);

const hull = (p: Point[]): Point[] => {
  const s = [...p].sort((a, b) => a[0]! - b[0]! || a[1]! - b[1]!), turn = (o: Point, a: Point, b: Point): number => (a[0]! - o[0]!) * (b[1]! - o[1]!) - (a[1]! - o[1]!) * (b[0]! - o[0]!);
  const half = (q: Point[]): Point[] => { const out: Point[] = []; for (const x of q) { while (out.length > 1 && turn(out.at(-2)!, out.at(-1)!, x) <= 0) out.pop(); out.push(x); } return out.slice(0, -1); };
  return [...half(s), ...half(s.reverse())];
};
const fences = (p: Point[], cluster: number[]): string => { const d = [0, 1, 2].map((c) => path(hull(p.filter((_, i) => cluster[i] === c)), true)); return d.map((x) => line('s', 27, x) + line('p P', 23, x)).join(''); };

// the reference groups are the three clouds; the clusters either cut across them or miss two cells
const across = (p: Point[]): number[] => { const m = centre(p); return p.map((q) => Math.floor(((Math.atan2(q[1]! - m[1]!, q[0]! - m[0]!) / Math.PI * 180 + 360 + 42) % 360) / 120)); };
/** The groups themselves, but some cells of one group are put into the next. */
const almost = (p: Point[], group: number[], moves: [number, number, number][]): number[] => { const out = [...group]; for (const [from, to, n] of moves) { const m = centre(p.filter((_, i) => group[i] === to)); p.map((q, i) => [distance(q, m), i]).filter(([, i]) => group[i!] === from).sort((a, b) => a[0]! - b[0]!).slice(0, n).forEach(([, i]) => { out[i!] = to; }); } return out; };
const groups = cloud(23, [[82, 74], [238, 78], [160, 158]], 25, 12, 14);
const clusterings = [across(groups.p), almost(groups.p, groups.group, [[0, 2, 1], [1, 2, 1]])];
const few = cloud(4, [[82, 70], [240, 74], [160, 164]], 22, 5, 24), fewClusters = [across(few.p), almost(few.p, few.group, [[1, 2, 1]])];

const pairsOf = (p: Point[], g: number[], c: number[]): string => {
  let both = '', one = ''; p.forEach((a, i) => p.slice(0, i).forEach((b, j) => { const x = g[i] === g[j], y = c[i] === c[j]; if (x && y) both += path([a, b]); else if (x || y) one += path([a, b]); }));
  return line('s', 1.6, one, ' stroke-dasharray="1 5"') + line('a', 2.6, both);
};

const silhouetteOf = ({ p, group }: { p: Point[]; group: number[] }, i: number): Example => {
  const s = silhouettes(p, group)[i]!, own = p.filter((_, j) => group[j] === group[i] && j !== i), next = p.filter((_, j) => group[j] === s.next), at = p[i]!;
  const a = centre(own), b = centre(next);
  return { value: silhouette(p, group), art: line('s', 1.6, rays(at, next)) + line('a', 2.4, rays(at, own)) + cells(p, group) + `<circle class="i" cx="${f(at[0]!)}" cy="${f(at[1]!)}" r="11" stroke-width="2.6"/>`
    + word((at[0]! + a[0]!) / 2 - 16, (at[1]! + a[1]!) / 2 - 12, 'a', 'end') + word((at[0]! + b[0]!) / 2 + 2, (at[1]! + b[1]!) / 2 - 12, 'b', 'middle') };
};
const widthsOf = ({ p, group }: { p: Point[]; group: number[] }): Example => {
  const g = spreads(p, group), worst = g.map((x) => g.filter((y) => y !== x).sort((y, z) => (x.s + z.s) / distance(x.c, z.c) - (x.s + y.s) / distance(x.c, y.c))[0]!);
  return { value: daviesBouldin(p, group), art: g.map((x) => `<circle class="s P" cx="${f(x.c[0]!)}" cy="${f(x.c[1]!)}" r="${f(x.s)}" stroke-width="2" fill-opacity=".55"/>`).join('') + cells(p, group, 9) + line('a', 4, g.map((x, i) => path([x.c, worst[i]!.c])).join('')) + dots('a', 13, g.map((x) => x.c)) };
};
const scatterOf = ({ p, group }: { p: Point[]; group: number[] }): Example => {
  const g = spreads(p, group), all = centre(p);
  return { value: calinskiHarabasz(p, group), art: line('s', 1.6, g.map((x, i) => rays(x.c, p.filter((_, j) => group[j] === i))).join('')) + cells(p, group, 9) + line('a', 4.5, rays(all, g.map((x) => x.c))) + `<path class="A" d="${path([[all[0]!, all[1]! - 10], [all[0]! + 10, all[1]!], [all[0]!, all[1]! + 10], [all[0]! - 10, all[1]!]], true)}"/>` };
};

/* ---- eight latent numbers of 80 cells */

const latent = (seed: number, own: number): Point[] => { const r = chance(seed); return Array.from({ length: 80 }, () => { const t = bell(r); return Array.from({ length: 8 }, (_, k) => t * (k % 3 === 1 ? -1 : 1) + bell(r) * own * (1 + k * .16)); }); };
const tilesOf = (p: Point[]): Example => {
  const c = correlations(p), s = 24, x0 = (W - s * c.length) / 2, y0 = (H - s * c.length) / 2;
  return { value: meanCorrelation(p), art: c.map((row, i) => row.map((v, j) => i === j ? box('P', x0 + j * s + 1, y0 + i * s + 1, s - 2, s - 2) : box('A', x0 + j * s + 1, y0 + i * s + 1, s - 2, s - 2, ` fill-opacity="${f(.06 + .94 * v)}"`)).join('')).join('') };
};

/* ---- 60 cells on a path that forks, and two flat views of it */

const fork = (() => {
  const r = chance(8), p: Point[] = [], part: number[] = [];
  for (let i = 0; i < 60; i++) { const t = i < 20 ? i / 20 * 4 : 4 + (i - 20) % 20 / 20 * 5, side = i < 20 ? 0 : i < 40 ? 1 : -1; p.push([t + bell(r) * .16, side * (t - 4) * .72 + bell(r) * .16, Math.sin(t * .8) * .9 + bell(r) * .16]); part.push(i < 20 ? 2 : i < 40 ? 0 : 1); }
  return { p, part, views: [p.map((q) => [Math.abs(q[0]! - 4.6) * 1.2 + bell(r) * .5, q[2]! + bell(r) * .9]), p.map((q) => [q[0]! + q[2]! * .25 + bell(r) * .22, q[1]! + q[2]! * .12 + bell(r) * .22])] };
})();
const views = fork.views.map((v) => quality(fork.p, v));
const viewArt = fork.views.map((v) => {
  const x = v.map((q) => q[0]!), y = v.map((q) => q[1]!), x0 = Math.min(...x), y0 = Math.min(...y), wide = Math.max(...x) - x0, high = Math.max(...y) - y0, s = Math.min((W - 60) / wide, (H - 50) / high);
  return cells(v.map((q) => [W / 2 + (q[0]! - x0 - wide / 2) * s, H / 2 - (q[1]! - y0 - high / 2) * s]), fork.part, 12);
});
const axes = line('i', 2, `M30 14V${H - 20}H${W - 12}`);
const pairCloud = fork.views.map((v) => {
  const a = pairDistances(fork.p), b = pairDistances(v), A = Math.max(...a), B = Math.max(...b);
  return axes + dots('a t', 4.4, a.map((d, i): Point => [36 + d / A * (W - 56), H - 28 - b[i]! / B * (H - 50)]).filter((_, i) => i % 3 === 0));
});
const curve = (i: number, side: 'local' | 'global'): string => {
  const { q, K } = views[i]!, n = q.length, X = (k: number): number => 30 + (k - 1) / (n - 1) * (W - 48), Y = (v: number): number => H - 20 - v * (H - 40);
  const part = side === 'local' ? q.map((v, k) => [X(k + 1), Y(v)]).slice(0, K) : q.map((v, k) => [X(k + 1), Y(v)]).slice(K - 1);
  return `<path class="A" fill-opacity=".34" d="${path([[part[0]![0]!, Y(0)], ...part, [part.at(-1)![0]!, Y(0)]], true)}"/>` + axes + line('s', 1.8, path([[X(1), Y(1 / n)], [X(n), Y(1)]]), ' stroke-dasharray="1 6"') + line('i', 1.8, `M${f(X(K))} ${f(Y(0))}V${f(Y(1))}`, ' stroke-dasharray="6 5"') + line('a', 4, path(q.map((v, k) => [X(k + 1), Y(v)])))
    + word(X(K) + 7, Y(0) - 8, 'm');
};
/** Columns whose width is their weight, and the line of the weighted mean. */
const columns = (values: number[], weights: number[]): string => {
  const full = W - 60, all = weights.reduce((a, b) => a + b, 0); let x = 36; const m = values.reduce((a, v, i) => a + v * weights[i]! / all, 0), Y = (v: number): number => H - 20 - v * (H - 40);
  const bars = values.map((v, i) => { const w = full * weights[i]! / all; const out = box('P', x + 2, Y(1), w - 4, H - 20 - Y(1)) + box('A', x + 2, Y(v), w - 4, H - 20 - Y(v), ' fill-opacity=".55"'); x += w; return out; }).join('');
  return bars + axes + line('i', 3.4, `M30 ${f(Y(m))}H${W - 18}`);
};

/* ---- the variance along ten directions, largest first: nearly even, or steep */

export const spectra = [[1.32, 1.22, 1.14, 1.07, 1.01, .95, .9, .85, .8, .74], [5.4, 2.3, 1, .45, .3, .2, .14, .1, .07, .04]];
const shape = spectra.map(spectrum);
const bars = (i: number, count: number, weak = 'S'): string => { const e = spectra[i]!, top = Math.max(...e), w = (W - 48) / e.length; return e.map((v, k) => box(k < count ? 'A' : weak, 33 + k * w + 2, H - 20 - v / top * (H - 42), w - 4, v / top * (H - 42))).join('') + axes; };
const shareCurve = (i: number): string => {
  const s = shape[i]!, w = (W - 48) / 10, Y = (v: number): number => H - 20 - v * (H - 40), d = s.needed(.9);
  return s.cumulative.map((v, k) => box(k < d ? 'A' : 'P', 33 + k * w + 2, Y(v), w - 4, H - 20 - Y(v), k < d ? ' fill-opacity=".5"' : '')).join('') + line('i', 1.8, `M30 ${f(Y(.9))}H${W - 14}`, ' stroke-dasharray="6 5"') + axes + word(W - 14, Y(.9) - 7, '90 %', 'end');
};
const decay = (i: number): string => {
  const y = spectra[i]!.map(Math.log), b = shape[i]!.beta, m = y.reduce((p, q) => p + q, 0) / 10, w = (W - 60) / 9, X = (k: number): number => 42 + k * w, Y = (v: number): number => 26 + (1.8 - v) / 5.2 * (H - 60);
  return axes + dots('s', 10, y.map((v, k) => [X(k), Y(v)])) + line('a', 4.5, path([[X(0), Y(m - 4.5 * b)], [X(9), Y(m + 4.5 * b)]]));
};
const even = (i: number): string => { const e = spectra[i]!, top = Math.max(...e), w = (W - 48) / 10, all = e.reduce((p, q) => p + q, 0), n = shape[i]!.effective, h = all / n / top * (H - 42); return bars(i, 0) + box('a f', 34, H - 20 - h, n * w - 2, h, ' stroke-width="4"'); };
const star = (i: number): string => { const e = spectra[i]!, s = 146 / Math.sqrt(5.4), at = [0, 5, 2, 7, 4, 9, 1, 6, 3, 8]; return e.map((v, k) => { const a = at[k]! * Math.PI / 10, r = Math.sqrt(v) * s, x = Math.cos(a) * r, y = Math.sin(a) * r; return line(k ? 's' : 'a', k ? 3.4 : 7, path([[W / 2 - x, H / 2 + y], [W / 2 + x, H / 2 - y]])); }).reverse().join(''); };

/* ---- run time */

const training = (epochs: number): string => { const X = (k: number): number => 30 + k / 400 * (W - 52), Y = (k: number): number => 26 + (1 - Math.exp(-k / (epochs / 4.6))) * (H - 82); return `<path class="A" fill-opacity=".28" d="M30 ${H - 20}V20H${f(X(epochs))}V${H - 20}Z"/>` + axes + line('a', 4.5, path(Array.from({ length: 41 }, (_, i) => [X(epochs * i / 40), Y(epochs * i / 40)]))) + line('i', 2.6, `M${f(X(epochs))} 20V${H - 20}`); };
const encoder = (layers: number): string => {
  const grid: Point[] = Array.from({ length: 24 }, (_, i) => [22 + i % 3 * 14, 40 + Math.floor(i / 3) * 20]), w = 172 / 6, x0 = W / 2 - layers * w / 2, high = (k: number): number => 150 - k / Math.max(1, layers - 1) * 104;
  return dots('i', 9, grid) + Array.from({ length: layers }, (_, k) => box('A', x0 + k * w + 3, H / 2 - high(k) / 2, w - 6, high(k), ' fill-opacity=".6"')).join('') + line('s', 2.4, `M66 ${H / 2}H${f(x0 - 5)}M${f(x0 + layers * w + 5)} ${H / 2}H${W - 40}`) + Array.from({ length: 8 }, (_, i) => box('A', W - 32, 40 + i * 20 - 5, 18, 10)).join('');
};

/* ---- the pairs: low value, high value */

const two = (one: (i: 0 | 1) => Example): [Example, Example] => [one(0), one(1)];
const view = (key: 'distances' | 'local' | 'global' | 'overall', art: (i: 0 | 1) => string) => (): [Example, Example] => two((i) => ({ value: views[i]![key], art: art(i), above: viewArt[i]! }));
const inner = (key: 'manifold' | 'spectral' | 'participation' | 'anisotropy' | 'direction' | 'noise' | 'core' | 'overall', art: (i: 0 | 1) => string) => (): [Example, Example] => two((i) => ({ value: shape[i]![key], art: art(i) }));

const embedding = { distance_correlation: view('distances', (i) => pairCloud[i]!), q_local: view('local', (i) => curve(i, 'local')), q_global: view('global', (i) => curve(i, 'global')), overall_quality: view('overall', (i) => columns([views[i]!.distances, views[i]!.local, views[i]!.global], [1, 1, 1])) };

const pairs: Record<string, () => [Example, Example]> = {
  nmi: () => two((i) => ({ value: nmi(groups.group, clusterings[i]!), art: fences(groups.p, clusterings[i]!) + cells(groups.p, groups.group) })),
  ari: () => two((i) => ({ value: ari(few.group, fewClusters[i]!), art: fences(few.p, fewClusters[i]!) + pairsOf(few.p, few.group, fewClusters[i]!) + cells(few.p, few.group, 13) })),
  asw: () => [silhouetteOf(mixed, 3), silhouetteOf(tight, 4)],
  dav: () => [widthsOf(tight), widthsOf(mixed)],
  cal: () => [scatterOf(mixed), scatterOf(tight)],
  cor: () => [tilesOf(latent(3, 3)), tilesOf(latent(3, .42))],
  ...Object.fromEntries(['umap', 'tsne'].flatMap((v) => Object.entries(embedding).map(([k, d]) => [`${v}_${k}`, d]))),
  manifold_dimensionality: inner('manifold', shareCurve),
  spectral_decay_rate: inner('spectral', decay),
  participation_ratio: inner('participation', even),
  anisotropy_score: inner('anisotropy', star),
  trajectory_directionality: inner('direction', (i) => bars(i, 1)),
  noise_resilience: inner('noise', (i) => bars(i, 2)),
  core_quality: inner('core', (i) => columns([shape[i]!.manifold, shape[i]!.spectral, shape[i]!.participation, shape[i]!.anisotropy], [1, 1, 1, 1])),
  overall_quality_intrinsic: inner('overall', (i) => columns([shape[i]!.core, shape[i]!.direction, shape[i]!.noise], [.5, .3, .2])),
  training_time: () => [{ value: null, art: training(130) }, { value: null, art: training(400) }],
  inference_time: () => [{ value: null, art: encoder(2) }, { value: null, art: encoder(6) }],
};

export const examples = (id: string): [Example, Example] => pairs[id]!();
export const drawing = (art: string, small = false): string => `<svg class="dr${small ? ' is-small' : ''}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${art}</svg>`;
