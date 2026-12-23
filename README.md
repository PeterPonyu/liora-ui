# LAIOR Benchmarks

The source of <https://peterponyu.github.io/liora-ui/>, the reference pages for the LAIOR benchmark: the 23 models that LAIOR is
compared with, 66 of the data sets and the 24 metrics.

LAIOR is a variational autoencoder for single-cell data with hyperbolic geometry and a neural ODE. Its code is in
[PeterPonyu/Liora](https://github.com/PeterPonyu/Liora) (`pip install laior`). The results are in the article:

> Fu Z, Fu J, Zhang K, Ran T and Chen C (2026) LAIOR: a hyperbolic neural ODE variational framework for interpretable single-cell
> manifold learning and trajectory inference. *Front. Genet.* 17:1838613.
> [doi:10.3389/fgene.2026.1838613](https://doi.org/10.3389/fgene.2026.1838613)

## Pages

| Address | What is there |
|---|---|
| `/` | A direction field to try out, the benchmark on one page, how to run LAIOR, the article |
| `/models/`, `/models/<id>/` | The models in a table; parts, loss and reference of each one |
| `/metrics/`, `/metrics/<id>/` | What each metric looks at: two drawn examples, formula, range, better direction |
| `/datasets/`, `/datasets/<id>/` | The data sets in a table (also as `laior-datasets.csv`); source and design of each study |

## Work on it

Only Node is needed, version 22.18 or newer; it runs the TypeScript files as they are.

```bash
npm ci            # TypeScript and the types of Node, for npm run lint
npm run dev       # http://localhost:4173/liora-ui/
npm run build     # writes out/
npm run lint      # checks the types
npm test          # builds, then checks numbers, links, titles, headings and words
```

`BASE_PATH` changes the folder under which the site is served; the default is `/liora-ui`.

- `src/data/`: the records of the models, metrics and data sets. A new record gets its page and its place in the lists by itself.
- `src/site/`: the pages. `metric-texts.ts` has the definitions and formulas, `measures.ts` computes the metrics for the drawn examples.
- `src/client/`, `src/style/site.css`: the scripts and styles of this site.
- `public/`: `family.css`, `theme.js` and `fonts/` are the same on all sites of <https://peterponyu.github.io/>; change them there, not here.
  The fonts (Atkinson Hyperlegible, Geist Mono, a few signs of Inter) are under the SIL Open Font License, `public/fonts/OFL.txt`.
- `test/addresses.txt`: the addresses that have to stay.

Corrected on 23 December 2026 after the GEO record: the species of GSE165784 is *Homo sapiens*, not *Mus musculus*.

The drawings are made from invented cells or from a formula, and say so. Results do not belong on these pages; they are in the article.

Every push to `main` builds, checks and publishes the site (`.github/workflows/deploy.yml`).

## Licence

MIT
