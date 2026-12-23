import { url } from './config.ts';
import { html } from './html.ts';
import { page } from './layout.ts';

/** The page for addresses that do not exist: a path that leaves the plane. */
export const missing = (path: string): string => page({
  path,
  title: 'Page not found',
  description: 'There is no page at this address. The models, metrics and data sets of the LAIOR benchmark are listed here.',
  hidden: true,
  body: html`<div class="f-wrap" data-kind="methods">
<div class="f-head-block"><h1>This path leads nowhere</h1>
<p class="f-lead">There is no page at this address. Every record is in one of three lists: <a href="${url('/models/')}">models</a>, <a data-kind="metrics" href="${url('/metrics/')}">metrics</a> or <a data-kind="data" href="${url('/datasets/')}">data sets</a>.</p></div>
<svg class="l-lost" viewBox="0 0 1240 300" aria-hidden="true"><g fill="none" stroke-linecap="round"><path stroke="var(--line)" stroke-width="5" d="M0 60h1240M0 120h1240M0 180h1240M0 240h1240" stroke-dasharray="1 28"/><path stroke="var(--sim)" stroke-width="5" d="M20 150C160 150 230 150 340 150"/><path stroke="var(--data)" stroke-width="5" d="M340 150C500 150 560 140 660 110"/><path stroke="var(--method)" stroke-width="5" stroke-dasharray="1 15" d="M660 110C780 74 870 40 930 -10"/></g><circle cx="20" cy="150" r="11" fill="var(--sim)"/></svg>
</div>`,
});
