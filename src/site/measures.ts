/** The metrics, computed for the invented examples of the metric pages. test/measures.test.ts compares them with scikit-learn, SciPy and the iaode package. */

export type Point = number[];
const total = (x: number[]): number => x.reduce((a, b) => a + b, 0);
const mean = (x: number[]): number => total(x) / x.length;
export const distance = (a: Point, b: Point): number => Math.hypot(...a.map((v, i) => v - b[i]!));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const groupsOf = (labels: number[]): number[][] => [...new Set(labels)].sort((a, b) => a - b).map((l) => range(labels.length).filter((i) => labels[i] === l));
export const centre = (points: Point[]): Point => points[0]!.map((_, k) => mean(points.map((p) => p[k]!)));

/* ---- two groupings of the same cells */

const table = (a: number[], b: number[]): number[][] => groupsOf(a).map((g) => groupsOf(b).map((h) => g.filter((i) => h.includes(i)).length));
const entropy = (counts: number[]): number => { const n = total(counts); return -total(counts.filter(Boolean).map((c) => c / n * Math.log(c / n))); };

export const nmi = (a: number[], b: number[]): number => {
  const t = table(a, b), rows = t.map(total), columns = t[0]!.map((_, j) => total(t.map((r) => r[j]!))), n = a.length;
  const shared = total(t.flatMap((r, i) => r.map((c, j) => c ? c / n * Math.log(c * n / (rows[i]! * columns[j]!)) : 0)));
  return shared / Math.sqrt(entropy(rows) * entropy(columns));
};
export const ari = (a: number[], b: number[]): number => {
  const pairs = (c: number): number => c * (c - 1) / 2, t = table(a, b);
  const both = total(t.flat().map(pairs)), left = total(t.map((r) => pairs(total(r)))), right = total(t[0]!.map((_, j) => pairs(total(t.map((r) => r[j]!)))));
  const chance = left * right / pairs(a.length);
  return (both - chance) / ((left + right) / 2 - chance);
};

/* ---- clusters in space */

export const silhouettes = (points: Point[], labels: number[]): { a: number; b: number; next: number; s: number }[] => points.map((p, i) => {
  const far = (g: number[]): number => mean(g.filter((j) => j !== i).map((j) => distance(p, points[j]!)));
  const all = groupsOf(labels), own = all.find((g) => g.includes(i))!, a = far(own);
  const others = all.filter((g) => g !== own).map((g) => ({ b: far(g), next: labels[g[0]!]! })).sort((x, y) => x.b - y.b)[0]!;
  return { a, ...others, s: (others.b - a) / Math.max(a, others.b) };
});
export const silhouette = (points: Point[], labels: number[]): number => mean(silhouettes(points, labels).map((x) => x.s));

export const spreads = (points: Point[], labels: number[]): { c: Point; s: number; n: number }[] => groupsOf(labels).map((g) => {
  const c = centre(g.map((i) => points[i]!)); return { c, s: mean(g.map((i) => distance(points[i]!, c))), n: g.length };
});
export const daviesBouldin = (points: Point[], labels: number[]): number => {
  const g = spreads(points, labels); return mean(g.map((x) => Math.max(...g.filter((y) => y !== x).map((y) => (x.s + y.s) / distance(x.c, y.c)))));
};
export const calinskiHarabasz = (points: Point[], labels: number[]): number => {
  const c = centre(points), g = spreads(points, labels), n = points.length, k = g.length, square = (a: Point, b: Point): number => distance(a, b) ** 2;
  const between = total(g.map((x) => x.n * square(x.c, c))), within = total(groupsOf(labels).flatMap((ids, j) => ids.map((i) => square(points[i]!, g[j]!.c))));
  return between / (k - 1) / (within / (n - k));
};

/* ---- latent numbers */

export const pearson = (x: number[], y: number[]): number => {
  const a = mean(x), b = mean(y); return total(x.map((v, i) => (v - a) * (y[i]! - b))) / Math.sqrt(total(x.map((v) => (v - a) ** 2)) * total(y.map((v) => (v - b) ** 2)));
};
/** |r| between every two latent numbers; cells in rows. */
export const correlations = (cells: Point[]): number[][] => { const c = cells[0]!.map((_, k) => cells.map((p) => p[k]!)); return c.map((x) => c.map((y) => Math.abs(pearson(x, y)))); };
export const meanCorrelation = (cells: Point[]): number => { const r = correlations(cells), l = r.length; return total(r.flatMap((row, i) => row.filter((_, j) => j !== i))) / (l * (l - 1)); };

