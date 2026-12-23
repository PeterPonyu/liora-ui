/** What the pages say about each metric. The names, groups, ranges and directions come from src/data/metrics.ts;
    the definitions here follow the article (doi:10.3389/fgene.2026.1838613) and the code that computed the metrics. */

import { frac, gap, hat, math, n, o, paren, row, sub, sup, sum, tight, v, w } from './math.ts';
import { html, type Raw } from './html.ts';

export interface MetricText {
  /** One line: what the metric looks at. */
  look: string;
  /** The definition in words. */
  how: string;
  formula: Raw | null;
  /** The signs of the formula. */
  signs: [Raw, string][];
  read: string;
  /** The two drawings: low value, high value. */
  low: string;
  high: string;
}

const i = (t: string, under?: string): Raw => under ? html`<i>${t}</i><sub>${under}</sub>` : html`<i>${t}</i>`;
const up = (t: string, under?: string): Raw => under ? html`${t}<sub>${under}</sub>` : html`${t}`;

const lambda = (k: string | number): string => sub(v('λ'), typeof k === 'number' ? n(k) : v(k));
const all = sum(v('i')) + lambda('i');
const Q = (k: string): string => sub(v('Q'), w('NX')) + paren(k);
const e = (k: string): string => sub(v('e'), w(k));
const eigen: [Raw, string] = [i('λ', '1'), 'variance of the cells along the first main direction, λ_2 along the second, and so on; the directions come from a PCA of the latent space'];

/* ---- the four metrics of a flat view, once for UMAP and once for t-SNE */
const views = (name: string): Record<string, MetricText> => {
  const split: [Raw, string] = [i('m'), 'the *K* at which Q_NX(K) exceeds chance by the most (K_max in the code); it separates near from far'];
  const q: [Raw, string] = [html`<i>Q</i><sub>NX</sub>(<i>K</i>)`, `share of the *K* nearest neighbours of a cell in the latent space that are also among its *K* nearest in the ${name} view, averaged over all cells`];
  const low = `A flat view that folds the path: the three parts of it are mixed.`, high = 'A flat view that keeps the path and its fork.';
  return {
    distance_correlation: {
      look: `Whether cells that are far apart in the latent space are far apart in the ${name} view.`,
      how: `Take the distance of every two cells, once in the latent space and once in the ${name} view. The metric is the Spearman correlation of the two lists: it compares the order of the distances, not their size.`,
      formula: math('rho equals the correlation of the ranks of the latent distances and of the distances in the view', v('ρ'), o('='), w('cor'), paren(w('rank'), gap, sub(v('d'), w('latent')), o(','), w('rank'), gap, sub(v('d'), w(name)))),
      signs: [[up('d', 'latent'), 'distances of all pairs of cells in the latent space'], [up('d', name), `distances of the same pairs in the ${name} view`]],
      read: '1 means that the order of all distances is kept, 0 that the view says nothing about them.',
      low: `${low} Every dot below is a pair of cells: its distance in the latent space (to the right) and in the view (up).`, high: `${high} The distances of the pairs keep their order.`,
    },
    q_local: {
      look: `Whether close neighbours are still neighbours in the ${name} view.`,
      how: `Ask for every cell how many of its nearest neighbours are the same in the latent space and in the ${name} view. The metric is the mean of these shares over the small neighbourhoods.`,
      formula: math('Q local equals the mean of Q NX of K for K from 1 to m', sub(v('Q'), w('local')), o('='), frac(n(1), v('m')), sum(row(v('K'), o('='), n(1)), v('m')), Q(v('K'))),
      signs: [q, split],
      read: '1 means that every cell keeps its close neighbours.',
      low: `${low} The curve is Q_NX(K); the filled part, up to *m*, counts. The dotted line is chance.`, high: `${high} Small neighbourhoods are kept as well.`,
    },
    q_global: {
      look: `Whether the ${name} view keeps the wide neighbourhoods, and so the overall layout.`,
      how: `The same shares of kept neighbours as for Q local, averaged over the large neighbourhoods in the ${name} view.`,
      formula: math('Q global equals the mean of Q NX of K for K above m', sub(v('Q'), w('global')), o('='), frac(n(1), row(v('n'), o('−'), n(1), o('−'), v('m'))), sum(row(v('K'), o('>'), v('m'))), Q(v('K'))),
      signs: [q, split, [i('n'), 'number of cells; *K* runs up to *n* − 1']],
      read: '1 means that the layout is kept. Large neighbourhoods overlap by chance alone, so values around 0.5 and above are easy to reach.',
      low: `${low} The curve is Q_NX(K); the filled part, beyond *m*, counts. The dotted line is chance.`, high: `${high} The curve stays far above chance.`,
    },
    overall_quality: {
      look: `The three ${name} metrics in one number.`,
      how: 'The mean of distance correlation, Q local and Q global.',
      formula: math('quality equals the mean of rho, Q local and Q global', w('quality'), o('='), frac(row(v('ρ'), o('+'), sub(v('Q'), w('local')), o('+'), sub(v('Q'), w('global'))), n(3))),
      signs: [[i('ρ'), 'distance correlation'], [html`<i>Q</i><sub>local</sub>, <i>Q</i><sub>global</sub>`, 'shares of kept neighbours, near and far']],
      read: 'From 0.8 excellent, from 0.6 good, from 0.4 moderate, below that poor.',
      low: `${low} The three columns are distance correlation, Q local and Q global; the line is their mean.`, high: `${high} All three columns are high.`,
    },
  };
};
const flat = (view: string, name: string): [string, MetricText][] => Object.entries(views(name)).map(([k, t]) => [`${view}_${k}`, t]);

