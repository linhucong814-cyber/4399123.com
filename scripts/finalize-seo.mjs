import { promises as fs } from 'node:fs';
import path from 'node:path';
import { siteUrl, escapeHtml, readContent } from './content-utils.mjs';
import { retiredWorkSlugs } from './retired-works.mjs';
import { workCoverUrl } from '../src/data/workArtwork.js';
import { isShareablePath } from '../src/utils/share.js';

const dist = path.resolve('dist');
const fallback = '/assets/brand/4399123-share-20261029.png';
const items = await readContent();
const entries = new Map();
const decode = (s = '') => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
function attr(tag, name) { return decode(tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1] || ''); }
function meta(html, name) { return attr([...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).find(t => attr(t, 'name') === name || attr(t, 'property') === name) || '', 'content'); }
const removed = /^\/vibe-coding\/(?:market-pulse|cute-portfolio|weekly-monthly-planner|six-target-ball-game)(?:\/|$)/;
const legacy = /^\/vibe-coding(?:\/showcase)?\/?$/;
async function walk(dir) {
  for (const ent of await fs.readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, ent.name);
    if (ent.isDirectory()) { await walk(file); continue; }
    if (!ent.name.endsWith('.html')) continue;
    let html = await fs.readFile(file, 'utf8');
    const relative = path.relative(dist, file).split(path.sep).join('/');
    let route = `/${relative.replace(/index\.html$/, '')}`;
    if (relative === 'ai-test.html') route = '/vibe-coding/ai-personality-test';
    if (legacy.test(route) || removed.test(route)) continue;
    const isSpa = /<div id="app">/.test(html) && /\/assets\/index-[^"']+\.js/.test(html);
    if (isSpa && route !== '/') route = route.replace(/\/$/, '');
    const item = items.find(i => (i.href || '').replace(/\/$/, '') === route.replace(/\/$/, '') || `/works/${i.slug}` === route || `/blog/${i.slug}` === route);
    const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || item?.title || '4399123');
    const description = meta(html, 'description') || item?.summary || `${title}，在 4399123 体验与分享创作。`;
    let image = item ? workCoverUrl({ ...item, slug: item.slug }) : meta(html, 'og:image');
    if (!image || /4399123-og\.png|\.svg(?:$|\?)/.test(image)) image = fallback;
    const imageUrl = new URL(image, siteUrl);
    if (imageUrl.origin !== siteUrl) image = fallback;
    else {
      try { await fs.access(path.join(dist, decodeURIComponent(imageUrl.pathname))); }
      catch { image = fallback; }
    }
    const socialImage = new URL(image, siteUrl).href;
    const url = `${siteUrl}${route}`;
    const noindex = /\/(?:404|offline)\.html$/.test(route) || retiredWorkSlugs.has(route.replace(/\/$/, '').split('/').pop()) && route.startsWith('/vibe-coding/') || !isShareablePath(route) || /noindex/i.test(meta(html, 'robots'));
    const tags = [
      `<title>${escapeHtml(title)}</title>`,
      `<meta name="description" content="${escapeHtml(description)}">`,
      `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">`,
      `<link rel="canonical" href="${escapeHtml(url)}">`,
      '<meta property="og:site_name" content="4399123">',
      '<meta property="og:locale" content="zh_CN">',
      `<meta property="og:type" content="${route.startsWith('/blog/') ? 'article' : 'website'}">`,
      ...['og:title', 'twitter:title'].map(n => `<meta ${n.startsWith('og:') ? 'property' : 'name'}="${n}" content="${escapeHtml(title)}">`),
      ...['og:description', 'twitter:description'].map(n => `<meta ${n.startsWith('og:') ? 'property' : 'name'}="${n}" content="${escapeHtml(description)}">`),
      `<meta property="og:url" content="${escapeHtml(url)}">`,
      `<meta property="og:image" content="${escapeHtml(socialImage)}">`,
      `<meta property="og:image:alt" content="${escapeHtml(title)}">`,
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:image" content="${escapeHtml(socialImage)}">`,
      `<meta name="twitter:image:alt" content="${escapeHtml(title)}">`,
    ];
    if (socialImage.endsWith(fallback)) tags.push('<meta property="og:image:width" content="1730">', '<meta property="og:image:height" content="909">', '<meta property="og:image:type" content="image/png">');
    html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/gi, '').replace(/<meta\b[^>]*>/gi, tag => /^(description|robots|og:.*|twitter:.*)$/.test(attr(tag,'name') || attr(tag,'property')) ? '' : tag).replace(/<link\b[^>]*>/gi, tag => attr(tag,'rel') === 'canonical' ? '' : tag).replace('</head>', `${tags.join('\n')}\n</head>`);
    if (!isSpa && !noindex) html = html.replace('</body>', '<script type="module" src="/assets/site-share-v2.js"></script>\n</body>');
    await fs.writeFile(file, html);
    if (!noindex) entries.set(url, { url, title, description, image: socialImage, lastmod: item?.date });
  }
}
await walk(dist);
// Authentication utilities need their own noindex shell, including token-bearing paths.
const shell = await fs.readFile(path.join(dist, 'login/index.html'), 'utf8');
for (const route of ['forgot-password', 'reset-password', 'verify-email', 'vibe-coding/share', 'vibe-coding/prompt-library/new']) {
  const file = path.join(dist, route, 'index.html');
  try { await fs.access(file); } catch {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, shell.replaceAll(`${siteUrl}/login`, `${siteUrl}/${route}`));
  }
}
const staticEntries = [...entries.values()].filter(e => !new URL(e.url).pathname.startsWith('/works/'));
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + staticEntries.map(e => `  <url><loc>${escapeHtml(e.url)}</loc>${e.lastmod && /^\d{4}-\d{2}-\d{2}$/.test(e.lastmod) ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`).join('\n') + '\n</urlset>\n';
await fs.writeFile(path.join(dist, 'sitemap-static.xml'), xml);
await fs.writeFile(path.join(dist, 'seo-pages.json'), JSON.stringify([...entries.values()]));
await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nAllow: /api/vibe-coding/prompt-library/images/\nAllow: /api/vibe-coding/submissions/*/cover$\nSitemap: ${siteUrl}/sitemap.xml\n`);
await fs.copyFile('src/utils/share.js', path.join(dist, 'assets/share-core-v2.js'));
await fs.copyFile('scripts/site-share.js', path.join(dist, 'assets/site-share-v2.js'));
console.log(`Verified social metadata for ${entries.size} public HTML pages; generated static sitemap.`);

await fs.writeFile(path.join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ['static','works','prompts','blog'].map(section => `<sitemap><loc>${siteUrl}/sitemap-${section}.xml</loc></sitemap>`).join('') + '</sitemapindex>');

await fs.writeFile(path.join(dist, 'assets/share-panel-v2.js'), (await fs.readFile('src/utils/sharePanel.js', 'utf8')).replace('./share.js', './share-core-v2.js'));
