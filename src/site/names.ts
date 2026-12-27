/** Short names of the metrics for lists, in sentence case. The full names stay as they are in the data. */
export const short: Record<string, string> = {
  nmi: 'NMI', ari: 'ARI', asw: 'ASW', dav: 'DAV', cal: 'CAL', cor: 'COR',
  umap_distance_correlation: 'Distance correlation', umap_q_local: 'Q local', umap_q_global: 'Q global', umap_overall_quality: 'Overall quality',
  tsne_distance_correlation: 'Distance correlation', tsne_q_local: 'Q local', tsne_q_global: 'Q global', tsne_overall_quality: 'Overall quality',
  manifold_dimensionality: 'Manifold dimensionality', spectral_decay_rate: 'Spectral decay', participation_ratio: 'Participation ratio', anisotropy_score: 'Anisotropy',
  trajectory_directionality: 'Trajectory directionality', noise_resilience: 'Noise resilience', core_quality: 'Core quality', overall_quality_intrinsic: 'Overall quality',
  training_time: 'Training time', inference_time: 'Inference time',
};
/** What the abbreviations of the cluster metrics stand for. */
export const long: Record<string, string> = { nmi: 'mutual information', ari: 'Rand index', asw: 'silhouette', dav: 'Davies–Bouldin', cal: 'Calinski–Harabasz', cor: 'correlation' };
export const view = (id: string): string => id.startsWith('umap') ? 'UMAP' : id.startsWith('tsne') ? 't-SNE' : '';