const nearlyEven = 'Ten directions with nearly the same variance.', steep = 'A few directions hold nearly all the variance.';

export const texts: Record<string, MetricText> = {
  nmi: {
    look: 'Whether two groupings of the same cells say the same.',
    how: 'The information that the clusters share with the reference groups, divided by the geometric mean of the two entropies.',
    formula: math('NMI equals the mutual information of Y and Y hat divided by the square root of the product of their entropies', w('NMI'), o('='), frac(row(v('I'), paren(v('Y'), o(';'), hat(v('Y')))), sup(row(tight('['), v('H'), paren(v('Y')), v('H'), paren(hat(v('Y'))), tight(']')), row(n(1), tight('/'), n(2))))),
    signs: [[i('Y'), 'reference groups'], [i('Ŷ'), 'clusters of the cells in the latent space'], [i('I'), 'mutual information'], [i('H'), 'entropy']],
    read: '1 means that the two groupings are the same, 0 that they have nothing in common. The names of the clusters play no part. The value is not corrected for chance, and many small clusters raise it. scikit-learn, which computed the values in the article, takes the arithmetic mean of the entropies by default.',
    low: 'The outlines are clusters that cut through the three groups.', high: 'The outlines follow the groups; two cells are in the wrong one.',
  },
  ari: {
    look: 'How many pairs of cells both groupings treat alike.',
    how: 'The Rand index is the share of cell pairs that are together in both groupings or apart in both. It is then corrected for the share that chance would give.',
    formula: math('ARI equals RI minus the expected RI, divided by the largest RI minus the expected RI', w('ARI'), o('='), frac(row(w('RI'), o('−'), w('E'), tight('['), w('RI'), tight(']')), row(w('max'), paren(w('RI')), o('−'), w('E'), tight('['), w('RI'), tight(']')))),
    signs: [[up('RI'), 'share of the pairs that both groupings treat alike'], [up('E[RI]'), 'the same share for random groupings with groups of the same sizes'], [up('max(RI)'), 'largest possible value']],
    read: '1 means the same grouping, 0 what chance gives. Below 0 the groupings agree less than chance.',
    low: 'Solid lines: pairs that are together in both groupings. Dotted lines: together in only one.', high: 'Nearly all pairs are together in both; one cell is in the wrong cluster.',
  },
  asw: {
    look: 'How much closer a cell is to its own cluster than to the next one.',
    how: 'For each cell, compare the mean distance to its own cluster with the mean distance to the nearest other cluster. The score is the mean over all cells.',
    formula: math('ASW equals the mean over the cells of b minus a divided by the larger of a and b', w('ASW'), o('='), frac(n(1), v('n')), sum(v('i')), frac(row(sub(v('b'), v('i')), o('−'), sub(v('a'), v('i'))), row(w('max'), paren(sub(v('a'), v('i')), o(','), sub(v('b'), v('i')))))),
    signs: [[i('a', 'i'), 'mean distance of cell *i* to the other cells of its cluster'], [i('b', 'i'), 'mean distance of cell *i* to the cells of the nearest other cluster'], [i('n'), 'number of cells']],
    read: 'Near 1 the clusters are tight and far apart, near 0 they overlap. Below 0 many cells are closer to another cluster than to their own.',
    low: 'The groups lie in each other: for the ringed cell, *a* and *b* are about the same.', high: 'Tight groups: the distances *a* are short, the distances *b* are long.',
  },
  dav: {
    look: 'How wide the clusters are for the distance between them.',
    how: 'For each cluster, take the neighbour with which it does worst: the widths of both, divided by the distance of their centres. The index is the mean over the clusters.',
    formula: math('DAV equals the mean over the clusters of the largest s i plus s j divided by the distance of the centres', w('DAV'), o('='), frac(n(1), v('k')), sum(v('i')), `<munder><mo>max</mo>${row(v('j'), o('≠'), v('i'))}</munder>`, frac(row(sub(v('s'), v('i')), o('+'), sub(v('s'), v('j'))), row(v('d'), paren(sub(v('c'), v('i')), o(','), sub(v('c'), v('j')))))),
    signs: [[i('s', 'i'), 'mean distance of the cells of cluster *i* to its centre'], [i('c', 'i'), 'centre of cluster *i*'], [i('d'), 'distance of two centres'], [i('k'), 'number of clusters']],
    read: '0 would be clusters without any width; there is no upper limit. Round clusters are favoured.',
    low: 'Narrow groups with far centres. The circles have the radius *s*, the lines are the distances *d*.', high: 'The circles overlap, and the centres are close.',
  },
  cal: {
    look: 'How far the clusters lie apart, for the spread inside them.',
    how: 'The scatter of the cluster centres around the mean of all cells, divided by the scatter of the cells around their own centres.',
    formula: math('CAL equals B over k minus 1, divided by W over n minus k', w('CAL'), o('='), frac(row(v('B'), tight('/'), paren(v('k'), o('−'), n(1))), row(v('W'), tight('/'), paren(v('n'), o('−'), v('k'))))),
    signs: [[i('B'), 'squared distances of the centres to the mean of all cells, each counted once per cell of the cluster'], [i('W'), 'squared distances of the cells to the centre of their cluster'], [i('n'), 'number of cells'], [i('k'), 'number of clusters']],
    read: 'There is no upper limit, and the value grows with the number of cells. Compare it only within one data set. Round clusters are favoured.',
    low: 'Long thin lines within the groups, short thick lines between them.', high: 'The thick lines, from the common mean to the centres, are long.',
  },
  cor: {
    look: 'How strongly the latent numbers depend on each other.',
    how: 'The Pearson correlation of every two latent numbers across the cells, without its sign, averaged over all pairs.',
    formula: math('COR equals the mean of the absolute correlation over all pairs of latent numbers', w('COR'), o('='), frac(n(1), row(v('l'), paren(v('l'), o('−'), n(1)))), sum(row(v('i'), o('≠'), v('j'))), tight('|'), sub(v('ρ'), row(v('i'), v('j'))), tight('|')),
    signs: [[i('ρ', 'ij'), 'Pearson correlation of the latent numbers *i* and *j*'], [i('l'), 'how many latent numbers a cell has']],
    read: '0 means that the latent numbers vary independently, 1 that they all follow one common course.',
    low: 'Eight latent numbers, each compared with each: pale tiles are weak correlations.', high: 'Dark tiles: the numbers follow a common course.',
  },
  ...Object.fromEntries([...flat('umap', 'UMAP'), ...flat('tsne', 't-SNE')]),
  manifold_dimensionality: {
    look: 'How few directions hold most of the variance.',
    how: 'Count the directions that are needed, by five rules: 80, 90 and 95 % of the variance, directions above the mean, and directions before the largest drop. Few directions give a score near 1. The sixth part is the steepness of the decay.',
    formula: math('the score is the mean of e 80, e 90, e 95, e mean, e drop and s', w('score'), o('='), frac(row(e('80'), o('+'), e('90'), o('+'), e('95'), o('+'), e('mean'), o('+'), e('drop'), o('+'), v('s')), n(6))),
    signs: [[i('e'), 'saved directions, 1 − (*d* − 1)/(*l* − 1), when *d* of the *l* directions are needed by the rule in the index'], [i('s'), '1/(1 + e^β), with β the slope of the line through the logarithms of the variances']],
    read: '1 would mean that a single direction holds everything.',
    low: `${nearlyEven} Nine of them are needed for 90 %.`, high: `${steep} The columns add up the variance; four of them reach 90 %.`,
  },
  spectral_decay_rate: {
    look: 'How fast the variance falls from one direction to the next.',
    how: 'A line through the logarithms of the variances gives the slope; it is mapped to a value between 0 and 1 and weighted with 0.6. The share of the first direction counts with 0.4.',
    formula: math('the score equals 0.6 over one plus e to the beta, plus 0.4 times the share of the first direction', w('score'), o('='), frac(n('0.6'), row(n(1), o('+'), sup(w('e'), v('β')))), o('+'), n('0.4'), frac(lambda(1), all)),
    signs: [eigen, [i('β'), 'slope of the line through ln λ_1, ln λ_2, …; negative, because the variances fall']],
    read: 'The higher, the more of the variance lies in the first directions.',
    low: `${nearlyEven} The line through their logarithms is nearly level.`, high: `${steep} The line falls steeply.`,
  },
  participation_ratio: {
    look: 'Over how many directions the variance is spread.',
    how: 'The participation ratio is the number of directions that would hold the same variance if all were equal, divided here by the number of latent numbers. For data that follow a trajectory the score is 1 minus this ratio, for steady states the ratio itself.',
    formula: math('the score equals one minus the squared sum of lambda over l times the sum of the squared lambda', w('score'), o('='), n(1), o('−'), w('PR'), o(','), gap, w('PR'), o('='), frac(row(sup(paren(all), n(2))), row(v('l'), sum(v('i')), `<msubsup>${row(v('λ'))}${row(v('i'))}${row(n(2))}</msubsup>`))),
    signs: [eigen, [i('l'), 'how many latent numbers a cell has']],
    read: 'For a trajectory, a high score means that few directions carry the development.',
    low: `${nearlyEven} The frame has the same area and is almost ten columns wide.`, high: `${steep} The frame with the same area is under three columns wide.`,
  },
  anisotropy_score: {
    look: 'How stretched the cloud of cells is.',
    how: 'Six measures of an uneven spread, each between 0 and 1, in a weighted sum: longest against shortest direction, the mean step from one direction to the next, how uneven these steps are, entropy, the first direction against the rest, and 1 minus the participation ratio.',
    formula: math('the score equals 0.25 ellipticity plus 0.25 condition plus 0.20 ratio variance plus 0.15 entropy plus 0.10 dominance plus 0.05 effective dimension', w('score'), o('='), '<mtable columnalign="left" rowspacing="0.2em">', '<mtr><mtd>', n('0.25'), sub(v('A'), w('axes')), o('+'), n('0.25'), sub(v('A'), w('steps')), o('+'), n('0.20'), sub(v('A'), w('uneven')), '</mtd></mtr><mtr><mtd>', o('+'), n('0.15'), sub(v('A'), w('entropy')), o('+'), n('0.10'), sub(v('A'), w('first')), o('+'), n('0.05'), sub(v('A'), w('PR')), '</mtd></mtr></mtable>'),
    signs: [[up('A', 'axes'), 'tanh((ln λ_1 − ln λ_*l*)/4)'], [up('A', 'steps'), 'tanh(*m*/2), with *m* the mean of ln(λ_*i*/λ_{*i*+1})'], [up('A', 'uneven'), 'tanh of the variance of ln(λ_*i*/λ_{*i*+1})'], [up('A', 'entropy'), '1 − entropy of the shares λ_*i*/Σλ, divided by ln *l*'], [up('A', 'first'), 'tanh(ln(1 + λ_1/(λ_2 + … + λ_*l*))/2)'], [up('A', 'PR'), '1 − participation ratio']],
    read: 'High values suit a trajectory, which runs along one direction. A steady state may well have a round cloud and a low score.',
    low: `${nearlyEven} Each line is the spread along one of them: together they are almost a disc.`, high: `${steep} The cloud is long and thin.`,
  },
  trajectory_directionality: {
    look: 'How much the first direction outweighs all others together.',
    how: 'The variance along the first direction, *r* times that of all others together, becomes *r*/(1 + *r*). This is the share of the first direction in the whole variance.',
    formula: math('the score equals r over one plus r, which is lambda 1 over the sum of all lambda', w('score'), o('='), frac(v('r'), row(n(1), o('+'), v('r'))), o('='), frac(lambda(1), all), o(','), gap, v('r'), o('='), frac(lambda(1), sum(row(v('i'), o('≥'), n(2))) + lambda('i'))),
    signs: [eigen],
    read: 'High values suit data with a single line of development. Steady states and developments with many branches score low.',
    low: `${nearlyEven} The first is little more than a tenth of the sum.`, high: `${steep} The first is more than all others together.`,
  },
  noise_resilience: {
    look: 'How much the first two directions outweigh the rest.',
    how: 'The variance along the first two directions counts as signal, the rest as noise. A ratio of 10 or more gives the full score.',
    formula: math('the score equals the smaller of r over 10 and 1, where r is lambda 1 plus lambda 2 over the sum of the others', w('score'), o('='), w('min'), paren(v('r'), tight('/'), n(10), o(','), n(1)), o(','), gap, v('r'), o('='), frac(row(lambda(1), o('+'), lambda(2)), sum(row(v('i'), o('≥'), n(3))) + lambda('i'))),
    signs: [eigen],
    read: 'High when two directions are enough to describe the cells.',
    low: `${nearlyEven} The first two, in colour, are a small part.`, high: `${steep} The first two, in colour, outweigh the rest.`,
  },
  core_quality: {
    look: 'The four shape metrics in one number.',
    how: 'The mean of manifold dimensionality, spectral decay, participation ratio and anisotropy.',
    formula: math('core equals the mean of M, S, P and A', w('core'), o('='), frac(row(v('M'), o('+'), v('S'), o('+'), v('P'), o('+'), v('A')), n(4))),
    signs: [[i('M'), 'manifold dimensionality'], [i('S'), 'spectral decay'], [i('P'), 'participation ratio, as scored'], [i('A'), 'anisotropy']],
    read: 'It enters the overall quality below with half of the weight, or 0.7 for steady states.',
    low: `${nearlyEven} The columns are manifold, spectral, participation and anisotropy; the line is their mean.`, high: `${steep} The same four columns.`,
  },
  overall_quality_intrinsic: {
    look: 'All latent-space metrics in one number.',
    how: 'A weighted sum. For a trajectory: half core quality, 0.3 directionality and 0.2 noise resilience. For steady states: 0.7 core quality and 0.3 noise resilience.',
    formula: math('overall equals 0.5 core plus 0.3 direction plus 0.2 noise', w('overall'), o('='), n('0.5'), gap, w('core'), o('+'), n('0.3'), gap, w('direction'), o('+'), n('0.2'), gap, w('noise')),
    signs: [[up('core'), 'core quality'], [up('direction'), 'trajectory directionality'], [up('noise'), 'noise resilience']],
    read: 'The formula is for a trajectory. From 0.8 excellent, from 0.6 good, from 0.4 moderate, below that in need of improvement.',
    low: `${nearlyEven} The columns are core quality, directionality and noise resilience, as wide as their weights; the line is the sum.`, high: `${steep} The same three columns.`,
  },
  training_time: {
    look: 'How long it takes to train the model on a data set.',
    how: 'Time by the clock for 400 epochs. Training stops early when the loss no longer falls.',
    formula: null, signs: [],
    read: 'In seconds, typically between 10 and 1000 depending on the model and the computer. Compare it only on the same computer.',
    low: 'The loss levels off early, and training stops.', high: 'The loss falls slowly; training runs for all 400 epochs.',
  },
  inference_time: {
    look: 'How long the trained model needs to place all cells.',
    how: 'Time by the clock for one pass of all cells through the encoder.',
    formula: null, signs: [],
    read: 'In seconds. It matters when new cells are placed while somebody waits.',
    low: 'Cells pass through a small encoder with two layers.', high: 'Every further layer takes time.',
  },
};
