/** The records of the site: read from src/data as they are, with the few names and groups the pages need. */

import rna from '../data/scRNA.json' with { type: 'json' };
import atac from '../data/scATAC.json' with { type: 'json' };
import { modelsData } from '../data/models.ts';
import { metricsData } from '../data/metrics.ts';
import type { Dataset, MetricCategory, Model, ModelCategory } from '../types/models.ts';

export type Assay = 'rna' | 'atac';
export const assayName: Record<Assay, string> = { rna: 'RNA', atac: 'ATAC' };

/* ---- data sets */

export type Study = Dataset & { slug: string; assay: Assay; organism: string; subject: Subject; record: string; recordName: string };

/** Subjects, from the titles of the studies: [RNA data sets, ATAC data sets] by their number in the two files. Every data set not named here is about a tumour. */
export const subjects = {
  blood: { label: 'Blood, marrow and immune cells', rna: [1, 13, 15, 17, 18, 19, 22, 23, 24, 48], atac: [14, 15, 16, 17] },
  nerve: { label: 'Nervous system, eye and ear', rna: [2, 7, 8, 14, 16, 21], atac: [8, 9, 11, 13] },
  lung: { label: 'Lung', rna: [3, 20], atac: [18] },
  organ: { label: 'Other organs and stem cells', rna: [4, 5, 6, 9, 10, 11, 12], atac: [10, 12] },
  tumour: { label: 'Tumours', rna: [], atac: [] },
} satisfies Record<string, { label: string; rna: number[]; atac: number[] }>;
export type Subject = keyof typeof subjects;
export const subjectIds = Object.keys(subjects) as Subject[];

const subjectOf = (assay: Assay, id: number): Subject => subjectIds.find((s) => (subjects[s][assay] as number[]).includes(id)) ?? 'tumour';
const common: Record<string, string> = { 'Homo sapiens': 'Human', 'Mus musculus': 'Mouse', 'Danio rerio': 'Zebrafish' };
const organismOf = (species: string): string => species.split(', ').map((s, i) => { const n = common[s] ?? s; return i ? n.toLowerCase() : n; }).join(' and ');

const study = (assay: Assay) => (d: Dataset): Study => ({
  ...d,
  assay,
  slug: `${assay}-${d.id}`,
  organism: organismOf(d.species),
  subject: subjectOf(assay, d.id),
  // S-SUBS8 is an entry of BioStudies, all others are GEO series
  record: d.accession.startsWith('GSE') ? `https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=${d.accession}` : `https://www.ebi.ac.uk/biostudies/studies/${d.accession}`,
  recordName: d.accession.startsWith('GSE') ? 'GEO' : 'BioStudies',
});

export const studies: Study[] = [...(rna.datasets as Dataset[]).map(study('rna')), ...(atac.datasets as Dataset[]).map(study('atac'))];
export const organisms = [...new Set(studies.map((d) => d.organism))];

/* ---- models */

export const modelGroups: { id: ModelCategory; label: string; about: string }[] = [
  { id: 'predictive', label: 'Encoder only', about: 'contrastive learning without reconstruction' },
  { id: 'generative', label: 'Autoencoders', about: 'an encoder and a decoder that reconstructs the counts' },
  { id: 'gaussian-geometric', label: 'Gaussian mixtures', about: 'a mixture prior in Euclidean or hyperbolic space' },
  { id: 'disentanglement', label: 'Independent factors', about: 'the loss favours independent latent dimensions' },
  { id: 'trajectory', label: 'Trajectory', about: 'cells are ordered along pseudotime' },
  { id: 'atac-specific', label: 'ATAC only', about: 'models for peak or fragment counts' },
];
export const groupOf = (m: Model) => modelGroups.find((g) => g.id === m.category)!;

/** In the order of the groups above. */
export const models: Model[] = modelGroups.flatMap((g) => modelsData.filter((m) => m.category === g.id));

/** The shape of the latent space, as the record of the model describes it. */
export const spaceOf = (m: Model): { name: string; curved: boolean } => ({
  scdhmap: { name: 'Lorentz hyperboloid', curved: true },
  // section 2.6.2 of the article: PGM is defined on the Poincaré ball
  'gmvae-pgm': { name: 'Poincaré ball', curved: true },
  'gmvae-poincare': { name: 'Poincaré ball', curved: true },
  'gmvae-hw': { name: 'Lorentz hyperboloid', curved: true },
  'gmvae-learnable-pgm': { name: 'Learned curvature', curved: true },
})[m.id] ?? { name: 'Euclidean', curved: false };

/** What a model uses, read from the tags and parts of its record. */
export const traits: { id: string; label: string; about: string; has: (m: Model) => boolean }[] = [
  { id: 'decoder', label: 'Decoder', about: 'reconstructs the input from the latent space', has: (m) => m.architecture.outputType === 'reconstruction' },
  { id: 'graph', label: 'Graph', about: 'uses a cell graph', has: (m) => m.tags.includes('graph') },
  { id: 'contrast', label: 'Contrast', about: 'contrastive learning between augmented views', has: (m) => m.tags.includes('contrastive') },
  { id: 'clusters', label: 'Clusters', about: 'clusters the cells during training', has: (m) => m.tags.includes('clustering') },
  { id: 'batches', label: 'Batches', about: 'models batch effects', has: (m) => m.tags.some((t) => t.startsWith('batch')) || m.logic.keyComponents.some((k) => /^batch/i.test(k.name)) },
  { id: 'curved', label: 'Curved', about: 'uses hyperbolic distances', has: (m) => spaceOf(m).curved },
  // scTour learns a neural ODE; its own article and the LAIOR article (section 2.6.4) say so, the tags only say "trajectory"
  { id: 'ode', label: 'ODE', about: 'neural differential equation', has: (m) => m.id === 'sctour' },
];

/** The wrapper of a model in the LAIOR repository, for the records marked usesInLAIOR. */
export const wrapperOf = (m: Model): string | null => m.usesInLAIOR ? `laior/unified_models/${m.id.startsWith('gmvae') ? 'gmvae' : m.id}_model.py` : null;

/* ---- metrics */

export const metricGroups: { id: MetricCategory; label: string }[] = [
  { id: 'clustering', label: 'Clusters' },
  { id: 'embedding', label: 'UMAP and t-SNE' },
  { id: 'intrinsic', label: 'Latent space' },
  { id: 'runtime', label: 'Run time' },
];
export const metrics = metricGroups.flatMap((g) => metricsData.filter((m) => m.category === g.id));
