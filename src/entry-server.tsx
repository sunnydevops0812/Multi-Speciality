// Build-time only: renders each URL to HTML (scripts/build.mjs) so pages show instantly and Google can read them.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { ALL_PATHS, resolve } from './routes';
import { H, isDemo, site } from './lib/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export { ALL_PATHS };
export const siteUrl = (site.siteUrl ?? '').replace(/\/$/, '');
export const demo = isDemo;

export function render(path: string): { html: string; head: string } {
  const r = resolve(path);
  const html = renderToString(<StrictMode><App url={path} /></StrictMode>);
  const url = siteUrl + path;
  const head = [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    isDemo || r.notFound ? `<meta name="robots" content="noindex, nofollow" />` : '',
    siteUrl && !r.notFound ? `<link rel="canonical" href="${esc(url)}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(H.name)}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    siteUrl ? `<meta property="og:url" content="${esc(url)}" />` : '',
    ...(r.jsonld ?? []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].filter(Boolean).join('\n    ');
  return { html, head };
}
