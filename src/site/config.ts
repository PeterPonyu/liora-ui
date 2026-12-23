/** Names and addresses that several pages use. */

export const repo = 'liora-ui';
export const name = 'LAIOR Benchmarks';

/** Where the site sits on its host: /liora-ui on GitHub Pages. Another place: BASE_PATH=/elsewhere npm run build (empty for the root). */
export const base = (process.env.BASE_PATH ?? `/${repo}`).replace(/\/+$/, '');
export const url = (path = '/'): string => base + path;

/** The public address, for canonical links and preview pictures. */
export const site = `https://peterponyu.github.io/${repo}`;

export const links = {
  home: 'https://peterponyu.github.io/',
  scportal: 'https://peterponyu.github.io/scportal/',
  article: 'https://doi.org/10.3389/fgene.2026.1838613',
  articleDoi: '10.3389/fgene.2026.1838613',
  code: 'https://github.com/PeterPonyu/Liora',
  package: 'https://pypi.org/project/laior/',
  packageDoi: '10.5281/zenodo.24267219',
  here: 'https://github.com/PeterPonyu/liora-ui',
};