/* ---- a latent space and its flat view */

const ranks = (x: number[]): number[] => {
  const order = range(x.length).sort((i, j) => x[i]! - x[j]!), out = new Array<number>(x.length);
  for (let i = 0; i < order.length;) { let j = i; while (j + 1 < order.length && x[order[j + 1]!] === x[order[i]!]) j++; for (let k = i; k <= j; k++) out[order[k]!] = (i + j) / 2 + 1; i = j + 1; }
  return out;
};
export const spearman = (x: number[], y: number[]): number => pearson(ranks(x), ranks(y));
export const pairDistances = (p: Point[]): number[] => range(p.length).flatMap((i) => range(i).map((j) => distance(p[i]!, p[j]!)));

/** Q_NX(K) for K = 1 ... n-1: the mean share of the K nearest neighbours that are the same in both spaces. */
export const qnx = (high: Point[], low: Point[]): number[] => {
  const n = high.length, near = (p: Point[], i: number): number[] => range(n).filter((j) => j !== i).sort((a, b) => distance(p[i]!, p[a]!) - distance(p[i]!, p[b]!));
  const sum = new Array<number>(n - 1).fill(0);
  for (let i = 0; i < n; i++) { const a = near(high, i), b = near(low, i); for (let K = 1; K < n; K++) { const kept = new Set(a.slice(0, K)); sum[K - 1]! += b.slice(0, K).filter((j) => kept.has(j)).length / K / n; } }
  return sum;
};
export const splitAt = (q: number[]): number => { const gain = q.map((v, i) => v - (i + 1) / q.length); return gain.indexOf(Math.max(...gain)) + 1; };
export const quality = (high: Point[], low: Point[]): { q: number[]; K: number; distances: number; local: number; global: number; overall: number } => {
  const q = qnx(high, low), K = splitAt(q), distances = spearman(pairDistances(high), pairDistances(low)), local = mean(q.slice(0, K)), global = mean(q.slice(K));
  return { q, K, distances, local, global, overall: (distances + local + global) / 3 };
};

/* ---- the variance along the main directions, largest first */

export const slope = (y: number[]): number => { const x = range(y.length), a = mean(x), b = mean(y); return total(x.map((v, i) => (v - a) * (y[i]! - b))) / total(x.map((v) => (v - a) ** 2)); };
export const spectrum = (e: number[]) => {
  const l = e.length, all = total(e), share = e.map((v) => v / all), beta = slope(e.map(Math.log)), save = (d: number): number => 1 - (d - 1) / (l - 1);
  let sum = 0; const cumulative = share.map((v) => (sum += v)), needed = (t: number): number => cumulative.findIndex((v) => v >= t - 1e-12) + 1;
  const steps = e.slice(1).map((v, i) => Math.log(e[i]! / v)), decay = 1 / (1 + Math.exp(beta)), effective = all ** 2 / total(e.map((v) => v * v));
  const elbow = steps.indexOf(Math.max(...steps)) + 1, kaiser = e.filter((v) => v > all / l).length, average = mean(steps);
  const manifold = mean([save(needed(.8)), save(needed(.9)), save(needed(.95)), save(kaiser), save(elbow), decay]);
  const spectral = .6 * decay + .4 * share[0]!, participation = 1 - effective / l;
  const anisotropy = .25 * Math.tanh(Math.log(e[0]! / e[l - 1]!) / 4) + .25 * Math.tanh(average / 2) + .2 * Math.tanh(mean(steps.map((v) => (v - average) ** 2)))
    + .15 * (1 - entropy(e) / Math.log(l)) + .1 * Math.tanh(Math.log(e[0]! / (all - e[0]!) + 1) / 2) + .05 * participation;
  const direction = share[0]!, noise = Math.min((e[0]! + e[1]!) / total(e.slice(2)) / 10, 1), core = mean([manifold, spectral, participation, anisotropy]);
  return { share, cumulative, needed, beta, effective, manifold, spectral, participation, anisotropy, direction, noise, core, overall: .5 * core + .3 * direction + .2 * noise };
};
